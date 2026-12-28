function Kg(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in e && e.BYTES_PER_ELEMENT === 1;
}
function Wn(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(`${n}expected number, got ${typeof e}`);
  }
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new RangeError(`${n}expected integer >= 0, got ${e}`);
  }
}
function qn(e, t, n = "") {
  const r = Kg(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const a = n && `"${n}" `, s = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`, d = a + "expected Uint8Array" + s + ", got " + c;
    throw r ? new RangeError(d) : new TypeError(d);
  }
  return e;
}
function $g(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new TypeError("Hash must wrapped by utils.createHasher");
  if (Wn(e.outputLen), Wn(e.blockLen), e.outputLen < 1)
    throw new Error('"outputLen" must be >= 1');
  if (e.blockLen < 1)
    throw new Error('"blockLen" must be >= 1');
}
function Mo(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function _f(e, t) {
  qn(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new RangeError('"digestInto() output" expected to be of length >=' + n);
}
function Gx(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function Gn(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Tl(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Pn(e, t) {
  return e << 32 - t | e >>> t;
}
function Vs(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const Zx = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function Yx(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function Xx(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = Yx(e[t]);
  return e;
}
const Ch = Zx ? (e) => e : Xx, Ug = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", Jx = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function Af(e) {
  if (qn(e), Ug)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += Jx[e[n]];
  return t;
}
const nr = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function Th(e) {
  if (e >= nr._0 && e <= nr._9)
    return e - nr._0;
  if (e >= nr.A && e <= nr.F)
    return e - (nr.A - 10);
  if (e >= nr.a && e <= nr.f)
    return e - (nr.a - 10);
}
function Ef(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  if (Ug)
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
    const a = Th(e.charCodeAt(o)), s = Th(e.charCodeAt(o + 1));
    if (a === void 0 || s === void 0) {
      const c = e[o] + e[o + 1];
      throw new RangeError('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = a * 16 + s;
  }
  return r;
}
function Qx(...e) {
  let t = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    qn(i), t += i.length;
  }
  const n = new Uint8Array(t);
  for (let r = 0, i = 0; r < e.length; r++) {
    const o = e[r];
    n.set(o, i), i += o.length;
  }
  return n;
}
function Zd(e, t = {}) {
  const n = (i, o) => e(o).update(i).digest(), r = e(void 0);
  return n.outputLen = r.outputLen, n.blockLen = r.blockLen, n.canXOF = r.canXOF, n.create = (i) => e(i), Object.assign(n, t), Object.freeze(n);
}
function If(e = 32) {
  Wn(e, "bytesLength");
  const t = typeof globalThis == "object" ? globalThis.crypto : null;
  if (typeof t?.getRandomValues != "function")
    throw new Error("crypto.getRandomValues must be defined");
  if (e > 65536)
    throw new RangeError(`"bytesLength" expected <= 65536, got ${e}`);
  return t.getRandomValues(new Uint8Array(e));
}
const Hg = (e) => ({
  // Current NIST hashAlgs suffixes used here fit in one DER subidentifier octet.
  // Larger suffix values would need base-128 OID encoding and a different length byte.
  oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, e])
});
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const be = (e, t, n) => qn(e, t, n), Lg = Wn, X = Af, qt = (...e) => Qx(...e), qe = (e) => Ef(e), Pf = Kg, Cf = (e) => If(e), Yc = /* @__PURE__ */ BigInt(0), _u = /* @__PURE__ */ BigInt(1);
function ci(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function Tf(e) {
  if (typeof e == "bigint") {
    if (!Rc(e))
      throw new RangeError("positive bigint expected, got " + e);
  } else
    Lg(e);
  return e;
}
function Xc(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected number, got type=" + typeof e);
  }
  if (!Number.isSafeInteger(e)) {
    const n = t && `"${t}" `;
    throw new RangeError(n + "expected safe integer, got " + e);
  }
}
function Ws(e) {
  const t = Tf(e).toString(16);
  return t.length & 1 ? "0" + t : t;
}
function zg(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  return e === "" ? Yc : BigInt("0x" + e);
}
function Ps(e) {
  return zg(Af(e));
}
function Do(e) {
  return zg(Af(Au(qn(e)).reverse()));
}
function Of(e, t) {
  if (Wn(t), t === 0)
    throw new RangeError("zero length");
  e = Tf(e);
  const n = e.toString(16);
  if (n.length > t * 2)
    throw new RangeError("number too large");
  return Ef(n.padStart(t * 2, "0"));
}
function Ng(e, t) {
  return Of(e, t).reverse();
}
function re(e, t) {
  if (e = be(e), t = be(t), e.length !== t.length)
    return !1;
  let n = 0;
  for (let r = 0; r < e.length; r++)
    n |= e[r] ^ t[r];
  return n === 0;
}
function Au(e) {
  return Uint8Array.from(be(e));
}
function e1(e) {
  if (typeof e != "string")
    throw new TypeError("ascii string expected, got " + typeof e);
  return Uint8Array.from(e, (t, n) => {
    const r = t.charCodeAt(0);
    if (t.length !== 1 || r > 127)
      throw new RangeError(`string contains non-ASCII character "${e[n]}" with code ${r} at position ${n}`);
    return r;
  });
}
const Rc = (e) => typeof e == "bigint" && Yc <= e;
function t1(e, t, n) {
  return Rc(e) && Rc(t) && Rc(n) && t <= e && e < n;
}
function Jc(e, t, n, r) {
  if (!t1(t, n, r))
    throw new RangeError("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function Rf(e) {
  if (e < Yc)
    throw new Error("expected non-negative bigint, got " + e);
  let t;
  for (t = 0; e > Yc; e >>= _u, t += 1)
    ;
  return t;
}
const Bf = (e) => (_u << BigInt(e)) - _u;
function n1(e, t, n) {
  if (Wn(e, "hashLen"), Wn(t, "qByteLen"), typeof n != "function")
    throw new TypeError("hmacFn must be a function");
  const r = (w) => new Uint8Array(w), i = Uint8Array.of(), o = Uint8Array.of(0), a = Uint8Array.of(1), s = 1e3;
  let c = r(e), d = r(e), l = 0;
  const u = () => {
    c.fill(1), d.fill(0), l = 0;
  }, f = (...w) => n(d, qt(c, ...w)), p = (w = i) => {
    d = f(o, w), c = f(), w.length !== 0 && (d = f(a, w), c = f());
  }, h = () => {
    if (l++ >= s)
      throw new Error("drbg: tried max amount of iterations");
    let w = 0;
    const m = [];
    for (; w < t; ) {
      c = f();
      const v = c.slice();
      m.push(v), w += c.length;
    }
    return qt(...m);
  };
  return (w, m) => {
    u(), p(w);
    let v;
    for (; (v = m(h())) === void 0; )
      p();
    return u(), v;
  };
}
function da(e, t = {}, n = {}) {
  if (Object.prototype.toString.call(e) !== "[object Object]")
    throw new TypeError("expected valid options object");
  function r(o, a, s) {
    if (!s && a !== "function" && !Object.hasOwn(e, o))
      throw new TypeError(`param "${o}" is invalid: expected own property`);
    const c = e[o];
    if (s && c === void 0)
      return;
    const d = typeof c;
    if (d !== a || c === null)
      throw new TypeError(`param "${o}" is invalid: expected ${a}, got ${d}`);
  }
  const i = (o, a) => Object.entries(o).forEach(([s, c]) => r(s, c, a));
  i(t, !1), i(n, !0);
}
const Oh = () => {
  throw new Error("not implemented");
}, Zr = "avibe.vault.crypto", Yr = 2, he = {
  sandboxVersion: "0.1.0",
  // Resource hashes are the authority; this source-input identity additionally
  // binds ready/handshake and same-release top-level ceremony pairing.
  buildHash: "00592647755134380e4a6ba89c783cbe08e23771a3c6ece89c228e88d2470613"
};
function Mg(e) {
  if (!Yd(e)) return;
  const { up: t, uv: n, be: r, bs: i } = e;
  if (!(typeof t != "boolean" || typeof n != "boolean" || typeof r != "boolean" || typeof i != "boolean"))
    return { up: t, uv: n, be: r, bs: i };
}
function Rh(e) {
  if (!Yd(e)) return;
  const t = Mg(e.auth_flags), { factor_match: n, copy_index: r } = e, i = {};
  return t && (i.auth_flags = t), (n === "matched" || n === "unmatched" || n === "unknown") && (i.factor_match = n), n === "matched" && typeof r == "number" && Number.isInteger(r) && r >= 0 && r < 4294967295 && (i.copy_index = r), t || i.factor_match ? i : void 0;
}
function Bh(e) {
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
class y extends Error {
  code;
  retryable;
  diagnostics;
  madePasskey;
  constructor(t, n, r = !1, i, o) {
    const a = Bh(t);
    super(a ?? n ?? t), this.code = t, this.retryable = r, a && (this.diagnostics = Rh(i)), t === "passkey_rotate_expired" && typeof o?.madePasskey == "boolean" && (this.madePasskey = o.madePasskey);
  }
  toPayload() {
    const t = Bh(this.code), n = t ? Rh(this.diagnostics) : void 0;
    return {
      code: this.code,
      message: t ?? this.message,
      retryable: this.retryable,
      ...n ? { diagnostics: n } : {},
      ...this.code === "passkey_rotate_expired" && typeof this.madePasskey == "boolean" ? { madePasskey: this.madePasskey } : {}
    };
  }
}
function Kh(e) {
  let t;
  try {
    t = new URL(e);
  } catch {
    return !1;
  }
  const n = t.hostname.toLowerCase();
  return n === "localhost" || n === "127.0.0.1" || n === "::1" || n === "[::1]" ? t.protocol === "http:" || t.protocol === "https:" : !!(t.protocol === "https:" && (n === "avibe.bot" || n.endsWith(".avibe.bot")));
}
function r1(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return t.channel === Zr && t.version === Yr && typeof t.id == "string" && t.id.length > 0 && typeof t.op == "string";
}
const i1 = /^[A-Za-z0-9_-]{16,128}$/;
function Yd(e) {
  return typeof e == "object" && e !== null;
}
function o1(e) {
  return Yd(e) ? e.channel === Zr && e.version === Yr && e.kind === "event" && e.event === "confirm.surface" : !1;
}
class a1 {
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
        channel: Zr,
        version: Yr,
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
      channel: Zr,
      version: Yr,
      build: he,
      capabilities: {
        operations: Array.from(this.handlers.keys())
      }
    });
  }
  async onMessage(t) {
    if (window.parent === window || t.source !== window.parent || !Kh(t.origin)) return;
    if (o1(t.data)) {
      if (t.origin === this.pinnedParentOrigin && t.source === this.pinnedSource) {
        const c = t.data.surface ?? t.data.payload;
        c !== void 0 && this.recordParentSurfaceEvent(t.data, c);
      }
      return;
    }
    if (!r1(t.data)) return;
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
    if (n.authorizationWindow !== void 0 && (typeof n.authorizationWindow != "string" || !i1.test(n.authorizationWindow))) {
      this.reply(t.source, this.fail(n.id, "invalid_payload", "authorizationWindow is invalid")), r && this.clearPin();
      return;
    }
    let o = n.authorizationWindow;
    const a = {
      ...n.surface !== void 0 ? { surface: this.parentSurface(n.surface) } : {}
    };
    this.activeSurfaceSlots.set(n.id, a);
    const s = {
      ...a.surface ? { surface: a.surface } : {},
      latestSurface: () => a.surface,
      takeAuthorizationWindow: () => {
        const c = o;
        return o = void 0, c;
      }
    };
    try {
      const c = await i(n.payload, s);
      this.reply(t.source, {
        channel: Zr,
        version: Yr,
        id: n.id,
        ok: !0,
        result: c
      });
    } catch (c) {
      const d = c instanceof y ? c.toPayload() : { code: "internal_error", retryable: !1 };
      this.reply(t.source, { channel: Zr, version: Yr, id: n.id, ok: !1, error: d }), r && this.clearPin();
    } finally {
      this.activeSurfaceSlots.delete(n.id);
    }
  }
  validateInitialHandshake(t, n) {
    if (t.op !== "handshake" || !Yd(t.payload)) return null;
    const r = t.payload.parentOrigin, i = t.payload.nonce;
    return typeof r != "string" || r !== n || !Kh(r) || typeof i != "string" || i.length < 16 || i.length > 256 ? null : i;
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
    return { channel: Zr, version: Yr, id: t, ok: !1, error: { code: n, message: r, retryable: i } };
  }
  reply(t, n) {
    !t || this.pinnedParentOrigin === null || t.postMessage(n, this.pinnedParentOrigin);
  }
  postToParent(t, n) {
    t.postMessage(n, "*");
  }
}
function Kf() {
  return new URLSearchParams((window.location.hash ?? "").slice(1));
}
function Dg(e, t, n, r = {}) {
  const i = new URL(window.location.href);
  return he.buildHash !== "dev" && (i.pathname = `/v/${he.buildHash}/index.html`), i.search = "", i.hash = new URLSearchParams({ mode: e, id: t, ...n, ...r }).toString(), i.toString();
}
function _i(e) {
  if (!e || typeof e != "object") return !1;
  const t = e;
  return t.buildHash === he.buildHash && t.sandboxVersion === he.sandboxVersion;
}
async function s1() {
  if (he.buildHash === "dev") return;
  const e = new URL(window.location.href);
  if (e.pathname !== `/v/${he.buildHash}/index.html` || e.search)
    throw new Error("Sandbox release document URL mismatch");
  const t = document.querySelectorAll('link[rel="stylesheet"]');
  if (t.length !== 1 || !t[0].integrity.startsWith("sha256-") || !t[0].href.startsWith(`${e.origin}/v/${he.buildHash}/assets/`))
    throw new Error("Sandbox release stylesheet is not pinned");
  const n = t[0];
  n.sheet || await new Promise((r, i) => {
    const o = () => s(new Error("Sandbox release stylesheet failed integrity or loading")), a = () => n.sheet ? s() : o(), s = (d) => {
      clearTimeout(c), n.removeEventListener("load", a), n.removeEventListener("error", o), window.removeEventListener("load", a), window.removeEventListener("pagehide", o), d ? i(d) : r();
    }, c = setTimeout(o, 1e4);
    n.addEventListener("load", a, { once: !0 }), n.addEventListener("error", o, { once: !0 }), window.addEventListener("load", a, { once: !0 }), window.addEventListener("pagehide", o, { once: !0 }), (n.sheet || document.readyState === "complete") && a();
  });
}
class Sn extends Error {
  constructor(t) {
    let n;
    t instanceof Error ? n = t.message : typeof t == "string" ? n = t : n = "", super(n), this.name = this.constructor.name;
  }
}
class Bn extends Sn {
}
class Bc extends Sn {
}
class qs extends Sn {
}
class c1 extends Sn {
}
class d1 extends Sn {
}
class l1 extends Sn {
}
class u1 extends Sn {
}
class f1 extends Sn {
}
class p1 extends Sn {
}
class h1 extends Sn {
}
class $f extends Sn {
}
const y1 = {}, Fg = w1(globalThis, y1);
function w1(e, t) {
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
      return [...r.filter((a) => !o.has(a)), ...i];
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
async function g1() {
  if (Fg !== void 0 && globalThis.crypto !== void 0)
    return globalThis.crypto.subtle;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Vx);
    return e.subtle;
  } catch (e) {
    throw new $f(e);
  }
}
class Uf {
  constructor() {
    Object.defineProperty(this, "_api", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    });
  }
  async _setup() {
    this._api === void 0 && (this._api = await g1());
  }
}
const Cr = {
  Base: 0,
  Psk: 1,
  Auth: 2,
  AuthPsk: 3
}, $h = {
  DhkemX25519HkdfSha256: 32
}, jg = {
  HkdfSha256: 1
}, Hf = {
  Aes128Gcm: 1,
  Aes256Gcm: 2,
  ExportOnly: 65535
}, Qc = 8192, m1 = 268435456, Uh = 32, _t = /* @__PURE__ */ new Uint8Array(0), Kn = 0n, so = 1n, Gs = 2n, b1 = /* @__PURE__ */ new Uint8Array([
  75,
  69,
  77,
  0,
  0
]), Hh = /* @__PURE__ */ new Uint8Array([
  72,
  80,
  75,
  69,
  45,
  118,
  49
]);
function Kc(e) {
  return new Uint8Array(Re(e));
}
function Re(e) {
  return e instanceof ArrayBuffer ? e : ArrayBuffer.isView(e) ? new Uint8Array(e.buffer, e.byteOffset, e.byteLength).slice().buffer : new Uint8Array(e).slice().buffer;
}
class v1 extends Uf {
  constructor() {
    super(), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: jg.HkdfSha256
    }), Object.defineProperty(this, "hashSize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 0
    }), Object.defineProperty(this, "_suiteId", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: _t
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
    return r.set(Hh, 0), r.set(this._suiteId, 7), r.set(t, 7 + this._suiteId.byteLength), r.set(n, 7 + this._suiteId.byteLength + t.byteLength), r;
  }
  buildLabeledInfo(t, n, r) {
    this._checkInit();
    const i = new Uint8Array(9 + this._suiteId.byteLength + t.byteLength + n.byteLength);
    return i.set(new Uint8Array([0, r]), 0), i.set(Hh, 2), i.set(this._suiteId, 9), i.set(t, 9 + this._suiteId.byteLength), i.set(n, 9 + this._suiteId.byteLength + t.byteLength), i;
  }
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : Re(t);
    if (r.byteLength !== this.hashSize)
      throw new Bn("The salt length must be the same as the hashSize");
    const i = Re(n), o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
  async expand(t, n, r) {
    await this._setup();
    const i = Re(t), o = await this._api.importKey("raw", i, this.algHash, !1, [
      "sign"
    ]), a = new ArrayBuffer(r), s = new Uint8Array(a);
    let c = _t;
    const d = Kc(n), l = new Uint8Array(1);
    if (r > 255 * this.hashSize)
      throw new Error("Entropy limit reached");
    const u = new Uint8Array(this.hashSize + d.length + 1);
    for (let f = 1, p = 0; p < s.length; f++)
      l[0] = f, u.set(c, 0), u.set(d, c.length), u.set(l, c.length + d.length), c = new Uint8Array(await this._api.sign("HMAC", o, u.slice(0, c.length + d.length + 1))), s.length - p >= c.length ? (s.set(c, p), p += c.length) : (s.set(c.slice(0, s.length - p), p), p += s.length - p);
    return a;
  }
  async extractAndExpand(t, n, r, i) {
    await this._setup();
    const o = Re(n), a = await this._api.importKey("raw", o, "HKDF", !1, ["deriveBits"]);
    return await this._api.deriveBits({
      name: "HKDF",
      hash: this.algHash.hash,
      salt: Re(t),
      info: Re(r)
    }, a, i * 8);
  }
  async labeledExtract(t, n, r) {
    return await this.extract(t, this.buildLabeledIkm(n, r));
  }
  async labeledExpand(t, n, r, i) {
    return await this.expand(t, this.buildLabeledInfo(n, r, i), i);
  }
  _checkInit() {
    if (this._suiteId === _t)
      throw new Error("Not initialized. Call init()");
  }
}
class Vg extends v1 {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: jg.HkdfSha256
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
const ka = (e) => typeof e == "object" && e !== null && typeof e.privateKey == "object" && typeof e.publicKey == "object";
function La(e, t) {
  if (t <= 0)
    throw new Error("i2Osp: too small size");
  if (e >= 256 ** t)
    throw new Error("i2Osp: too large integer");
  const n = new Uint8Array(t);
  for (let r = 0; r < t && e; r++)
    n[t - (r + 1)] = e % 256, e = Math.floor(e / 256);
  return n;
}
function Zs(e, t) {
  const n = new Uint8Array(e.length + t.length);
  return n.set(e, 0), n.set(t, e.length), n;
}
function Lh(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = atob(t), r = new Uint8Array(n.length);
  for (let i = 0; i < n.length; i++)
    r[i] = n.charCodeAt(i);
  return r;
}
async function k1() {
  if (typeof Fg < "u" && globalThis.crypto !== void 0)
    return globalThis.crypto;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Vx);
    return e;
  } catch {
    throw new Error("failed to load Crypto");
  }
}
function x1(e, t) {
  if (e.byteLength !== t.byteLength)
    throw new Error("xor: different length inputs");
  const n = new Uint8Array(e.byteLength);
  for (let r = 0; r < e.byteLength; r++)
    n[r] = e[r] ^ t[r];
  return n;
}
const S1 = /* @__PURE__ */ new Uint8Array([
  101,
  97,
  101,
  95,
  112,
  114,
  107
]), _1 = /* @__PURE__ */ new Uint8Array([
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
function A1(e, t, n) {
  const r = new Uint8Array(e.length + t.length + n.length);
  return r.set(e, 0), r.set(t, e.length), r.set(n, e.length + t.length), r;
}
class E1 {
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
    const i = new Uint8Array(b1);
    i.set(La(this.id, 2), 3), this._kdf.init(i);
  }
  async serializePublicKey(t) {
    return await this._prim.serializePublicKey(t);
  }
  async deserializePublicKey(t) {
    return await this._prim.deserializePublicKey(Re(t));
  }
  async serializePrivateKey(t) {
    return await this._prim.serializePrivateKey(t);
  }
  async deserializePrivateKey(t) {
    return await this._prim.deserializePrivateKey(Re(t));
  }
  async importKey(t, n, r = !0) {
    return await this._prim.importKey(t, n, r);
  }
  async generateKeyPair() {
    return await this._prim.generateKeyPair();
  }
  async deriveKeyPair(t) {
    const n = Re(t);
    if (n.byteLength > Qc)
      throw new Bn("Too long ikm");
    return await this._prim.deriveKeyPair(n);
  }
  async encap(t) {
    let n;
    t.ekm === void 0 ? n = await this.generateKeyPair() : ka(t.ekm) ? n = t.ekm : n = await this.deriveKeyPair(t.ekm);
    const r = await this._prim.serializePublicKey(n.publicKey), i = await this._prim.serializePublicKey(t.recipientPublicKey);
    try {
      let o;
      if (t.senderKey === void 0)
        o = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey));
      else {
        const c = ka(t.senderKey) ? t.senderKey.privateKey : t.senderKey, d = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey)), l = new Uint8Array(await this._prim.dh(c, t.recipientPublicKey));
        o = Zs(d, l);
      }
      let a;
      if (t.senderKey === void 0)
        a = Zs(new Uint8Array(r), new Uint8Array(i));
      else {
        const c = ka(t.senderKey) ? t.senderKey.publicKey : await this._prim.derivePublicKey(t.senderKey), d = await this._prim.serializePublicKey(c);
        a = A1(new Uint8Array(r), new Uint8Array(i), new Uint8Array(d));
      }
      const s = await this._generateSharedSecret(o, a);
      return {
        enc: r,
        sharedSecret: s
      };
    } catch (o) {
      throw new c1(o);
    }
  }
  async decap(t) {
    const n = Re(t.enc), r = await this._prim.deserializePublicKey(n), i = ka(t.recipientKey) ? t.recipientKey.privateKey : t.recipientKey, o = ka(t.recipientKey) ? t.recipientKey.publicKey : await this._prim.derivePublicKey(t.recipientKey), a = await this._prim.serializePublicKey(o);
    try {
      let s;
      if (t.senderPublicKey === void 0)
        s = new Uint8Array(await this._prim.dh(i, r));
      else {
        const d = new Uint8Array(await this._prim.dh(i, r)), l = new Uint8Array(await this._prim.dh(i, t.senderPublicKey));
        s = Zs(d, l);
      }
      let c;
      if (t.senderPublicKey === void 0)
        c = Zs(new Uint8Array(n), new Uint8Array(a));
      else {
        const d = await this._prim.serializePublicKey(t.senderPublicKey);
        c = new Uint8Array(n.byteLength + a.byteLength + d.byteLength), c.set(new Uint8Array(n), 0), c.set(new Uint8Array(a), n.byteLength), c.set(new Uint8Array(d), n.byteLength + a.byteLength);
      }
      return await this._generateSharedSecret(s, c);
    } catch (s) {
      throw new d1(s);
    }
  }
  async _generateSharedSecret(t, n) {
    const r = this._kdf.buildLabeledIkm(S1, t), i = this._kdf.buildLabeledInfo(_1, n, this.secretSize);
    return await this._kdf.extractAndExpand(_t, r, i, this.secretSize);
  }
}
const Ys = ["deriveBits"], I1 = /* @__PURE__ */ new Uint8Array([
  100,
  107,
  112,
  95,
  112,
  114,
  107
]), P1 = /* @__PURE__ */ new Uint8Array([115, 107]);
class co {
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
class C1 {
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
      return Promise.reject(new Bc(n));
    }
  }
  async deserializePublicKey(t) {
    try {
      return await this._importRawKey(Re(t), !0);
    } catch (n) {
      throw new qs(n);
    }
  }
  serializePrivateKey(t) {
    try {
      return Promise.resolve(t.key.buffer);
    } catch (n) {
      return Promise.reject(new Bc(n));
    }
  }
  async deserializePrivateKey(t) {
    try {
      return await this._importRawKey(Re(t), !1);
    } catch (n) {
      throw new qs(n);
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
      throw new qs(i);
    }
  }
  async generateKeyPair() {
    try {
      const t = await this._curve.utils.randomSecretKey(), n = new co(this._algName, t, "private", Ys);
      return { publicKey: await this.derivePublicKey(n), privateKey: n };
    } catch (t) {
      throw new $f(t);
    }
  }
  async deriveKeyPair(t) {
    try {
      const n = Re(t), r = await this._hkdf.labeledExtract(_t.buffer, I1, new Uint8Array(n)), i = await this._hkdf.labeledExpand(r, P1, _t, this._nSk), o = new co(this._algName, new Uint8Array(i), "private", Ys);
      return {
        privateKey: o,
        publicKey: await this.derivePublicKey(o)
      };
    } catch (n) {
      throw new h1(n);
    }
  }
  derivePublicKey(t) {
    try {
      const n = this._curve.getPublicKey(t.key);
      return Promise.resolve(new co(this._algName, n, "public"));
    } catch (n) {
      return Promise.reject(new qs(n));
    }
  }
  dh(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t.key, n.key).buffer);
    } catch (r) {
      return Promise.reject(new Bc(r));
    }
  }
  _importRawKey(t, n) {
    return new Promise((r, i) => {
      n && t.byteLength !== this._nPk && i(new Error("Invalid length of the key")), !n && t.byteLength !== this._nSk && i(new Error("Invalid length of the key")), r(new co(this._algName, new Uint8Array(t), n ? "public" : "private", n ? [] : Ys));
    });
  }
  _importJWK(t, n) {
    return new Promise((r, i) => {
      t.kty !== "OKP" && i(new Error(`Invalid kty: ${t.kty}`)), t.crv !== this._algName && i(new Error(`Invalid crv: ${t.crv}`)), n ? (typeof t.d < "u" && i(new Error("Invalid key: `d` should not be set")), typeof t.x != "string" && i(new Error("Invalid key: `x` not found")), r(new co(this._algName, Lh(t.x), "public"))) : (typeof t.d != "string" && i(new Error("Invalid key: `d` not found")), r(new co(this._algName, Lh(t.d), "private", Ys)));
    });
  }
}
const T1 = ["encrypt", "decrypt"];
function O1(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Qa(e, t = "") {
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new Error(`${n}expected integer >0, got ${e}`);
  }
}
function wr(e, t, n = "") {
  const r = O1(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const a = n && `"${n}" `, s = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(a + "expected Uint8Array" + s + ", got " + c);
  }
  return e;
}
function ed(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function R1(e, t) {
  wr(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new Error('"digestInto() output" expected to be of length >=' + n);
}
function B1(e) {
  if (typeof e == "bigint") {
    if (!$c(e))
      throw new Error("positive bigint expected, got " + e);
  } else
    Qa(e);
  return e;
}
function td(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
const K1 = /* @__PURE__ */ new Uint32Array([287454020]), $1 = /* @__PURE__ */ new Uint8Array(K1.buffer);
$1[0];
function Ol(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Cn(e, t) {
  return e << 32 - t | e >>> t;
}
const Wg = /* @ts-ignore: to use toHex */ typeof Uint8Array.from([]).toHex == "function" && // @ts-ignore: to use fromHex
typeof Uint8Array.fromHex == "function", U1 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0")), H1 = [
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
function L1(e) {
  if (wr(e), Wg)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += U1[e[n]];
  return t;
}
const rr = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function Eu(e) {
  if (e >= rr._0 && e <= rr._9)
    return e - rr._0;
  if (e >= rr.A && e <= rr.F)
    return e - (rr.A - 10);
  if (e >= rr.a && e <= rr.f)
    return e - (rr.a - 10);
}
function z1(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (Wg)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const a = Eu(e.charCodeAt(o)), s = Eu(e.charCodeAt(o + 1));
    if (a === void 0 || s === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = a * 16 + s;
  }
  return r;
}
function N1(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  let t = Kn;
  for (let n = 0; n < e.length; n++) {
    const r = Eu(e.charCodeAt(n));
    if (r === void 0)
      throw new Error('hex string expected, got non-hex character "' + e[n] + '" at index ' + n);
    t = t << 4n | H1[r];
  }
  return t;
}
function M1(e) {
  Qa(e, "numberToBigint");
  let t = e, n = Kn, r = 1n;
  for (; t > 0; )
    t % 2 === 1 && (n += r), t = Math.floor(t / 2), r <<= 1n;
  return n;
}
function zh(e) {
  return N1(L1(Iu(wr(e)).reverse()));
}
function D1(e, t) {
  Qa(t), e = B1(e);
  const n = z1(e.toString(16).padStart(t * 2, "0"));
  if (n.length !== t)
    throw new Error("number too large");
  return n;
}
function F1(e, t) {
  return D1(e, t).reverse();
}
function Iu(e) {
  return Uint8Array.from(e);
}
function $c(e) {
  return typeof e == "bigint" && Kn <= e;
}
function j1(e, t, n) {
  return $c(e) && $c(t) && $c(n) && t <= e && e < n;
}
function Nh(e, t, n, r) {
  if (!j1(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function V1(e, t = {}, n = {}) {
  if (!e || typeof e != "object")
    throw new Error("expected valid options object");
  function r(o, a, s) {
    const c = e[o];
    if (s && c === void 0)
      return;
    const d = typeof c;
    if (d !== a || c === null)
      throw new Error(`param "${o}" is invalid: expected ${a}, got ${d}`);
  }
  const i = (o, a) => Object.entries(o).forEach(([s, c]) => r(s, c, a));
  i(t, !1), i(n, !0);
}
async function W1(e = 32) {
  const t = await k1(), n = new Uint8Array(e);
  return t.getRandomValues(n), n;
}
function q1(e) {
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
function G1(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash must wrapped by utils.createHasher");
  Qa(e.outputLen), Qa(e.blockLen);
}
function Z1(e, t = {}) {
  const n = (o, a) => e(a).update(o).digest(), r = e(void 0), i = Object.assign(n, {
    outputLen: r.outputLen,
    blockLen: r.blockLen,
    create: (o) => e(o),
    ...t
  });
  return Object.freeze(i);
}
let qg = class {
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
    }), G1(t), wr(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), td(i);
  }
  update(t) {
    return ed(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    ed(this), wr(t, this.outputLen, "output"), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
  }
  digest() {
    const t = new Uint8Array(this.oHash.outputLen);
    return this.digestInto(t), t;
  }
  _cloneInto(t) {
    t ||= Object.create(Object.getPrototypeOf(this), {});
    const { oHash: n, iHash: r, finished: i, destroyed: o, blockLen: a, outputLen: s } = this;
    return t = t, t.finished = i, t.destroyed = o, t.blockLen = a, t.outputLen = s, t.oHash = n._cloneInto(t.oHash), t.iHash = r._cloneInto(t.iHash), t;
  }
  clone() {
    return this._cloneInto();
  }
  destroy() {
    this.destroyed = !0, this.oHash.destroy(), this.iHash.destroy();
  }
};
const Gg = (e, t, n) => new qg(e, t).update(n).digest();
Gg.create = (e, t) => new qg(e, t);
function Y1(e, t, n) {
  return e & t ^ ~e & n;
}
function X1(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let J1 = class {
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
    }), this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Ol(this.buffer);
  }
  update(t) {
    ed(this), wr(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = Ol(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    ed(this), R1(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, td(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, M1(this.length * 8), o), this.process(r, 0);
    const s = Ol(t), c = this.outputLen;
    if (c % 4)
      throw new Error("_sha2: outputLen must be aligned to 32bit");
    const d = c / 4, l = this.get();
    if (d > l.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let u = 0; u < d; u++)
      s.setUint32(4 * u, l[u], o);
  }
  digest() {
    const { buffer: t, outputLen: n } = this;
    this.digestInto(t);
    const r = t.slice(0, n);
    return this.destroy(), r;
  }
  _cloneInto(t) {
    t ||= new this.constructor(), t.set(...this.get());
    const { blockLen: n, buffer: r, length: i, finished: o, destroyed: a, pos: s } = this;
    return t.destroyed = a, t.finished = o, t.length = i, t.pos = s, i % n && t.buffer.set(r), t;
  }
  clone() {
    return this._cloneInto();
  }
};
const Tr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), Q1 = /* @__PURE__ */ Uint32Array.from([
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
let e2 = class extends J1 {
  constructor(t) {
    super(64, t, 8, !1);
  }
  get() {
    const { A: t, B: n, C: r, D: i, E: o, F: a, G: s, H: c } = this;
    return [t, n, r, i, o, a, s, c];
  }
  set(t, n, r, i, o, a, s, c) {
    this.A = t | 0, this.B = n | 0, this.C = r | 0, this.D = i | 0, this.E = o | 0, this.F = a | 0, this.G = s | 0, this.H = c | 0;
  }
  process(t, n) {
    for (let u = 0; u < 16; u++, n += 4)
      Or[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Or[u - 15], p = Or[u - 2], h = Cn(f, 7) ^ Cn(f, 18) ^ f >>> 3, g = Cn(p, 17) ^ Cn(p, 19) ^ p >>> 10;
      Or[u] = g + Or[u - 7] + h + Or[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Cn(s, 6) ^ Cn(s, 11) ^ Cn(s, 25), p = l + f + Y1(s, c, d) + Q1[u] + Or[u] | 0, g = (Cn(r, 2) ^ Cn(r, 13) ^ Cn(r, 22)) + X1(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    td(Or);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), td(this.buffer);
  }
}, t2 = class extends e2 {
  constructor() {
    super(32), Object.defineProperty(this, "A", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Tr[0] | 0
    }), Object.defineProperty(this, "B", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Tr[1] | 0
    }), Object.defineProperty(this, "C", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Tr[2] | 0
    }), Object.defineProperty(this, "D", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Tr[3] | 0
    }), Object.defineProperty(this, "E", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Tr[4] | 0
    }), Object.defineProperty(this, "F", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Tr[5] | 0
    }), Object.defineProperty(this, "G", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Tr[6] | 0
    }), Object.defineProperty(this, "H", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Tr[7] | 0
    });
  }
};
const n2 = /* @__PURE__ */ Z1(
  () => new t2(),
  /* @__PURE__ */ q1(1)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function Zg(e, t) {
  const n = e % t;
  return n >= Kn ? n : t + n;
}
function sn(e, t, n) {
  let r = e;
  for (; t-- > Kn; )
    r *= r, r %= n;
  return r;
}
function r2(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function i2(e) {
  return V1(e, {
    adjustScalarBytes: "function",
    powPminus2: "function"
  }), Object.freeze({ ...e });
}
function o2(e) {
  const t = i2(e), { P: n, type: r, adjustScalarBytes: i, powPminus2: o, randomBytes: a } = t, s = r === "x25519";
  if (!s && r !== "x448")
    throw new Error("invalid type");
  const c = a || W1, d = s ? 255n : 448n, l = s ? 32 : 56, u = s ? 9n : 5n, f = s ? 121665n : 39081n, p = s ? Gs ** 254n : Gs ** 447n, h = s ? 8n * Gs ** 251n - so : 4n * Gs ** 445n - so, g = p + h + so, w = (_) => Zg(_, n), m = v(u);
  function v(_) {
    return F1(w(_), l);
  }
  function x(_) {
    const A = Iu(wr(_, l, "uCoordinate"));
    return s && (A[31] &= 127), w(zh(A));
  }
  function b(_) {
    return zh(i(Iu(wr(_, l, "scalar"))));
  }
  function k(_, A) {
    const O = M(x(A), b(_));
    if (O === Kn)
      throw new Error("invalid private or public key received");
    return v(O);
  }
  function B(_) {
    return k(_, m);
  }
  const U = B, L = k;
  function R(_, A, O) {
    const H = w(_ * (A - O));
    return A = w(A - H), O = w(O + H), { x_2: A, x_3: O };
  }
  function M(_, A) {
    Nh("u", _, Kn, n), Nh("scalar", A, p, g);
    const O = A, H = _;
    let P = so, S = Kn, T = _, C = so, K = Kn;
    for (let $ = d - 1n; $ >= Kn; $--) {
      const z = O >> $ & so;
      K ^= z, { x_2: P, x_3: T } = R(K, P, T), { x_2: S, x_3: C } = R(K, S, C), K = z;
      const q = P + S, Z = w(q * q), D = P - S, j = w(D * D), G = Z - j, Y = T + C, ee = T - C, Se = w(ee * q), ot = w(Y * D), Mt = Se + ot, An = Se - ot;
      T = w(Mt * Mt), C = w(H * w(An * An)), P = w(Z * j), S = w(G * (Z + w(f * G)));
    }
    ({ x_2: P, x_3: T } = R(K, P, T)), { x_2: S, x_3: C } = R(K, S, C);
    const N = o(S);
    return w(P * N);
  }
  const V = {
    secretKey: l,
    publicKey: l,
    seed: l
  }, I = async (_) => (_ === void 0 && (_ = await c(l)), wr(_, V.seed, "seed"), _), E = { randomSecretKey: I };
  return Object.freeze({
    keygen: r2(I, U),
    getSharedSecret: L,
    getPublicKey: U,
    scalarMult: k,
    scalarMultBase: B,
    utils: E,
    GuBytes: m.slice(),
    lengths: V
  });
}
class a2 extends Uf {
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
    }), this._rawKey = Re(t);
  }
  async seal(t, n, r) {
    await this._setupKey();
    const i = {
      name: "AES-GCM",
      iv: Re(t),
      additionalData: Re(r)
    };
    return await this._api.encrypt(i, this._key, Re(n));
  }
  async open(t, n, r) {
    await this._setupKey();
    const i = {
      name: "AES-GCM",
      iv: Re(t),
      additionalData: Re(r)
    };
    return await this._api.decrypt(i, this._key, Re(n));
  }
  async _setupKey() {
    if (this._key !== void 0)
      return;
    await this._setup();
    const t = await this._importKey(this._rawKey);
    new Uint8Array(this._rawKey).fill(0), this._key = t;
  }
  async _importKey(t) {
    return await this._api.importKey("raw", t, { name: "AES-GCM" }, !0, T1);
  }
}
class s2 {
  constructor() {
    Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Hf.Aes128Gcm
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
    return new a2(t);
  }
}
class c2 extends s2 {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Hf.Aes256Gcm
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
function Mh() {
  return new Promise((e, t) => {
    t(new $f("Not supported"));
  });
}
const d2 = new Uint8Array([115, 101, 99]);
class Lf {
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
    return await Mh();
  }
  async open(t, n) {
    return await Mh();
  }
  async export(t, n) {
    const r = Re(t);
    if (r.byteLength > Qc)
      throw new Bn("Too long exporter context");
    try {
      return await this._kdf.labeledExpand(this.exporterSecret, d2, new Uint8Array(r), n);
    } catch (i) {
      throw new l1(i);
    }
  }
}
class l2 extends Lf {
}
class u2 extends Lf {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), this.enc = i;
  }
}
class Yg extends Lf {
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
    const n = La(t.seq, t.baseNonce.byteLength);
    return x1(t.baseNonce, n).buffer;
  }
  incrementSeq(t) {
    if (t.seq > Number.MAX_SAFE_INTEGER)
      throw new p1("Message limit reached");
    t.seq += 1;
  }
}
var f2 = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, p2 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Uc;
class Xg {
  constructor() {
    Uc.set(this, Promise.resolve());
  }
  async lock() {
    let t;
    const n = new Promise((i) => {
      t = i;
    }), r = f2(this, Uc, "f");
    return p2(this, Uc, n, "f"), await r, t;
  }
}
Uc = /* @__PURE__ */ new WeakMap();
var Dh = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, h2 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Ta;
class y2 extends Yg {
  constructor() {
    super(...arguments), Ta.set(this, void 0);
  }
  async open(t, n = _t.buffer) {
    h2(this, Ta, Dh(this, Ta, "f") ?? new Xg(), "f");
    const r = await Dh(this, Ta, "f").lock();
    let i;
    try {
      i = await this._ctx.key.open(this.computeNonce(this._ctx), Re(t), Re(n));
    } catch (o) {
      throw new f1(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
Ta = /* @__PURE__ */ new WeakMap();
var Fh = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, w2 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Oa;
class g2 extends Yg {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Oa.set(this, void 0), this.enc = i;
  }
  async seal(t, n = _t.buffer) {
    w2(this, Oa, Fh(this, Oa, "f") ?? new Xg(), "f");
    const r = await Fh(this, Oa, "f").lock();
    let i;
    try {
      i = await this._ctx.key.seal(this.computeNonce(this._ctx), Re(t), Re(n));
    } catch (o) {
      throw new u1(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
Oa = /* @__PURE__ */ new WeakMap();
const m2 = new Uint8Array([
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
]), b2 = new Uint8Array([101, 120, 112]), v2 = new Uint8Array([
  105,
  110,
  102,
  111,
  95,
  104,
  97,
  115,
  104
]), k2 = new Uint8Array([107, 101, 121]), x2 = new Uint8Array([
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
]), S2 = new Uint8Array([115, 101, 99, 114, 101, 116]), _2 = new Uint8Array([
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
class A2 extends Uf {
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
      throw new Bn("KemId cannot be used");
    if (this._kem = t.kem, typeof t.kdf == "number")
      throw new Bn("KdfId cannot be used");
    if (this._kdf = t.kdf, typeof t.aead == "number")
      throw new Bn("AeadId cannot be used");
    this._aead = t.aead, this._suiteId = new Uint8Array(_2), this._suiteId.set(La(this._kem.id, 2), 4), this._suiteId.set(La(this._kdf.id, 2), 6), this._suiteId.set(La(this._aead.id, 2), 8), this._kdf.init(this._suiteId);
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
    return t.psk !== void 0 ? r = t.senderKey !== void 0 ? Cr.AuthPsk : Cr.Psk : r = t.senderKey !== void 0 ? Cr.Auth : Cr.Base, await this._keyScheduleS(r, n.sharedSecret, n.enc, t);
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
    return t.psk !== void 0 ? r = t.senderPublicKey !== void 0 ? Cr.AuthPsk : Cr.Psk : r = t.senderPublicKey !== void 0 ? Cr.Auth : Cr.Base, await this._keyScheduleR(r, n, t);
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
  async seal(t, n, r = _t.buffer) {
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
  async open(t, n, r = _t.buffer) {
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
    const i = r.psk === void 0 ? _t : Kc(r.psk.id), o = await this._kdf.labeledExtract(_t, x2, i), a = r.info === void 0 ? _t : Kc(r.info), s = await this._kdf.labeledExtract(_t, v2, a), c = new Uint8Array(1 + o.byteLength + s.byteLength);
    c.set(new Uint8Array([t]), 0), c.set(new Uint8Array(o), 1), c.set(new Uint8Array(s), 1 + o.byteLength);
    const d = r.psk === void 0 ? _t : Kc(r.psk.key), l = this._kdf.buildLabeledIkm(S2, d), u = this._kdf.buildLabeledInfo(b2, c, this._kdf.hashSize), f = await this._kdf.extractAndExpand(n, l, u, this._kdf.hashSize);
    if (this._aead.id === Hf.ExportOnly)
      return { aead: this._aead, exporterSecret: f };
    const p = this._kdf.buildLabeledInfo(k2, c, this._aead.keySize), h = await this._kdf.extractAndExpand(n, l, p, this._aead.keySize), g = this._kdf.buildLabeledInfo(m2, c, this._aead.nonceSize), w = await this._kdf.extractAndExpand(n, l, g, this._aead.nonceSize);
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
    return o.key === void 0 ? new u2(this._api, this._kdf, o.exporterSecret, r) : new g2(this._api, this._kdf, o, r);
  }
  async _keyScheduleR(t, n, r) {
    const i = await this._keySchedule(t, n, r);
    return i.key === void 0 ? new l2(this._api, this._kdf, i.exporterSecret) : new y2(this._api, this._kdf, i);
  }
  _validateInputLength(t) {
    if (t.info !== void 0 && t.info.byteLength > m1)
      throw new Bn("Too long info");
    if (t.psk !== void 0) {
      if (t.psk.key.byteLength < Uh)
        throw new Bn(`PSK must have at least ${Uh} bytes`);
      if (t.psk.key.byteLength > Qc)
        throw new Bn("Too long psk.key");
      if (t.psk.id.byteLength > Qc)
        throw new Bn("Too long psk.id");
    }
  }
}
class E2 extends A2 {
}
let I2 = class extends Vg {
};
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const P2 = 1n, jh = 2n, C2 = 3n, T2 = 5n, Jg = 0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffedn;
function O2(e) {
  const t = 10n, n = 20n, r = 40n, i = 80n, o = Jg, s = e * e % o * e % o, c = sn(s, jh, o) * s % o, d = sn(c, P2, o) * e % o, l = sn(d, T2, o) * d % o, u = sn(l, t, o) * l % o, f = sn(u, n, o) * u % o, p = sn(f, r, o) * f % o, h = sn(p, i, o) * p % o, g = sn(h, i, o) * p % o, w = sn(g, t, o) * l % o;
  return { pow_p_5_8: sn(w, jh, o) * e % o, b2: s };
}
function R2(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const B2 = /* @__PURE__ */ (() => {
  const e = Jg;
  return o2({
    P: e,
    type: "x25519",
    powPminus2: (t) => {
      const { pow_p_5_8: n, b2: r } = O2(t);
      return Zg(sn(n, C2, e) * r, e);
    },
    adjustScalarBytes: R2
  });
})();
class K2 extends Vg {
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : Re(t), i = Re(n);
    if (r.byteLength !== this.hashSize)
      return Gg(n2, new Uint8Array(r), new Uint8Array(i)).buffer;
    const o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
}
class $2 extends C1 {
  constructor(t) {
    super("X25519", 32, B2, t);
  }
  derive(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t, n));
    } catch (r) {
      return Promise.reject(new Bc(r));
    }
  }
}
class U2 extends E1 {
  constructor() {
    const t = new K2();
    super($h.DhkemX25519HkdfSha256, new $2(t), t), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: $h.DhkemX25519HkdfSha256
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
function H2(e, t, n) {
  return e & t ^ ~e & n;
}
function L2(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let zf = class {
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
    this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Tl(this.buffer);
  }
  update(t) {
    Mo(this), qn(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = Tl(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    Mo(this), _f(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, Gn(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const s = Tl(t), c = this.outputLen;
    if (c % 4)
      throw new Error("_sha2: outputLen must be aligned to 32bit");
    const d = c / 4, l = this.get();
    if (d > l.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let u = 0; u < d; u++)
      s.setUint32(4 * u, l[u], o);
  }
  digest() {
    const { buffer: t, outputLen: n } = this;
    this.digestInto(t);
    const r = t.slice(0, n);
    return this.destroy(), r;
  }
  _cloneInto(t) {
    t ||= new this.constructor(), t.set(...this.get());
    const { blockLen: n, buffer: r, length: i, finished: o, destroyed: a, pos: s } = this;
    return t.destroyed = a, t.finished = o, t.length = i, t.pos = s, i % n && t.buffer.set(r), t;
  }
  clone() {
    return this._cloneInto();
  }
};
const Rr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), ht = /* @__PURE__ */ Uint32Array.from([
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
]), Xs = /* @__PURE__ */ BigInt(2 ** 32 - 1), Vh = /* @__PURE__ */ BigInt(32);
function z2(e, t = !1) {
  return t ? { h: Number(e & Xs), l: Number(e >> Vh & Xs) } : { h: Number(e >> Vh & Xs) | 0, l: Number(e & Xs) | 0 };
}
function Qg(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: a, l: s } = z2(e[o], t);
    [r[o], i[o]] = [a, s];
  }
  return [r, i];
}
const Wh = (e, t, n) => e >>> n, qh = (e, t, n) => e << 32 - n | t >>> n, lo = (e, t, n) => e >>> n | t << 32 - n, uo = (e, t, n) => e << 32 - n | t >>> n, Js = (e, t, n) => e << 64 - n | t >>> n - 32, Qs = (e, t, n) => e >>> n - 32 | t << 64 - n, N2 = (e, t, n) => e << n | t >>> 32 - n, M2 = (e, t, n) => t << n | e >>> 32 - n, D2 = (e, t, n) => t << n - 32 | e >>> 64 - n, F2 = (e, t, n) => e << n - 32 | t >>> 64 - n;
function ir(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const j2 = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), V2 = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, W2 = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), q2 = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, G2 = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), Z2 = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, Y2 = /* @__PURE__ */ Uint32Array.from([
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
]), Br = /* @__PURE__ */ new Uint32Array(64);
class X2 extends zf {
  constructor(t) {
    super(64, t, 8, !1);
  }
  get() {
    const { A: t, B: n, C: r, D: i, E: o, F: a, G: s, H: c } = this;
    return [t, n, r, i, o, a, s, c];
  }
  // prettier-ignore
  set(t, n, r, i, o, a, s, c) {
    this.A = t | 0, this.B = n | 0, this.C = r | 0, this.D = i | 0, this.E = o | 0, this.F = a | 0, this.G = s | 0, this.H = c | 0;
  }
  process(t, n) {
    for (let u = 0; u < 16; u++, n += 4)
      Br[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Br[u - 15], p = Br[u - 2], h = Pn(f, 7) ^ Pn(f, 18) ^ f >>> 3, g = Pn(p, 17) ^ Pn(p, 19) ^ p >>> 10;
      Br[u] = g + Br[u - 7] + h + Br[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Pn(s, 6) ^ Pn(s, 11) ^ Pn(s, 25), p = l + f + H2(s, c, d) + Y2[u] + Br[u] | 0, g = (Pn(r, 2) ^ Pn(r, 13) ^ Pn(r, 22)) + L2(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    Gn(Br);
  }
  destroy() {
    this.destroyed = !0, this.set(0, 0, 0, 0, 0, 0, 0, 0), Gn(this.buffer);
  }
}
class J2 extends X2 {
  // We cannot use array here since array allows indexing by variable
  // which means optimizer/compiler cannot use registers.
  A = Rr[0] | 0;
  B = Rr[1] | 0;
  C = Rr[2] | 0;
  D = Rr[3] | 0;
  E = Rr[4] | 0;
  F = Rr[5] | 0;
  G = Rr[6] | 0;
  H = Rr[7] | 0;
  constructor() {
    super(32);
  }
}
const em = Qg([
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
].map((e) => BigInt(e))), Q2 = em[0], eS = em[1], Kr = /* @__PURE__ */ new Uint32Array(80), $r = /* @__PURE__ */ new Uint32Array(80);
class tS extends zf {
  constructor(t) {
    super(128, t, 16, !1);
  }
  // prettier-ignore
  get() {
    const { Ah: t, Al: n, Bh: r, Bl: i, Ch: o, Cl: a, Dh: s, Dl: c, Eh: d, El: l, Fh: u, Fl: f, Gh: p, Gl: h, Hh: g, Hl: w } = this;
    return [t, n, r, i, o, a, s, c, d, l, u, f, p, h, g, w];
  }
  // prettier-ignore
  set(t, n, r, i, o, a, s, c, d, l, u, f, p, h, g, w) {
    this.Ah = t | 0, this.Al = n | 0, this.Bh = r | 0, this.Bl = i | 0, this.Ch = o | 0, this.Cl = a | 0, this.Dh = s | 0, this.Dl = c | 0, this.Eh = d | 0, this.El = l | 0, this.Fh = u | 0, this.Fl = f | 0, this.Gh = p | 0, this.Gl = h | 0, this.Hh = g | 0, this.Hl = w | 0;
  }
  process(t, n) {
    for (let x = 0; x < 16; x++, n += 4)
      Kr[x] = t.getUint32(n), $r[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const b = Kr[x - 15] | 0, k = $r[x - 15] | 0, B = lo(b, k, 1) ^ lo(b, k, 8) ^ Wh(b, k, 7), U = uo(b, k, 1) ^ uo(b, k, 8) ^ qh(b, k, 7), L = Kr[x - 2] | 0, R = $r[x - 2] | 0, M = lo(L, R, 19) ^ Js(L, R, 61) ^ Wh(L, R, 6), V = uo(L, R, 19) ^ Qs(L, R, 61) ^ qh(L, R, 6), I = W2(U, V, $r[x - 7], $r[x - 16]), E = q2(I, B, M, Kr[x - 7], Kr[x - 16]);
      Kr[x] = E | 0, $r[x] = I | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: a, Ch: s, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: g, Gl: w, Hh: m, Hl: v } = this;
    for (let x = 0; x < 80; x++) {
      const b = lo(u, f, 14) ^ lo(u, f, 18) ^ Js(u, f, 41), k = uo(u, f, 14) ^ uo(u, f, 18) ^ Qs(u, f, 41), B = u & p ^ ~u & g, U = f & h ^ ~f & w, L = G2(v, k, U, eS[x], $r[x]), R = Z2(L, m, b, B, Q2[x], Kr[x]), M = L | 0, V = lo(r, i, 28) ^ Js(r, i, 34) ^ Js(r, i, 39), I = uo(r, i, 28) ^ Qs(r, i, 34) ^ Qs(r, i, 39), E = r & o ^ r & s ^ o & s, _ = i & a ^ i & c ^ a & c;
      m = g | 0, v = w | 0, g = p | 0, w = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = ir(d | 0, l | 0, R | 0, M | 0), d = s | 0, l = c | 0, s = o | 0, c = a | 0, o = r | 0, a = i | 0;
      const A = j2(M, I, _);
      r = V2(A, R, V, E), i = A | 0;
    }
    ({ h: r, l: i } = ir(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: a } = ir(this.Bh | 0, this.Bl | 0, o | 0, a | 0), { h: s, l: c } = ir(this.Ch | 0, this.Cl | 0, s | 0, c | 0), { h: d, l } = ir(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = ir(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = ir(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: g, l: w } = ir(this.Gh | 0, this.Gl | 0, g | 0, w | 0), { h: m, l: v } = ir(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, a, s, c, d, l, u, f, p, h, g, w, m, v);
  }
  roundClean() {
    Gn(Kr, $r);
  }
  destroy() {
    this.destroyed = !0, Gn(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
class nS extends tS {
  Ah = ht[0] | 0;
  Al = ht[1] | 0;
  Bh = ht[2] | 0;
  Bl = ht[3] | 0;
  Ch = ht[4] | 0;
  Cl = ht[5] | 0;
  Dh = ht[6] | 0;
  Dl = ht[7] | 0;
  Eh = ht[8] | 0;
  El = ht[9] | 0;
  Fh = ht[10] | 0;
  Fl = ht[11] | 0;
  Gh = ht[12] | 0;
  Gl = ht[13] | 0;
  Hh = ht[14] | 0;
  Hl = ht[15] | 0;
  constructor() {
    super(64);
  }
}
const ce = /* @__PURE__ */ Zd(
  () => new J2(),
  /* @__PURE__ */ Hg(1)
), Pu = /* @__PURE__ */ Zd(
  () => new nS(),
  /* @__PURE__ */ Hg(3)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const kt = /* @__PURE__ */ BigInt(0), Ye = /* @__PURE__ */ BigInt(1), Ai = /* @__PURE__ */ BigInt(2), tm = /* @__PURE__ */ BigInt(3), nm = /* @__PURE__ */ BigInt(4), rm = /* @__PURE__ */ BigInt(5), rS = /* @__PURE__ */ BigInt(7), im = /* @__PURE__ */ BigInt(8), iS = /* @__PURE__ */ BigInt(9), om = /* @__PURE__ */ BigInt(16);
function Xe(e, t) {
  if (t <= kt)
    throw new Error("mod: expected positive modulus, got " + t);
  const n = e % t;
  return n >= kt ? n : t + n;
}
function Ve(e, t, n) {
  if (t < kt)
    throw new Error("pow2: expected non-negative exponent, got " + t);
  let r = e;
  for (; t-- > kt; )
    r *= r, r %= n;
  return r;
}
function Gh(e, t) {
  if (e === kt)
    throw new Error("invert: expected non-zero number");
  if (t <= kt)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = Xe(e, t), r = t, i = kt, o = Ye;
  for (; n !== kt; ) {
    const s = r / n, c = r - n * s, d = i - o * s;
    r = n, n = c, i = o, o = d;
  }
  if (r !== Ye)
    throw new Error("invert: does not exist");
  return Xe(i, t);
}
function Nf(e, t, n) {
  const r = e;
  if (!r.eql(r.sqr(t), n))
    throw new Error("Cannot find square root");
}
function am(e, t) {
  const n = e, r = (n.ORDER + Ye) / nm, i = n.pow(t, r);
  return Nf(n, i, t), i;
}
function oS(e, t) {
  const n = e, r = (n.ORDER - rm) / im, i = n.mul(t, Ai), o = n.pow(i, r), a = n.mul(t, o), s = n.mul(n.mul(a, Ai), o), c = n.mul(a, n.sub(s, n.ONE));
  return Nf(n, c, t), c;
}
function aS(e) {
  const t = Xd(e), n = sm(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), a = (e + rS) / om;
  return ((s, c) => {
    const d = s;
    let l = d.pow(c, a), u = d.mul(l, r);
    const f = d.mul(l, i), p = d.mul(l, o), h = d.eql(d.sqr(u), c), g = d.eql(d.sqr(f), c);
    l = d.cmov(l, u, h), u = d.cmov(p, f, g);
    const w = d.eql(d.sqr(u), c), m = d.cmov(l, u, w);
    return Nf(d, m, c), m;
  });
}
function sm(e) {
  if (e < tm)
    throw new Error("sqrt is not defined for small field");
  let t = e - Ye, n = 0;
  for (; t % Ai === kt; )
    t /= Ai, n++;
  let r = Ai;
  const i = Xd(e);
  for (; Zh(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return am;
  let o = i.pow(r, t);
  const a = (t + Ye) / Ai;
  return function(c, d) {
    const l = c;
    if (l.is0(d))
      return d;
    if (Zh(l, d) !== 1)
      throw new Error("Cannot find square root");
    let u = n, f = l.mul(l.ONE, o), p = l.pow(d, t), h = l.pow(d, a);
    for (; !l.eql(p, l.ONE); ) {
      if (l.is0(p))
        return l.ZERO;
      let g = 1, w = l.sqr(p);
      for (; !l.eql(w, l.ONE); )
        if (g++, w = l.sqr(w), g === u)
          throw new Error("Cannot find square root");
      const m = Ye << BigInt(u - g - 1), v = l.pow(f, m);
      u = g, f = l.sqr(v), p = l.mul(p, f), h = l.mul(h, v);
    }
    return h;
  };
}
function sS(e) {
  return e % nm === tm ? am : e % im === rm ? oS : e % om === iS ? aS(e) : sm(e);
}
const bi = (e, t) => (Xe(e, t) & Ye) === Ye, cS = [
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
function dS(e) {
  const t = {
    ORDER: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = cS.reduce((r, i) => (r[i] = "function", r), t);
  if (da(e, n), Xc(e.BYTES, "BYTES"), Xc(e.BITS, "BITS"), e.BYTES < 1 || e.BITS < 1)
    throw new Error("invalid field: expected BYTES/BITS > 0");
  if (e.ORDER <= Ye)
    throw new Error("invalid field: expected ORDER > 1, got " + e.ORDER);
  return e;
}
function lS(e, t, n) {
  const r = e;
  if (n < kt)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === kt)
    return r.ONE;
  if (n === Ye)
    return t;
  let i = r.ONE, o = t;
  for (; n > kt; )
    n & Ye && (i = r.mul(i, o)), o = r.sqr(o), n >>= Ye;
  return i;
}
function cm(e, t, n = !1) {
  const r = e, i = new Array(t.length).fill(n ? r.ZERO : void 0), o = t.reduce((s, c, d) => r.is0(c) ? s : (i[d] = s, r.mul(s, c)), r.ONE), a = r.inv(o);
  return t.reduceRight((s, c, d) => r.is0(c) ? s : (i[d] = r.mul(s, i[d]), r.mul(s, c)), a), i;
}
function Zh(e, t) {
  const n = e, r = (n.ORDER - Ye) / Ai, i = n.pow(t, r), o = n.eql(i, n.ONE), a = n.eql(i, n.ZERO), s = n.eql(i, n.neg(n.ONE));
  if (!o && !a && !s)
    throw new Error("invalid Legendre symbol result");
  return o ? 1 : a ? 0 : -1;
}
function uS(e, t) {
  if (t !== void 0 && Lg(t), e <= kt)
    throw new Error("invalid n length: expected positive n, got " + e);
  if (t !== void 0 && t < 1)
    throw new Error("invalid n length: expected positive bit length, got " + t);
  const n = Rf(e);
  if (t !== void 0 && t < n)
    throw new Error(`invalid n length: expected bit length (${n}) >= n.length (${t})`);
  const r = t !== void 0 ? t : n, i = Math.ceil(r / 8);
  return { nBitLength: r, nByteLength: i };
}
const Yh = /* @__PURE__ */ new WeakMap();
class dm {
  ORDER;
  BITS;
  BYTES;
  isLE;
  ZERO = kt;
  ONE = Ye;
  _lengths;
  _mod;
  constructor(t, n = {}) {
    if (t <= Ye)
      throw new Error("invalid field: expected ORDER > 1, got " + t);
    let r;
    this.isLE = !1, n != null && typeof n == "object" && (typeof n.BITS == "number" && (r = n.BITS), typeof n.sqrt == "function" && Object.defineProperty(this, "sqrt", { value: n.sqrt, enumerable: !0 }), typeof n.isLE == "boolean" && (this.isLE = n.isLE), n.allowedLengths && (this._lengths = Object.freeze(n.allowedLengths.slice())), typeof n.modFromBytes == "boolean" && (this._mod = n.modFromBytes));
    const { nBitLength: i, nByteLength: o } = uS(t, r);
    if (o > 2048)
      throw new Error("invalid field: expected ORDER of <= 2048 bytes");
    this.ORDER = t, this.BITS = i, this.BYTES = o, Object.freeze(this);
  }
  create(t) {
    return Xe(t, this.ORDER);
  }
  isValid(t) {
    if (typeof t != "bigint")
      throw new TypeError("invalid field element: expected bigint, got " + typeof t);
    return kt <= t && t < this.ORDER;
  }
  is0(t) {
    return t === kt;
  }
  // is valid and invertible
  isValidNot0(t) {
    return !this.is0(t) && this.isValid(t);
  }
  isOdd(t) {
    return (t & Ye) === Ye;
  }
  neg(t) {
    return Xe(-t, this.ORDER);
  }
  eql(t, n) {
    return t === n;
  }
  sqr(t) {
    return Xe(t * t, this.ORDER);
  }
  add(t, n) {
    return Xe(t + n, this.ORDER);
  }
  sub(t, n) {
    return Xe(t - n, this.ORDER);
  }
  mul(t, n) {
    return Xe(t * n, this.ORDER);
  }
  pow(t, n) {
    return lS(this, t, n);
  }
  div(t, n) {
    return Xe(t * Gh(n, this.ORDER), this.ORDER);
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
    return Gh(t, this.ORDER);
  }
  sqrt(t) {
    let n = Yh.get(this);
    return n || Yh.set(this, n = sS(this.ORDER)), n(this, t);
  }
  toBytes(t) {
    return this.isLE ? Ng(t, this.BYTES) : Of(t, this.BYTES);
  }
  fromBytes(t, n = !1) {
    be(t);
    const { _lengths: r, BYTES: i, isLE: o, ORDER: a, _mod: s } = this;
    if (r) {
      if (t.length < 1 || !r.includes(t.length) || t.length > i)
        throw new Error("Field.fromBytes: expected " + r + " bytes, got " + t.length);
      const d = new Uint8Array(i);
      d.set(t, o ? 0 : d.length - t.length), t = d;
    }
    if (t.length !== i)
      throw new Error("Field.fromBytes: expected " + i + " bytes, got " + t.length);
    let c = o ? Do(t) : Ps(t);
    if (s && (c = Xe(c, a)), !n && !this.isValid(c))
      throw new Error("invalid field element: outside of range 0..ORDER");
    return c;
  }
  // TODO: we don't need it here, move out to separate fn
  invertBatch(t) {
    return cm(this, t);
  }
  // We can't move this out because Fp6, Fp12 implement it
  // and it's unclear what to return in there.
  cmov(t, n, r) {
    return ci(r, "condition"), r ? n : t;
  }
}
Object.freeze(dm.prototype);
function Xd(e, t = {}) {
  return new dm(e, t);
}
function lm(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  if (e <= Ye)
    throw new Error("field order must be greater than 1");
  const t = Rf(e - Ye);
  return Math.ceil(t / 8);
}
function um(e) {
  const t = lm(e);
  return t + Math.ceil(t / 2);
}
function fm(e, t, n = !1) {
  be(e);
  const r = e.length, i = lm(t), o = Math.max(um(t), 16);
  if (r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const a = n ? Do(e) : Ps(e), s = Xe(a, t - Ye) + Ye;
  return n ? Ng(s, i) : Of(s, i);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Fo = /* @__PURE__ */ BigInt(0), Ei = /* @__PURE__ */ BigInt(1);
function nd(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function za(e, t) {
  const n = cm(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function pm(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function Rl(e, t) {
  pm(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = Bf(e), a = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: a };
}
function Xh(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: a } = n;
  let s = Number(e & i), c = e >> a;
  s > r && (s -= o, c += Ei);
  const d = t * r, l = d + Math.abs(s) - 1, u = s === 0, f = s < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
const Bl = /* @__PURE__ */ new WeakMap(), hm = /* @__PURE__ */ new WeakMap();
function Kl(e) {
  return hm.get(e) || 1;
}
function Jh(e) {
  if (e !== Fo)
    throw new Error("invalid wNAF");
}
let ym = class {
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
    for (; n > Fo; )
      n & Ei && (r = r.add(i)), i = i.double(), n >>= Ei;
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
    const { windows: r, windowSize: i } = Rl(n, this.bits), o = [];
    let a = t, s = a;
    for (let c = 0; c < r; c++) {
      s = a, o.push(s);
      for (let d = 1; d < i; d++)
        s = s.add(a), o.push(s);
      a = s.double();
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
    const a = Rl(t, this.bits);
    for (let s = 0; s < a.windows; s++) {
      const { nextN: c, offset: d, isZero: l, isNeg: u, isNegF: f, offsetF: p } = Xh(r, s, a);
      r = c, l ? o = o.add(nd(f, n[p])) : i = i.add(nd(u, n[d]));
    }
    return Jh(r), { p: i, f: o };
  }
  /**
   * Implements unsafe EC multiplication using precomputed tables
   * and w-ary non-adjacent form.
   * @param acc - accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = Rl(t, this.bits);
    for (let a = 0; a < o.windows && r !== Fo; a++) {
      const { nextN: s, offset: c, isZero: d, isNeg: l } = Xh(r, a, o);
      if (r = s, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return Jh(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = Bl.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), Bl.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = Kl(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = Kl(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    pm(n, this.bits), hm.set(t, n), Bl.delete(t);
  }
  hasCache(t) {
    return Kl(t) !== 1;
  }
};
function fS(e, t, n, r) {
  let i = t, o = e.ZERO, a = e.ZERO;
  for (; n > Fo || r > Fo; )
    n & Ei && (o = o.add(i)), r & Ei && (a = a.add(i)), i = i.double(), n >>= Ei, r >>= Ei;
  return { p1: o, p2: a };
}
function Qh(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return dS(t), t;
  } else
    return Xd(e, { isLE: n });
}
function wm(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > Fo))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = Qh(t.p, n.Fp, r), o = Qh(t.n, n.Fn, r), s = ["Gx", "Gy", "a", e === "weierstrass" ? "b" : "d"];
  for (const c of s)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
function Mf(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Ur = /* @__PURE__ */ BigInt(0), at = /* @__PURE__ */ BigInt(1), $l = /* @__PURE__ */ BigInt(2), pS = /* @__PURE__ */ BigInt(8);
function hS(e, t, n, r) {
  const i = e.sqr(n), o = e.sqr(r), a = e.add(e.mul(t.a, i), o), s = e.add(e.ONE, e.mul(t.d, e.mul(i, o)));
  return e.eql(a, s);
}
function yS(e, t = {}) {
  const n = t, r = wm("edwards", e, n, n.FpFnLE), { Fp: i, Fn: o } = r;
  let a = r.CURVE;
  const { h: s } = a;
  da(n, {}, { uvRatio: "function" });
  const c = $l << BigInt(o.BYTES * 8) - at, d = (g) => i.create(g), l = n.uvRatio === void 0 ? (g, w) => {
    try {
      return { isValid: !0, value: i.sqrt(i.div(g, w)) };
    } catch {
      return { isValid: !1, value: Ur };
    }
  } : n.uvRatio;
  if (!hS(i, a, a.Gx, a.Gy))
    throw new Error("bad curve params: generator point");
  function u(g, w, m = !1) {
    const v = m ? at : Ur;
    return Jc("coordinate " + g, w, v, c), w;
  }
  function f(g) {
    if (!(g instanceof p))
      throw new Error("EdwardsPoint expected");
  }
  class p {
    // base / generator point
    static BASE = new p(a.Gx, a.Gy, at, d(a.Gx * a.Gy));
    // zero / infinity / identity point
    static ZERO = new p(Ur, at, at, Ur);
    // 0, 1, 1, 0
    // math field
    static Fp = i;
    // scalar field
    static Fn = o;
    X;
    Y;
    Z;
    T;
    constructor(w, m, v, x) {
      this.X = u("x", w), this.Y = u("y", m), this.Z = u("z", v, !0), this.T = u("t", x), Object.freeze(this);
    }
    static CURVE() {
      return a;
    }
    /**
     * Create one extended Edwards point from affine coordinates.
     * Does NOT validate that the point is on-curve or torsion-free.
     * Use `.assertValidity()` on adversarial inputs.
     */
    static fromAffine(w) {
      if (w instanceof p)
        throw new Error("extended point not allowed");
      const { x: m, y: v } = w || {};
      return u("x", m), u("y", v), new p(m, v, at, d(m * v));
    }
    // Uses algo from RFC8032 5.1.3.
    static fromBytes(w, m = !1) {
      const v = i.BYTES, { a: x, d: b } = a;
      w = Au(be(w, v, "point")), ci(m, "zip215");
      const k = Au(w), B = w[v - 1];
      k[v - 1] = B & -129;
      const U = Do(k), L = m ? c : i.ORDER;
      Jc("point.y", U, Ur, L);
      const R = d(U * U), M = d(R - at), V = d(b * R - x);
      let { isValid: I, value: E } = l(M, V);
      if (!I)
        throw new Error("bad point: invalid y coordinate");
      const _ = (E & at) === at, A = (B & 128) !== 0;
      if (!m && E === Ur && A)
        throw new Error("bad point: x=0 and x_0=1");
      return A !== _ && (E = d(-E)), p.fromAffine({ x: E, y: U });
    }
    static fromHex(w, m = !1) {
      return p.fromBytes(qe(w), m);
    }
    get x() {
      return this.toAffine().x;
    }
    get y() {
      return this.toAffine().y;
    }
    precompute(w = 8, m = !0) {
      return h.createCache(this, w), m || this.multiply($l), this;
    }
    // Useful in fromAffine() - not for fromBytes(), which always created valid points.
    assertValidity() {
      const w = this, { a: m, d: v } = a;
      if (w.is0())
        throw new Error("bad point: ZERO");
      const { X: x, Y: b, Z: k, T: B } = w, U = d(x * x), L = d(b * b), R = d(k * k), M = d(R * R), V = d(U * m), I = d(R * d(V + L)), E = d(M + d(v * d(U * L)));
      if (I !== E)
        throw new Error("bad point: equation left != right (1)");
      const _ = d(x * b), A = d(k * B);
      if (_ !== A)
        throw new Error("bad point: equation left != right (2)");
    }
    // Compare one point to another.
    equals(w) {
      f(w);
      const { X: m, Y: v, Z: x } = this, { X: b, Y: k, Z: B } = w, U = d(m * B), L = d(b * x), R = d(v * B), M = d(k * x);
      return U === L && R === M;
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
      const { a: w } = a, { X: m, Y: v, Z: x } = this, b = d(m * m), k = d(v * v), B = d($l * d(x * x)), U = d(w * b), L = m + v, R = d(d(L * L) - b - k), M = U + k, V = M - B, I = U - k, E = d(R * V), _ = d(M * I), A = d(R * I), O = d(V * M);
      return new p(E, _, O, A);
    }
    // Fast algo for adding 2 Extended Points.
    // https://hyperelliptic.org/EFD/g1p/auto-twisted-extended.html#addition-add-2008-hwcd
    // Cost: 9M + 1*a + 1*d + 7add.
    add(w) {
      f(w);
      const { a: m, d: v } = a, { X: x, Y: b, Z: k, T: B } = this, { X: U, Y: L, Z: R, T: M } = w, V = d(x * U), I = d(b * L), E = d(B * v * M), _ = d(k * R), A = d((x + b) * (U + L) - V - I), O = _ - E, H = _ + E, P = d(I - m * V), S = d(A * O), T = d(H * P), C = d(A * P), K = d(O * H);
      return new p(S, T, K, C);
    }
    subtract(w) {
      return f(w), this.add(w.negate());
    }
    // Constant-time multiplication.
    multiply(w) {
      if (!o.isValidNot0(w))
        throw new RangeError("invalid scalar: expected 1 <= sc < curve.n");
      const { p: m, f: v } = h.cached(this, w, (x) => za(p, x));
      return za(p, [m, v])[0];
    }
    // Non-constant-time multiplication. Uses double-and-add algorithm.
    // It's faster, but should only be used when you don't care about
    // an exposed private key e.g. sig verification.
    // Keeps the same subgroup-scalar contract: 0 is allowed for public-scalar callers, but
    // n and larger values are rejected instead of being reduced mod n to the identity point.
    multiplyUnsafe(w) {
      if (!o.isValid(w))
        throw new RangeError("invalid scalar: expected 0 <= sc < curve.n");
      return w === Ur ? p.ZERO : this.is0() || w === at ? this : h.unsafe(this, w, (m) => za(p, m));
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
      return h.unsafe(this, a.n).is0();
    }
    // Converts Extended point to default (x, y) coordinates.
    // Can accept precomputed Z^-1 - for example, from invertBatch.
    toAffine(w) {
      const m = this;
      let v = w;
      const { X: x, Y: b, Z: k } = m, B = m.is0();
      v == null && (v = B ? pS : i.inv(k));
      const U = d(x * v), L = d(b * v), R = i.mul(k, v);
      if (B)
        return { x: Ur, y: at };
      if (R !== at)
        throw new Error("invZ was invalid");
      return { x: U, y: L };
    }
    clearCofactor() {
      return s === at ? this : this.multiplyUnsafe(s);
    }
    toBytes() {
      const { x: w, y: m } = this.toAffine(), v = i.toBytes(m);
      return v[v.length - 1] |= w & at ? 128 : 0, v;
    }
    toHex() {
      return X(this.toBytes());
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const h = new ym(p, o.BITS);
  return o.BITS >= 8 && p.BASE.precompute(8), Object.freeze(p.prototype), Object.freeze(p), p;
}
class wS {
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
    Oh();
  }
  static fromHex(t) {
    Oh();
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
    return X(this.toBytes());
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
function gS(e, t, n = {}) {
  if (typeof t != "function")
    throw new Error('"hash" function param is required');
  const r = t, i = n;
  da(i, {}, {
    adjustScalarBytes: "function",
    randomBytes: "function",
    domain: "function",
    prehash: "function",
    zip215: "boolean",
    mapToCurve: "function"
  });
  const { prehash: o } = i, { BASE: a, Fp: s, Fn: c } = e, d = r.outputLen, l = 2 * s.BYTES;
  if (d !== void 0 && (Xc(d, "hash.outputLen"), d !== l))
    throw new Error(`hash.outputLen must be ${l}, got ${d}`);
  const u = i.randomBytes === void 0 ? Cf : i.randomBytes, f = i.adjustScalarBytes === void 0 ? (I) => I : i.adjustScalarBytes, p = i.domain === void 0 ? (I, E, _) => {
    if (ci(_, "phflag"), E.length || _)
      throw new Error("Contexts/pre-hash are not supported");
    return I;
  } : i.domain;
  function h(I) {
    return c.create(Do(I));
  }
  function g(I) {
    const E = U.secretKey;
    be(I, U.secretKey, "secretKey");
    const _ = be(r(I), 2 * E, "hashedSecretKey"), A = f(_.slice(0, E)), O = _.slice(E, 2 * E), H = h(A);
    return { head: A, prefix: O, scalar: H };
  }
  function w(I) {
    const { head: E, prefix: _, scalar: A } = g(I), O = a.multiply(A), H = O.toBytes();
    return { head: E, prefix: _, scalar: A, point: O, pointBytes: H };
  }
  function m(I) {
    return w(I).pointBytes;
  }
  function v(I = Uint8Array.of(), ...E) {
    const _ = qt(...E);
    return h(r(p(_, be(I, void 0, "context"), !!o)));
  }
  function x(I, E, _ = {}) {
    I = be(I, void 0, "message"), o && (I = o(I));
    const { prefix: A, scalar: O, pointBytes: H } = w(E), P = v(_.context, A, I), S = a.multiply(P).toBytes(), T = v(_.context, S, H, I), C = c.create(P + T * O);
    if (!c.isValid(C))
      throw new Error("sign failed: invalid s");
    const K = qt(S, c.toBytes(C));
    return be(K, U.signature, "result");
  }
  const b = {
    zip215: i.zip215
  };
  function k(I, E, _, A = b) {
    const { context: O } = A, H = A.zip215 === void 0 ? !!b.zip215 : A.zip215, P = U.signature;
    I = be(I, P, "signature"), E = be(E, void 0, "message"), _ = be(_, U.publicKey, "publicKey"), H !== void 0 && ci(H, "zip215"), o && (E = o(E));
    const S = P / 2, T = I.subarray(0, S), C = Do(I.subarray(S, P));
    let K, N, $;
    try {
      K = e.fromBytes(_, H), N = e.fromBytes(T, H), $ = a.multiplyUnsafe(C);
    } catch {
      return !1;
    }
    if (!H && K.isSmallOrder())
      return !1;
    const z = v(O, T, _, E);
    return N.add(K.multiplyUnsafe(z)).subtract($).clearCofactor().is0();
  }
  const B = s.BYTES, U = {
    secretKey: B,
    publicKey: B,
    signature: 2 * B,
    seed: B
  };
  function L(I) {
    return I = I === void 0 ? u(U.seed) : I, be(I, U.seed, "seed");
  }
  function R(I) {
    return Pf(I) && I.length === U.secretKey;
  }
  function M(I, E) {
    try {
      return !!e.fromBytes(I, E === void 0 ? b.zip215 : E);
    } catch {
      return !1;
    }
  }
  const V = {
    getExtendedPublicKey: w,
    randomSecretKey: L,
    isValidSecretKey: R,
    isValidPublicKey: M,
    /**
     * Converts ed public key to x public key. Uses formula:
     * - ed25519:
     *   - `(u, v) = ((1+y)/(1-y), sqrt(-486664)*u/x)`
     *   - `(x, y) = (sqrt(-486664)*u/v, (u-1)/(u+1))`
     * - ed448:
     *   - `(u, v) = ((y-1)/(y+1), sqrt(156324)*u/x)`
     *   - `(x, y) = (sqrt(156324)*u/v, (1+u)/(1-u))`
     */
    toMontgomery(I) {
      const { y: E } = e.fromBytes(I), _ = U.publicKey, A = _ === 32;
      if (!A && _ !== 57)
        throw new Error("only defined for 25519 and 448");
      const O = A ? s.div(at + E, at - E) : s.div(E - at, E + at);
      return s.toBytes(O);
    },
    toMontgomerySecret(I) {
      const E = U.secretKey;
      be(I, E);
      const _ = r(I.subarray(0, E));
      return f(_).subarray(0, E);
    }
  };
  return Object.freeze(U), Object.freeze(V), Object.freeze({
    keygen: Mf(L, m),
    getPublicKey: m,
    sign: x,
    verify: k,
    utils: V,
    Point: e,
    lengths: U
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const mS = /* @__PURE__ */ BigInt(0), Na = /* @__PURE__ */ BigInt(1), ey = /* @__PURE__ */ BigInt(2), bS = /* @__PURE__ */ BigInt(5), vS = /* @__PURE__ */ BigInt(8), es = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffed"), gm = {
  p: es,
  n: BigInt("0x1000000000000000000000000000000014def9dea2f79cd65812631a5cf5d3ed"),
  h: vS,
  a: BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec"),
  d: BigInt("0x52036cee2b6ffe738cc740797779e89800700a4d4141d8ab75eb4dca135978a3"),
  Gx: BigInt("0x216936d3cd6e53fec0a4e231fdd6dc5c692cc7609525a7b2c9562d608f25d51a"),
  Gy: BigInt("0x6666666666666666666666666666666666666666666666666666666666666658")
};
function kS(e) {
  const t = BigInt(10), n = BigInt(20), r = BigInt(40), i = BigInt(80), o = es, s = e * e % o * e % o, c = Ve(s, ey, o) * s % o, d = Ve(c, Na, o) * e % o, l = Ve(d, bS, o) * d % o, u = Ve(l, t, o) * l % o, f = Ve(u, n, o) * u % o, p = Ve(f, r, o) * f % o, h = Ve(p, i, o) * p % o, g = Ve(h, i, o) * p % o, w = Ve(g, t, o) * l % o;
  return { pow_p_5_8: Ve(w, ey, o) * e % o, b2: s };
}
function xS(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const Cu = /* @__PURE__ */ BigInt("19681161376707505956807079304988542015446066515923890162744021073123829784752");
function mm(e, t) {
  const n = es, r = Xe(t * t * t, n), i = Xe(r * r * t, n), o = kS(e * i).pow_p_5_8;
  let a = Xe(e * r * o, n);
  const s = Xe(t * a * a, n), c = a, d = Xe(a * Cu, n), l = s === e, u = s === Xe(-e, n), f = s === Xe(-e * Cu, n);
  return l && (a = c), (u || f) && (a = d), bi(a, n) && (a = Xe(-a, n)), { isValid: l || u, value: a };
}
const Ii = /* @__PURE__ */ yS(gm, { uvRatio: mm }), vi = Ii.Fp, SS = Ii.Fn;
function _S(e) {
  return gS(Ii, Pu, Object.assign({ adjustScalarBytes: xS, zip215: !0 }, e));
}
const It = /* @__PURE__ */ _S({}), ty = Cu, AS = /* @__PURE__ */ BigInt("54469307008909316920995813868745141605393597292927456921205312896311721017578"), ny = (e) => mm(Na, e), ES = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"), IS = (e) => vi.create(Do(e) & ES);
class zt extends wS {
  // Do NOT change syntax: the following gymnastics is done,
  // because typescript strips comments, which makes bundlers disable tree-shaking.
  // prettier-ignore
  static BASE = new zt(Ii.BASE);
  // prettier-ignore
  static ZERO = new zt(Ii.ZERO);
  // prettier-ignore
  static Fp = vi;
  // prettier-ignore
  static Fn = SS;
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
    return new zt(Ii.fromAffine(t));
  }
  assertSame(t) {
    if (!(t instanceof zt))
      throw new Error("RistrettoPoint expected");
  }
  init(t) {
    return new zt(t);
  }
  static fromBytes(t) {
    qn(t, 32);
    const { a: n, d: r } = gm, i = es, o = (b) => vi.create(b), a = IS(t);
    if (!re(vi.toBytes(a), t) || bi(a, i))
      throw new Error("invalid ristretto255 encoding 1");
    const s = o(a * a), c = o(Na + n * s), d = o(Na - n * s), l = o(c * c), u = o(d * d), f = o(n * r * l - u), { isValid: p, value: h } = ny(o(f * u)), g = o(h * d), w = o(h * g * f);
    let m = o((a + a) * g);
    bi(m, i) && (m = o(-m));
    const v = o(c * w), x = o(m * v);
    if (!p || bi(x, i) || v === mS)
      throw new Error("invalid ristretto255 encoding 2");
    return new zt(new Ii(m, v, Na, x));
  }
  /**
   * Converts ristretto-encoded string to ristretto point.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-decode).
   * @param hex - Ristretto-encoded 32 bytes. Not every 32-byte string is valid ristretto encoding
   */
  static fromHex(t) {
    return zt.fromBytes(Ef(t));
  }
  /**
   * Encodes ristretto point to Uint8Array.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-encode).
   */
  toBytes() {
    let { X: t, Y: n, Z: r, T: i } = this.ep;
    const o = es, a = (w) => vi.create(w), s = a(a(r + n) * a(r - n)), c = a(t * n), d = a(c * c), { value: l } = ny(a(s * d)), u = a(l * s), f = a(l * c), p = a(u * f * i);
    let h;
    if (bi(i * p, o)) {
      let w = a(n * ty), m = a(t * ty);
      t = w, n = m, h = a(u * AS);
    } else
      h = f;
    bi(t * p, o) && (n = a(-n));
    let g = a((r - n) * h);
    return bi(g, o) && (g = a(-g)), vi.toBytes(g);
  }
  /**
   * Compares two Ristretto points.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-equals).
   */
  equals(t) {
    this.assertSame(t);
    const { X: n, Y: r } = this.ep, { X: i, Y: o } = t.ep, a = (d) => vi.create(d), s = a(n * o) === a(r * i), c = a(r * o) === a(n * i);
    return s || c;
  }
  is0() {
    return this.equals(zt.ZERO);
  }
}
Object.freeze(zt.BASE);
Object.freeze(zt.ZERO);
Object.freeze(zt.prototype);
Object.freeze(zt);
class ry {
  oHash;
  iHash;
  blockLen;
  outputLen;
  canXOF = !1;
  finished = !1;
  destroyed = !1;
  constructor(t, n) {
    if ($g(t), qn(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), Gn(i);
  }
  update(t) {
    return Mo(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    Mo(this), _f(t, this), this.finished = !0;
    const n = t.subarray(0, this.outputLen);
    this.iHash.digestInto(n), this.oHash.update(n), this.oHash.digestInto(n), this.destroy();
  }
  digest() {
    const t = new Uint8Array(this.oHash.outputLen);
    return this.digestInto(t), t;
  }
  _cloneInto(t) {
    t ||= Object.create(Object.getPrototypeOf(this), {});
    const { oHash: n, iHash: r, finished: i, destroyed: o, blockLen: a, outputLen: s } = this;
    return t = t, t.finished = i, t.destroyed = o, t.blockLen = a, t.outputLen = s, t.oHash = n._cloneInto(t.oHash), t.iHash = r._cloneInto(t.iHash), t;
  }
  clone() {
    return this._cloneInto();
  }
  destroy() {
    this.destroyed = !0, this.oHash.destroy(), this.iHash.destroy();
  }
}
const Tu = /* @__PURE__ */ (() => {
  const e = ((t, n, r) => new ry(t, n).update(r).digest());
  return e.create = (t, n) => new ry(t, n), e;
})();
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const iy = (e, t) => (e + (e >= 0 ? t : -t) / bm) / t;
function PS(e, t, n) {
  Jc("scalar", e, $n, n);
  const [[r, i], [o, a]] = t, s = iy(a * e, n), c = iy(-i * e, n);
  let d = e - s * r - c * o, l = -s * i - c * a;
  const u = d < $n, f = l < $n;
  u && (d = -d), f && (l = -l);
  const p = Bf(Math.ceil(Rf(n) / 2)) + ti;
  if (d < $n || d >= p || l < $n || l >= p)
    throw new Error("splitScalar (endomorphism): failed for k");
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function Ou(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function Ul(e, t) {
  da(e);
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return ci(n.lowS, "lowS"), ci(n.prehash, "prehash"), n.format !== void 0 && Ou(n.format), n;
}
let CS = class extends Error {
  constructor(t = "") {
    super(t);
  }
};
const ln = {
  // asn.1 DER encoding utils
  Err: CS,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = ln;
      if (Xc(e, "tag"), e < 0 || e > 255)
        throw new n("tlv.encode: wrong tag");
      if (typeof t != "string")
        throw new TypeError('"data" expected string, got type=' + typeof t);
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = Ws(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? Ws(i.length / 2 | 128) : "";
      return Ws(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = ln;
      t = be(t, void 0, "DER data");
      let r = 0;
      if (e < 0 || e > 255)
        throw new n("tlv.encode: wrong tag");
      if (t.length < 2 || t[r++] !== e)
        throw new n("tlv.decode: wrong tlv");
      const i = t[r++], o = !!(i & 128);
      let a = 0;
      if (!o)
        a = i;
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
          a = a << 8 | l;
        if (r += c, a < 128)
          throw new n("tlv.decode(long): not minimal encoding");
      }
      const s = t.subarray(r, r + a);
      if (s.length !== a)
        throw new n("tlv.decode: wrong value length");
      return { v: s, l: t.subarray(r + a) };
    }
  },
  // https://crypto.stackexchange.com/a/57734 Leftmost bit of first byte is 'negative' flag,
  // since we always use positive integers here. It must always be empty:
  // - add zero byte if exists
  // - if next byte doesn't have a flag, leading zero is not allowed (minimal encoding)
  _int: {
    encode(e) {
      const { Err: t } = ln;
      if (Tf(e), e < $n)
        throw new t("integer: negative integers are not allowed");
      let n = Ws(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = ln;
      if (e.length < 1)
        throw new t("invalid signature integer: empty");
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e.length > 1 && e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return Ps(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = ln, i = be(e, void 0, "signature"), { v: o, l: a } = r.decode(48, i);
    if (a.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: s, l: c } = r.decode(2, o), { v: d, l } = r.decode(2, c);
    if (l.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(s), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = ln, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
};
Object.freeze(ln._tlv);
Object.freeze(ln._int);
Object.freeze(ln);
const $n = /* @__PURE__ */ BigInt(0), ti = /* @__PURE__ */ BigInt(1), bm = /* @__PURE__ */ BigInt(2), ec = /* @__PURE__ */ BigInt(3), TS = /* @__PURE__ */ BigInt(4);
function OS(e, t = {}) {
  const n = wm("weierstrass", e, t), r = n.Fp, i = n.Fn;
  let o = n.CURVE;
  const { h: a, n: s } = o;
  da(t, {}, {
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
  const l = km(r, i);
  function u() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function f(V, I, E) {
    if (d && I.is0())
      return Uint8Array.of(0);
    const { x: _, y: A } = I.toAffine(), O = r.toBytes(_);
    if (ci(E, "isCompressed"), E) {
      u();
      const H = !r.isOdd(A);
      return qt(vm(H), O);
    } else
      return qt(Uint8Array.of(4), O, r.toBytes(A));
  }
  function p(V) {
    be(V, void 0, "Point");
    const { publicKey: I, publicKeyUncompressed: E } = l, _ = V.length, A = V[0], O = V.subarray(1);
    if (d && _ === 1 && A === 0)
      return { x: r.ZERO, y: r.ZERO };
    if (_ === I && (A === 2 || A === 3)) {
      const H = r.fromBytes(O);
      if (!r.isValid(H))
        throw new Error("bad point: is not on curve, wrong x");
      const P = w(H);
      let S;
      try {
        S = r.sqrt(P);
      } catch (K) {
        const N = K instanceof Error ? ": " + K.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + N);
      }
      u();
      const T = r.isOdd(S);
      return (A & 1) === 1 !== T && (S = r.neg(S)), { x: H, y: S };
    } else if (_ === E && A === 4) {
      const H = r.BYTES, P = r.fromBytes(O.subarray(0, H)), S = r.fromBytes(O.subarray(H, H * 2));
      if (!m(P, S))
        throw new Error("bad point: is not on curve");
      return { x: P, y: S };
    } else
      throw new Error(`bad point: got length ${_}, expected compressed=${I} or uncompressed=${E}`);
  }
  const h = t.toBytes === void 0 ? f : t.toBytes, g = t.fromBytes === void 0 ? p : t.fromBytes;
  function w(V) {
    const I = r.sqr(V), E = r.mul(I, V);
    return r.add(r.add(E, r.mul(V, o.a)), o.b);
  }
  function m(V, I) {
    const E = r.sqr(I), _ = w(V);
    return r.eql(E, _);
  }
  if (!m(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const v = r.mul(r.pow(o.a, ec), TS), x = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(v, x)))
    throw new Error("bad curve params: a or b");
  function b(V, I, E = !1) {
    if (!r.isValid(I) || E && r.is0(I))
      throw new Error(`bad point coordinate ${V}`);
    return I;
  }
  function k(V) {
    if (!(V instanceof L))
      throw new Error("Weierstrass Point expected");
  }
  function B(V) {
    if (!c || !c.basises)
      throw new Error("no endo");
    return PS(V, c.basises, i.ORDER);
  }
  function U(V, I, E, _, A) {
    return E = new L(r.mul(E.X, V), E.Y, E.Z), I = nd(_, I), E = nd(A, E), I.add(E);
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
    constructor(I, E, _) {
      this.X = b("x", I), this.Y = b("y", E, !0), this.Z = b("z", _), Object.freeze(this);
    }
    static CURVE() {
      return o;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(I) {
      const { x: E, y: _ } = I || {};
      if (!I || !r.isValid(E) || !r.isValid(_))
        throw new Error("invalid affine point");
      if (I instanceof L)
        throw new Error("projective point not allowed");
      return r.is0(E) && r.is0(_) ? L.ZERO : new L(E, _, r.ONE);
    }
    static fromBytes(I) {
      const E = L.fromAffine(g(be(I, void 0, "point")));
      return E.assertValidity(), E;
    }
    static fromHex(I) {
      return L.fromBytes(qe(I));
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
    precompute(I = 8, E = !0) {
      return M.createCache(this, I), E || this.multiply(ec), this;
    }
    // TODO: return `this`
    /** A point on curve is valid if it conforms to equation. */
    assertValidity() {
      const I = this;
      if (I.is0()) {
        if (t.allowInfinityPoint && r.is0(I.X) && r.eql(I.Y, r.ONE) && r.is0(I.Z))
          return;
        throw new Error("bad point: ZERO");
      }
      const { x: E, y: _ } = I.toAffine();
      if (!r.isValid(E) || !r.isValid(_))
        throw new Error("bad point: x or y not field elements");
      if (!m(E, _))
        throw new Error("bad point: equation left != right");
      if (!I.isTorsionFree())
        throw new Error("bad point: not in prime-order subgroup");
    }
    hasEvenY() {
      const { y: I } = this.toAffine();
      if (!r.isOdd)
        throw new Error("Field doesn't support isOdd");
      return !r.isOdd(I);
    }
    /** Compare one point to another. */
    equals(I) {
      k(I);
      const { X: E, Y: _, Z: A } = this, { X: O, Y: H, Z: P } = I, S = r.eql(r.mul(E, P), r.mul(O, A)), T = r.eql(r.mul(_, P), r.mul(H, A));
      return S && T;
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
      const { a: I, b: E } = o, _ = r.mul(E, ec), { X: A, Y: O, Z: H } = this;
      let P = r.ZERO, S = r.ZERO, T = r.ZERO, C = r.mul(A, A), K = r.mul(O, O), N = r.mul(H, H), $ = r.mul(A, O);
      return $ = r.add($, $), T = r.mul(A, H), T = r.add(T, T), P = r.mul(I, T), S = r.mul(_, N), S = r.add(P, S), P = r.sub(K, S), S = r.add(K, S), S = r.mul(P, S), P = r.mul($, P), T = r.mul(_, T), N = r.mul(I, N), $ = r.sub(C, N), $ = r.mul(I, $), $ = r.add($, T), T = r.add(C, C), C = r.add(T, C), C = r.add(C, N), C = r.mul(C, $), S = r.add(S, C), N = r.mul(O, H), N = r.add(N, N), C = r.mul(N, $), P = r.sub(P, C), T = r.mul(N, K), T = r.add(T, T), T = r.add(T, T), new L(P, S, T);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(I) {
      k(I);
      const { X: E, Y: _, Z: A } = this, { X: O, Y: H, Z: P } = I;
      let S = r.ZERO, T = r.ZERO, C = r.ZERO;
      const K = o.a, N = r.mul(o.b, ec);
      let $ = r.mul(E, O), z = r.mul(_, H), q = r.mul(A, P), Z = r.add(E, _), D = r.add(O, H);
      Z = r.mul(Z, D), D = r.add($, z), Z = r.sub(Z, D), D = r.add(E, A);
      let j = r.add(O, P);
      return D = r.mul(D, j), j = r.add($, q), D = r.sub(D, j), j = r.add(_, A), S = r.add(H, P), j = r.mul(j, S), S = r.add(z, q), j = r.sub(j, S), C = r.mul(K, D), S = r.mul(N, q), C = r.add(S, C), S = r.sub(z, C), C = r.add(z, C), T = r.mul(S, C), z = r.add($, $), z = r.add(z, $), q = r.mul(K, q), D = r.mul(N, D), z = r.add(z, q), q = r.sub($, q), q = r.mul(K, q), D = r.add(D, q), $ = r.mul(z, D), T = r.add(T, $), $ = r.mul(j, D), S = r.mul(Z, S), S = r.sub(S, $), $ = r.mul(Z, z), C = r.mul(j, C), C = r.add(C, $), new L(S, T, C);
    }
    subtract(I) {
      return k(I), this.add(I.negate());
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
    multiply(I) {
      const { endo: E } = t;
      if (!i.isValidNot0(I))
        throw new RangeError("invalid scalar: out of range");
      let _, A;
      const O = (H) => M.cached(this, H, (P) => za(L, P));
      if (E) {
        const { k1neg: H, k1: P, k2neg: S, k2: T } = B(I), { p: C, f: K } = O(P), { p: N, f: $ } = O(T);
        A = K.add($), _ = U(E.beta, C, N, H, S);
      } else {
        const { p: H, f: P } = O(I);
        _ = H, A = P;
      }
      return za(L, [_, A])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(I) {
      const { endo: E } = t, _ = this, A = I;
      if (!i.isValid(A))
        throw new RangeError("invalid scalar: out of range");
      if (A === $n || _.is0())
        return L.ZERO;
      if (A === ti)
        return _;
      if (M.hasCache(this))
        return this.multiply(A);
      if (E) {
        const { k1neg: O, k1: H, k2neg: P, k2: S } = B(A), { p1: T, p2: C } = fS(L, _, H, S);
        return U(E.beta, T, C, O, P);
      } else
        return M.unsafe(_, A);
    }
    /**
     * Converts Projective point to affine (x, y) coordinates.
     * (X, Y, Z) ∋ (x=X/Z, y=Y/Z).
     * @param invertedZ - Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
     */
    toAffine(I) {
      const E = this;
      let _ = I;
      const { X: A, Y: O, Z: H } = E;
      if (r.eql(H, r.ONE))
        return { x: A, y: O };
      const P = E.is0();
      _ == null && (_ = P ? r.ONE : r.inv(H));
      const S = r.mul(A, _), T = r.mul(O, _), C = r.mul(H, _);
      if (P)
        return { x: r.ZERO, y: r.ZERO };
      if (!r.eql(C, r.ONE))
        throw new Error("invZ was invalid");
      return { x: S, y: T };
    }
    /**
     * Checks whether Point is free of torsion elements (is in prime subgroup).
     * Always torsion-free for cofactor=1 curves.
     */
    isTorsionFree() {
      const { isTorsionFree: I } = t;
      return a === ti ? !0 : I ? I(L, this) : M.unsafe(this, s).is0();
    }
    clearCofactor() {
      const { clearCofactor: I } = t;
      return a === ti ? this : I ? I(L, this) : this.multiplyUnsafe(a);
    }
    isSmallOrder() {
      return a === ti ? this.is0() : this.clearCofactor().is0();
    }
    toBytes(I = !0) {
      return ci(I, "isCompressed"), this.assertValidity(), h(L, this, I);
    }
    toHex(I = !0) {
      return X(this.toBytes(I));
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const R = i.BITS, M = new ym(L, t.endo ? Math.ceil(R / 2) : R);
  return R >= 8 && L.BASE.precompute(8), Object.freeze(L.prototype), Object.freeze(L), L;
}
function vm(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function km(e, t) {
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
function RS(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes === void 0 ? Cf : t.randomBytes, i = Object.assign(km(e.Fp, n), {
    seed: Math.max(um(n.ORDER), 16)
  });
  function o(p) {
    try {
      const h = n.fromBytes(p);
      return n.isValidNot0(h);
    } catch {
      return !1;
    }
  }
  function a(p, h) {
    const { publicKey: g, publicKeyUncompressed: w } = i;
    try {
      const m = p.length;
      return h === !0 && m !== g || h === !1 && m !== w ? !1 : !!e.fromBytes(p);
    } catch {
      return !1;
    }
  }
  function s(p) {
    return p = p === void 0 ? r(i.seed) : p, fm(be(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, h = !0) {
    return e.BASE.multiply(n.fromBytes(p)).toBytes(h);
  }
  function d(p) {
    const { secretKey: h, publicKey: g, publicKeyUncompressed: w } = i, m = n._lengths;
    if (!Pf(p))
      return;
    const v = be(p, void 0, "key").length, x = v === g || v === w, b = v === h || !!m?.includes(v);
    if (!(x && b))
      return x;
  }
  function l(p, h, g = !0) {
    if (d(p) === !0)
      throw new Error("first arg must be private key");
    if (d(h) === !1)
      throw new Error("second arg must be public key");
    const w = n.fromBytes(p);
    return e.fromBytes(h).multiply(w).toBytes(g);
  }
  const u = {
    isValidSecretKey: o,
    isValidPublicKey: a,
    randomSecretKey: s
  }, f = Mf(s, c);
  return Object.freeze(u), Object.freeze(i), Object.freeze({ getPublicKey: c, getSharedSecret: l, keygen: f, Point: e, utils: u, lengths: i });
}
function BS(e, t, n = {}) {
  const r = t;
  $g(r), da(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  }), n = Object.assign({}, n);
  const i = n.randomBytes === void 0 ? Cf : n.randomBytes, o = n.hmac === void 0 ? (A, O) => Tu(r, A, O) : n.hmac, { Fp: a, Fn: s } = e, { ORDER: c, BITS: d } = s, { keygen: l, getPublicKey: u, getSharedSecret: f, utils: p, lengths: h } = RS(e, n), g = {
    prehash: !0,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !0,
    format: "compact",
    extraEntropy: !1
  }, w = c * bm + ti < a.ORDER;
  function m(A) {
    const O = c >> ti;
    return A > O;
  }
  function v(A, O) {
    if (!s.isValidNot0(O))
      throw new Error(`invalid signature ${A}: out of range 1..Point.Fn.ORDER`);
    return O;
  }
  function x() {
    if (w)
      throw new Error('"recovered" sig type is not supported for cofactor >2 curves');
  }
  function b(A, O) {
    Ou(O);
    const H = h.signature, P = O === "compact" ? H : O === "recovered" ? H + 1 : void 0;
    return be(A, P);
  }
  class k {
    r;
    s;
    recovery;
    constructor(O, H, P) {
      if (this.r = v("r", O), this.s = v("s", H), P != null) {
        if (x(), ![0, 1, 2, 3].includes(P))
          throw new Error("invalid recovery id");
        this.recovery = P;
      }
      Object.freeze(this);
    }
    static fromBytes(O, H = g.format) {
      b(O, H);
      let P;
      if (H === "der") {
        const { r: K, s: N } = ln.toSig(be(O));
        return new k(K, N);
      }
      H === "recovered" && (P = O[0], H = "compact", O = O.subarray(1));
      const S = h.signature / 2, T = O.subarray(0, S), C = O.subarray(S, S * 2);
      return new k(s.fromBytes(T), s.fromBytes(C), P);
    }
    static fromHex(O, H) {
      return this.fromBytes(qe(O), H);
    }
    assertRecovery() {
      const { recovery: O } = this;
      if (O == null)
        throw new Error("invalid recovery id: must be present");
      return O;
    }
    addRecoveryBit(O) {
      return new k(this.r, this.s, O);
    }
    // Unlike the top-level helper below, this method expects a digest that has
    // already been hashed to the curve's message representative.
    recoverPublicKey(O) {
      const { r: H, s: P } = this, S = this.assertRecovery(), T = S === 2 || S === 3 ? H + c : H;
      if (!a.isValid(T))
        throw new Error("invalid recovery id: sig.r+curve.n != R.x");
      const C = a.toBytes(T), K = e.fromBytes(qt(vm((S & 1) === 0), C)), N = s.inv(T), $ = U(be(O, void 0, "msgHash")), z = s.create(-$ * N), q = s.create(P * N), Z = e.BASE.multiplyUnsafe(z).add(K.multiplyUnsafe(q));
      if (Z.is0())
        throw new Error("invalid recovery: point at infinify");
      return Z.assertValidity(), Z;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return m(this.s);
    }
    toBytes(O = g.format) {
      if (Ou(O), O === "der")
        return qe(ln.hexFromSig(this));
      const { r: H, s: P } = this, S = s.toBytes(H), T = s.toBytes(P);
      return O === "recovered" ? (x(), qt(Uint8Array.of(this.assertRecovery()), S, T)) : qt(S, T);
    }
    toHex(O) {
      return X(this.toBytes(O));
    }
  }
  Object.freeze(k.prototype), Object.freeze(k);
  const B = n.bits2int === void 0 ? function(O) {
    if (O.length > 8192)
      throw new Error("input is too large");
    const H = Ps(O), P = O.length * 8 - d;
    return P > 0 ? H >> BigInt(P) : H;
  } : n.bits2int, U = n.bits2int_modN === void 0 ? function(O) {
    return s.create(B(O));
  } : n.bits2int_modN, L = Bf(d);
  function R(A) {
    return Jc("num < 2^" + d, A, $n, L), s.toBytes(A);
  }
  function M(A, O) {
    return be(A, void 0, "message"), O ? be(r(A), void 0, "prehashed message") : A;
  }
  function V(A, O, H) {
    const { lowS: P, prehash: S, extraEntropy: T } = Ul(H, g);
    A = M(A, S);
    const C = U(A), K = s.fromBytes(O);
    if (!s.isValidNot0(K))
      throw new Error("invalid private key");
    const N = [R(K), R(C)];
    if (T != null && T !== !1) {
      const Z = T === !0 ? i(h.secretKey) : T;
      N.push(be(Z, void 0, "extraEntropy"));
    }
    const $ = qt(...N), z = C;
    function q(Z) {
      const D = B(Z);
      if (!s.isValidNot0(D))
        return;
      const j = s.inv(D), G = e.BASE.multiply(D).toAffine(), Y = s.create(G.x);
      if (Y === $n)
        return;
      const ee = s.create(j * s.create(z + Y * K));
      if (ee === $n)
        return;
      let Se = (G.x === Y ? 0 : 2) | Number(G.y & ti), ot = ee;
      return P && m(ee) && (ot = s.neg(ee), Se ^= 1), new k(Y, ot, w ? void 0 : Se);
    }
    return { seed: $, k2sig: q };
  }
  function I(A, O, H = {}) {
    const { seed: P, k2sig: S } = V(A, O, H);
    return n1(r.outputLen, s.BYTES, o)(P, S).toBytes(H.format);
  }
  function E(A, O, H, P = {}) {
    const { lowS: S, prehash: T, format: C } = Ul(P, g);
    if (H = be(H, void 0, "publicKey"), O = M(O, T), !Pf(A)) {
      const K = A instanceof k ? ", use sig.toBytes()" : "";
      throw new Error("verify expects Uint8Array signature" + K);
    }
    b(A, C);
    try {
      const K = k.fromBytes(A, C), N = e.fromBytes(H);
      if (S && K.hasHighS())
        return !1;
      const { r: $, s: z } = K, q = U(O), Z = s.inv(z), D = s.create(q * Z), j = s.create($ * Z), G = e.BASE.multiplyUnsafe(D).add(N.multiplyUnsafe(j));
      return G.is0() ? !1 : s.create(G.x) === $;
    } catch {
      return !1;
    }
  }
  function _(A, O, H = {}) {
    const { prehash: P } = Ul(H, g);
    return O = M(O, P), k.fromBytes(A, "recovered").recoverPublicKey(O).toBytes();
  }
  return Object.freeze({
    keygen: l,
    getPublicKey: u,
    getSharedSecret: f,
    utils: p,
    lengths: h,
    Point: e,
    sign: I,
    verify: E,
    recoverPublicKey: _,
    Signature: k,
    hash: r
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Jd = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, KS = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, $S = /* @__PURE__ */ BigInt(0), Ru = /* @__PURE__ */ BigInt(2);
function US(e) {
  const t = Jd.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), a = BigInt(23), s = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = Ve(l, n, t) * l % t, f = Ve(u, n, t) * l % t, p = Ve(f, Ru, t) * d % t, h = Ve(p, i, t) * p % t, g = Ve(h, o, t) * h % t, w = Ve(g, s, t) * g % t, m = Ve(w, c, t) * w % t, v = Ve(m, s, t) * g % t, x = Ve(v, n, t) * l % t, b = Ve(x, a, t) * h % t, k = Ve(b, r, t) * d % t, B = Ve(k, Ru, t);
  if (!rd.eql(rd.sqr(B), e))
    throw new Error("Cannot find square root");
  return B;
}
const rd = Xd(Jd.p, { sqrt: US }), Qi = /* @__PURE__ */ OS(Jd, {
  Fp: rd,
  endo: KS
}), _e = /* @__PURE__ */ BS(Qi, ce), oy = {};
function id(e, ...t) {
  let n = oy[e];
  if (n === void 0) {
    const r = ce(e1(e));
    n = qt(r, r), oy[e] = n;
  }
  return ce(qt(n, ...t));
}
const Qd = (e) => e.toBytes(!0).slice(1), el = (e) => e % Ru === $S;
function xm(e) {
  const { Fn: t, BASE: n } = Qi, r = t.fromBytes(e), i = n.multiply(r);
  return { scalar: el(i.y) ? r : t.neg(r), bytes: Qd(i) };
}
function Sm(e) {
  const t = rd;
  if (!t.isValidNot0(e))
    throw new Error("invalid x: Fail if x ≥ p");
  const n = t.create(e * e), r = t.create(n * e + BigInt(7));
  let i = t.sqrt(r);
  el(i) || (i = t.neg(i));
  const o = Qi.fromAffine({ x: e, y: i });
  return o.assertValidity(), o;
}
const Co = Ps;
function _m(...e) {
  return Qi.Fn.create(Co(id("BIP0340/challenge", ...e)));
}
function ay(e) {
  return xm(e).bytes;
}
function HS(e, t, n = If(32)) {
  const { Fn: r, BASE: i } = Qi, o = be(e, void 0, "message"), { bytes: a, scalar: s } = xm(t), c = be(n, 32, "auxRand"), d = r.toBytes(s ^ Co(id("BIP0340/aux", c))), l = id("BIP0340/nonce", d, a, o), u = r.create(Co(l));
  if (u === 0n)
    throw new Error("sign failed: k is zero");
  const f = i.multiply(u), p = el(f.y) ? u : r.neg(u), h = Qd(f), g = _m(h, a, o), w = new Uint8Array(64);
  if (w.set(h, 0), w.set(r.toBytes(r.create(p + g * s)), 32), !Am(w, o, a))
    throw new Error("sign: Invalid signature produced");
  return w;
}
function Am(e, t, n) {
  const { Fp: r, Fn: i, BASE: o } = Qi, a = be(e, 64, "signature"), s = be(t, void 0, "message"), c = be(n, 32, "publicKey");
  try {
    const d = Sm(Co(c)), l = Co(a.subarray(0, 32));
    if (!r.isValidNot0(l))
      return !1;
    const u = Co(a.subarray(32, 64));
    if (!i.isValidNot0(u))
      return !1;
    const f = _m(i.toBytes(l), Qd(d), s), p = o.multiplyUnsafe(u).add(d.multiplyUnsafe(i.neg(f))), { x: h, y: g } = p.toAffine();
    return !(p.is0() || !el(g) || h !== l);
  } catch {
    return !1;
  }
}
const qr = /* @__PURE__ */ (() => {
  const n = (r) => (r = r === void 0 ? If(48) : r, fm(r, Jd.n));
  return Object.freeze({
    keygen: Mf(n, ay),
    getPublicKey: ay,
    sign: HS,
    verify: Am,
    Point: Qi,
    utils: Object.freeze({
      randomSecretKey: n,
      taggedHash: id,
      lift_x: Sm,
      pointToBytes: Qd
    }),
    lengths: Object.freeze({
      secretKey: 32,
      publicKey: 32,
      publicKeyHasPrefix: !1,
      signature: 64,
      seed: 48
    })
  });
})(), LS = /* @__PURE__ */ Uint8Array.from([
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
]), Em = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), zS = Em.map((e) => (9 * e + 5) % 16), Im = /* @__PURE__ */ (() => {
  const n = [[Em], [zS]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => LS[o]));
  return n;
})(), Pm = Im[0], Cm = Im[1], Tm = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), NS = /* @__PURE__ */ Pm.map((e, t) => e.map((n) => Tm[t][n])), MS = /* @__PURE__ */ Cm.map((e, t) => e.map((n) => Tm[t][n])), DS = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), FS = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function sy(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const tc = /* @__PURE__ */ new Uint32Array(16);
class jS extends zf {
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
      tc[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, a = o, s = this.h2 | 0, c = s, d = this.h3 | 0, l = d, u = this.h4 | 0, f = u;
    for (let p = 0; p < 5; p++) {
      const h = 4 - p, g = DS[p], w = FS[p], m = Pm[p], v = Cm[p], x = NS[p], b = MS[p];
      for (let k = 0; k < 16; k++) {
        const B = Vs(r + sy(p, o, s, d) + tc[m[k]] + g, x[k]) + u | 0;
        r = u, u = d, d = Vs(s, 10) | 0, s = o, o = B;
      }
      for (let k = 0; k < 16; k++) {
        const B = Vs(i + sy(h, a, c, l) + tc[v[k]] + w, b[k]) + f | 0;
        i = f, f = l, l = Vs(c, 10) | 0, c = a, a = B;
      }
    }
    this.set(this.h1 + s + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + a | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    Gn(tc);
  }
  destroy() {
    this.destroyed = !0, Gn(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const Df = /* @__PURE__ */ Zd(() => new jS()), VS = BigInt(0), xa = BigInt(1), WS = BigInt(2), qS = BigInt(7), GS = BigInt(256), ZS = BigInt(113), Om = [], Rm = [], Bm = [];
for (let e = 0, t = xa, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], Om.push(2 * (5 * r + n)), Rm.push((e + 1) * (e + 2) / 2 % 64);
  let i = VS;
  for (let o = 0; o < 7; o++)
    t = (t << xa ^ (t >> qS) * ZS) % GS, t & WS && (i ^= xa << (xa << BigInt(o)) - xa);
  Bm.push(i);
}
const Km = Qg(Bm, !0), YS = Km[0], XS = Km[1], cy = (e, t, n) => n > 32 ? D2(e, t, n) : N2(e, t, n), dy = (e, t, n) => n > 32 ? F2(e, t, n) : M2(e, t, n);
function JS(e, t = 24) {
  if (Wn(t, "rounds"), t < 1 || t > 24)
    throw new Error('"rounds" expected integer 1..24');
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let a = 0; a < 10; a++)
      n[a] = e[a] ^ e[a + 10] ^ e[a + 20] ^ e[a + 30] ^ e[a + 40];
    for (let a = 0; a < 10; a += 2) {
      const s = (a + 8) % 10, c = (a + 2) % 10, d = n[c], l = n[c + 1], u = cy(d, l, 1) ^ n[s], f = dy(d, l, 1) ^ n[s + 1];
      for (let p = 0; p < 50; p += 10)
        e[a + p] ^= u, e[a + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let a = 0; a < 24; a++) {
      const s = Rm[a], c = cy(i, o, s), d = dy(i, o, s), l = Om[a];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let a = 0; a < 50; a += 10) {
      const s = e[a], c = e[a + 1], d = e[a + 2], l = e[a + 3];
      e[a] ^= ~e[a + 2] & e[a + 4], e[a + 1] ^= ~e[a + 3] & e[a + 5], e[a + 2] ^= ~e[a + 4] & e[a + 6], e[a + 3] ^= ~e[a + 5] & e[a + 7], e[a + 4] ^= ~e[a + 6] & e[a + 8], e[a + 5] ^= ~e[a + 7] & e[a + 9], e[a + 6] ^= ~e[a + 8] & s, e[a + 7] ^= ~e[a + 9] & c, e[a + 8] ^= ~s & d, e[a + 9] ^= ~c & l;
    }
    e[0] ^= YS[r], e[1] ^= XS[r];
  }
  Gn(n);
}
let QS = class $m {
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
    if (this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.canXOF = i, this.rounds = o, Wn(r, "outputLen"), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = Gx(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    Ch(this.state32), JS(this.state32, this.rounds), Ch(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    Mo(this), qn(t);
    const { blockLen: n, state: r } = this, i = t.length;
    for (let o = 0; o < i; ) {
      const a = Math.min(n - this.pos, i - o);
      for (let s = 0; s < a; s++)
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
    Mo(this, !1), qn(t), this.finish();
    const n = this.state, { blockLen: r } = this;
    for (let i = 0, o = t.length; i < o; ) {
      this.posOut >= r && this.keccak();
      const a = Math.min(r - this.posOut, o - i);
      t.set(n.subarray(this.posOut, this.posOut + a), i), this.posOut += a, i += a;
    }
    return t;
  }
  xofInto(t) {
    if (!this.enableXOF)
      throw new Error("XOF is not possible for this instance");
    return this.writeInto(t);
  }
  xof(t) {
    return Wn(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (_f(t, this), this.finished)
      throw new Error("digest() was already called");
    this.writeInto(t.subarray(0, this.outputLen)), this.destroy();
  }
  digest() {
    const t = new Uint8Array(this.outputLen);
    return this.digestInto(t), t;
  }
  destroy() {
    this.destroyed = !0, Gn(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: a } = this;
    return t ||= new $m(n, r, i, a, o), t.blockLen = n, t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = a, t.canXOF = this.canXOF, t.destroyed = this.destroyed, t;
  }
};
const e_ = (e, t, n, r = {}) => Zd(() => new QS(t, e, n), r), od = /* @__PURE__ */ e_(1, 136, 32), t_ = 1024 * 1024, Um = Object.getPrototypeOf(Uint8Array.prototype), n_ = Object.getOwnPropertyDescriptor(Um, Symbol.toStringTag).get, r_ = Object.getOwnPropertyDescriptor(Um, "byteLength").get, i_ = Uint8Array.prototype.set;
function Hm(e) {
  if (!Number.isSafeInteger(e) || e < 0) throw new Error("exact message byte length is invalid");
  if (e > t_) throw new Error("exact message exceeds the 1 MiB decoded limit");
}
function Lm(e) {
  const t = e.startsWith("0x") ? 2 : 0;
  Hm(Math.ceil((e.length - t) / 2));
}
function Ff(e) {
  if (typeof e == "string")
    return Lm(e), qe(e.startsWith("0x") ? e.slice(2) : e);
  if (n_.call(e) !== "Uint8Array") throw new TypeError("exact message must be hex or Uint8Array");
  const t = r_.call(e);
  Hm(t);
  const n = new Uint8Array(t);
  return i_.call(n, e), n;
}
const fo = typeof globalThis == "object" && "crypto" in globalThis ? globalThis.crypto : void 0;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function tl(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Bu(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function Nt(e, ...t) {
  if (!tl(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function zm(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  Bu(e.outputLen), Bu(e.blockLen);
}
function ad(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function o_(e, t) {
  Nt(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function di(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function To(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Tn(e, t) {
  return e << 32 - t | e >>> t;
}
function nc(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const Nm = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", a_ = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function Hi(e) {
  if (Nt(e), Nm)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += a_[e[n]];
  return t;
}
const or = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function ly(e) {
  if (e >= or._0 && e <= or._9)
    return e - or._0;
  if (e >= or.A && e <= or.F)
    return e - (or.A - 10);
  if (e >= or.a && e <= or.f)
    return e - (or.a - 10);
}
function ts(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (Nm)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const a = ly(e.charCodeAt(o)), s = ly(e.charCodeAt(o + 1));
    if (a === void 0 || s === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = a * 16 + s;
  }
  return r;
}
function Mm(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function jf(e) {
  return typeof e == "string" && (e = Mm(e)), Nt(e), e;
}
function Wt(...e) {
  let t = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    Nt(i), t += i.length;
  }
  const n = new Uint8Array(t);
  for (let r = 0, i = 0; r < e.length; r++) {
    const o = e[r];
    n.set(o, i), i += o.length;
  }
  return n;
}
let Dm = class {
};
function Vf(e) {
  const t = (r) => e().update(jf(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
function Fm(e = 32) {
  if (fo && typeof fo.getRandomValues == "function")
    return fo.getRandomValues(new Uint8Array(e));
  if (fo && typeof fo.randomBytes == "function")
    return Uint8Array.from(fo.randomBytes(e));
  throw new Error("crypto.getRandomValues must be defined");
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Wf = /* @__PURE__ */ BigInt(0), Ku = /* @__PURE__ */ BigInt(1);
function sd(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}"`;
    throw new Error(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function Pi(e, t, n = "") {
  const r = tl(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const a = n && `"${n}" `, s = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(a + "expected Uint8Array" + s + ", got " + c);
  }
  return e;
}
function rc(e) {
  const t = e.toString(16);
  return t.length & 1 ? "0" + t : t;
}
function jm(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  return e === "" ? Wf : BigInt("0x" + e);
}
function nl(e) {
  return jm(Hi(e));
}
function Vm(e) {
  return Nt(e), jm(Hi(Uint8Array.from(e).reverse()));
}
function qf(e, t) {
  return ts(e.toString(16).padStart(t * 2, "0"));
}
function Wm(e, t) {
  return qf(e, t).reverse();
}
function Ot(e, t, n) {
  let r;
  if (typeof t == "string")
    try {
      r = ts(t);
    } catch (i) {
      throw new Error(e + " must be hex string or Uint8Array, cause: " + i);
    }
  else if (tl(t))
    r = Uint8Array.from(t);
  else
    throw new Error(e + " must be hex string or Uint8Array");
  return r.length, r;
}
const Hl = (e) => typeof e == "bigint" && Wf <= e;
function s_(e, t, n) {
  return Hl(e) && Hl(t) && Hl(n) && t <= e && e < n;
}
function c_(e, t, n, r) {
  if (!s_(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function qm(e) {
  let t;
  for (t = 0; e > Wf; e >>= Ku, t += 1)
    ;
  return t;
}
const Cs = (e) => (Ku << BigInt(e)) - Ku;
function d_(e, t, n) {
  if (typeof e != "number" || e < 2)
    throw new Error("hashLen must be a number");
  if (typeof t != "number" || t < 2)
    throw new Error("qByteLen must be a number");
  if (typeof n != "function")
    throw new Error("hmacFn must be a function");
  const r = (p) => new Uint8Array(p), i = (p) => Uint8Array.of(p);
  let o = r(e), a = r(e), s = 0;
  const c = () => {
    o.fill(1), a.fill(0), s = 0;
  }, d = (...p) => n(a, o, ...p), l = (p = r(0)) => {
    a = d(i(0), p), o = d(), p.length !== 0 && (a = d(i(1), p), o = d());
  }, u = () => {
    if (s++ >= 1e3)
      throw new Error("drbg: tried 1000 values");
    let p = 0;
    const h = [];
    for (; p < t; ) {
      o = d();
      const g = o.slice();
      h.push(g), p += o.length;
    }
    return Wt(...h);
  };
  return (p, h) => {
    c(), l(p);
    let g;
    for (; !(g = h(u())); )
      l();
    return c(), g;
  };
}
function Gf(e, t, n = {}) {
  if (!e || typeof e != "object")
    throw new Error("expected valid options object");
  function r(i, o, a) {
    const s = e[i];
    if (a && s === void 0)
      return;
    const c = typeof s;
    if (c !== o || s === null)
      throw new Error(`param "${i}" is invalid: expected ${o}, got ${c}`);
  }
  Object.entries(t).forEach(([i, o]) => r(i, o, !1)), Object.entries(n).forEach(([i, o]) => r(i, o, !0));
}
function uy(e) {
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
const Kt = BigInt(0), Pt = BigInt(1), Ci = /* @__PURE__ */ BigInt(2), Gm = /* @__PURE__ */ BigInt(3), Zm = /* @__PURE__ */ BigInt(4), Ym = /* @__PURE__ */ BigInt(5), l_ = /* @__PURE__ */ BigInt(7), Xm = /* @__PURE__ */ BigInt(8), u_ = /* @__PURE__ */ BigInt(9), Jm = /* @__PURE__ */ BigInt(16);
function Vt(e, t) {
  const n = e % t;
  return n >= Kt ? n : t + n;
}
function Dt(e, t, n) {
  let r = e;
  for (; t-- > Kt; )
    r *= r, r %= n;
  return r;
}
function fy(e, t) {
  if (e === Kt)
    throw new Error("invert: expected non-zero number");
  if (t <= Kt)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = Vt(e, t), r = t, i = Kt, o = Pt;
  for (; n !== Kt; ) {
    const s = r / n, c = r % n, d = i - o * s;
    r = n, n = c, i = o, o = d;
  }
  if (r !== Pt)
    throw new Error("invert: does not exist");
  return Vt(i, t);
}
function Zf(e, t, n) {
  if (!e.eql(e.sqr(t), n))
    throw new Error("Cannot find square root");
}
function Qm(e, t) {
  const n = (e.ORDER + Pt) / Zm, r = e.pow(t, n);
  return Zf(e, r, t), r;
}
function f_(e, t) {
  const n = (e.ORDER - Ym) / Xm, r = e.mul(t, Ci), i = e.pow(r, n), o = e.mul(t, i), a = e.mul(e.mul(o, Ci), i), s = e.mul(o, e.sub(a, e.ONE));
  return Zf(e, s, t), s;
}
function p_(e) {
  const t = Ts(e), n = eb(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), a = (e + l_) / Jm;
  return (s, c) => {
    let d = s.pow(c, a), l = s.mul(d, r);
    const u = s.mul(d, i), f = s.mul(d, o), p = s.eql(s.sqr(l), c), h = s.eql(s.sqr(u), c);
    d = s.cmov(d, l, p), l = s.cmov(f, u, h);
    const g = s.eql(s.sqr(l), c), w = s.cmov(d, l, g);
    return Zf(s, w, c), w;
  };
}
function eb(e) {
  if (e < Gm)
    throw new Error("sqrt is not defined for small field");
  let t = e - Pt, n = 0;
  for (; t % Ci === Kt; )
    t /= Ci, n++;
  let r = Ci;
  const i = Ts(e);
  for (; py(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return Qm;
  let o = i.pow(r, t);
  const a = (t + Pt) / Ci;
  return function(c, d) {
    if (c.is0(d))
      return d;
    if (py(c, d) !== 1)
      throw new Error("Cannot find square root");
    let l = n, u = c.mul(c.ONE, o), f = c.pow(d, t), p = c.pow(d, a);
    for (; !c.eql(f, c.ONE); ) {
      if (c.is0(f))
        return c.ZERO;
      let h = 1, g = c.sqr(f);
      for (; !c.eql(g, c.ONE); )
        if (h++, g = c.sqr(g), h === l)
          throw new Error("Cannot find square root");
      const w = Pt << BigInt(l - h - 1), m = c.pow(u, w);
      l = h, u = c.sqr(m), f = c.mul(f, u), p = c.mul(p, m);
    }
    return p;
  };
}
function h_(e) {
  return e % Zm === Gm ? Qm : e % Xm === Ym ? f_ : e % Jm === u_ ? p_(e) : eb(e);
}
const y_ = [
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
function w_(e) {
  const t = {
    ORDER: "bigint",
    MASK: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = y_.reduce((r, i) => (r[i] = "function", r), t);
  return Gf(e, n), e;
}
function g_(e, t, n) {
  if (n < Kt)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === Kt)
    return e.ONE;
  if (n === Pt)
    return t;
  let r = e.ONE, i = t;
  for (; n > Kt; )
    n & Pt && (r = e.mul(r, i)), i = e.sqr(i), n >>= Pt;
  return r;
}
function tb(e, t, n = !1) {
  const r = new Array(t.length).fill(n ? e.ZERO : void 0), i = t.reduce((a, s, c) => e.is0(s) ? a : (r[c] = a, e.mul(a, s)), e.ONE), o = e.inv(i);
  return t.reduceRight((a, s, c) => e.is0(s) ? a : (r[c] = e.mul(a, r[c]), e.mul(a, s)), o), r;
}
function py(e, t) {
  const n = (e.ORDER - Pt) / Ci, r = e.pow(t, n), i = e.eql(r, e.ONE), o = e.eql(r, e.ZERO), a = e.eql(r, e.neg(e.ONE));
  if (!i && !o && !a)
    throw new Error("invalid Legendre symbol result");
  return i ? 1 : o ? 0 : -1;
}
function nb(e, t) {
  t !== void 0 && Bu(t);
  const n = t !== void 0 ? t : e.toString(2).length, r = Math.ceil(n / 8);
  return { nBitLength: n, nByteLength: r };
}
function Ts(e, t, n = !1, r = {}) {
  if (e <= Kt)
    throw new Error("invalid field: expected ORDER > 0, got " + e);
  let i, o, a = !1, s;
  if (typeof t == "object" && t != null) {
    if (r.sqrt || n)
      throw new Error("cannot specify opts in two arguments");
    const f = t;
    f.BITS && (i = f.BITS), f.sqrt && (o = f.sqrt), typeof f.isLE == "boolean" && (n = f.isLE), typeof f.modFromBytes == "boolean" && (a = f.modFromBytes), s = f.allowedLengths;
  } else
    typeof t == "number" && (i = t), r.sqrt && (o = r.sqrt);
  const { nBitLength: c, nByteLength: d } = nb(e, i);
  if (d > 2048)
    throw new Error("invalid field: expected ORDER of <= 2048 bytes");
  let l;
  const u = Object.freeze({
    ORDER: e,
    isLE: n,
    BITS: c,
    BYTES: d,
    MASK: Cs(c),
    ZERO: Kt,
    ONE: Pt,
    allowedLengths: s,
    create: (f) => Vt(f, e),
    isValid: (f) => {
      if (typeof f != "bigint")
        throw new Error("invalid field element: expected bigint, got " + typeof f);
      return Kt <= f && f < e;
    },
    is0: (f) => f === Kt,
    // is valid and invertible
    isValidNot0: (f) => !u.is0(f) && u.isValid(f),
    isOdd: (f) => (f & Pt) === Pt,
    neg: (f) => Vt(-f, e),
    eql: (f, p) => f === p,
    sqr: (f) => Vt(f * f, e),
    add: (f, p) => Vt(f + p, e),
    sub: (f, p) => Vt(f - p, e),
    mul: (f, p) => Vt(f * p, e),
    pow: (f, p) => g_(u, f, p),
    div: (f, p) => Vt(f * fy(p, e), e),
    // Same as above, but doesn't normalize
    sqrN: (f) => f * f,
    addN: (f, p) => f + p,
    subN: (f, p) => f - p,
    mulN: (f, p) => f * p,
    inv: (f) => fy(f, e),
    sqrt: o || ((f) => (l || (l = h_(e)), l(u, f))),
    toBytes: (f) => n ? Wm(f, d) : qf(f, d),
    fromBytes: (f, p = !0) => {
      if (s) {
        if (!s.includes(f.length) || f.length > d)
          throw new Error("Field.fromBytes: expected " + s + " bytes, got " + f.length);
        const g = new Uint8Array(d);
        g.set(f, n ? 0 : g.length - f.length), f = g;
      }
      if (f.length !== d)
        throw new Error("Field.fromBytes: expected " + d + " bytes, got " + f.length);
      let h = n ? Vm(f) : nl(f);
      if (a && (h = Vt(h, e)), !p && !u.isValid(h))
        throw new Error("invalid field element: outside of range 0..ORDER");
      return h;
    },
    // TODO: we don't need it here, move out to separate fn
    invertBatch: (f) => tb(u, f),
    // We can't move this out because Fp6, Fp12 implement it
    // and it's unclear what to return in there.
    cmov: (f, p, h) => h ? p : f
  });
  return Object.freeze(u);
}
function rb(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  const t = e.toString(2).length;
  return Math.ceil(t / 8);
}
function ib(e) {
  const t = rb(e);
  return t + Math.ceil(t / 2);
}
function m_(e, t, n = !1) {
  const r = e.length, i = rb(t), o = ib(t);
  if (r < 16 || r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const a = n ? Vm(e) : nl(e), s = Vt(a, t - Pt) + Pt;
  return n ? Wm(s, i) : qf(s, i);
}
function b_(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), a = Number(n >> i & o), s = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, a, r), e.setUint32(t + d, s, r);
}
function v_(e, t, n) {
  return e & t ^ ~e & n;
}
function k_(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Yf = class extends Dm {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = To(this.buffer);
  }
  update(t) {
    ad(this), t = jf(t), Nt(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = To(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    ad(this), o_(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, di(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    b_(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const s = To(t), c = this.outputLen;
    if (c % 4)
      throw new Error("_sha2: outputLen should be aligned to 32bit");
    const d = c / 4, l = this.get();
    if (d > l.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let u = 0; u < d; u++)
      s.setUint32(4 * u, l[u], o);
  }
  digest() {
    const { buffer: t, outputLen: n } = this;
    this.digestInto(t);
    const r = t.slice(0, n);
    return this.destroy(), r;
  }
  _cloneInto(t) {
    t || (t = new this.constructor()), t.set(...this.get());
    const { blockLen: n, buffer: r, length: i, finished: o, destroyed: a, pos: s } = this;
    return t.destroyed = a, t.finished = o, t.length = i, t.pos = s, i % n && t.buffer.set(r), t;
  }
  clone() {
    return this._cloneInto();
  }
};
const Hr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), yt = /* @__PURE__ */ Uint32Array.from([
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
]), ic = /* @__PURE__ */ BigInt(2 ** 32 - 1), hy = /* @__PURE__ */ BigInt(32);
function x_(e, t = !1) {
  return t ? { h: Number(e & ic), l: Number(e >> hy & ic) } : { h: Number(e >> hy & ic) | 0, l: Number(e & ic) | 0 };
}
function S_(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: a, l: s } = x_(e[o], t);
    [r[o], i[o]] = [a, s];
  }
  return [r, i];
}
const yy = (e, t, n) => e >>> n, wy = (e, t, n) => e << 32 - n | t >>> n, po = (e, t, n) => e >>> n | t << 32 - n, ho = (e, t, n) => e << 32 - n | t >>> n, oc = (e, t, n) => e << 64 - n | t >>> n - 32, ac = (e, t, n) => e >>> n - 32 | t << 64 - n;
function ar(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const __ = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), A_ = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, E_ = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), I_ = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, P_ = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), C_ = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, T_ = /* @__PURE__ */ Uint32Array.from([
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
]), Lr = /* @__PURE__ */ new Uint32Array(64);
let O_ = class extends Yf {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = Hr[0] | 0, this.B = Hr[1] | 0, this.C = Hr[2] | 0, this.D = Hr[3] | 0, this.E = Hr[4] | 0, this.F = Hr[5] | 0, this.G = Hr[6] | 0, this.H = Hr[7] | 0;
  }
  get() {
    const { A: t, B: n, C: r, D: i, E: o, F: a, G: s, H: c } = this;
    return [t, n, r, i, o, a, s, c];
  }
  // prettier-ignore
  set(t, n, r, i, o, a, s, c) {
    this.A = t | 0, this.B = n | 0, this.C = r | 0, this.D = i | 0, this.E = o | 0, this.F = a | 0, this.G = s | 0, this.H = c | 0;
  }
  process(t, n) {
    for (let u = 0; u < 16; u++, n += 4)
      Lr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Lr[u - 15], p = Lr[u - 2], h = Tn(f, 7) ^ Tn(f, 18) ^ f >>> 3, g = Tn(p, 17) ^ Tn(p, 19) ^ p >>> 10;
      Lr[u] = g + Lr[u - 7] + h + Lr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Tn(s, 6) ^ Tn(s, 11) ^ Tn(s, 25), p = l + f + v_(s, c, d) + T_[u] + Lr[u] | 0, g = (Tn(r, 2) ^ Tn(r, 13) ^ Tn(r, 22)) + k_(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    di(Lr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), di(this.buffer);
  }
};
const ob = S_([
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
].map((e) => BigInt(e))), R_ = ob[0], B_ = ob[1], zr = /* @__PURE__ */ new Uint32Array(80), Nr = /* @__PURE__ */ new Uint32Array(80);
let K_ = class extends Yf {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = yt[0] | 0, this.Al = yt[1] | 0, this.Bh = yt[2] | 0, this.Bl = yt[3] | 0, this.Ch = yt[4] | 0, this.Cl = yt[5] | 0, this.Dh = yt[6] | 0, this.Dl = yt[7] | 0, this.Eh = yt[8] | 0, this.El = yt[9] | 0, this.Fh = yt[10] | 0, this.Fl = yt[11] | 0, this.Gh = yt[12] | 0, this.Gl = yt[13] | 0, this.Hh = yt[14] | 0, this.Hl = yt[15] | 0;
  }
  // prettier-ignore
  get() {
    const { Ah: t, Al: n, Bh: r, Bl: i, Ch: o, Cl: a, Dh: s, Dl: c, Eh: d, El: l, Fh: u, Fl: f, Gh: p, Gl: h, Hh: g, Hl: w } = this;
    return [t, n, r, i, o, a, s, c, d, l, u, f, p, h, g, w];
  }
  // prettier-ignore
  set(t, n, r, i, o, a, s, c, d, l, u, f, p, h, g, w) {
    this.Ah = t | 0, this.Al = n | 0, this.Bh = r | 0, this.Bl = i | 0, this.Ch = o | 0, this.Cl = a | 0, this.Dh = s | 0, this.Dl = c | 0, this.Eh = d | 0, this.El = l | 0, this.Fh = u | 0, this.Fl = f | 0, this.Gh = p | 0, this.Gl = h | 0, this.Hh = g | 0, this.Hl = w | 0;
  }
  process(t, n) {
    for (let x = 0; x < 16; x++, n += 4)
      zr[x] = t.getUint32(n), Nr[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const b = zr[x - 15] | 0, k = Nr[x - 15] | 0, B = po(b, k, 1) ^ po(b, k, 8) ^ yy(b, k, 7), U = ho(b, k, 1) ^ ho(b, k, 8) ^ wy(b, k, 7), L = zr[x - 2] | 0, R = Nr[x - 2] | 0, M = po(L, R, 19) ^ oc(L, R, 61) ^ yy(L, R, 6), V = ho(L, R, 19) ^ ac(L, R, 61) ^ wy(L, R, 6), I = E_(U, V, Nr[x - 7], Nr[x - 16]), E = I_(I, B, M, zr[x - 7], zr[x - 16]);
      zr[x] = E | 0, Nr[x] = I | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: a, Ch: s, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: g, Gl: w, Hh: m, Hl: v } = this;
    for (let x = 0; x < 80; x++) {
      const b = po(u, f, 14) ^ po(u, f, 18) ^ oc(u, f, 41), k = ho(u, f, 14) ^ ho(u, f, 18) ^ ac(u, f, 41), B = u & p ^ ~u & g, U = f & h ^ ~f & w, L = P_(v, k, U, B_[x], Nr[x]), R = C_(L, m, b, B, R_[x], zr[x]), M = L | 0, V = po(r, i, 28) ^ oc(r, i, 34) ^ oc(r, i, 39), I = ho(r, i, 28) ^ ac(r, i, 34) ^ ac(r, i, 39), E = r & o ^ r & s ^ o & s, _ = i & a ^ i & c ^ a & c;
      m = g | 0, v = w | 0, g = p | 0, w = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = ar(d | 0, l | 0, R | 0, M | 0), d = s | 0, l = c | 0, s = o | 0, c = a | 0, o = r | 0, a = i | 0;
      const A = __(M, I, _);
      r = A_(A, R, V, E), i = A | 0;
    }
    ({ h: r, l: i } = ar(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: a } = ar(this.Bh | 0, this.Bl | 0, o | 0, a | 0), { h: s, l: c } = ar(this.Ch | 0, this.Cl | 0, s | 0, c | 0), { h: d, l } = ar(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = ar(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = ar(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: g, l: w } = ar(this.Gh | 0, this.Gl | 0, g | 0, w | 0), { h: m, l: v } = ar(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, a, s, c, d, l, u, f, p, h, g, w, m, v);
  }
  roundClean() {
    di(zr, Nr);
  }
  destroy() {
    di(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
};
const Xf = /* @__PURE__ */ Vf(() => new O_()), gy = /* @__PURE__ */ Vf(() => new K_());
let ab = class extends Dm {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, zm(t);
    const r = jf(n);
    if (this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const i = this.blockLen, o = new Uint8Array(i);
    o.set(r.length > i ? t.create().update(r).digest() : r);
    for (let a = 0; a < o.length; a++)
      o[a] ^= 54;
    this.iHash.update(o), this.oHash = t.create();
    for (let a = 0; a < o.length; a++)
      o[a] ^= 106;
    this.oHash.update(o), di(o);
  }
  update(t) {
    return ad(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    ad(this), Nt(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
  }
  digest() {
    const t = new Uint8Array(this.oHash.outputLen);
    return this.digestInto(t), t;
  }
  _cloneInto(t) {
    t || (t = Object.create(Object.getPrototypeOf(this), {}));
    const { oHash: n, iHash: r, finished: i, destroyed: o, blockLen: a, outputLen: s } = this;
    return t = t, t.finished = i, t.destroyed = o, t.blockLen = a, t.outputLen = s, t.oHash = n._cloneInto(t.oHash), t.iHash = r._cloneInto(t.iHash), t;
  }
  clone() {
    return this._cloneInto();
  }
  destroy() {
    this.destroyed = !0, this.oHash.destroy(), this.iHash.destroy();
  }
};
const cd = (e, t, n) => new ab(e, t).update(n).digest();
cd.create = (e, t) => new ab(e, t);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const jo = BigInt(0), Ti = BigInt(1);
function dd(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function Ll(e, t) {
  const n = tb(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function sb(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function zl(e, t) {
  sb(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = Cs(e), a = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: a };
}
function my(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: a } = n;
  let s = Number(e & i), c = e >> a;
  s > r && (s -= o, c += Ti);
  const d = t * r, l = d + Math.abs(s) - 1, u = s === 0, f = s < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
function $_(e, t) {
  if (!Array.isArray(e))
    throw new Error("array expected");
  e.forEach((n, r) => {
    if (!(n instanceof t))
      throw new Error("invalid point at index " + r);
  });
}
function U_(e, t) {
  if (!Array.isArray(e))
    throw new Error("array of scalars expected");
  e.forEach((n, r) => {
    if (!t.isValid(n))
      throw new Error("invalid scalar at index " + r);
  });
}
const Nl = /* @__PURE__ */ new WeakMap(), cb = /* @__PURE__ */ new WeakMap();
function Ml(e) {
  return cb.get(e) || 1;
}
function by(e) {
  if (e !== jo)
    throw new Error("invalid wNAF");
}
class H_ {
  // Parametrized with a given Point class (not individual point)
  constructor(t, n) {
    this.BASE = t.BASE, this.ZERO = t.ZERO, this.Fn = t.Fn, this.bits = n;
  }
  // non-const time multiplication ladder
  _unsafeLadder(t, n, r = this.ZERO) {
    let i = t;
    for (; n > jo; )
      n & Ti && (r = r.add(i)), i = i.double(), n >>= Ti;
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
    const { windows: r, windowSize: i } = zl(n, this.bits), o = [];
    let a = t, s = a;
    for (let c = 0; c < r; c++) {
      s = a, o.push(s);
      for (let d = 1; d < i; d++)
        s = s.add(a), o.push(s);
      a = s.double();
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
    const a = zl(t, this.bits);
    for (let s = 0; s < a.windows; s++) {
      const { nextN: c, offset: d, isZero: l, isNeg: u, isNegF: f, offsetF: p } = my(r, s, a);
      r = c, l ? o = o.add(dd(f, n[p])) : i = i.add(dd(u, n[d]));
    }
    return by(r), { p: i, f: o };
  }
  /**
   * Implements ec unsafe (non const-time) multiplication using precomputed tables and w-ary non-adjacent form.
   * @param acc accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = zl(t, this.bits);
    for (let a = 0; a < o.windows && r !== jo; a++) {
      const { nextN: s, offset: c, isZero: d, isNeg: l } = my(r, a, o);
      if (r = s, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return by(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = Nl.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), Nl.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = Ml(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = Ml(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    sb(n, this.bits), cb.set(t, n), Nl.delete(t);
  }
  hasCache(t) {
    return Ml(t) !== 1;
  }
}
function L_(e, t, n, r) {
  let i = t, o = e.ZERO, a = e.ZERO;
  for (; n > jo || r > jo; )
    n & Ti && (o = o.add(i)), r & Ti && (a = a.add(i)), i = i.double(), n >>= Ti, r >>= Ti;
  return { p1: o, p2: a };
}
function z_(e, t, n, r) {
  $_(n, e), U_(r, t);
  const i = n.length, o = r.length;
  if (i !== o)
    throw new Error("arrays of points and scalars must have equal length");
  const a = e.ZERO, s = qm(BigInt(i));
  let c = 1;
  s > 12 ? c = s - 3 : s > 4 ? c = s - 2 : s > 0 && (c = 2);
  const d = Cs(c), l = new Array(Number(d) + 1).fill(a), u = Math.floor((t.BITS - 1) / c) * c;
  let f = a;
  for (let p = u; p >= 0; p -= c) {
    l.fill(a);
    for (let g = 0; g < o; g++) {
      const w = r[g], m = Number(w >> BigInt(p) & d);
      l[m] = l[m].add(n[g]);
    }
    let h = a;
    for (let g = l.length - 1, w = a; g > 0; g--)
      w = w.add(l[g]), h = h.add(w);
    if (f = f.add(h), p !== 0)
      for (let g = 0; g < c; g++)
        f = f.double();
  }
  return f;
}
function vy(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return w_(t), t;
  } else
    return Ts(e, { isLE: n });
}
function N_(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > jo))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = vy(t.p, n.Fp, r), o = vy(t.n, n.Fn, r), s = ["Gx", "Gy", "a", "b"];
  for (const c of s)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const ky = (e, t) => (e + (e >= 0 ? t : -t) / db) / t;
function M_(e, t, n) {
  const [[r, i], [o, a]] = t, s = ky(a * e, n), c = ky(-i * e, n);
  let d = e - s * r - c * o, l = -s * i - c * a;
  const u = d < yr, f = l < yr;
  u && (d = -d), f && (l = -l);
  const p = Cs(Math.ceil(qm(n) / 2)) + Oo;
  if (d < yr || d >= p || l < yr || l >= p)
    throw new Error("splitScalar (endomorphism): failed, k=" + e);
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function $u(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function Dl(e, t) {
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return sd(n.lowS, "lowS"), sd(n.prehash, "prehash"), n.format !== void 0 && $u(n.format), n;
}
class D_ extends Error {
  constructor(t = "") {
    super(t);
  }
}
const fr = {
  // asn.1 DER encoding utils
  Err: D_,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = fr;
      if (e < 0 || e > 256)
        throw new n("tlv.encode: wrong tag");
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = rc(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? rc(i.length / 2 | 128) : "";
      return rc(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = fr;
      let r = 0;
      if (e < 0 || e > 256)
        throw new n("tlv.encode: wrong tag");
      if (t.length < 2 || t[r++] !== e)
        throw new n("tlv.decode: wrong tlv");
      const i = t[r++], o = !!(i & 128);
      let a = 0;
      if (!o)
        a = i;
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
          a = a << 8 | l;
        if (r += c, a < 128)
          throw new n("tlv.decode(long): not minimal encoding");
      }
      const s = t.subarray(r, r + a);
      if (s.length !== a)
        throw new n("tlv.decode: wrong value length");
      return { v: s, l: t.subarray(r + a) };
    }
  },
  // https://crypto.stackexchange.com/a/57734 Leftmost bit of first byte is 'negative' flag,
  // since we always use positive integers here. It must always be empty:
  // - add zero byte if exists
  // - if next byte doesn't have a flag, leading zero is not allowed (minimal encoding)
  _int: {
    encode(e) {
      const { Err: t } = fr;
      if (e < yr)
        throw new t("integer: negative integers are not allowed");
      let n = rc(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = fr;
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return nl(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = fr, i = Ot("signature", e), { v: o, l: a } = r.decode(48, i);
    if (a.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: s, l: c } = r.decode(2, o), { v: d, l } = r.decode(2, c);
    if (l.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(s), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = fr, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
}, yr = BigInt(0), Oo = BigInt(1), db = BigInt(2), sc = BigInt(3), F_ = BigInt(4);
function So(e, t) {
  const { BYTES: n } = e;
  let r;
  if (typeof t == "bigint")
    r = t;
  else {
    let i = Ot("private key", t);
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
function j_(e, t = {}) {
  const n = N_("weierstrass", e, t), { Fp: r, Fn: i } = n;
  let o = n.CURVE;
  const { h: a, n: s } = o;
  Gf(t, {}, {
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
  const d = ub(r, i);
  function l() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function u(I, E, _) {
    const { x: A, y: O } = E.toAffine(), H = r.toBytes(A);
    if (sd(_, "isCompressed"), _) {
      l();
      const P = !r.isOdd(O);
      return Wt(lb(P), H);
    } else
      return Wt(Uint8Array.of(4), H, r.toBytes(O));
  }
  function f(I) {
    Pi(I, void 0, "Point");
    const { publicKey: E, publicKeyUncompressed: _ } = d, A = I.length, O = I[0], H = I.subarray(1);
    if (A === E && (O === 2 || O === 3)) {
      const P = r.fromBytes(H);
      if (!r.isValid(P))
        throw new Error("bad point: is not on curve, wrong x");
      const S = g(P);
      let T;
      try {
        T = r.sqrt(S);
      } catch (N) {
        const $ = N instanceof Error ? ": " + N.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + $);
      }
      l();
      const C = r.isOdd(T);
      return (O & 1) === 1 !== C && (T = r.neg(T)), { x: P, y: T };
    } else if (A === _ && O === 4) {
      const P = r.BYTES, S = r.fromBytes(H.subarray(0, P)), T = r.fromBytes(H.subarray(P, P * 2));
      if (!w(S, T))
        throw new Error("bad point: is not on curve");
      return { x: S, y: T };
    } else
      throw new Error(`bad point: got length ${A}, expected compressed=${E} or uncompressed=${_}`);
  }
  const p = t.toBytes || u, h = t.fromBytes || f;
  function g(I) {
    const E = r.sqr(I), _ = r.mul(E, I);
    return r.add(r.add(_, r.mul(I, o.a)), o.b);
  }
  function w(I, E) {
    const _ = r.sqr(E), A = g(I);
    return r.eql(_, A);
  }
  if (!w(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const m = r.mul(r.pow(o.a, sc), F_), v = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(m, v)))
    throw new Error("bad curve params: a or b");
  function x(I, E, _ = !1) {
    if (!r.isValid(E) || _ && r.is0(E))
      throw new Error(`bad point coordinate ${I}`);
    return E;
  }
  function b(I) {
    if (!(I instanceof R))
      throw new Error("ProjectivePoint expected");
  }
  function k(I) {
    if (!c || !c.basises)
      throw new Error("no endo");
    return M_(I, c.basises, i.ORDER);
  }
  const B = uy((I, E) => {
    const { X: _, Y: A, Z: O } = I;
    if (r.eql(O, r.ONE))
      return { x: _, y: A };
    const H = I.is0();
    E == null && (E = H ? r.ONE : r.inv(O));
    const P = r.mul(_, E), S = r.mul(A, E), T = r.mul(O, E);
    if (H)
      return { x: r.ZERO, y: r.ZERO };
    if (!r.eql(T, r.ONE))
      throw new Error("invZ was invalid");
    return { x: P, y: S };
  }), U = uy((I) => {
    if (I.is0()) {
      if (t.allowInfinityPoint && !r.is0(I.Y))
        return;
      throw new Error("bad point: ZERO");
    }
    const { x: E, y: _ } = I.toAffine();
    if (!r.isValid(E) || !r.isValid(_))
      throw new Error("bad point: x or y not field elements");
    if (!w(E, _))
      throw new Error("bad point: equation left != right");
    if (!I.isTorsionFree())
      throw new Error("bad point: not in prime-order subgroup");
    return !0;
  });
  function L(I, E, _, A, O) {
    return _ = new R(r.mul(_.X, I), _.Y, _.Z), E = dd(A, E), _ = dd(O, _), E.add(_);
  }
  class R {
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    constructor(E, _, A) {
      this.X = x("x", E), this.Y = x("y", _, !0), this.Z = x("z", A), Object.freeze(this);
    }
    static CURVE() {
      return o;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(E) {
      const { x: _, y: A } = E || {};
      if (!E || !r.isValid(_) || !r.isValid(A))
        throw new Error("invalid affine point");
      if (E instanceof R)
        throw new Error("projective point not allowed");
      return r.is0(_) && r.is0(A) ? R.ZERO : new R(_, A, r.ONE);
    }
    static fromBytes(E) {
      const _ = R.fromAffine(h(Pi(E, void 0, "point")));
      return _.assertValidity(), _;
    }
    static fromHex(E) {
      return R.fromBytes(Ot("pointHex", E));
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
    precompute(E = 8, _ = !0) {
      return V.createCache(this, E), _ || this.multiply(sc), this;
    }
    // TODO: return `this`
    /** A point on curve is valid if it conforms to equation. */
    assertValidity() {
      U(this);
    }
    hasEvenY() {
      const { y: E } = this.toAffine();
      if (!r.isOdd)
        throw new Error("Field doesn't support isOdd");
      return !r.isOdd(E);
    }
    /** Compare one point to another. */
    equals(E) {
      b(E);
      const { X: _, Y: A, Z: O } = this, { X: H, Y: P, Z: S } = E, T = r.eql(r.mul(_, S), r.mul(H, O)), C = r.eql(r.mul(A, S), r.mul(P, O));
      return T && C;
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
      const { a: E, b: _ } = o, A = r.mul(_, sc), { X: O, Y: H, Z: P } = this;
      let S = r.ZERO, T = r.ZERO, C = r.ZERO, K = r.mul(O, O), N = r.mul(H, H), $ = r.mul(P, P), z = r.mul(O, H);
      return z = r.add(z, z), C = r.mul(O, P), C = r.add(C, C), S = r.mul(E, C), T = r.mul(A, $), T = r.add(S, T), S = r.sub(N, T), T = r.add(N, T), T = r.mul(S, T), S = r.mul(z, S), C = r.mul(A, C), $ = r.mul(E, $), z = r.sub(K, $), z = r.mul(E, z), z = r.add(z, C), C = r.add(K, K), K = r.add(C, K), K = r.add(K, $), K = r.mul(K, z), T = r.add(T, K), $ = r.mul(H, P), $ = r.add($, $), K = r.mul($, z), S = r.sub(S, K), C = r.mul($, N), C = r.add(C, C), C = r.add(C, C), new R(S, T, C);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(E) {
      b(E);
      const { X: _, Y: A, Z: O } = this, { X: H, Y: P, Z: S } = E;
      let T = r.ZERO, C = r.ZERO, K = r.ZERO;
      const N = o.a, $ = r.mul(o.b, sc);
      let z = r.mul(_, H), q = r.mul(A, P), Z = r.mul(O, S), D = r.add(_, A), j = r.add(H, P);
      D = r.mul(D, j), j = r.add(z, q), D = r.sub(D, j), j = r.add(_, O);
      let G = r.add(H, S);
      return j = r.mul(j, G), G = r.add(z, Z), j = r.sub(j, G), G = r.add(A, O), T = r.add(P, S), G = r.mul(G, T), T = r.add(q, Z), G = r.sub(G, T), K = r.mul(N, j), T = r.mul($, Z), K = r.add(T, K), T = r.sub(q, K), K = r.add(q, K), C = r.mul(T, K), q = r.add(z, z), q = r.add(q, z), Z = r.mul(N, Z), j = r.mul($, j), q = r.add(q, Z), Z = r.sub(z, Z), Z = r.mul(N, Z), j = r.add(j, Z), z = r.mul(q, j), C = r.add(C, z), z = r.mul(G, j), T = r.mul(D, T), T = r.sub(T, z), z = r.mul(D, q), K = r.mul(G, K), K = r.add(K, z), new R(T, C, K);
    }
    subtract(E) {
      return this.add(E.negate());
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
    multiply(E) {
      const { endo: _ } = t;
      if (!i.isValidNot0(E))
        throw new Error("invalid scalar: out of range");
      let A, O;
      const H = (P) => V.cached(this, P, (S) => Ll(R, S));
      if (_) {
        const { k1neg: P, k1: S, k2neg: T, k2: C } = k(E), { p: K, f: N } = H(S), { p: $, f: z } = H(C);
        O = N.add(z), A = L(_.beta, K, $, P, T);
      } else {
        const { p: P, f: S } = H(E);
        A = P, O = S;
      }
      return Ll(R, [A, O])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(E) {
      const { endo: _ } = t, A = this;
      if (!i.isValid(E))
        throw new Error("invalid scalar: out of range");
      if (E === yr || A.is0())
        return R.ZERO;
      if (E === Oo)
        return A;
      if (V.hasCache(this))
        return this.multiply(E);
      if (_) {
        const { k1neg: O, k1: H, k2neg: P, k2: S } = k(E), { p1: T, p2: C } = L_(R, A, H, S);
        return L(_.beta, T, C, O, P);
      } else
        return V.unsafe(A, E);
    }
    multiplyAndAddUnsafe(E, _, A) {
      const O = this.multiplyUnsafe(_).add(E.multiplyUnsafe(A));
      return O.is0() ? void 0 : O;
    }
    /**
     * Converts Projective point to affine (x, y) coordinates.
     * @param invertedZ Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
     */
    toAffine(E) {
      return B(this, E);
    }
    /**
     * Checks whether Point is free of torsion elements (is in prime subgroup).
     * Always torsion-free for cofactor=1 curves.
     */
    isTorsionFree() {
      const { isTorsionFree: E } = t;
      return a === Oo ? !0 : E ? E(R, this) : V.unsafe(this, s).is0();
    }
    clearCofactor() {
      const { clearCofactor: E } = t;
      return a === Oo ? this : E ? E(R, this) : this.multiplyUnsafe(a);
    }
    isSmallOrder() {
      return this.multiplyUnsafe(a).is0();
    }
    toBytes(E = !0) {
      return sd(E, "isCompressed"), this.assertValidity(), p(R, this, E);
    }
    toHex(E = !0) {
      return Hi(this.toBytes(E));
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
    toRawBytes(E = !0) {
      return this.toBytes(E);
    }
    _setWindowSize(E) {
      this.precompute(E);
    }
    static normalizeZ(E) {
      return Ll(R, E);
    }
    static msm(E, _) {
      return z_(R, i, E, _);
    }
    static fromPrivateKey(E) {
      return R.BASE.multiply(So(i, E));
    }
  }
  R.BASE = new R(o.Gx, o.Gy, r.ONE), R.ZERO = new R(r.ZERO, r.ONE, r.ZERO), R.Fp = r, R.Fn = i;
  const M = i.BITS, V = new H_(R, t.endo ? Math.ceil(M / 2) : M);
  return R.BASE.precompute(8), R;
}
function lb(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function ub(e, t) {
  return {
    secretKey: t.BYTES,
    publicKey: 1 + e.BYTES,
    publicKeyUncompressed: 1 + 2 * e.BYTES,
    publicKeyHasPrefix: !0,
    signature: 2 * t.BYTES
  };
}
function V_(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes || Fm, i = Object.assign(ub(e.Fp, n), { seed: ib(n.ORDER) });
  function o(p) {
    try {
      return !!So(n, p);
    } catch {
      return !1;
    }
  }
  function a(p, h) {
    const { publicKey: g, publicKeyUncompressed: w } = i;
    try {
      const m = p.length;
      return h === !0 && m !== g || h === !1 && m !== w ? !1 : !!e.fromBytes(p);
    } catch {
      return !1;
    }
  }
  function s(p = r(i.seed)) {
    return m_(Pi(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, h = !0) {
    return e.BASE.multiply(So(n, p)).toBytes(h);
  }
  function d(p) {
    const h = s(p);
    return { secretKey: h, publicKey: c(h) };
  }
  function l(p) {
    if (typeof p == "bigint")
      return !1;
    if (p instanceof e)
      return !0;
    const { secretKey: h, publicKey: g, publicKeyUncompressed: w } = i;
    if (n.allowedLengths || h === g)
      return;
    const m = Ot("key", p).length;
    return m === g || m === w;
  }
  function u(p, h, g = !0) {
    if (l(p) === !0)
      throw new Error("first arg must be private key");
    if (l(h) === !1)
      throw new Error("second arg must be public key");
    const w = So(n, p);
    return e.fromHex(h).multiply(w).toBytes(g);
  }
  return Object.freeze({ getPublicKey: c, getSharedSecret: u, keygen: d, Point: e, utils: {
    isValidSecretKey: o,
    isValidPublicKey: a,
    randomSecretKey: s,
    // TODO: remove
    isValidPrivateKey: o,
    randomPrivateKey: s,
    normPrivateKeyToScalar: (p) => So(n, p),
    precompute(p = 8, h = e.BASE) {
      return h.precompute(p, !1);
    }
  }, lengths: i });
}
function W_(e, t, n = {}) {
  zm(t), Gf(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  });
  const r = n.randomBytes || Fm, i = n.hmac || ((_, ...A) => cd(t, _, Wt(...A))), { Fp: o, Fn: a } = e, { ORDER: s, BITS: c } = a, { keygen: d, getPublicKey: l, getSharedSecret: u, utils: f, lengths: p } = V_(e, n), h = {
    prehash: !1,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !1,
    format: void 0,
    //'compact' as ECDSASigFormat,
    extraEntropy: !1
  }, g = "compact";
  function w(_) {
    const A = s >> Oo;
    return _ > A;
  }
  function m(_, A) {
    if (!a.isValidNot0(A))
      throw new Error(`invalid signature ${_}: out of range 1..Point.Fn.ORDER`);
    return A;
  }
  function v(_, A) {
    $u(A);
    const O = p.signature, H = A === "compact" ? O : A === "recovered" ? O + 1 : void 0;
    return Pi(_, H, `${A} signature`);
  }
  class x {
    constructor(A, O, H) {
      this.r = m("r", A), this.s = m("s", O), H != null && (this.recovery = H), Object.freeze(this);
    }
    static fromBytes(A, O = g) {
      v(A, O);
      let H;
      if (O === "der") {
        const { r: C, s: K } = fr.toSig(Pi(A));
        return new x(C, K);
      }
      O === "recovered" && (H = A[0], O = "compact", A = A.subarray(1));
      const P = a.BYTES, S = A.subarray(0, P), T = A.subarray(P, P * 2);
      return new x(a.fromBytes(S), a.fromBytes(T), H);
    }
    static fromHex(A, O) {
      return this.fromBytes(ts(A), O);
    }
    addRecoveryBit(A) {
      return new x(this.r, this.s, A);
    }
    recoverPublicKey(A) {
      const O = o.ORDER, { r: H, s: P, recovery: S } = this;
      if (S == null || ![0, 1, 2, 3].includes(S))
        throw new Error("recovery id invalid");
      if (s * db < O && S > 1)
        throw new Error("recovery id is ambiguous for h>1 curve");
      const C = S === 2 || S === 3 ? H + s : H;
      if (!o.isValid(C))
        throw new Error("recovery id 2 or 3 invalid");
      const K = o.toBytes(C), N = e.fromBytes(Wt(lb((S & 1) === 0), K)), $ = a.inv(C), z = k(Ot("msgHash", A)), q = a.create(-z * $), Z = a.create(P * $), D = e.BASE.multiplyUnsafe(q).add(N.multiplyUnsafe(Z));
      if (D.is0())
        throw new Error("point at infinify");
      return D.assertValidity(), D;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return w(this.s);
    }
    toBytes(A = g) {
      if ($u(A), A === "der")
        return ts(fr.hexFromSig(this));
      const O = a.toBytes(this.r), H = a.toBytes(this.s);
      if (A === "recovered") {
        if (this.recovery == null)
          throw new Error("recovery bit must be present");
        return Wt(Uint8Array.of(this.recovery), O, H);
      }
      return Wt(O, H);
    }
    toHex(A) {
      return Hi(this.toBytes(A));
    }
    // TODO: remove
    assertValidity() {
    }
    static fromCompact(A) {
      return x.fromBytes(Ot("sig", A), "compact");
    }
    static fromDER(A) {
      return x.fromBytes(Ot("sig", A), "der");
    }
    normalizeS() {
      return this.hasHighS() ? new x(this.r, a.neg(this.s), this.recovery) : this;
    }
    toDERRawBytes() {
      return this.toBytes("der");
    }
    toDERHex() {
      return Hi(this.toBytes("der"));
    }
    toCompactRawBytes() {
      return this.toBytes("compact");
    }
    toCompactHex() {
      return Hi(this.toBytes("compact"));
    }
  }
  const b = n.bits2int || function(A) {
    if (A.length > 8192)
      throw new Error("input is too large");
    const O = nl(A), H = A.length * 8 - c;
    return H > 0 ? O >> BigInt(H) : O;
  }, k = n.bits2int_modN || function(A) {
    return a.create(b(A));
  }, B = Cs(c);
  function U(_) {
    return c_("num < 2^" + c, _, yr, B), a.toBytes(_);
  }
  function L(_, A) {
    return Pi(_, void 0, "message"), A ? Pi(t(_), void 0, "prehashed message") : _;
  }
  function R(_, A, O) {
    if (["recovered", "canonical"].some((q) => q in O))
      throw new Error("sign() legacy options not supported");
    const { lowS: H, prehash: P, extraEntropy: S } = Dl(O, h);
    _ = L(_, P);
    const T = k(_), C = So(a, A), K = [U(C), U(T)];
    if (S != null && S !== !1) {
      const q = S === !0 ? r(p.secretKey) : S;
      K.push(Ot("extraEntropy", q));
    }
    const N = Wt(...K), $ = T;
    function z(q) {
      const Z = b(q);
      if (!a.isValidNot0(Z))
        return;
      const D = a.inv(Z), j = e.BASE.multiply(Z).toAffine(), G = a.create(j.x);
      if (G === yr)
        return;
      const Y = a.create(D * a.create($ + G * C));
      if (Y === yr)
        return;
      let ee = (j.x === G ? 0 : 2) | Number(j.y & Oo), Se = Y;
      return H && w(Y) && (Se = a.neg(Y), ee ^= 1), new x(G, Se, ee);
    }
    return { seed: N, k2sig: z };
  }
  function M(_, A, O = {}) {
    _ = Ot("message", _);
    const { seed: H, k2sig: P } = R(_, A, O);
    return d_(t.outputLen, a.BYTES, i)(H, P);
  }
  function V(_) {
    let A;
    const O = typeof _ == "string" || tl(_), H = !O && _ !== null && typeof _ == "object" && typeof _.r == "bigint" && typeof _.s == "bigint";
    if (!O && !H)
      throw new Error("invalid signature, expected Uint8Array, hex string or Signature instance");
    if (H)
      A = new x(_.r, _.s);
    else if (O) {
      try {
        A = x.fromBytes(Ot("sig", _), "der");
      } catch (P) {
        if (!(P instanceof fr.Err))
          throw P;
      }
      if (!A)
        try {
          A = x.fromBytes(Ot("sig", _), "compact");
        } catch {
          return !1;
        }
    }
    return A || !1;
  }
  function I(_, A, O, H = {}) {
    const { lowS: P, prehash: S, format: T } = Dl(H, h);
    if (O = Ot("publicKey", O), A = L(Ot("message", A), S), "strict" in H)
      throw new Error("options.strict was renamed to lowS");
    const C = T === void 0 ? V(_) : x.fromBytes(Ot("sig", _), T);
    if (C === !1)
      return !1;
    try {
      const K = e.fromBytes(O);
      if (P && C.hasHighS())
        return !1;
      const { r: N, s: $ } = C, z = k(A), q = a.inv($), Z = a.create(z * q), D = a.create(N * q), j = e.BASE.multiplyUnsafe(Z).add(K.multiplyUnsafe(D));
      return j.is0() ? !1 : a.create(j.x) === N;
    } catch {
      return !1;
    }
  }
  function E(_, A, O = {}) {
    const { prehash: H } = Dl(O, h);
    return A = L(A, H), x.fromBytes(_, "recovered").recoverPublicKey(A).toBytes();
  }
  return Object.freeze({
    keygen: d,
    getPublicKey: l,
    getSharedSecret: u,
    utils: f,
    lengths: p,
    Point: e,
    sign: M,
    verify: I,
    recoverPublicKey: E,
    Signature: x,
    hash: t
  });
}
function q_(e) {
  const t = {
    a: e.a,
    b: e.b,
    p: e.Fp.ORDER,
    n: e.n,
    h: e.h,
    Gx: e.Gx,
    Gy: e.Gy
  }, n = e.Fp;
  let r = e.allowedPrivateKeyLengths ? Array.from(new Set(e.allowedPrivateKeyLengths.map((a) => Math.ceil(a / 2)))) : void 0;
  const i = Ts(t.n, {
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
function G_(e) {
  const { CURVE: t, curveOpts: n } = q_(e), r = {
    hmac: e.hmac,
    randomBytes: e.randomBytes,
    lowS: e.lowS,
    bits2int: e.bits2int,
    bits2int_modN: e.bits2int_modN
  };
  return { CURVE: t, curveOpts: n, hash: e.hash, ecdsaOpts: r };
}
function Z_(e, t) {
  const n = t.Point;
  return Object.assign({}, t, {
    ProjectivePoint: n,
    CURVE: Object.assign({}, e, nb(n.Fn.ORDER, n.Fn.BITS))
  });
}
function Y_(e) {
  const { CURVE: t, curveOpts: n, hash: r, ecdsaOpts: i } = G_(e), o = j_(t, n), a = W_(o, r, i);
  return Z_(e, a);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function X_(e, t) {
  const n = (r) => Y_({ ...e, hash: r });
  return { ...n(t), create: n };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Jf = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, J_ = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, xy = /* @__PURE__ */ BigInt(2);
function Q_(e) {
  const t = Jf.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), a = BigInt(23), s = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = Dt(l, n, t) * l % t, f = Dt(u, n, t) * l % t, p = Dt(f, xy, t) * d % t, h = Dt(p, i, t) * p % t, g = Dt(h, o, t) * h % t, w = Dt(g, s, t) * g % t, m = Dt(w, c, t) * w % t, v = Dt(m, s, t) * g % t, x = Dt(v, n, t) * l % t, b = Dt(x, a, t) * h % t, k = Dt(b, r, t) * d % t, B = Dt(k, xy, t);
  if (!Uu.eql(Uu.sqr(B), e))
    throw new Error("Cannot find square root");
  return B;
}
const Uu = Ts(Jf.p, { sqrt: Q_ }), dr = X_({ ...Jf, Fp: Uu, lowS: !0, endo: J_ }, Xf), eA = /* @__PURE__ */ Uint8Array.from([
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
]), fb = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), tA = fb.map((e) => (9 * e + 5) % 16), pb = /* @__PURE__ */ (() => {
  const n = [[fb], [tA]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => eA[o]));
  return n;
})(), hb = pb[0], yb = pb[1], wb = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), nA = /* @__PURE__ */ hb.map((e, t) => e.map((n) => wb[t][n])), rA = /* @__PURE__ */ yb.map((e, t) => e.map((n) => wb[t][n])), iA = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), oA = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function Sy(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const cc = /* @__PURE__ */ new Uint32Array(16);
class aA extends Yf {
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
      cc[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, a = o, s = this.h2 | 0, c = s, d = this.h3 | 0, l = d, u = this.h4 | 0, f = u;
    for (let p = 0; p < 5; p++) {
      const h = 4 - p, g = iA[p], w = oA[p], m = hb[p], v = yb[p], x = nA[p], b = rA[p];
      for (let k = 0; k < 16; k++) {
        const B = nc(r + Sy(p, o, s, d) + cc[m[k]] + g, x[k]) + u | 0;
        r = u, u = d, d = nc(s, 10) | 0, s = o, o = B;
      }
      for (let k = 0; k < 16; k++) {
        const B = nc(i + Sy(h, a, c, l) + cc[v[k]] + w, b[k]) + f | 0;
        i = f, f = l, l = nc(c, 10) | 0, c = a, a = B;
      }
    }
    this.set(this.h1 + s + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + a | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    di(cc);
  }
  destroy() {
    this.destroyed = !0, di(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const sA = /* @__PURE__ */ Vf(() => new aA());
/*! scure-base - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function ns(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function gb(e, t) {
  return Array.isArray(t) ? t.length === 0 ? !0 : e ? t.every((n) => typeof n == "string") : t.every((n) => Number.isSafeInteger(n)) : !1;
}
function mb(e) {
  if (typeof e != "function")
    throw new Error("function expected");
  return !0;
}
function Vo(e, t) {
  if (typeof t != "string")
    throw new Error(`${e}: string expected`);
  return !0;
}
function la(e) {
  if (!Number.isSafeInteger(e))
    throw new Error(`invalid integer: ${e}`);
}
function ld(e) {
  if (!Array.isArray(e))
    throw new Error("array expected");
}
function ud(e, t) {
  if (!gb(!0, t))
    throw new Error(`${e}: array of strings expected`);
}
function Qf(e, t) {
  if (!gb(!1, t))
    throw new Error(`${e}: array of numbers expected`);
}
// @__NO_SIDE_EFFECTS__
function rl(...e) {
  const t = (o) => o, n = (o, a) => (s) => o(a(s)), r = e.map((o) => o.encode).reduceRight(n, t), i = e.map((o) => o.decode).reduce(n, t);
  return { encode: r, decode: i };
}
// @__NO_SIDE_EFFECTS__
function ep(e) {
  const t = typeof e == "string" ? e.split("") : e, n = t.length;
  ud("alphabet", t);
  const r = new Map(t.map((i, o) => [i, o]));
  return {
    encode: (i) => (ld(i), i.map((o) => {
      if (!Number.isSafeInteger(o) || o < 0 || o >= n)
        throw new Error(`alphabet.encode: digit index outside alphabet "${o}". Allowed: ${e}`);
      return t[o];
    })),
    decode: (i) => (ld(i), i.map((o) => {
      Vo("alphabet.decode", o);
      const a = r.get(o);
      if (a === void 0)
        throw new Error(`Unknown letter: "${o}". Allowed: ${e}`);
      return a;
    }))
  };
}
// @__NO_SIDE_EFFECTS__
function tp(e = "") {
  return Vo("join", e), {
    encode: (t) => (ud("join.decode", t), t.join(e)),
    decode: (t) => (Vo("join.decode", t), t.split(e))
  };
}
// @__NO_SIDE_EFFECTS__
function cA(e, t = "=") {
  return la(e), Vo("padding", t), {
    encode(n) {
      for (ud("padding.encode", n); n.length * e % 8; )
        n.push(t);
      return n;
    },
    decode(n) {
      ud("padding.decode", n);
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
function Hu(e, t, n) {
  if (t < 2)
    throw new Error(`convertRadix: invalid from=${t}, base cannot be less than 2`);
  if (n < 2)
    throw new Error(`convertRadix: invalid to=${n}, base cannot be less than 2`);
  if (ld(e), !e.length)
    return [];
  let r = 0;
  const i = [], o = Array.from(e, (s) => {
    if (la(s), s < 0 || s >= t)
      throw new Error(`invalid integer: ${s}`);
    return s;
  }), a = o.length;
  for (; ; ) {
    let s = 0, c = !0;
    for (let d = r; d < a; d++) {
      const l = o[d], u = t * s, f = u + l;
      if (!Number.isSafeInteger(f) || u / t !== s || f - l !== u)
        throw new Error("convertRadix: carry overflow");
      const p = f / n;
      s = f % n;
      const h = Math.floor(p);
      if (o[d] = h, !Number.isSafeInteger(h) || h * n + s !== f)
        throw new Error("convertRadix: carry overflow");
      if (c)
        h ? c = !1 : r = d;
      else continue;
    }
    if (i.push(s), c)
      break;
  }
  for (let s = 0; s < e.length - 1 && e[s] === 0; s++)
    i.push(0);
  return i.reverse();
}
const bb = (e, t) => t === 0 ? e : bb(t, e % t), fd = /* @__NO_SIDE_EFFECTS__ */ (e, t) => e + (t - bb(e, t)), Hc = /* @__PURE__ */ (() => {
  let e = [];
  for (let t = 0; t < 40; t++)
    e.push(2 ** t);
  return e;
})();
function pd(e, t, n, r) {
  if (ld(e), t <= 0 || t > 32)
    throw new Error(`convertRadix2: wrong from=${t}`);
  if (n <= 0 || n > 32)
    throw new Error(`convertRadix2: wrong to=${n}`);
  if (/* @__PURE__ */ fd(t, n) > 32)
    throw new Error(`convertRadix2: carry overflow from=${t} to=${n} carryBits=${/* @__PURE__ */ fd(t, n)}`);
  let i = 0, o = 0;
  const a = Hc[t], s = Hc[n] - 1, c = [];
  for (const d of e) {
    if (la(d), d >= a)
      throw new Error(`convertRadix2: invalid data word=${d} from=${t}`);
    if (i = i << t | d, o + t > 32)
      throw new Error(`convertRadix2: carry overflow pos=${o} from=${t}`);
    for (o += t; o >= n; o -= n)
      c.push((i >> o - n & s) >>> 0);
    const l = Hc[o];
    if (l === void 0)
      throw new Error("invalid carry");
    i &= l - 1;
  }
  if (i = i << n - o & s, !r && o >= t)
    throw new Error("Excess padding");
  if (!r && i > 0)
    throw new Error(`Non-zero padding: ${i}`);
  return r && o > 0 && c.push(i >>> 0), c;
}
// @__NO_SIDE_EFFECTS__
function vb(e) {
  la(e);
  const t = 2 ** 8;
  return {
    encode: (n) => {
      if (!ns(n))
        throw new Error("radix.encode input should be Uint8Array");
      return Hu(Array.from(n), t, e);
    },
    decode: (n) => (Qf("radix.decode", n), Uint8Array.from(Hu(n, e, t)))
  };
}
// @__NO_SIDE_EFFECTS__
function kb(e, t = !1) {
  if (la(e), e <= 0 || e > 32)
    throw new Error("radix2: bits should be in (0..32]");
  if (/* @__PURE__ */ fd(8, e) > 32 || /* @__PURE__ */ fd(e, 8) > 32)
    throw new Error("radix2: carry overflow");
  return {
    encode: (n) => {
      if (!ns(n))
        throw new Error("radix2.encode input should be Uint8Array");
      return pd(Array.from(n), 8, e, !t);
    },
    decode: (n) => (Qf("radix2.decode", n), Uint8Array.from(pd(n, e, 8, t)))
  };
}
function _y(e) {
  return mb(e), function(...t) {
    try {
      return e.apply(null, t);
    } catch {
    }
  };
}
function xb(e, t) {
  return la(e), mb(t), {
    encode(n) {
      if (!ns(n))
        throw new Error("checksum.encode: input should be Uint8Array");
      const r = t(n).slice(0, e), i = new Uint8Array(n.length + e);
      return i.set(n), i.set(r, n.length), i;
    },
    decode(n) {
      if (!ns(n))
        throw new Error("checksum.decode: input should be Uint8Array");
      const r = n.slice(0, -e), i = n.slice(-e), o = t(r).slice(0, e);
      for (let a = 0; a < e; a++)
        if (o[a] !== i[a])
          throw new Error("Invalid checksum");
      return r;
    }
  };
}
const dc = {
  alphabet: ep,
  chain: rl,
  checksum: xb,
  convertRadix: Hu,
  convertRadix2: pd,
  radix: vb,
  radix2: kb,
  join: tp,
  padding: cA
}, dA = /* @__NO_SIDE_EFFECTS__ */ (e) => /* @__PURE__ */ rl(/* @__PURE__ */ vb(58), /* @__PURE__ */ ep(e), /* @__PURE__ */ tp("")), Sb = /* @__PURE__ */ dA("123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"), _b = (e) => /* @__PURE__ */ rl(xb(4, (t) => e(e(t))), Sb), lA = _b, Lu = /* @__PURE__ */ rl(/* @__PURE__ */ ep("qpzry9x8gf2tvdw0s3jn54khce6mua7l"), /* @__PURE__ */ tp("")), Ay = [996825010, 642813549, 513874426, 1027748829, 705979059];
function Sa(e) {
  const t = e >> 25;
  let n = (e & 33554431) << 5;
  for (let r = 0; r < Ay.length; r++)
    (t >> r & 1) === 1 && (n ^= Ay[r]);
  return n;
}
function Ey(e, t, n = 1) {
  const r = e.length;
  let i = 1;
  for (let o = 0; o < r; o++) {
    const a = e.charCodeAt(o);
    if (a < 33 || a > 126)
      throw new Error(`Invalid prefix (${e})`);
    i = Sa(i) ^ a >> 5;
  }
  i = Sa(i);
  for (let o = 0; o < r; o++)
    i = Sa(i) ^ e.charCodeAt(o) & 31;
  for (let o of t)
    i = Sa(i) ^ o;
  for (let o = 0; o < 6; o++)
    i = Sa(i);
  return i ^= n, Lu.encode(pd([i % Hc[30]], 30, 5, !1));
}
// @__NO_SIDE_EFFECTS__
function Ab(e) {
  const t = e === "bech32" ? 1 : 734539939, n = /* @__PURE__ */ kb(5), r = n.decode, i = n.encode, o = _y(r);
  function a(u, f, p = 90) {
    Vo("bech32.encode prefix", u), ns(f) && (f = Array.from(f)), Qf("bech32.encode", f);
    const h = u.length;
    if (h === 0)
      throw new TypeError(`Invalid prefix length ${h}`);
    const g = h + 7 + f.length;
    if (p !== !1 && g > p)
      throw new TypeError(`Length ${g} exceeds limit ${p}`);
    const w = u.toLowerCase(), m = Ey(w, f, t);
    return `${w}1${Lu.encode(f)}${m}`;
  }
  function s(u, f = 90) {
    Vo("bech32.decode input", u);
    const p = u.length;
    if (p < 8 || f !== !1 && p > f)
      throw new TypeError(`invalid string length: ${p} (${u}). Expected (8..${f})`);
    const h = u.toLowerCase();
    if (u !== h && u !== u.toUpperCase())
      throw new Error("String must be lowercase or uppercase");
    const g = h.lastIndexOf("1");
    if (g === 0 || g === -1)
      throw new Error('Letter "1" must be present between prefix and data only');
    const w = h.slice(0, g), m = h.slice(g + 1);
    if (m.length < 6)
      throw new Error("Data must be at least 6 characters long");
    const v = Lu.decode(m).slice(0, -6), x = Ey(w, v, t);
    if (!m.endsWith(x))
      throw new Error(`Invalid checksum in ${u}: expected "${x}"`);
    return { prefix: w, words: v };
  }
  const c = _y(s);
  function d(u) {
    const { prefix: f, words: p } = s(u, !1);
    return { prefix: f, words: p, bytes: r(p) };
  }
  function l(u, f) {
    return a(u, i(f));
  }
  return {
    encode: a,
    decode: s,
    encodeFromBytes: l,
    decodeToBytes: d,
    decodeUnsafe: c,
    fromWords: r,
    fromWordsUnsafe: o,
    toWords: i
  };
}
const Iy = /* @__PURE__ */ Ab("bech32"), Py = /* @__PURE__ */ Ab("bech32m");
/*! scure-bip32 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const lc = dr.ProjectivePoint, Fl = _b(Xf);
function Cy(e) {
  Nt(e);
  const t = e.length === 0 ? "0" : Hi(e);
  return BigInt("0x" + t);
}
function uA(e) {
  if (typeof e != "bigint")
    throw new Error("bigint expected");
  return ts(e.toString(16).padStart(64, "0"));
}
const fA = Mm("Bitcoin seed"), jl = { private: 76066276, public: 76067358 }, Vl = 2147483648, pA = (e) => sA(Xf(e)), hA = (e) => To(e).getUint32(0, !1), uc = (e) => {
  if (!Number.isSafeInteger(e) || e < 0 || e > 2 ** 32 - 1)
    throw new Error("invalid number, should be from 0 to 2**32-1, got " + e);
  const t = new Uint8Array(4);
  return To(t).setUint32(0, e, !1), t;
};
class Xr {
  get fingerprint() {
    if (!this.pubHash)
      throw new Error("No publicKey set!");
    return hA(this.pubHash);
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
    return Fl.encode(this.serialize(this.versions.private, Wt(new Uint8Array([0]), t)));
  }
  get publicExtendedKey() {
    if (!this.pubKey)
      throw new Error("No public key");
    return Fl.encode(this.serialize(this.versions.public, this.pubKey));
  }
  static fromMasterSeed(t, n = jl) {
    if (Nt(t), 8 * t.length < 128 || 8 * t.length > 512)
      throw new Error("HDKey: seed length must be between 128 and 512 bits; 256 bits is advised, got " + t.length);
    const r = cd(gy, fA, t);
    return new Xr({
      versions: n,
      chainCode: r.slice(32),
      privateKey: r.slice(0, 32)
    });
  }
  static fromExtendedKey(t, n = jl) {
    const r = Fl.decode(t), i = To(r), o = i.getUint32(0, !1), a = {
      versions: n,
      depth: r[4],
      parentFingerprint: i.getUint32(5, !1),
      index: i.getUint32(9, !1),
      chainCode: r.slice(13, 45)
    }, s = r.slice(45), c = s[0] === 0;
    if (o !== n[c ? "private" : "public"])
      throw new Error("Version mismatch");
    return c ? new Xr({ ...a, privateKey: s.slice(1) }) : new Xr({ ...a, publicKey: s });
  }
  static fromJSON(t) {
    return Xr.fromExtendedKey(t.xpriv);
  }
  constructor(t) {
    if (this.depth = 0, this.index = 0, this.chainCode = null, this.parentFingerprint = 0, !t || typeof t != "object")
      throw new Error("HDKey.constructor must not be called directly");
    if (this.versions = t.versions || jl, this.depth = t.depth || 0, this.chainCode = t.chainCode || null, this.index = t.index || 0, this.parentFingerprint = t.parentFingerprint || 0, !this.depth && (this.parentFingerprint || this.index))
      throw new Error("HDKey: zero depth with non-zero index/parent fingerprint");
    if (t.publicKey && t.privateKey)
      throw new Error("HDKey: publicKey and privateKey at same time.");
    if (t.privateKey) {
      if (!dr.utils.isValidPrivateKey(t.privateKey))
        throw new Error("Invalid private key");
      this.privKey = typeof t.privateKey == "bigint" ? t.privateKey : Cy(t.privateKey), this.privKeyBytes = uA(this.privKey), this.pubKey = dr.getPublicKey(t.privateKey, !0);
    } else if (t.publicKey)
      this.pubKey = lc.fromHex(t.publicKey).toRawBytes(!0);
    else
      throw new Error("HDKey: no public or private key provided");
    this.pubHash = pA(this.pubKey);
  }
  derive(t) {
    if (!/^[mM]'?/.test(t))
      throw new Error('Path must start with "m" or "M"');
    if (/^[mM]'?$/.test(t))
      return this;
    const n = t.replace(/^[mM]'?\//, "").split("/");
    let r = this;
    for (const i of n) {
      const o = /^(\d+)('?)$/.exec(i), a = o && o[1];
      if (!o || o.length !== 3 || typeof a != "string")
        throw new Error("invalid child index: " + i);
      let s = +a;
      if (!Number.isSafeInteger(s) || s >= Vl)
        throw new Error("Invalid index");
      o[2] === "'" && (s += Vl), r = r.deriveChild(s);
    }
    return r;
  }
  deriveChild(t) {
    if (!this.pubKey || !this.chainCode)
      throw new Error("No publicKey or chainCode set");
    let n = uc(t);
    if (t >= Vl) {
      const s = this.privateKey;
      if (!s)
        throw new Error("Could not derive hardened child key");
      n = Wt(new Uint8Array([0]), s, n);
    } else
      n = Wt(this.pubKey, n);
    const r = cd(gy, this.chainCode, n), i = Cy(r.slice(0, 32)), o = r.slice(32);
    if (!dr.utils.isValidPrivateKey(i))
      throw new Error("Tweak bigger than curve order");
    const a = {
      versions: this.versions,
      chainCode: o,
      depth: this.depth + 1,
      parentFingerprint: this.fingerprint,
      index: t
    };
    try {
      if (this.privateKey) {
        const s = Vt(this.privKey + i, dr.CURVE.n);
        if (!dr.utils.isValidPrivateKey(s))
          throw new Error("The tweak was out of range or the resulted private key is invalid");
        a.privateKey = s;
      } else {
        const s = lc.fromHex(this.pubKey).add(lc.fromPrivateKey(i));
        if (s.equals(lc.ZERO))
          throw new Error("The tweak was equal to negative P, which made the result key invalid");
        a.publicKey = s.toRawBytes(!0);
      }
      return new Xr(a);
    } catch {
      return this.deriveChild(t + 1);
    }
  }
  sign(t) {
    if (!this.privateKey)
      throw new Error("No privateKey set!");
    return Nt(t, 32), dr.sign(t, this.privKey).toCompactRawBytes();
  }
  verify(t, n) {
    if (Nt(t, 32), Nt(n, 64), !this.publicKey)
      throw new Error("No publicKey set!");
    let r;
    try {
      r = dr.Signature.fromCompact(n);
    } catch {
      return !1;
    }
    return dr.verify(r, t, this.publicKey);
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
    return Nt(n, 33), Wt(uc(t), new Uint8Array([this.depth]), uc(this.parentFingerprint), uc(this.index), this.chainCode, n);
  }
}
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function yA(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Ma(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function ua(e, ...t) {
  if (!yA(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Eb(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  Ma(e.outputLen), Ma(e.blockLen);
}
function hd(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function wA(e, t) {
  ua(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function qi(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Lc(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function On(e, t) {
  return e << 32 - t | e >>> t;
}
function Ib(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function np(e) {
  return typeof e == "string" && (e = Ib(e)), ua(e), e;
}
function Ty(e) {
  return typeof e == "string" && (e = Ib(e)), ua(e), e;
}
function gA(e, t) {
  if (t !== void 0 && {}.toString.call(t) !== "[object Object]")
    throw new Error("options should be object or undefined");
  return Object.assign(e, t);
}
let Pb = class {
};
function Cb(e) {
  const t = (r) => e().update(np(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
class Tb extends Pb {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, Eb(t);
    const r = np(n);
    if (this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const i = this.blockLen, o = new Uint8Array(i);
    o.set(r.length > i ? t.create().update(r).digest() : r);
    for (let a = 0; a < o.length; a++)
      o[a] ^= 54;
    this.iHash.update(o), this.oHash = t.create();
    for (let a = 0; a < o.length; a++)
      o[a] ^= 106;
    this.oHash.update(o), qi(o);
  }
  update(t) {
    return hd(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    hd(this), ua(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
  }
  digest() {
    const t = new Uint8Array(this.oHash.outputLen);
    return this.digestInto(t), t;
  }
  _cloneInto(t) {
    t || (t = Object.create(Object.getPrototypeOf(this), {}));
    const { oHash: n, iHash: r, finished: i, destroyed: o, blockLen: a, outputLen: s } = this;
    return t = t, t.finished = i, t.destroyed = o, t.blockLen = a, t.outputLen = s, t.oHash = n._cloneInto(t.oHash), t.iHash = r._cloneInto(t.iHash), t;
  }
  clone() {
    return this._cloneInto();
  }
  destroy() {
    this.destroyed = !0, this.oHash.destroy(), this.iHash.destroy();
  }
}
const Ob = (e, t, n) => new Tb(e, t).update(n).digest();
Ob.create = (e, t) => new Tb(e, t);
function mA(e, t, n, r) {
  Eb(e);
  const i = gA({ dkLen: 32, asyncTick: 10 }, r), { c: o, dkLen: a, asyncTick: s } = i;
  if (Ma(o), Ma(a), Ma(s), o < 1)
    throw new Error("iterations (c) should be >= 1");
  const c = Ty(t), d = Ty(n), l = new Uint8Array(a), u = Ob.create(e, c), f = u._cloneInto().update(d);
  return { c: o, dkLen: a, asyncTick: s, DK: l, PRF: u, PRFSalt: f };
}
function bA(e, t, n, r, i) {
  return e.destroy(), t.destroy(), r && r.destroy(), qi(i), n;
}
function vA(e, t, n, r) {
  const { c: i, dkLen: o, DK: a, PRF: s, PRFSalt: c } = mA(e, t, n, r);
  let d;
  const l = new Uint8Array(4), u = Lc(l), f = new Uint8Array(s.outputLen);
  for (let p = 1, h = 0; h < o; p++, h += s.outputLen) {
    const g = a.subarray(h, h + s.outputLen);
    u.setInt32(0, p, !1), (d = c._cloneInto(d)).update(l).digestInto(f), g.set(f.subarray(0, g.length));
    for (let w = 1; w < i; w++) {
      s._cloneInto(d).update(f).digestInto(f);
      for (let m = 0; m < g.length; m++)
        g[m] ^= f[m];
    }
  }
  return bA(s, c, a, d, f);
}
function kA(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), a = Number(n >> i & o), s = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, a, r), e.setUint32(t + d, s, r);
}
function xA(e, t, n) {
  return e & t ^ ~e & n;
}
function SA(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Rb = class extends Pb {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Lc(this.buffer);
  }
  update(t) {
    hd(this), t = np(t), ua(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = Lc(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    hd(this), wA(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, qi(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    kA(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const s = Lc(t), c = this.outputLen;
    if (c % 4)
      throw new Error("_sha2: outputLen should be aligned to 32bit");
    const d = c / 4, l = this.get();
    if (d > l.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let u = 0; u < d; u++)
      s.setUint32(4 * u, l[u], o);
  }
  digest() {
    const { buffer: t, outputLen: n } = this;
    this.digestInto(t);
    const r = t.slice(0, n);
    return this.destroy(), r;
  }
  _cloneInto(t) {
    t || (t = new this.constructor()), t.set(...this.get());
    const { blockLen: n, buffer: r, length: i, finished: o, destroyed: a, pos: s } = this;
    return t.destroyed = a, t.finished = o, t.length = i, t.pos = s, i % n && t.buffer.set(r), t;
  }
  clone() {
    return this._cloneInto();
  }
};
const Mr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), wt = /* @__PURE__ */ Uint32Array.from([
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
]), fc = /* @__PURE__ */ BigInt(2 ** 32 - 1), Oy = /* @__PURE__ */ BigInt(32);
function _A(e, t = !1) {
  return t ? { h: Number(e & fc), l: Number(e >> Oy & fc) } : { h: Number(e >> Oy & fc) | 0, l: Number(e & fc) | 0 };
}
function AA(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: a, l: s } = _A(e[o], t);
    [r[o], i[o]] = [a, s];
  }
  return [r, i];
}
const Ry = (e, t, n) => e >>> n, By = (e, t, n) => e << 32 - n | t >>> n, yo = (e, t, n) => e >>> n | t << 32 - n, wo = (e, t, n) => e << 32 - n | t >>> n, pc = (e, t, n) => e << 64 - n | t >>> n - 32, hc = (e, t, n) => e >>> n - 32 | t << 64 - n;
function sr(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const EA = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), IA = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, PA = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), CA = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, TA = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), OA = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, RA = /* @__PURE__ */ Uint32Array.from([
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
]), Dr = /* @__PURE__ */ new Uint32Array(64);
let BA = class extends Rb {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = Mr[0] | 0, this.B = Mr[1] | 0, this.C = Mr[2] | 0, this.D = Mr[3] | 0, this.E = Mr[4] | 0, this.F = Mr[5] | 0, this.G = Mr[6] | 0, this.H = Mr[7] | 0;
  }
  get() {
    const { A: t, B: n, C: r, D: i, E: o, F: a, G: s, H: c } = this;
    return [t, n, r, i, o, a, s, c];
  }
  // prettier-ignore
  set(t, n, r, i, o, a, s, c) {
    this.A = t | 0, this.B = n | 0, this.C = r | 0, this.D = i | 0, this.E = o | 0, this.F = a | 0, this.G = s | 0, this.H = c | 0;
  }
  process(t, n) {
    for (let u = 0; u < 16; u++, n += 4)
      Dr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Dr[u - 15], p = Dr[u - 2], h = On(f, 7) ^ On(f, 18) ^ f >>> 3, g = On(p, 17) ^ On(p, 19) ^ p >>> 10;
      Dr[u] = g + Dr[u - 7] + h + Dr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = On(s, 6) ^ On(s, 11) ^ On(s, 25), p = l + f + xA(s, c, d) + RA[u] + Dr[u] | 0, g = (On(r, 2) ^ On(r, 13) ^ On(r, 22)) + SA(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    qi(Dr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), qi(this.buffer);
  }
};
const Bb = AA([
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
].map((e) => BigInt(e))), KA = Bb[0], $A = Bb[1], Fr = /* @__PURE__ */ new Uint32Array(80), jr = /* @__PURE__ */ new Uint32Array(80);
class UA extends Rb {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = wt[0] | 0, this.Al = wt[1] | 0, this.Bh = wt[2] | 0, this.Bl = wt[3] | 0, this.Ch = wt[4] | 0, this.Cl = wt[5] | 0, this.Dh = wt[6] | 0, this.Dl = wt[7] | 0, this.Eh = wt[8] | 0, this.El = wt[9] | 0, this.Fh = wt[10] | 0, this.Fl = wt[11] | 0, this.Gh = wt[12] | 0, this.Gl = wt[13] | 0, this.Hh = wt[14] | 0, this.Hl = wt[15] | 0;
  }
  // prettier-ignore
  get() {
    const { Ah: t, Al: n, Bh: r, Bl: i, Ch: o, Cl: a, Dh: s, Dl: c, Eh: d, El: l, Fh: u, Fl: f, Gh: p, Gl: h, Hh: g, Hl: w } = this;
    return [t, n, r, i, o, a, s, c, d, l, u, f, p, h, g, w];
  }
  // prettier-ignore
  set(t, n, r, i, o, a, s, c, d, l, u, f, p, h, g, w) {
    this.Ah = t | 0, this.Al = n | 0, this.Bh = r | 0, this.Bl = i | 0, this.Ch = o | 0, this.Cl = a | 0, this.Dh = s | 0, this.Dl = c | 0, this.Eh = d | 0, this.El = l | 0, this.Fh = u | 0, this.Fl = f | 0, this.Gh = p | 0, this.Gl = h | 0, this.Hh = g | 0, this.Hl = w | 0;
  }
  process(t, n) {
    for (let x = 0; x < 16; x++, n += 4)
      Fr[x] = t.getUint32(n), jr[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const b = Fr[x - 15] | 0, k = jr[x - 15] | 0, B = yo(b, k, 1) ^ yo(b, k, 8) ^ Ry(b, k, 7), U = wo(b, k, 1) ^ wo(b, k, 8) ^ By(b, k, 7), L = Fr[x - 2] | 0, R = jr[x - 2] | 0, M = yo(L, R, 19) ^ pc(L, R, 61) ^ Ry(L, R, 6), V = wo(L, R, 19) ^ hc(L, R, 61) ^ By(L, R, 6), I = PA(U, V, jr[x - 7], jr[x - 16]), E = CA(I, B, M, Fr[x - 7], Fr[x - 16]);
      Fr[x] = E | 0, jr[x] = I | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: a, Ch: s, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: g, Gl: w, Hh: m, Hl: v } = this;
    for (let x = 0; x < 80; x++) {
      const b = yo(u, f, 14) ^ yo(u, f, 18) ^ pc(u, f, 41), k = wo(u, f, 14) ^ wo(u, f, 18) ^ hc(u, f, 41), B = u & p ^ ~u & g, U = f & h ^ ~f & w, L = TA(v, k, U, $A[x], jr[x]), R = OA(L, m, b, B, KA[x], Fr[x]), M = L | 0, V = yo(r, i, 28) ^ pc(r, i, 34) ^ pc(r, i, 39), I = wo(r, i, 28) ^ hc(r, i, 34) ^ hc(r, i, 39), E = r & o ^ r & s ^ o & s, _ = i & a ^ i & c ^ a & c;
      m = g | 0, v = w | 0, g = p | 0, w = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = sr(d | 0, l | 0, R | 0, M | 0), d = s | 0, l = c | 0, s = o | 0, c = a | 0, o = r | 0, a = i | 0;
      const A = EA(M, I, _);
      r = IA(A, R, V, E), i = A | 0;
    }
    ({ h: r, l: i } = sr(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: a } = sr(this.Bh | 0, this.Bl | 0, o | 0, a | 0), { h: s, l: c } = sr(this.Ch | 0, this.Cl | 0, s | 0, c | 0), { h: d, l } = sr(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = sr(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = sr(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: g, l: w } = sr(this.Gh | 0, this.Gl | 0, g | 0, w | 0), { h: m, l: v } = sr(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, a, s, c, d, l, u, f, p, h, g, w, m, v);
  }
  roundClean() {
    qi(Fr, jr);
  }
  destroy() {
    qi(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
const HA = /* @__PURE__ */ Cb(() => new BA()), LA = /* @__PURE__ */ Cb(() => new UA());
/*! scure-bip39 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const zA = (e) => e[0] === "あいこくしん";
function Kb(e) {
  if (typeof e != "string")
    throw new TypeError("invalid mnemonic type: " + typeof e);
  return e.normalize("NFKD");
}
function $b(e) {
  const t = Kb(e), n = t.split(" ");
  if (![12, 15, 18, 21, 24].includes(n.length))
    throw new Error("Invalid mnemonic");
  return { nfkd: t, words: n };
}
function Ub(e) {
  ua(e, 16, 20, 24, 28, 32);
}
const NA = (e) => {
  const t = 8 - e.length / 4;
  return new Uint8Array([HA(e)[0] >> t << t]);
};
function Hb(e) {
  if (!Array.isArray(e) || e.length !== 2048 || typeof e[0] != "string")
    throw new Error("Wordlist: expected array of 2048 strings");
  return e.forEach((t) => {
    if (typeof t != "string")
      throw new Error("wordlist: non-string element: " + t);
  }), dc.chain(dc.checksum(1, NA), dc.radix2(11, !0), dc.alphabet(e));
}
function Lb(e, t) {
  const { words: n } = $b(e), r = Hb(t).decode(n);
  return Ub(r), r;
}
function MA(e, t) {
  return Ub(e), Hb(t).encode(e).join(zA(t) ? "　" : " ");
}
function DA(e, t) {
  try {
    Lb(e, t);
  } catch {
    return !1;
  }
  return !0;
}
const FA = (e) => Kb("mnemonic" + e);
function jA(e, t = "") {
  return vA(LA, $b(e).nfkd, FA(t), { c: 2048, dkLen: 64 });
}
const fa = `abandon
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
`), Wo = "bitcoin-address-types-v1", _r = 20, zb = new TextEncoder().encode(`avibe:protected-hd-wallet:v1
`), Oi = new TextEncoder().encode(`avibe:protected-hd-seed-only:v1
`), Nb = [16, 20, 24, 28, 32], VA = ["account", "evm", "bitcoin", "bitcoin_p2pkh", "bitcoin_p2wpkh", "solana"];
function mn(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new Error("invalid protected HD object");
  return e;
}
function Mn(e, t) {
  if (Object.keys(e).length !== t.length || t.some((n) => !Object.hasOwn(e, n))) throw new Error("invalid protected HD fields");
}
function rp(e) {
  if (typeof e != "number" || !Number.isInteger(e) || e < 0 || e >= _r) throw new Error("invalid protected HD account");
  return e;
}
function Mb(e) {
  const t = mn(e), n = rp(t.account);
  if (t.chain === "bitcoin") {
    if (Mn(t, ["chain", "account", "address_type"]), t.address_type !== "p2pkh" && t.address_type !== "p2wpkh" && t.address_type !== "p2tr") throw new Error("invalid protected HD Bitcoin address type");
    return { chain: "bitcoin", account: n, address_type: t.address_type };
  }
  if (Mn(t, ["chain", "account"]), t.chain !== "evm" && t.chain !== "solana") throw new Error("invalid protected HD chain");
  return { chain: t.chain, account: n };
}
function rs(e, t, n = "p2tr") {
  if (rp(t), e === "evm") return `m/44'/60'/0'/0/${t}`;
  if (e === "bitcoin") {
    const r = n === "p2pkh" ? 44 : n === "p2wpkh" ? 84 : n === "p2tr" ? 86 : void 0;
    if (r === void 0) throw new Error("invalid protected HD Bitcoin address type");
    return `m/${r}'/0'/0'/0/${t}`;
  }
  if (e === "solana") return `m/44'/501'/${t}'/0'`;
  throw new Error("invalid protected HD chain");
}
function hr(e, t = !1) {
  if (typeof e != "string" || !(t ? /^[0-9a-f]{64}$/ : /^(02|03)[0-9a-f]{64}$/).test(e)) throw new Error("invalid protected HD public key");
  const n = qe(e);
  if (t ? !It.utils.isValidPublicKey(n, !1) : !_e.utils.isValidPublicKey(n)) throw new Error("invalid protected HD public key");
  return e;
}
function eo(e) {
  const t = mn(e);
  if (Mn(t, ["kind", "profile", "accounts"]), t.kind !== "hd-seed" || t.profile !== Wo || !Array.isArray(t.accounts) || t.accounts.length !== _r) throw new Error("invalid protected HD profile/table");
  return { kind: "hd-seed", profile: Wo, accounts: t.accounts.map((n, r) => {
    const i = mn(n);
    if (Mn(i, VA), rp(i.account) !== r) throw new Error("protected HD accounts must be ordered 0..19");
    return { account: r, evm: hr(i.evm), bitcoin: hr(i.bitcoin), solana: hr(i.solana, !0), bitcoin_p2pkh: hr(i.bitcoin_p2pkh), bitcoin_p2wpkh: hr(i.bitcoin_p2wpkh) };
  }) };
}
function WA(e) {
  if (!Nb.includes(e.entropy.length) || e.seed.length !== 64 || typeof e.passphraseRequired != "boolean") throw new Error("invalid protected HD payload");
  const t = new Uint8Array(95 + e.entropy.length);
  return t.set(zb), t[29] = e.entropy.length, t.set(e.entropy, 30), t.set(e.seed, 30 + e.entropy.length), t[t.length - 1] = Number(e.passphraseRequired), t;
}
function Db(e) {
  const t = e[29];
  if (!Nb.includes(t) || e.length !== 95 + t || zb.some((n, r) => n !== e[r]) || ![0, 1].includes(e[e.length - 1])) throw new Error("invalid protected HD payload");
  return { entropy: e.slice(30, 30 + t), seed: e.slice(30 + t, 94 + t), passphraseRequired: e[e.length - 1] === 1 };
}
function qA(e) {
  if (e.length !== 64) throw new Error("invalid protected HD seed-only payload");
  const t = new Uint8Array(Oi.length + 64);
  return t.set(Oi), t.set(e, Oi.length), t;
}
function Fb(e) {
  if (e.length === Oi.length + 64 && Oi.every((n, r) => n === e[r]))
    return e.slice(Oi.length, Oi.length + 64);
  const t = Db(e);
  return t.entropy.fill(0), t.seed;
}
function zu(e) {
  e?.entropy.fill(0), e?.seed.fill(0);
}
function jb(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean).join(" ");
}
function GA(e) {
  return MA(e, fa);
}
function Vb(e, t) {
  const n = jb(e), r = Lb(n, fa);
  try {
    return { entropy: r, seed: jA(n, t), passphraseRequired: t.normalize("NFKD").length > 0 };
  } catch (i) {
    throw r.fill(0), i;
  }
}
function Wb(e, t) {
  let n = Tu(Pu, new TextEncoder().encode("ed25519 seed"), e);
  try {
    for (const r of [44, 501, t, 0]) {
      const i = new Uint8Array(37);
      i.set(n.subarray(0, 32), 1), new DataView(i.buffer).setUint32(33, 2147483648 + r, !1);
      let o;
      try {
        o = Tu(Pu, n.subarray(32), i);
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
function ZA(e, t, n) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const r = Xr.fromMasterSeed(e);
  let i, o;
  try {
    if (i = r.derive(t), !i.privateKey) throw new Error("protected HD derivation failed");
    return o = new Uint8Array(i.privateKey), n(o);
  } finally {
    o?.fill(0), i?.wipePrivateData(), r.wipePrivateData();
  }
}
function Ky(e, t, n) {
  const r = Mb(t);
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  if (r.chain !== "solana") return ZA(e, rs(r.chain, r.account, r.chain === "bitcoin" ? r.address_type : void 0), n);
  const i = Wb(e, r.account);
  try {
    return n(i);
  } finally {
    i.fill(0);
  }
}
function is(e) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const t = Xr.fromMasterSeed(e);
  try {
    return Array.from({ length: _r }, (n, r) => {
      const i = (a) => {
        const s = t.derive(a);
        try {
          if (!s.publicKey) throw new Error("protected HD derivation failed");
          return X(s.publicKey);
        } finally {
          s.wipePrivateData();
        }
      }, o = Wb(e, r);
      try {
        return { account: r, evm: i(rs("evm", r)), bitcoin: i(rs("bitcoin", r)), solana: X(It.getPublicKey(o)), bitcoin_p2pkh: i(`m/44'/0'/0'/0/${r}`), bitcoin_p2wpkh: i(`m/84'/0'/0'/0/${r}`) };
      } finally {
        o.fill(0);
      }
    });
  } finally {
    t.wipePrivateData();
  }
}
function il(e) {
  const t = qe(hr(e.evm)), n = X(od(_e.Point.fromBytes(t).toBytes(!1).slice(1)).slice(-20)), r = X(od(new TextEncoder().encode(n))), i = (d) => Df(ce(qe(hr(d)))), o = qe(hr(e.bitcoin)).slice(1), a = BigInt(`0x${X(qr.utils.taggedHash("TapTweak", o))}`);
  if (a >= _e.Point.Fn.ORDER) throw new Error("invalid protected HD Taproot tweak");
  const s = _e.Point.fromBytes(new Uint8Array([2, ...o])), c = a === 0n ? s : s.add(_e.Point.BASE.multiply(a));
  if (c.equals(_e.Point.ZERO)) throw new Error("invalid protected HD Taproot output");
  return {
    eth: "0x" + [...n].map((d, l) => parseInt(r[l], 16) >= 8 ? d.toUpperCase() : d).join(""),
    btc_legacy: lA(ce).encode(new Uint8Array([0, ...i(e.bitcoin_p2pkh)])),
    btc_segwit: Iy.encode("bc", [0, ...Iy.toWords(i(e.bitcoin_p2wpkh))]),
    btc_taproot: Py.encode("bc", [1, ...Py.toWords(c.toBytes(!0).slice(1))]),
    solana: Sb.encode(qe(hr(e.solana, !0)))
  };
}
function ip(e) {
  const t = JSON.stringify([e.ciphertext, e.nonce, e.wrap_meta]).replace(/[\u007f-\uffff]/g, (n) => "\\u" + n.charCodeAt(0).toString(16).padStart(4, "0"));
  return X(ce(new TextEncoder().encode(t)));
}
function yd(e) {
  if (typeof e != "string" || e.length === 0 || e.length > 65536 || new TextEncoder().encode(e).length > 65536) throw new Error("invalid protected HD wrap_meta size/type");
  let t;
  try {
    t = JSON.parse(e);
  } catch {
    throw new Error("invalid protected HD wrap_meta JSON");
  }
  const n = (i) => {
    for (let o = 0; o < i.length; o++) {
      const a = i.charCodeAt(o);
      if (a >= 55296 && a <= 56319) {
        const s = i.charCodeAt(++o);
        if (!(s >= 56320 && s <= 57343)) throw new Error("invalid protected HD Unicode");
      } else if (a >= 56320 && a <= 57343) throw new Error("invalid protected HD Unicode");
    }
  }, r = (i, o) => {
    if (typeof i == "string") n(i);
    else {
      if (typeof i == "number" && !Number.isFinite(i)) throw new Error("invalid protected HD JSON number");
      if (i && typeof i == "object") {
        if (o > 64) throw new Error("protected HD JSON is too deep");
        for (const [a, s] of Object.entries(i))
          n(a), r(s, o + 1);
      }
    }
  };
  return r(t, 1), mn(t);
}
function Ri(e, t) {
  if (typeof e != "string" || e.length > Math.ceil(Math.max(...t) / 3) * 4 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) throw new Error("invalid protected HD base64");
  const n = Uint8Array.from(atob(e), (r) => r.charCodeAt(0));
  if (!t.includes(n.length) || btoa(String.fromCharCode(...n)) !== e) throw new Error("invalid protected HD field length/encoding");
  return n;
}
function YA(e, t) {
  if (t.v !== 1 || t.scheme !== "machine-aesgcm-v1") throw new Error("invalid protected HD envelope version/scheme");
  Ri(e.nonce, [12]), Ri(e.ciphertext, [112, 127, 131, 135, 139, 143]), Ri(t.dek_nonce, [12]), Ri(t.wrapped_dek, [48]);
}
const $y = { '"': 34, "\\": 92, "/": 47, b: 8, f: 12, n: 10, r: 13, t: 9 };
function XA(e) {
  if (typeof e != "string") return !1;
  let t = 0;
  const n = () => {
    for (; t < e.length && /[\x20\t\r\n]/.test(e[t]); ) t += 1;
  }, r = (s) => {
    if (e[t++] !== '"') return !1;
    let c = 0, d = s !== void 0;
    for (; t < e.length; ) {
      let l = e.charCodeAt(t++);
      if (l === 34) return d && c === s.length;
      if (l === 92) {
        if (t >= e.length) return !1;
        const u = e[t++];
        if (u === "u") {
          const f = e.slice(t, t + 4);
          if (f.length !== 4 || !/^[0-9a-fA-F]{4}$/.test(f)) return !1;
          l = Number.parseInt(f, 16), t += 4;
        } else {
          if (!Object.hasOwn($y, u)) return !1;
          l = $y[u];
        }
      }
      (s === void 0 || c >= s.length || l !== s.charCodeAt(c)) && (d = !1), c += 1;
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
    let s = 0;
    for (; t < e.length; ) {
      const c = e[t];
      if (c === '"') {
        r();
        continue;
      }
      if (t += 1, (c === "{" || c === "[") && (s += 1), (c === "}" || c === "]") && (s -= 1, s === 0))
        return;
    }
  }, o = () => {
    if (n(), e[t] !== "{")
      return i(), !1;
    t += 1;
    let s = !1;
    for (; ; ) {
      if (n(), e[t] === "}")
        return t += 1, s;
      if (e[t] !== '"') return !1;
      const c = r("kind");
      if (n(), e[t++] !== ":") return !1;
      if (n(), c && e[t] === '"' ? s = r("hd-seed") : (i(), c && (s = !1)), n(), e[t] === "}")
        return t += 1, s;
      if (e[t++] !== ",") return !1;
    }
  };
  if (n(), e[t++] !== "{") return !1;
  let a = !1;
  for (; ; ) {
    if (n(), e[t] === "}") return a;
    if (e[t] !== '"') return !1;
    const s = r("record_meta");
    if (n(), e[t++] !== ":") return !1;
    if (s ? a = o() : i(), n(), e[t] === "}") return a;
    if (e[t++] !== ",") return !1;
  }
}
const qo = "hpke-x25519-hkdfsha256-aes256gcm-v1", qb = "avault:blind-box:v1", JA = "avault:blind-box:aad:v1", os = "machine-aesgcm-v1", ol = 1, QA = 2, eE = "avault:passkey-probe-salt:v1\0", tE = "avault:passkey-probe-fp:v1\0", al = "ecdsa-secp256k1-recoverable", as = "ed25519", wd = "ecdsa-secp256k1-der", op = "schnorr-secp256k1-bip340", ss = "schnorr-secp256k1-bip341-keypath", Ae = 32, Dn = 12, Zn = 32, nE = "avault:protected-vmk:kek-passkey:v1", rE = "avibe:vault:root-unlock-proof-key:v1", iE = `avibe:vault:root-unlock-proof:v1
`, oE = /^[A-Za-z_][A-Za-z0-9_]*$/, aE = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/, sE = "avault:protected-root-meta:v1", cE = new TextEncoder(), dE = new TextDecoder();
function ap(e) {
  switch (e) {
    case as:
    case al:
    case wd:
    case op:
    case ss:
      return e;
    default:
      throw new Error("unsupported signing scheme");
  }
}
function Ar(e) {
  if (e === void 0 || e === "secp256k1") return "secp256k1";
  if (e === "ed25519") return e;
  throw new Error("unsupported signing curve");
}
function sp(e) {
  if (ap(e), e === as) throw new Error("Ed25519 requires exact-message signing, not a digest");
}
function we(e, t = "bytes") {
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
function it(e) {
  const t = we(e), n = new ArrayBuffer(t.byteLength);
  return new Uint8Array(n).set(t), t.fill(0), n;
}
function Ne(e) {
  return cE.encode(e);
}
function cs(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(cs).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${cs(t[n])}`).join(",")}}`;
}
function bn(e) {
  const t = new Uint8Array(e);
  return crypto.getRandomValues(t), t;
}
function Q(e) {
  const t = we(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return t.fill(0), btoa(n);
}
function W(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = t.padEnd(Math.ceil(t.length / 4) * 4, "=");
  return Uint8Array.from(atob(n), (r) => r.charCodeAt(0));
}
function Gt(e) {
  return qe(e.startsWith("0x") ? e.slice(2) : e);
}
function Uy(e) {
  return /^(0x)?[0-9a-fA-F]+$/.test(e) && (e.startsWith("0x"), e.length % 2 === 0) ? Gt(e) : W(e);
}
function lE(e) {
  return X(we(e));
}
function pa(e, t = "bytes") {
  return we(e, t);
}
function ye(e, t, n) {
  if (e.length !== t)
    throw new Error(`${n} must be ${t} bytes`);
}
function yn(e) {
  e && new Uint8Array(e).fill(0);
}
async function ds(e, t, n, r) {
  let i, o, a, s;
  try {
    i = it(e), o = it(t), a = it(n), s = r ? it(r) : void 0;
    const c = await crypto.subtle.importKey("raw", i, "AES-GCM", !1, ["encrypt"]), d = await crypto.subtle.encrypt(
      {
        name: "AES-GCM",
        iv: o,
        ...s ? { additionalData: s } : {}
      },
      c,
      a
    );
    return new Uint8Array(d);
  } finally {
    yn(i), yn(o), yn(a), yn(s);
  }
}
async function Os(e, t, n, r) {
  let i, o, a, s;
  try {
    i = it(e), o = it(t), a = it(n), s = r ? it(r) : void 0;
    const c = await crypto.subtle.importKey("raw", i, "AES-GCM", !1, ["decrypt"]), d = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: o,
        ...s ? { additionalData: s } : {}
      },
      c,
      a
    );
    return new Uint8Array(d);
  } finally {
    yn(i), yn(o), yn(a), yn(s);
  }
}
async function uE(e, t, n, r) {
  let i, o, a;
  try {
    i = it(e), o = it(t), a = it(n);
    const s = await crypto.subtle.importKey("raw", i, "HKDF", !1, ["deriveBits"]), c = await crypto.subtle.deriveBits(
      {
        name: "HKDF",
        hash: "SHA-256",
        salt: o,
        info: a
      },
      s,
      r * 8
    );
    return new Uint8Array(c);
  } finally {
    yn(i), yn(o), yn(a);
  }
}
async function Gb(e, t) {
  const n = we(e, "passkey PRF output");
  try {
    const r = we(t, "passkey PRF salt");
    try {
      if (n.length === 0)
        throw new Error("passkey PRF output is empty");
      return ye(r, Zn, "passkey PRF salt"), await uE(n, r, Ne(nE), Ae);
    } finally {
      r.fill(0);
    }
  } finally {
    n.fill(0);
  }
}
function ls() {
  return bn(Ae);
}
function Nu() {
  return bn(Zn);
}
function sl(e) {
  const t = we(e, "passkey PRF salt");
  try {
    return ye(t, Zn, "passkey PRF salt"), { prf: { eval: { first: it(t) } } };
  } finally {
    t.fill(0);
  }
}
function Ue(e) {
  const t = typeof e == "string" ? JSON.parse(e) : e;
  if (t?.v !== ol || !Array.isArray(t.copies))
    throw new Error("invalid protected wrap_meta");
  return t;
}
async function Da(e, t, n) {
  let r, i, o;
  try {
    r = we(e, "VMK"), ye(r, Ae, "VMK");
    const a = (n?.forbiddenNonces ?? []).map((d) => we(d, "forbidden nonce"));
    let s = bn(Dn);
    if (a.some((d) => re(d, s)) && (s = bn(Dn)), a.some((d) => re(d, s)))
      throw new Error("fresh passkey copy nonce collided with forbidden nonce");
    o = we(t.prfSalt, "passkey PRF salt"), ye(o, Zn, "passkey PRF salt"), i = await Gb(t.prfOutput, o);
    const c = await ds(i, s, r);
    return {
      kind: "passkey",
      kdf: "webauthn-prf-hkdf-sha256",
      prf_salt: Q(o),
      nonce: Q(s),
      wrapped: Q(c),
      ...t.credentialId ? { credential_id: t.credentialId } : {}
    };
  } finally {
    i?.fill(0), o?.fill(0), r?.fill(0);
  }
}
async function cp(e, t) {
  const n = we(e, "VMK");
  try {
    if (ye(n, Ae, "VMK"), t.length === 0)
      throw new Error("at least one protected unlock factor is required");
    if (t.length > QA)
      throw new Error("too many protected unlock factors");
    if (t.length > 1) {
      const o = we(t[0].prfSalt, "passkey PRF salt");
      ye(o, Zn, "passkey PRF salt");
      const a = [];
      for (const s of t) {
        const c = we(s.prfSalt, "passkey PRF salt");
        if (ye(c, Zn, "passkey PRF salt"), !re(c, o))
          throw new Error("mismatched passkey PRF salt across copies");
        if (s.credentialId !== void 0) {
          const d = W(s.credentialId);
          if (d.length === 0) throw new Error("invalid passkey credential_id");
          if (a.some((l) => re(l, d)))
            throw new Error("duplicate passkey credential_id across copies");
          a.push(d);
        }
      }
    }
    const r = [], i = [];
    for (const o of t) {
      const a = await Da(n, o, { forbiddenNonces: i });
      i.push(W(a.nonce)), r.push(a);
    }
    return JSON.stringify({ v: ol, copies: r });
  } finally {
    n.fill(0);
  }
}
class Zb extends Error {
  constructor() {
    super("passkey copy authentication failed"), this.name = "CopyDecryptAuthError";
  }
}
async function fE(e, t) {
  const n = W(e.prf_salt);
  if (t.prfSalt && Q(t.prfSalt) !== e.prf_salt)
    throw n.fill(0), new Error("passkey PRF salt does not match copy");
  const r = W(e.nonce), i = W(e.wrapped), o = await Gb(t.prfOutput, n);
  try {
    return await Os(o, r, i);
  } catch (a) {
    throw typeof a == "object" && a !== null && a.name === "OperationError" ? new Zb() : a;
  } finally {
    o.fill(0), n.fill(0);
  }
}
function cl(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  if (t.kind !== "passkey" || typeof t.prf_salt != "string" || typeof t.nonce != "string" || typeof t.wrapped != "string")
    return !1;
  try {
    return !(W(t.prf_salt).length !== Zn || W(t.nonce).length !== Dn || W(t.wrapped).length !== Ae + 16 || t.credential_id !== void 0 && t.credential_id !== null && t.credential_id !== "" && (typeof t.credential_id != "string" || W(t.credential_id).length === 0));
  } catch {
    return !1;
  }
}
function pE(e) {
  if (!cl(e)) return !1;
  const t = e;
  return !(t.credential_id !== void 0 && (typeof t.credential_id != "string" || t.credential_id.length === 0));
}
function hE(e, t) {
  if (e.length <= 1) return !1;
  const n = e[t];
  if (!cl(n)) return !0;
  const r = W(n.prf_salt), i = [W(n.nonce)], o = typeof n.credential_id == "string" && n.credential_id.length > 0, a = o ? [W(n.credential_id)] : [];
  for (let s = 0; s < e.length; s++) {
    if (s === t) continue;
    const c = e[s];
    if (!pE(c)) return !0;
    const d = W(c.prf_salt);
    if (!re(d, r)) return !0;
    const l = W(c.nonce);
    if (i.some((u) => re(u, l))) return !0;
    if (i.push(l), c.credential_id !== void 0) {
      const u = W(c.credential_id);
      if (a.some((f) => re(f, u))) return !0;
      a.push(u);
    } else
      return !0;
  }
  return !o;
}
function Hy(e, t) {
  if (!(typeof e.credential_id != "string" || e.credential_id.length === 0 || !t.credentialId && t.credentialIdBytes === void 0))
    try {
      const n = W(e.credential_id), r = t.credentialIdBytes !== void 0 ? we(t.credentialIdBytes, "credentialId") : W(t.credentialId);
      return n.length === 0 || r.length === 0 ? void 0 : re(r, n);
    } catch {
      return;
    }
}
async function dl(e, t) {
  const n = Ue(e), r = [], i = [], o = [];
  for (const [d, l] of n.copies.entries())
    typeof l != "object" || l === null || l.kind !== "passkey" || (Hy(l, t) === !0 ? r.push(d) : l.credential_id ? o.push(d) : i.push(d));
  let a = !1, s = null, c = !1;
  for (const d of [...r, ...i, ...o]) {
    const l = n.copies[d];
    try {
      const u = await fE(l, t);
      try {
        return ye(u, Ae, "VMK"), {
          vmk: u,
          copyIndex: d,
          ...typeof l.credential_id == "string" && l.credential_id.length > 0 ? { credentialId: l.credential_id } : {},
          otherCopyCorrupt: hE(n.copies, d)
        };
      } catch (f) {
        throw u.fill(0), f;
      }
    } catch (u) {
      if (u instanceof Zb && cl(l)) {
        a = !0;
        const f = Hy(l, t);
        f !== void 0 && (c = !0), f === !0 && s === null && (s = d);
      }
    }
  }
  if (a) {
    const d = {
      ...t.authFlags ? { auth_flags: t.authFlags } : {},
      factor_match: s !== null ? "matched" : c ? "unmatched" : "unknown",
      ...s !== null ? { copy_index: s } : {}
    }, l = d.factor_match === "unmatched" ? "passkey_wrong_credential" : (t.authFlags?.uv ?? t.uv) === !1 ? "passkey_uv_missing" : "passkey_prf_mismatch";
    throw new y(l, void 0, !1, d);
  }
  throw new Error("no protected VMK copy could be unwrapped");
}
async function Ln(e, t) {
  return (await dl(e, t)).vmk;
}
function Yb(e, t) {
  const n = we(e, "passkey probe salt");
  let r;
  try {
    ye(n, Zn, "passkey probe salt");
    const i = Ne(eE), o = new Uint8Array(i.length + n.length);
    let a;
    try {
      o.set(i, 0), o.set(n, i.length), a = ce(o);
    } finally {
      o.fill(0);
    }
    if (t !== void 0 && (r = we(t, "VMK PRF salt"), ye(r, Zn, "VMK PRF salt"), re(n, r) || re(a, r)))
      throw a.fill(0), new Error("passkey probe salt collides with VMK PRF salt");
    return a;
  } finally {
    n.fill(0), r?.fill(0);
  }
}
function yE(e, t, n) {
  const r = typeof e == "string" ? W(e) : we(e, "credentialId"), i = we(t, "evalProbe"), o = we(n, "prfProbeOut"), a = Ne(tE);
  let s;
  try {
    if (r.length === 0 || r.length > 4294967295)
      throw new Error("credentialId must be non-empty");
    if (ye(i, Zn, "evalProbe"), o.length === 0)
      throw new Error("prfProbeOut must be non-empty");
    s = new Uint8Array(a.length + 4 + r.length + i.length + o.length);
    let c = 0;
    return s.set(a, c), c += a.length, new DataView(s.buffer, s.byteOffset + c, 4).setUint32(0, r.length, !1), c += 4, s.set(r, c), c += r.length, s.set(i, c), c += i.length, s.set(o, c), X(ce(s));
  } finally {
    s?.fill(0), o.fill(0), i.fill(0);
  }
}
function wE(e, t, n, r) {
  try {
    if (typeof e != "string" || !/^[0-9a-f]{64}$/.test(e))
      return !1;
    const i = yE(t, n, r);
    return re(qe(i), qe(e));
  } finally {
    r instanceof Uint8Array && r.fill(0);
  }
}
function dp(e) {
  const t = [], n = Ue(e).copies;
  for (let r = 0; r < n.length; r++) {
    const i = n[r];
    cl(i) && t.push({
      copyIndex: r,
      entry: {
        prfSalt: W(i.prf_salt),
        ...typeof i.credential_id == "string" && i.credential_id.length > 0 ? { credentialId: i.credential_id } : {}
      }
    });
  }
  return t;
}
function Li(e) {
  return dp(e).map((t) => t.entry);
}
function Xb(e) {
  const t = { ...Ue(e) };
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return X(ce(Ne(cs(t))));
}
async function Jb(e, t) {
  if (typeof t != "string" || !/^[0-9a-f]{64}$/.test(t))
    throw new Error("rootSha256 must be 64 lowercase hex characters");
  const n = we(e, "VMK");
  try {
    ye(n, Ae, "VMK");
    const r = await crypto.subtle.importKey("raw", it(n), "HKDF", !1, ["deriveKey"]), i = await crypto.subtle.deriveKey(
      {
        name: "HKDF",
        hash: "SHA-256",
        salt: new Uint8Array(0),
        info: Ne(rE)
      },
      r,
      { name: "HMAC", hash: "SHA-256", length: 256 },
      !1,
      ["sign"]
    ), o = await crypto.subtle.sign("HMAC", i, it(Ne(iE + t)));
    return new Uint8Array(o);
  } finally {
    n.fill(0);
  }
}
async function gE(e, t) {
  const n = Xb(t);
  let r;
  try {
    return r = await Jb(e, n), { rootSha256: n, rootUnlockProof: X(r) };
  } finally {
    r?.fill(0);
  }
}
async function mE(e, t) {
  const n = Xb(t);
  let r;
  try {
    return r = await Jb(e, n), { rootSha256: n, rollbackClearCommitment: X(ce(r)) };
  } finally {
    r?.fill(0);
  }
}
function us(e, t) {
  const n = Ue(e);
  return JSON.stringify({
    ...n,
    rp_id: t.rpId,
    vault_user_handle: t.vaultUserHandle
  });
}
function lp(e) {
  const t = Ue(e);
  return delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, JSON.stringify(t);
}
function up(e) {
  if (e.kind === "hd-seed") {
    if (e.publicKey !== void 0 || e.curve !== void 0 || !e.hd) throw new Error("invalid protected HD context");
    return eo(e.hd);
  }
  if (e.hd !== void 0) throw new Error("protected HD table requires HD metadata");
  if (!e.kind) {
    if (e.curve !== void 0) throw new Error("protected record curve requires keypair metadata");
    return;
  }
  const t = Ar(e.curve);
  if (e.kind === "static") {
    if (e.curve !== void 0) throw new Error("static protected records cannot carry a curve");
    return { kind: "static" };
  }
  if (e.kind === "keypair") {
    if (typeof e.publicKey != "string" || e.publicKey.length === 0)
      throw new Error("keypair protected record requires a public key");
    return t === "ed25519" && yp(e.publicKey), {
      kind: "keypair",
      public_key: e.publicKey.toLowerCase(),
      ...t === "ed25519" ? { curve: t } : {}
    };
  }
  throw new Error("unsupported protected record kind");
}
function bE(e) {
  if (e === void 0) return;
  if (typeof e != "object" || e === null)
    throw new Error("protected record metadata is invalid");
  const t = e;
  if (t.kind === "hd-seed") return eo(t);
  if (t.curve !== void 0 && t.curve !== "ed25519")
    throw new Error("protected record metadata curve is invalid");
  if (t.kind === "static") {
    if (t.curve !== void 0) throw new Error("static protected records cannot carry a curve");
    return { kind: "static" };
  }
  if (t.kind === "keypair")
    return up({ kind: "keypair", publicKey: t.public_key, curve: t.curve });
  throw new Error("protected record metadata kind is invalid");
}
function _n(e, t) {
  return t?.kind === "hd-seed" ? { name: e, kind: "hd-seed", hd: eo(t) } : {
    name: e,
    ...t ? { kind: t.kind } : {},
    ...t?.public_key ? { publicKey: t.public_key } : {},
    ...t?.curve ? { curve: t.curve } : {}
  };
}
function ll(e) {
  return Ne(
    cs({
      domain: "avault:protected-record:aad:v2",
      name: e.kind === "keypair" || e.kind === "hd-seed" ? ni(e.name) : xr(e.name),
      scheme: e.scheme ?? os,
      version: e.version ?? ol,
      record: up(e) ?? null
    })
  );
}
async function zi(e, t, n) {
  const r = we(t, "VMK"), i = bn(Ae);
  let o;
  try {
    ye(r, Ae, "VMK"), o = we(e, "value");
    const a = ll(n), s = bn(Dn), c = await ds(i, s, o, a), d = bn(Dn), l = await ds(r, d, i, a);
    return {
      ciphertext: Q(c),
      nonce: Q(s),
      dek_nonce: Q(d),
      wrapped_dek: Q(l)
    };
  } finally {
    i.fill(0), r.fill(0), o?.fill(0);
  }
}
async function fp(e, t, n) {
  const r = we(t, "VMK");
  try {
    ye(r, Ae, "VMK");
    const i = await Os(
      r,
      W(e.dek_nonce),
      W(e.wrapped_dek),
      ll(n)
    );
    try {
      return ye(i, Ae, "DEK"), i;
    } catch (o) {
      throw i.fill(0), o;
    }
  } finally {
    r.fill(0);
  }
}
async function vE(e, t, n, r) {
  let i, o, a;
  try {
    i = we(t, "old VMK"), o = we(n, "new VMK"), ye(i, Ae, "old VMK"), ye(o, Ae, "new VMK");
    const s = W(e.dek_nonce);
    ye(s, Dn, "DEK nonce");
    const c = W(e.wrapped_dek);
    ye(c, Ae + 16, "wrapped DEK");
    const d = ll(r);
    a = await Os(i, s, c, d), ye(a, Ae, "DEK");
    let l = bn(Dn);
    if (re(l, s) && (l = bn(Dn)), re(l, s))
      throw new Error("fresh DEK nonce collided with previous nonce");
    const u = await ds(o, l, a, d);
    return {
      dek_nonce: Q(l),
      wrapped_dek: Q(u)
    };
  } finally {
    a?.fill(0), i?.fill(0), o?.fill(0);
  }
}
async function Yt(e, t, n) {
  const r = await fp(e, t, n);
  try {
    return await Os(
      r,
      W(e.nonce),
      W(e.ciphertext),
      ll(n)
    );
  } finally {
    r.fill(0);
  }
}
function Ni(e, t, n) {
  const r = Ue(t);
  if ("dek_nonce" in r || "wrapped_dek" in r)
    throw new Error("vmk wrap_meta must not already carry a wrapped DEK");
  if ("scheme" in r && r.scheme !== os)
    throw new Error("protected wrap_meta has unsupported scheme");
  const i = n ? up(n) : void 0;
  return {
    ciphertext: e.ciphertext,
    nonce: e.nonce,
    wrap_meta: JSON.stringify({
      ...r,
      scheme: os,
      ...i ? { record_meta: i } : {},
      dek_nonce: e.dek_nonce,
      wrapped_dek: e.wrapped_dek
    })
  };
}
function Ct(e) {
  const t = XA(e.wrap_meta), n = Ue(t ? yd(e.wrap_meta) : e.wrap_meta);
  if (n.record_meta?.kind === "hd-seed") {
    const c = t ? n : yd(e.wrap_meta);
    YA(e, c);
  }
  const { dek_nonce: r, wrapped_dek: i, record_meta: o, ...a } = n;
  if (typeof r != "string" || typeof i != "string")
    throw new Error("protected record wrap_meta is missing the wrapped DEK");
  const s = bE(o);
  return {
    sealed: { ciphertext: e.ciphertext, nonce: e.nonce, dek_nonce: r, wrapped_dek: i },
    vmkWrapMeta: JSON.stringify(a),
    ...s ? { recordMetadata: s } : {}
  };
}
function Qb(e) {
  const t = { ...Ue(e) };
  return delete t.root_meta, delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, delete t.scheme, Ne(cs({ domain: sE, vault: t }));
}
async function Go(e, t, n, r) {
  const i = (r?.forbiddenNonces ?? []).map((s) => we(s, "forbidden root_meta nonce"));
  let o = bn(Dn);
  for (let s = 0; s < 8 && i.some((c) => re(c, o)); s++)
    o = bn(Dn);
  if (i.some((s) => re(s, o)))
    throw new Error("fresh root_meta nonce collided with forbidden nonce");
  const a = Ne(JSON.stringify(t));
  try {
    const s = await ds(e, o, a, Qb(n));
    return { v: 1, nonce: Q(o), ciphertext: Q(s) };
  } finally {
    a.fill(0);
  }
}
async function Yn(e, t) {
  const n = Ue(e).root_meta;
  if (!n) return null;
  if (n.v !== 1 || typeof n.nonce != "string" || typeof n.ciphertext != "string")
    throw new Error("invalid protected root metadata");
  const r = await Os(t, W(n.nonce), W(n.ciphertext), Qb(e));
  try {
    const i = JSON.parse(dE.decode(r));
    if (typeof i != "object" || i === null) throw new Error("invalid protected root metadata");
    return i;
  } finally {
    r.fill(0);
  }
}
function Zo(e, t) {
  const n = Ue(e);
  return JSON.stringify({ ...n, root_meta: t });
}
function ev() {
  return new E2({
    kem: new U2(),
    kdf: new I2(),
    aead: new c2()
  });
}
function pp(e) {
  return W(typeof e == "string" ? e : e.public_key);
}
async function tv(e) {
  const t = await crypto.subtle.digest("SHA-256", it(e));
  return X(new Uint8Array(t));
}
async function kE(e) {
  return tv(pp(e));
}
function xE(e) {
  if (!e.fingerprint)
    throw new Error("protected DEK release requires a pinned avault public key fingerprint");
  return e;
}
async function SE(e) {
  const t = xE(e), n = pp(t);
  if (ye(n, Ae, "avault public key"), await tv(n) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  return t;
}
async function _E(e, t, n) {
  const r = ev(), i = pp(t);
  if (ye(i, Ae, "avault public key"), typeof t != "string" && t.fingerprint && await kE(t) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  const o = await r.kem.deserializePublicKey(i), a = typeof e == "string" ? Ne(e) : we(e, "plaintext");
  try {
    const s = await r.seal(
      { recipientPublicKey: o, info: Ne(qb) },
      a,
      iv(n)
    );
    return {
      scheme: qo,
      enc: Q(new Uint8Array(s.enc)),
      ct: Q(new Uint8Array(s.ct))
    };
  } finally {
    a.fill(0);
  }
}
async function nv() {
  const e = ev(), t = await e.kem.generateKeyPair();
  let n = t.privateKey;
  const r = new Uint8Array(await e.kem.serializePublicKey(t.publicKey));
  ye(r, Ae, "standard upgrade public key");
  const i = Q(r), o = X(new Uint8Array(await crypto.subtle.digest("SHA-256", it(r)))), a = async (s, c) => {
    if (!n)
      throw new Error("standard upgrade keypair has been destroyed");
    if (s.scheme !== qo)
      throw new Error("unsupported blind-box scheme");
    const d = W(s.enc), l = W(s.ct), u = await e.open(
      {
        recipientKey: n,
        enc: it(d),
        info: Ne(qb)
      },
      it(l),
      it(iv(c))
    );
    return new Uint8Array(u);
  };
  return {
    publicKeyB64: i,
    publicKeySha256: o,
    async openRaw(s, c, d) {
      const l = await RE(c, d, r);
      return a(s, l);
    },
    async openKeypairRaw(s, c, d, l, u) {
      const f = await KE(
        c,
        d,
        l,
        u,
        r
      );
      return a(s, f);
    },
    async openHdSeedRaw(s, c, d, l) {
      const u = await UE(
        c,
        d,
        l,
        r
      );
      return a(s, u);
    },
    destroy() {
      const s = n?.key;
      s instanceof Uint8Array && s.fill(0), n = null, r.fill(0);
    }
  };
}
function ni(e) {
  if (typeof e != "string" || !oE.test(e))
    throw new Error("vault secret name must match ^[A-Za-z_][A-Za-z0-9_]*$");
  return e;
}
function xr(e) {
  if (typeof e != "string" || !aE.test(e))
    throw new Error("vault record name must match ^[A-Za-z_][A-Za-z0-9_]*(\\.[a-z][a-z0-9_]{0,63})?$");
  return e;
}
function un(e, t) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error(`${t} is required`);
  return e;
}
function hp(e) {
  const t = typeof e == "string" ? Gt(e) : we(e, "digest");
  return ye(t, Ae, "digest"), t;
}
function AE(e) {
  const t = typeof e == "string" ? Gt(e) : we(e, "private key");
  try {
    if (ye(t, Ae, "private key"), !_e.utils.isValidSecretKey(t))
      throw new Error("invalid secp256k1 private key");
    return t;
  } catch (n) {
    throw t.fill(0), n;
  }
}
function ri(e, t) {
  return typeof e == "string" ? Gt(e) : we(e, t);
}
function Jr(e) {
  const t = ri(e, "operation hash");
  return ye(t, Ae, "operation hash"), t;
}
function gd(e, t) {
  if (typeof e == "number" && (!Number.isSafeInteger(e) || e < 0))
    throw new Error(`${t} out of bounds`);
  const n = typeof e == "bigint" ? e : BigInt(e);
  if (n < 0n || n > 0xffffffffffffffffn)
    throw new Error(`${t} out of bounds`);
  return n;
}
function rv(e, t) {
  const n = gd(e, t), r = new Uint8Array(8);
  return new DataView(r.buffer).setBigUint64(0, n, !1), r;
}
function EE(e) {
  return rv(e, "approval expiry");
}
function Ly(e) {
  const t = we(e.nonce, "approval nonce");
  if (t.length < 16 || t.length > 128)
    throw new Error("approval nonce must be 16..128 bytes");
  return { approvalNonce: t, approvalExpiresAtUnix: gd(e.expiresAtUnix, "approval expiry") };
}
function jt(e, t) {
  const n = we(t);
  if (n.length > 4294967295)
    throw new Error("blind-box AAD field is too large");
  e.push(n.length >>> 24 & 255, n.length >>> 16 & 255, n.length >>> 8 & 255, n.length & 255), e.push(...n);
}
function IE(e) {
  switch (e.purpose) {
    case "seal":
      return PE(e.name);
    case "standard-reveal":
      return {
        purpose: "standard-reveal",
        name: xr(e.name),
        requestId: un(e.requestId, "request id"),
        operationHash: Jr(e.operationHash)
      };
    case "standard-upgrade-keypair":
      return {
        purpose: "standard-upgrade-keypair",
        name: ni(e.name),
        requestId: un(e.requestId, "request id"),
        curve: Ar(e.curve),
        operationHash: Jr(e.operationHash)
      };
    case "standard-upgrade-hd-seed":
      return {
        purpose: "standard-upgrade-hd-seed",
        name: ni(e.name),
        requestId: un(e.requestId, "request id"),
        operationHash: Jr(e.operationHash)
      };
    case "agent-deliver": {
      const t = Ly({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-deliver",
        name: xr(e.name),
        grantId: un(e.grantId, "grant id"),
        ttlSecs: gd(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: Jr(e.operationHash)
      };
    }
    case "agent-sign": {
      sp(e.signScheme);
      const t = Ly({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-sign",
        name: ni(e.name),
        grantId: un(e.grantId, "grant id"),
        signScheme: e.signScheme,
        digest: hp(e.digest),
        ttlSecs: gd(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: Jr(e.operationHash)
      };
    }
    default:
      throw new Error("unsupported blind-box context purpose");
  }
}
function PE(e) {
  return { purpose: "seal", name: xr(e) };
}
async function CE(e) {
  const t = Jr(e.operationHash), n = await TE(e.name, e.ttlSecs);
  if (X(t) !== X(n))
    throw new Error("operation hash does not match release operation fields");
}
async function ul(e) {
  const t = [];
  for (const n of e)
    jt(t, typeof n == "string" ? Ne(n) : we(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new Uint8Array(t)));
}
async function TE(e, t) {
  return ul(["agent-deliver", xr(e), rv(t, "ttl seconds")]);
}
async function OE(e, t, n) {
  const r = typeof n == "string" ? W(n) : we(n, "recipient public key");
  return ye(r, Ae, "recipient public key"), ul([
    "standard-reveal",
    un(e, "request id"),
    xr(t),
    r
  ]);
}
async function RE(e, t, n) {
  const r = xr(t), i = un(e, "request id");
  return {
    purpose: "standard-reveal",
    name: r,
    requestId: i,
    operationHash: await OE(
      i,
      r,
      n
    )
  };
}
async function BE(e, t, n, r, i) {
  const o = Ar(n), a = ri(r, "expected public key");
  ye(a, o === "ed25519" ? 32 : 33, "expected public key");
  const s = typeof i == "string" ? W(i) : we(i, "recipient public key");
  return ye(s, Ae, "recipient public key"), ul([
    "standard-upgrade-keypair",
    un(e, "request id"),
    ni(t),
    o,
    a,
    s
  ]);
}
async function KE(e, t, n, r, i) {
  const o = ni(t), a = un(e, "request id"), s = Ar(n);
  return {
    purpose: "standard-upgrade-keypair",
    name: o,
    requestId: a,
    curve: s,
    operationHash: await BE(
      a,
      o,
      s,
      r,
      i
    )
  };
}
async function $E(e, t, n, r) {
  const i = ri(n.evm, "expected account0 evm public key"), o = ri(n.bitcoin, "expected account0 bitcoin public key"), a = ri(n.solana, "expected account0 solana public key");
  ye(i, 33, "expected account0 evm public key"), ye(o, 33, "expected account0 bitcoin public key"), ye(a, 32, "expected account0 solana public key");
  const s = typeof r == "string" ? W(r) : we(r, "recipient public key");
  return ye(s, Ae, "recipient public key"), ul([
    "standard-upgrade-hd-seed",
    un(e, "request id"),
    ni(t),
    "hd-seed",
    i,
    o,
    a,
    s
  ]);
}
async function UE(e, t, n, r) {
  const i = ni(t), o = un(e, "request id");
  return {
    purpose: "standard-upgrade-hd-seed",
    name: i,
    requestId: o,
    operationHash: await $E(
      o,
      i,
      n,
      r
    )
  };
}
function iv(e) {
  const t = IE(e), n = t.purpose === "agent-deliver" || t.purpose === "agent-sign" ? t : null, r = t.purpose === "standard-reveal" || t.purpose === "standard-upgrade-keypair" || t.purpose === "standard-upgrade-hd-seed" ? t : null, i = new Uint8Array(), o = [...Ne(JA)];
  return jt(o, Ne(t.purpose)), jt(o, Ne(t.name)), jt(o, Ne(os)), jt(o, new Uint8Array([ol])), jt(o, n ? Ne(n.grantId) : r ? Ne(r.requestId) : i), jt(o, i), jt(
    o,
    t.purpose === "agent-sign" ? Ne(t.signScheme) : t.purpose === "standard-upgrade-keypair" ? Ne(t.curve) : t.purpose === "standard-upgrade-hd-seed" ? Ne("hd-seed") : i
  ), jt(o, t.purpose === "agent-sign" ? hp(t.digest) : i), jt(o, n ? we(n.approvalNonce, "approval nonce") : i), jt(o, n ? EE(n.approvalExpiresAtUnix) : i), jt(
    o,
    n ? Jr(n.operationHash) : r ? Jr(r.operationHash) : i
  ), new Uint8Array(o);
}
async function HE(e, t, n, r, i) {
  if (r.kind !== void 0 && r.kind !== "static")
    throw new Error("protected DEK release requires a static protected record");
  if (xr(r.name) !== xr(i.name))
    throw new Error("protected DEK release context name does not match record name");
  await CE(i);
  const o = await SE(n), a = await fp(e, t, r);
  try {
    return await _E(a, o, i);
  } finally {
    a.fill(0);
  }
}
function LE(e = "secp256k1") {
  if (Ar(e) === "ed25519") {
    const n = It.utils.randomSecretKey();
    try {
      return { privateKey: n, publicKey: X(It.getPublicKey(n)) };
    } catch (r) {
      throw n.fill(0), r;
    }
  }
  const t = _e.utils.randomSecretKey();
  return { privateKey: t, publicKey: X(_e.getPublicKey(t, !0)) };
}
function zy(e) {
  return Gt(e.toString(16).padStart(Ae * 2, "0"));
}
function fs(e, t, n, r = {}) {
  if (sp(n), !r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((a) => a !== "schnorrAuxRand"))
    throw new Error("unsupported signing option; script trees are not supported");
  const i = AE(e);
  let o;
  try {
    const a = hp(t);
    if (n === al) {
      const s = _e.sign(a, i, { prehash: !1, lowS: !0, format: "recovered" });
      return {
        scheme: n,
        signature: X(s.slice(1)),
        recovery_id: s[0] ?? null
      };
    }
    if (n === wd)
      return {
        scheme: n,
        signature: X(_e.sign(a, i, { prehash: !1, lowS: !0, format: "der" })),
        recovery_id: null
      };
    if (n === op) {
      o = r.schnorrAuxRand !== void 0 ? ri(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(Ae)), ye(o, Ae, "schnorr aux randomness");
      const s = qr.sign(a, i, o);
      if (!qr.verify(s, a, qr.getPublicKey(i))) throw new Error("signing self-verification failed");
      return { scheme: n, signature: X(s), recovery_id: null };
    }
    if (n === ss) {
      const s = _e.getPublicKey(i, !0), c = wp(s.slice(1));
      let d = BigInt(`0x${X(i)}`);
      s[0] === 3 && (d = Ra - d);
      const l = BigInt(`0x${X(qr.utils.taggedHash("TapTweak", s.slice(1)))}`);
      if (l >= Ra) throw new Error("invalid taproot tweak");
      let u = (d + l) % Ra;
      if (u === 0n) throw new Error("invalid taproot signing key");
      let f = zy(u);
      try {
        c.toBytes(!0)[0] === 3 && (u = Ra - u, f.fill(0), f = zy(u)), o = r.schnorrAuxRand !== void 0 ? ri(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(Ae)), ye(o, Ae, "schnorr aux randomness");
        const p = qr.sign(a, f, o);
        if (!qr.verify(p, a, c.toBytes(!0).slice(1))) throw new Error("Taproot signing self-verification failed");
        return { scheme: n, signature: X(p), recovery_id: null };
      } finally {
        f.fill(0);
      }
    }
    throw new Error("unsupported signing scheme");
  } finally {
    o?.fill(0), i.fill(0);
  }
}
async function zE(e, t, n, r, i, o = {}) {
  if (n.kind !== "keypair" || !n.publicKey)
    throw new Error("protected signing requires a keypair protected record");
  if (sp(i), Ar(n.curve) !== "secp256k1") throw new Error("digest signing requires a secp256k1 protected record");
  const a = await Yt(e, t, n);
  try {
    if (X(_e.getPublicKey(a, !0)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return fs(a, r, i, o);
  } finally {
    a.fill(0);
  }
}
function md(e, t) {
  const n = Ff(t), r = ri(e, "Ed25519 seed");
  try {
    ye(r, Ae, "Ed25519 seed");
    const i = It.sign(n, r);
    if (!It.verify(i, n, It.getPublicKey(r), { zip215: !1 }))
      throw new Error("Ed25519 signing self-verification failed");
    return { scheme: as, signature: X(i), recovery_id: null };
  } finally {
    r.fill(0);
  }
}
function yp(e) {
  if (!/^[0-9a-fA-F]{64}$/.test(e)) throw new Error("expected a 32-byte Ed25519 public key");
  const t = Gt(e);
  if (!It.utils.isValidPublicKey(t, !1)) throw new Error("invalid Ed25519 public key");
  return t;
}
async function NE(e, t, n, r) {
  if (n.kind !== "keypair" || n.curve !== "ed25519" || !n.publicKey)
    throw new Error("exact-message signing requires an Ed25519 keypair protected record");
  const i = Ff(r);
  if (i.length === 0) throw new Error("protected Ed25519 message must not be empty");
  yp(n.publicKey);
  const o = await Yt(e, t, n);
  try {
    if (ye(o, Ae, "Ed25519 seed"), X(It.getPublicKey(o)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return md(o, i);
  } finally {
    o.fill(0);
  }
}
function bd(e) {
  return cv(yp(e));
}
function ov(e) {
  const t = e.rootMetadata?.daemon?.verificationKeys?.find(
    (n) => n.alg === "ed25519" && n.keyId === e.keyId
  );
  if (!t)
    throw new Error("daemon verification key is not pinned");
  return It.verify(Uy(e.signature), Ne(e.message), Uy(t.publicKey));
}
function av(e) {
  const t = Gt(e.trim());
  if (t.length === 33 && (t[0] === 2 || t[0] === 3) && _e.utils.isValidPublicKey(t))
    return t;
  if (t.length === 65 && t[0] === 4 && _e.utils.isValidPublicKey(t))
    return _e.Point.fromBytes(t).toBytes(!0);
  throw new Error("expected a valid secp256k1 public key");
}
const ME = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", DE = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", FE = 1, jE = 734539939, Ra = BigInt("0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141");
function VE(e) {
  return Df(ce(e));
}
function sv(e) {
  const t = ce(ce(e)).slice(0, 4), n = new Uint8Array(e.length + t.length);
  return n.set(e), n.set(t, e.length), cv(n);
}
function cv(e) {
  let t = BigInt(`0x${X(e)}`), n = "";
  for (; t > 0n; ) {
    const i = Number(t % 58n);
    t /= 58n, n = ME[i] + n;
  }
  let r = 0;
  for (const i of e) {
    if (i !== 0) break;
    r += 1;
  }
  return "1".repeat(r) + n;
}
function WE(e) {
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
function qE(e) {
  return [...e].map((t) => t.charCodeAt(0) >>> 5).concat([0], [...e].map((t) => t.charCodeAt(0) & 31));
}
function GE(e, t, n) {
  const r = qE(e).concat(t), i = WE(r.concat([0, 0, 0, 0, 0, 0])) ^ n;
  return [0, 1, 2, 3, 4, 5].map((o) => i >>> 5 * (5 - o) & 31);
}
function ZE(e, t, n) {
  let r = 0, i = 0;
  const o = [], a = (1 << n) - 1;
  for (const s of e)
    for (r = r << t | s, i += t; i >= n; )
      i -= n, o.push(r >>> i & a);
  return i && o.push(r << n - i & a), o;
}
function Mu(e, t, n) {
  const r = t === 0 ? FE : jE, i = [t].concat(ZE(n, 8, 5));
  return `${e}1${i.concat(GE(e, i, r)).map((o) => DE[o]).join("")}`;
}
function dv(e) {
  const t = e.toLowerCase(), n = X(od(Ne(t)));
  return [...t].map((r, i) => /[a-f]/.test(r) && Number.parseInt(n[i], 16) >= 8 ? r.toUpperCase() : r).join("");
}
function wp(e) {
  const t = BigInt(`0x${X(qr.utils.taggedHash("TapTweak", e))}`);
  if (t >= Ra) throw new Error("invalid taproot tweak");
  const n = _e.Point.fromBytes(new Uint8Array([2, ...e])), r = t === 0n ? n : n.add(_e.Point.BASE.multiply(t));
  if (r.equals(_e.Point.ZERO)) throw new Error("invalid taproot output key");
  return r;
}
function lv(e) {
  return wp(av(e).slice(1)).toBytes(!0).slice(1);
}
function ii(e) {
  const t = av(e), n = _e.Point.fromBytes(t), r = n.toBytes(!1).slice(1), i = od(r), o = VE(t), a = new Uint8Array(21);
  a[0] = 0, a.set(o, 1);
  const s = n.toBytes(!1).slice(1, 33), c = wp(s);
  return {
    eth: `0x${dv(X(i.slice(-20)))}`,
    btc_legacy: sv(a),
    btc_segwit: Mu("bc", 0, o),
    btc_taproot: Mu("bc", 1, c.toBytes(!1).slice(1, 33))
  };
}
const gp = {
  windowSeconds: 600,
  strictApprovals: !1,
  parentValueSealAllowed: !0
};
let Du = { ...gp };
function YE(e) {
  return e === 300 || e === 600 || e === 1800 ? e : gp.windowSeconds;
}
function XE(e, t) {
  if (e === 300 || e === 600 || e === 1800) return e;
  throw new y("invalid_payload", `${t}.windowSeconds must be 300, 600, or 1800`);
}
function mp(e, t = "policy") {
  if (typeof e != "object" || e === null) throw new y("invalid_payload", `${t} must be an object`);
  const n = e;
  if (typeof n.strictApprovals != "boolean") throw new y("invalid_payload", `${t}.strictApprovals must be a boolean`);
  if (typeof n.parentValueSealAllowed != "boolean")
    throw new y("invalid_payload", `${t}.parentValueSealAllowed must be a boolean`);
  return {
    windowSeconds: XE(n.windowSeconds, t),
    strictApprovals: n.strictApprovals,
    parentValueSealAllowed: n.parentValueSealAllowed
  };
}
function JE(e) {
  if (typeof e != "object" || e === null) return { ...gp };
  const t = e;
  return {
    windowSeconds: YE(t.windowSeconds),
    strictApprovals: t.strictApprovals === !0,
    parentValueSealAllowed: t.parentValueSealAllowed !== !1
  };
}
function bp(e) {
  return Du = JE(e), Du;
}
function pt() {
  return { ...Du };
}
const QE = "avibe-vault-lock:v1:", J = {
  vmk: null,
  wrapMeta: null,
  freshSetup: !1,
  scopeId: null
};
let gr = null, Yo = null, Mi = null, ps = null, Fu = null, Sr = 0;
const vd = /* @__PURE__ */ new Set(), Fa = /* @__PURE__ */ new Set();
let _o = 0, uv = null;
const ju = /* @__PURE__ */ new Set();
function fl(e) {
  return ju.add(e), () => {
    ju.delete(e);
  };
}
function fv(e) {
  for (const t of ju)
    try {
      t(e);
    } catch {
    }
}
function eI(e) {
  uv = e;
}
function Ny() {
  return J.vmk ? "unlocked" : J.wrapMeta ? "locked" : "needs-setup";
}
function pv(e) {
  uv?.({
    state: Ny(),
    ...gr !== null && Ny() === "unlocked" ? { expiresAt: gr } : {},
    reason: e
  });
}
function vp() {
  Mi !== null && (clearTimeout(Mi), Mi = null);
}
function Xo() {
  ps?.close(), ps = null, Fu = null;
}
function tI(e) {
  const t = { scopeId: e };
  Fa.add(t), pl(e);
  let n = !1;
  return () => {
    n || (n = !0, Fa.delete(t), !J.vmk && Rt.size === 0 && Fa.size === 0 && Xo());
  };
}
function hv(e) {
  const t = new TextEncoder().encode(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return btoa(n).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function nI(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619) >>> 0;
  return t.toString(16).padStart(8, "0");
}
function kp(e) {
  const t = Ue(e);
  return typeof t.vault_user_handle == "string" && t.vault_user_handle.length > 0 ? hv(t.vault_user_handle) : `wrap-${nI(e)}`;
}
function rI(e) {
  return hv(e);
}
function pl(e) {
  if (typeof window > "u" || typeof BroadcastChannel > "u" || !e) {
    Xo();
    return;
  }
  const t = `${QE}${e}`;
  Fu !== t && (Xo(), Fu = t, ps = new BroadcastChannel(t), ps.onmessage = (n) => {
    const r = n.data;
    r?.type === "lock" && r.scopeId === e && Ht({ broadcast: !1, reason: "manual-lock" });
  });
}
function iI() {
  J.scopeId && (pl(J.scopeId), ps?.postMessage({ type: "lock", scopeId: J.scopeId }));
}
function Un() {
  return new Error("vault-operation-aborted");
}
function yv(e = {}) {
  Sr += 1;
  for (const t of vd)
    t.abort(Un());
  vd.clear();
  for (const [t, n] of Rt)
    e.preserveAutoLockOperations && n.surviveAutoLock || (t.abort(Un()), Rt.delete(t));
}
function At(e) {
  const t = { ...Ue(e) };
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return t;
}
function zn(e, t) {
  const n = [[e, t]];
  for (; n.length; ) {
    const [r, i] = n.pop();
    if (r === i) continue;
    if (r === null || i === null || typeof r != "object" || typeof i != "object" || Array.isArray(r) !== Array.isArray(i)) return !1;
    const o = Object.keys(r);
    if (o.length !== Object.keys(i).length) return !1;
    for (const a of o) {
      if (!Object.hasOwn(i, a)) return !1;
      n.push([r[a], i[a]]);
    }
  }
  return !0;
}
function li(e, t) {
  return zn(At(e), At(t));
}
function Ro(e) {
  return hs(), !J.vmk || !J.wrapMeta ? !1 : li(J.wrapMeta, e);
}
const Rt = /* @__PURE__ */ new Map();
function wv(e) {
  if (Rt.size === 0) return;
  const t = At(e);
  for (const [n, r] of Rt)
    zn(r.root, t) || n.abort(Un());
}
function ha(e, t = {}) {
  hs();
  const n = At(e);
  if (J.wrapMeta && !zn(At(J.wrapMeta), n) || (tn(e), !J.wrapMeta || !zn(At(J.wrapMeta), n))) throw Un();
  for (const d of Rt.keys()) d.abort(Un());
  Rt.clear();
  const r = ++_o, i = Sr, o = t.surviveAutoLock === !0, a = o ? My() : Vu(), s = My(), c = new AbortController();
  return Rt.set(c, { root: n, surviveAutoLock: o }), pl(J.scopeId), {
    freshSetup: a,
    signal: c.signal,
    assertCurrent: () => {
      if (hs(), c.signal.aborted || r !== _o || !o && i !== Sr || !o && a !== Vu() || !J.wrapMeta || !zn(At(J.wrapMeta), n)) throw Un();
    },
    lockIfCurrent: (d = {}) => c.signal.aborted || r !== _o ? !1 : gv(i, n, d),
    release: (d = {}) => {
      const l = !d.completed && !c.signal.aborted && r === _o && s && !J.vmk && J.freshSetup && J.wrapMeta !== null && zn(At(J.wrapMeta), n);
      Rt.delete(c), c.abort(Un()), l && mv(), !J.vmk && Rt.size === 0 && Fa.size === 0 && Xo();
    }
  };
}
function gv(e, t, n = {}) {
  return e !== Sr || !J.vmk || !J.wrapMeta || !zn(At(J.wrapMeta), t) ? !1 : (Ht(n), !0);
}
function mv() {
  J.wrapMeta = null, J.freshSetup = !1, J.scopeId = null;
}
function oI(e = {}) {
  J.vmk?.fill(0), J.vmk = null, gr = null, Yo = null, vp(), !e.preserveLockChannel && Fa.size === 0 && Xo(), J.freshSetup && !e.preserveFreshSetupRoot && mv();
}
function aI() {
  return gr !== null && Date.now() >= gr;
}
function hs() {
  return J.vmk && aI() ? (Ht({ broadcast: !1, reason: "auto-lock" }), !1) : J.vmk !== null;
}
function bv(e) {
  const t = setTimeout(() => {
    Mi !== t || Yo !== e || e.epoch !== Sr || !J.vmk || (Mi = null, Ht({ broadcast: !1, reason: "auto-lock" }));
  }, Math.max(0, e.expiresAt - Date.now()));
  Mi = t;
}
function vv(e, t = pt()) {
  if (!J.vmk)
    throw new Error("vault VMK is not loaded");
  const n = t.windowSeconds * 1e3;
  return gr = Date.now() + n, Yo = { epoch: Sr, expiresAt: gr, pendingCommits: 0 }, vp(), bv(Yo), pv(e), gr;
}
function sI() {
  const e = Yo;
  if (!J.vmk || !e) return () => {
  };
  e.pendingCommits += 1, vp();
  let t = !1;
  return () => {
    if (!t && (t = !0, e.pendingCommits -= 1, !(Yo !== e || e.epoch !== Sr || !J.vmk || e.pendingCommits !== 0 || Mi !== null))) {
      if (e.expiresAt <= Date.now()) {
        Ht({ broadcast: !1, reason: "auto-lock" });
        return;
      }
      bv(e);
    }
  };
}
function cI(e) {
  if (e instanceof y && e.retryable) return !0;
  const t = e instanceof Error ? e.message : String(e);
  return t === "operation-cancelled" || t === "operation-superseded" || t === "passkey-cancelled" || t === "vault-operation-aborted";
}
function dI(e) {
  if (e.signal.aborted || e.epoch !== Sr || !J.vmk)
    throw Un();
}
async function to(e, t = {}) {
  if (!hs() || !J.vmk || !J.wrapMeta)
    throw new Error("vault-locked");
  const n = J.wrapMeta, r = t.expectedWrapMeta === void 0 ? void 0 : At(t.expectedWrapMeta);
  if (r !== void 0 && !zn(At(n), r)) throw Un();
  const i = new Uint8Array(J.vmk), o = Sr, a = _o, s = new AbortController();
  vd.add(s), r !== void 0 && Rt.set(s, { root: r, surviveAutoLock: !1 });
  const c = {
    epoch: o,
    signal: s.signal,
    assertCurrent: () => dI(c)
  };
  let d = null;
  try {
    c.assertCurrent();
    const l = await e(i, n, c);
    return c.assertCurrent(), t.renewOnSuccess !== !1 && vv("renew"), c.assertCurrent(), t.beforeSuccess && (d = sI(), await t.beforeSuccess(), c.assertCurrent(), d(), d = null), l;
  } catch (l) {
    throw cI(l) || (r !== void 0 ? !s.signal.aborted && a === _o && gv(o, r, { broadcast: !0, reason: "manual-lock" }) : Ht({ broadcast: !0, reason: "manual-lock" })), l;
  } finally {
    d?.(), vd.delete(s), Rt.delete(s), i.fill(0);
  }
}
function Vu() {
  return J.vmk !== null && J.freshSetup;
}
function My() {
  return J.freshSetup && J.wrapMeta !== null;
}
function kv(e) {
  yv(), fv({ kind: "commit", wrapMeta: e.wrapMeta }), J.vmk?.fill(0), J.vmk = e.vmk, J.wrapMeta = e.wrapMeta, J.freshSetup = e.freshSetup, J.scopeId = e.scopeId, pl(e.scopeId);
  const t = { state: "unlocked", expiresAt: vv("unlock", e.policy) };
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
function xv(e, t) {
  e.broadcast && iI();
  const n = e.reason === "auto-lock", r = n && J.freshSetup && [...Rt.values()].some((i) => i.surviveAutoLock);
  return yv({ preserveAutoLockOperations: n }), fv(t), oI({
    preserveFreshSetupRoot: r,
    preserveLockChannel: n && Rt.size > 0
  }), pv(e.reason ?? "manual-lock"), { state: "locked" };
}
function Ht(e = {}) {
  return xv(e, { kind: e.reason === "unload" ? "unload" : "lock" });
}
function tn(e) {
  hs();
  const t = e ? lp(e) : void 0;
  if (t && wv(t), J.vmk)
    return {
      state: "unlocked",
      expiresAt: gr ?? void 0,
      ...J.freshSetup ? { freshSetup: !0 } : {}
    };
  if (t) {
    const n = J.wrapMeta !== null && zn(At(J.wrapMeta), At(t));
    J.freshSetup && !n && (J.freshSetup = !1), J.wrapMeta = t, J.scopeId = kp(t);
  }
  return J.wrapMeta ? { state: "locked" } : { state: "needs-setup" };
}
function xp(e) {
  const t = lp(e), n = kp(t), r = J.wrapMeta !== null && zn(At(J.wrapMeta), At(t));
  return wv(t), J.freshSetup && !r && (J.freshSetup = !1), J.vmk && !r && xv({ broadcast: !1, reason: "manual-lock" }, { kind: "root-switch", wrapMeta: t }), J.wrapMeta = t, J.scopeId = n, { wrapMeta: t, scopeId: n };
}
function lI() {
  Ht({ broadcast: !1, reason: "unload" }), Xo();
}
const yc = "Avibe Vault", Dy = "avibe-vault";
function Gi(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function Xt(e) {
  const t = new ArrayBuffer(e.byteLength);
  return new Uint8Array(t).set(e), t;
}
function Sv() {
  return Xt(crypto.getRandomValues(new Uint8Array(32)));
}
function _v(e) {
  try {
    return W(e);
  } catch {
    return null;
  }
}
function hl(e, t) {
  if (e instanceof ArrayBuffer || ArrayBuffer.isView(e))
    return Xt(pa(e));
  if (typeof e == "string") {
    const n = _v(e);
    return Xt(n ?? new TextEncoder().encode(e));
  }
  if (Array.isArray(e))
    return Xt(Uint8Array.from(e));
  throw new Error("webauthn bytes are missing");
}
function Wl(e) {
  if (typeof e != "object" || e === null || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null)
    throw new Error("invalid webauthn creation options object");
  return e;
}
function uI(e) {
  if (typeof e != "string" || e.length === 0 || e.length > 88 || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(e) || /[+/]/.test(e) && /[-_]/.test(e))
    throw new Error("invalid webauthn user.id encoding");
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = _v(t);
  if (!n || n.byteLength === 0 || n.byteLength > 64)
    throw new Error("webauthn user.id must be 1-64 bytes");
  const r = Q(n);
  if (t !== r && t !== r.replace(/=+$/, ""))
    throw new Error("invalid webauthn user.id encoding");
  return Xt(n);
}
function fI(e) {
  const t = hl(e);
  if (t.byteLength === 0 || t.byteLength > 64)
    throw new Error("vault user handle must be 1-64 bytes");
  return t;
}
function kd(e) {
  if (Array.isArray(e))
    return e.map((t) => {
      const n = Gi(t);
      if (!n || n.type !== "public-key")
        throw new Error("invalid WebAuthn credential descriptor");
      return {
        type: "public-key",
        id: hl(n.id),
        ...Array.isArray(n.transports) ? { transports: n.transports } : {}
      };
    });
}
function Fy(e) {
  return !Array.isArray(e) || e.length === 0 ? [
    { type: "public-key", alg: -7 },
    { type: "public-key", alg: -257 }
  ] : e.map((t) => {
    const n = Gi(t);
    if (!n || n.type !== "public-key" || typeof n.alg != "number")
      throw new Error("invalid WebAuthn pubKeyCredParams");
    return { type: "public-key", alg: n.alg };
  });
}
function jy(e) {
  return {
    ...Gi(e) ?? {},
    residentKey: "required",
    userVerification: "required"
  };
}
function Vy(e) {
  if (e === "none" || e === "indirect" || e === "direct" || e === "enterprise") return e;
}
function Wy(e, t) {
  const n = Gi(e) ?? {}, r = Gi(n.prf) ?? {};
  return {
    ...n,
    prf: t ? { ...r, eval: { first: Xt(t) } } : r
  };
}
function Ze() {
  return window.location.hostname;
}
function Sp(e) {
  const t = e.authzCreationOptions === void 0 ? void 0 : Wl(e.authzCreationOptions), n = t && Object.prototype.hasOwnProperty.call(t, "webauthn") ? Wl(t.webauthn) : t, r = typeof t?.challenge_id == "string" ? t.challenge_id : void 0, i = Gi(n?.rp), o = typeof i?.id == "string" ? i.id : void 0;
  if (o && o !== e.rpId)
    throw new Error("webauthn rp_id does not match sandbox host");
  if (!n)
    return {
      options: {
        rp: { name: yc, id: e.rpId },
        user: {
          id: fI(e.vaultUserHandle),
          name: e.vaultUserHandle || Dy,
          displayName: e.displayName || yc
        },
        challenge: Sv(),
        pubKeyCredParams: Fy(void 0),
        authenticatorSelection: jy(void 0),
        extensions: Wy(void 0, e.prfSalt)
      }
    };
  const a = Wl(n.user);
  return {
    options: {
      rp: {
        name: typeof i?.name == "string" ? i.name : yc,
        id: e.rpId
      },
      user: {
        id: uI(a.id),
        name: typeof a.name == "string" ? a.name : e.vaultUserHandle || Dy,
        displayName: typeof a.displayName == "string" ? a.displayName : e.displayName || yc
      },
      challenge: hl(n.challenge),
      pubKeyCredParams: Fy(n.pubKeyCredParams),
      authenticatorSelection: jy(n.authenticatorSelection),
      extensions: Wy(n.extensions, e.prfSalt),
      ...kd(n.excludeCredentials) ? { excludeCredentials: kd(n.excludeCredentials) } : {},
      ...typeof n.timeout == "number" ? { timeout: n.timeout } : {},
      ...Vy(n.attestation) ? { attestation: Vy(n.attestation) } : {}
    },
    ...r ? { challengeId: r } : {}
  };
}
function _p(e, t) {
  try {
    const n = W(e), r = W(t);
    return n.byteLength > 0 && re(n, r);
  } catch {
    return !1;
  }
}
function pI(e) {
  if (!e || !(e.prfSalt instanceof Uint8Array) || e.prfSalt.byteLength !== 32) return !1;
  if (e.credentialId !== void 0) {
    if (typeof e.credentialId != "string" || e.credentialId.length === 0) return !1;
    try {
      if (W(e.credentialId).byteLength === 0) return !1;
    } catch {
      return !1;
    }
  }
  return !0;
}
function Av(e, t) {
  const n = e.filter(pI);
  if (n.length === 0) throw new Error("passkey-not-configured");
  if (t !== void 0) {
    const a = n.find(
      (s) => s.credentialId !== void 0 && _p(s.credentialId, t)
    );
    if (!a)
      throw new Error("passkey-preferred-credential-not-found");
    return {
      prfSalt: a.prfSalt,
      allowCredentials: [
        {
          type: "public-key",
          id: Xt(W(a.credentialId))
        }
      ]
    };
  }
  const r = n[0].prfSalt, i = [], o = [];
  for (const a of n) {
    if (!re(a.prfSalt, r) || !a.credentialId) continue;
    const s = W(a.credentialId);
    i.some((c) => re(c, s)) || (i.push(s), o.push({
      type: "public-key",
      id: Xt(s)
    }));
  }
  return {
    prfSalt: r,
    ...o.length > 0 ? { allowCredentials: o } : {}
  };
}
function hI(e, t, n) {
  const r = {
    challenge: Xt(n),
    rpId: t,
    userVerification: "required"
  }, i = e.filter((o) => o.credentialId).map((o) => ({ type: "public-key", id: Xt(W(o.credentialId)) }));
  return i.length > 0 && (r.allowCredentials = i), r;
}
function yI(e, t = Ze()) {
  const n = Gi(e);
  if (!n) throw new Error("webauthn assertion options are missing");
  const r = typeof n.rpId == "string" ? n.rpId : typeof n.rp_id == "string" ? n.rp_id : void 0;
  if (r && r !== t)
    throw new Error("webauthn rpId does not match sandbox host");
  return {
    challenge: hl(n.challenge),
    rpId: t,
    userVerification: "required",
    ...kd(n.allowCredentials) ? { allowCredentials: kd(n.allowCredentials) } : {},
    ...typeof n.timeout == "number" ? { timeout: n.timeout } : {}
  };
}
function Ap(e, t) {
  return {
    publicKey: e,
    ...t ? { signal: t } : {}
  };
}
function Ev(e) {
  return {
    id: e.id,
    rawId: Q(e.rawId),
    type: e.type
  };
}
function Iv(e) {
  const t = e.response, n = typeof t.getTransports == "function" ? t.getTransports() : [];
  return {
    ...Ev(e),
    response: {
      clientDataJSON: Q(t.clientDataJSON),
      attestationObject: Q(t.attestationObject),
      transports: n
    }
  };
}
function ya(e) {
  const t = e.response;
  return {
    ...Ev(e),
    response: {
      clientDataJSON: Q(t.clientDataJSON),
      authenticatorData: Q(t.authenticatorData),
      signature: Q(t.signature),
      userHandle: t.userHandle ? Q(t.userHandle) : null
    }
  };
}
function Pv(e) {
  const n = (typeof e?.getClientExtensionResults == "function" ? e.getClientExtensionResults() : void 0)?.prf?.results?.first;
  if (!n) return null;
  const r = pa(n, "passkey PRF output");
  return r.byteLength === 0 ? null : r;
}
function Cv(e) {
  const t = Pv(e);
  if (!t) throw new Error("passkey-prf-unavailable");
  return t;
}
const wI = /^[0-9a-f]{64}$/;
function zc(e, t, n, r) {
  if (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e))
    throw new y("invalid_payload", `${r} must be canonical base64`);
  const i = W(e);
  if (i.byteLength < t || i.byteLength > n || Q(i) !== e)
    throw new y("invalid_payload", `${r} length or padding is invalid`);
  return i;
}
function Wu(e, t) {
  if (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null)
    throw new y("invalid_payload", `${t} must be a plain object`);
  return e;
}
function xd(e, t) {
  const n = Wu(e, "prfProbe"), r = Object.keys(n), i = ["probeSalt", "expectedByCredential"], o = ["probeSalt", "expectedByCredential", "vmkPrfSalt"];
  if (i.some((f) => !Object.hasOwn(n, f)) || r.some((f) => !o.includes(f)))
    throw new y("invalid_payload", "prfProbe has missing or unexpected fields");
  const a = zc(n.probeSalt, 32, 32, "prfProbe.probeSalt");
  let s;
  n.vmkPrfSalt !== void 0 && (s = zc(n.vmkPrfSalt, 32, 32, "prfProbe.vmkPrfSalt"));
  let c;
  try {
    c = Yb(a, s);
  } catch {
    throw new y("invalid_payload", "prfProbe salt collides with VMK PRF salt");
  } finally {
    a.fill(0), s?.fill(0), c?.fill(0);
  }
  const d = Wu(n.expectedByCredential, "prfProbe.expectedByCredential"), l = Object.entries(d);
  if (l.length > 32)
    throw new y("invalid_payload", "prfProbe.expectedByCredential exceeds bound");
  const u = {};
  for (const [f, p] of l) {
    if (zc(f, 1, 1023, "prfProbe credentialId"), !t.some((h) => _p(h, f)))
      throw new y("invalid_payload", "prfProbe credentialId is not in authorized factors");
    if (typeof p != "string" || !wI.test(p))
      throw new y("invalid_payload", "prfProbe fingerprint must be 64 lowercase hex characters");
    u[f] = p;
  }
  return {
    probeSalt: n.probeSalt,
    expectedByCredential: u,
    ...n.vmkPrfSalt !== void 0 ? { vmkPrfSalt: n.vmkPrfSalt } : {}
  };
}
function Tv(e) {
  return Yb(
    W(e.probeSalt),
    e.vmkPrfSalt ? W(e.vmkPrfSalt) : void 0
  );
}
function Ov(e, t, n, r) {
  const i = Bv(e) ?? Zi(t).authFlags;
  if (i?.uv === !1)
    throw new y("passkey_uv_missing", void 0, !1, {
      auth_flags: i,
      factor_match: "matched"
    });
  const o = Object.entries(n.expectedByCredential).find(
    ([c]) => _p(c, t.rawId)
  );
  if (!o)
    return { status: "skipped", credentialId: t.rawId };
  const a = Pv(e);
  return a ? { status: wE(o[1], t.rawId, r, a) ? "matched" : "drifted", credentialId: t.rawId } : { status: "unavailable", credentialId: t.rawId };
}
function gI(e) {
  const t = Wu(e, "prfProbeResult");
  if (Object.keys(t).length !== 2 || !Object.hasOwn(t, "status") || !Object.hasOwn(t, "credentialId"))
    throw new y("authorization_result_invalid", "prfProbe result shape is invalid");
  const { status: n, credentialId: r } = t;
  if (n !== "matched" && n !== "drifted" && n !== "unavailable" && n !== "skipped")
    throw new y("authorization_result_invalid", "prfProbe status is invalid");
  return zc(r, 1, 1023, "prfProbeResult.credentialId"), { status: n, credentialId: r };
}
function Rv(e) {
  if (e.byteLength < 33) return;
  const t = e[32];
  return { up: (t & 1) !== 0, uv: (t & 4) !== 0, be: (t & 8) !== 0, bs: (t & 16) !== 0 };
}
function Bv(e) {
  try {
    const t = e.response.authenticatorData;
    return !(t instanceof ArrayBuffer) && !ArrayBuffer.isView(t) ? void 0 : Rv(pa(t));
  } catch {
    return;
  }
}
function Zi(e) {
  const t = e.rawId;
  try {
    const n = e.response.authenticatorData, r = typeof n == "string" ? Rv(W(n)) : void 0;
    return { credentialId: t, ...r ? { authFlags: r, uv: r.uv } : {} };
  } catch {
    return { credentialId: t };
  }
}
async function Jo(e, t, n, r) {
  const i = Av(e, r), o = {
    challenge: Sv(),
    rpId: t,
    userVerification: "required",
    extensions: sl(i.prfSalt),
    ...i.allowCredentials ? { allowCredentials: i.allowCredentials } : {}
  }, a = await navigator.credentials.get(
    Ap(o, n)
  );
  if (!a) throw new Error("passkey-cancelled");
  const s = Cv(a);
  try {
    const c = Q(a.rawId), d = Bv(a);
    return {
      prfOutput: s,
      prfSalt: i.prfSalt,
      credentialId: c,
      ...d ? { authFlags: d, uv: d.uv } : {}
    };
  } catch (c) {
    throw s.fill(0), c;
  }
}
async function Sd(e, t, n, r, i, o) {
  const a = Av(e, o), s = {
    challenge: Xt(n),
    rpId: t,
    userVerification: "required",
    extensions: sl(a.prfSalt),
    ...a.allowCredentials ? { allowCredentials: a.allowCredentials } : {}
  };
  i !== void 0 && (s.timeout = i);
  const c = await navigator.credentials.get(
    Ap(s, r)
  );
  if (!c) throw new Error("passkey-cancelled");
  const d = ya(c);
  return {
    prfOutput: Cv(c),
    prfSalt: a.prfSalt,
    ...Zi(d),
    assertion: d
  };
}
async function mI(e, t, n, r) {
  const i = Ap(hI(e, t, n), r);
  let o;
  try {
    o = await navigator.credentials.get(i);
  } catch (a) {
    throw new Error(Bo(a) ? "passkey-cancelled" : "passkey-verification-failed");
  }
  if (!o) throw new Error("passkey-cancelled");
}
async function bI(e) {
  const t = await navigator.credentials.get({
    publicKey: yI(e)
  });
  if (!t) throw new Error("passkey-cancelled");
  return ya(t);
}
const vI = /ancestor|not the same as its|cross-?origin|different origin/i;
function Ep(e) {
  return typeof e?.name == "string" ? e.name : "";
}
function kI(e) {
  return e instanceof Error || typeof e?.message == "string" ? e.message : typeof e == "string" ? e : "";
}
function Kv(e) {
  const t = Ep(e);
  return t === "SecurityError" || t === "NotSupportedError" || vI.test(kI(e));
}
function Bo(e) {
  return Ep(e) === "NotAllowedError" && !Kv(e);
}
function $v(e) {
  return Ep(e) === "InvalidStateError";
}
function Ip(e) {
  const { options: t, challengeId: n } = Sp(e);
  return navigator.credentials.create({
    publicKey: t
  }).then((i) => {
    if (!i) throw new Error("passkey-cancelled");
    const o = Q(i.rawId), a = Iv(i), s = e.authzCreationOptions !== void 0;
    return {
      credentialId: o,
      ...s ? { authzRegistration: n ? { challenge_id: n, credential: a } : a } : {}
    };
  });
}
class Nc extends y {
  createdCredentialId;
  constructor(t) {
    super("passkey_prf_unavailable", "passkey-prf-unavailable"), this.name = "PasskeyPrfUnavailableError", t && (this.createdCredentialId = t);
  }
}
class Uv extends y {
  fromInvalidState = !0;
  constructor() {
    super("passkey_same_store_blocked", "a passkey for this vault already exists in this authenticator"), this.name = "PasskeyInvalidStateError";
  }
}
function xI(e) {
  if (typeof e != "object" || e === null) return;
  const t = e.createdCredentialId;
  return typeof t == "string" && t.length > 0 ? t : void 0;
}
function SI(e) {
  return e instanceof Uv || typeof e == "object" && e !== null && e.fromInvalidState === !0 || $v(e);
}
function _I(e, t) {
  if (!t || t.length === 0) return;
  const n = [...e.excludeCredentials ?? []], r = n.map((i) => pa(i.id, "excludeCredentials.id"));
  for (const i of t)
    !(i instanceof Uint8Array) || i.byteLength === 0 || r.some((o) => re(o, i)) || (r.push(new Uint8Array(i)), n.push({ type: "public-key", id: Xt(i) }));
  n.length > 0 && (e.excludeCredentials = n);
}
async function qy(e) {
  const { options: t, challengeId: n } = Sp({
    rpId: e.rpId,
    vaultUserHandle: e.vaultUserHandle,
    displayName: e.displayName,
    authzCreationOptions: e.authzCreationOptions,
    prfSalt: e.prfSalt
  });
  _I(t, e.extraExcludeCredentialIds);
  let r;
  try {
    r = await navigator.credentials.create({
      publicKey: t,
      ...e.abortSignal ? { signal: e.abortSignal } : {}
    });
  } catch (d) {
    throw $v(d) ? new Uv() : d;
  }
  if (!r) throw new Error("passkey-cancelled");
  const i = Q(r.rawId);
  e.onCredentialCreated?.(i);
  const o = Iv(r), a = n ? { challenge_id: n, credential: o } : o, s = typeof r.getClientExtensionResults == "function" ? r.getClientExtensionResults() : void 0, c = s?.prf?.results?.first;
  if (c) {
    const d = pa(c, "passkey PRF output");
    if (d.byteLength === 0) throw new Nc(i);
    return { credentialId: i, authzRegistration: a, prfOutput: d, prfSalt: e.prfSalt };
  }
  if (s?.prf?.enabled === !1)
    throw new Nc(i);
  try {
    const d = await Jo([{ credentialId: i, prfSalt: e.prfSalt }], e.rpId, e.abortSignal);
    return { credentialId: i, authzRegistration: a, prfOutput: d.prfOutput, prfSalt: d.prfSalt };
  } catch (d) {
    throw d instanceof Error && d.message === "passkey-prf-unavailable" ? new Nc(i) : (d instanceof Error && (d.createdCredentialId = i), d);
  }
}
const qu = {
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
    "passkeyTwoKeys.step": "Step {{step}} of 3",
    "passkeyTwoKeys.back": "Back",
    "passkeyTwoKeys.close": "Close",
    "passkeyTwoKeys.addTitle": "Add a second passkey",
    "passkeyTwoKeys.addStep1Body": "Confirm with your existing passkey first, then create a second one in a separate place. Your existing entries stay untouched.",
    "passkeyTwoKeys.addStep1Separate": "Save it in a separate place such as {{suggested}}; two passkeys in {{taken}} do not count as a backup.",
    "passkeyTwoKeys.addStep1SeparateUnknown": "Save it in a place separate from your existing passkey; two passkeys in the same place do not count as a backup.",
    "passkeyTwoKeys.addStep1Confirm": "Confirm with existing passkey",
    "passkeyTwoKeys.otherPlacesSummary": "No 1Password? Where else can I save it?",
    "passkeyTwoKeys.otherPlacesHardwareLead": "Hardware security key",
    "passkeyTwoKeys.otherPlacesHardwareNote": " (currently supported in Chrome only)",
    "passkeyTwoKeys.otherPlacesOtherLead": "Other password managers work too",
    "passkeyTwoKeys.otherPlacesOtherNote": " — if one is not supported we will tell you right away, and your existing key stays untouched.",
    "passkeyTwoKeys.addStep2Title": "Create the second passkey elsewhere",
    "passkeyTwoKeys.addStep2Confirm": "Create second passkey",
    "passkeyTwoKeys.putElsewhereAppleDesktop": "Save it in a separate place such as 1Password, not in Apple Passwords.",
    "passkeyTwoKeys.putElsewhereApplePhone": "If the system sheet defaults to Apple Passwords, tap Other Options and choose 1Password.",
    "passkeyTwoKeys.putElsewhereOther": "Save it in a separate place such as Apple Passwords, not in {{taken}}.",
    "passkeyTwoKeys.putElsewhereUnknown": "Save it in a place separate from your existing passkey.",
    "passkeyTwoKeys.refusedSamePlaceAdd": "This passkey was also saved in {{taken}}, the same place as the first one, so it was not added to your vault. Choose another place and try again.",
    "passkeyTwoKeys.refusedSamePlaceReplace": "This passkey was also saved in {{taken}}, the same place as your other passkey, so it was not added to your vault. Choose another place and try again.",
    "passkeyTwoKeys.refusedHeld": "A passkey already exists in that place, so none was created. Choose another place and try again.",
    "passkeyTwoKeys.refusedLeftBehind": "An extra passkey created today will appear in {{place}}, and leaving it there is harmless. Do not delete it yet so you do not delete the original one by mistake.",
    "passkeyTwoKeys.refusedUnsupported": "A passkey saved here cannot open Protected entries, so it was not added to your vault. Choose another place and try again.",
    "passkeyTwoKeys.refusedUnsupportedAside": "An extra passkey created today will appear there, and leaving it there is harmless. Do not delete it yet so you do not delete the original one by mistake.",
    "passkeyTwoKeys.legacyAppleErrorAdd": "Where the first passkey is stored was not recorded, so it may also be in Apple Passwords; this one was not added to your vault. Save it in a different place.",
    "passkeyTwoKeys.legacyAppleErrorReplace": "Where the other passkey is stored was not recorded, so it may also be in Apple Passwords; this one was not added to your vault. Save it in a different place.",
    "passkeyTwoKeys.legacyAppleHintAdd": "If unsure, open Passwords and search for avibe: if there is more than one, the first passkey is likely there too.",
    "passkeyTwoKeys.legacyAppleHintReplace": "If unsure, open Passwords and search for avibe: if there is more than one, the other passkey is likely there too.",
    "passkeyTwoKeys.legacyAppleConfirmAdd": "The first passkey is not in Apple Passwords — save it here",
    "passkeyTwoKeys.legacyAppleConfirmReplace": "The other passkey is not in Apple Passwords — save it here",
    "passkeyTwoKeys.preparingTitle": "Test the new passkey",
    "passkeyTwoKeys.preparingBusy": "Preparing test unlock…",
    "passkeyTwoKeys.addStep3Title": "Test the new passkey",
    "passkeyTwoKeys.addStep3BodyPlace": "Test once to confirm this new passkey ({{place}}) opens your vault. Once it succeeds, both passkeys work; if it fails, nothing changes.",
    "passkeyTwoKeys.addStep3Body": "Test once to confirm this new passkey opens your vault. Once it succeeds, both passkeys work; if it fails, nothing changes.",
    "passkeyTwoKeys.addStep3Failed": "That test did not open the vault, so nothing changed. You can try again.",
    "passkeyTwoKeys.step3Confirm": "Test with new passkey",
    "passkeyTwoKeys.replaceTitle": "Replace passkey",
    "passkeyTwoKeys.replaceStep1Lead": "This will replace {{oldKey}} and re-encrypt your Protected entries.",
    "passkeyTwoKeys.replaceStep1BodyTwo": "First confirm with the other passkey ({{otherShort}}), then create a new one. Once the new one opens your vault, the old one stops working immediately; cancelling partway changes nothing.",
    "passkeyTwoKeys.replaceStep1BodyOne": "First confirm with it, then create a new one. Once the new one opens your vault, the old one stops working immediately; cancelling partway changes nothing.",
    "passkeyTwoKeys.replaceStep1BackupNote": "After replacement, the old passkey can no longer open your current vault; however, earlier backups cannot be wiped, so anyone who has an old backup and the old passkey can still open it.",
    "passkeyTwoKeys.replaceStep1ConfirmTwo": "Confirm with {{otherShort}}",
    "passkeyTwoKeys.replaceStep1ConfirmOne": "Confirm with existing passkey",
    "passkeyTwoKeys.replaceStep2Title": "Create a new passkey",
    "passkeyTwoKeys.replaceStep2OnlyWhere": "You can save it in the same place as the old one or choose another place.",
    "passkeyTwoKeys.replaceStep2OtherWhere": "Save it in a place separate from {{taken}}.",
    "passkeyTwoKeys.replaceStep2Confirm": "Create new passkey",
    "passkeyTwoKeys.replaceStep2RevokeLink": "No new device handy — revoke the old one first",
    "passkeyTwoKeys.revokeTitle": "Revoke the old passkey first",
    "passkeyTwoKeys.revokeLead": "After you confirm, Protected entries will be re-encrypted and {{oldKey}} will be revoked immediately.",
    "passkeyTwoKeys.revokeBody": "Only {{otherKey}} will remain. Add a second passkey again soon as a backup.",
    "passkeyTwoKeys.revokeConfirm": "Confirm and revoke old passkey",
    "passkeyTwoKeys.replaceStep3Body": "Test once to confirm the new passkey opens your vault. Once it succeeds, Protected entries are re-encrypted and the old passkey is deactivated immediately.",
    "passkeyTwoKeys.reencryptingBusy": "Re-encrypting Protected entries. Keep this window open.",
    "passkeyTwoKeys.expiredUnknownTitle": "Time is up",
    "passkeyTwoKeys.expiredUnknownBodyAdd": "Could not confirm the add result right now. Keep both the old and new passkeys for now and check again later.",
    "passkeyTwoKeys.expiredUnknownBodyReplace": "Could not confirm the replacement result right now. Keep both the old and new passkeys for now and check again later.",
    "passkeyTwoKeys.expiredTitle": "Time is up — nothing changed",
    "passkeyTwoKeys.expiredBody": "These steps must finish within 5 minutes. Your existing passkeys still work as usual; close this window and start over.",
    "passkeyTwoKeys.expiredMadeAside": "The passkey created today was not used. Leaving it there is harmless; do not delete it yet.",
    "passkeyTwoKeys.otherKeyTitle": "{{failedName}} can no longer open Protected",
    "passkeyTwoKeys.otherKeyBody": "Verification succeeded, but it can no longer open Protected entries because it returned a different key. Your entries are intact and the other passkey can open them.",
    "passkeyTwoKeys.otherKeyConfirm": "Continue with {{otherShort}}",
    "passkeyTwoKeys.noneOpenTitle": "Neither passkey can open Protected",
    "passkeyTwoKeys.noneOpenOnlyTitle": "This passkey can no longer open Protected",
    "passkeyTwoKeys.noneOpenBody": "Your entries are intact. Try again on another device you have used before — it may still open them.",
    "passkeyTwoKeys.noneOpenKeep": "Do not delete any passkey yet.",
    "passkeyTwoKeys.tryAgain": "Try again",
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
    "passkeyTwoKeys.step": "第 {{step}} 步，共 3 步",
    "passkeyTwoKeys.back": "返回",
    "passkeyTwoKeys.close": "关闭",
    "passkeyTwoKeys.addTitle": "添加第二把通行密钥",
    "passkeyTwoKeys.addStep1Body": "先用现有的通行密钥确认，再在另一个位置创建第二把。现有的条目不受影响。",
    "passkeyTwoKeys.addStep1Separate": "请存到{{suggested}}等与现有钥匙分开的地方；两把都在{{taken}}里不算备份。",
    "passkeyTwoKeys.addStep1SeparateUnknown": "请存到与现有钥匙分开的地方；两把在同一个位置不算备份。",
    "passkeyTwoKeys.addStep1Confirm": "用现有通行密钥确认",
    "passkeyTwoKeys.otherPlacesSummary": "没有 1Password，还能存到哪里？",
    "passkeyTwoKeys.otherPlacesHardwareLead": "硬件安全密钥",
    "passkeyTwoKeys.otherPlacesHardwareNote": "（目前只能在 Chrome 里用）",
    "passkeyTwoKeys.otherPlacesOtherLead": "别的密码管理器也能试",
    "passkeyTwoKeys.otherPlacesOtherNote": "，不行会当场告诉你，原来的不受影响。",
    "passkeyTwoKeys.addStep2Title": "在另一个位置创建第二把",
    "passkeyTwoKeys.addStep2Confirm": "创建第二把通行密钥",
    "passkeyTwoKeys.putElsewhereAppleDesktop": "请存到 1Password 等分开的地方，不要存进苹果「密码」。",
    "passkeyTwoKeys.putElsewhereApplePhone": "系统卡片若默认选了苹果「密码」，点「其他选项」改选 1Password。",
    "passkeyTwoKeys.putElsewhereOther": "请存到苹果「密码」等分开的地方，不要存进{{taken}}。",
    "passkeyTwoKeys.putElsewhereUnknown": "请存到与现有钥匙分开的地方。",
    "passkeyTwoKeys.refusedSamePlaceAdd": "这把也存在{{taken}}里，和第一把是同一个位置，没有加到保险库里。请选别的位置再试一次。",
    "passkeyTwoKeys.refusedSamePlaceReplace": "这把也存在{{taken}}里，和另一把是同一个位置，没有加到保险库里。请选别的位置再试一次。",
    "passkeyTwoKeys.refusedHeld": "这个位置已经有一把了，没有再建。请选别的位置再试一次。",
    "passkeyTwoKeys.refusedLeftBehind": "{{place}}里会多出今天建的这把，留着不碍事。先别去删，免得删错原来那把。",
    "passkeyTwoKeys.refusedUnsupported": "存在这个位置的通行密钥打不开保护档，没有加到保险库里。请选别的位置再试一次。",
    "passkeyTwoKeys.refusedUnsupportedAside": "那个位置里会多出今天建的这把，留着不碍事。先别去删，免得删错原来那把。",
    "passkeyTwoKeys.legacyAppleErrorAdd": "第一把存在哪里没有记录，它可能也在苹果「密码」里，所以这把没有加到保险库里。请把这把存到别的地方。",
    "passkeyTwoKeys.legacyAppleErrorReplace": "另一把存在哪里没有记录，它可能也在苹果「密码」里，所以这把没有加到保险库里。请把这把存到别的地方。",
    "passkeyTwoKeys.legacyAppleHintAdd": "拿不准就打开「密码」搜 avibe：不止一把，第一把多半就在里面。",
    "passkeyTwoKeys.legacyAppleHintReplace": "拿不准就打开「密码」搜 avibe：不止一把，另一把多半就在里面。",
    "passkeyTwoKeys.legacyAppleConfirmAdd": "第一把不在苹果「密码」里，就存这里",
    "passkeyTwoKeys.legacyAppleConfirmReplace": "另一把不在苹果「密码」里，就存这里",
    "passkeyTwoKeys.preparingTitle": "用新通行密钥试开",
    "passkeyTwoKeys.preparingBusy": "正在准备试开…",
    "passkeyTwoKeys.addStep3Title": "用新通行密钥试开",
    "passkeyTwoKeys.addStep3BodyPlace": "试开一次确认这把新钥匙（{{place}}）真能打开。试开通过后两把同时可用；没通过不会改动现有设置。",
    "passkeyTwoKeys.addStep3Body": "试开一次确认这把新钥匙真能打开。试开通过后两把同时可用；没通过不会改动现有设置。",
    "passkeyTwoKeys.addStep3Failed": "这一次没能打开，现有设置没有改动。可以再试一次。",
    "passkeyTwoKeys.step3Confirm": "用新通行密钥试开",
    "passkeyTwoKeys.replaceTitle": "更换通行密钥",
    "passkeyTwoKeys.replaceStep1Lead": "将换掉{{oldKey}}，保护档会重新加密。",
    "passkeyTwoKeys.replaceStep1BodyTwo": "先用另一把（{{otherShort}}）确认，再创建新的；新的试开成功后，旧的立刻停用，中途取消不会改动现有保险库。",
    "passkeyTwoKeys.replaceStep1BodyOne": "先用它确认，再创建新的；新的试开成功后，旧的立刻停用，中途取消不会改动现有保险库。",
    "passkeyTwoKeys.replaceStep1BackupNote": "换完后旧通行密钥再也打不开现在的保险库；但更早的备份抹不掉，谁拿到旧备份和旧通行密钥，里面的内容他仍能打开。",
    "passkeyTwoKeys.replaceStep1ConfirmTwo": "用{{otherShort}}确认",
    "passkeyTwoKeys.replaceStep1ConfirmOne": "用现有通行密钥确认",
    "passkeyTwoKeys.replaceStep2Title": "创建新的通行密钥",
    "passkeyTwoKeys.replaceStep2OnlyWhere": "可以和旧的存在同一个位置，也可以换个地方。",
    "passkeyTwoKeys.replaceStep2OtherWhere": "请保存到与{{taken}}分开的地方。",
    "passkeyTwoKeys.replaceStep2Confirm": "创建新的通行密钥",
    "passkeyTwoKeys.replaceStep2RevokeLink": "手边没有新的，先让旧的作废",
    "passkeyTwoKeys.revokeTitle": "先让旧的作废",
    "passkeyTwoKeys.revokeLead": "确认后保护档会重新加密，{{oldKey}}立刻作废。",
    "passkeyTwoKeys.revokeBody": "之后只剩{{otherKey}}这一把，建议尽快再加一把作备份。",
    "passkeyTwoKeys.revokeConfirm": "确认作废旧钥匙",
    "passkeyTwoKeys.replaceStep3Body": "试开一次确认新钥匙能打开；通过后保护档会重新加密，旧的立刻停用。",
    "passkeyTwoKeys.reencryptingBusy": "正在重新加密保护档，请保持这个窗口打开。",
    "passkeyTwoKeys.expiredUnknownTitle": "时间到了",
    "passkeyTwoKeys.expiredUnknownBodyAdd": "暂时无法确认添加结果。请先保留新旧两个通行密钥，稍后重新确认。",
    "passkeyTwoKeys.expiredUnknownBodyReplace": "暂时无法确认更换结果。请先保留新旧两个通行密钥，稍后重新确认。",
    "passkeyTwoKeys.expiredTitle": "时间到了，保险库没有改动",
    "passkeyTwoKeys.expiredBody": "这几步要在 5 分钟内做完。现有的通行密钥照常能用，关掉这个窗口再从头来一次就好。",
    "passkeyTwoKeys.expiredMadeAside": "今天建的那把没有用上，留着不碍事，先别去删。",
    "passkeyTwoKeys.otherKeyTitle": "{{failedName}}打不开保护档了",
    "passkeyTwoKeys.otherKeyBody": "验证通过了，但它打不开保护档了：它给的钥匙和原来不一样。条目都在，用另一把就能打开。",
    "passkeyTwoKeys.otherKeyConfirm": "改用{{otherShort}}继续",
    "passkeyTwoKeys.noneOpenTitle": "两把通行密钥都打不开保护档",
    "passkeyTwoKeys.noneOpenOnlyTitle": "这把通行密钥打不开保护档了",
    "passkeyTwoKeys.noneOpenBody": "条目都还在。换一台以前用过的设备再试：它可能还打得开。",
    "passkeyTwoKeys.noneOpenKeep": "先别删任何一把通行密钥。",
    "passkeyTwoKeys.tryAgain": "再试一次",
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
let _d = "en";
function AI(e) {
  return e === "zh" ? "zh" : "en";
}
function EI(e) {
  const t = AI(e);
  return t === _d ? !1 : (_d = t, !0);
}
function wa() {
  return _d;
}
function II(e) {
  return typeof e == "string" && Object.hasOwn(qu.en, e);
}
function te(e, t = {}) {
  const n = qu[_d], r = qu.en;
  return (n[e] ?? r[e] ?? e).replace(/\{\{(\w+)\}\}/g, (o, a) => String(t[a] ?? ""));
}
function PI(e) {
  return JSON.stringify(e ?? {});
}
function Gy(e) {
  if (!e) return {};
  try {
    const t = JSON.parse(e);
    return typeof t == "object" && t !== null ? t : {};
  } catch {
    return {};
  }
}
function le(e, t, n) {
  e.dataset.i18nKey = t, e.dataset.i18nParams = PI(n), e.textContent = te(t, n);
}
function Be(e, t) {
  delete e.dataset.i18nKey, delete e.dataset.i18nParams, e.textContent = t;
}
function CI(e = document) {
  e.querySelectorAll("[data-i18n-key]").forEach((t) => {
    const n = t.dataset.i18nKey;
    n && (t.textContent = te(n, Gy(t.dataset.i18nParams)));
  }), e.querySelectorAll("[data-i18n-placeholder-key]").forEach((t) => {
    const n = t.dataset.i18nPlaceholderKey;
    n && (t.placeholder = te(n, Gy(t.dataset.i18nPlaceholderParams)));
  });
}
function Hv(e) {
  return {
    title: "policyDowngrade.title",
    subtitle: { text: e.target.name },
    confirmLabel: "policyDowngrade.confirm",
    policyDowngrade: e
  };
}
function Hn(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
function Ft(e, t, n = "mono") {
  const r = Hn("div", "review-field"), i = Hn("span", "review-label");
  le(i, e);
  const o = Hn("div", "review-value"), a = Hn("span", n === "word" ? "review-word" : "review-mono");
  return typeof t == "string" ? Be(a, t) : le(a, t.key, t.params), o.append(a), r.append(i, o), r;
}
function wc(e, t) {
  const n = Hn("p", t);
  return le(n, e), n;
}
function TI(e, t) {
  Be(e, "");
  const { target: n } = t, r = Hn("div", "review policy-downgrade-review");
  r.append(n.protection === "standard" ? wc("policyDowngrade.standardWarning", "review-warning") : wc("policyDowngrade.protectedNotice", "review-info"));
  const i = Hn("div", "review-summary");
  i.append(
    Ft("policyDowngrade.setting", { key: "policyDowngrade.settingValue" }, "word"),
    Ft("policyDowngrade.key", n.name),
    Ft("policyDowngrade.tier", { key: n.protection === "standard" ? "policyDowngrade.standard" : "policyDowngrade.protected" }, "word")
  ), n.account !== null && i.append(
    Ft("policyDowngrade.account", n.accountName !== null ? { key: "policyDowngrade.accountNamed", params: { index: n.account, name: n.accountName } } : { key: "policyDowngrade.accountUnnamed", params: { index: n.account } }, "word"),
    Ft("policyDowngrade.appliesTo", { key: "policyDowngrade.appliesToValue" }, "word")
  ), r.append(i, wc("policyDowngrade.onlyPolicy", "confirmation-note"));
  const o = Hn("details", "review-details"), a = Hn("summary", "review-details-toggle");
  le(a, "policyDowngrade.details");
  const s = Hn("div", "review-details-body"), c = [
    ["eth", "policyDowngrade.eth"],
    ["btc_legacy", "policyDowngrade.btcLegacy"],
    ["btc_segwit", "policyDowngrade.btcSegwit"],
    ["btc_taproot", "policyDowngrade.btcTaproot"],
    ["solana", "policyDowngrade.solana"]
  ];
  s.append(wc("policyDowngrade.serverFacts", "confirmation-note"));
  for (const [d, l] of c) {
    const u = n.addresses[d];
    u !== null ? s.append(Ft(l, u)) : n.signerKind === "hd-seed" && s.append(Ft(l, { key: "policyDowngrade.notUsed" }));
  }
  s.append(
    Ft("policyDowngrade.recordId", n.secretId),
    Ft("policyDowngrade.identity", n.identitySha256),
    Ft("policyDowngrade.revision", t.change.revision),
    Ft("policyDowngrade.expires", t.expiresAt),
    Ft("policyDowngrade.challengeId", t.challengeId)
  ), o.append(a, s), r.append(o), e.append(r);
}
const Lv = {
  sol: { symbol: "SOL", baseUnit: "lamports", decimals: 9 },
  eth: { symbol: "ETH", baseUnit: "wei", decimals: 18 },
  btc: { symbol: "BTC", baseUnit: "sats", decimals: 8 }
}, Pp = /^(?:0|[1-9][0-9]*)$/;
function zv(e, t) {
  if (t === 0) return e;
  const n = e.padStart(t + 1, "0"), r = n.slice(-t).replace(/0+$/, "");
  return `${n.slice(0, -t)}${r ? `.${r}` : ""}`;
}
function Zy(e, t, n) {
  const { symbol: r, baseUnit: i, decimals: o } = Lv[t];
  if (!Pp.test(e) || n === "base") return `${e} ${i}`;
  const a = `${zv(e, o)} ${r}`;
  return n === "symbol" ? a : `${a} (${e} ${i})`;
}
const OI = 253402300799n;
function RI(e) {
  if (!Pp.test(e) || e.length > 12 || BigInt(e) > OI) return null;
  const t = new Date(Number(e) * 1e3).toISOString(), n = t.slice(17, 19);
  return `${t.slice(0, 10)} ${t.slice(11, 16)}${n === "00" ? "" : `:${n}`} UTC`;
}
const Ad = 8, Ed = 6, Yy = 28;
function Xy(e, t) {
  if (!t || e.length <= Ad + Ed + 2) {
    const r = me("span", "review-mono");
    return Be(r, e), r;
  }
  const n = me("button", "review-mono review-elided");
  return n.type = "button", n.setAttribute("aria-expanded", "false"), n.title = e, Be(n, `${e.slice(0, Ad)}…${e.slice(-Ed)}`), n.addEventListener("click", () => {
    n.getAttribute("aria-expanded") !== "true" && (n.setAttribute("aria-expanded", "true"), Be(n, e));
  }), n;
}
function me(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
const BI = "http://www.w3.org/2000/svg";
function gc(e, t) {
  const n = document.createElementNS(BI, e);
  for (const [r, i] of Object.entries(t)) n.setAttribute(r, i);
  return n;
}
function Jy() {
  const e = gc("svg", {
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
    gc("path", { d: "M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" }),
    gc("path", { d: "M12 9v4.5" }),
    gc("path", { d: "M12 17h.01" })
  ), e;
}
function KI(e) {
  if (!e.notes?.length) return null;
  const t = me("span", "review-notes");
  for (const n of e.notes) {
    const r = me("span", "review-note");
    typeof n == "string" ? le(r, n) : le(r, n.key, { count: n.count }), t.append(r);
  }
  return t;
}
function ql(e, t = "review-label") {
  const n = me(e.heading ? "p" : "span", t), r = {
    ...e.index === void 0 ? {} : { index: e.index },
    ...e.name === void 0 ? {} : { name: e.name }
  };
  return le(n, e.label, Object.keys(r).length > 0 ? r : void 0), n;
}
function $I(e, t) {
  const n = me("button", "review-copy");
  return n.type = "button", le(n, "review.copy"), n.addEventListener("click", () => {
    const r = () => {
      window.getSelection()?.selectAllChildren(e), le(n, "review.copySelected");
    };
    let i;
    try {
      i = navigator.clipboard.writeText(t);
    } catch {
      r();
      return;
    }
    i.then(() => le(n, "review.copied"), r);
  }), n;
}
function mc(e, t = !1) {
  if (e.heading) return ql(e, "review-subheading");
  const n = me("div", e.raw ? "review-field review-field-raw" : "review-field"), r = KI(e);
  if (e.raw) {
    const c = me("div", "review-raw-head"), d = me("pre", "review-raw");
    return Be(d, e.value), c.append(ql(e)), r && c.append(r), c.append($I(d, e.value)), n.append(c, d), n;
  }
  const i = me("div", "review-value"), o = e.decimals !== void 0 && Pp.test(e.value) ? zv(e.value, e.decimals) : null, a = e.time ? RI(e.value) : null, s = t && e.shownAs ? 0 : e.native ? Zy(e.value, e.native, e.unit).length : o !== null || e.time ? Yy + 1 : t && e.elide && e.value.length > Ad + Ed + 2 ? Ad + Ed + 1 : e.value.length;
  if (t && e.to === void 0 && s + (e.secondary?.length ?? 0) <= Yy && n.classList.add("review-field-inline"), t && e.shownAs) {
    const c = me("span", "review-word");
    le(c, e.shownAs), i.append(c);
  } else if (e.native) {
    const c = me("span", "review-mono");
    Be(c, Zy(e.value, e.native, e.unit)), i.append(c);
  } else if (o !== null) {
    const c = me("span", "review-mono");
    Be(c, o);
    const d = me("span", "review-exact");
    le(d, "review.amount.baseUnitsDecimals", { value: e.value, count: e.decimals }), i.append(c, d);
  } else if (e.time) {
    const c = me("span", "review-mono");
    Be(c, a ?? e.value);
    const d = me("span", "review-exact");
    a === null ? le(d, "review.time.noDate") : le(d, "review.time.raw", { value: e.value }), i.append(c, d);
  } else
    i.append(Xy(e.value, t && e.elide === !0));
  if (e.secondary !== void 0) {
    const c = me("span", "review-mono review-secondary");
    Be(c, e.secondary), i.append(c);
  }
  if (e.to !== void 0) {
    const c = me("span", "review-arrow");
    Be(c, "→"), i.append(c, Xy(e.to, t));
  }
  return r && i.append(r), n.append(ql(e), i), n;
}
function Qy(e, t, n) {
  const r = me("section", "review-group"), i = me("h2", "review-group-title");
  return le(i, e, t === void 0 ? void 0 : { index: t }), r.append(i, ...n), r;
}
function UI(e, t, n = {}) {
  Be(e, "");
  const r = me("div", "review"), i = me("div", "review-heading"), o = me("p", "review-kind");
  if (le(o, t.kind), i.append(o), n.session) {
    const l = me("p", "review-session"), u = me("span", "review-session-label");
    le(u, "context.session");
    const f = me("span", "review-session-value");
    Be(f, n.session), l.append(u, f), i.append(l);
  }
  r.append(i);
  for (const l of t.warnings ?? []) {
    const u = me("p", "review-warning"), f = me("span", "review-warning-text");
    le(f, l), u.append(Jy(), f), r.append(u);
  }
  if (t.undecoded) {
    const l = me("p", "review-notice"), u = me("span", "review-notice-text");
    le(u, "sign.blindNotice"), l.append(Jy(), u), r.append(l);
  }
  const a = me("div", "review-summary");
  a.append(...t.summary.map((l) => mc(l, !0)), mc(t.signer, !0)), r.append(a);
  const s = me("details", "review-details"), c = me("summary", "review-details-toggle");
  le(c, "review.details");
  const d = me("div", "review-details-body");
  t.details.forEach((l, u) => {
    const f = l.fields.map((p) => mc(p));
    d.append(Qy(l.title, l.index, u === 0 ? [mc(t.signer), ...f] : f));
  }), n.rows && d.append(Qy("review.group.request", void 0, [n.rows])), s.append(c, d), r.append(s), e.append(r);
}
function nt(e) {
  throw new Error(`signing review is malformed: ${e}`);
}
function Id(e, t, n) {
  (typeof e != "object" || e === null || Array.isArray(e)) && nt(`${n} must be an object`);
  const r = e;
  for (const i of Object.keys(r)) t.includes(i) || nt(`${n}.${i} is not a review field`);
  return r;
}
function Bi(e, t, n) {
  return (!II(e) || !e.startsWith(`${t}.`)) && nt(`${n} must be a ${t} translation key`), e;
}
function Gu(e, t) {
  if (e !== void 0)
    return (typeof e != "number" || !Number.isSafeInteger(e) || e < 0) && nt(`${t} must be a non-negative integer`), e;
}
function Ba(e, t) {
  return Array.isArray(e) || nt(`${t} must be a list`), e;
}
const HI = 4096, LI = /^[A-Za-z_][A-Za-z0-9_]{0,63} \([a-z][a-z0-9[\]]{0,31}\)$/;
function Gl(e, t) {
  const n = Id(e, ["label", "index", "name", "value", "native", "unit", "decimals", "time", "to", "secondary", "elide", "shownAs", "notes", "raw", "heading"], t), r = Gu(n.index, `${t}.index`);
  n.name !== void 0 && (typeof n.name != "string" || (n.label === "review.field.typedField" ? n.name.length > HI : !LI.test(n.name))) && nt(`${t}.name is not a valid field name`), typeof n.value != "string" && nt(`${t}.value must be a string`), n.native !== void 0 && !Object.hasOwn(Lv, n.native) && nt(`${t}.native is not a native currency`), n.unit !== void 0 && (n.native === void 0 || n.unit !== "symbol" && n.unit !== "base") && nt(`${t}.unit is not a unit of its currency`), n.decimals !== void 0 && (typeof n.decimals != "number" || !Number.isInteger(n.decimals) || n.decimals < 0 || n.decimals > 255 || n.native !== void 0) && nt(`${t}.decimals must be an encoded decimal count`), n.time !== void 0 && (n.time !== "unix-seconds" || n.native !== void 0 || n.decimals !== void 0) && nt(`${t}.time is not a time form`), n.to !== void 0 && typeof n.to != "string" && nt(`${t}.to must be a string`), n.secondary !== void 0 && typeof n.secondary != "string" && nt(`${t}.secondary must be a string`), n.elide !== void 0 && typeof n.elide != "boolean" && nt(`${t}.elide must be a boolean`);
  const i = n.shownAs === void 0 ? void 0 : Bi(n.shownAs, "review.value", `${t}.shownAs`);
  n.raw !== void 0 && typeof n.raw != "boolean" && nt(`${t}.raw must be a boolean`), n.heading !== void 0 && typeof n.heading != "boolean" && nt(`${t}.heading must be a boolean`), n.heading && (n.value !== "" || n.native !== void 0 || n.decimals !== void 0 || n.time !== void 0 || n.notes !== void 0 || n.raw !== void 0 || n.to !== void 0 || n.secondary !== void 0 || n.elide !== void 0 || i !== void 0) && nt(`${t} is a heading and cannot carry a value`);
  const o = n.notes === void 0 ? void 0 : Ba(n.notes, `${t}.notes`).map((a, s) => {
    const c = `${t}.notes[${s}]`;
    if (typeof a == "string") return Bi(a, "review.note", c);
    const d = Id(a, ["key", "count"], c), l = Gu(d.count, `${c}.count`);
    return l === void 0 && nt(`${c}.count is required`), { key: Bi(d.key, "review.note", `${c}.key`), count: l };
  });
  return {
    label: Bi(n.label, "review.field", `${t}.label`),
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
function Nv(e) {
  const t = Id(e, ["kind", "signer", "summary", "undecoded", "warnings", "details"], "review");
  typeof t.undecoded != "boolean" && nt("review.undecoded must be a boolean");
  const n = t.warnings === void 0 ? void 0 : Ba(t.warnings, "review.warnings").map((r, i) => Bi(r, "review.warning", `review.warnings[${i}]`));
  return {
    kind: Bi(t.kind, "review.kind", "review.kind"),
    signer: Gl(t.signer, "review.signer"),
    summary: Ba(t.summary, "review.summary").map((r, i) => Gl(r, `review.summary[${i}]`)),
    undecoded: t.undecoded,
    ...n === void 0 ? {} : { warnings: n },
    details: Ba(t.details, "review.details").map((r, i) => {
      const o = `review.details[${i}]`, a = Id(r, ["title", "index", "fields"], o), s = Gu(a.index, `${o}.index`);
      return {
        title: Bi(a.title, "review.group", `${o}.title`),
        ...s === void 0 ? {} : { index: s },
        fields: Ba(a.fields, `${o}.fields`).map((c, d) => Gl(c, `${o}.fields[${d}]`))
      };
    })
  };
}
function Mv(e, t = {}) {
  return {
    title: "standardReveal.title",
    subtitle: { text: "" },
    confirmLabel: "standardReveal.confirm",
    standardReveal: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function zI(e, t) {
  Be(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  if (r.className = "compact-secret-name", Be(r, t.target.name), n.append(r), t.target.fields.length > 1 || t.target.fields.length === 1 && t.target.fields[0] !== "value") {
    const o = document.createElement("div");
    o.className = "compact-fields";
    for (const a of t.target.fields) {
      const s = document.createElement("span");
      s.className = "compact-field-chip", Be(s, a), o.append(s);
    }
    n.append(o);
  }
  e.append(n);
}
function Dv(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgrade: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function NI(e, t) {
  Be(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  r.className = "compact-secret-name", Be(r, t.target.name), n.append(r);
  const i = t.target.fields.length, o = document.createElement("div");
  o.className = "compact-fields";
  const a = document.createElement("span");
  a.className = "compact-field-chip", le(a, i === 1 ? "standardUpgrade.fieldCountOne" : "standardUpgrade.fieldCountMany", { count: i }), o.append(a), n.append(o), e.append(n);
}
function on(e) {
  const t = /* @__PURE__ */ new Set();
  function n(i) {
    for (let o = 0; o < i.length; o += 1) {
      const a = i.charCodeAt(o);
      if (a >= 55296 && a <= 56319) {
        const s = i.charCodeAt(++o);
        if (!(s >= 56320 && s <= 57343)) throw new Error("signing context contains an unpaired UTF-16 surrogate");
      } else if (a >= 56320 && a <= 57343)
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
        for (const [o, a] of Object.entries(i))
          n(o), r(a);
      t.delete(i);
    }
  }
  r(e);
}
const MI = 512, Fv = "avibe-vault-signed-context-replay:v2", DI = "avibe-vault-signed-context-replay:v2", FI = "avibe-vault-signed-context-replay:v2", wn = /* @__PURE__ */ new Map();
let ew = !1, Ka = null;
function cn(e) {
  return typeof e == "object" && e !== null;
}
function ur(e, t) {
  if (typeof e != "string" || e.length === 0) throw new y("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function _a(e, t) {
  if (e !== void 0) {
    if (typeof e != "string") throw new y("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function Zl(e, t) {
  if (e !== void 0) {
    if (!Array.isArray(e) || !e.every((n) => typeof n == "string"))
      throw new y("invalid_payload", `${t} must be a string array`);
    return e;
  }
}
function jI(e, t) {
  if (e !== "static" && e !== "keypair") throw new y("invalid_payload", `${t} must be static or keypair`);
  return e;
}
function VI(e) {
  if (e !== "agent-deliver" && e !== "sign" && e !== "reveal")
    throw new y("invalid_payload", "context purpose is invalid");
  return e;
}
function Zu(e, t) {
  if (typeof e != "number" || !Number.isSafeInteger(e) || e < 0)
    throw new y("invalid_payload", `${t} must be a non-negative integer`);
  return e;
}
function WI(e, t) {
  if (!Array.isArray(e) || e.length < 16 || e.length > 128 || !e.every((n) => Number.isInteger(n) && n >= 0 && n <= 255))
    throw new y("invalid_payload", `${t} must contain 16..128 byte integers`);
  return e;
}
function Cp(e, t) {
  if (!cn(e)) throw new y(t, "agent delivery context.release must be an object");
  return {
    name: ur(e.name, "context.release.name"),
    ttlSecs: Zu(e.ttlSecs, "context.release.ttlSecs"),
    approvalNonce: WI(e.approvalNonce, "context.release.approvalNonce"),
    approvalExpiresAtUnix: Zu(e.approvalExpiresAtUnix, "context.release.approvalExpiresAtUnix"),
    operationHash: ur(e.operationHash, "context.release.operationHash")
  };
}
function oe(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(oe).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${oe(t[n])}`).join(",")}}`;
}
function Tp(e) {
  const t = cn(e) ? e : null;
  if (!t) throw new y("invalid_payload", "context must be an object");
  if (t.v !== 2) throw new y("invalid_payload", "context version must be 2");
  const n = VI(t.purpose);
  ur(t.requestId, "context.requestId"), t.grantId !== void 0 && _a(t.grantId, "context.grantId");
  const r = cn(t.display) ? t.display : null;
  if (!r) throw new y("invalid_payload", "context.display must be an object");
  if (!Array.isArray(r.secrets) || r.secrets.length === 0)
    throw new y("invalid_payload", "context.display.secrets must be a non-empty array");
  r.secrets.forEach((c, d) => {
    if (!cn(c)) throw new y("invalid_payload", `context.display.secrets[${d}] must be an object`);
    ur(c.name, `context.display.secrets[${d}].name`), jI(c.kind, `context.display.secrets[${d}].kind`);
  }), r.sessionLabel !== void 0 && _a(r.sessionLabel, "context.display.sessionLabel"), r.command !== void 0 && _a(r.command, "context.display.command"), r.egress !== void 0 && _a(r.egress, "context.display.egress");
  const i = r.source;
  if (i !== void 0) {
    if (!cn(i)) throw new y("invalid_payload", "context.display.source must be an object");
    i.env !== void 0 && Zl(i.env, "context.display.source.env"), i.tags !== void 0 && Zl(i.tags, "context.display.source.tags"), i.skills !== void 0 && Zl(i.skills, "context.display.source.skills");
  }
  r.grantTtlSeconds !== void 0 && Zu(r.grantTtlSeconds, "context.display.grantTtlSeconds");
  const o = cn(t.signature) ? t.signature : null;
  if (!o) throw new y("invalid_payload", "context.signature must be an object");
  if (o.alg !== "ed25519") throw new y("invalid_payload", "context signature alg must be ed25519");
  ur(o.keyId, "context.signature.keyId"), ur(o.value, "context.signature.value");
  const a = t.agent;
  if (a !== void 0) {
    if (!cn(a)) throw new y("invalid_payload", "context.agent must be an object");
    const c = cn(a.publicKey) ? a.publicKey : null;
    if (!c) throw new y("invalid_payload", "context.agent.publicKey must be an object");
    ur(c.public_key, "context.agent.publicKey.public_key"), c.fingerprint !== void 0 && _a(c.fingerprint, "context.agent.publicKey.fingerprint"), ur(a.fingerprint, "context.agent.fingerprint");
  }
  const s = t.release;
  if (n === "agent-deliver") {
    const c = Cp(s, "invalid_payload");
    if (r.grantTtlSeconds === void 0)
      throw new y("invalid_payload", "agent delivery context must display its release TTL");
    if (r.grantTtlSeconds !== c.ttlSecs)
      throw new y("invalid_payload", "signed release TTL does not match display TTL");
  } else if (s !== void 0 && !cn(s))
    throw new y("invalid_payload", "context.release must be an object");
  return ur(t.expiresAt, "context.expiresAt"), t;
}
function yl(e) {
  const { signature: t, ...n } = e;
  return oe(n);
}
function Op(e) {
  if (e.context.purpose !== e.expectedPurpose)
    throw new y("invalid_context", `${e.expectedPurpose} context has the wrong purpose`);
  if (!e.context.display.secrets.some(
    (n) => n.name === e.secret.name && n.kind === e.secret.kind
  )) {
    const n = e.secret.kind === "keypair" ? "key" : "secret";
    throw new y("invalid_context", `${e.expectedPurpose} context does not cover the requested ${n}`);
  }
}
function Pd(e) {
  if (e.expectedPurpose && e.context.purpose !== e.expectedPurpose)
    throw new y("invalid_context", "signed context purpose does not match operation");
  const t = e.now ?? Date.now(), n = Date.parse(e.context.expiresAt);
  if (!Number.isFinite(n) || n <= t)
    throw new y("context_expired", "signed context is expired", !0);
  if (!ov({
    rootMetadata: e.rootMetadata,
    keyId: e.context.signature.keyId,
    signature: e.context.signature.value,
    message: yl(e.context)
  })) throw new y("invalid_context_signature", "signed context signature is invalid");
  if (e.context.purpose === "agent-deliver" && Cp(e.context.release, "invalid_context").approvalExpiresAtUnix * 1e3 <= t)
    throw new y("context_expired", "signed release approval is expired", !0);
}
function Rp(e) {
  for (const [t, n] of wn)
    n <= e && wn.delete(t);
}
function qI() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function Qo() {
  return typeof window < "u";
}
function Bp() {
  return new y("context_replay_state_unavailable", "signed context replay state is unavailable", !0);
}
function jv(e) {
  const t = qI();
  if (!t && e && Qo()) throw Bp();
  return t;
}
function Vv(e, t) {
  const n = /* @__PURE__ */ new Map();
  if (!cn(e) || e.version !== 2 || !Array.isArray(e.entries)) return n;
  for (const r of e.entries) {
    if (!Array.isArray(r) || r.length !== 2) continue;
    const [i, o] = r;
    typeof i != "string" || i.length === 0 || typeof o != "number" || !Number.isFinite(o) || o > t && n.set(i, Math.max(n.get(i) ?? 0, o));
  }
  return n;
}
function Kp(e = Date.now(), t = !1) {
  Rp(e);
  const n = jv(t);
  if (n)
    try {
      n.setItem(Fv, JSON.stringify({ version: 2, entries: [...wn] }));
    } catch {
      if (t && Qo()) throw Bp();
    }
}
function Wv(e, t = Date.now(), n = !0) {
  for (const [r, i] of e)
    i > t && wn.set(r, Math.max(wn.get(r) ?? 0, i));
  n && Kp(t);
}
function $p() {
  if (!(Ka || typeof BroadcastChannel > "u"))
    try {
      Ka = new BroadcastChannel(DI), Ka.addEventListener("message", (e) => {
        const t = cn(e.data) ? e.data : null;
        !t || t.type !== "signed-context-consumed" || Wv(Vv({ version: 2, entries: t.entries }, Date.now()));
      });
    } catch {
      Ka = null;
    }
}
function GI(e = Date.now()) {
  ew || ($p(), qv(e, Qo()), ew = !0);
}
function qv(e = Date.now(), t = !1) {
  $p();
  const n = jv(t);
  if (n)
    try {
      Wv(Vv(JSON.parse(n.getItem(Fv) ?? "null"), e), e, !1), Rp(e);
    } catch {
      if (t && Qo()) throw Bp();
      Kp(e);
    }
}
function ZI(e) {
  $p();
  try {
    Ka?.postMessage({ type: "signed-context-consumed", entries: e });
  } catch {
  }
}
function YI() {
  const t = globalThis.navigator?.locks;
  return !t || typeof t != "object" || typeof t.request != "function" ? null : t;
}
async function XI(e) {
  const t = YI();
  if (t) return await t.request(FI, { mode: "exclusive" }, e);
  if (typeof window < "u")
    throw new y("context_replay_lock_unavailable", "signed context replay lock is unavailable", !0);
  return await e();
}
function Gv(e, t) {
  GI(t);
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const i = Date.parse(r.expiresAt);
    if (!Number.isFinite(i) || i <= t)
      throw new y("context_expired", "signed context is expired", !0);
    n.set(r.requestId, Math.max(n.get(r.requestId) ?? 0, i));
  }
  Rp(t);
  for (const r of n.keys())
    if (wn.has(r))
      throw new y("context_replayed", "signed context requestId was already used", !0);
  if (wn.size + n.size > MI)
    throw new y("context_replay_cache_full", "signed context replay cache is full", !0);
  return n;
}
function ea(e, t = Date.now()) {
  Gv(e, t);
}
async function ys(e, t = Date.now()) {
  const n = [...e];
  await XI(() => {
    qv(t, Qo());
    const r = Gv(n, t), i = /* @__PURE__ */ new Map();
    for (const o of r.keys()) i.set(o, wn.get(o));
    for (const [o, a] of r) wn.set(o, a);
    try {
      Kp(t, Qo());
    } catch (o) {
      for (const [a, s] of i)
        s === void 0 ? wn.delete(a) : wn.set(a, s);
      throw o;
    }
    ZI([...r]);
  });
}
async function JI(e, t) {
  if (e.purpose !== "agent-deliver") throw new y("invalid_context", "context is not an agent delivery");
  if (!e.grantId) throw new y("invalid_context", "agent delivery context is missing grantId");
  const n = Cp(e.release, "invalid_context");
  if (n.name !== t) throw new y("invalid_context", "signed release name does not match release item");
  if (e.display.grantTtlSeconds === void 0 || e.display.grantTtlSeconds !== n.ttlSecs)
    throw new y("invalid_context", "signed release TTL does not match display TTL");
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
function QI(e) {
  if (!e.agent) throw new y("invalid_context", "agent delivery context is missing agent key");
  if (e.agent.publicKey.fingerprint && e.agent.publicKey.fingerprint !== e.agent.fingerprint)
    throw new y("invalid_context", "agent public key fingerprint mismatch");
  return { ...e.agent.publicKey, fingerprint: e.agent.fingerprint };
}
async function eP(e) {
  const t = e.map((n) => yl(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(oe(t))));
}
function tw(e) {
  return oe(e.display);
}
function Up(e, t) {
  try {
    const n = Mb(e.context.release?.derivation), r = t.accounts[n.account], i = n.chain === "bitcoin" ? n.address_type : void 0, o = i === "p2pkh" ? r.bitcoin_p2pkh : i === "p2wpkh" ? r.bitcoin_p2wpkh : r[n.chain], a = e.signingContext.kind, s = i === "p2tr" ? e.scheme === "schnorr-secp256k1-bip341-keypath" && a === "bitcoin-taproot-keypath-v1" : e.scheme === "ecdsa-secp256k1-der" && a === (i === "p2pkh" ? "bitcoin-p2pkh-v1" : "bitcoin-p2wpkh-v1");
    if (n.chain === "bitcoin" ? !s : n.chain === "solana" ? e.scheme !== "ed25519" || a !== "solana-transaction-v1" : e.scheme !== "ecdsa-secp256k1-recoverable" || a !== "evm-transaction" && a !== "eip-712-typed-data") throw new Error("protected HD chain/scheme/context mismatch");
    const c = e.context.release?.signingKey;
    if (!c || typeof c != "object" || Array.isArray(c)) throw new Error("missing protected HD signing key binding");
    const d = c;
    if (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || d.public_key !== o || e.context.release?.publicKey !== o || typeof d.envelope_sha256 != "string" || !/^[0-9a-f]{64}$/.test(d.envelope_sha256) || d.envelope_sha256 !== ip(e.material.envelope)) throw new Error("protected HD signing identity mismatch");
    return {
      selection: n,
      publicKey: o,
      path: rs(n.chain, n.account, i),
      ...i && i !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: r.bitcoin_p2pkh, p2wpkh: r.bitcoin_p2wpkh, p2tr: r.bitcoin } } : {}
    };
  } catch {
    throw new y("invalid_sign_binding", "protected HD signing requires the exact signed selection/key/envelope binding");
  }
}
async function wl(e, t) {
  if (e.context.kind !== "hd-seed") throw new Error("protected HD custody requires HD metadata");
  const n = await Yt(e.sealed, e.vmk, e.context);
  let r;
  try {
    return r = Fb(n), Ky(r, e.identity.selection, (i) => {
      const o = X(e.identity.selection.chain === "solana" ? It.getPublicKey(i) : _e.getPublicKey(i, !0));
      if (o !== e.identity.publicKey) throw new y("invalid_sign_binding", "protected HD seed does not match the selected authenticated public key");
      const a = e.identity.selection, s = e.identity.bitcoinReturnKeys;
      if (a.chain === "bitcoin" && a.address_type !== "p2tr") {
        if (!s || s[a.address_type] !== o) throw new y("invalid_sign_binding", "protected HD Bitcoin return identity is missing");
        for (const c of ["p2pkh", "p2wpkh", "p2tr"])
          c !== a.address_type && Ky(r, { chain: "bitcoin", account: a.account, address_type: c }, (d) => {
            if (X(_e.getPublicKey(d, !0)) !== s[c]) throw new y("invalid_sign_binding", "protected HD seed does not match an authenticated Bitcoin sibling point");
          });
      }
      return t(i);
    });
  } finally {
    n.fill(0), r?.fill(0);
  }
}
async function tP(e) {
  return wl(e, (t) => e.payload.kind === "message" ? md(t, e.payload.messageHex) : fs(t, e.payload.digest, e.request.scheme));
}
const nw = "vault-standard-upgrade-key", nP = `avibe:vault:standard-upgrade-key:v1
`, rw = "vault-standard-upgrade-key-verify", rP = "avibe:vault-standard-upgrade:key-proof:v1\0", Ki = 131072, iP = 300 * 1e3, Yu = /^[A-Za-z0-9_-]{1,80}$/, ws = /^[0-9a-f]{64}$/, oP = /^(02|03)[0-9a-f]{64}$/, aP = /^[0-9a-f]{64}$/, sP = /[\u0000-\u001f\u007f]/, ja = /^[A-Za-z_][A-Za-z0-9_]*$/, cP = /^hd:([0-9]|1[0-9]):(evm|btc:p2pkh|btc:p2wpkh|btc:p2tr|solana)$/;
let $e = null;
const ta = /* @__PURE__ */ new Map();
let ui = 0;
function mi(e) {
  if (!e.controller.signal.aborted) return;
  const t = e.controller.signal.reason;
  throw t instanceof y ? t : new y("authorization_cancelled", "upgrade key session cancelled", !0);
}
function Jt(e, t = "upgrade key session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new y("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    $e === e && ($e = null), ta.get(e.id) === e && ta.delete(e.id);
  }
}
function Hp(e = "upgrade key session cancelled") {
  for (const t of [...ta.values()])
    Jt(t, e);
}
fl((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    let n = !1;
    $e && ($e.unlockingWrapMeta === null || !li($e.unlockingWrapMeta, e.wrapMeta)) && (n = !0, Jt($e, "vault root changed"));
    for (const r of [...ta.values()])
      (!r.authorized || !li(r.authorized.wrapMeta, e.wrapMeta)) && (n = !0, Jt(r, "vault root changed"));
    n && (ui += 1);
    return;
  }
  ui += 1;
  const t = e.kind === "unload" ? "sandbox unloaded" : "vault locked";
  $e && Jt($e, t), Hp(t);
});
function ne(e) {
  throw new y("standard_upgrade_context_invalid", e);
}
function ft(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && ne(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && ne(`${n} has missing or unknown fields`), r;
}
function Va(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || sP.test(e)) && ne(`${t} must be a valid nonempty label`), e;
}
function fn(e, t) {
  return (typeof e != "string" || !Yu.test(e)) && ne(`${t} is not a valid ID`), e;
}
function pn(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && ne("noncanonical base64");
  const r = W(e);
  return (r.length < t || r.length > n || Q(r) !== e) && ne("base64 length or padding is invalid"), r;
}
function Xu(e) {
  return Q(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function Wa(e, t) {
  return (typeof e != "string" || !oP.test(e)) && ne(`${t} must be 66 lowercase hex compressed secp256k1`), _e.utils.isValidPublicKey(qe(e)) || ne(`${t} is not a valid secp256k1 point`), e;
}
function Cd(e, t) {
  return (typeof e != "string" || !aP.test(e)) && ne(`${t} must be 64 lowercase hex ed25519`), It.utils.isValidPublicKey(qe(e), !1) || ne(`${t} is not a valid ed25519 point`), e;
}
function Zv(e) {
  const t = Va(e, "expiresAt", 32), n = Date.parse(t);
  return (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(t) || !Number.isFinite(n) || new Date(n).toISOString() !== t) && ne("upgrade expiry must be an exact UTC millisecond date"), t;
}
function pr(e, t) {
  const n = t.length;
  e.push(n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255);
  for (let r = 0; r < n; r += 1) e.push(t[r]);
}
function Yv(e) {
  const t = new TextEncoder(), n = [];
  return pr(n, t.encode(e.ciphertext)), pr(n, t.encode(e.nonce)), pr(n, t.encode(e.wrap_meta)), X(ce(new Uint8Array(n)));
}
function dP(e) {
  return e === "local:secp256k1:ecdsa" || e === "local:secp256k1:taproot" || e === "local:ed25519" || e === "hd:0:evm" || e === "hd:0:btc:p2pkh" || e === "hd:0:btc:p2wpkh" || e === "hd:0:btc:p2tr" || e === "hd:0:solana" ? !0 : !!/^hd:([1-9]|1[0-9]):(evm|btc:p2tr|solana)$/.exec(e);
}
function lP(e) {
  if (e.mode === "keypair-secp256k1") {
    const n = ii(Wa(e.expectedPublicKey, "context.expectedPublicKey"));
    return { eth: n.eth, btc_taproot: n.btc_taproot };
  }
  if (e.mode === "keypair-ed25519")
    return { solana: bd(Cd(e.expectedPublicKey, "context.expectedPublicKey")) };
  (!e.expectedAccounts || e.expectedAccounts.length !== _r) && ne("context.expectedAccounts must have 20 accounts");
  const t = il(e.expectedAccounts[0]);
  return { eth: t.eth, btc_taproot: t.btc_taproot, solana: t.solana };
}
function Xv(e, t) {
  const n = Ct(e);
  if (W(e.nonce).length !== 12)
    throw new y("upgrade_self_verify_failed", "staged envelope nonce must be 12 bytes");
  const i = W(e.ciphertext);
  if (i.length < 16)
    throw new y("upgrade_self_verify_failed", "staged envelope ciphertext is too short");
  const o = _n(t.name, n.recordMetadata);
  if (t.mode === "keypair-secp256k1") {
    if (o.kind !== "keypair" || o.curve && o.curve !== "secp256k1")
      throw new y("upgrade_self_verify_failed", "staged envelope metadata is not a secp256k1 keypair");
    if (o.publicKey !== t.expectedPublicKey)
      throw new y("upgrade_self_verify_failed", "staged envelope secp256k1 public key mismatch");
    return n;
  }
  if (t.mode === "keypair-ed25519") {
    if (o.kind !== "keypair" || o.curve !== "ed25519")
      throw new y("upgrade_self_verify_failed", "staged envelope metadata is not an ed25519 keypair");
    if (o.publicKey !== t.expectedPublicKey)
      throw new y("upgrade_self_verify_failed", "staged envelope ed25519 public key mismatch");
    return n;
  }
  if (o.kind !== "hd-seed" || !t.expectedAccounts)
    throw new y("upgrade_self_verify_failed", "staged envelope metadata is not an HD wallet");
  if (i.length !== 112)
    throw new y("upgrade_self_verify_failed", "staged seed-only HD ciphertext must be exactly 112 bytes");
  const a = eo(n.recordMetadata);
  for (let s = 0; s < _r; s += 1) {
    const c = a.accounts[s], d = t.expectedAccounts[s];
    if (c.evm !== d.evm || c.bitcoin !== d.bitcoin || c.bitcoin_p2pkh !== d.bitcoin_p2pkh || c.bitcoin_p2wpkh !== d.bitcoin_p2wpkh || c.solana !== d.solana)
      throw new y("upgrade_self_verify_failed", `staged envelope HD metadata disagrees at account ${s}`);
  }
  return n;
}
function Yl(e) {
  Yu.test(e.verifyChallengeId) || ne("invalid verifyChallengeId for proof message"), Yu.test(e.secretId) || ne("invalid secretId for proof message"), ja.test(e.name) || ne("invalid secret name for proof message"), ws.test(e.proofNonceHex) || ne("invalid proofNonce for proof message"), ws.test(e.actualEnvelopeSha256Hex) || ne("invalid envelope digest for proof message"), dP(e.slot) || ne("invalid slot for proof message");
  const t = new TextEncoder(), n = t.encode(rP), r = Array.from(n);
  return pr(r, t.encode(e.verifyChallengeId)), pr(r, t.encode(e.secretId)), pr(r, t.encode(e.name)), pr(r, qe(e.proofNonceHex)), pr(r, qe(e.actualEnvelopeSha256Hex)), pr(r, t.encode(e.slot)), new Uint8Array(r);
}
function uP(e, t) {
  if (e === "keypair-secp256k1") return ["local:secp256k1:ecdsa", "local:secp256k1:taproot"];
  if (e === "keypair-ed25519") return ["local:ed25519"];
  const n = t ?? 1;
  (!Number.isInteger(n) || n < 1 || n > _r) && ne("enabledAccountCount must be an integer between 1 and 20");
  const r = ["hd:0:evm", "hd:0:btc:p2pkh", "hd:0:btc:p2wpkh", "hd:0:btc:p2tr", "hd:0:solana"];
  if (n > 1) {
    const i = n - 1;
    r.push(`hd:${i}:evm`, `hd:${i}:btc:p2tr`, `hd:${i}:solana`);
  }
  return r;
}
function fP(e) {
  return nP + oe(e);
}
function Lp(e) {
  return ce(new TextEncoder().encode(fP(e)));
}
function ct(e, t = Date.now(), n = 15e4) {
  const r = Date.parse(e) - t;
  if (Number.isFinite(r) || ne("invalid upgrade expiry"), r <= 0) throw new y("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (r > n) throw new y("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return r;
}
function Jv(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > Ki) && ne("upgrade key context exceeds its size bound"), on(e);
    const i = ft(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== nw) && ne("unsupported upgrade key context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && ne("upgrade origin or RP does not match this sandbox");
    const o = Zv(i.expiresAt);
    pn(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !ws.test(i.recipientPublicKeySha256)) && ne("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const a = i.target;
    (!a || typeof a != "object" || Array.isArray(a)) && ne("target must be an object");
    const s = a.mode;
    let c;
    if (s === "keypair-secp256k1") {
      const p = ft(a, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target"), h = fn(p.secretId, "target.secretId"), g = Va(p.name, "target.name", 256);
      ja.test(g) || ne("target.name must be a valid vault secret name");
      const w = Wa(p.expectedPublicKey, "target.expectedPublicKey"), m = ii(w);
      (!m.eth || !m.btc_legacy || !m.btc_segwit || !m.btc_taproot) && ne("derived secp256k1 addresses are incomplete");
      const v = ft(p.addresses, ["eth", "btc_legacy", "btc_segwit", "btc_taproot"], "target.addresses");
      (v.eth !== m.eth || v.btc_legacy !== m.btc_legacy || v.btc_segwit !== m.btc_segwit || v.btc_taproot !== m.btc_taproot) && ne("target.addresses disagree with derived secp256k1 addresses"), c = {
        secretId: h,
        name: g,
        mode: s,
        expectedPublicKey: w,
        addresses: {
          eth: m.eth,
          btc_legacy: m.btc_legacy,
          btc_segwit: m.btc_segwit,
          btc_taproot: m.btc_taproot
        }
      };
    } else if (s === "keypair-ed25519") {
      const p = ft(a, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target"), h = fn(p.secretId, "target.secretId"), g = Va(p.name, "target.name", 256);
      ja.test(g) || ne("target.name must be a valid vault secret name");
      const w = Cd(p.expectedPublicKey, "target.expectedPublicKey"), m = bd(w);
      ft(p.addresses, ["solana"], "target.addresses").solana !== m && ne("target.addresses.solana disagrees with derived ed25519 address"), c = { secretId: h, name: g, mode: s, expectedPublicKey: w, addresses: { solana: m } };
    } else if (s === "hd-seed") {
      const p = ft(
        a,
        ["secretId", "name", "mode", "enabledAccountCount", "expectedAccount0", "account0Addresses"],
        "target"
      ), h = fn(p.secretId, "target.secretId"), g = Va(p.name, "target.name", 256);
      ja.test(g) || ne("target.name must be a valid vault secret name"), (typeof p.enabledAccountCount != "number" || !Number.isInteger(p.enabledAccountCount) || p.enabledAccountCount < 1 || p.enabledAccountCount > _r) && ne("target.enabledAccountCount must be an integer 1..20");
      const w = ft(p.expectedAccount0, ["evm", "bitcoin", "solana"], "target.expectedAccount0"), m = Wa(w.evm, "target.expectedAccount0.evm"), v = Wa(w.bitcoin, "target.expectedAccount0.bitcoin"), x = Cd(w.solana, "target.expectedAccount0.solana"), b = ii(m).eth, k = ii(v).btc_taproot;
      (!b || !k) && ne("derived account-0 addresses are incomplete");
      const B = bd(x), U = ft(p.account0Addresses, ["eth", "btc_taproot", "solana"], "target.account0Addresses");
      (U.eth !== b || U.btc_taproot !== k || U.solana !== B) && ne("target.account0Addresses disagree with derived account-0 addresses"), c = {
        secretId: h,
        name: g,
        mode: s,
        enabledAccountCount: p.enabledAccountCount,
        expectedAccount0: { evm: m, bitcoin: v, solana: x },
        account0Addresses: { eth: b, btc_taproot: k, solana: B }
      };
    } else
      ne("unsupported upgrade key mode");
    (!Array.isArray(i.factors) || i.factors.length === 0) && ne("upgrade factors must be nonempty");
    const d = /* @__PURE__ */ new Set();
    let l = "";
    const u = i.factors.map((p) => {
      const h = ft(p, ["factorId", "credentialId"], "factor"), g = fn(h.factorId, "factorId");
      pn(h.credentialId, 1, 1023);
      const w = h.credentialId;
      return (g <= l || d.has(w)) && ne("upgrade factors must have unique credentials and sorted unique IDs"), l = g, d.add(w), { factorId: g, credentialId: w };
    }), f = {
      v: 1,
      purpose: nw,
      challengeId: fn(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: c,
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: u
    };
    return new TextEncoder().encode(oe(f)).length > Ki && ne("upgrade key context exceeds its UTF-8 size bound"), ct(f.expiresAt, n), f;
  } catch (r) {
    if (r instanceof y) throw r;
    ne("upgrade key context is not canonical JSON");
  }
}
function pP(e, t, n = Date.now()) {
  const r = ft(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = fn(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new y("invalid_payload", "wrapMeta must be a non-empty string");
  const o = Jv(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function hP(e) {
  const t = ft(e, ["upgradeSessionId", "requestId", "wrapMeta", "blindBox"], "payload"), n = fn(t.upgradeSessionId, "upgradeSessionId"), r = fn(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new y("invalid_payload", "wrapMeta must be a non-empty string");
  const i = ft(t.blindBox, ["scheme", "enc", "ct"], "blindBox");
  if (i.scheme !== qo)
    throw new y("invalid_payload", "blindBox has unsupported scheme");
  return pn(i.enc, 32, 32), pn(i.ct, 16, 1024), {
    upgradeSessionId: n,
    requestId: r,
    wrapMeta: t.wrapMeta,
    blindBox: { scheme: qo, enc: i.enc, ct: i.ct }
  };
}
function yP(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new y("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new y("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: fn(t.upgradeSessionId, "upgradeSessionId") };
}
function Qv(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > Ki) && ne("verify payload exceeds size bound"), on(e);
    const i = ft(e, ["context", "stagedEnvelope"], "payload"), o = ft(i.stagedEnvelope, ["ciphertext", "nonce", "wrap_meta"], "stagedEnvelope");
    (typeof o.ciphertext != "string" || o.ciphertext.length === 0 || typeof o.nonce != "string" || o.nonce.length === 0 || typeof o.wrap_meta != "string" || o.wrap_meta.length === 0) && ne("stagedEnvelope fields must be non-empty strings");
    const a = {
      ciphertext: o.ciphertext,
      nonce: o.nonce,
      wrap_meta: o.wrap_meta
    }, s = i.context;
    (!s || typeof s != "object" || Array.isArray(s)) && ne("context must be an object");
    const c = s.mode;
    c !== "keypair-secp256k1" && c !== "keypair-ed25519" && c !== "hd-seed" && ne("unsupported verify key mode");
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
    ], l = c === "hd-seed" ? ["expectedAccounts", "enabledAccountCount"] : ["expectedPublicKey"], u = ft(s, [...d, ...l], "context");
    (u.v !== 1 || u.purpose !== rw) && ne("unsupported verify context version or purpose"), (u.origin !== t.origin || u.rpId !== t.hostname) && ne("verify origin or RP does not match this sandbox");
    const f = fn(u.verifyChallengeId, "context.verifyChallengeId"), p = fn(u.secretId, "context.secretId"), h = Va(u.name, "context.name", 256);
    ja.test(h) || ne("context.name must be a valid vault secret name"), (typeof u.proofNonce != "string" || !ws.test(u.proofNonce)) && ne("context.proofNonce must be 64 lowercase hex characters"), (typeof u.stagedEnvelopeSha256 != "string" || !ws.test(u.stagedEnvelopeSha256)) && ne("context.stagedEnvelopeSha256 must be 64 lowercase hex characters");
    const g = Zv(u.expiresAt);
    if (ct(g, n, 33e4), Yv(a) !== u.stagedEnvelopeSha256)
      throw new y("upgrade_self_verify_failed", "staged envelope digest does not match context");
    let m, v, x;
    c === "keypair-secp256k1" ? m = Wa(u.expectedPublicKey, "context.expectedPublicKey") : c === "keypair-ed25519" ? m = Cd(u.expectedPublicKey, "context.expectedPublicKey") : ((typeof u.enabledAccountCount != "number" || !Number.isInteger(u.enabledAccountCount) || u.enabledAccountCount < 1 || u.enabledAccountCount > _r) && ne("context.enabledAccountCount must be an integer 1..20"), x = u.enabledAccountCount, v = eo({ kind: "hd-seed", profile: Wo, accounts: u.expectedAccounts }).accounts);
    const b = uP(c, x), k = u.slots;
    (!Array.isArray(k) || k.length !== b.length || !b.every((U, L) => k[L] === U)) && ne("context.slots do not match the closed verification slot allowlist for this key");
    const B = {
      v: 1,
      purpose: rw,
      verifyChallengeId: f,
      secretId: p,
      name: h,
      mode: c,
      proofNonce: u.proofNonce,
      stagedEnvelopeSha256: u.stagedEnvelopeSha256,
      expiresAt: g,
      rpId: u.rpId,
      origin: u.origin,
      slots: [...b],
      ...m !== void 0 ? { expectedPublicKey: m } : {},
      ...v !== void 0 ? { expectedAccounts: v } : {},
      ...x !== void 0 ? { enabledAccountCount: x } : {}
    };
    return Xv(a, B), {
      context: B,
      stagedEnvelope: a
    };
  } catch (r) {
    if (r instanceof y) throw r;
    ne("verify payload is not canonical JSON");
  }
}
function wP(e) {
  const t = ct(e.expiresAt), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new y("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  return {
    challenge: new Uint8Array(Lp(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(pn(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function qa(e, t) {
  try {
    const n = ft(e, ["id", "rawId", "type", "response"], "assertion"), r = pn(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== Xu(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && ne("assertion does not identify a frozen factor");
    const i = ft(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = pn(i.clientDataJSON, 1, Ki), a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (a.type !== "webauthn.get" || a.challenge !== Xu(Lp(t)) || a.origin !== t.origin || a.crossOrigin !== void 0 && a.crossOrigin !== !1) && ne("assertion client data does not bind this upgrade key context");
    const s = pn(i.authenticatorData, 37, Ki), c = ce(new TextEncoder().encode(t.rpId));
    return ((s[32] & 5) !== 5 || !s.slice(0, 32).every((d, l) => d === c[l])) && ne("assertion RP or UP/UV flags are invalid"), pn(i.signature, 1, Ki), i.userHandle !== null && pn(i.userHandle, 0, Ki), ct(t.expiresAt), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof y && n.code !== "standard_upgrade_context_invalid" ? n : new y("authorization_result_invalid", "invalid standard upgrade key assertion");
  }
}
async function gP(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const c = await navigator.credentials.get({
      publicKey: wP(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!c) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: qa(ya(c), e) };
  }
  const r = n.credentialIds ?? [n.credentialId];
  if (r.some((c) => !e.factors.some((d) => d.credentialId === c)))
    throw new y("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = ct(e.expiresAt), o = Math.min(12e4, Math.floor(i));
  if (o <= 0) throw new y("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const a = pn(n.prfSalt, 16, 128), s = await Sd(
    r.map((c) => ({ credentialId: c, prfSalt: a })),
    e.rpId,
    Lp(e),
    t,
    o
  );
  try {
    if (t.aborted) throw t.reason;
    return {
      kind: "standard-upgrade-unlock",
      assertion: qa(s.assertion, e),
      prfOutput: Q(s.prfOutput),
      prfSalt: Q(s.prfSalt)
    };
  } finally {
    s.prfOutput.fill(0), a.fill(0);
  }
}
function mP() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upgk_${Xu(e)}`;
}
function Rs() {
  ui += 1, $e && Jt($e, "vault locked"), Hp("vault locked");
}
async function bP(e = Date.now()) {
  const t = ++ui;
  $e && Jt($e, "upgrade key session superseded");
  const n = await nv();
  if (ui !== t)
    throw n.destroy(), new y("upgrade_session_invalid", "sandbox upgrade key session was invalidated during initialization", !0);
  $e && Jt($e, "upgrade key session superseded");
  const r = mP();
  return $e = {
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
function Bs(e, t = Date.now()) {
  if (!$e || $e.id !== e)
    throw new y("upgrade_session_invalid", "no active sandbox upgrade key session matches this id");
  if (t - $e.createdAt > iP)
    throw ui += 1, Jt($e, "upgrade key session expired"), new y("upgrade_session_expired", "sandbox upgrade key session expired", !0);
  return $e;
}
function vP(e, t = Date.now()) {
  return Bs(e, t).controller.signal;
}
async function kP(e, t, n, r = Date.now()) {
  const i = Bs(e, r);
  i.unlockingWrapMeta = t;
  try {
    return await n();
  } finally {
    i.unlockingWrapMeta = null;
  }
}
function bc(e, t, n = Date.now()) {
  const r = Bs(e, n);
  if (r.authorized !== null)
    throw new y("upgrade_session_used", "this sandbox upgrade key session was already authorized");
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new y(
      "upgrade_recipient_key_mismatch",
      "upgrade key context recipientPublicKeySha256 does not match this sandbox session key"
    );
}
function xP(e, t, n, r = Date.now()) {
  const i = Bs(e, r);
  if (t.recipientPublicKeySha256 !== i.keypair.publicKeySha256)
    throw new y(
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
async function SP(e) {
  const t = Bs(e.upgradeSessionId, e.now);
  $e = null, ta.set(t.id, t);
  try {
    mi(t);
    const n = t.authorized;
    if (!n)
      throw new y("upgrade_session_unauthorized", "sandbox upgrade key session has not been authorized");
    if (!li(e.wrapMeta, n.wrapMeta))
      throw new y("upgrade_root_mismatch", "vault root does not match the authorized upgrade key session");
    if (e.requestId !== n.requestId)
      throw new y("upgrade_request_mismatch", "requestId does not match the authorized upgrade key challenge");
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
        ), mi(t), i.length !== 32 || !_e.utils.isValidSecretKey(i))
          throw new y("upgrade_self_verify_failed", "reboxed secp256k1 key material is invalid");
        const l = X(_e.getPublicKey(i, !0));
        if (l !== r.expectedPublicKey)
          throw new y("upgrade_self_verify_failed", "reboxed secp256k1 public key mismatch");
        const u = { name: r.name, kind: "keypair", publicKey: l }, f = await zi(i, e.vmk, u);
        mi(t);
        const p = Ni(f, e.wrapMeta, u);
        return { name: r.name, mode: r.mode, envelope: p };
      }
      if (r.mode === "keypair-ed25519") {
        if (i = await t.keypair.openKeypairRaw(
          e.blindBox,
          e.requestId,
          r.name,
          "ed25519",
          r.expectedPublicKey
        ), mi(t), i.length !== 32)
          throw new y("upgrade_self_verify_failed", "reboxed ed25519 key material has invalid length");
        const l = X(It.getPublicKey(i));
        if (l !== r.expectedPublicKey)
          throw new y("upgrade_self_verify_failed", "reboxed ed25519 public key mismatch");
        const u = { name: r.name, kind: "keypair", publicKey: l, curve: "ed25519" }, f = await zi(i, e.vmk, u);
        mi(t);
        const p = Ni(f, e.wrapMeta, u);
        return { name: r.name, mode: r.mode, envelope: p };
      }
      if (i = await t.keypair.openHdSeedRaw(
        e.blindBox,
        e.requestId,
        r.name,
        r.expectedAccount0
      ), mi(t), i.length !== 64)
        throw new y("upgrade_self_verify_failed", "reboxed HD seed has invalid length");
      const a = is(i);
      if (a[0].evm !== r.expectedAccount0.evm || a[0].bitcoin !== r.expectedAccount0.bitcoin || a[0].solana !== r.expectedAccount0.solana)
        throw new y("upgrade_self_verify_failed", "reboxed HD seed account-0 public keys mismatch");
      o = qA(i);
      const s = {
        name: r.name,
        kind: "hd-seed",
        hd: { kind: "hd-seed", profile: Wo, accounts: a }
      }, c = await zi(o, e.vmk, s);
      mi(t);
      const d = Ni(c, e.wrapMeta, s);
      return { name: r.name, mode: r.mode, envelope: d };
    } finally {
      i?.fill(0), o?.fill(0);
    }
  } finally {
    Jt(t, "upgrade key session completed");
  }
}
function e0(e) {
  if (e === void 0) {
    ui += 1, $e && Jt($e, "upgrade key session cancelled"), Hp("upgrade key session cancelled");
    return;
  }
  const t = $e && $e.id === e ? $e : null, n = ta.get(e) ?? null;
  !t && !n || (ui += 1, t && Jt(t, "upgrade key session cancelled"), n && n !== t && Jt(n, "upgrade key session cancelled"));
}
function _P(e) {
  const t = cP.exec(e);
  t || ne(`invalid HD verification slot: ${e}`);
  const n = Number(t[1]), r = t[2];
  return r === "evm" ? { derivation: { chain: "evm", account: n }, scheme: "ecdsa-secp256k1-recoverable" } : r === "solana" ? { derivation: { chain: "solana", account: n }, scheme: "ed25519" } : r === "btc:p2pkh" ? { derivation: { chain: "bitcoin", account: n, address_type: "p2pkh" }, scheme: "ecdsa-secp256k1-der" } : r === "btc:p2wpkh" ? { derivation: { chain: "bitcoin", account: n, address_type: "p2wpkh" }, scheme: "ecdsa-secp256k1-der" } : { derivation: { chain: "bitcoin", account: n, address_type: "p2tr" }, scheme: "schnorr-secp256k1-bip341-keypath" };
}
async function AP(e) {
  const { context: t, stagedEnvelope: n, vmk: r, activeWrapMeta: i } = e, o = Yv(n);
  if (o !== t.stagedEnvelopeSha256)
    throw new y("upgrade_self_verify_failed", "staged envelope digest mismatch");
  const a = Xv(n, t);
  if (!li(a.vmkWrapMeta, i))
    throw new y("upgrade_root_mismatch", "staged envelope root disagrees with freshly unlocked Passkey root");
  const s = _n(t.name, a.recordMetadata);
  if (t.mode === "keypair-secp256k1") {
    const p = await Yt(a.sealed, r, s);
    try {
      if (p.length !== 32 || !_e.utils.isValidSecretKey(p))
        throw new y("upgrade_self_verify_failed", "reopened secp256k1 scalar is invalid");
      if (X(_e.getPublicKey(p, !0)) !== t.expectedPublicKey)
        throw new y("upgrade_self_verify_failed", "reopened secp256k1 public key disagrees with stored key");
      const g = {};
      for (const w of t.slots) {
        w !== "local:secp256k1:ecdsa" && w !== "local:secp256k1:taproot" && ne(`unsupported secp256k1 verification slot ${w}`);
        const m = Yl({
          verifyChallengeId: t.verifyChallengeId,
          secretId: t.secretId,
          name: t.name,
          proofNonceHex: t.proofNonce,
          actualEnvelopeSha256Hex: o,
          slot: w
        }), v = X(ce(m)), x = w === "local:secp256k1:ecdsa" ? "ecdsa-secp256k1-recoverable" : "schnorr-secp256k1-bip341-keypath";
        g[w] = fs(p, v, x);
      }
      return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: g };
    } finally {
      p.fill(0);
    }
  }
  if (t.mode === "keypair-ed25519") {
    const p = await Yt(a.sealed, r, s);
    try {
      if (p.length !== 32)
        throw new y("upgrade_self_verify_failed", "reopened ed25519 seed has invalid length");
      if (X(It.getPublicKey(p)) !== t.expectedPublicKey)
        throw new y("upgrade_self_verify_failed", "reopened ed25519 public key disagrees with stored key");
      const g = {};
      for (const w of t.slots) {
        w !== "local:ed25519" && ne(`unsupported ed25519 verification slot ${w}`);
        const m = Yl({
          verifyChallengeId: t.verifyChallengeId,
          secretId: t.secretId,
          name: t.name,
          proofNonceHex: t.proofNonce,
          actualEnvelopeSha256Hex: o,
          slot: w
        });
        g[w] = md(p, X(m));
      }
      return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: g };
    } finally {
      p.fill(0);
    }
  }
  const c = t.expectedAccounts;
  if (!c)
    throw new y("upgrade_self_verify_failed", "staged envelope metadata is not an HD wallet");
  const d = eo(a.recordMetadata), l = await Yt(a.sealed, r, s);
  let u;
  try {
    u = Fb(l);
    const p = is(u);
    for (let h = 0; h < _r; h += 1) {
      const g = p[h], w = d.accounts[h], m = c[h];
      if (g.evm !== w.evm || g.bitcoin !== w.bitcoin || g.bitcoin_p2pkh !== w.bitcoin_p2pkh || g.bitcoin_p2wpkh !== w.bitcoin_p2wpkh || g.solana !== w.solana || g.evm !== m.evm || g.bitcoin !== m.bitcoin || g.bitcoin_p2pkh !== m.bitcoin_p2pkh || g.bitcoin_p2wpkh !== m.bitcoin_p2wpkh || g.solana !== m.solana)
        throw new y("upgrade_self_verify_failed", `reopened HD seed disagrees at account ${h}`);
    }
  } finally {
    l.fill(0), u?.fill(0);
  }
  ip(n);
  const f = {};
  for (const p of t.slots) {
    const { derivation: h, scheme: g } = _P(p), w = d.accounts[h.account], m = h.chain === "bitcoin" ? h.address_type : void 0, v = m === "p2pkh" ? w.bitcoin_p2pkh : m === "p2wpkh" ? w.bitcoin_p2wpkh : w[h.chain], x = {
      selection: h,
      publicKey: v,
      path: rs(h.chain, h.account, m),
      ...m && m !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: w.bitcoin_p2pkh, p2wpkh: w.bitcoin_p2wpkh, p2tr: w.bitcoin } } : {}
    }, b = Yl({
      verifyChallengeId: t.verifyChallengeId,
      secretId: t.secretId,
      name: t.name,
      proofNonceHex: t.proofNonce,
      actualEnvelopeSha256Hex: o,
      slot: p
    });
    f[p] = await wl(
      { sealed: a.sealed, vmk: r, context: s, identity: x },
      (k) => g === "ed25519" ? md(k, X(b)) : fs(k, X(ce(b)), g)
    );
  }
  return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: f };
}
function EP(e) {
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
function IP(e) {
  return {
    name: e.name,
    mode: e.mode,
    ...e.enabledAccountCount !== void 0 ? { enabledAccountCount: e.enabledAccountCount } : {},
    addresses: lP(e)
  };
}
function t0(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgradeKey: EP(e),
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function n0(e, t = {}) {
  return {
    title: "standardUpgradeKey.verifyTitle",
    subtitle: "standardUpgradeKey.verifySubtitle",
    confirmLabel: "standardUpgradeKey.verifyConfirm",
    standardUpgradeKey: IP(e),
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function Xl(e, t, n) {
  const r = document.createElement("div");
  r.className = "compact-address-row";
  const i = document.createElement("span");
  i.className = "compact-address-label", Be(i, t);
  const o = document.createElement("span");
  o.className = "compact-address-value", Be(o, n), r.append(i, o), e.append(r);
}
function PP(e, t) {
  Be(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  r.className = "compact-secret-name", Be(r, t.name), n.append(r);
  const i = document.createElement("div");
  i.className = "compact-fields";
  const o = document.createElement("span");
  if (o.className = "compact-field-chip", le(o, t.mode === "hd-seed" ? "standardUpgradeKey.kindWallet" : "standardUpgradeKey.kindSigningKey"), i.append(o), t.mode === "hd-seed" && t.enabledAccountCount !== void 0) {
    const s = document.createElement("span");
    s.className = "compact-field-chip", le(
      s,
      t.enabledAccountCount === 1 ? "standardUpgradeKey.accountCountOne" : "standardUpgradeKey.accountCountMany",
      { count: t.enabledAccountCount }
    ), i.append(s);
  }
  n.append(i);
  const a = document.createElement("div");
  a.className = "compact-address-list", t.addresses.eth && Xl(a, "ETH", t.addresses.eth), t.addresses.btc_taproot && Xl(a, "BTC", t.addresses.btc_taproot), t.addresses.solana && Xl(a, "SOL", t.addresses.solana), n.append(a), e.append(n);
}
const gs = "苹果「密码」", ms = "Apple Passwords";
function fi(e, t) {
  if (e !== void 0) {
    if (e === null || e === "unknown") return null;
    switch (e) {
      case "apple_passwords":
        return t === "zh" ? gs : ms;
      case "1password":
        return "1Password";
      case "bitwarden":
        return "Bitwarden";
      case "dashlane":
        return "Dashlane";
      case "proton_pass":
        return "Proton Pass";
      case "keepassxc":
        return "KeePassXC";
      case "google_password_manager":
        return t === "zh" ? "Google 密码管理工具" : "Google Password Manager";
      case "chrome_mac":
        return "Chrome";
      case "security_key":
        return t === "zh" ? "硬件安全密钥" : "Hardware security key";
    }
  }
}
function na(e) {
  return typeof e != "string" || e.length === 0 ? !1 : Number.isFinite(Date.parse(e));
}
function CP(e, t) {
  return !na(e) || !na(t) ? !1 : new Date(e).toDateString() === new Date(t).toDateString();
}
function Ju(e, t, n = Date.now()) {
  const r = new Date(e), i = n - r.getTime() > 365 * 864e5, o = t === "zh" ? "zh-CN" : "en-US", a = new Intl.DateTimeFormat(o, {
    month: "long",
    day: "numeric",
    ...i ? { year: "numeric" } : {}
  }).format(r);
  return t === "zh" ? a.replace(/\d+/g, " $& ").trim() : a;
}
function Td(e, t) {
  const n = t === "zh" ? "zh-CN" : "en-US";
  return new Intl.DateTimeFormat(n, { hour: "numeric", minute: "2-digit" }).format(new Date(e));
}
function Od(e, t, n) {
  if (!t) return !1;
  const r = fi(e.providerId, n), i = fi(t.providerId, n);
  return r || i || !na(e.createdAt) || !na(t.createdAt) ? !1 : CP(e.createdAt, t.createdAt);
}
const TP = /^(?=[A-Za-z0-9])/, OP = /(?<=[A-Za-z0-9])$/;
function ra(e) {
  return e.replace(TP, " ").replace(OP, " ");
}
function Rd(e, t) {
  if (!e || e.providerId === void 0)
    return t === "zh" ? gs : ms;
  const n = fi(e.providerId, t);
  return n ? t === "zh" ? ra(n) : n : null;
}
function Mc(e) {
  return !e || e.providerId === void 0 || e.providerId === "apple_passwords";
}
function r0(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "现有通行密钥" : "your existing passkey";
  const i = fi(e.providerId, t);
  if (i) return i;
  if (!na(e.createdAt))
    return t === "zh" ? "现有通行密钥" : "your existing passkey";
  const o = Ju(e.createdAt, t, r);
  return t === "zh" ? `${Od(e, n, t) ? `${o} ${Td(e.createdAt, t)} ` : o}建的通行密钥` : Od(e, n, t) ? `passkey created ${o} at ${Td(e.createdAt, t)}` : `passkey created ${o}`;
}
function i0(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "另一把通行密钥" : "the other passkey";
  const i = fi(e.providerId, t);
  if (i) return t === "zh" ? ra(i) : i;
  const o = r0(e, t, n, r);
  return t === "zh" ? `「${o}」` : `the ${o}`;
}
function iw(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "旧通行密钥" : "the old passkey";
  const i = fi(e.providerId, t);
  return i ? t === "zh" ? `存在${ra(i)}里的那把` : `the passkey in ${i}` : i0(e, t, n, r);
}
function zp(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "另一把" : "the other passkey";
  const i = fi(e.providerId, t);
  return i ? t === "zh" ? ra(i) : i : na(e.createdAt) ? t === "zh" ? Od(e, n, t) ? ` ${Td(e.createdAt, t)} 那把` : ra(`${Ju(e.createdAt, t, r)}那把`) : Od(e, n, t) ? `the ${Td(e.createdAt, t)} passkey` : `the ${Ju(e.createdAt, t, r)} passkey` : t === "zh" ? "另一把" : "the other passkey";
}
function ia(e, t) {
  return Ce(`${te("passkeyTwoKeys.step", { step: e })} · ${t}`);
}
function o0(e, t = {}) {
  if (e.mode === "add") {
    const n = t.uiContext?.firstKey ?? (t.existingProviderId !== void 0 ? { providerId: t.existingProviderId === null ? void 0 : t.existingProviderId } : void 0);
    return {
      title: "passkeyTwoKeys.addTitle",
      subtitle: ia(1, e.vaultHost),
      confirmLabel: "passkeyTwoKeys.addStep1Confirm",
      passkeyRotate: {
        stage: "two-keys-add-step1",
        vaultHost: e.vaultHost,
        ...n ? { firstKey: n } : {}
      },
      compact: !0,
      ...t.hideCancel ? { hideCancel: !0 } : {}
    };
  }
  if (e.mode === "replace") {
    const n = wa(), r = t.twoKey ?? !!t.uiContext?.otherKey, i = t.uiContext?.targetKey, o = r ? t.uiContext?.otherKey ?? (t.existingProviderId !== void 0 ? { providerId: t.existingProviderId === null ? void 0 : t.existingProviderId } : void 0) : null, a = r ? Fe("passkeyTwoKeys.replaceStep1ConfirmTwo", {
      otherShort: zp(o ?? void 0, n, i)
    }) : "passkeyTwoKeys.replaceStep1ConfirmOne";
    return {
      title: "passkeyTwoKeys.replaceTitle",
      subtitle: ia(1, e.vaultHost),
      confirmLabel: a,
      passkeyRotate: {
        stage: "two-keys-replace-step1",
        vaultHost: e.vaultHost,
        ...i ? { targetKey: i } : {},
        otherKey: r ? o ?? null : null,
        twoKey: r
      },
      compact: !0,
      ...t.hideCancel ? { hideCancel: !0 } : {}
    };
  }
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
function Qu(e, t = {}) {
  if (t.mode === "add") {
    const n = t.uiContext?.firstKey ?? (t.existingProviderId !== void 0 ? { providerId: t.existingProviderId === null ? void 0 : t.existingProviderId } : void 0), r = t.refusal === "legacy-apple-unconfirmed" && t.confirmAttemptId !== void 0;
    return {
      title: "passkeyTwoKeys.addStep2Title",
      subtitle: ia(2, e),
      confirmLabel: "passkeyTwoKeys.addStep2Confirm",
      passkeyRotate: {
        stage: "two-keys-add-step2",
        vaultHost: e,
        ...n ? { firstKey: n } : {},
        ...t.phone ? { phone: !0 } : {},
        ...t.refusal ? { refusal: t.refusal } : {},
        ...t.confirmAttemptId !== void 0 ? { confirmAttemptId: t.confirmAttemptId } : {}
      },
      compact: !0,
      ...t.hideCancel ? { hideCancel: !0 } : {},
      ...r ? {
        quietConfirmHint: "passkeyTwoKeys.legacyAppleHintAdd",
        quietConfirmLabel: "passkeyTwoKeys.legacyAppleConfirmAdd",
        quietConfirmAttemptId: t.confirmAttemptId
      } : {}
    };
  }
  if (t.mode === "replace") {
    const n = t.twoKey === !0, r = n ? t.uiContext?.otherKey ?? (t.existingProviderId !== void 0 ? { providerId: t.existingProviderId === null ? void 0 : t.existingProviderId } : void 0) : null, i = t.refusal === "legacy-apple-unconfirmed" && t.confirmAttemptId !== void 0;
    return {
      title: "passkeyTwoKeys.replaceStep2Title",
      subtitle: ia(2, e),
      confirmLabel: "passkeyTwoKeys.replaceStep2Confirm",
      passkeyRotate: {
        stage: "two-keys-replace-step2",
        vaultHost: e,
        otherKey: n ? r ?? null : null,
        twoKey: n,
        ...t.phone ? { phone: !0 } : {},
        ...t.refusal ? { refusal: t.refusal } : {},
        ...t.confirmAttemptId !== void 0 ? { confirmAttemptId: t.confirmAttemptId } : {}
      },
      compact: !0,
      ...t.hideCancel ? { hideCancel: !0 } : {},
      ...n ? { secondaryLinkLabel: "passkeyTwoKeys.replaceStep2RevokeLink" } : {},
      ...i ? {
        quietConfirmHint: "passkeyTwoKeys.legacyAppleHintReplace",
        quietConfirmLabel: "passkeyTwoKeys.legacyAppleConfirmReplace",
        quietConfirmAttemptId: t.confirmAttemptId
      } : {}
    };
  }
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
function RP(e, t = {}) {
  return {
    title: "passkeyTwoKeys.revokeTitle",
    subtitle: Ce(e),
    confirmLabel: "passkeyTwoKeys.revokeConfirm",
    cancelLabel: "passkeyTwoKeys.back",
    passkeyRotate: {
      stage: "two-keys-revoke",
      vaultHost: e,
      ...t.targetKey ? { targetKey: t.targetKey } : {},
      ...t.otherKey ? { otherKey: t.otherKey } : {}
    },
    compact: !0
  };
}
function a0(e, t = {}) {
  return e.mode === "add" ? {
    title: "passkeyTwoKeys.addStep3Title",
    subtitle: ia(3, e.vaultHost),
    confirmLabel: "passkeyTwoKeys.step3Confirm",
    passkeyRotate: {
      stage: "two-keys-add-step3",
      vaultHost: e.vaultHost,
      ...t.newProviderId !== void 0 ? { newProviderId: t.newProviderId } : {},
      ...t.failed ? { failed: !0 } : {}
    },
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  } : e.mode === "replace" ? {
    title: "passkeyTwoKeys.addStep3Title",
    subtitle: ia(3, e.vaultHost),
    confirmLabel: "passkeyTwoKeys.step3Confirm",
    passkeyRotate: {
      stage: "two-keys-replace-step3",
      vaultHost: e.vaultHost,
      ...t.failed ? { failed: !0 } : {}
    },
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  } : {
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
function ow(e) {
  return {
    title: e.outcome === "unknown" ? "passkeyTwoKeys.expiredUnknownTitle" : "passkeyTwoKeys.expiredTitle",
    subtitle: Ce(e.vaultHost),
    confirmLabel: "passkeyTwoKeys.close",
    hideCancel: !0,
    passkeyRotate: {
      stage: "two-keys-expired",
      vaultHost: e.vaultHost,
      outcome: e.outcome,
      flow: e.flow
    },
    compact: !0
  };
}
function s0(e) {
  const t = wa(), n = e.failedKey.label && e.failedKey.label.length > 0 ? e.failedKey.label : r0(e.failedKey, t, e.otherKey), r = e.otherKey.label && e.otherKey.label.length > 0 ? t === "zh" ? ra(e.otherKey.label) : e.otherKey.label : zp(e.otherKey, t, e.failedKey);
  return {
    title: Fe("passkeyTwoKeys.otherKeyTitle", { failedName: n }),
    subtitle: Ce(e.subject),
    confirmLabel: Fe("passkeyTwoKeys.otherKeyConfirm", { otherShort: r }),
    passkeyRotate: {
      stage: "two-keys-open-with-other",
      subject: e.subject,
      failedKey: e.failedKey,
      otherKey: e.otherKey
    },
    compact: !0,
    ...e.hideCancel ? { hideCancel: !0 } : {}
  };
}
function c0(e) {
  return {
    title: e.only ? "passkeyTwoKeys.noneOpenOnlyTitle" : "passkeyTwoKeys.noneOpenTitle",
    subtitle: Ce(e.subject),
    confirmLabel: "passkeyTwoKeys.tryAgain",
    passkeyRotate: {
      stage: "two-keys-nothing-opens",
      subject: e.subject,
      only: e.only
    },
    compact: !0,
    ...e.hideCancel ? { hideCancel: !0 } : {}
  };
}
function BP() {
  return {
    title: "passkeyRotate.tap2Title",
    subtitle: "passkeyRotate.tap2Step",
    status: "passkeyRotate.tap2Waiting"
  };
}
function vc(e, t, n) {
  const r = document.createElement("div");
  r.className = "compact-fact-row";
  const i = document.createElement("dt");
  i.className = "compact-fact-label", le(i, t);
  const o = document.createElement("dd");
  o.className = "raw" in n && n.mono ? "compact-fact-value compact-fact-mono" : "compact-fact-value", "raw" in n ? Be(o, n.raw) : le(o, n.key, n.params), r.append(i, o), e.append(r);
}
function Ke(e, t) {
  const n = document.createElement("p");
  return t && (n.className = t), "raw" in e ? Be(n, e.raw) : le(n, e.key, e.params), n;
}
function aw(e, t) {
  const n = document.createElement("details");
  n.className = "pk-two-details", t && (n.open = !0);
  const r = document.createElement("summary");
  le(r, "passkeyTwoKeys.otherPlacesSummary");
  const i = document.createElement("ul"), o = document.createElement("li"), a = document.createElement("span");
  a.className = "pk-two-details-lead", le(a, "passkeyTwoKeys.otherPlacesHardwareLead");
  const s = document.createElement("span");
  le(s, "passkeyTwoKeys.otherPlacesHardwareNote"), o.append(a, s);
  const c = document.createElement("li"), d = document.createElement("span");
  d.className = "pk-two-details-lead", le(d, "passkeyTwoKeys.otherPlacesOtherLead");
  const l = document.createElement("span");
  le(l, "passkeyTwoKeys.otherPlacesOtherNote"), c.append(d, l), i.append(o, c), n.append(r, i), e.append(n);
}
function sw(e, t, n) {
  const r = wa(), i = Rd(t, r);
  if (Mc(t)) {
    e.append(
      Ke({
        key: n ? "passkeyTwoKeys.putElsewhereApplePhone" : "passkeyTwoKeys.putElsewhereAppleDesktop"
      })
    );
    return;
  }
  if (i) {
    e.append(Ke({ key: "passkeyTwoKeys.putElsewhereOther", params: { taken: i.trimEnd() } }));
    return;
  }
  e.append(Ke({ key: "passkeyTwoKeys.putElsewhereUnknown" }));
}
function cw(e, t, n) {
  const r = wa(), i = Rd(n.stays, r), o = document.createElement("p");
  if (o.className = "pk-two-alert", o.setAttribute("role", "alert"), t === "held") {
    le(o, "passkeyTwoKeys.refusedHeld"), e.append(o);
    return;
  }
  if (t === "unsupported") {
    le(o, "passkeyTwoKeys.refusedUnsupported"), e.append(o), e.append(Ke({ key: "passkeyTwoKeys.refusedUnsupportedAside" }, "pk-two-aside"));
    return;
  }
  if (t === "legacy-apple-unconfirmed") {
    const s = r === "zh" ? gs : ms;
    le(
      o,
      n.mode === "add" ? "passkeyTwoKeys.legacyAppleErrorAdd" : "passkeyTwoKeys.legacyAppleErrorReplace"
    ), e.append(o), e.append(Ke({ key: "passkeyTwoKeys.refusedLeftBehind", params: { place: s } }, "pk-two-aside"));
    return;
  }
  const a = i ?? (r === "zh" ? gs : ms);
  le(
    o,
    n.mode === "add" ? "passkeyTwoKeys.refusedSamePlaceAdd" : "passkeyTwoKeys.refusedSamePlaceReplace",
    { taken: a }
  ), e.append(o), e.append(
    Ke({ key: "passkeyTwoKeys.refusedLeftBehind", params: { place: a.trimStart() } }, "pk-two-aside")
  );
}
function dw(e, t) {
  const n = document.createElement("div");
  n.className = "pk-two-busy", n.setAttribute("role", "status");
  const r = document.createElement("span");
  r.className = "pk-two-spinner", r.setAttribute("aria-hidden", "true");
  const i = document.createElement("span");
  le(i, t), n.append(r, i), e.append(n);
}
function xo(e, t) {
  if (Be(e, ""), t.stage === "authorize" || t.stage === "create" || t.stage === "verify") {
    const i = document.createElement("dl");
    i.className = "compact-facts", vc(i, "passkeyRotate.vault", { raw: t.vaultHost, mono: !0 }), t.stage === "authorize" ? vc(i, "passkeyRotate.tap1ProtectedItems", {
      key: t.protectedCount === 1 ? "passkeyRotate.tap1ProtectedCountOne" : "passkeyRotate.tap1ProtectedCountMany",
      params: { count: t.protectedCount }
    }) : t.stage === "create" ? vc(i, "passkeyRotate.tap2OldPasskey", {
      key: "passkeyRotate.tap2OldPasskeyValue"
    }) : vc(i, "passkeyRotate.tap3AfterVerify", {
      key: "passkeyRotate.tap3AfterVerifyValue"
    }), e.append(i);
    return;
  }
  const n = document.createElement("div");
  n.className = "pk-two-body";
  const r = wa();
  if (t.stage === "two-keys-add-step1") {
    n.append(Ke({ key: "passkeyTwoKeys.addStep1Body" }));
    const i = Rd(t.firstKey, r), o = Mc(t.firstKey);
    if (i) {
      const a = o ? r === "zh" ? " 1Password " : "1Password" : r === "zh" ? gs : ms;
      n.append(Ke({ key: "passkeyTwoKeys.addStep1Separate", params: { suggested: a, taken: i } }));
    } else
      n.append(Ke({ key: "passkeyTwoKeys.addStep1SeparateUnknown" }));
    o && aw(n, t.placesOpen), e.append(n);
    return;
  }
  if (t.stage === "two-keys-add-step2") {
    sw(n, t.firstKey, t.phone), Mc(t.firstKey) && aw(n, t.placesOpen), t.refusal && cw(n, t.refusal, { mode: "add", stays: t.firstKey }), e.append(n);
    return;
  }
  if (t.stage === "two-keys-add-step3") {
    const i = fi(t.newProviderId, r);
    if (n.append(
      Ke(i ? { key: "passkeyTwoKeys.addStep3BodyPlace", params: { place: i } } : { key: "passkeyTwoKeys.addStep3Body" })
    ), t.failed) {
      const o = document.createElement("p");
      o.className = "pk-two-alert", o.setAttribute("role", "alert"), le(o, "passkeyTwoKeys.addStep3Failed"), n.append(o);
    }
    e.append(n);
    return;
  }
  if (t.stage === "two-keys-replace-step1") {
    const i = iw(t.targetKey, r, t.otherKey);
    if (n.append(Ke({ key: "passkeyTwoKeys.replaceStep1Lead", params: { oldKey: i } }, "pk-two-lead")), t.twoKey) {
      const o = zp(t.otherKey ?? void 0, r, t.targetKey).trim();
      n.append(Ke({ key: "passkeyTwoKeys.replaceStep1BodyTwo", params: { otherShort: o } }));
    } else
      n.append(Ke({ key: "passkeyTwoKeys.replaceStep1BodyOne" }));
    n.append(Ke({ key: "passkeyTwoKeys.replaceStep1BackupNote" })), e.append(n);
    return;
  }
  if (t.stage === "two-keys-replace-step2") {
    if (!t.twoKey)
      n.append(Ke({ key: "passkeyTwoKeys.replaceStep2OnlyWhere" }));
    else {
      const i = Rd(t.otherKey ?? void 0, r);
      i && !Mc(t.otherKey ?? void 0) ? n.append(Ke({ key: "passkeyTwoKeys.replaceStep2OtherWhere", params: { taken: i } })) : sw(n, t.otherKey ?? void 0, t.phone);
    }
    t.refusal && cw(n, t.refusal, { mode: "replace", stays: t.otherKey ?? void 0 }), e.append(n);
    return;
  }
  if (t.stage === "two-keys-revoke") {
    const i = iw(t.targetKey, r, t.otherKey), o = i0(t.otherKey, r, t.targetKey);
    n.append(Ke({ key: "passkeyTwoKeys.revokeLead", params: { oldKey: i } }, "pk-two-lead")), n.append(Ke({ key: "passkeyTwoKeys.revokeBody", params: { otherKey: o } })), e.append(n);
    return;
  }
  if (t.stage === "two-keys-replace-step3") {
    if (n.append(Ke({ key: "passkeyTwoKeys.replaceStep3Body" })), t.failed) {
      const i = document.createElement("p");
      i.className = "pk-two-alert", i.setAttribute("role", "alert"), le(i, "passkeyTwoKeys.addStep3Failed"), n.append(i);
    }
    e.append(n);
    return;
  }
  if (t.stage === "two-keys-preparing") {
    dw(n, "passkeyTwoKeys.preparingBusy"), e.append(n);
    return;
  }
  if (t.stage === "two-keys-reencrypting") {
    dw(n, "passkeyTwoKeys.reencryptingBusy"), e.append(n);
    return;
  }
  if (t.stage === "two-keys-expired") {
    t.outcome === "unknown" ? n.append(
      Ke({
        key: t.flow === "add" ? "passkeyTwoKeys.expiredUnknownBodyAdd" : "passkeyTwoKeys.expiredUnknownBodyReplace"
      })
    ) : (n.append(Ke({ key: "passkeyTwoKeys.expiredBody" })), t.outcome === "unchanged-made" && n.append(Ke({ key: "passkeyTwoKeys.expiredMadeAside" }))), e.append(n);
    return;
  }
  if (t.stage === "two-keys-open-with-other") {
    n.append(Ke({ key: "passkeyTwoKeys.otherKeyBody" })), e.append(n);
    return;
  }
  n.append(Ke({ key: "passkeyTwoKeys.noneOpenBody" })), n.append(Ke({ key: "passkeyTwoKeys.noneOpenKeep" }, "pk-two-lead")), e.append(n);
}
let Np = null, Mp = 0;
function KP(e) {
  Np = e;
}
function mt() {
  return Date.now() < Mp;
}
function $P() {
  Mp = Date.now() + 150, Np?.("ui.show");
}
function UP() {
  Mp = 0, Np?.("ui.hide");
}
function HP() {
  const e = document.getElementById("page"), t = e?.querySelector(".card"), n = e?.querySelector("h1"), r = e?.querySelector(".sub"), i = e?.querySelector(".body"), o = e?.querySelector(".card-scroll"), a = e?.querySelector(".card-footer");
  if (!t || !n || !r || !i || !o || !a)
    throw new Error("sandbox UI is unavailable");
  return {
    card: t,
    title: n,
    subtitle: r,
    body: i,
    scroll: o,
    footer: a
  };
}
function d0(e) {
  e.querySelectorAll(".dynamic").forEach((t) => t.remove());
}
function Ce(e) {
  return { text: e };
}
function Fe(e, t) {
  return { key: e, params: t };
}
function ie(e, t) {
  if (typeof t == "string") {
    le(e, t);
    return;
  }
  if ("text" in t) {
    Be(e, t.text);
    return;
  }
  le(e, t.key, t.params);
}
function dn(e, t, n) {
  const r = HP();
  return document.body.classList.add("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm"), $P(), r.card.classList.remove("confirm-card"), r.card.classList.remove("compact-card"), ie(r.title, e), ie(r.subtitle, t), n ? ie(r.body, n) : Be(r.body, ""), d0(r.card), r;
}
function gl() {
  document.body.classList.remove("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm");
  const e = document.getElementById("page")?.querySelector(".card");
  e && (e.classList.remove("confirm-card"), e.classList.remove("compact-card"), d0(e)), UP();
}
function fe(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic"), (e.querySelector(".card-scroll") ?? e).append(t);
}
function lw(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic");
  const n = e.querySelector(".card-footer");
  if (!n) throw new Error("sandbox confirmation footer is unavailable");
  n.append(t);
}
function LP(e) {
  const t = document.createElement("div");
  if (t.className = "detail-value", e.variant === "chips") {
    t.classList.add("detail-chips");
    for (const r of e.values) {
      const i = document.createElement("span");
      i.className = `detail-chip${e.tone === "warning" ? " detail-chip-warning" : ""}`, ie(i, r), t.append(i);
    }
    return t;
  }
  const n = document.createElement(e.variant === "command" ? "code" : "span");
  return n.className = e.variant === "command" ? "detail-command" : e.variant === "mono" ? "detail-mono" : "detail-text", ie(n, e.value), e.variant === "mono" && (n.title = n.textContent ?? ""), t.append(n), t;
}
function l0(e) {
  const t = document.createElement("div");
  t.className = "confirmation-details";
  for (const n of e.rows) {
    const r = document.createElement("div");
    r.className = "detail-row";
    const i = document.createElement("span");
    i.className = "detail-label", ie(i, n.label), r.append(i, LP(n)), t.append(r);
  }
  return t;
}
function zP(e, t, n) {
  if (Be(e, ""), e.append(l0(t)), n) {
    const r = document.createElement("p");
    r.className = "confirmation-note", ie(r, n), e.append(r);
  }
}
function vt(e) {
  const t = document.createElement("button");
  return t.type = "button", t.className = "action dynamic", ie(t, e), t;
}
function Bd(e = Ce("")) {
  const t = document.createElement("p");
  return t.className = "setup-status dynamic", ie(t, e), t;
}
let kc = null;
const ef = /* @__PURE__ */ new Set();
function NP(e) {
  return ef.add(e), () => ef.delete(e);
}
function u0() {
  return new Error("operation-superseded");
}
function MP(e) {
  const t = e.reason;
  return t instanceof Error ? t : u0();
}
function xt(e, t = {}) {
  for (const r of ef) r(t);
  kc?.abort(u0());
  const n = new AbortController();
  return kc = n, Promise.resolve().then(() => e(n.signal)).finally(() => {
    kc === n && (kc = null);
  });
}
function We(e, t, n, r) {
  const i = dn(e.title, e.subtitle, e.review ? void 0 : e.body);
  document.body.classList.add("confirming"), i.card.classList.add("confirm-card"), e.compact && (document.body.classList.add("compact-confirm"), i.card.classList.add("compact-card")), e.standardReveal ? zI(i.body, e.standardReveal) : e.standardUpgrade ? NI(i.body, e.standardUpgrade) : e.standardUpgradeKey ? PP(i.body, e.standardUpgradeKey) : e.passkeyRotate ? xo(i.body, e.passkeyRotate) : e.policyDowngrade ? TI(i.body, e.policyDowngrade) : e.review ? UI(i.body, e.review, {
    session: e.reviewSession,
    rows: e.details && l0(e.details)
  }) : e.details && zP(i.body, e.details, e.body);
  const o = vt(e.confirmLabel), a = e.hideCancel ? null : vt("common.cancel");
  return a && (a.classList.add("secondary"), lw(i.card, a)), lw(i.card, o), o.disabled = !0, new Promise((s, c) => {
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
      h(() => c(MP(t)));
    }, p = (g) => {
      g.key === "Escape" && h(() => c(new Error("operation-cancelled")));
    }, h = (g) => {
      d || (d = !0, clearTimeout(u), l?.dispose(), t.removeEventListener("abort", f), e.hideCancel && typeof window < "u" && typeof window.removeEventListener == "function" && window.removeEventListener("keydown", p), gl(), g());
    };
    if (t.aborted) {
      f();
      return;
    }
    t.addEventListener("abort", f, { once: !0 }), e.hideCancel && typeof window < "u" && typeof window.addEventListener == "function" && window.addEventListener("keydown", p), o.addEventListener("click", () => {
      if (o.disabled) return;
      o.disabled = !0, a && (a.disabled = !0);
      let g;
      try {
        l?.assertCurrent(), g = r ? r() : Promise.resolve();
      } catch (w) {
        h(() => c(w));
        return;
      }
      g.then(
        () => h(s),
        (w) => h(() => c(w))
      );
    }), a?.addEventListener(
      "click",
      () => {
        h(() => c(new Error("operation-cancelled")));
      },
      { once: !0 }
    );
  });
}
function Kd(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function DP(e) {
  return new Promise((t, n) => {
    const r = () => n(Kd(e));
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function Jl(e) {
  if (e?.aborted) throw Kd(e);
}
async function tf(e) {
  const t = xp(e.wrapMeta), n = Li(t.wrapMeta);
  let r;
  try {
    const i = await Promise.race([
      Jo(n, e.currentRpId, e.abortSignal, e.preferredCredentialId).then(
        (o) => {
          if (e.abortSignal?.aborted)
            throw o.prfOutput.fill(0), Kd(e.abortSignal);
          return o;
        },
        (o) => {
          throw e.abortSignal?.aborted ? Kd(e.abortSignal) : o;
        }
      ),
      ...e.abortSignal ? [DP(e.abortSignal)] : []
    ]);
    return r = i.prfOutput, await Ks({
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
async function Ks(e) {
  const t = xp(e.wrapMeta);
  let n;
  try {
    Jl(e.abortSignal);
    const r = await dl(t.wrapMeta, {
      kind: "passkey",
      prfOutput: e.assertion.prfOutput,
      prfSalt: e.assertion.prfSalt,
      ...e.assertion.credentialId ? { credentialId: e.assertion.credentialId } : {},
      ...e.assertion.uv !== void 0 ? { uv: e.assertion.uv } : {},
      ...e.assertion.authFlags ? { authFlags: e.assertion.authFlags } : {}
    });
    n = r.vmk, Jl(e.abortSignal);
    const { rootSha256: i, rootUnlockProof: o } = await gE(n, t.wrapMeta);
    Jl(e.abortSignal);
    const a = kv({
      vmk: n,
      wrapMeta: t.wrapMeta,
      freshSetup: !1,
      scopeId: t.scopeId,
      ...e.policy ? { policy: e.policy } : {},
      ...e.onCommitted ? { onCommitted: e.onCommitted } : {}
    });
    return n = void 0, {
      state: a.state,
      rpId: e.currentRpId,
      expiresAt: a.expiresAt,
      copyIndex: r.copyIndex,
      ...r.credentialId ? { credentialId: r.credentialId } : {},
      otherCopyCorrupt: r.otherCopyCorrupt,
      rootSha256: i,
      rootUnlockProof: o
    };
  } finally {
    e.assertion.prfOutput.fill(0), n?.fill(0);
  }
}
function FP(e) {
  if (typeof e != "object" || e === null)
    throw new y("invalid_payload", "request payload must be an object");
  return e;
}
function jP(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new y("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function uw(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new y("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function VP(e) {
  const t = FP(e), n = t.kind === "keypair" ? "keypair" : t.kind === "static" ? "static" : null;
  if (!n) throw new y("invalid_payload", "kind must be static or keypair");
  const r = uw(t.name, "name");
  if (t.rootMetadata !== void 0) throw new y("invalid_payload", "seal cannot set vault root metadata");
  const i = jP(t.wrapMeta, "wrapMeta");
  if (n === "static") {
    if (t.curve !== void 0) throw new y("invalid_payload", "static seal cannot carry a curve");
    if (t.inputMode !== "parent-value")
      throw new y("invalid_payload", "static seal inputMode must be parent-value");
    return {
      name: r,
      kind: "static",
      inputMode: "parent-value",
      value: uw(t.value, "value"),
      wrapMeta: i
    };
  }
  if (t.inputMode !== void 0)
    throw new y("invalid_payload", "keypair seal is generate-only and does not accept inputMode");
  if (t.value !== void 0)
    throw new y("invalid_payload", "keypair seal cannot accept parent-provided private key material");
  let o;
  try {
    o = Ar(t.curve);
  } catch {
    throw new y("invalid_payload", "unsupported signing curve");
  }
  return {
    name: r,
    kind: "keypair",
    ...t.curve !== void 0 ? { curve: o } : {},
    wrapMeta: i
  };
}
const WP = "1.2.3";
let an = class nf extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof nf ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof nf && n.cause.docsPath || n.docsPath, o = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...i ? [`Docs: https://abitype.dev${i}`] : [],
      ...r ? [`Details: ${r}`] : [],
      `Version: abitype@${WP}`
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
function Er(e, t) {
  return e.exec(t)?.groups;
}
const f0 = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, p0 = /^u?int(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/, h0 = /^\(.+?\).*?$/, fw = /^tuple(?<array>(\[(\d*)\])*)$/;
function rf(e) {
  let t = e.type;
  if (fw.test(e.type) && "components" in e) {
    t = "(";
    const n = e.components.length;
    for (let i = 0; i < n; i++) {
      const o = e.components[i];
      t += rf(o), i < n - 1 && (t += ", ");
    }
    const r = Er(fw, e.type);
    return t += `)${r?.array || ""}`, rf({
      ...e,
      type: t
    });
  }
  return "indexed" in e && e.indexed && (t = `${t} indexed`), e.name ? `${t} ${e.name}` : t;
}
function Aa(e) {
  let t = "";
  const n = e.length;
  for (let r = 0; r < n; r++) {
    const i = e[r];
    t += rf(i), r !== n - 1 && (t += ", ");
  }
  return t;
}
function qP(e) {
  return e.type === "function" ? `function ${e.name}(${Aa(e.inputs)})${e.stateMutability && e.stateMutability !== "nonpayable" ? ` ${e.stateMutability}` : ""}${e.outputs?.length ? ` returns (${Aa(e.outputs)})` : ""}` : e.type === "event" ? `event ${e.name}(${Aa(e.inputs)})` : e.type === "error" ? `error ${e.name}(${Aa(e.inputs)})` : e.type === "constructor" ? `constructor(${Aa(e.inputs)})${e.stateMutability === "payable" ? " payable" : ""}` : e.type === "fallback" ? `fallback() external${e.stateMutability === "payable" ? " payable" : ""}` : "receive() external payable";
}
const y0 = /^error (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function GP(e) {
  return y0.test(e);
}
function ZP(e) {
  return Er(y0, e);
}
const w0 = /^event (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function YP(e) {
  return w0.test(e);
}
function XP(e) {
  return Er(w0, e);
}
const g0 = /^function (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)(?: (?<scope>external|public{1}))?(?: (?<stateMutability>pure|view|nonpayable|payable{1}))?(?: returns\s?\((?<returns>.*?)\))?$/;
function JP(e) {
  return g0.test(e);
}
function QP(e) {
  return Er(g0, e);
}
const m0 = /^struct (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*) \{(?<properties>.*?)\}$/;
function b0(e) {
  return m0.test(e);
}
function eC(e) {
  return Er(m0, e);
}
const v0 = /^constructor\((?<parameters>.*?)\)(?:\s(?<stateMutability>payable{1}))?$/;
function tC(e) {
  return v0.test(e);
}
function nC(e) {
  return Er(v0, e);
}
const k0 = /^fallback\(\) external(?:\s(?<stateMutability>payable{1}))?$/;
function rC(e) {
  return k0.test(e);
}
function iC(e) {
  return Er(k0, e);
}
const oC = /^receive\(\) external payable$/;
function aC(e) {
  return oC.test(e);
}
const sC = /* @__PURE__ */ new Set(["indexed"]), of = /* @__PURE__ */ new Set([
  "calldata",
  "memory",
  "storage"
]);
class cC extends an {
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
class dC extends an {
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
class lC extends an {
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
class uC extends an {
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
class fC extends an {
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
class pC extends an {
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
class hC extends an {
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
class ga extends an {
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
class yC extends an {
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
class wC extends an {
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
class gC extends an {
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
class mC extends an {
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
function bC(e, t, n) {
  let r = "";
  if (n)
    for (const i of Object.entries(n)) {
      if (!i)
        continue;
      let o = "";
      for (const a of i[1])
        o += `[${a.type}${a.name ? `:${a.name}` : ""}]`;
      r += `(${i[0]}{${o}})`;
    }
  return t ? `${t}:${e}${r}` : `${e}${r}`;
}
const Ql = /* @__PURE__ */ new Map([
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
function vC(e, t = {}) {
  if (JP(e))
    return kC(e, t);
  if (YP(e))
    return xC(e, t);
  if (GP(e))
    return SC(e, t);
  if (tC(e))
    return _C(e, t);
  if (rC(e))
    return AC(e);
  if (aC(e))
    return {
      type: "receive",
      stateMutability: "payable"
    };
  throw new yC({ signature: e });
}
function kC(e, t = {}) {
  const n = QP(e);
  if (!n)
    throw new ga({ signature: e, type: "function" });
  const r = hn(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(Yi(r[s], {
      modifiers: of,
      structs: t,
      type: "function"
    }));
  const a = [];
  if (n.returns) {
    const s = hn(n.returns), c = s.length;
    for (let d = 0; d < c; d++)
      a.push(Yi(s[d], {
        modifiers: of,
        structs: t,
        type: "function"
      }));
  }
  return {
    name: n.name,
    type: "function",
    stateMutability: n.stateMutability ?? "nonpayable",
    inputs: i,
    outputs: a
  };
}
function xC(e, t = {}) {
  const n = XP(e);
  if (!n)
    throw new ga({ signature: e, type: "event" });
  const r = hn(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(Yi(r[a], {
      modifiers: sC,
      structs: t,
      type: "event"
    }));
  return { name: n.name, type: "event", inputs: i };
}
function SC(e, t = {}) {
  const n = ZP(e);
  if (!n)
    throw new ga({ signature: e, type: "error" });
  const r = hn(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(Yi(r[a], { structs: t, type: "error" }));
  return { name: n.name, type: "error", inputs: i };
}
function _C(e, t = {}) {
  const n = nC(e);
  if (!n)
    throw new ga({ signature: e, type: "constructor" });
  const r = hn(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(Yi(r[a], { structs: t, type: "constructor" }));
  return {
    type: "constructor",
    stateMutability: n.stateMutability ?? "nonpayable",
    inputs: i
  };
}
function AC(e) {
  const t = iC(e);
  if (!t)
    throw new ga({ signature: e, type: "fallback" });
  return {
    type: "fallback",
    stateMutability: t.stateMutability ?? "nonpayable"
  };
}
const EC = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*(?:\spayable)?)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, IC = /^\((?<type>.+?)\)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, PC = /^u?int$/;
function Yi(e, t) {
  const n = bC(e, t?.type, t?.structs);
  if (Ql.has(n))
    return Ql.get(n);
  const r = h0.test(e), i = Er(r ? IC : EC, e);
  if (!i)
    throw new lC({ param: e });
  if (i.name && TC(i.name))
    throw new uC({ param: e, name: i.name });
  const o = i.name ? { name: i.name } : {}, a = i.modifier === "indexed" ? { indexed: !0 } : {}, s = t?.structs ?? {};
  let c, d = {};
  if (r) {
    c = "tuple";
    const u = hn(i.type), f = [], p = u.length;
    for (let h = 0; h < p; h++)
      f.push(Yi(u[h], { structs: s }));
    d = { components: f };
  } else if (i.type in s)
    c = "tuple", d = { components: s[i.type] };
  else if (PC.test(i.type))
    c = `${i.type}256`;
  else if (i.type === "address payable")
    c = "address";
  else if (c = i.type, t?.type !== "struct" && !x0(c))
    throw new dC({ type: c });
  if (i.modifier) {
    if (!t?.modifiers?.has?.(i.modifier))
      throw new fC({
        param: e,
        type: t?.type,
        modifier: i.modifier
      });
    if (of.has(i.modifier) && !OC(c, !!i.array))
      throw new pC({
        param: e,
        type: t?.type,
        modifier: i.modifier
      });
  }
  const l = {
    type: `${c}${i.array ?? ""}`,
    ...o,
    ...a,
    ...d
  };
  return Ql.set(n, l), l;
}
function hn(e, t = [], n = "", r = 0) {
  const i = e.trim().length;
  for (let o = 0; o < i; o++) {
    const a = e[o], s = e.slice(o + 1);
    switch (a) {
      case ",":
        return r === 0 ? hn(s, [...t, n.trim()]) : hn(s, t, `${n}${a}`, r);
      case "(":
        return hn(s, t, `${n}${a}`, r + 1);
      case ")":
        return hn(s, t, `${n}${a}`, r - 1);
      default:
        return hn(s, t, `${n}${a}`, r);
    }
  }
  if (n === "")
    return t;
  if (r !== 0)
    throw new mC({ current: n, depth: r });
  return t.push(n.trim()), t;
}
function x0(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || f0.test(e) || p0.test(e);
}
const CC = /^(?:after|alias|anonymous|apply|auto|byte|calldata|case|catch|constant|copyof|default|defined|error|event|external|false|final|function|immutable|implements|in|indexed|inline|internal|let|mapping|match|memory|mutable|null|of|override|partial|private|promise|public|pure|reference|relocatable|return|returns|sizeof|static|storage|struct|super|supports|switch|this|true|try|typedef|typeof|var|view|virtual)$/;
function TC(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || e === "tuple" || f0.test(e) || p0.test(e) || CC.test(e);
}
function OC(e, t) {
  return t || e === "bytes" || e === "string" || e === "tuple";
}
function RC(e) {
  const t = {}, n = e.length;
  for (let a = 0; a < n; a++) {
    const s = e[a];
    if (!b0(s))
      continue;
    const c = eC(s);
    if (!c)
      throw new ga({ signature: s, type: "struct" });
    const d = c.properties.split(";"), l = [], u = d.length;
    for (let f = 0; f < u; f++) {
      const h = d[f].trim();
      if (!h)
        continue;
      const g = Yi(h, {
        type: "struct"
      });
      l.push(g);
    }
    if (!l.length)
      throw new wC({ signature: s });
    t[c.name] = l;
  }
  const r = {}, i = Object.entries(t), o = i.length;
  for (let a = 0; a < o; a++) {
    const [s, c] = i[a];
    r[s] = S0(c, t);
  }
  return r;
}
const BC = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*)(?<array>(?:\[\d*?\])+?)?$/;
function S0(e = [], t = {}, n = /* @__PURE__ */ new Set()) {
  const r = [], i = e.length;
  for (let o = 0; o < i; o++) {
    const a = e[o];
    if (h0.test(a.type))
      r.push(a);
    else {
      const c = Er(BC, a.type);
      if (!c?.type)
        throw new hC({ abiParameter: a });
      const { array: d, type: l } = c;
      if (l in t) {
        if (n.has(l))
          throw new gC({ type: l });
        r.push({
          ...a,
          type: `tuple${d ?? ""}`,
          components: S0(t[l], t, /* @__PURE__ */ new Set([...n, l]))
        });
      } else if (x0(l))
        r.push(a);
      else
        throw new cC({ type: l });
    }
  }
  return r;
}
function KC(e) {
  const t = RC(e), n = [], r = e.length;
  for (let i = 0; i < r; i++) {
    const o = e[i];
    b0(o) || n.push(vC(o, t));
  }
  return n;
}
function _0(e, { includeName: t = !1 } = {}) {
  return e ? e.map((n) => $C(n, { includeName: t })).join(t ? ", " : ",") : "";
}
function $C(e, { includeName: t }) {
  return e.type.startsWith("tuple") ? `(${_0(e.components, { includeName: t })})${e.type.slice(5)}` : e.type + (t && e.name ? ` ${e.name}` : "");
}
function $s(e, { strict: t = !0 } = {}) {
  return !e || typeof e != "string" ? !1 : t ? /^0x[0-9a-fA-F]*$/.test(e) : e.startsWith("0x");
}
function Qe(e) {
  return $s(e, { strict: !1 }) ? Math.ceil((e.length - 2) / 2) : e.length;
}
const A0 = "2.54.6";
let eu = {
  getDocsUrl: ({ docsBaseUrl: e, docsPath: t = "", docsSlug: n }) => t ? `${e ?? "https://viem.sh"}${t}${n ? `#${n}` : ""}` : void 0,
  version: `viem@${A0}`
};
class ue extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof ue ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof ue && n.cause.docsPath || n.docsPath, o = eu.getDocsUrl?.({ ...n, docsPath: i }), a = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...o ? [`Docs: ${o}`] : [],
      ...r ? [`Details: ${r}`] : [],
      ...eu.version ? [`Version: ${eu.version}`] : []
    ].join(`
`);
    super(a, n.cause ? { cause: n.cause } : void 0), Object.defineProperty(this, "details", {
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
    }), this.details = r, this.docsPath = i, this.metaMessages = n.metaMessages, this.name = n.name ?? this.name, this.shortMessage = t, this.version = A0;
  }
  walk(t) {
    return E0(this, t);
  }
}
function E0(e, t) {
  return t?.(e) ? e : e && typeof e == "object" && "cause" in e && e.cause !== void 0 ? E0(e.cause, t) : t ? null : e;
}
class UC extends ue {
  constructor({ data: t, params: n, size: r }) {
    super([`Data size of ${r} bytes is too small for given parameters.`].join(`
`), {
      metaMessages: [
        `Params: (${_0(n, { includeName: !0 })})`,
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
class HC extends ue {
  constructor({ cause: t } = {}) {
    super('Cannot decode zero data ("0x") with ABI parameters.', {
      name: "AbiDecodingZeroDataError",
      cause: t
    });
  }
}
class LC extends ue {
  constructor({ expectedLength: t, givenLength: n, type: r }) {
    super([
      `ABI encoding array length mismatch for type ${r}.`,
      `Expected length: ${t}`,
      `Given length: ${n}`
    ].join(`
`), { name: "AbiEncodingArrayLengthMismatchError" });
  }
}
class zC extends ue {
  constructor({ expectedSize: t, value: n }) {
    super(`Size of bytes "${n}" (bytes${Qe(n)}) does not match expected size (bytes${t}).`, { name: "AbiEncodingBytesSizeMismatchError" });
  }
}
class NC extends ue {
  constructor({ expectedLength: t, givenLength: n }) {
    super([
      "ABI encoding params/values length mismatch.",
      `Expected length (params): ${t}`,
      `Given length (values): ${n}`
    ].join(`
`), { name: "AbiEncodingLengthMismatchError" });
  }
}
class MC extends ue {
  constructor({ expectedSize: t, givenSize: n }) {
    super(`Expected bytes${t}, got bytes${n}.`, {
      name: "BytesSizeMismatchError"
    });
  }
}
class DC extends ue {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid encoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiEncodingType" });
  }
}
class FC extends ue {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid decoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiDecodingType" });
  }
}
class jC extends ue {
  constructor(t) {
    super([`Value "${t}" is not a valid array.`].join(`
`), {
      name: "InvalidArrayError"
    });
  }
}
class I0 extends ue {
  constructor({ offset: t, position: n, size: r }) {
    super(`Slice ${n === "start" ? "starting" : "ending"} at offset "${t}" is out-of-bounds (size: ${r}).`, { name: "SliceOffsetOutOfBoundsError" });
  }
}
class P0 extends ue {
  constructor({ size: t, targetSize: n, type: r }) {
    super(`${r.charAt(0).toUpperCase()}${r.slice(1).toLowerCase()} size (${t}) exceeds padding size (${n}).`, { name: "SizeExceedsPaddingSizeError" });
  }
}
function ma(e, { dir: t, size: n = 32 } = {}) {
  return typeof e == "string" ? oi(e, { dir: t, size: n }) : VC(e, { dir: t, size: n });
}
function oi(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  const r = e.replace("0x", "");
  if (r.length > n * 2)
    throw new P0({
      size: Math.ceil(r.length / 2),
      targetSize: n,
      type: "hex"
    });
  return `0x${r[t === "right" ? "padEnd" : "padStart"](n * 2, "0")}`;
}
function VC(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  if (e.length > n)
    throw new P0({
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
class Dp extends ue {
  constructor({ max: t, min: n, signed: r, size: i, value: o }) {
    super(`Number "${o}" is not in safe ${i ? `${i * 8}-bit ${r ? "signed" : "unsigned"} ` : ""}integer range ${t ? `(${n} to ${t})` : `(above ${n})`}`, { name: "IntegerOutOfRangeError" });
  }
}
class WC extends ue {
  constructor(t) {
    super(`Bytes value "${t}" is not a valid boolean. The bytes array must contain a single byte of either a 0 or 1 value.`, {
      name: "InvalidBytesBooleanError"
    });
  }
}
class qC extends ue {
  constructor({ givenSize: t, maxSize: n }) {
    super(`Size cannot exceed ${n} bytes. Given size: ${t} bytes.`, { name: "SizeOverflowError" });
  }
}
function bs(e, { dir: t = "left" } = {}) {
  let n = typeof e == "string" ? e.replace("0x", "") : e, r = 0;
  for (let i = 0; i < n.length - 1 && n[t === "left" ? i : n.length - i - 1].toString() === "0"; i++)
    r++;
  return n = t === "left" ? n.slice(r) : n.slice(0, n.length - r), typeof e == "string" ? (n.length === 1 && t === "right" && (n = `${n}0`), `0x${n.length % 2 === 1 ? `0${n}` : n}`) : n;
}
function Qn(e, { size: t }) {
  if (Qe(e) > t)
    throw new qC({
      givenSize: Qe(e),
      maxSize: t
    });
}
function C0(e, t = {}) {
  const { signed: n } = t;
  t.size && Qn(e, { size: t.size });
  const r = BigInt(e);
  if (!n)
    return r;
  const i = (e.length - 2) / 2, o = (1n << BigInt(i) * 8n - 1n) - 1n;
  return r <= o ? r : r - BigInt(`0x${"f".padStart(i * 2, "f")}`) - 1n;
}
function Fp(e, t = {}) {
  const n = C0(e, t), r = Number(n);
  if (!Number.isSafeInteger(r))
    throw new Dp({
      max: `${Number.MAX_SAFE_INTEGER}`,
      min: `${Number.MIN_SAFE_INTEGER}`,
      signed: t.signed,
      size: t.size,
      value: `${n}n`
    });
  return r;
}
const GC = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function vs(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? de(e, t) : typeof e == "string" ? O0(e, t) : typeof e == "boolean" ? T0(e, t) : Ut(e, t);
}
function T0(e, t = {}) {
  const n = `0x${Number(e)}`;
  return typeof t.size == "number" ? (Qn(n, { size: t.size }), ma(n, { size: t.size })) : n;
}
function Ut(e, t = {}) {
  let n = "";
  for (let i = 0; i < e.length; i++)
    n += GC[e[i]];
  const r = `0x${n}`;
  return typeof t.size == "number" ? (Qn(r, { size: t.size }), ma(r, { dir: "right", size: t.size })) : r;
}
function de(e, t = {}) {
  const { signed: n, size: r } = t, i = BigInt(e);
  let o;
  r ? n ? o = (1n << BigInt(r) * 8n - 1n) - 1n : o = 2n ** (BigInt(r) * 8n) - 1n : typeof e == "number" && (o = BigInt(Number.MAX_SAFE_INTEGER));
  const a = typeof o == "bigint" && n ? -o - 1n : 0;
  if (o && i > o || i < a) {
    const c = typeof e == "bigint" ? "n" : "";
    throw new Dp({
      max: o ? `${o}${c}` : void 0,
      min: `${a}${c}`,
      signed: n,
      size: r,
      value: `${e}${c}`
    });
  }
  const s = `0x${(n && i < 0 ? (1n << BigInt(r * 8)) + BigInt(i) : i).toString(16)}`;
  return r ? ma(s, { size: r }) : s;
}
const ZC = /* @__PURE__ */ new TextEncoder();
function O0(e, t = {}) {
  const n = ZC.encode(e);
  return Ut(n, t);
}
const YC = /* @__PURE__ */ new TextEncoder();
function jp(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? JC(e, t) : typeof e == "boolean" ? XC(e, t) : $s(e) ? pi(e, t) : R0(e, t);
}
function XC(e, t = {}) {
  const n = new Uint8Array(1);
  return n[0] = Number(e), typeof t.size == "number" ? (Qn(n, { size: t.size }), ma(n, { size: t.size })) : n;
}
const cr = {
  zero: 48,
  nine: 57,
  A: 65,
  F: 70,
  a: 97,
  f: 102
};
function pw(e) {
  if (e >= cr.zero && e <= cr.nine)
    return e - cr.zero;
  if (e >= cr.A && e <= cr.F)
    return e - (cr.A - 10);
  if (e >= cr.a && e <= cr.f)
    return e - (cr.a - 10);
}
function pi(e, t = {}) {
  let n = e;
  t.size && (Qn(n, { size: t.size }), n = ma(n, { dir: "right", size: t.size }));
  let r = n.slice(2);
  r.length % 2 && (r = `0${r}`);
  const i = r.length / 2, o = new Uint8Array(i);
  for (let a = 0, s = 0; a < i; a++) {
    const c = pw(r.charCodeAt(s++)), d = pw(r.charCodeAt(s++));
    if (c === void 0 || d === void 0)
      throw new ue(`Invalid byte sequence ("${r[s - 2]}${r[s - 1]}" in "${r}").`);
    o[a] = c * 16 + d;
  }
  return o;
}
function JC(e, t) {
  const n = de(e, t);
  return pi(n);
}
function R0(e, t = {}) {
  const n = YC.encode(e);
  return typeof t.size == "number" ? (Qn(n, { size: t.size }), ma(n, { dir: "right", size: t.size })) : n;
}
const xc = /* @__PURE__ */ BigInt(2 ** 32 - 1), hw = /* @__PURE__ */ BigInt(32);
function QC(e, t = !1) {
  return t ? { h: Number(e & xc), l: Number(e >> hw & xc) } : { h: Number(e >> hw & xc) | 0, l: Number(e & xc) | 0 };
}
function eT(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: a, l: s } = QC(e[o], t);
    [r[o], i[o]] = [a, s];
  }
  return [r, i];
}
const tT = (e, t, n) => e << n | t >>> 32 - n, nT = (e, t, n) => t << n | e >>> 32 - n, rT = (e, t, n) => t << n - 32 | e >>> 64 - n, iT = (e, t, n) => e << n - 32 | t >>> 64 - n;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function oT(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function yw(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function ks(e, ...t) {
  if (!oT(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function $d(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function B0(e, t) {
  ks(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function aT(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function xs(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function tu(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Rn(e, t) {
  return e << 32 - t | e >>> t;
}
const sT = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function cT(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function dT(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = cT(e[t]);
  return e;
}
const ww = sT ? (e) => e : dT;
function lT(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Vp(e) {
  return typeof e == "string" && (e = lT(e)), ks(e), e;
}
class K0 {
}
function $0(e) {
  const t = (r) => e().update(Vp(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
const uT = BigInt(0), Ea = BigInt(1), fT = BigInt(2), pT = BigInt(7), hT = BigInt(256), yT = BigInt(113), U0 = [], H0 = [], L0 = [];
for (let e = 0, t = Ea, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], U0.push(2 * (5 * r + n)), H0.push((e + 1) * (e + 2) / 2 % 64);
  let i = uT;
  for (let o = 0; o < 7; o++)
    t = (t << Ea ^ (t >> pT) * yT) % hT, t & fT && (i ^= Ea << (Ea << /* @__PURE__ */ BigInt(o)) - Ea);
  L0.push(i);
}
const z0 = eT(L0, !0), wT = z0[0], gT = z0[1], gw = (e, t, n) => n > 32 ? rT(e, t, n) : tT(e, t, n), mw = (e, t, n) => n > 32 ? iT(e, t, n) : nT(e, t, n);
function mT(e, t = 24) {
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let a = 0; a < 10; a++)
      n[a] = e[a] ^ e[a + 10] ^ e[a + 20] ^ e[a + 30] ^ e[a + 40];
    for (let a = 0; a < 10; a += 2) {
      const s = (a + 8) % 10, c = (a + 2) % 10, d = n[c], l = n[c + 1], u = gw(d, l, 1) ^ n[s], f = mw(d, l, 1) ^ n[s + 1];
      for (let p = 0; p < 50; p += 10)
        e[a + p] ^= u, e[a + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let a = 0; a < 24; a++) {
      const s = H0[a], c = gw(i, o, s), d = mw(i, o, s), l = U0[a];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let a = 0; a < 50; a += 10) {
      for (let s = 0; s < 10; s++)
        n[s] = e[a + s];
      for (let s = 0; s < 10; s++)
        e[a + s] ^= ~n[(s + 2) % 10] & n[(s + 4) % 10];
    }
    e[0] ^= wT[r], e[1] ^= gT[r];
  }
  xs(n);
}
class Wp extends K0 {
  // NOTE: we accept arguments in bytes instead of bits here.
  constructor(t, n, r, i = !1, o = 24) {
    if (super(), this.pos = 0, this.posOut = 0, this.finished = !1, this.destroyed = !1, this.enableXOF = !1, this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.rounds = o, yw(r), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = aT(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    ww(this.state32), mT(this.state32, this.rounds), ww(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    $d(this), t = Vp(t), ks(t);
    const { blockLen: n, state: r } = this, i = t.length;
    for (let o = 0; o < i; ) {
      const a = Math.min(n - this.pos, i - o);
      for (let s = 0; s < a; s++)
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
    $d(this, !1), ks(t), this.finish();
    const n = this.state, { blockLen: r } = this;
    for (let i = 0, o = t.length; i < o; ) {
      this.posOut >= r && this.keccak();
      const a = Math.min(r - this.posOut, o - i);
      t.set(n.subarray(this.posOut, this.posOut + a), i), this.posOut += a, i += a;
    }
    return t;
  }
  xofInto(t) {
    if (!this.enableXOF)
      throw new Error("XOF is not possible for this instance");
    return this.writeInto(t);
  }
  xof(t) {
    return yw(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (B0(t, this), this.finished)
      throw new Error("digest() was already called");
    return this.writeInto(t), this.destroy(), t;
  }
  digest() {
    return this.digestInto(new Uint8Array(this.outputLen));
  }
  destroy() {
    this.destroyed = !0, xs(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: a } = this;
    return t || (t = new Wp(n, r, i, a, o)), t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = a, t.destroyed = this.destroyed, t;
  }
}
const bT = (e, t, n) => $0(() => new Wp(t, e, n)), vT = bT(1, 136, 256 / 8);
function Nn(e, t) {
  const n = t || "hex", r = vT($s(e, { strict: !1 }) ? jp(e) : e);
  return n === "bytes" ? r : vs(r);
}
const kT = (e) => Nn(jp(e));
function xT(e) {
  return kT(e);
}
function ST(e) {
  let t = !0, n = "", r = 0, i = "", o = !1;
  for (let a = 0; a < e.length; a++) {
    const s = e[a];
    if (["(", ")", ","].includes(s) && (t = !0), s === "(" && r++, s === ")" && r--, !!t) {
      if (r === 0) {
        if (s === " " && ["event", "function", ""].includes(i))
          i = "";
        else if (i += s, s === ")") {
          o = !0;
          break;
        }
        continue;
      }
      if (s === " ") {
        e[a - 1] !== "," && n !== "," && n !== ",(" && (n = "", t = !1);
        continue;
      }
      i += s, n += s;
    }
  }
  if (!o)
    throw new ue("Unable to normalize signature.");
  return i;
}
const _T = (e) => {
  const t = typeof e == "string" ? e : qP(e);
  return ST(t);
};
function AT(e) {
  return xT(_T(e));
}
class no extends ue {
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
class N0 extends Map {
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
const nu = /* @__PURE__ */ new N0(8192);
function M0(e, t) {
  if (nu.has(`${e}.${t}`))
    return nu.get(`${e}.${t}`);
  const n = e.substring(2).toLowerCase(), r = Nn(R0(n), "bytes"), i = n.split("");
  for (let a = 0; a < 40; a += 2)
    r[a >> 1] >> 4 >= 8 && i[a] && (i[a] = i[a].toUpperCase()), (r[a >> 1] & 15) >= 8 && i[a + 1] && (i[a + 1] = i[a + 1].toUpperCase());
  const o = `0x${i.join("")}`;
  return nu.set(`${e}.${t}`, o), o;
}
const ET = /^0x[a-fA-F0-9]{40}$/, ru = /* @__PURE__ */ new N0(8192);
function ro(e, t) {
  const { strict: n = !0 } = t ?? {}, r = `${e}.${n}`;
  if (ru.has(r))
    return ru.get(r);
  const i = ET.test(e) ? e.toLowerCase() === e ? !0 : n ? M0(e) === e : !0 : !1;
  return ru.set(r, i), i;
}
function IT(e) {
  return typeof e[0] == "string" ? xn(e) : PT(e);
}
function PT(e) {
  let t = 0;
  for (const i of e)
    t += i.length;
  const n = new Uint8Array(t);
  let r = 0;
  for (const i of e)
    n.set(i, r), r += i.length;
  return n;
}
function xn(e) {
  return `0x${e.reduce((t, n) => t + n.replace("0x", ""), "")}`;
}
function qp(e, t, n, { strict: r } = {}) {
  return $s(e, { strict: !1 }) ? V0(e, t, n, {
    strict: r
  }) : j0(e, t, n, {
    strict: r
  });
}
function D0(e, t) {
  if (typeof t == "number" && t > 0 && t > Qe(e) - 1)
    throw new I0({
      offset: t,
      position: "start",
      size: Qe(e)
    });
}
function F0(e, t, n) {
  if (typeof t == "number" && typeof n == "number" && Qe(e) !== n - t)
    throw new I0({
      offset: n,
      position: "end",
      size: Qe(e)
    });
}
function j0(e, t, n, { strict: r } = {}) {
  D0(e, t);
  const i = e.slice(t, n);
  return r && F0(i, t, n), i;
}
function V0(e, t, n, { strict: r } = {}) {
  D0(e, t);
  const i = `0x${e.replace("0x", "").slice((t ?? 0) * 2, (n ?? e.length) * 2)}`;
  return r && F0(i, t, n), i;
}
const CT = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, W0 = /^(u?int)(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/;
function Gp(e, t) {
  if (e.length !== t.length)
    throw new NC({
      expectedLength: e.length,
      givenLength: t.length
    });
  const n = TT({
    params: e,
    values: t
  });
  return Yp(n);
}
function TT({ params: e, values: t }) {
  const n = [];
  for (let r = 0; r < e.length; r++)
    n.push(Zp({ param: e[r], value: t[r] }));
  return n;
}
function Zp({ param: e, value: t }) {
  const n = ml(e.type);
  if (n) {
    const [r, i] = n;
    return RT(t, { length: r, param: { ...e, type: i } });
  }
  if (e.type === "tuple")
    return HT(t, {
      param: e
    });
  if (e.type === "address")
    return OT(t);
  if (e.type === "bool")
    return KT(t);
  if (e.type.startsWith("uint") || e.type.startsWith("int")) {
    const r = e.type.startsWith("int"), [, , i = "256"] = W0.exec(e.type) ?? [];
    return $T(t, {
      signed: r,
      size: Number(i)
    });
  }
  if (e.type.startsWith("bytes"))
    return BT(t, { param: e });
  if (e.type === "string")
    return UT(t);
  throw new DC(e.type, {
    docsPath: "/docs/contract/encodeAbiParameters"
  });
}
function Yp(e) {
  let t = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: a, encoded: s } = e[o];
    a ? t += 32 : t += Qe(s);
  }
  const n = [], r = [];
  let i = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: a, encoded: s } = e[o];
    a ? (n.push(de(t + i, { size: 32 })), r.push(s), i += Qe(s)) : n.push(s);
  }
  return xn([...n, ...r]);
}
function OT(e) {
  if (!ro(e))
    throw new no({ address: e });
  return { dynamic: !1, encoded: oi(e.toLowerCase()) };
}
function RT(e, { length: t, param: n }) {
  const r = t === null;
  if (!Array.isArray(e))
    throw new jC(e);
  if (!r && e.length !== t)
    throw new LC({
      expectedLength: t,
      givenLength: e.length,
      type: `${n.type}[${t}]`
    });
  let i = e.length === 0 && af(n);
  const o = [];
  for (let a = 0; a < e.length; a++) {
    const s = Zp({ param: n, value: e[a] });
    s.dynamic && (i = !0), o.push(s);
  }
  if (r || i) {
    const a = Yp(o);
    if (r) {
      const s = de(o.length, { size: 32 });
      return {
        dynamic: !0,
        encoded: xn([s, a])
      };
    }
    if (i)
      return { dynamic: !0, encoded: a };
  }
  return {
    dynamic: !1,
    encoded: xn(o.map(({ encoded: a }) => a))
  };
}
function BT(e, { param: t }) {
  const [, n] = t.type.split("bytes"), r = Qe(e);
  if (!n) {
    let i = e;
    return r % 32 !== 0 && (i = oi(i, {
      dir: "right",
      size: Math.ceil((e.length - 2) / 2 / 32) * 32
    })), {
      dynamic: !0,
      encoded: xn([
        oi(de(r, { size: 32 })),
        i
      ])
    };
  }
  if (r !== Number.parseInt(n, 10))
    throw new zC({
      expectedSize: Number.parseInt(n, 10),
      value: e
    });
  return { dynamic: !1, encoded: oi(e, { dir: "right" }) };
}
function KT(e) {
  if (typeof e != "boolean")
    throw new ue(`Invalid boolean value: "${e}" (type: ${typeof e}). Expected: \`true\` or \`false\`.`);
  return { dynamic: !1, encoded: oi(T0(e)) };
}
function $T(e, { signed: t, size: n = 256 }) {
  if (typeof n == "number") {
    const r = 2n ** (BigInt(n) - (t ? 1n : 0n)) - 1n, i = t ? -r - 1n : 0n;
    if (e > r || e < i)
      throw new Dp({
        max: r.toString(),
        min: i.toString(),
        signed: t,
        size: n / 8,
        value: e.toString()
      });
  }
  return {
    dynamic: !1,
    encoded: de(e, {
      size: 32,
      signed: t
    })
  };
}
function UT(e) {
  const t = O0(e), n = Math.ceil(Qe(t) / 32), r = [];
  for (let i = 0; i < n; i++)
    r.push(oi(qp(t, i * 32, (i + 1) * 32), {
      dir: "right"
    }));
  return {
    dynamic: !0,
    encoded: xn([
      oi(de(Qe(t), { size: 32 })),
      ...r
    ])
  };
}
function HT(e, { param: t }) {
  let n = !1;
  const r = [];
  for (let i = 0; i < t.components.length; i++) {
    const o = t.components[i], a = Array.isArray(e) ? i : o.name, s = Zp({
      param: o,
      value: e[a]
    });
    r.push(s), s.dynamic && (n = !0);
  }
  return {
    dynamic: n,
    encoded: n ? Yp(r) : xn(r.map(({ encoded: i }) => i))
  };
}
function ml(e) {
  const t = e.match(/^(.*)\[(\d+)?\]$/);
  return t ? (
    // Return `null` if the array is dynamic.
    [t[2] ? Number(t[2]) : null, t[1]]
  ) : void 0;
}
function af(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components.some(af);
  const n = ml(t);
  return n ? af({ ...e, type: n[1] }) : !1;
}
const LT = (e) => qp(AT(e), 0, 4);
class bw extends ue {
  constructor({ offset: t }) {
    super(`Offset \`${t}\` cannot be negative.`, {
      name: "NegativeOffsetError"
    });
  }
}
class zT extends ue {
  constructor({ length: t, position: n }) {
    super(`Position \`${n}\` is out of bounds (\`0 < position < ${t}\`).`, { name: "PositionOutOfBoundsError" });
  }
}
class NT extends ue {
  constructor({ count: t, limit: n }) {
    super(`Recursive read limit of \`${n}\` exceeded (recursive read count: \`${t}\`).`, { name: "RecursiveReadLimitExceededError" });
  }
}
const MT = {
  bytes: new Uint8Array(),
  dataView: new DataView(new ArrayBuffer(0)),
  position: 0,
  positionReadCount: /* @__PURE__ */ new Map(),
  recursiveReadCount: 0,
  recursiveReadLimit: Number.POSITIVE_INFINITY,
  assertReadLimit() {
    if (this.recursiveReadCount >= this.recursiveReadLimit)
      throw new NT({
        count: this.recursiveReadCount + 1,
        limit: this.recursiveReadLimit
      });
  },
  assertPosition(e) {
    if (e < 0 || e > this.bytes.length - 1)
      throw new zT({
        length: this.bytes.length,
        position: e
      });
  },
  decrementPosition(e) {
    if (e < 0)
      throw new bw({ offset: e });
    const t = this.position - e;
    this.assertPosition(t), this.position = t;
  },
  getReadCount(e) {
    return this.positionReadCount.get(e || this.position) || 0;
  },
  incrementPosition(e) {
    if (e < 0)
      throw new bw({ offset: e });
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
function Xp(e, { recursiveReadLimit: t = 8192 } = {}) {
  const n = Object.create(MT);
  return n.bytes = e, n.dataView = new DataView(e.buffer ?? e, e.byteOffset, e.byteLength), n.positionReadCount = /* @__PURE__ */ new Map(), n.recursiveReadLimit = t, n;
}
function DT(e, t = {}) {
  typeof t.size < "u" && Qn(e, { size: t.size });
  const n = Ut(e, t);
  return C0(n, t);
}
function FT(e, t = {}) {
  let n = e;
  if (typeof t.size < "u" && (Qn(n, { size: t.size }), n = bs(n)), n.length > 1 || n[0] > 1)
    throw new WC(n);
  return !!n[0];
}
function mr(e, t = {}) {
  typeof t.size < "u" && Qn(e, { size: t.size });
  const n = Ut(e, t);
  return Fp(n, t);
}
function jT(e, t = {}) {
  let n = e;
  return typeof t.size < "u" && (Qn(n, { size: t.size }), n = bs(n, { dir: "right" })), new TextDecoder().decode(n);
}
function VT(e, t) {
  const n = typeof t == "string" ? pi(t) : t, r = Xp(n);
  if (Qe(n) === 0 && e.length > 0)
    throw new HC();
  if (Qe(t) && Qe(t) < 32)
    throw new UC({
      data: typeof t == "string" ? t : Ut(t),
      params: e,
      size: Qe(t)
    });
  let i = 0;
  const o = [];
  for (let a = 0; a < e.length; ++a) {
    const s = e[a];
    i < n.length && r.setPosition(i);
    const [c, d] = Ko(r, s, {
      staticPosition: 0
    });
    i += d, o.push(c);
  }
  return o;
}
function Ko(e, t, { staticPosition: n }) {
  const r = ml(t.type);
  if (r) {
    const [i, o] = r;
    return qT(e, { ...t, type: o }, { length: i, staticPosition: n });
  }
  if (t.type === "tuple")
    return XT(e, t, { staticPosition: n });
  if (t.type === "address")
    return WT(e);
  if (t.type === "bool")
    return GT(e);
  if (t.type.startsWith("bytes"))
    return ZT(e, t, { staticPosition: n });
  if (t.type.startsWith("uint") || t.type.startsWith("int"))
    return YT(e, t);
  if (t.type === "string")
    return JT(e, { staticPosition: n });
  throw new FC(t.type, {
    docsPath: "/docs/contract/decodeAbiParameters"
  });
}
const vw = 32, sf = 32;
function WT(e) {
  const t = e.readBytes(32);
  return [M0(Ut(j0(t, -20))), 32];
}
function qT(e, t, { length: n, staticPosition: r }) {
  if (n === null) {
    const a = mr(e.readBytes(sf)), s = r + a, c = s + vw;
    e.setPosition(s);
    const d = mr(e.readBytes(vw)), l = Ss(t);
    let u = 0;
    const f = [];
    for (let p = 0; p < d; ++p) {
      e.setPosition(c + (l ? p * 32 : u));
      const [h, g] = Ko(e, t, {
        staticPosition: c
      });
      u += g, f.push(h), g === 0 && (e.assertReadLimit(), e._touch());
    }
    return e.setPosition(r + 32), [f, 32];
  }
  if (Ss(t)) {
    const a = mr(e.readBytes(sf)), s = r + a, c = [];
    for (let d = 0; d < n; ++d) {
      e.setPosition(s + d * 32);
      const [l] = Ko(e, t, {
        staticPosition: s
      });
      c.push(l);
    }
    return e.setPosition(r + 32), [c, 32];
  }
  let i = 0;
  const o = [];
  for (let a = 0; a < n; ++a) {
    const [s, c] = Ko(e, t, {
      staticPosition: r + i
    });
    i += c, o.push(s), c === 0 && (e.assertReadLimit(), e._touch());
  }
  return [o, i];
}
function GT(e) {
  return [FT(e.readBytes(32), { size: 32 }), 32];
}
function ZT(e, t, { staticPosition: n }) {
  const [r, i] = t.type.split("bytes");
  if (!i) {
    const a = mr(e.readBytes(32));
    e.setPosition(n + a);
    const s = mr(e.readBytes(32));
    if (s === 0)
      return e.setPosition(n + 32), ["0x", 32];
    const c = e.readBytes(s);
    return e.setPosition(n + 32), [Ut(c), 32];
  }
  return [Ut(e.readBytes(Number.parseInt(i, 10), 32)), 32];
}
function YT(e, t) {
  const n = t.type.startsWith("int"), r = Number.parseInt(t.type.split("int")[1] || "256", 10), i = e.readBytes(32);
  return [
    r > 48 ? DT(i, { signed: n }) : mr(i, { signed: n }),
    32
  ];
}
function XT(e, t, { staticPosition: n }) {
  const r = t.components.length === 0 || t.components.some(({ name: a }) => !a), i = r ? [] : {};
  let o = 0;
  if (Ss(t)) {
    const a = mr(e.readBytes(sf)), s = n + a;
    for (let c = 0; c < t.components.length; ++c) {
      const d = t.components[c];
      e.setPosition(s + o);
      const [l, u] = Ko(e, d, {
        staticPosition: s
      });
      o += u, i[r ? c : d?.name] = l;
    }
    return e.setPosition(n + 32), [i, 32];
  }
  for (let a = 0; a < t.components.length; ++a) {
    const s = t.components[a], [c, d] = Ko(e, s, {
      staticPosition: n
    });
    i[r ? a : s?.name] = c, o += d;
  }
  return [i, o];
}
function JT(e, { staticPosition: t }) {
  const n = mr(e.readBytes(32)), r = t + n;
  e.setPosition(r);
  const i = mr(e.readBytes(32));
  if (i === 0)
    return e.setPosition(t + 32), ["", 32];
  const o = e.readBytes(i, 32), a = jT(bs(o));
  return e.setPosition(t + 32), [a, 32];
}
function Ss(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components?.some(Ss);
  const n = ml(e.type);
  return !!(n && Ss({ ...e, type: n[1] }));
}
const QT = (e, t, n) => JSON.stringify(e, (r, i) => typeof i == "bigint" ? i.toString() : i, n), e5 = {
  ether: -9,
  wei: 9
};
function t5(e, t) {
  let n = e.toString();
  const r = n.startsWith("-");
  r && (n = n.slice(1)), n = n.padStart(t, "0");
  let [i, o] = [
    n.slice(0, n.length - t),
    n.slice(n.length - t)
  ];
  return o = o.replace(/(0+)$/, ""), `${r ? "-" : ""}${i || "0"}${o ? `.${o}` : ""}`;
}
function cf(e, t = "wei") {
  return t5(e, e5[t]);
}
function n5(e) {
  const t = Object.entries(e).map(([r, i]) => i === void 0 || i === !1 ? null : [r, i]).filter(Boolean), n = t.reduce((r, [i]) => Math.max(r, i.length), 0);
  return t.map(([r, i]) => `  ${`${r}:`.padEnd(n + 1)}  ${i}`).join(`
`);
}
class r5 extends ue {
  constructor({ transaction: t }) {
    super("Cannot infer a transaction type from provided transaction.", {
      metaMessages: [
        "Provided Transaction:",
        "{",
        n5(t),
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
class i5 extends ue {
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
class o5 extends ue {
  constructor({ storageKey: t }) {
    super(`Size for storage key "${t}" is invalid. Expected 32 bytes. Got ${Math.floor((t.length - 2) / 2)} bytes.`, { name: "InvalidStorageKeySizeError" });
  }
}
function oa(e, t = "hex") {
  const n = q0(e), r = Xp(new Uint8Array(n.length));
  return n.encode(r), t === "hex" ? Ut(r.bytes) : r.bytes;
}
function q0(e) {
  return Array.isArray(e) ? a5(e.map((t) => q0(t))) : s5(e);
}
function a5(e) {
  const t = e.reduce((i, o) => i + o.length, 0), n = G0(t);
  return {
    length: t <= 55 ? 1 + t : 1 + n + t,
    encode(i) {
      t <= 55 ? i.pushByte(192 + t) : (i.pushByte(247 + n), n === 1 ? i.pushUint8(t) : n === 2 ? i.pushUint16(t) : n === 3 ? i.pushUint24(t) : i.pushUint32(t));
      for (const { encode: o } of e)
        o(i);
    }
  };
}
function s5(e) {
  const t = typeof e == "string" ? pi(e) : e, n = G0(t.length);
  return {
    length: t.length === 1 && t[0] < 128 ? 1 : t.length <= 55 ? 1 + t.length : 1 + n + t.length,
    encode(i) {
      t.length === 1 && t[0] < 128 ? i.pushBytes(t) : t.length <= 55 ? (i.pushByte(128 + t.length), i.pushBytes(t)) : (i.pushByte(183 + n), n === 1 ? i.pushUint8(t.length) : n === 2 ? i.pushUint16(t.length) : n === 3 ? i.pushUint24(t.length) : i.pushUint32(t.length), i.pushBytes(t));
    }
  };
}
function G0(e) {
  if (e < 2 ** 8)
    return 1;
  if (e < 2 ** 16)
    return 2;
  if (e < 2 ** 24)
    return 3;
  if (e < 2 ** 32)
    return 4;
  throw new ue("Length is too large.");
}
class bl extends ue {
  constructor({ cause: t, maxFeePerGas: n } = {}) {
    super(`The fee cap (\`maxFeePerGas\`${n ? ` = ${cf(n)} gwei` : ""}) cannot be higher than the maximum allowed value (2^256-1).`, {
      cause: t,
      name: "FeeCapTooHighError"
    });
  }
}
Object.defineProperty(bl, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max fee per gas higher than 2\^256-1|fee cap higher than 2\^256-1/
});
class Z0 extends ue {
  constructor({ cause: t, maxPriorityFeePerGas: n, maxFeePerGas: r } = {}) {
    super([
      `The provided tip (\`maxPriorityFeePerGas\`${n ? ` = ${cf(n)} gwei` : ""}) cannot be higher than the fee cap (\`maxFeePerGas\`${r ? ` = ${cf(r)} gwei` : ""}).`
    ].join(`
`), {
      cause: t,
      name: "TipAboveFeeCapError"
    });
  }
}
Object.defineProperty(Z0, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max priority fee per gas higher than max fee per gas|tip higher than fee cap/
});
const Jp = 2n ** 256n - 1n;
function Y0(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((o) => pi(o)) : e.blobs, i = [];
  for (const o of r)
    i.push(Uint8Array.from(t.blobToKzgCommitment(o)));
  return n === "bytes" ? i : i.map((o) => Ut(o));
}
function X0(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((a) => pi(a)) : e.blobs, i = typeof e.commitments[0] == "string" ? e.commitments.map((a) => pi(a)) : e.commitments, o = [];
  for (let a = 0; a < r.length; a++) {
    const s = r[a], c = i[a];
    o.push(Uint8Array.from(t.computeBlobKzgProof(s, c)));
  }
  return n === "bytes" ? o : o.map((a) => Ut(a));
}
function c5(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), a = Number(n >> i & o), s = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, a, r), e.setUint32(t + d, s, r);
}
function d5(e, t, n) {
  return e & t ^ ~e & n;
}
function l5(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
class u5 extends K0 {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = tu(this.buffer);
  }
  update(t) {
    $d(this), t = Vp(t), ks(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = tu(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    $d(this), B0(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, xs(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    c5(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const s = tu(t), c = this.outputLen;
    if (c % 4)
      throw new Error("_sha2: outputLen should be aligned to 32bit");
    const d = c / 4, l = this.get();
    if (d > l.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let u = 0; u < d; u++)
      s.setUint32(4 * u, l[u], o);
  }
  digest() {
    const { buffer: t, outputLen: n } = this;
    this.digestInto(t);
    const r = t.slice(0, n);
    return this.destroy(), r;
  }
  _cloneInto(t) {
    t || (t = new this.constructor()), t.set(...this.get());
    const { blockLen: n, buffer: r, length: i, finished: o, destroyed: a, pos: s } = this;
    return t.destroyed = a, t.finished = o, t.length = i, t.pos = s, i % n && t.buffer.set(r), t;
  }
  clone() {
    return this._cloneInto();
  }
}
const Vr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), f5 = /* @__PURE__ */ Uint32Array.from([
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
]), Wr = /* @__PURE__ */ new Uint32Array(64);
class p5 extends u5 {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = Vr[0] | 0, this.B = Vr[1] | 0, this.C = Vr[2] | 0, this.D = Vr[3] | 0, this.E = Vr[4] | 0, this.F = Vr[5] | 0, this.G = Vr[6] | 0, this.H = Vr[7] | 0;
  }
  get() {
    const { A: t, B: n, C: r, D: i, E: o, F: a, G: s, H: c } = this;
    return [t, n, r, i, o, a, s, c];
  }
  // prettier-ignore
  set(t, n, r, i, o, a, s, c) {
    this.A = t | 0, this.B = n | 0, this.C = r | 0, this.D = i | 0, this.E = o | 0, this.F = a | 0, this.G = s | 0, this.H = c | 0;
  }
  process(t, n) {
    for (let u = 0; u < 16; u++, n += 4)
      Wr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Wr[u - 15], p = Wr[u - 2], h = Rn(f, 7) ^ Rn(f, 18) ^ f >>> 3, g = Rn(p, 17) ^ Rn(p, 19) ^ p >>> 10;
      Wr[u] = g + Wr[u - 7] + h + Wr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Rn(s, 6) ^ Rn(s, 11) ^ Rn(s, 25), p = l + f + d5(s, c, d) + f5[u] + Wr[u] | 0, g = (Rn(r, 2) ^ Rn(r, 13) ^ Rn(r, 22)) + l5(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    xs(Wr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), xs(this.buffer);
  }
}
const h5 = /* @__PURE__ */ $0(() => new p5()), y5 = h5;
function w5(e, t) {
  return y5($s(e, { strict: !1 }) ? jp(e) : e);
}
function g5(e) {
  const { commitment: t, version: n = 1 } = e, r = e.to ?? (typeof t == "string" ? "hex" : "bytes"), i = w5(t);
  return i.set([n], 0), r === "bytes" ? i : Ut(i);
}
function m5(e) {
  const { commitments: t, version: n } = e, r = e.to ?? (typeof t[0] == "string" ? "hex" : "bytes"), i = [];
  for (const o of t)
    i.push(g5({
      commitment: o,
      to: r,
      version: n
    }));
  return i;
}
const kw = 6, J0 = 32, Qp = 4096, Q0 = J0 * Qp, xw = Q0 * kw - // terminator byte (0x80).
1 - // zero byte (0x00) appended to each field element.
1 * Qp * kw, ek = 1;
class b5 extends ue {
  constructor({ maxSize: t, size: n }) {
    super("Blob size is too large.", {
      metaMessages: [`Max: ${t} bytes`, `Given: ${n} bytes`],
      name: "BlobSizeTooLargeError"
    });
  }
}
class tk extends ue {
  constructor() {
    super("Blob data must not be empty.", { name: "EmptyBlobError" });
  }
}
class v5 extends ue {
  constructor({ hash: t, size: n }) {
    super(`Versioned hash "${t}" size is invalid.`, {
      metaMessages: ["Expected: 32", `Received: ${n}`],
      name: "InvalidVersionedHashSizeError"
    });
  }
}
class k5 extends ue {
  constructor({ hash: t, version: n }) {
    super(`Versioned hash "${t}" version is invalid.`, {
      metaMessages: [
        `Expected: ${ek}`,
        `Received: ${n}`
      ],
      name: "InvalidVersionedHashVersionError"
    });
  }
}
function x5(e) {
  const t = e.to ?? (typeof e.data == "string" ? "hex" : "bytes"), n = typeof e.data == "string" ? pi(e.data) : e.data, r = Qe(n);
  if (!r)
    throw new tk();
  if (r > xw)
    throw new b5({
      maxSize: xw,
      size: r
    });
  const i = [];
  let o = !0, a = 0;
  for (; o; ) {
    const s = Xp(new Uint8Array(Q0));
    let c = 0;
    for (; c < Qp; ) {
      const d = n.slice(a, a + (J0 - 1));
      if (s.pushByte(0), s.pushBytes(d), d.length < 31) {
        s.pushByte(128), o = !1;
        break;
      }
      c++, a += 31;
    }
    i.push(s);
  }
  return t === "bytes" ? i.map((s) => s.bytes) : i.map((s) => Ut(s.bytes));
}
function S5(e) {
  const { data: t, kzg: n, to: r } = e, i = e.blobs ?? x5({ data: t, to: r }), o = e.commitments ?? Y0({ blobs: i, kzg: n, to: r }), a = e.proofs ?? X0({ blobs: i, commitments: o, kzg: n, to: r }), s = [];
  for (let c = 0; c < i.length; c++)
    s.push({
      blob: i[c],
      commitment: o[c],
      proof: a[c]
    });
  return s;
}
function _5(e) {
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
  throw new r5({ transaction: e });
}
class vl extends ue {
  constructor({ chainId: t }) {
    super(typeof t == "number" ? `Chain ID "${t}" is invalid.` : "Chain ID is invalid.", { name: "InvalidChainIdError" });
  }
}
function A5(e) {
  const { authorizationList: t } = e;
  if (t)
    for (const n of t) {
      const { chainId: r } = n, i = n.address;
      if (!ro(i))
        throw new no({ address: i });
      if (r < 0)
        throw new vl({ chainId: r });
    }
  eh(e);
}
function E5(e) {
  const { blobVersionedHashes: t } = e;
  if (t) {
    if (t.length === 0)
      throw new tk();
    for (const n of t) {
      const r = Qe(n), i = Fp(qp(n, 0, 1));
      if (r !== 32)
        throw new v5({ hash: n, size: r });
      if (i !== ek)
        throw new k5({
          hash: n,
          version: i
        });
    }
  }
  eh(e);
}
function eh(e) {
  const { chainId: t, maxPriorityFeePerGas: n, maxFeePerGas: r, to: i } = e;
  if (t <= 0)
    throw new vl({ chainId: t });
  if (i && !ro(i))
    throw new no({ address: i });
  if (r && r > Jp)
    throw new bl({ maxFeePerGas: r });
  if (n && r && n > r)
    throw new Z0({ maxFeePerGas: r, maxPriorityFeePerGas: n });
}
function I5(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (t <= 0)
    throw new vl({ chainId: t });
  if (o && !ro(o))
    throw new no({ address: o });
  if (n || i)
    throw new ue("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid EIP-2930 Transaction attribute.");
  if (r && r > Jp)
    throw new bl({ maxFeePerGas: r });
}
function P5(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (o && !ro(o))
    throw new no({ address: o });
  if (typeof t < "u" && t <= 0)
    throw new vl({ chainId: t });
  if (n || i)
    throw new ue("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid Legacy Transaction attribute.");
  if (r && r > Jp)
    throw new bl({ maxFeePerGas: r });
}
function kl(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const { address: r, storageKeys: i } = e[n];
    for (let o = 0; o < i.length; o++)
      if (i[o].length - 2 !== 64)
        throw new o5({ storageKey: i[o] });
    if (!ro(r, { strict: !1 }))
      throw new no({ address: r });
    t.push([r, i]);
  }
  return t;
}
function C5(e, t) {
  const n = _5(e);
  return n === "eip1559" ? R5(e, t) : n === "eip2930" ? B5(e, t) : n === "eip4844" ? O5(e, t) : n === "eip7702" ? T5(e, t) : K5(e);
}
function T5(e, t) {
  const { authorizationList: n, chainId: r, gas: i, nonce: o, to: a, value: s, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  A5(e);
  const f = kl(l), p = $5(n);
  return xn([
    "0x04",
    oa([
      de(r),
      o ? de(o) : "0x",
      d ? de(d) : "0x",
      c ? de(c) : "0x",
      i ? de(i) : "0x",
      a ?? "0x",
      s ? de(s) : "0x",
      u ?? "0x",
      f,
      p,
      ...Us(e, t)
    ])
  ]);
}
function O5(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: a, maxFeePerBlobGas: s, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  E5(e);
  let f = e.blobVersionedHashes, p = e.sidecars;
  if (e.blobs && (typeof f > "u" || typeof p > "u")) {
    const x = typeof e.blobs[0] == "string" ? e.blobs : e.blobs.map((B) => Ut(B)), b = e.kzg, k = Y0({
      blobs: x,
      kzg: b
    });
    if (typeof f > "u" && (f = m5({
      commitments: k
    })), typeof p > "u") {
      const B = X0({ blobs: x, commitments: k, kzg: b });
      p = S5({ blobs: x, commitments: k, proofs: B });
    }
  }
  const h = kl(l), g = [
    de(n),
    i ? de(i) : "0x",
    d ? de(d) : "0x",
    c ? de(c) : "0x",
    r ? de(r) : "0x",
    o ?? "0x",
    a ? de(a) : "0x",
    u ?? "0x",
    h,
    s ? de(s) : "0x",
    f ?? [],
    ...Us(e, t)
  ], w = [], m = [], v = [];
  if (p)
    for (let x = 0; x < p.length; x++) {
      const { blob: b, commitment: k, proof: B } = p[x];
      w.push(b), m.push(k), v.push(B);
    }
  return xn([
    "0x03",
    // If sidecars are enabled, envelope turns into a "wrapper":
    oa(p ? [g, w, m, v] : g)
  ]);
}
function R5(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: a, maxFeePerGas: s, maxPriorityFeePerGas: c, accessList: d, data: l } = e;
  eh(e);
  const u = kl(d), f = [
    de(n),
    i ? de(i) : "0x",
    c ? de(c) : "0x",
    s ? de(s) : "0x",
    r ? de(r) : "0x",
    o ?? "0x",
    a ? de(a) : "0x",
    l ?? "0x",
    u,
    ...Us(e, t)
  ];
  return xn([
    "0x02",
    oa(f)
  ]);
}
function B5(e, t) {
  const { chainId: n, gas: r, data: i, nonce: o, to: a, value: s, accessList: c, gasPrice: d } = e;
  I5(e);
  const l = kl(c), u = [
    de(n),
    o ? de(o) : "0x",
    d ? de(d) : "0x",
    r ? de(r) : "0x",
    a ?? "0x",
    s ? de(s) : "0x",
    i ?? "0x",
    l,
    ...Us(e, t)
  ];
  return xn([
    "0x01",
    oa(u)
  ]);
}
function K5(e, t) {
  const { chainId: n = 0, gas: r, data: i, nonce: o, to: a, value: s, gasPrice: c } = e;
  P5(e);
  let d = [
    o ? de(o) : "0x",
    c ? de(c) : "0x",
    r ? de(r) : "0x",
    a ?? "0x",
    s ? de(s) : "0x",
    i ?? "0x"
  ];
  return n > 0 && (d = [
    ...d,
    de(n),
    "0x",
    "0x"
  ]), oa(d);
}
function Us(e, t) {
  const n = t ?? e, { v: r, yParity: i } = n;
  if (typeof n.r > "u")
    return [];
  if (typeof n.s > "u")
    return [];
  if (typeof r > "u" && typeof i > "u")
    return [];
  const o = bs(n.r), a = bs(n.s);
  return [typeof i == "number" ? i ? de(1) : "0x" : r === 0n ? "0x" : r === 1n ? de(1) : r === 27n ? "0x" : de(1), o === "0x00" ? "0x" : o, a === "0x00" ? "0x" : a];
}
function $5(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (const n of e) {
    const { chainId: r, nonce: i, ...o } = n, a = n.address;
    t.push([
      r ? vs(r) : "0x",
      a,
      i ? vs(i) : "0x",
      ...Us({}, o)
    ]);
  }
  return t;
}
class U5 extends ue {
  constructor({ domain: t }) {
    super(`Invalid domain "${QT(t)}".`, {
      metaMessages: ["Must be a valid EIP-712 domain."]
    });
  }
}
class H5 extends ue {
  constructor({ primaryType: t, types: n }) {
    super(`Invalid primary type \`${t}\` must be one of \`${JSON.stringify(Object.keys(n))}\`.`, {
      docsPath: "/api/glossary/Errors#typeddatainvalidprimarytypeerror",
      metaMessages: ["Check that the primary type is a key in `types`."]
    });
  }
}
class L5 extends ue {
  constructor({ type: t }) {
    super(`Struct type "${t}" is invalid.`, {
      metaMessages: ["Struct type must not be a Solidity type."],
      name: "InvalidStructTypeError"
    });
  }
}
function z5(e) {
  const { domain: t, message: n, primaryType: r, types: i } = e, o = (a, s) => {
    for (const c of a) {
      const { name: d, type: l } = c, u = s[d], f = l.match(W0);
      if (f && (typeof u == "number" || typeof u == "bigint")) {
        const [g, w, m] = f;
        de(u, {
          signed: w === "int",
          size: Number.parseInt(m, 10) / 8
        });
      }
      if (l === "address" && typeof u == "string" && !ro(u))
        throw new no({ address: u });
      const p = l.match(CT);
      if (p) {
        const [g, w] = p;
        if (w && Qe(u) !== Number.parseInt(w, 10))
          throw new MC({
            expectedSize: Number.parseInt(w, 10),
            givenSize: Qe(u)
          });
      }
      const h = i[l];
      h && (N5(l), o(h, u));
    }
  };
  if (i.EIP712Domain && t) {
    if (typeof t != "object")
      throw new U5({ domain: t });
    o(i.EIP712Domain, t);
  }
  if (r !== "EIP712Domain")
    if (i[r])
      o(i[r], n);
    else
      throw new H5({ primaryType: r, types: i });
}
function nk({ domain: e }) {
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
function N5(e) {
  if (e === "address" || e === "bool" || e === "string" || e.startsWith("bytes") || e.startsWith("uint") || e.startsWith("int"))
    throw new L5({ type: e });
}
function M5(e) {
  const { domain: t = {}, message: n, primaryType: r } = e, i = {
    EIP712Domain: nk({ domain: t }),
    ...e.types
  };
  z5({
    domain: t,
    message: n,
    primaryType: r,
    types: i
  });
  const o = ["0x1901"];
  return t && o.push(D5({
    domain: t,
    types: i
  })), r !== "EIP712Domain" && o.push(rk({
    data: n,
    primaryType: r,
    types: i
  })), Nn(IT(o));
}
function D5({ domain: e, types: t }) {
  return rk({
    data: e,
    primaryType: "EIP712Domain",
    types: t
  });
}
function rk({ data: e, primaryType: t, types: n }) {
  const r = ik({
    data: e,
    primaryType: t,
    types: n
  });
  return Nn(r);
}
function ik({ data: e, primaryType: t, types: n }) {
  const r = [{ type: "bytes32" }], i = [F5({ primaryType: t, types: n })];
  for (const o of n[t]) {
    const [a, s] = ak({
      types: n,
      name: o.name,
      type: o.type,
      value: e[o.name]
    });
    r.push(a), i.push(s);
  }
  return Gp(r, i);
}
function F5({ primaryType: e, types: t }) {
  const n = vs(j5({ primaryType: e, types: t }));
  return Nn(n);
}
function j5({ primaryType: e, types: t }) {
  let n = "";
  const r = ok({ primaryType: e, types: t });
  r.delete(e);
  const i = [e, ...Array.from(r).sort()];
  for (const o of i)
    n += `${o}(${t[o].map(({ name: a, type: s }) => `${s} ${a}`).join(",")})`;
  return n;
}
function ok({ primaryType: e, types: t }, n = /* @__PURE__ */ new Set()) {
  const i = e.match(/^\w*/u)?.[0];
  if (n.has(i) || t[i] === void 0)
    return n;
  n.add(i);
  for (const o of t[i])
    ok({ primaryType: o.type, types: t }, n);
  return n;
}
function ak({ types: e, name: t, type: n, value: r }) {
  if (e[n] !== void 0)
    return [
      { type: "bytes32" },
      Nn(ik({ data: r, primaryType: n, types: e }))
    ];
  if (n === "bytes")
    return [{ type: "bytes32" }, Nn(r)];
  if (n === "string")
    return [{ type: "bytes32" }, Nn(vs(r))];
  if (n.lastIndexOf("]") === n.length - 1) {
    const i = n.slice(0, n.lastIndexOf("[")), o = r.map((a) => ak({
      name: t,
      type: i,
      types: e,
      value: a
    }));
    return [
      { type: "bytes32" },
      Nn(Gp(o.map(([a]) => a), o.map(([, a]) => a)))
    ];
  }
  return [{ type: n }, r];
}
function V5(e) {
  const t = V0(e, 0, 1);
  if (t === "0x04")
    return "eip7702";
  if (t === "0x03")
    return "eip4844";
  if (t === "0x02")
    return "eip1559";
  if (t === "0x01")
    return "eip2930";
  if (t !== "0x" && Fp(t) >= 192)
    return "legacy";
  throw new i5({ serializedType: t });
}
const Sw = "bitcoin-taproot-keypath-v1", _w = "bip341-sighash-default-keypath", sk = ["bitcoin", "testnet", "signet", "regtest"], aa = 21000000n * 100000000n, ck = 137, dk = /^[0-9a-f]+$/, W5 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", q5 = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", G5 = 734539939, Z5 = 1;
function ge(e) {
  throw new y("invalid_payload", e);
}
function Aw(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && ge(`${t} must be an object`), e;
}
function Ew(e, t, n) {
  const r = Object.keys(e).filter((o) => !t.includes(o));
  r.length > 0 && ge(`${n} carries unsupported fields: ${r.sort().join(", ")}`);
  const i = t.filter((o) => !(o in e));
  i.length > 0 && ge(`${n} is missing required fields: ${i.join(", ")}`);
}
function Dc(e, t, n) {
  return (typeof e != "string" || n !== void 0 && e.length !== n || e.length === 0 || !dk.test(e)) && ge(`${t} must be lowercase hexadecimal${n === void 0 ? "" : ` of length ${n}`}`), e;
}
function Y5(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < n || e > r) && ge(`${t} must be an integer in ${n}..${r}`), e;
}
function ze(...e) {
  const t = new Uint8Array(e.reduce((r, i) => r + i.length, 0));
  let n = 0;
  for (const r of e)
    t.set(r, n), n += r.length;
  return t;
}
function go(e, t, n, r) {
  return t + n > e.length && ge(`transaction is truncated while reading ${r}`), [e.slice(t, t + n), t + n];
}
function Sc(e, t, n) {
  t >= e.length && ge(`transaction is truncated before ${n}`);
  const r = e[t];
  return r >= 253 && ge(`${n} must use a single-byte CompactSize`), [r, t + 1];
}
function iu(e) {
  return ((e[0] ?? 0) | (e[1] ?? 0) << 8 | (e[2] ?? 0) << 16 | (e[3] ?? 0) << 24) >>> 0;
}
function X5(e) {
  let t = 0n;
  for (let n = 0; n < 8; n += 1) t |= BigInt(e[n] ?? 0) << BigInt(n * 8);
  return t;
}
function St(e) {
  return new Uint8Array([e & 255, e >>> 8 & 255, e >>> 16 & 255, e >>> 24 & 255]);
}
function Ud(e) {
  const t = new Uint8Array(8);
  let n = e;
  for (let r = 0; r < 8; r += 1)
    t[r] = Number(n & 0xffn), n >>= 8n;
  return t;
}
function lk(e) {
  if (e.length === 25 && e[0] === 118 && e[1] === 169 && e[2] === 20 && e[23] === 136 && e[24] === 172) return "p2pkh";
  if (e.length === 23 && e[0] === 169 && e[1] === 20 && e[22] === 135) return "p2sh";
  if (e.length === 22 && e[0] === 0 && e[1] === 20) return "p2wpkh";
  if (e.length === 34 && e[0] === 0 && e[1] === 32) return "p2wsh";
  if (e.length === 34 && e[0] === 81 && e[1] === 32) return "p2tr";
  ge("transaction output uses an unsupported script template");
}
function uk(e) {
  (e.length === 0 || e.length % 2 || e.length > ck * 2 || !dk.test(e)) && ge("unsignedTransaction must be lowercase hex, without 0x or whitespace, and at most 137 bytes");
  const t = Uint8Array.from(e.match(/../g), (U) => Number.parseInt(U, 16));
  (t.length < 4 || t[0] !== 2 || t[1] !== 0 || t[2] !== 0 || t[3] !== 0) && ge("transaction version must be exactly 2");
  let n = 4;
  const [r, i] = Sc(t, n, "input count");
  n = i, r !== 1 && ge("transaction must contain exactly one input");
  const [o, a] = go(t, n, 32, "outpoint hash");
  n = a, o.every((U) => U === 0) && ge("outpoint hash must not be null");
  const [s, c] = go(t, n, 4, "outpoint index");
  n = c;
  const d = iu(s), [l, u] = Sc(t, n, "scriptSig length");
  n = u, l !== 0 && ge("scriptSig must be empty");
  const [f, p] = go(t, n, 4, "sequence");
  n = p;
  const h = iu(f);
  h !== 4294967293 && h !== 4294967294 && h !== 4294967295 && ge("sequence must be 0xfffffffd, 0xfffffffe, or 0xffffffff");
  const [g, w] = Sc(t, n, "output count");
  n = w, g !== 1 && g !== 2 && ge("transaction must contain one or two outputs");
  const m = [], v = { p2pkh: 546n, p2sh: 540n, p2wpkh: 294n, p2wsh: 330n, p2tr: 330n };
  for (let U = 0; U < g; U += 1) {
    const [L, R] = go(t, n, 8, `output ${U} amount`);
    n = R;
    const M = X5(L);
    (M < 1n || M > aa) && ge(`output ${U} amount is outside the Bitcoin money range`);
    const [V, I] = Sc(t, n, `output ${U} script length`);
    n = I;
    const [E, _] = go(t, n, V, `output ${U} script`);
    n = _;
    const A = lk(E);
    V !== { p2pkh: 25, p2sh: 23, p2wpkh: 22, p2wsh: 34, p2tr: 34 }[A] && ge(`output ${U} script length is not canonical for ${A}`), M < v[A] && ge(`output ${U} is below the V1 ${A} dust floor`), m.push({ amountSats: M, scriptPubKey: E, kind: A });
  }
  const [x, b] = go(t, n, 4, "locktime");
  n = b;
  const k = iu(x);
  k !== 0 && ge("locktime must be exactly zero"), n !== t.length && ge("transaction has trailing bytes");
  const B = m.reduce((U, L) => U + L.amountSats, 0n);
  return (B < 1n || B > aa) && ge("output total is outside the Bitcoin money range"), { raw: t, prevoutHashLe: o, prevoutIndex: d, sequence: h, outputs: m, locktime: k };
}
function J5(e, t) {
  const n = ce(new TextEncoder().encode(e));
  return ce(ze(n, n, t));
}
function Q5(e, t, n) {
  const r = ze(e.prevoutHashLe, St(e.prevoutIndex)), i = ze(new Uint8Array([n.length]), n), o = e.outputs.map((s) => ze(Ud(s.amountSats), new Uint8Array([s.scriptPubKey.length]), s.scriptPubKey)), a = ze(
    new Uint8Array([0, 0]),
    St(2),
    St(e.locktime),
    ce(r),
    ce(Ud(t)),
    ce(i),
    ce(St(e.sequence)),
    ce(ze(...o)),
    new Uint8Array([0]),
    St(0)
  );
  return J5("TapSighash", a);
}
function e6(e) {
  return BigInt(`0x${X(e)}`);
}
function df(e) {
  return Df(ce(e));
}
function Iw(e, t) {
  const n = ze(new Uint8Array([e]), t), r = ce(ce(n)).slice(0, 4), i = ze(n, r);
  let o = e6(i), a = "";
  for (; o > 0n; ) {
    const s = Number(o % 58n);
    a = W5[s] + a, o /= 58n;
  }
  for (const s of i) {
    if (s !== 0) break;
    a = `1${a}`;
  }
  return a;
}
function t6(e, t, n) {
  let r = 0, i = 0;
  const o = [], a = (1 << n) - 1;
  for (const s of e)
    for (r = r << t | s, i += t; i >= n; )
      i -= n, o.push(r >> i & a);
  return i > 0 && o.push(r << n - i & a), o;
}
function n6(e) {
  const t = [996825010, 642813549, 513874426, 1027748829, 705979059];
  let n = 1;
  for (const r of e) {
    const i = n >>> 25;
    n = (n & 33554431) << 5 ^ r;
    for (let o = 0; o < 5; o += 1) i >>> o & 1 && (n ^= t[o]);
  }
  return n >>> 0;
}
function ou(e, t, n) {
  const r = e === "bitcoin" ? "bc" : e === "regtest" ? "bcrt" : "tb", i = [t, ...t6(n, 8, 5)], o = [...r].map((d) => d.charCodeAt(0) >> 5).concat([0], [...r].map((d) => d.charCodeAt(0) & 31)), a = t === 0 ? Z5 : G5, s = n6(o.concat(i, [0, 0, 0, 0, 0, 0])) ^ a, c = Array.from({ length: 6 }, (d, l) => s >>> 5 * (5 - l) & 31);
  return `${r}1${i.concat(c).map((d) => q5[d]).join("")}`;
}
function _s(e, t) {
  const n = lk(t), r = e === "bitcoin";
  return n === "p2pkh" ? Iw(r ? 0 : 111, t.slice(3, 23)) : n === "p2sh" ? Iw(r ? 5 : 196, t.slice(2, 22)) : n === "p2wpkh" || n === "p2wsh" ? ou(e, 0, t.slice(2)) : ou(e, 1, t.slice(2));
}
function r6(e) {
  const t = df(e), n = ze(new Uint8Array([0, 20]), t);
  return [
    ze(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    n,
    ze(new Uint8Array([169, 20]), df(n), new Uint8Array([135]))
  ];
}
function $o(e, t) {
  return e.length === t.length && e.every((n, r) => n === t[r]);
}
function _c(e) {
  const t = e / 100000000n, n = e % 100000000n;
  return n === 0n ? `${t}.00000000` : `${t}.${n.toString().padStart(8, "0")}`;
}
function fk(e, t) {
  const n = e / BigInt(t), r = e % BigInt(t);
  if (r === 0n) return `${n.toString()} sat/vB`;
  const i = (r * 10000n / BigInt(t)).toString().padStart(4, "0").replace(/0+$/, "");
  return `${n.toString()}.${i} sat/vB`;
}
function pk(e) {
  return X(ce(ce(e.raw)).slice().reverse());
}
function i6(e, t) {
  const n = t.transaction, r = te("bitcoin.network", { network: e.network }), i = [
    te("bitcoin.title"),
    ...t.highFeeWarning ? [te("bitcoin.highFeeWarning"), ""] : [],
    r,
    te("bitcoin.networkWarning"),
    te("bitcoin.input", { txid: X(n.prevoutHashLe.slice().reverse()), vout: n.prevoutIndex }),
    te("bitcoin.inputAmount", { sats: e.prevout.amountSats, btc: _c(BigInt(e.prevout.amountSats)) }),
    te("bitcoin.outputs")
  ];
  return n.outputs.forEach((o, a) => {
    const s = t.sameKeyOutputIndexes.includes(a);
    i.push(te("bitcoin.output", {
      index: a + 1,
      address: _s(e.network, o.scriptPubKey),
      sats: o.amountSats.toString(),
      btc: _c(o.amountSats),
      role: te(s ? "bitcoin.sameKeyReturn" : "bitcoin.recipient")
    }));
  }), i.push(
    te("bitcoin.fee", { sats: t.feeSats.toString(), btc: _c(t.feeSats), rate: fk(t.feeSats, t.signedVsize) }),
    te("bitcoin.vsize", { vsize: t.signedVsize }),
    te(n.sequence === 4294967293 ? "bitcoin.rbfSignals" : "bitcoin.rbfDoesNotSignal"),
    te("bitcoin.netLeaving", { sats: t.netLeavingSats.toString(), btc: _c(t.netLeavingSats) }),
    te("bitcoin.unsignedTxid", { txid: pk(n) }),
    te("bitcoin.outputKey", { key: X(t.outputKeyXOnly) })
  ), i.join(`
`);
}
function o6(e, t) {
  const n = Aw(e, "signingContext");
  Ew(n, ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"], "bitcoin signingContext"), n.kind !== Sw && ge("unsupported Bitcoin signing_context kind"), (typeof n.network != "string" || !sk.includes(n.network)) && ge("bitcoin signing_context network is invalid");
  const r = Dc(n.unsignedTransaction, "unsignedTransaction");
  r.length > ck * 2 && ge("unsignedTransaction exceeds the 137-byte V1 limit");
  const i = Aw(n.prevout, "signingContext.prevout");
  Ew(i, ["amountSats", "scriptPubKey"], "signingContext.prevout");
  const o = Y5(i.amountSats, "prevout.amountSats", 1, Number(aa)), a = Dc(i.scriptPubKey, "prevout.scriptPubKey", 68);
  a.startsWith("5120") || ge("prevout.scriptPubKey must be a lowercase P2TR output key script"), n.digestAlgorithm !== _w && ge("unsupported Bitcoin digest algorithm");
  const s = Dc(n.digest, "signingContext.digest", 64);
  return s !== t && ge("Bitcoin signing_context digest must match the sign request digest exactly"), {
    kind: Sw,
    network: n.network,
    unsignedTransaction: r,
    prevout: { amountSats: o, scriptPubKey: a },
    digestAlgorithm: _w,
    digest: s
  };
}
function hk(e, t, n) {
  const r = o6(e, t), i = uk(r.unsignedTransaction), o = Uint8Array.from(r.prevout.scriptPubKey.match(/../g), (m) => Number.parseInt(m, 16)), a = o.slice(2);
  let s;
  if (n !== void 0) {
    const m = Dc(n, "signing public key", 66);
    s = Uint8Array.from(m.match(/../g), (x) => Number.parseInt(x, 16)), s[0] !== 2 && s[0] !== 3 && ge("signing public key must be compressed secp256k1");
    const v = lv(m);
    $o(a, v) || ge("prevout.scriptPubKey does not bind to the signing key's BIP86 output key");
  }
  if (s)
    for (const m of i.outputs)
      r6(s).some((v) => $o(v, m.scriptPubKey)) && ge("transaction sends to a same-key legacy or SegWit-v0 address this workflow cannot spend");
  const c = i.outputs.flatMap((m, v) => $o(m.scriptPubKey, o) ? [v] : []);
  c.length > 1 && ge("transaction may contain at most one same-key P2TR return output");
  const d = i.outputs.reduce((m, v) => m + v.amountSats, 0n), l = BigInt(r.prevout.amountSats) - d;
  l <= 0n && ge("transaction fee must be positive");
  const u = i.raw.length * 4 + 68, f = Math.ceil(u / 4);
  l > 10000n * BigInt(f) && ge("transaction fee rate exceeds the 10,000 sat/vB V1 safety ceiling");
  const p = X(Q5(i, BigInt(r.prevout.amountSats), o));
  p !== r.digest && ge("Bitcoin signing_context digest does not match the independently computed BIP341 digest");
  const h = c.reduce((m, v) => m + i.outputs[v].amountSats, 0n), g = l > 100n * BigInt(f) || l * 100n > BigInt(r.prevout.amountSats) * 2n, w = BigInt(r.prevout.amountSats) - h;
  return {
    digest: p,
    display: i6(r, {
      transaction: i,
      outputKeyXOnly: a,
      feeSats: l,
      signedVsize: f,
      sameKeyOutputIndexes: c,
      highFeeWarning: g,
      netLeavingSats: w
    }),
    facts: {
      network: r.network,
      spendingAddress: _s(r.network, o),
      inputTxid: X(i.prevoutHashLe.slice().reverse()),
      inputVout: i.prevoutIndex,
      inputAmountSats: BigInt(r.prevout.amountSats),
      outputs: i.outputs.map((m, v) => ({
        address: _s(r.network, m.scriptPubKey),
        amountSats: m.amountSats,
        sameKey: c.includes(v)
      })),
      feeSats: l,
      feeRate: fk(l, f),
      signedVsize: f,
      netLeavingSats: w,
      highFeeWarning: g,
      sequence: i.sequence,
      signalsRbf: i.sequence === 4294967293,
      locktime: i.locktime,
      unsignedTxid: pk(i),
      ...n !== void 0 ? { internalKeyXOnly: n.slice(2).toLowerCase() } : {},
      outputKeyXOnly: X(a),
      unsignedTransaction: r.unsignedTransaction,
      prevoutScriptPubKey: r.prevout.scriptPubKey
    },
    transaction: i,
    outputKeyXOnly: a
  };
}
const Pw = `avault-agent-operation:v1
`;
function mo(e) {
  if (typeof e != "object" || e === null || Array.isArray(e)) throw new Error("signing context is malformed");
  return e;
}
function Cw(e) {
  return e.startsWith("0x") ? e.toLowerCase() : `0x${e.toLowerCase()}`;
}
function au(e, t) {
  const n = Cw(e), r = Cw(t);
  if (n !== r)
    throw new Error("signing digest does not match verified context");
  return r.slice(2);
}
function Fc(e) {
  return typeof e == "bigint" ? e.toString() : typeof e == "string" || typeof e == "number" || typeof e == "boolean" ? String(e) : e == null ? "" : Uo(e);
}
function Uo(e) {
  if (typeof e == "bigint") return JSON.stringify(e.toString());
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(Uo).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${Uo(t[n])}`).join(",")}}`;
}
const a6 = KC([
  "function approve(address spender,uint256 amount)",
  // A common extension, not an EIP-20 method: the amount is added to the current allowance.
  "function increaseAllowance(address spender,uint256 addedValue)",
  "function transfer(address to,uint256 amount)",
  "function transferFrom(address from,address to,uint256 amount)",
  "function permit(address owner,address spender,uint256 value,uint256 deadline,uint8 v,bytes32 r,bytes32 s)",
  "function setApprovalForAll(address operator,bool approved)",
  "function safeTransferFrom(address from,address to,uint256 tokenId)",
  "function safeTransferFrom(address from,address to,uint256 tokenId,bytes data)"
]), s6 = {
  approve: "ERC-20/ERC-721 approve",
  increaseAllowance: "ERC-20 increaseAllowance (extension)",
  transfer: "ERC-20 transfer",
  transferFrom: "ERC-20/ERC-721 transferFrom",
  permit: "ERC-20 permit",
  setApprovalForAll: "ERC-721 setApprovalForAll",
  safeTransferFrom: "ERC-721 safeTransferFrom",
  safeTransferFromWithData: "ERC-721 safeTransferFrom"
}, c6 = new Map(
  a6.map((e) => {
    const t = e.name === "safeTransferFrom" && e.inputs.length === 4 ? "safeTransferFromWithData" : e.name;
    return [LT(e), { call: t, item: e }];
  })
);
function d6(e) {
  return `${e.name}(${e.inputs.map((t) => t.type).join(",")})`;
}
function l6(e) {
  if (e == null || e === "" || e === "0x") return "0x";
  if (typeof e != "string" || !/^0x[0-9a-fA-F]*$/.test(e) || e.length % 2 !== 0)
    throw new Error("EVM transaction calldata is malformed");
  return e.toLowerCase();
}
const u6 = /* @__PURE__ */ new Set([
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
]), f6 = /* @__PURE__ */ new Set(["domain", "types", "primaryType", "message"]);
function su(e, t, n) {
  const r = Object.keys(e).filter((i) => !t.has(i));
  if (r.length > 0)
    throw new Error(`${n} carries unsupported field: ${r.sort().join(", ")}`);
}
function yk(e) {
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
function p6(e, t) {
  if (t.chainId === void 0 || t.chainId === null || t.chainId === "")
    throw new Error("EVM transaction chain id is required");
  if (String(t.chainId) !== String(e.chainId))
    throw new Error("EVM transaction chain id mismatch");
}
function h6(e) {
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
function y6(e) {
  if (e.length < 10) return null;
  const t = c6.get(e.slice(0, 10));
  if (!t) return null;
  let n;
  try {
    if (n = VT(t.item.inputs, `0x${e.slice(10)}`), Gp(t.item.inputs, n).toLowerCase() !== `0x${e.slice(10)}`) return null;
  } catch {
    return null;
  }
  return {
    call: t.call,
    signature: d6(t.item),
    arguments: t.item.inputs.map((r, i) => ({
      name: r.name ?? `arg${i}`,
      type: r.type,
      value: Fc(n[i])
    }))
  };
}
function w6(e, t, n) {
  const r = yk(e), i = l6(e.data), o = (c) => (t[c] === void 0 ? 0n : t[c]).toString(), a = e.to === void 0 || e.to === null || e.to === "" ? null : String(e.to), s = a === null ? null : y6(i);
  return {
    chainId: o("chainId"),
    type: r,
    to: a,
    value: o("value"),
    nonce: o("nonce"),
    gas: o("gas"),
    ...r === "legacy" ? { gasPrice: o("gasPrice") } : { maxFeePerGas: o("maxFeePerGas"), maxPriorityFeePerGas: o("maxPriorityFeePerGas") },
    selector: i === "0x" ? null : i.slice(0, 10),
    unsignedTransactionHex: n,
    calldata: i,
    calldataBytes: (i.length - 2) / 2,
    decoded: s,
    blindSigning: i !== "0x" && s === null
  };
}
function g6(e) {
  const t = [te("evm.title", { chainId: e.chainId })];
  if (e.blindSigning && t.push(te("sign.blindNotice")), t.push(
    te("evm.type", { type: e.type }),
    e.to === null ? te("evm.contractCreation") : te("evm.to", { to: e.to }),
    te("evm.value", { value: e.value }),
    te("evm.nonce", { value: e.nonce }),
    te("evm.gas", { value: e.gas })
  ), e.gasPrice !== void 0 && t.push(te("evm.gasPrice", { value: e.gasPrice })), e.maxFeePerGas !== void 0 && t.push(te("evm.maxFeePerGas", { value: e.maxFeePerGas })), e.maxPriorityFeePerGas !== void 0 && t.push(te("evm.maxPriorityFeePerGas", { value: e.maxPriorityFeePerGas })), e.decoded) {
    t.push(te("evm.call", { call: `${s6[e.decoded.call]} ${e.decoded.signature}` }));
    for (const n of e.decoded.arguments) t.push(`  ${n.name} (${n.type}): ${n.value}`);
  }
  return t.push(
    e.selector === null ? te("evm.selectorNone") : te("evm.selector", { selector: e.selector }),
    e.calldata === "0x" ? te("evm.calldataNone") : te("evm.calldata", { bytes: e.calldataBytes, calldata: e.calldata })
  ), t.join(`
`);
}
function m6(e) {
  on(e);
  const t = mo(e), n = {
    "evm-transaction": ["kind", "chainId", "unsignedTransaction", "digestAlgorithm", "digest"],
    "eip-712-typed-data": ["kind", "typedData", "digestAlgorithm", "digest"],
    "avault-agent-operation": ["kind", "canonicalPreimage", "digestAlgorithm", "digest"],
    "bitcoin-taproot-keypath-v1": ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"]
  }, r = Object.hasOwn(n, e.kind) ? n[e.kind] : void 0;
  if (!r) throw new Error("unsupported signing context");
  if (su(t, new Set(r), "signing context"), typeof e.digest != "string" || !/^(?:0x)?[0-9a-fA-F]{64}$/.test(e.digest))
    throw new Error("signing context digest must be 32 bytes");
  switch (e.kind) {
    case "evm-transaction": {
      if (e.digestAlgorithm !== "keccak256") throw new Error("unsupported EVM digest algorithm");
      const i = mo(e.unsignedTransaction);
      su(i, u6, "EVM transaction"), p6(e, i), yk(i);
      const o = h6(i), a = C5(o), s = au(e.digest, Nn(a)), c = w6(i, o, a);
      if (V5(a) !== c.type) throw new Error("EVM transaction type does not match its serialization");
      return {
        digest: s,
        challenge: Gt(s),
        display: g6(c),
        evm: c
      };
    }
    case "eip-712-typed-data": {
      if (e.digestAlgorithm !== "eip712") throw new Error("unsupported EIP-712 digest algorithm");
      const i = mo(e.typedData);
      su(i, f6, "EIP-712 typed data");
      const o = mo(i.domain);
      if (o.chainId === void 0 || o.verifyingContract === void 0)
        throw new Error("EIP-712 domain must include chainId and verifyingContract");
      const a = au(e.digest, M5(i));
      return {
        digest: a,
        challenge: Gt(a),
        display: [
          "EIP-712 typed data",
          `domain.chainId: ${Fc(o.chainId)}`,
          `domain.verifyingContract: ${Fc(o.verifyingContract)}`,
          `domain: ${Uo(o)}`,
          `types: ${Uo(mo(i.types))}`,
          `primaryType: ${Fc(i.primaryType)}`,
          `message: ${Uo(mo(i.message))}`
        ].join(`
`),
        typedData: i
      };
    }
    case "avault-agent-operation": {
      if (e.digestAlgorithm !== "avault-operation-hash-v1") throw new Error("unsupported avault digest algorithm");
      if (typeof e.canonicalPreimage != "string" || !e.canonicalPreimage.startsWith(Pw) || e.canonicalPreimage.slice(Pw.length).trim().length === 0)
        throw new Error("canonical preimage must start with avault-agent-operation:v1\\n followed by operation text; recreate the request");
      const i = au(e.digest, lE(ce(new TextEncoder().encode(e.canonicalPreimage))));
      return {
        digest: i,
        challenge: Gt(i),
        display: ["Avault agent operation", e.canonicalPreimage].join(`
`)
      };
    }
    case "bitcoin-taproot-keypath-v1": {
      const i = hk(e, e.digest);
      return {
        digest: i.digest,
        challenge: Gt(i.digest),
        display: i.display
      };
    }
    default:
      throw new Error("unsupported signing context");
  }
}
function jc(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const t = e.messageHex;
  if (typeof t == "string")
    try {
      Lm(t);
    } catch {
      throw new y("invalid_payload", "signing messageHex exceeds the 1 MiB decoded limit");
    }
}
function xl(e) {
  if (jc(e), on(e), !e || typeof e != "object" || Array.isArray(e)) throw new y("invalid_payload", "Solana signing context must be an object");
  const t = e;
  if (t.kind !== "solana-transaction-v1" || Object.keys(t).some((n) => n !== "kind" && n !== "messageHex") || typeof t.messageHex != "string" || t.messageHex.length === 0 || t.messageHex.length % 2 !== 0 || !/^[0-9a-f]+$/.test(t.messageHex))
    throw new y("invalid_payload", "Solana context requires only kind and nonempty lowercase even messageHex; no digest alias");
  return { kind: "solana-transaction-v1", messageHex: t.messageHex };
}
function b6(e, t, n) {
  if (n.kind !== "keypair" || !n.publicKey) throw new Error("protected signing requires a keypair protected record");
  const r = Ar(n.curve);
  if (e === as || t.kind === "solana-transaction-v1" || r === "ed25519") {
    if (e !== as || t.kind !== "solana-transaction-v1" || r !== "ed25519")
      throw new y("invalid_payload", "Ed25519 signing requires an Ed25519 record, ed25519 scheme and Solana context together");
    xl(t);
  }
}
const Hs = 1048576, v6 = ["bitcoin-p2pkh-v1", "bitcoin-p2wpkh-v1"];
function Et(e, t, n, r) {
  if (typeof e != "string" || e.length === 0 || e.length > t * 2 || e.length % 2 || r !== void 0 && e.length !== r * 2) throw new y("invalid_payload", `${n} has an invalid hexadecimal size`);
  for (let i = 0; i < e.length; i++) {
    const o = e.charCodeAt(i);
    if (!(o >= 48 && o <= 57) && !(o >= 97 && o <= 102)) throw new y("invalid_payload", `${n} must be lowercase hexadecimal`);
  }
  return e;
}
const Tw = 524288, k6 = 4718592, x6 = 2162688;
function Ge(e) {
  throw new y("invalid_payload", `Bitcoin resource limit: ${e}`);
}
function Pe(e, t) {
  if (!(!e || typeof e != "object"))
    return Object.getOwnPropertyDescriptor(e, t)?.value;
}
function Hd(e, t) {
  return !!e && typeof e == "object" && Object.hasOwn(e, t);
}
function S6(e) {
  return v6.includes(Pe(e, "kind")) || Hd(Pe(e, "prevout"), "parentTransaction");
}
function wk(e, t) {
  if (!e || typeof e != "object") return;
  const n = Pe(e, "prevout");
  Hd(n, "parentTransaction") && (Et(Pe(n, "parentTransaction"), Hs, "parentTransaction"), t.set(n, "parentTransaction"));
  const r = Pe(e, "unsignedTransaction");
  r !== void 0 && Et(r, 137, "unsignedTransaction");
  const i = Pe(e, "digest");
  i !== void 0 && Et(i, 32, "digest", 32);
  const o = Pe(n, "txid");
  o !== void 0 && Et(o, 32, "parent txid", 32);
  const a = Pe(n, "scriptPubKey");
  a !== void 0 && Et(a, 25, "prevout script");
}
function th(e, t, n, r = 2) {
  let i = 0, o = 0, a = 0, s = 0, c = 0;
  const d = /* @__PURE__ */ new Set();
  function l(p, h = !1) {
    i += p, h || (o += p), (i > n || o > Tw) && Ge("canonical byte budget exceeded");
  }
  function u(p, h = !1) {
    p.length > (h ? Hs * 2 : Tw) && Ge("string size exceeded"), l(2);
    for (let g = 0; g < p.length; g++) {
      const w = p.charCodeAt(g);
      let m;
      if (w === 34 || w === 92 || w === 8 || w === 9 || w === 10 || w === 12 || w === 13) m = 2;
      else if (w < 32) m = 6;
      else if (w < 128) m = 1;
      else if (w < 2048) m = 2;
      else if (w >= 55296 && w <= 56319) {
        const v = p.charCodeAt(++g);
        v >= 56320 && v <= 57343 || Ge("unpaired Unicode surrogate"), m = 4;
      } else
        w >= 56320 && w <= 57343 && Ge("unpaired Unicode surrogate"), m = 3;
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
    (++a > 4096 || p.depth > 16) && Ge("node/depth budget exceeded");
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
      Number.isSafeInteger(h) || Ge("numbers must be safe integers"), l(String(h).length);
      continue;
    }
    if (typeof h == "string") {
      p.proof && (++s > r || (c += h.length) > 4194304) && Ge("proof-copy budget exceeded"), u(h, p.proof);
      continue;
    }
    (!h || typeof h != "object") && Ge("only JSON values are permitted"), d.has(h) && Ge("cyclic structure");
    const g = Array.isArray(h);
    !g && Object.getPrototypeOf(h) !== Object.prototype && Object.getPrototypeOf(h) !== null && Ge("only plain JSON objects are permitted"), g && h.length > 2048 && Ge("array size/shape exceeded"), d.add(h), f.push({ exit: h });
    const w = Reflect.ownKeys(h);
    if (g) {
      w.length !== h.length + 1 && Ge("array size/shape exceeded"), l(2 + Math.max(0, h.length - 1));
      for (let m = h.length - 1; m >= 0; m--) {
        const v = Object.getOwnPropertyDescriptor(h, String(m));
        (!v || !("value" in v) || !v.enumerable) && Ge("array accessors/holes are not JSON"), f.push({ value: v.value, depth: p.depth + 1 });
      }
    } else {
      w.length > 128 && Ge("object field budget exceeded");
      const m = [];
      for (const v of w) {
        typeof v != "string" && Ge("symbol fields are not JSON");
        const x = Object.getOwnPropertyDescriptor(h, v);
        (!("value" in x) || !x.enumerable) && Ge("accessor/nonenumerable fields are not JSON"), m.push([v, x.value]);
      }
      l(2 + Math.max(0, m.length - 1));
      for (const [v, x] of m) {
        u(v), l(1), v === "parentTransaction" && t.get(h) !== v && Ge("additional embedded proof copy");
        const b = t.get(h) === v;
        b && typeof x != "string" && Ge("proof must be a string"), f.push({ value: x, depth: p.depth + 1, proof: b });
      }
    }
  }
}
function gk(e) {
  const t = /* @__PURE__ */ new Map();
  wk(e, t), th(e, t, Pe(e, "kind") === "bitcoin-p2wpkh-v1" ? 4096 : x6);
}
function _6(e) {
  const t = Pe(Pe(e, "context"), "release"), n = Pe(e, "delivery"), r = Pe(Pe(n, "operation_context"), "release"), i = [Pe(e, "signingContext"), Pe(e, "signing_context"), Pe(t, "signingContext"), Pe(n, "signing_context"), Pe(r, "signingContext")];
  if (!i.some(S6)) return;
  Hd(e, "signingContext") && Hd(e, "signing_context") && Ge("multiple direct context aliases");
  const o = /* @__PURE__ */ new Map();
  for (const s of i) wk(s, o);
  const a = Pe(Pe(e, "material"), "envelope");
  if (a && typeof a == "object") {
    const s = Reflect.ownKeys(a);
    s.length > 128 && Ge("material envelope field budget exceeded");
    for (const c of s) {
      const d = Object.getOwnPropertyDescriptor(a, c)?.value;
      typeof d == "string" && d.length > 262144 && Ge("material envelope string exceeded");
    }
  }
  th(e, o, k6);
  for (const s of i) s !== void 0 && gk(s);
}
const A6 = ["review.kind.bitcoinLegacyTransfer", "review.kind.bitcoinNativeTransfer"], E6 = 2621440;
function mk(e) {
  const t = Pe(e, "review");
  if (!A6.includes(Pe(t, "kind"))) return;
  const n = Pe(t, "details"), r = /* @__PURE__ */ new Map();
  if (Array.isArray(n) && n.length <= 16)
    for (let i = 0; i < n.length; i++) {
      const o = Pe(Pe(n, String(i)), "fields");
      if (!(!Array.isArray(o) || o.length > 512))
        for (let a = 0; a < o.length; a++) {
          const s = Pe(o, String(a));
          Pe(s, "label") === "review.field.parentTransaction" && (Et(Pe(s, "value"), Hs, "parentTransaction"), r.set(s, "value"));
        }
    }
  th(e, r, E6, 1);
}
function hi(e) {
  if (!e || typeof e != "object") return !1;
  const t = e.kind;
  return t === "bitcoin-p2pkh-v1" || t === "bitcoin-p2wpkh-v1";
}
function Ee(e) {
  throw new y("invalid_payload", e);
}
function Ow(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && Ee(`${t} must be an object`), e;
}
function Rw(e, t, n) {
  (Object.keys(e).length !== t.length || t.some((r) => !Object.hasOwn(e, r))) && Ee(`${n} has unsupported or missing fields`);
}
function Bw(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < t || e > n) && Ee(`${r} is outside its integer range`), e;
}
function Ao(e) {
  return ce(ce(e));
}
function lf(e) {
  return X(Ao(e).reverse());
}
function nh(e) {
  Et(e, 33, "selected public key", 33), /^(02|03)/.test(e) || Ee("selected public key must be compressed secp256k1");
  const t = qe(e);
  try {
    _e.Point.fromBytes(t).assertValidity();
  } catch {
    Ee("selected public key is not a secp256k1 point");
  }
  return t;
}
function Ac(e) {
  const t = df(nh(e));
  return {
    p2pkh: ze(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    p2wpkh: ze(new Uint8Array([0, 20]), t),
    p2tr: ze(new Uint8Array([81, 32]), lv(e))
  };
}
function I6(e) {
  const t = Et(e, Hs, "parentTransaction"), n = qe(t);
  let r = 0;
  function i(f) {
    (!Number.isSafeInteger(f) || f < 0 || f > n.length - r) && Ee("funding transaction is truncated");
    const p = n.subarray(r, r + f);
    return r += f, p;
  }
  function o(f) {
    const p = i(f);
    let h = 0n;
    for (let g = 0; g < f; g++) h |= BigInt(p[g]) << BigInt(g * 8);
    return h;
  }
  function a(f, p) {
    const h = i(1)[0], g = h < 253 ? BigInt(h) : o(h === 253 ? 2 : h === 254 ? 4 : 8);
    return (h === 253 && g < 253n || h === 254 && g < 65536n || h === 255 && g < 4294967296n) && Ee(`funding ${p} has a nonminimal CompactSize`), (g > BigInt(Number.MAX_SAFE_INTEGER) || g > BigInt(f)) && Ee(`funding ${p} exceeds its bound`), Number(g);
  }
  i(4);
  const s = a(128, "input count");
  s === 0 && Ee("funding transaction must have 1..128 inputs, without witness serialization");
  for (let f = 0; f < s; f++)
    i(36), i(a(1e4, "input script length")), i(4);
  const c = a(128, "output count");
  c === 0 && Ee("funding transaction must have 1..128 outputs");
  const d = [];
  let l = 0n;
  for (let f = 0; f < c; f++) {
    const p = o(8);
    l += p, (p > aa || l > aa) && Ee("funding output amount/total exceeds the Bitcoin money range");
    const h = i(a(1e4, "output script length"));
    d.push({ amountSats: p, scriptPubKey: h });
  }
  i(4), r !== n.length && Ee("funding transaction has trailing bytes or witnesses");
  const u = Ao(n);
  return { raw: n, outputs: d, hash: u, txid: X(u.slice().reverse()) };
}
function P6(e, t) {
  gk(e);
  const n = Ow(e, "Bitcoin signingContext"), r = Ow(n.prevout, "Bitcoin prevout");
  Object.hasOwn(r, "parentTransaction") && Et(r.parentTransaction, Hs, "parentTransaction"), Rw(n, ["kind", "addressType", "network", "unsignedTransaction", "prevout", "sighashType", "digestAlgorithm", "digest"], "Bitcoin signingContext");
  const i = n.kind === "bitcoin-p2pkh-v1";
  return (!i && n.kind !== "bitcoin-p2wpkh-v1" || n.addressType !== (i ? "p2pkh" : "p2wpkh") || n.digestAlgorithm !== (i ? "bitcoin-legacy-sighash-all" : "bitcoin-bip143-sighash-all") || n.sighashType !== 1) && Ee("Bitcoin context kind/type/algorithm/SIGHASH_ALL mismatch"), sk.includes(n.network) || Ee("Bitcoin network is invalid"), Et(n.unsignedTransaction, 137, "unsignedTransaction"), Et(n.digest, 32, "digest", 32), n.digest !== t && Ee("Bitcoin context digest differs from request digest"), Rw(r, i ? ["parentTransaction", "txid", "vout", "amountSats", "scriptPubKey"] : ["amountSats", "scriptPubKey"], "Bitcoin prevout"), Bw(r.amountSats, 1, Number(aa), "prevout amount"), Et(r.scriptPubKey, i ? 25 : 22, "prevout script", i ? 25 : 22), i && (Et(r.txid, 32, "parent txid", 32), Bw(r.vout, 0, 4294967295, "prevout vout")), n;
}
function C6(e) {
  return ze(...e.outputs.map((t) => ze(Ud(t.amountSats), new Uint8Array([t.scriptPubKey.length]), t.scriptPubKey)));
}
function T6(e, t, n, r) {
  t !== "p2pkh" && t !== "p2wpkh" && Ee("unsupported ECDSA Bitcoin type");
  const i = ze(e.prevoutHashLe, St(e.prevoutIndex)), o = ze(new Uint8Array([r.length]), r), a = C6(e), s = t === "p2pkh" ? ze(St(2), new Uint8Array([1]), i, o, St(e.sequence), new Uint8Array([e.outputs.length]), a, St(e.locktime), St(1)) : ze(St(2), Ao(i), Ao(St(e.sequence)), i, o, Ud(n), St(e.sequence), Ao(a), St(e.locktime), St(1));
  return X(Ao(s));
}
function O6(e, t) {
  return e === "p2pkh" ? { min: t + 44, max: t + 107 } : { min: Math.ceil((4 * t + 47) / 4), max: Math.ceil((4 * t + 110) / 4) };
}
function bk(e, t, n) {
  const r = 100n * e / BigInt(n), i = (100n * e + BigInt(t) - 1n) / BigInt(t), o = (a) => `${a / 100n}.${(a % 100n).toString().padStart(2, "0")}`;
  return { lo100: r, hi100: i, lower: o(r), upper: o(i) };
}
function vk(e, t, n) {
  return e <= 0n && Ee("transaction fee must be positive"), e > 10000n * BigInt(n) && Ee("transaction fee exceeds the conservative 10,000 sat/vB ceiling"), e > 100n * BigInt(n) || 100n * e > 2n * t;
}
function kk(e, t, n, r) {
  const i = P6(e, t), o = uk(i.unsignedTransaction), a = Ac(n), s = a[i.addressType];
  let c;
  if (i.kind === "bitcoin-p2pkh-v1") {
    const v = i.prevout;
    c = I6(v.parentTransaction), (!$o(o.prevoutHashLe, c.hash) || v.txid !== c.txid || v.vout !== o.prevoutIndex || v.vout >= c.outputs.length) && Ee("Legacy parent txid/outpoint/vout mismatch");
    const x = c.outputs[v.vout];
    (x.amountSats <= 0n || x.amountSats !== BigInt(v.amountSats) || X(x.scriptPubKey) !== v.scriptPubKey) && Ee("Legacy selected parent amount/script mismatch");
  }
  i.prevout.scriptPubKey !== X(s) && Ee("prevout script does not match the selected key/type");
  const d = T6(o, i.addressType, BigInt(i.prevout.amountSats), a.p2pkh);
  d !== i.digest && Ee("Bitcoin digest differs from independently computed SIGHASH_ALL");
  const l = r ?? { p2pkh: n, p2wpkh: n, p2tr: n };
  l[i.addressType] !== n && Ee("selected BTC purpose point differs from selected key");
  const u = r ? [Ac(l.p2pkh).p2pkh, Ac(l.p2wpkh).p2wpkh, Ac(l.p2tr).p2tr] : Object.values(a), f = o.outputs.flatMap((v, x) => u.some((b) => $o(b, v.scriptPubKey)) ? [x] : []);
  f.length > 1 && Ee("transaction must not have more than one same-key/account return OUTPUT");
  const p = BigInt(i.prevout.amountSats), h = p - o.outputs.reduce((v, x) => v + x.amountSats, 0n), g = O6(i.addressType, o.raw.length), w = vk(h, p, g.min), m = f.length ? o.outputs[f[0]].amountSats : 0n;
  return {
    context: i,
    transaction: o,
    digest: d,
    publicKey: n,
    facts: {
      network: i.network,
      addressType: i.addressType,
      spendingAddress: _s(i.network, s),
      inputTxid: X(o.prevoutHashLe.slice().reverse()),
      inputVout: o.prevoutIndex,
      inputAmountSats: p,
      prevoutScriptPubKey: i.prevout.scriptPubKey,
      scriptCode: X(a.p2pkh),
      serializedScriptCode: `19${X(a.p2pkh)}`,
      outputs: o.outputs.map((v, x) => ({ index: x, address: _s(i.network, v.scriptPubKey), kind: v.kind, amountSats: v.amountSats, scriptPubKey: X(v.scriptPubKey), returned: f.includes(x) })),
      feeSats: h,
      vsize: g,
      rate: bk(h, g.min, g.max),
      highFeeWarning: w,
      returnedSats: m,
      netLeavingSats: p - m,
      sequence: o.sequence,
      signalsRbf: o.sequence === 4294967293,
      locktime: o.locktime,
      unsignedTransaction: i.unsignedTransaction,
      unsignedTemplateHash: lf(o.raw),
      ...c ? { parent: { transaction: i.kind === "bitcoin-p2pkh-v1" ? i.prevout.parentTransaction : "", txid: c.txid, byteLength: c.raw.length } } : {}
    }
  };
}
function R6(e, t, n) {
  const r = Et(e, 71, "DER signature");
  r.length < 16 && Ee("DER signature must be 8..71 bytes"), Et(t, 32, "digest", 32);
  const i = nh(n), o = qe(r);
  try {
    const a = _e.Signature.fromBytes(o, "der");
    (a.r <= 0n || a.s <= 0n || a.hasHighS() || !$o(a.toBytes("der"), o) || !_e.verify(o, qe(t), i, { prehash: !1, lowS: !0, format: "der" })) && Ee("invalid strict low-S DER signature for selected point/digest");
  } catch {
    Ee("invalid strict low-S DER signature for selected point/digest");
  }
  return o;
}
function B6(e, t, n, r, i) {
  const o = kk(e, t, n, i), a = R6(r, o.digest, n), s = o.transaction, c = nh(n), d = ze(a, new Uint8Array([1]));
  let l, u;
  if (o.context.addressType === "p2pkh") {
    const h = ze(new Uint8Array([d.length]), d, new Uint8Array([33]), c);
    l = ze(s.raw.subarray(0, 41), new Uint8Array([h.length]), h, s.raw.subarray(42)), u = 4 * l.length, l.length !== s.raw.length + a.length + 36 && Ee("Legacy signed size closure failed");
  } else {
    const h = ze(new Uint8Array([2, d.length]), d, new Uint8Array([33]), c);
    l = ze(s.raw.subarray(0, 4), new Uint8Array([0, 1]), s.raw.subarray(4, s.raw.length - 4), h, s.raw.subarray(s.raw.length - 4)), u = 3 * s.raw.length + l.length, u !== 4 * s.raw.length + a.length + 39 && Ee("Native signed weight closure failed");
  }
  const f = Math.ceil(u / 4);
  (f < o.facts.vsize.min || f > o.facts.vsize.max) && Ee("signed vsize is outside its conservative range");
  const p = vk(o.facts.feeSats, o.facts.inputAmountSats, f);
  return {
    signature: X(a),
    signedTransaction: X(l),
    weight: u,
    vsize: f,
    txid: lf(o.context.addressType === "p2wpkh" ? s.raw : l),
    wtxid: lf(l),
    feeSats: o.facts.feeSats,
    rate: bk(o.facts.feeSats, f, f),
    highFeeWarning: p || o.facts.highFeeWarning
  };
}
const Vc = Object.freeze({
  // The source now includes authenticated fresh-UV/key proof and one-sign local
  // closure for BOTH new kinds. Release/pin registry enablement remains separate.
  ordinaryInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  hdInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  ecdsaReturnTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"])
});
function K6(e = Vc) {
  return ["p2pkh", "p2wpkh", "p2tr"].every((t) => e.ordinaryInputTypes.includes(t));
}
const xk = "11111111111111111111111111111111", Sk = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", $6 = "SysvarRecentB1ockHashes11111111111111111111", U6 = 2, H6 = 4, L6 = 3, z6 = 12;
function br(e) {
  return { decoded: null, undecodedReason: e };
}
function _k(e, t) {
  let n = 0n;
  for (let r = 7; r >= 0; r -= 1) n = n << 8n | BigInt(e[t + r]);
  return n.toString();
}
function rh(e) {
  const t = [];
  for (const n of e) {
    if (n.source !== "static") return null;
    t.push(n.address);
  }
  return t;
}
function N6(e, t) {
  const n = t.length >= 4 ? (t[0] | t[1] << 8 | t[2] << 16 | t[3] << 24) >>> 0 : -1;
  return n === U6 && t.length === 12 ? M6(e, t) : n === H6 && t.length === 4 ? D6(e) : br("unsupported_instruction");
}
function M6(e, t) {
  if (e.length !== 2) return br("unsupported_instruction");
  const n = rh(e);
  if (!n) return br("unresolved_account");
  const [r, i] = n;
  return { decoded: { kind: "system-transfer", source: r, destination: i, lamports: _k(t, 4) }, undecodedReason: null };
}
function D6(e) {
  if (e.length !== 3) return br("unsupported_instruction");
  const t = rh(e);
  if (!t) return br("unresolved_account");
  const [n, r, i] = t;
  return r !== $6 ? br("unsupported_instruction") : { decoded: { kind: "system-advance-nonce", nonceAccount: n, recentBlockhashesSysvar: r, nonceAuthority: i }, undecodedReason: null };
}
function F6(e, t) {
  const n = t.length === 9 && t[0] === L6 && e.length === 3, r = t.length === 10 && t[0] === z6 && e.length === 4;
  if (!n && !r) return br("unsupported_instruction");
  const i = rh(e);
  if (!i) return br("unresolved_account");
  const o = _k(t, 1);
  if (n) {
    const [l, u, f] = i;
    return { decoded: { kind: "spl-transfer", sourceTokenAccount: l, destinationTokenAccount: u, authority: f, amount: o }, undecodedReason: null };
  }
  const [a, s, c, d] = i;
  return {
    decoded: { kind: "spl-transfer-checked", sourceTokenAccount: a, mint: s, destinationTokenAccount: c, authority: d, amount: o, decimals: t[9] },
    undecodedReason: null
  };
}
function j6(e, t, n) {
  return e === xk ? N6(t, n) : e === Sk ? F6(t, n) : br("unsupported_program");
}
const V6 = 32, cu = 512, Ia = 256, Kw = 8, Ak = 3, Ek = /* @__PURE__ */ new Map([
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
]), Ik = /* @__PURE__ */ new Set(["1", "10", "8453", "42161", "11155111", "11155420", "84532", "421614"]);
function Pk(e) {
  return Ek.has(e) ? [] : ["review.note.unknownChain"];
}
function Ck(e) {
  const t = Ek.get(e);
  return t === void 0 ? e : `${e} · ${t}`;
}
function Ld(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Tk(e) {
  if (typeof e == "bigint") return e;
  if (typeof e != "string" && typeof e != "number" && typeof e != "boolean" && !Array.isArray(e)) return null;
  try {
    return BigInt(e);
  } catch {
    return null;
  }
}
function ai(e, t) {
  if (/^u?int\d*$/.test(e)) {
    const n = Tk(t);
    return n === null ? JSON.stringify(t) ?? String(t) : n.toString();
  }
  return typeof t == "string" ? t : JSON.stringify(t) ?? String(t);
}
class $w extends Error {
}
function zd(e, t, n, r, i, o) {
  if (i > V6) {
    o.omitted += 1;
    return;
  }
  const a = e[t];
  if (a !== void 0) {
    if (!Object.hasOwn(e, t) || !Array.isArray(a) || n === null || n === void 0) throw new $w(r);
    const s = Object(n), c = new Set(a.map((d) => d.name));
    for (const d of a) zd(e, d.type, s[d.name], r ? `${r}.${d.name}` : d.name, i + 1, o);
    if (typeof n == "object")
      for (const d of Object.keys(n)) c.has(d) || o.uncovered.push(r ? `${r}.${d}` : d);
    return;
  }
  if (t !== "bytes" && t !== "string" && t.endsWith("]")) {
    if (!Array.isArray(n)) throw new $w(r);
    const s = t.slice(0, t.lastIndexOf("["));
    n.length === 0 && o.covered.push({ path: r, type: t, value: "[]" }), n.forEach((c, d) => zd(e, s, c, `${r}[${d}]`, i + 1, o));
    return;
  }
  o.covered.push({ path: r, type: t, value: ai(t, n) });
}
function W6(e, t) {
  const n = /* @__PURE__ */ new Set(), r = (i) => {
    const o = /^\w*/.exec(i)[0];
    if (!(n.has(o) || !e[o])) {
      n.add(o);
      for (const a of e[o]) r(a.type);
    }
  };
  return r(t), n;
}
const Ok = [["token", "address"], ["amount", "uint160"], ["expiration", "uint48"], ["nonce", "uint48"]], Rk = [["token", "address"], ["amount", "uint256"]], q6 = { primaryType: "Permit", types: { Permit: [["owner", "address"], ["spender", "address"], ["value", "uint256"], ["nonce", "uint256"], ["deadline", "uint256"]] } }, G6 = { primaryType: "PermitSingle", types: { PermitSingle: [["details", "PermitDetails"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: Ok } }, Z6 = { primaryType: "PermitBatch", types: { PermitBatch: [["details", "PermitDetails[]"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: Ok } }, Y6 = {
  primaryType: "PermitTransferFrom",
  types: { PermitTransferFrom: [["permitted", "TokenPermissions"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: Rk }
}, X6 = {
  primaryType: "PermitBatchTransferFrom",
  types: { PermitBatchTransferFrom: [["permitted", "TokenPermissions[]"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: Rk }
};
function Pa(e, t, n) {
  if (t !== n.primaryType) return !1;
  const r = W6(e, t), i = Object.keys(n.types);
  return r.size !== i.length || !i.every((o) => r.has(o)) ? !1 : i.every((o) => {
    const a = e[o], s = n.types[o];
    return Array.isArray(a) && a.length === s.length && a.every((c, d) => c.name === s[d][0] && c.type === s[d][1]);
  });
}
const Uw = (1n << 256n) - 1n, J6 = (1n << 160n) - 1n;
function du(e, t, n, r, i) {
  const o = Tk(t), a = o === n;
  return {
    field: {
      label: e,
      ...i === void 0 ? {} : { index: i },
      value: o === null ? ai("string", t) : o.toString(),
      ...a ? { shownAs: r, notes: ["review.note.exactInDetails"] } : { notes: ["review.note.rawTokenUnits"] }
    },
    isMax: a
  };
}
function ki(e) {
  return typeof e == "string" ? e : ai("string", e);
}
function lu(e, t, n) {
  return { label: e, value: ai("uint256", t), time: "unix-seconds", notes: [n] };
}
function Hw(e) {
  const t = e.filter((o) => o.isMax), n = e.filter((o) => !o.isMax), r = n.slice(0, Math.max(0, Ak - t.length)), i = n.length - r.length;
  return {
    rows: [
      ...[...t, ...r].flatMap((o) => o.rows()),
      ...i > 0 ? [{ label: "review.field.moreTokens", value: "", notes: [{ key: "review.note.moreEntriesInDetails", count: i }] }] : []
    ],
    maxima: t.length
  };
}
function Lw(e, t, n, r) {
  return t.maxima <= Ak ? [e, ...t.rows, r] : [
    e,
    { label: "review.field.maxEntries", value: String(t.maxima), notes: [{ key: "review.note.ofEntries", count: n }] },
    r,
    ...t.rows
  ];
}
function Q6(e, t, n) {
  const r = ["review.warning.tokenAuthorization"];
  if (Pa(e, t, q6)) {
    const a = du("review.field.permitAmount", n.value, Uw, "review.value.unlimited");
    return {
      kind: "review.kind.erc2612Permit",
      warnings: a.isMax ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: [
        { label: "review.field.spender", value: ki(n.spender), elide: !0 },
        a.field,
        lu("review.field.permitDeadline", n.deadline, "review.note.permitDeadline")
      ],
      identity: [
        { label: "review.field.permitOwner", value: ki(n.owner), elide: !0 },
        { label: "review.field.permitNonce", value: ai("uint256", n.nonce) }
      ]
    };
  }
  const i = Pa(e, t, G6);
  if (i || Pa(e, t, Z6)) {
    const a = i ? [n.details] : Array.isArray(n.details) ? n.details : [], s = Hw(a.map((c, d) => {
      const l = Ld(c) ? c : {}, u = du("review.field.permitTokenAmount", l.amount, J6, "review.value.unlimited", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [
          u.field,
          { label: "review.field.permitToken", index: d + 1, value: ki(l.token), elide: !0 },
          { label: "review.field.permitExpiration", index: d + 1, value: ai("uint48", l.expiration), notes: ["review.note.permit2Expiration"] }
        ]
      };
    }));
    return {
      kind: "review.kind.permit2Allowance",
      warnings: s.maxima > 0 ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: Lw(
        { label: "review.field.spender", value: ki(n.spender), elide: !0 },
        s,
        a.length,
        lu("review.field.signatureDeadline", n.sigDeadline, "review.note.signatureDeadline")
      ),
      identity: []
    };
  }
  const o = Pa(e, t, Y6);
  if (o || Pa(e, t, X6)) {
    const a = o ? [n.permitted] : Array.isArray(n.permitted) ? n.permitted : [], s = Hw(a.map((c, d) => {
      const l = Ld(c) ? c : {}, u = du("review.field.permitTokenAmount", l.amount, Uw, "review.value.maximumOneTime", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [u.field, { label: "review.field.permitToken", index: d + 1, value: ki(l.token), elide: !0 }]
      };
    }));
    return {
      kind: "review.kind.permit2Transfer",
      warnings: s.maxima > 0 ? ["review.warning.oneTimeTransfer", "review.warning.maximumOneTimeTransfer"] : ["review.warning.oneTimeTransfer"],
      summary: Lw(
        // The Permit2 contract signs msg.sender as the spender; this is the value in the message.
        { label: "review.field.spender", value: ki(n.spender), elide: !0 },
        s,
        a.length,
        lu("review.field.permitDeadline", n.deadline, "review.note.signatureDeadline")
      ),
      identity: [{ label: "review.field.permitNonce", value: ai("uint256", n.nonce) }]
    };
  }
  return null;
}
function Bk(e) {
  return e.length <= cu ? { name: e } : { name: `${e.slice(0, cu / 2)} … ${e.slice(-cu / 4)}`, notes: ["review.note.pathShortened"] };
}
function uu(e) {
  const { name: t, notes: n } = Bk(`${e.path} (${e.type})`);
  return { label: "review.field.typedField", name: t, value: e.value, ...n ? { notes: n } : {} };
}
function e3(e, t) {
  const n = e, r = Ld(n.domain) ? n.domain : {}, i = n.types, o = {
    EIP712Domain: nk({ domain: r }),
    ...i
  }, a = ii(t.publicKey).eth;
  if (!a) throw new Error("EIP-712 review requires a secp256k1 signing key");
  const s = { covered: [], uncovered: [], omitted: 0 };
  zd(o, "EIP712Domain", r, "domain", 0, s);
  const c = s.covered, d = s.uncovered, l = new Set(o.EIP712Domain.map((U) => U.name)), u = (U, L) => {
    if (!Object.hasOwn(r, U)) return [];
    const R = l.has(U), M = o.EIP712Domain.find((I) => I.name === U), V = R && M ? ai(M.type, r[U]) : ki(r[U]);
    return [{
      label: L,
      value: U === "chainId" ? Ck(V) : V,
      notes: [...U === "chainId" ? Pk(V) : [], ...R ? [] : ["review.note.notInTypedHash"]]
    }];
  }, f = n.primaryType !== "EIP712Domain", p = Ld(n.message) ? n.message : {}, h = { covered: [], uncovered: d, omitted: 0 };
  f ? zd(o, n.primaryType, n.message, "", 0, h) : n.message !== void 0 && d.push("message");
  const g = h.covered, w = s.omitted + h.omitted;
  let m = null;
  try {
    m = f ? Q6(o, n.primaryType, p) : null;
  } catch {
    m = null;
  }
  const v = g.slice(0, Kw).map((U) => U.type === "address" ? { ...uu(U), elide: !0 } : uu(U)), x = Math.max(0, g.length - Kw) + w;
  x > 0 && v.push({ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInstructionsInDetails", count: x }] });
  const b = (U, L = 0) => {
    const R = Math.max(0, U.length - Ia) + L;
    return [
      ...U.slice(0, Ia).map(uu),
      ...R > 0 ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: R }] }] : []
    ];
  }, k = JSON.stringify(n, null, 2), B = [
    { title: "review.group.typedDomain", fields: b(c, s.omitted) },
    ...f ? [{ title: "review.group.typedMessage", fields: b(g, h.omitted) }] : [],
    ...d.length > 0 ? [{
      title: "review.group.notInTypedHash",
      fields: [
        ...d.slice(0, Ia).map((U) => {
          const L = Bk(U);
          return { label: "review.field.typedField", name: L.name, value: "", notes: ["review.note.notInTypedHash", ...L.notes ?? []] };
        }),
        ...d.length > Ia ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: d.length - Ia }] }] : []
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
        { label: "review.field.typedData", value: k, notes: [{ key: "review.note.bytes", count: new TextEncoder().encode(k).length }], raw: !0 }
      ]
    }
  ];
  return {
    kind: m?.kind ?? "review.kind.eip712",
    signer: { label: "review.field.signingAddress", value: a, elide: !0 },
    // What the signature grants first, then where it applies, then who; the signer last.
    summary: [
      ...m ? m.summary : v,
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
    details: B
  };
}
const zw = 3, Nw = 3, t3 = 3;
function Kk(e) {
  return e === xk ? ["review.note.systemProgram"] : e === Sk ? ["review.note.tokenProgram"] : [];
}
function Ls(e) {
  return e.length / 2;
}
function $k(e) {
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
function n3(e) {
  return e.kind === "spl-transfer-checked" ? "TransferChecked" : "Transfer";
}
function Mw(e) {
  return {
    label: "review.field.undecodedInstruction",
    value: e.programId,
    notes: [{ key: "review.note.dataBytes", count: Ls(e.dataHex) }, "review.note.notDecoded"]
  };
}
function r3(e, t) {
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
function Dw(e) {
  return e === 0 ? [] : [{ label: "review.field.durableNonce", value: "", ...e > 1 ? { notes: [{ key: "review.note.nonceAdvances", count: e }] } : {} }];
}
function i3(e) {
  const t = $k(e).map((r) => r.label === "review.field.amount" ? r : { ...r, elide: !0 }), n = ["review.field.amount", "review.field.to", "review.field.toTokenAccount", "review.field.mint", "review.field.from", "review.field.fromTokenAccount"];
  return [...t].sort((r, i) => n.indexOf(r.label) - n.indexOf(i.label));
}
const Nd = (e) => e.kind !== "system-advance-nonce";
function o3(e) {
  if (e.instructions.length === 1) {
    const [a] = e.instructions;
    return a.decoded ? Nd(a.decoded) ? i3(a.decoded) : Dw(1) : [{ ...Mw(a), elide: !0 }];
  }
  let t = 0, n = 0, r = 0;
  const i = e.instructions.flatMap((a) => {
    const s = a.decoded;
    return s && Nd(s) ? (t += 1, t <= zw ? r3(s, t) : []) : s ? (n += 1, []) : (r += 1, r <= Nw ? [{ ...Mw(a), elide: !0 }] : []);
  }), o = (a, s, c, d) => c > d ? [{ label: a, value: "", notes: [{ key: s, count: c - d }] }] : [];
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
    ...o("review.field.moreTransfers", "review.note.moreInDetails", t, zw),
    ...o("review.field.moreUndecoded", "review.note.moreInstructionsInDetails", r, Nw),
    ...Dw(n)
  ];
}
function a3(e) {
  return Nd(e) ? [
    { label: "review.field.instruction", value: n3(e) },
    ...$k(e),
    ...e.kind === "system-transfer" ? [] : [{ label: "review.field.authority", value: e.authority }]
  ] : [
    { label: "review.field.instruction", value: "AdvanceNonceAccount" },
    { label: "review.field.nonceAccount", value: e.nonceAccount },
    { label: "review.field.recentBlockhashesSysvar", value: e.recentBlockhashesSysvar },
    { label: "review.field.nonceAuthority", value: e.nonceAuthority }
  ];
}
function s3(e) {
  return e.map((t) => t.index).join(", ");
}
function c3(e) {
  const t = e.decoded, n = {
    label: "review.field.data",
    value: e.dataHex,
    notes: [{ key: "review.note.bytes", count: Ls(e.dataHex) }, ...t ? [] : ["review.note.notDecoded"]]
  };
  return {
    title: "review.group.instruction",
    index: e.index + 1,
    fields: [
      { label: "review.field.program", value: e.programId, notes: Kk(e.programId) },
      ...t ? a3(t) : [],
      { label: "review.field.accountIndexes", value: s3(e.accounts) },
      n
    ]
  };
}
function d3(e) {
  const t = e.instructions.length === 1 ? e.instructions[0].decoded : null;
  return {
    kind: !t || !Nd(t) ? "review.kind.solanaTransaction" : t.kind === "system-transfer" ? "review.kind.solanaSystemTransfer" : "review.kind.solanaTokenTransfer",
    signer: { label: "review.field.signingKey", value: e.expectedSigner.address, elide: !0 },
    summary: o3(e),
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
            ...Kk(n.address)
          ]
        }))
      },
      ...e.instructions.map(c3),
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
function uf(e) {
  return Ik.has(e.chainId) ? { label: "review.field.value", value: e.value, native: "eth" } : { label: "review.field.value", value: e.value, notes: ["review.note.wei"] };
}
function Uk(e) {
  return e.to === null ? { label: "review.field.contract", value: "", notes: ["review.note.contractCreation"] } : { label: "review.field.contract", value: e.to };
}
function Hk(e) {
  return (e.decoded?.arguments ?? []).map((t, n) => ({
    label: "review.field.argument",
    index: n + 1,
    name: `${t.name} (${t.type})`,
    value: t.value
  }));
}
function l3(e) {
  if (e.decoded) {
    const n = { label: "review.field.call", value: e.decoded.signature }, r = Hk(e).map((i) => i.name?.endsWith(" (address)") ? { ...i, elide: !0 } : i);
    return r.length <= t3 ? [n, ...r] : [{ ...n, notes: [{ key: "review.note.argumentsInDetails", count: r.length }] }];
  }
  if (e.calldata === "0x") return [];
  const t = [{ key: "review.note.dataBytes", count: e.calldataBytes }, "review.note.notDecoded"];
  return e.to === null || e.selector === null ? [{ label: "review.field.initCode", value: "", notes: t }] : [{ label: "review.field.selector", value: e.selector, notes: t }];
}
const Fw = ((1n << 256n) - 1n).toString();
function u3(e) {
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
    const i = r.value === Fw;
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
    const i = r.value === Fw;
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
function f3(e) {
  const t = { label: "review.field.chainId", value: Ck(e.chainId), notes: Pk(e.chainId) };
  if (e.to !== null && e.calldata === "0x")
    return { kind: "review.kind.evmTransaction", summary: [Ik.has(e.chainId) ? { label: "review.field.nativeTransfer", value: e.value, native: "eth", unit: "symbol", to: e.to } : { label: "review.field.nativeTransfer", value: e.value, notes: ["review.note.wei"], to: e.to }, t] };
  const n = u3(e);
  return n ? {
    kind: n.kind,
    ...n.warnings ? { warnings: n.warnings } : {},
    // The native value the transaction carries, as encoded, never assumed to be zero.
    summary: [...n.lead, { label: "review.field.tokenContract", value: e.to, elide: !0 }, uf(e), t]
  } : { kind: "review.kind.evmTransaction", summary: [{ ...Uk(e), elide: !0 }, uf(e), ...l3(e), t] };
}
function p3(e, t) {
  const n = ii(t.publicKey).eth;
  if (!n) throw new Error("EVM review requires a secp256k1 signing key");
  const r = (s, c) => c === void 0 ? [] : [{ label: s, value: c, notes: ["review.note.wei"] }], { kind: i, summary: o, warnings: a } = f3(e);
  return {
    kind: i,
    signer: { label: "review.field.signingAddress", value: n, elide: !0 },
    summary: o,
    undecoded: e.blindSigning,
    ...a ? { warnings: a } : {},
    details: [
      {
        title: "review.group.transaction",
        fields: [
          { label: "review.field.publicKey", value: t.publicKey.toLowerCase() },
          { label: "review.field.scheme", value: t.scheme },
          { label: "review.field.type", value: e.type },
          { label: "review.field.chainId", value: e.chainId },
          Uk(e),
          uf(e),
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
          ...Hk(e)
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
function Lk(e, t) {
  return [...e.filter((n) => !t(n)), ...e.filter(t)];
}
function h3(e, t) {
  const n = (a) => a.toString(), r = { label: "review.field.network", value: e.network, notes: ["review.note.requesterNetwork"] }, i = Lk(e.outputs, (a) => a.sameKey).map((a) => a.sameKey ? { label: "review.field.returnToKey", value: n(a.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(a.amountSats), native: "btc", unit: "symbol", to: a.address }), o = e.outputs.filter((a) => !a.sameKey).map((a) => ({ label: "review.field.recipientAddress", value: a.address }));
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
          ...e.outputs.flatMap((a, s) => [
            { label: "review.field.outputIndexed", index: s + 1, value: a.address, notes: [a.sameKey ? "review.note.sameKeyReturn" : "review.note.recipient"] },
            { label: "review.field.outputAmountIndexed", index: s + 1, value: n(a.amountSats), native: "btc" }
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
const jw = {
  p2pkh: "review.note.scriptP2pkh",
  p2sh: "review.note.scriptP2sh",
  p2wpkh: "review.note.scriptP2wpkh",
  p2wsh: "review.note.scriptP2wsh",
  p2tr: "review.note.scriptP2tr"
};
function y3(e, t) {
  const n = (f) => f.toString(), r = t.boundary.kind === "account", i = e.addressType === "p2pkh", o = `${e.rate.lower} – ${e.rate.upper} sat/vB`, a = r ? "review.field.returnToAccount" : "review.field.returnToKey", s = r ? "review.field.netLeavingAccount" : "review.field.netLeaving", c = r ? "review.note.sameAccountReturn" : "review.note.sameKeyReturn", d = Lk(e.outputs, (f) => f.returned).map((f) => f.returned ? { label: a, value: n(f.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(f.amountSats), native: "btc", unit: "symbol", to: f.address }), l = e.outputs.filter((f) => !f.returned).map((f) => ({ label: "review.field.recipientAddress", value: f.address })), u = i ? ["review.note.legacyAmountFromParent", "review.note.legacyNoAmountField"] : ["review.note.nativeAmountSupplied", "review.note.nativeFormOnly"];
  return {
    kind: i ? "review.kind.bitcoinLegacyTransfer" : "review.kind.bitcoinNativeTransfer",
    signer: { label: "review.field.signingAddress", value: e.spendingAddress, elide: !0 },
    summary: [
      ...d,
      { label: "review.field.fee", value: n(e.feeSats), native: "btc", unit: "base", secondary: o },
      { label: s, value: n(e.netLeavingSats), native: "btc", unit: "symbol" },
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
          { label: "review.field.addressType", value: e.addressType, notes: [jw[e.addressType]] },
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
              notes: [jw[f.kind], f.returned ? c : "review.note.recipient"]
            },
            { label: "review.field.outputAmountIndexed", index: f.index + 1, value: n(f.amountSats), native: "btc" }
          ]),
          { label: "review.field.fee", value: n(e.feeSats), native: "btc" },
          { label: "review.field.feeRateRange", value: o },
          { label: "review.field.vsizeRange", value: `${e.vsize.min} – ${e.vsize.max}`, notes: ["review.note.vbytes", "review.note.sizeRange"] },
          { label: "review.field.returnAmount", value: n(e.returnedSats), native: "btc" },
          { label: s, value: n(e.netLeavingSats), native: "btc" },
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
const w3 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function $a(e) {
  let t = 0;
  for (; t < e.length && e[t] === 0; ) t += 1;
  let n = 0n;
  for (const i of e) n = n << 8n | BigInt(i);
  let r = "";
  for (; n > 0n; )
    r = w3[Number(n % 58n)] + r, n /= 58n;
  return "1".repeat(t) + r;
}
class zk extends Error {
  code;
  constructor(t, n) {
    super(n), this.name = "SolanaMessageError", this.code = t;
  }
}
const Ec = 1232, Vw = 64, Ca = 32, g3 = 32, Ww = 128, qw = 256;
function rt(e, t) {
  throw new zk(e, t);
}
function Gw(e) {
  let t = "";
  for (const n of e) t += n.toString(16).padStart(2, "0");
  return t;
}
function m3(e) {
  return e < 128 ? 1 : e < 16384 ? 2 : 3;
}
function b3(e, t, n = "compact-u16") {
  let r = 0;
  for (let i = 0; ; i += 1) {
    t + i >= e.length && rt("truncated", `message ends inside ${n}`);
    const o = e[t + i];
    o === 0 && i !== 0 && rt("invalid_compact_u16", `${n} is not minimally encoded`);
    const a = (o & 128) === 0;
    if (i === 2 && !a && rt("invalid_compact_u16", `${n} is longer than three bytes`), r |= (o & 127) << 7 * i, r > 65535 && rt("invalid_compact_u16", `${n} exceeds 65535`), a) return { value: r, length: i + 1 };
  }
}
class v3 {
  bytes;
  offset = 0;
  constructor(t) {
    this.bytes = t;
  }
  get remaining() {
    return this.bytes.length - this.offset;
  }
  u8(t) {
    return this.remaining < 1 && rt("truncated", `message ends before ${t}`), this.bytes[this.offset++];
  }
  take(t, n) {
    this.remaining < t && rt("truncated", `message ends inside ${n}`);
    const r = this.bytes.subarray(this.offset, this.offset + t);
    return this.offset += t, r;
  }
  compactU16(t) {
    const { value: n, length: r } = b3(this.bytes, this.offset, t);
    return this.offset += r, n;
  }
}
function Nk(e) {
  if (typeof e == "object" && e !== null) {
    for (const t of Object.values(e)) Nk(t);
    Object.freeze(e);
  }
  return e;
}
function k3(e, t) {
  e instanceof Uint8Array || rt("invalid_input", "message must be a byte array"), (!(t instanceof Uint8Array) || t.length !== Ca) && rt("invalid_input", "expected public key must be 32 bytes"), e.length > Ec - 1 - Vw && rt("packet_too_large", `message of ${e.length} bytes cannot fit a ${Ec}-byte transaction`);
  const n = new Uint8Array(e), r = $a(new Uint8Array(t)), i = new v3(n), o = i.u8("message prefix");
  let a = "legacy", s = o;
  if ((o & Ww) !== 0) {
    const R = o & ~Ww;
    R !== 0 && rt("unsupported_version", `Solana message version ${R} is not supported`), a = "v0", s = i.u8("required signature count");
  }
  const c = i.u8("read-only signed account count"), d = i.u8("read-only unsigned account count"), l = i.compactU16("account key count"), u = i.take(l * Ca, "account keys"), f = Array.from({ length: l }, (R, M) => $a(u.subarray(M * Ca, (M + 1) * Ca))), p = $a(i.take(g3, "recent blockhash")), h = [];
  for (let R = i.compactU16("instruction count"); R > 0; R -= 1) {
    const M = i.u8("instruction program id index"), V = i.take(i.compactU16("instruction account count"), "instruction account indexes"), I = i.take(i.compactU16("instruction data length"), "instruction data");
    h.push({ programIdIndex: M, accountIndexes: V, data: I });
  }
  const g = [];
  if (a === "v0")
    for (let R = i.compactU16("address table lookup count"); R > 0; R -= 1) {
      const M = i.take(Ca, "address table key"), V = i.take(i.compactU16("writable lookup index count"), "writable lookup indexes"), I = i.take(i.compactU16("read-only lookup index count"), "read-only lookup indexes");
      g.push({ accountKey: M, writableIndexes: V, readonlyIndexes: I });
    }
  i.remaining !== 0 && rt("trailing_bytes", `${i.remaining} bytes follow the message`), s + d > l && rt("invalid_header", "header counts more signed and read-only unsigned accounts than the message carries"), c >= s && rt("invalid_header", "header leaves no writable signer to pay the fee");
  let w = 0, m = 0;
  for (const R of g)
    R.writableIndexes.length + R.readonlyIndexes.length === 0 && rt("invalid_address_table_lookup", "an address table lookup loads no account"), w += R.writableIndexes.length, m += R.readonlyIndexes.length;
  const v = l + w + m;
  v > qw && rt("invalid_address_table_lookup", `message addresses ${v} accounts; the limit is ${qw}`);
  for (const R of h) {
    (R.programIdIndex === 0 || R.programIdIndex >= l) && rt("invalid_program_id_index", `instruction program id index ${R.programIdIndex} is not a static non-payer key`);
    for (const M of R.accountIndexes)
      M >= v && rt("invalid_account_index", `instruction account index ${M} is outside the message's ${v} accounts`);
  }
  const x = m3(s) + s * Vw + n.length;
  x > Ec && rt("packet_too_large", `signed transaction would be ${x} bytes; the limit is ${Ec}`);
  const b = f.indexOf(r);
  (b === -1 || b >= s) && rt("signer_not_required", "the expected key is not a required signer of this message");
  const k = f.map((R, M) => ({
    index: M,
    address: R,
    signer: M < s,
    writable: M < s ? M < s - c : M < l - d
  })), B = g.map((R) => ({
    accountKey: $a(R.accountKey),
    writableIndexes: Array.from(R.writableIndexes),
    readonlyIndexes: Array.from(R.readonlyIndexes)
  })), U = (R) => {
    if (R < l) return { source: "static", ...k[R] };
    const M = R - l < w;
    let V = R - l - (M ? 0 : w);
    for (const [I, E] of B.entries()) {
      const _ = M ? E.writableIndexes : E.readonlyIndexes;
      if (V < _.length)
        return { source: "lookup", index: R, lookupIndex: I, accountKey: E.accountKey, tableIndex: _[V], writable: M };
      V -= _.length;
    }
    throw new Error("account index was validated against the lookup tables");
  }, L = h.map((R, M) => {
    const V = f[R.programIdIndex], I = Array.from(R.accountIndexes, U);
    return {
      index: M,
      programIdIndex: R.programIdIndex,
      programId: V,
      accounts: I,
      dataHex: Gw(R.data),
      ...j6(V, I, R.data)
    };
  });
  return Nk({
    version: a,
    messageHex: Gw(n),
    messageLength: n.length,
    transactionLength: x,
    header: { numRequiredSignatures: s, numReadonlySignedAccounts: c, numReadonlyUnsignedAccounts: d },
    feePayer: f[0],
    expectedSigner: { index: b, address: r, isFeePayer: b === 0 },
    staticAccountKeys: k,
    recentBlockhash: p,
    instructions: L,
    addressTableLookups: B,
    hasUndecodedContent: B.length > 0 || L.some((R) => R.decoded === null)
  });
}
function Gr(e, t) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new y("invalid_payload", `${t} must be an object`);
  return e;
}
function Ic(e, t) {
  if (typeof e != "string" || e.length === 0) throw new y("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function $i(e, t, n) {
  if (Object.keys(e).some((r) => !t.includes(r)))
    throw new y("invalid_payload", `${n} carries unsupported fields; script trees are not supported`);
}
function ih(e) {
  if (e && typeof e == "object") {
    for (const t of Object.values(e)) ih(t);
    Object.freeze(e);
  }
  return e;
}
function oh(e, t) {
  if (jc(e), t && typeof t == "object") {
    const n = t.release;
    jc(n), n && typeof n == "object" && jc(n.signingContext);
  }
}
function Mk(e) {
  const t = Gr(e, "sign request");
  _6(t), oh(t.signingContext, t.context), on(t);
  const n = Gr(structuredClone(t), "sign request");
  $i(n, ["material", "scheme", "signingContext", "context"], "sign request");
  const r = Gr(n.material, "material");
  $i(r, ["name", "envelope"], "material");
  const i = Gr(r.envelope, "envelope");
  $i(i, ["ciphertext", "nonce", "wrap_meta"], "envelope");
  const o = Tp(n.context);
  $i(Gr(o, "context"), ["v", "purpose", "requestId", "grantId", "display", "release", "agent", "expiresAt", "signature"], "sign context");
  let a;
  try {
    a = ap(n.scheme);
  } catch {
    throw new y("invalid_payload", "unsupported signing scheme");
  }
  const s = Gr(n.signingContext, "signingContext");
  return s.kind === "solana-transaction-v1" && xl(s), ih({
    material: {
      name: Ic(r.name, "material.name"),
      envelope: {
        ciphertext: Ic(i.ciphertext, "envelope.ciphertext"),
        nonce: Ic(i.nonce, "envelope.nonce"),
        wrap_meta: Ic(i.wrap_meta, "envelope.wrap_meta")
      }
    },
    scheme: a,
    signingContext: s,
    context: o
  });
}
function gt() {
  throw new y("invalid_sign_binding", "signing approval is missing or does not match its signed binding; update Avibe and recreate the request");
}
function ff(e, t, n) {
  oh(e.signingContext, e.context), Op({ context: e.context, expectedPurpose: "sign", secret: { name: e.material.name, kind: "keypair" } });
  const r = e.context.release;
  (!r || Array.isArray(r)) && gt();
  const i = t.kind === "message";
  !i && (t.kind !== "digest" || !/^[0-9a-f]{64}$/.test(t.digest)) && gt();
  const o = Ct(e.material.envelope).recordMetadata, a = o?.kind === "hd-seed" ? Up(e, o) : void 0;
  a && a.publicKey !== n && gt();
  const s = hi(e.signingContext);
  if ($i(r, ["name", "scheme", i ? "messageHex" : "digest", "publicKey", "signingContext", ...a || s ? ["signingKey"] : [], ...a ? ["derivation"] : [], ...s ? ["sandboxCohort"] : []], "sign context.release"), s && hi(e.signingContext)) {
    const c = a ? Vc.hdInputTypes : Vc.ordinaryInputTypes;
    ["p2pkh", "p2wpkh", "p2tr"].every((f) => c.includes(f) && Vc.ecdsaReturnTypes.includes(f)) || gt();
    const d = Gr(r.signingKey, "sign context.release.signingKey");
    $i(d, ["secret_id", "public_key", "envelope_sha256"], "sign context.release.signingKey");
    const l = Gr(r.sandboxCohort, "sign context.release.sandboxCohort");
    $i(l, ["buildHash", "manifestHash"], "sign context.release.sandboxCohort"), (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || !/^(02|03)[0-9a-f]{64}$/.test(n) || d.public_key !== n || r.publicKey !== n || d.envelope_sha256 !== ip(e.material.envelope) || Object.keys(l).length !== 2 || l.buildHash !== he.buildHash || typeof l.manifestHash != "string" || !/^sha256-[A-Za-z0-9+/]{43}=$/.test(l.manifestHash)) && gt();
    const u = l.manifestHash.slice(7);
    Q(W(u)) !== u && gt(), a && (a.selection.chain !== "bitcoin" || a.selection.address_type !== e.signingContext.addressType) && gt();
  }
  if (i) {
    const c = xl(e.signingContext);
    (t.messageHex !== c.messageHex || r.messageHex !== t.messageHex || e.scheme !== "ed25519" || !/^[0-9a-f]{64}$/.test(n) || r.publicKey !== n) && gt();
  } else (e.scheme === "ed25519" || e.signingContext.kind === "solana-transaction-v1" || r.digest !== t.digest) && gt();
  (r.name !== e.material.name || r.scheme !== e.scheme || typeof r.publicKey != "string" || r.publicKey.toLowerCase() !== n.toLowerCase() || !r.signingContext || oe(r.signingContext) !== oe(e.signingContext)) && gt();
}
function x3(e) {
  return oh(e.signingContext, e.context), ce(new TextEncoder().encode(yl(e.context)));
}
function Zw(e, t) {
  if (ap(e), e === "ed25519") throw new Error("Ed25519 exact-message signing is reviewed structurally and has no prose description");
  if (!/^(02|03)[0-9a-fA-F]{64}$/.test(t)) throw new Error("signing public key must be compressed secp256k1");
  return e === op ? `BIP340 raw Schnorr (untweaked internal key)
internal key: ${t.slice(2).toLowerCase()}` : e === ss ? te("bitcoin.signingIdentity", { key: t.slice(2).toLowerCase() }) : `${e === al ? "ECDSA secp256k1 recoverable" : "ECDSA secp256k1 DER"}
public key: ${t.toLowerCase()}`;
}
function S3(e, t) {
  const n = xl(e.signingContext);
  ff(e, { kind: "message", messageHex: n.messageHex }, t);
  let r;
  try {
    r = k3(Ff(n.messageHex), Gt(t));
  } catch (i) {
    throw i instanceof zk ? new y("invalid_payload", `Solana message cannot be signed (${i.code}): ${i.message}`) : i;
  }
  return r.messageHex !== n.messageHex && gt(), { payload: { kind: "message", messageHex: r.messageHex }, review: d3(r) };
}
function _3(e, t, n) {
  const r = e.signingContext;
  if (r.kind === "solana-transaction-v1" && gt(), hi(r)) {
    if (e.scheme !== wd) throw new y("invalid_payload", "Legacy/Native Bitcoin contexts require the DER ECDSA scheme");
    const a = kk(r, r.digest, t, n?.bitcoinReturnKeys);
    return ff(e, { kind: "digest", digest: a.digest }, t), {
      payload: { kind: "digest", digest: a.digest },
      display: Zw(e.scheme, t),
      review: y3(a.facts, {
        scheme: e.scheme,
        digest: a.digest,
        publicKey: t,
        boundary: n ? { kind: "account", index: n.selection.account, path: n.path } : { kind: "key" }
      })
    };
  }
  let i = m6(r);
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    if (e.scheme !== ss)
      throw new y("invalid_payload", "Bitcoin Taproot contexts require the BIP341 key-path signing scheme");
  } else {
    if (e.scheme === ss)
      throw new y("invalid_payload", "the BIP341 key-path signing scheme requires a Bitcoin Taproot context");
    if (r.kind !== "avault-agent-operation" && e.scheme !== al && e.scheme !== wd)
      throw new y("invalid_payload", "EVM signing contexts require an ECDSA scheme");
  }
  let o;
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    const a = hk(r, i.digest, t);
    i = { digest: a.digest, challenge: i.challenge, display: a.display }, o = a.facts;
  }
  return ff(e, { kind: "digest", digest: i.digest }, t), {
    payload: { kind: "digest", digest: i.digest },
    display: `${Zw(e.scheme, t)}
scheme: ${e.scheme}
${i.display}`,
    ...i.evm ? { review: p3(i.evm, { publicKey: t, scheme: e.scheme, digest: i.digest }) } : {},
    ...o ? { review: h3(o, { scheme: e.scheme, digest: i.digest }) } : {},
    ...A3(i.typedData, { publicKey: t, scheme: e.scheme, digest: i.digest })
  };
}
function A3(e, t) {
  if (e === void 0) return {};
  try {
    const n = e3(e, t);
    return Nv(JSON.parse(JSON.stringify(n))), { review: n };
  } catch {
    return {};
  }
}
function Dk(e) {
  const t = Ct(e.material.envelope), n = _n(e.material.name, t.recordMetadata), r = t.recordMetadata?.kind === "hd-seed" ? Up(e, t.recordMetadata) : void 0, i = r ? {
    name: e.material.name,
    kind: "keypair",
    publicKey: r.publicKey,
    ...r.selection.chain === "solana" ? { curve: "ed25519" } : {}
  } : n;
  b6(e.scheme, e.signingContext, i);
  const o = i.publicKey, a = e.signingContext.kind === "solana-transaction-v1" ? S3(e, o) : _3(e, o, r);
  if (r && !hi(e.signingContext)) {
    const s = `#${r.selection.account} · ${r.path}${r.selection.chain === "bitcoin" ? " · Taproot" : ""}`;
    if (a.review) {
      const c = [{ label: "review.field.walletAccount", value: s }];
      a.review = { ...a.review, summary: [...a.review.summary, ...c], details: [{ title: "review.group.hdAccount", fields: c }, ...a.review.details] };
    } else if (typeof a.display == "string") {
      const c = ii(r.publicKey).eth;
      (!c || r.selection.chain !== "evm") && gt(), a.display = `${te("review.field.walletAccount")}: ${s}
${te("review.field.signingAddress")}: ${c}

${a.display}`;
    }
  }
  return { unpacked: t, recordContext: n, content: a, ...r ? { hd: r } : {} };
}
function E3(e) {
  const t = Mk(e), { unpacked: n, recordContext: r, content: i } = Dk(t), o = x3(t);
  return ih({ request: t, verified: i, unpacked: n, recordContext: r, challenge: [...o], ...n.recordMetadata?.kind === "hd-seed" ? { hd: Up(t, n.recordMetadata) } : {} });
}
async function Fk(e, t, n, r = !0) {
  const i = Mk(e.request), o = Dk(i);
  (!e.verified || oe(e.verified.payload) !== oe(o.content.payload)) && gt();
  const a = await Yn(n, t);
  return Pd({ context: i.context, rootMetadata: a, expectedPurpose: "sign" }), ea([i.context]), r && (o.hd ? await wl({ sealed: o.unpacked.sealed, vmk: t, context: o.recordContext, identity: o.hd }, () => {
  }) : hi(i.signingContext) && await jk(o, t, () => {
  })), { request: i, ...o };
}
async function Yw(e, t, n) {
  return (await Fk(e, t, n)).content;
}
async function jk(e, t, n) {
  const { recordContext: r } = e;
  (r.kind !== "keypair" || !r.publicKey || r.curve === "ed25519") && gt();
  const i = await Yt(e.unpacked.sealed, t, r);
  try {
    return X(_e.getPublicKey(i, !0)) !== r.publicKey && gt(), n(i);
  } finally {
    i.fill(0);
  }
}
async function Xw(e, t, n, r) {
  const i = await Fk(e, t, n, !hi(e.request.signingContext)), { request: o, content: a, unpacked: s, recordContext: c, hd: d } = i;
  if (hi(o.signingContext)) {
    if (!r || a.payload.kind !== "digest") throw new y("invalid_sign_binding", "new Bitcoin signing requires the current scoped authorization lease");
    const l = d?.publicKey ?? c.publicKey, u = a.payload.digest, f = (p) => {
      r(), ea([o.context]);
      const h = fs(p, u, o.scheme);
      return B6(o.signingContext, u, l, h.signature, d?.bitcoinReturnKeys), r(), h;
    };
    return d ? wl({ sealed: s.sealed, vmk: t, context: c, identity: d }, f) : jk(i, t, f);
  }
  return d ? tP({ request: o, sealed: s.sealed, vmk: t, context: c, identity: d, payload: a.payload }) : a.payload.kind === "message" ? NE(s.sealed, t, c, a.payload.messageHex) : zE(s.sealed, t, c, a.payload.digest, o.scheme);
}
function pf(e, t = e.label) {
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
function I3(e) {
  const { challenge: t, ...n } = e;
  return {
    ...n,
    ...t ? { challenge: Q(t) } : {}
  };
}
function hf(e, t) {
  if (typeof e != "object" || e === null) throw new y("invalid_payload", `${t} must be an object`);
  return e;
}
function Ui(e, t) {
  if (typeof e == "string" && e.length > 0) return e;
  if (typeof e != "object" || e === null) throw new y("invalid_payload", `${t} must be a text spec`);
  const n = e;
  if (typeof n.text == "string") return Ce(n.text);
  if (typeof n.key == "string") {
    const r = n.params;
    if (r !== void 0 && (typeof r != "object" || r === null || Array.isArray(r)))
      throw new y("invalid_payload", `${t}.params must be an object`);
    return {
      key: n.key,
      ...r !== void 0 ? { params: r } : {}
    };
  }
  throw new y("invalid_payload", `${t} must be a text spec`);
}
function P3(e) {
  const t = hf(e, "details");
  if (!Array.isArray(t.rows)) throw new y("invalid_payload", "details must contain rows");
  const n = [];
  for (const [r, i] of t.rows.entries()) {
    const o = hf(i, `details.rows[${r}]`), a = o.variant;
    if (a !== void 0 && a !== "text" && a !== "command" && a !== "mono" && a !== "chips")
      throw new y("invalid_payload", `details.rows[${r}].variant is invalid`);
    const s = Ui(o.label, `details.rows[${r}].label`);
    if (a === "chips") {
      if (!Array.isArray(o.values)) throw new y("invalid_payload", `details.rows[${r}].values must be an array`);
      const c = o.tone;
      if (c !== void 0 && c !== "default" && c !== "warning")
        throw new y("invalid_payload", `details.rows[${r}].tone is invalid`);
      const d = c === "default" || c === "warning" ? c : void 0;
      n.push({
        label: s,
        values: o.values.map((l, u) => Ui(l, `details.rows[${r}].values[${u}]`)),
        variant: "chips",
        ...d !== void 0 ? { tone: d } : {}
      });
      continue;
    }
    n.push({
      label: s,
      value: Ui(o.value, `details.rows[${r}].value`),
      ...a !== void 0 ? { variant: a } : {}
    });
  }
  return { rows: n };
}
function C3(e) {
  try {
    return Nv(e);
  } catch (t) {
    throw new y("invalid_payload", t instanceof Error ? t.message : "signing review is malformed");
  }
}
function T3(e) {
  const t = hf(e, "authorization prompt");
  if (t.challenge !== void 0 && (typeof t.challenge != "string" || t.challenge.length === 0))
    throw new y("invalid_payload", "prompt.challenge must be a non-empty string");
  if (t.reviewSession !== void 0 && typeof t.reviewSession != "string")
    throw new y("invalid_payload", "prompt.reviewSession must be a string");
  const n = t.challenge === void 0 ? void 0 : W(t.challenge);
  return {
    title: Ui(t.title, "prompt.title"),
    subtitle: Ui(t.subtitle, "prompt.subtitle"),
    ...t.body !== void 0 ? { body: Ui(t.body, "prompt.body") } : {},
    ...t.details !== void 0 ? { details: P3(t.details) } : {},
    ...t.review !== void 0 ? { review: C3(t.review) } : {},
    ...t.reviewSession !== void 0 ? { reviewSession: t.reviewSession } : {},
    ...n ? { challenge: n } : {},
    label: Ui(t.label, "prompt.label")
  };
}
const Jw = 320, Qw = 220, O3 = 6e4, R3 = 1e3;
function B3(e, t = {}) {
  if (e.uiShowPending) return { ok: !1, code: "sandbox_not_visible", detail: "ui show is still pending" };
  if (!e.documentVisible) return { ok: !1, code: "sandbox_not_visible", detail: "document is not visible" };
  if ((t.requireFocus ?? !0) && !e.documentFocused)
    return { ok: !1, code: "sandbox_not_visible", detail: "document is not focused" };
  if (e.frameWidth < Jw || e.frameHeight < Qw)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is too small" };
  if (!e.visibleByIntersectionObserver || e.intersectionRatio < 0.99)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is not fully visible" };
  const n = [];
  if (e.embedded) {
    const r = e.parent;
    r ? (r.ageMs > O3 && n.push("parent frame visibility is stale"), (r.frameWidth < Jw || r.frameHeight < Qw) && n.push("parent frame is too small"), (!r.visibleByIntersectionObserver || r.intersectionRatio < 0.99) && n.push("parent frame is not fully visible"), (r.opacity < 0.99 || !r.pointerEvents) && n.push("parent frame is visually occluded")) : n.push("parent frame visibility is not attested");
  }
  return n.length > 0 ? { ok: !0, warnings: n } : { ok: !0 };
}
function eg(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function xi(e) {
  if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
  if (typeof e != "string" || e.trim() === "") return;
  const t = Number(e);
  return Number.isFinite(t) ? t : void 0;
}
function bo(e) {
  const t = xi(e);
  if (t !== void 0) return t;
  if (typeof e != "string" || e.trim() === "") return;
  const n = Date.parse(e);
  return Number.isFinite(n) ? n : void 0;
}
function fu(e) {
  return typeof e == "boolean" ? e : void 0;
}
function K3(e) {
  if (typeof e == "boolean") return e;
  if (typeof e == "string")
    return e.toLowerCase() !== "none";
}
function $3(e) {
  if (!e) return;
  const t = eg(e.value);
  if (!t) return;
  const n = eg(t.frame) ?? t, r = xi(n.frameWidth) ?? xi(n.width), i = xi(n.frameHeight) ?? xi(n.height), o = xi(n.intersectionRatio), a = fu(n.visibleByIntersectionObserver) ?? fu(n.isVisible) ?? fu(n.visible), s = xi(n.opacity), c = K3(n.pointerEvents), d = bo(t.sampledAt) ?? bo(t.measuredAt) ?? bo(t.timestamp) ?? bo(n.sampledAt) ?? bo(n.measuredAt) ?? bo(n.timestamp);
  if (r === void 0 || i === void 0 || o === void 0 || a === void 0 || s === void 0 || c === void 0 || d === void 0)
    return;
  const l = Date.now();
  if (!(d > l + R3))
    return {
      frameWidth: r,
      frameHeight: i,
      intersectionRatio: o,
      visibleByIntersectionObserver: a,
      opacity: s,
      pointerEvents: c,
      ageMs: Math.max(0, l - d)
    };
}
function bt(e) {
  const t = e.visibilityTarget ?? document.body ?? document.documentElement;
  let n = { ratio: 0, visible: !1 }, r = !1, i = !1, o, a;
  const s = () => ({
    documentVisible: document.visibilityState === "visible",
    documentFocused: typeof document.hasFocus == "function" ? document.hasFocus() : !1,
    frameWidth: window.innerWidth,
    frameHeight: window.innerHeight,
    intersectionRatio: n.ratio,
    visibleByIntersectionObserver: n.visible,
    uiShowPending: e.uiShowPending(),
    embedded: window.parent !== window,
    parent: $3(e.parentSurface?.())
  }), c = (h) => {
    const g = s(), w = B3(g, { requireFocus: h });
    if (!w.ok) throw new y(w.code, w.detail, !0);
    if (e.requireParentSurface && g.embedded && (w.warnings?.length ?? 0) > 0)
      throw new y("sandbox_not_visible", w.warnings[0], !0);
    for (const m of w.warnings ?? []) console.warn(`[vault-sandbox] Confirm surface advisory: ${m}`);
  }, d = () => c(!0), l = new Promise((h, g) => {
    o = h, a = g;
  }), u = () => {
    if (!(i || r)) {
      i = !0;
      try {
        c(!1), o();
      } catch (h) {
        a(h);
      }
    }
  }, f = typeof IntersectionObserver > "u" ? null : new IntersectionObserver(
    (h) => {
      const g = h[0], w = g?.isVisible;
      n = g ? {
        ratio: g.intersectionRatio,
        visible: w === void 0 ? g.intersectionRatio >= 0.99 : w === !0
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
function Vk(e) {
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
async function U3(e) {
  let t = new TextEncoder().encode(e.value);
  try {
    const n = { name: e.name, kind: "static" }, r = await zi(t, e.vmk, n);
    return { envelope: Ni(r, e.wrapMeta, n) };
  } finally {
    t?.fill(0), t = void 0;
  }
}
async function H3(e) {
  const t = Ar(e.curve), n = LE(t);
  let r = n.privateKey;
  try {
    const i = {
      name: e.name,
      kind: "keypair",
      publicKey: n.publicKey,
      ...t === "ed25519" ? { curve: t } : {}
    }, o = await zi(r, e.vmk, i);
    return {
      envelope: Ni(o, e.wrapMeta, i),
      publicKey: n.publicKey,
      addresses: t === "ed25519" ? { solana: bd(n.publicKey) } : ii(n.publicKey)
    };
  } finally {
    r?.fill(0), r = void 0;
  }
}
function ah(e) {
  return (e?.kind ?? "static") === "static";
}
function L3(e, t) {
  if (typeof e != "object" || e === null) throw new y("invalid_payload", "approveRelease item must be an object");
  const n = e;
  return {
    material: t(n.material),
    context: Tp(n.context)
  };
}
function Wk(e) {
  const t = e[0]?.context.display;
  if (!t) throw new y("invalid_payload", "approveRelease requires at least one item");
  if (e[0].context.purpose !== "agent-deliver") throw new y("invalid_context", "approveRelease only accepts agent-deliver contexts");
  const n = tw(e[0].context), r = tg(e[0].context);
  for (const a of e) {
    if (a.context.purpose !== "agent-deliver") throw new y("invalid_context", "approveRelease only accepts agent-deliver contexts");
    if (tw(a.context) !== n)
      throw new y("invalid_context", "approveRelease batch contexts must share one signed display block");
    if (tg(a.context) !== r)
      throw new y("invalid_context", "approveRelease batch contexts must share one signed recipient");
  }
  const i = new Set(t.secrets.map((a) => `${a.name}:${a.kind}`));
  for (const a of e) {
    const { recordMetadata: s } = Ct(a.material.envelope), c = s?.kind ?? "static";
    if (!i.has(`${a.material.name}:${c}`))
      throw new y("invalid_context", "signed display block does not cover every release item");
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
function tg(e) {
  if (!e.grantId) throw new y("invalid_context", "agent delivery context is missing grantId");
  if (!e.agent) throw new y("invalid_context", "agent delivery context is missing agent key");
  return oe({ agent: e.agent, grantId: e.grantId });
}
async function z3(e) {
  if (e.items.length === 0) throw new y("invalid_payload", "approveRelease requires at least one item");
  const t = Wk(e.items), n = await Yn(e.wrapMeta, e.vmk), r = e.items.map((s) => s.context);
  for (const s of e.items)
    Pd({
      context: s.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: e.now
    });
  ea(r, e.now);
  const i = await eP(r);
  await e.confirm({
    ...t,
    challenge: i
  });
  const o = e.now ?? Date.now();
  for (const s of e.items)
    Pd({
      context: s.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: o
    });
  e.onApprovalAccepted?.(o), ea(r, o);
  const a = [];
  for (const s of e.items) {
    const { sealed: c, recordMetadata: d } = Ct(s.material.envelope);
    if (!ah(d)) throw new y("invalid_payload", "approveRelease requires static protected records");
    a.push(
      await HE(
        c,
        e.vmk,
        QI(s.context),
        _n(s.material.name, d),
        await JI(s.context, s.material.name)
      )
    );
  }
  return e.consumeReplayIds !== !1 && await ys(r, o), { blindBoxes: a };
}
const ng = "vault-signing-policy-downgrade", N3 = `avibe:vault:signing-policy-downgrade:v1
`, Eo = 65536, M3 = /^[A-Za-z0-9_-]{1,80}$/, rg = ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"];
function pe(e) {
  throw new y("policy_context_invalid", e);
}
function Si(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && pe(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && pe(`${n} has missing or unknown fields`), r;
}
function yf(e, t) {
  return (typeof e != "string" || e.length === 0) && pe(`${t} must be a nonempty string`), e;
}
function pu(e, t) {
  return (typeof e != "string" || !M3.test(e)) && pe(`${t} is not a valid ID`), e;
}
function Qr(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && pe("noncanonical policy base64");
  const r = W(e);
  return (r.length < t || r.length > n || Q(r) !== e) && pe("policy base64 length or padding is invalid"), r;
}
const D3 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function F3(e) {
  let t = 0n;
  for (const i of e) {
    const o = D3.indexOf(i);
    o < 0 && pe("invalid Base58 address"), t = t * 58n + BigInt(o);
  }
  const n = [];
  for (; t > 0n; )
    n.push(Number(t & 255n)), t >>= 8n;
  const r = /^1*/.exec(e)[0].length;
  return Uint8Array.from([...new Array(r).fill(0), ...n.reverse()]);
}
const ig = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
function og(e, t, n) {
  (!e.startsWith(`bc1${ig[t]}`) || e.length !== (n === 20 ? 42 : 62)) && pe("invalid mainnet witness address");
  const r = [...e.slice(4, -6)].map((c) => {
    const d = ig.indexOf(c);
    return d < 0 && pe("invalid Bech32 address character"), d;
  });
  let i = 0, o = 0;
  const a = [];
  for (const c of r)
    i = (i << 5 | c) & 65535, o += 5, o >= 8 && (o -= 8, a.push(i >>> o & 255));
  (o >= 5 || (i & (1 << o) - 1) !== 0 || a.length !== n) && pe("noncanonical witness address padding");
  const s = Uint8Array.from(a);
  return Mu("bc", t, s) !== e && pe("invalid witness address checksum"), s;
}
function j3(e, t) {
  if (e === null) return null;
  const n = yf(e, `addresses.${t}`);
  if (n.length > 128 && pe("policy address is too long"), t === "eth")
    (!/^0x[0-9a-fA-F]{40}$/.test(n) || `0x${dv(n.slice(2))}` !== n) && pe("noncanonical EIP-55 address");
  else if (t === "btc_segwit") og(n, 0, 20);
  else if (t === "btc_taproot") og(n, 1, 32);
  else {
    const r = F3(n);
    t === "solana" ? (r.length !== 32 || $a(r) !== n) && pe("noncanonical Solana address") : (r.length !== 25 || r[0] !== 0 || sv(r.slice(0, 21)) !== n) && pe("invalid mainnet P2PKH address");
  }
  return n;
}
function V3(e) {
  return N3 + oe(e);
}
function qk(e) {
  return ce(new TextEncoder().encode(V3(e)));
}
function si(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || pe("invalid policy expiry"), n <= 0) throw new y("policy_context_expired", "policy context has expired", !0);
  if (n > 15e4) throw new y("policy_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function Gk(e, t, n = Date.now(), r) {
  try {
    const i = JSON.stringify(e);
    (i === void 0 || i.length > Eo) && pe("policy context exceeds its size bound"), on(e);
    const o = Si(e, ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "change", "factors"], "context");
    (o.v !== 1 || o.purpose !== ng) && pe("unsupported policy context version or purpose"), (o.origin !== t.origin || o.rpId !== t.hostname) && pe("policy origin or RP does not match this sandbox");
    const a = yf(o.expiresAt, "expiresAt"), s = Date.parse(a);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(a) || !Number.isFinite(s) || new Date(s).toISOString() !== a) && pe("policy expiry must be an exact UTC millisecond date"), Qr(o.nonce, 32, 32);
    const c = Si(o.target, ["secretId", "name", "protection", "signerKind", "account", "accountName", "addresses", "identitySha256"], "target");
    c.protection !== "standard" && c.protection !== "protected" && pe("invalid protection tier"), c.signerKind !== "local" && c.signerKind !== "hd-seed" && pe("unsupported signer kind"), (typeof c.identitySha256 != "string" || !/^[0-9a-f]{64}$/.test(c.identitySha256)) && pe("invalid identity digest");
    const d = Si(c.addresses, rg, "addresses"), l = Object.fromEntries(rg.map((w) => [w, j3(d[w], w)]));
    if (c.signerKind === "hd-seed")
      (c.protection !== "standard" || typeof c.account != "number" || !Number.isSafeInteger(c.account) || c.account < 0 || c.account > 19) && pe("invalid shared HD account"), c.accountName !== null && (typeof c.accountName != "string" || [...c.accountName].length < 1 || [...c.accountName].length > 80) && pe("invalid HD account name"), (l.eth === null || l.btc_taproot === null || l.solana === null || l.btc_legacy !== null || l.btc_segwit !== null) && pe("invalid shared HD address set");
    else {
      (c.account !== null || c.accountName !== null) && pe("ordinary keys cannot carry an HD account");
      const w = l.eth !== null && l.btc_legacy !== null && l.btc_segwit !== null && l.btc_taproot !== null && l.solana === null, m = l.solana !== null && l.eth === null && l.btc_legacy === null && l.btc_segwit === null && l.btc_taproot === null;
      !w && !m && pe("invalid ordinary key address set"), w && c.protection === "protected" && !K6(r) && pe("this sandbox build does not support every protected Bitcoin address type");
    }
    const u = Si(o.change, ["field", "from", "to", "revision"], "change");
    (u.field !== "always_ask" || u.from !== !0 || u.to !== !1 || typeof u.revision != "string" || !/^(?:legacy|[0-9a-f]{32})$/.test(u.revision)) && pe("only true-to-false always_ask changes are supported"), (!Array.isArray(o.factors) || o.factors.length === 0) && pe("policy factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = o.factors.map((w) => {
      const m = Si(w, ["factorId", "credentialId"], "factor"), v = pu(m.factorId, "factorId");
      Qr(m.credentialId, 1, 1023);
      const x = m.credentialId;
      return (v <= p || f.has(x)) && pe("policy factors must have unique credentials and sorted unique IDs"), p = v, f.add(x), { factorId: v, credentialId: x };
    }), g = {
      v: 1,
      purpose: ng,
      challengeId: pu(o.challengeId, "challengeId"),
      nonce: o.nonce,
      expiresAt: a,
      rpId: o.rpId,
      origin: o.origin,
      target: {
        secretId: pu(c.secretId, "secretId"),
        name: yf(c.name, "name"),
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
    return new TextEncoder().encode(oe(g)).length > Eo && pe("policy context exceeds its UTF-8 size bound"), si(g, n), g;
  } catch (i) {
    if (i instanceof y) throw i;
    pe("policy context is not canonical JSON");
  }
}
function W3(e, t) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && pe("payload must be an object");
  const n = e, r = Object.keys(n), i = Object.hasOwn(n, "prfProbe"), o = i ? ["context", "prfProbe"] : ["context"];
  (r.length !== o.length || !o.every((c) => Object.hasOwn(n, c))) && pe("payload has missing or unknown fields");
  const a = Gk(n.context, t);
  if (!i) return { context: a };
  const s = xd(
    n.prfProbe,
    a.factors.map((c) => c.credentialId)
  );
  return { context: a, prfProbe: s };
}
function q3(e, t) {
  const n = si(e), r = Math.min(12e4, Math.floor(n));
  if (r <= 0) throw new y("policy_context_expired", "policy context has expired", !0);
  return {
    challenge: new Uint8Array(qk(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: r,
    allowCredentials: e.factors.map((o) => ({ type: "public-key", id: new Uint8Array(Qr(o.credentialId, 1, 1023)).buffer }))
  };
}
function ag(e) {
  return Q(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function wf(e, t) {
  try {
    const n = Si(e, ["id", "rawId", "type", "response"], "assertion"), r = Qr(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== ag(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && pe("assertion does not identify a frozen factor");
    const i = Si(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Qr(i.clientDataJSON, 1, Eo), a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (a.type !== "webauthn.get" || a.challenge !== ag(qk(t)) || a.origin !== t.origin || a.crossOrigin !== void 0 && a.crossOrigin !== !1) && pe("assertion client data does not bind this policy context");
    const s = Qr(i.authenticatorData, 37, Eo), c = ce(new TextEncoder().encode(t.rpId));
    return ((s[32] & 5) !== 5 || !s.slice(0, 32).every((d, l) => d === c[l])) && pe("assertion RP or UP/UV flags are invalid"), Qr(i.signature, 1, Eo), i.userHandle !== null && Qr(i.userHandle, 0, Eo), si(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof y && n.code !== "policy_context_invalid" ? n : new y("authorization_result_invalid", "invalid policy assertion");
  }
}
async function G3(e, t, n) {
  if (t.aborted) throw t.reason;
  const r = n ? Tv(n) : void 0;
  try {
    const i = q3(e);
    r && (i.extensions = sl(r));
    const o = await navigator.credentials.get({ publicKey: i, signal: t });
    if (t.aborted) throw t.reason;
    if (!o) throw new Error("passkey-cancelled");
    const a = ya(o);
    let s;
    return n && r && (s = Ov(o, a, n, r)), { assertion: wf(a, e), ...s ? { prfProbe: s } : {} };
  } finally {
    r?.fill(0);
  }
}
const sg = "vault-standard-reveal", Z3 = `avibe:vault:standard-reveal:v1
`, Io = 65536, Y3 = 128, X3 = /^[A-Za-z0-9_-]{1,80}$/, J3 = /^[0-9a-f]{64}$/, Q3 = /[\u0000-\u001f\u007f]/;
function je(e) {
  throw new y("standard_reveal_context_invalid", e);
}
function Ga(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && je(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && je(`${n} has missing or unknown fields`), r;
}
function hu(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || Q3.test(e)) && je(`${t} must be a valid nonempty label`), e;
}
function yu(e, t) {
  return (typeof e != "string" || !X3.test(e)) && je(`${t} is not a valid ID`), e;
}
function ei(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && je("noncanonical base64");
  const r = W(e);
  return (r.length < t || r.length > n || Q(r) !== e) && je("base64 length or padding is invalid"), r;
}
function eO(e) {
  return Z3 + oe(e);
}
function Zk(e) {
  return ce(new TextEncoder().encode(eO(e)));
}
function Fn(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || je("invalid reveal expiry"), n <= 0) throw new y("standard_reveal_context_expired", "reveal authorization has expired", !0);
  if (n > 15e4) throw new y("standard_reveal_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function Yk(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > Io) && je("reveal context exceeds its size bound"), on(e);
    const i = Ga(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== sg) && je("unsupported reveal context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && je("reveal origin or RP does not match this sandbox");
    const o = hu(i.expiresAt, "expiresAt", 32), a = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(a) || new Date(a).toISOString() !== o) && je("reveal expiry must be an exact UTC millisecond date"), ei(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !J3.test(i.recipientPublicKeySha256)) && je("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const s = Ga(i.target, ["secretId", "name", "fields"], "target"), c = yu(s.secretId, "target.secretId"), d = hu(s.name, "target.name", 256);
    (!Array.isArray(s.fields) || s.fields.length === 0 || s.fields.length > Y3) && je("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = s.fields.map((w, m) => {
      const v = hu(w, `target.fields[${m}]`, 128);
      return v <= l && je("target.fields must be strictly sorted and unique"), l = v, v;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && je("reveal factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = i.factors.map((w) => {
      const m = Ga(w, ["factorId", "credentialId"], "factor"), v = yu(m.factorId, "factorId");
      ei(m.credentialId, 1, 1023);
      const x = m.credentialId;
      return (v <= p || f.has(x)) && je("reveal factors must have unique credentials and sorted unique IDs"), p = v, f.add(x), { factorId: v, credentialId: x };
    }), g = {
      v: 1,
      purpose: sg,
      challengeId: yu(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: h
    };
    return new TextEncoder().encode(oe(g)).length > Io && je("reveal context exceeds its UTF-8 size bound"), Fn(g, n), g;
  } catch (r) {
    if (r instanceof y) throw r;
    je("reveal context is not canonical JSON");
  }
}
function tO(e, t) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && je("payload must be an object");
  const n = e, r = Object.keys(n), i = Object.hasOwn(n, "prfProbe"), o = i ? ["context", "prfProbe"] : ["context"];
  (r.length !== o.length || !o.every((c) => Object.hasOwn(n, c))) && je("payload has missing or unknown fields");
  const a = Yk(n.context, t);
  if (!i) return { context: a };
  const s = xd(
    n.prfProbe,
    a.factors.map((c) => c.credentialId)
  );
  return { context: a, prfProbe: s };
}
function nO(e, t) {
  const n = Fn(e), r = Math.min(12e4, Math.floor(n));
  if (r <= 0) throw new y("standard_reveal_context_expired", "reveal authorization has expired", !0);
  return {
    challenge: new Uint8Array(Zk(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: r,
    allowCredentials: e.factors.map((o) => ({
      type: "public-key",
      id: new Uint8Array(ei(o.credentialId, 1, 1023)).buffer
    }))
  };
}
function cg(e) {
  return Q(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function gf(e, t) {
  try {
    const n = Ga(e, ["id", "rawId", "type", "response"], "assertion"), r = ei(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== cg(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && je("assertion does not identify a frozen factor");
    const i = Ga(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = ei(i.clientDataJSON, 1, Io), a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (a.type !== "webauthn.get" || a.challenge !== cg(Zk(t)) || a.origin !== t.origin || a.crossOrigin !== void 0 && a.crossOrigin !== !1) && je("assertion client data does not bind this reveal context");
    const s = ei(i.authenticatorData, 37, Io), c = ce(new TextEncoder().encode(t.rpId));
    return ((s[32] & 5) !== 5 || !s.slice(0, 32).every((d, l) => d === c[l])) && je("assertion RP or UP/UV flags are invalid"), ei(i.signature, 1, Io), i.userHandle !== null && ei(i.userHandle, 0, Io), Fn(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof y && n.code !== "standard_reveal_context_invalid" ? n : new y("authorization_result_invalid", "invalid standard reveal assertion");
  }
}
async function rO(e, t, n) {
  if (t.aborted) throw t.reason;
  const r = n ? Tv(n) : void 0;
  try {
    const i = nO(e);
    r && (i.extensions = sl(r));
    const o = await navigator.credentials.get({ publicKey: i, signal: t });
    if (t.aborted) throw t.reason;
    if (!o) throw new Error("passkey-cancelled");
    const a = ya(o);
    let s;
    return n && r && (s = Ov(o, a, n, r)), { assertion: gf(a, e), ...s ? { prfProbe: s } : {} };
  } finally {
    r?.fill(0);
  }
}
const dg = "vault-standard-upgrade", iO = `avibe:vault:standard-upgrade:v1
`, Po = 65536, Xk = 128, oO = 300 * 1e3, aO = /^[A-Za-z0-9_-]{1,80}$/, sO = /^[0-9a-f]{64}$/, cO = /[\u0000-\u001f\u007f]/, dO = /^[A-Za-z_][A-Za-z0-9_]*$/, Jk = /^[a-z][a-z0-9_]{0,63}$/;
let Je = null;
const sa = /* @__PURE__ */ new Map();
let yi = 0;
function vo(e) {
  if (!e.controller.signal.aborted) return;
  const t = e.controller.signal.reason;
  throw t instanceof y ? t : new y("authorization_cancelled", "upgrade session cancelled", !0);
}
function vr(e, t = "upgrade session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new y("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    Je === e && (Je = null), sa.get(e.id) === e && sa.delete(e.id);
  }
}
function sh(e = "upgrade session cancelled") {
  for (const t of [...sa.values()])
    vr(t, e);
}
fl((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    let n = !1;
    Je && (Je.unlockingWrapMeta === null || !li(Je.unlockingWrapMeta, e.wrapMeta)) && (n = !0, vr(Je, "vault root changed"));
    for (const r of [...sa.values()])
      (!r.authorized || !li(r.authorized.wrapMeta, e.wrapMeta)) && (n = !0, vr(r, "vault root changed"));
    n && (yi += 1);
    return;
  }
  yi += 1;
  const t = e.kind === "unload" ? "sandbox unloaded" : "vault locked";
  Je && vr(Je, t), sh(t);
});
function Oe(e) {
  throw new y("standard_upgrade_context_invalid", e);
}
function jn(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Oe(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Oe(`${n} has missing or unknown fields`), r;
}
function Za(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || cO.test(e)) && Oe(`${t} must be a valid nonempty label`), e;
}
function Di(e, t) {
  return (typeof e != "string" || !aO.test(e)) && Oe(`${t} is not a valid ID`), e;
}
function Bt(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Oe("noncanonical base64");
  const r = W(e);
  return (r.length < t || r.length > n || Q(r) !== e) && Oe("base64 length or padding is invalid"), r;
}
function lO(e) {
  return iO + oe(e);
}
function ch(e) {
  return ce(new TextEncoder().encode(lO(e)));
}
function vn(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || Oe("invalid upgrade expiry"), n <= 0) throw new y("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (n > 15e4) throw new y("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function Qk(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > Po) && Oe("upgrade context exceeds its size bound"), on(e);
    const i = jn(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== dg) && Oe("unsupported upgrade context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Oe("upgrade origin or RP does not match this sandbox");
    const o = Za(i.expiresAt, "expiresAt", 32), a = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(a) || new Date(a).toISOString() !== o) && Oe("upgrade expiry must be an exact UTC millisecond date"), Bt(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !sO.test(i.recipientPublicKeySha256)) && Oe("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const s = jn(i.target, ["secretId", "name", "fields"], "target"), c = Di(s.secretId, "target.secretId"), d = Za(s.name, "target.name", 256);
    dO.test(d) || Oe("target.name must be a valid vault secret name"), (!Array.isArray(s.fields) || s.fields.length === 0 || s.fields.length > Xk) && Oe("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = s.fields.map((w, m) => {
      const v = Za(w, `target.fields[${m}]`, 64);
      return Jk.test(v) || Oe(`target.fields[${m}] is not a valid field name`), v <= l && Oe("target.fields must be strictly sorted and unique"), l = v, v;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && Oe("upgrade factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = i.factors.map((w) => {
      const m = jn(w, ["factorId", "credentialId"], "factor"), v = Di(m.factorId, "factorId");
      Bt(m.credentialId, 1, 1023);
      const x = m.credentialId;
      return (v <= p || f.has(x)) && Oe("upgrade factors must have unique credentials and sorted unique IDs"), p = v, f.add(x), { factorId: v, credentialId: x };
    }), g = {
      v: 1,
      purpose: dg,
      challengeId: Di(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: h
    };
    return new TextEncoder().encode(oe(g)).length > Po && Oe("upgrade context exceeds its UTF-8 size bound"), vn(g, n), g;
  } catch (r) {
    if (r instanceof y) throw r;
    Oe("upgrade context is not canonical JSON");
  }
}
function uO(e, t, n = Date.now()) {
  const r = jn(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = Di(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new y("invalid_payload", "wrapMeta must be a non-empty string");
  const o = Qk(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function fO(e) {
  const t = jn(e, ["upgradeSessionId", "requestId", "wrapMeta", "items"], "payload"), n = Di(t.upgradeSessionId, "upgradeSessionId"), r = Di(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new y("invalid_payload", "wrapMeta must be a non-empty string");
  if (!Array.isArray(t.items) || t.items.length === 0 || t.items.length > Xk)
    throw new y("invalid_payload", "items must contain 1 to 128 blind-box entries");
  const i = t.items.map((o, a) => {
    const s = jn(o, ["field", "name", "blindBox"], `items[${a}]`), c = Za(s.field, `items[${a}].field`, 64);
    Jk.test(c) || Oe(`items[${a}].field is invalid`);
    const d = Za(s.name, `items[${a}].name`, 320), l = jn(s.blindBox, ["scheme", "enc", "ct"], `items[${a}].blindBox`);
    if (l.scheme !== qo)
      throw new y("invalid_payload", `items[${a}].blindBox has unsupported scheme`);
    return Bt(l.enc, 32, 32), Bt(l.ct, 16, 1024 * 1024), {
      field: c,
      name: d,
      blindBox: {
        scheme: qo,
        enc: l.enc,
        ct: l.ct
      }
    };
  });
  return { upgradeSessionId: n, requestId: r, wrapMeta: t.wrapMeta, items: i };
}
function pO(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new y("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new y("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: Di(t.upgradeSessionId, "upgradeSessionId") };
}
function lg(e) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Oe("prfUnlock must be an object");
  const t = e, n = Object.hasOwn(t, "credentialIds"), r = jn(e, n ? ["credentialId", "credentialIds", "prfSalt"] : ["credentialId", "prfSalt"], "prfUnlock");
  Bt(r.credentialId, 1, 1023), Bt(r.prfSalt, 16, 128);
  let i;
  if (n) {
    (!Array.isArray(r.credentialIds) || r.credentialIds.length === 0 || r.credentialIds.length > 2) && Oe("prfUnlock.credentialIds must contain 1 or 2 credentials");
    const o = /* @__PURE__ */ new Set();
    i = r.credentialIds.map((a) => {
      Bt(a, 1, 1023);
      const s = a;
      return o.has(s) && Oe("duplicate credentialId in prfUnlock.credentialIds"), o.add(s), s;
    }), o.has(r.credentialId) || Oe("prfUnlock.credentialId must appear in credentialIds");
  }
  return {
    credentialId: r.credentialId,
    ...i ? { credentialIds: i } : {},
    prfSalt: r.prfSalt
  };
}
function mf(e) {
  return Q(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function hO(e) {
  const t = vn(e), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new y("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  return {
    challenge: new Uint8Array(ch(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(Bt(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function Ya(e, t) {
  try {
    const n = jn(e, ["id", "rawId", "type", "response"], "assertion"), r = Bt(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== mf(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Oe("assertion does not identify a frozen factor");
    const i = jn(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Bt(i.clientDataJSON, 1, Po), a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (a.type !== "webauthn.get" || a.challenge !== mf(ch(t)) || a.origin !== t.origin || a.crossOrigin !== void 0 && a.crossOrigin !== !1) && Oe("assertion client data does not bind this upgrade context");
    const s = Bt(i.authenticatorData, 37, Po), c = ce(new TextEncoder().encode(t.rpId));
    return ((s[32] & 5) !== 5 || !s.slice(0, 32).every((d, l) => d === c[l])) && Oe("assertion RP or UP/UV flags are invalid"), Bt(i.signature, 1, Po), i.userHandle !== null && Bt(i.userHandle, 0, Po), vn(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof y && n.code !== "standard_upgrade_context_invalid" ? n : new y("authorization_result_invalid", "invalid standard upgrade assertion");
  }
}
async function yO(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const c = await navigator.credentials.get({
      publicKey: hO(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!c) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: Ya(ya(c), e) };
  }
  const r = n.credentialIds ?? [n.credentialId];
  if (r.some((c) => !e.factors.some((d) => d.credentialId === c)))
    throw new y("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = vn(e), o = Math.min(12e4, Math.floor(i));
  if (o <= 0) throw new y("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const a = Bt(n.prfSalt, 16, 128), s = await Sd(
    r.map((c) => ({ credentialId: c, prfSalt: a })),
    e.rpId,
    ch(e),
    t,
    o
  );
  try {
    if (t.aborted) throw t.reason;
    return {
      kind: "standard-upgrade-unlock",
      assertion: Ya(s.assertion, e),
      prfOutput: Q(s.prfOutput),
      prfSalt: Q(s.prfSalt)
    };
  } finally {
    s.prfOutput.fill(0), a.fill(0);
  }
}
function wO(e, t) {
  if (e.length !== t.length) return !1;
  let n = 0;
  for (let r = 0; r < e.length; r += 1) n |= e[r] ^ t[r];
  return n === 0;
}
async function gO(e) {
  const t = { name: e.name, kind: "static" }, n = await zi(e.plaintext, e.vmk, t), r = Ni(n, e.wrapMeta, t), i = e.transformEnvelopeForTest ? e.transformEnvelopeForTest(r) : r;
  let o;
  try {
    const a = Ct(i);
    if (o = await Yt(
      a.sealed,
      e.vmk,
      _n(e.name, a.recordMetadata)
    ), !wO(o, e.plaintext))
      throw new y("upgrade_self_verify_failed", "sealed envelope failed byte-for-byte self-verification");
    return i;
  } catch (a) {
    throw a instanceof y && a.code === "upgrade_self_verify_failed" ? a : new y("upgrade_self_verify_failed", "sealed envelope could not be reopened for self-verification");
  } finally {
    o?.fill(0);
  }
}
function mO() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upg_${mf(e)}`;
}
function Md(e = "upgrade session cancelled") {
  Je && vr(Je, e);
}
function zs() {
  yi += 1, Md("vault locked"), sh("vault locked");
}
async function bO(e = Date.now()) {
  const t = ++yi;
  Md("upgrade session superseded");
  const n = await nv();
  if (yi !== t)
    throw n.destroy(), new y("upgrade_session_invalid", "sandbox upgrade session was invalidated during initialization", !0);
  Md("upgrade session superseded");
  const r = mO();
  return Je = {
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
function Ns(e, t = Date.now()) {
  if (!Je || Je.id !== e)
    throw new y("upgrade_session_invalid", "no active sandbox upgrade session matches this id");
  if (t - Je.createdAt > oO)
    throw yi += 1, vr(Je, "upgrade session expired"), new y("upgrade_session_expired", "sandbox upgrade session expired", !0);
  return Je;
}
function vO(e, t = Date.now()) {
  return Ns(e, t).controller.signal;
}
async function kO(e, t, n, r = Date.now()) {
  const i = Ns(e, r);
  i.unlockingWrapMeta = t;
  try {
    return await n();
  } finally {
    i.unlockingWrapMeta = null;
  }
}
function Pc(e, t, n = Date.now()) {
  const r = Ns(e, n);
  if (r.authorized !== null)
    throw new y("upgrade_session_used", "this sandbox upgrade session was already authorized");
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new y(
      "upgrade_recipient_key_mismatch",
      "upgrade context recipientPublicKeySha256 does not match this sandbox session key"
    );
}
function xO(e, t, n, r = Date.now()) {
  const i = Ns(e, r);
  if (t.recipientPublicKeySha256 !== i.keypair.publicKeySha256)
    throw new y(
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
async function SO(e) {
  const t = Ns(e.upgradeSessionId, e.now);
  Je = null, sa.set(t.id, t);
  try {
    vo(t);
    const n = t.authorized;
    if (!n)
      throw new y("upgrade_session_unauthorized", "sandbox upgrade session has not been authorized");
    if (!li(e.wrapMeta, n.wrapMeta))
      throw new y("upgrade_root_mismatch", "vault root does not match the authorized upgrade session");
    if (e.requestId !== n.requestId)
      throw new y("upgrade_request_mismatch", "requestId does not match the authorized upgrade challenge");
    if (e.items.length !== n.fields.length)
      throw new y("upgrade_fields_mismatch", "blind-box item count does not match authorized fields");
    const r = new Set(n.fields), i = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
    let a = !1;
    for (const c of e.items) {
      if (!r.has(c.field) || i.has(c.field))
        throw new y("upgrade_fields_mismatch", "blind-box fields do not match the authorized field set");
      i.add(c.field);
      const d = c.name === n.secretName, l = c.name === `${n.secretName}.${c.field}`;
      if (!d && !l)
        throw new y("upgrade_record_name_mismatch", "blind-box record name does not match the authorized secret");
      if (d) {
        if (a)
          throw new y("upgrade_record_name_mismatch", "multiple items claimed the default secret record name");
        a = !0;
      }
      if (o.has(c.name))
        throw new y("upgrade_record_name_mismatch", "duplicate blind-box record name");
      o.add(c.name);
    }
    const s = [];
    for (const c of e.items) {
      vo(t);
      let d;
      try {
        try {
          d = await t.keypair.openRaw(c.blindBox, e.requestId, c.name);
        } catch (u) {
          throw vo(t), u;
        }
        vo(t);
        const l = await gO({
          name: c.name,
          plaintext: d,
          vmk: e.vmk,
          wrapMeta: e.wrapMeta,
          ...e.transformEnvelopeForTest ? { transformEnvelopeForTest: (u) => e.transformEnvelopeForTest(u, c) } : {}
        });
        vo(t), s.push({ field: c.field, name: c.name, envelope: l });
      } finally {
        d?.fill(0);
      }
    }
    return vo(t), { envelopes: s };
  } finally {
    vr(t, "upgrade session completed");
  }
}
function ex(e) {
  if (e === void 0) {
    yi += 1, Md("upgrade session cancelled"), sh("upgrade session cancelled");
    return;
  }
  const t = Je && Je.id === e ? Je : null, n = sa.get(e) ?? null;
  !t && !n || (yi += 1, t && vr(t, "upgrade session cancelled"), n && n !== t && vr(n, "upgrade session cancelled"));
}
const _O = /* @__PURE__ */ new Set([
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
function tx(e) {
  return typeof e == "string" && _O.has(e);
}
const AO = {
  "fbfc3007-154e-4ecc-8c0b-6e020557d7bd": { providerId: "apple_passwords", synced: !0 },
  "dd4ec289-e01d-41c9-bb89-70fa845d4bf2": { providerId: "apple_passwords", synced: !0 },
  "bada5566-a7aa-401f-bd96-45619a55120d": { providerId: "1password", synced: !0 },
  "d548826e-79b4-db40-a3d8-11116f7e8349": { providerId: "bitwarden", synced: !0 },
  "531126d6-e717-415c-9320-3d9aa6981239": { providerId: "dashlane", synced: !0 },
  "50726f74-6f6e-5061-7373-50726f746f6e": { providerId: "proton_pass", synced: !0 },
  "fdb141b2-5d84-443e-8a35-4698c205a502": { providerId: "keepassxc", synced: !1 },
  "ea9b8d66-4d01-1d21-3ce4-b6b48cb575d4": { providerId: "google_password_manager", synced: !0 },
  "adce0002-35bc-c60a-648b-0b25f1f05503": { providerId: "chrome_mac", synced: !1 }
}, EO = /* @__PURE__ */ new Set([
  "apple_passwords",
  "1password",
  "bitwarden",
  "dashlane",
  "proton_pass",
  "google_password_manager"
]), IO = /* @__PURE__ */ new Set(["usb", "nfc", "ble"]), PO = 16, CO = 128 * 1024, TO = new TextDecoder("utf-8", { fatal: !0 });
function Wc(e, t) {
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
    const a = (e[o] << 24 >>> 0) + (e[o + 1] << 16) + (e[o + 2] << 8) + e[o + 3];
    return { major: r, ai: i, arg: a, next: o + 4 };
  }
  if (i === 27) {
    if (o + 8 > e.length) throw new Error("truncated CBOR uint64");
    const a = (e[o] << 24 >>> 0) + (e[o + 1] << 16) + (e[o + 2] << 8) + e[o + 3], s = (e[o + 4] << 24 >>> 0) + (e[o + 5] << 16) + (e[o + 6] << 8) + e[o + 7];
    if (a > 2097151) throw new Error("CBOR integer exceeds safe range");
    return { major: r, ai: i, arg: a * 4294967296 + s, next: o + 8 };
  }
  throw new Error("indefinite-length or unsupported CBOR additional info");
}
function Ua(e, t, n) {
  if (n > PO) throw new Error("CBOR nesting exceeds bound");
  const { major: r, arg: i, next: o } = Wc(e, t);
  if (r === 0 || r === 1 || r === 7)
    return o;
  if (r === 2 || r === 3) {
    if (o + i > e.length) throw new Error("truncated CBOR string");
    return o + i;
  }
  if (r === 4) {
    let a = o;
    for (let s = 0; s < i; s++) a = Ua(e, a, n + 1);
    return a;
  }
  if (r === 5) {
    let a = o;
    for (let s = 0; s < i; s++)
      a = Ua(e, a, n + 1), a = Ua(e, a, n + 1);
    return a;
  }
  if (r === 6)
    return Ua(e, o, n + 1);
  throw new Error("invalid CBOR major type");
}
function OO(e) {
  const t = typeof e == "string" ? W(e) : pa(e, "attestationObject");
  if (t.byteLength === 0 || t.byteLength > CO)
    throw new Error("attestationObject length out of bounds");
  const n = Wc(t, 0);
  if (n.major !== 5) throw new Error("attestationObject must be a definite-length CBOR map");
  let r = n.next, i;
  const o = /* @__PURE__ */ new Set();
  for (let a = 0; a < n.arg; a++) {
    const s = Wc(t, r);
    if (s.major !== 3)
      throw new Error("attestationObject map key must be a UTF-8 text string");
    if (s.next + s.arg > t.length) throw new Error("truncated CBOR map key");
    const c = TO.decode(t.subarray(s.next, s.next + s.arg));
    if (o.has(c)) throw new Error(`duplicate key in attestationObject: ${c}`);
    if (o.add(c), r = s.next + s.arg, c === "authData") {
      const d = Wc(t, r);
      if (d.major !== 2 || d.next + d.arg > t.length)
        throw new Error("attestationObject authData must be a definite byte string");
      i = t.slice(d.next, d.next + d.arg), r = d.next + d.arg;
    } else
      r = Ua(t, r, 1);
  }
  if (r !== t.length) throw new Error("trailing bytes in attestationObject");
  if (!i) throw new Error("attestationObject missing authData");
  return i;
}
function RO(e) {
  if (e.byteLength !== 16) throw new Error("AAGUID must be 16 bytes");
  const t = Array.from(e, (n) => n.toString(16).padStart(2, "0")).join("");
  return `${t.slice(0, 8)}-${t.slice(8, 12)}-${t.slice(12, 16)}-${t.slice(16, 20)}-${t.slice(20, 32)}`;
}
function BO(e) {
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
  return { aaguid: RO(e.subarray(37, 53)), authFlags: n };
}
function KO(e) {
  const t = OO(e);
  return BO(t);
}
function $O(e) {
  const t = e.aaguid.toLowerCase(), n = AO[t];
  if (n)
    return {
      aaguid: t,
      providerId: n.providerId,
      independence: "verified",
      synced: n.synced
    };
  const r = (e.transports ?? []).map((a) => String(a).toLowerCase()), i = r.some((a) => IO.has(a)), o = r.includes("internal");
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
function UO(e) {
  const t = e.response, n = t?.attestationObject;
  if (typeof n != "string" || n.length === 0)
    throw new y("authorization_result_invalid", "registration attestationObject is missing");
  const r = Array.isArray(t.transports) ? t.transports.filter((a) => typeof a == "string") : [];
  let i;
  try {
    i = KO(n);
  } catch {
    throw new y("authorization_result_invalid", "registration attestationObject is malformed");
  }
  return {
    ...$O({
      aaguid: i.aaguid,
      be: i.authFlags.be,
      transports: r
    }),
    authFlags: i.authFlags
  };
}
function HO(e) {
  const t = "credential" in e && e.credential ? e.credential : e;
  return UO(t);
}
function LO(e, t, n) {
  if (e === "apple_passwords" && t.providerId === "apple_passwords")
    throw new y(
      "passkey_same_store_apple",
      "second passkey cannot be stored in Apple Passwords alongside an existing Apple Passwords passkey"
    );
  if (e == null && t.providerId === "apple_passwords" && n?.allowLegacyAppleConfirm !== !0)
    throw new y(
      "passkey_legacy_apple_unconfirmed",
      "cannot store second passkey in Apple Passwords without confirming the legacy passkey is stored elsewhere"
    );
  if (e && EO.has(e) && e === t.providerId)
    throw new y(
      "passkey_same_store",
      "second passkey cannot be stored in the same synced password manager"
    );
  return t;
}
const Dd = "vault-passkey-rotate-authorize", zO = `avibe:vault:passkey-rotate:v1
`, nx = "vault-passkey-rotate-verify", NO = `avibe:vault:passkey-rotate-verify:v1
`, MO = `avibe:vault:passkey-rotate-context:v1
`, DO = "avibe:vault:passkey-rotate-proof:v1", FO = "avibe:vault:passkey-rotate-proof:v2", jO = "avibe:vault:passkey-rotate-proof-key:v1", rx = 300 * 1e3, bf = 30 * 1e3, kr = 5, ix = "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945", VO = /* @__PURE__ */ new Set([
  "passkey_same_store_blocked",
  "passkey_same_store_apple",
  "passkey_same_store",
  "passkey_prf_unavailable",
  "passkey_legacy_apple_unconfirmed",
  "passkey_cancelled"
]);
function Ho(e) {
  return VO.has(e);
}
class Lo extends y {
  constructor() {
    super("rotation_session_invalid", "passkey creation is already in progress", !0), this.name = "PasskeyRotateConcurrentCreateError";
  }
}
class ox extends y {
  attemptId;
  constructor(t) {
    super(
      "passkey_legacy_apple_unconfirmed",
      "legacy passkey storage location is unknown; owner confirmation required before saving in Apple Passwords"
    ), this.name = "PasskeyRotateLegacyAppleUnconfirmedError", this.attemptId = t;
  }
}
const Xn = new TextEncoder(), $t = 65536, WO = 4096, ax = 4 * 1024 * 1024, qc = /^[0-9a-f]{64}$/, Fi = /^[A-Za-z0-9_-]{16,128}$/, ug = /^[A-Za-z0-9_-]{1,128}$/, qO = /^[A-Za-z_][A-Za-z0-9_]*$/, As = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/, sx = /^[a-z][a-z0-9_]{0,63}$/, vf = /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/;
function F(e) {
  throw new y("invalid_payload", e);
}
function Ir(e) {
  try {
    return e();
  } catch (t) {
    if (t instanceof y) throw t;
    F("invalid passkey rotation payload");
  }
}
function se(e, t, n) {
  return (typeof e != "string" || !e.length || e.length > t || vf.test(e) || n && !n.test(e)) && F("invalid passkey rotation field"), e;
}
function ji(e) {
  return (!e || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && F("expected a plain object"), e;
}
function et(e, t, n = []) {
  const r = ji(e);
  return (t.some((i) => !Object.hasOwn(r, i)) || Object.keys(r).some((i) => !t.includes(i) && !n.includes(i))) && F("missing or unexpected rotation fields"), r;
}
function wi(e, t = $t) {
  let n = t;
  function r(o, a) {
    if ((a > 16 || --n < 0) && F("rotation JSON exceeds bounds"), typeof o == "string")
      n -= o.length, (n < 0 || vf.test(o)) && F("invalid rotation string");
    else if (o && typeof o == "object") {
      Array.isArray(o) ? (o.length > n || Object.keys(o).length !== o.length) && F("invalid rotation array") : ji(o);
      for (const [s, c] of Object.entries(o))
        n -= s.length, (vf.test(s) || ["__proto__", "prototype", "constructor"].includes(s)) && F("unsafe rotation field"), r(c, a + 1);
    }
  }
  r(e, 0), on(e);
  const i = JSON.stringify(e);
  return Xn.encode(i).length > t && F("rotation JSON exceeds byte limit"), JSON.parse(i);
}
function Vn(e) {
  (e.length > $t || Xn.encode(e).length > $t) && F("rotation JSON exceeds byte limit");
  const t = ji(wi(JSON.parse(e))), n = (r) => r.replace(/"(?:[^"\\]|\\.)*"/g, "").split(":").length;
  return n(e) !== n(JSON.stringify(t)) && F("duplicate rotation field"), t;
}
function Me(e, t, n = t) {
  const r = se(e, Math.ceil(n / 3) * 4), i = W(r);
  return (i.length < t || i.length > n || Q(i) !== r) && F("invalid base64 field"), i;
}
function fg(e) {
  return Q(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function Xi(e, t) {
  try {
    const n = W(e), r = W(t);
    return n.length > 0 && re(n, r);
  } catch {
    return !1;
  }
}
function dh(e) {
  const t = se(e, 88, /^[a-zA-Z0-9+/_-]+={0,2}$/);
  /[+/]/.test(t) && /[-_]/.test(t) && F("mixed user handle alphabets");
  const n = W(t), r = t.replace(/-/g, "+").replace(/_/g, "/"), i = Q(n);
  return (!n.length || n.length > 64 || r !== i && r !== i.replace(/=+$/, "")) && F("invalid user handle"), n;
}
function Sl(e) {
  return e == null || tx(e) || F("invalid existingProviderId"), e;
}
function wu(e) {
  if (e == null) return e;
  const t = et(e, [], ["providerId", "createdAt"]), n = Sl(t.providerId), r = t.createdAt !== void 0 ? se(t.createdAt, 64) : void 0;
  return r !== void 0 && !Number.isFinite(Date.parse(r)) && F("invalid uiContext createdAt"), {
    ...n !== void 0 ? { providerId: n } : {},
    ...r !== void 0 ? { createdAt: r } : {}
  };
}
function lh(e) {
  if (e === void 0) return;
  const t = et(e, [], ["firstKey", "targetKey", "otherKey", "newProviderId"]), n = t.firstKey !== void 0 ? wu(t.firstKey) : void 0;
  n === null && F("uiContext.firstKey cannot be null");
  const r = t.targetKey !== void 0 ? wu(t.targetKey) : void 0;
  r === null && F("uiContext.targetKey cannot be null");
  const i = wu(t.otherKey), o = Sl(t.newProviderId);
  return {
    ...n !== void 0 ? { firstKey: n } : {},
    ...r !== void 0 ? { targetKey: r } : {},
    ...i !== void 0 ? { otherKey: i } : {},
    ...o !== void 0 ? { newProviderId: o } : {}
  };
}
function GO(e) {
  if (e !== void 0) {
    if (e === "add" || e === "replace") return e;
    F("invalid rotation mode");
  }
}
function ZO(e) {
  const t = et(wi(e), ["daemon"]), { verificationKeys: n } = et(t.daemon, ["verificationKeys"]);
  (!Array.isArray(n) || !n.length || n.length > 32) && F("invalid daemon keys");
  const r = /* @__PURE__ */ new Set();
  for (const i of n) {
    const o = et(i, ["alg", "keyId", "publicKey"]), a = se(o.keyId, 256);
    (o.alg !== "ed25519" || r.has(a)) && F("invalid daemon key"), r.add(a);
    const s = se(o.publicKey, 66), c = /^(?:0x)?[a-fA-F0-9]{64}$/.test(s) ? qe(s.replace(/^0x/, "")) : Me(s, 32), d = It.Point.fromBytes(c);
    (d.isSmallOrder() || !d.isTorsionFree()) && F("invalid daemon key point");
  }
  return t;
}
function uh(e) {
  const t = et(e, ["kind", "kdf", "credential_id", "nonce", "wrapped", "prf_salt"]);
  (t.kind !== "passkey" || t.kdf !== "webauthn-prf-hkdf-sha256") && F("unexpected VMK copy");
  const n = Me(t.credential_id, 1, 1023), r = Me(t.nonce, 12);
  Me(t.wrapped, 48);
  const i = Me(t.prf_salt, 32);
  return {
    copy: {
      kind: "passkey",
      kdf: "webauthn-prf-hkdf-sha256",
      credential_id: t.credential_id,
      prf_salt: t.prf_salt,
      nonce: t.nonce,
      wrapped: t.wrapped
    },
    credBytes: n,
    nonceBytes: r,
    saltBytes: i
  };
}
function fh(e) {
  try {
    return uh(e).copy;
  } catch {
    return null;
  }
}
function cx(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const t = e.credential_id;
  if (!(typeof t != "string" || !t.length))
    try {
      return Me(t, 1, 1023), t;
    } catch {
      return;
    }
}
function ph(e, t, n) {
  if (et(e, ["v", "copies"], ["rp_id", "vault_user_handle", "root_meta", ...t ? [] : ["scheme"]]), e.scheme !== void 0 && e.scheme !== os && F("unexpected wrap scheme"), (e.copies.length < n.minCopies || e.copies.length > n.maxCopies) && F(
    `rotation requires ${n.minCopies === n.maxCopies ? n.minCopies : `${n.minCopies}-${n.maxCopies}`} VMK copies`
  ), e.rp_id !== void 0 && se(e.rp_id, 253), e.vault_user_handle !== void 0 && (n.requireEncodedHandle ?? t ? dh(e.vault_user_handle) : se(e.vault_user_handle, 256)), e.root_meta !== void 0) {
    const r = et(e.root_meta, ["v", "nonce", "ciphertext"]);
    r.v !== 1 && F("invalid root metadata box"), Me(r.nonce, 12), Me(r.ciphertext, 16, $t);
  }
}
function Xa(e, t, n = {}) {
  const r = Ue(Vn(e)), i = n.minCopies ?? 1, o = n.maxCopies ?? 1;
  ph(r, t, {
    minCopies: i,
    maxCopies: o,
    ...n.requireEncodedHandle !== void 0 ? { requireEncodedHandle: n.requireEncodedHandle } : {}
  });
  let a;
  const s = [], c = [];
  for (const d of r.copies) {
    const { credBytes: l, nonceBytes: u, saltBytes: f } = uh(d);
    a ? re(f, a) || F("mismatched passkey PRF salt across copies") : a = f, s.some((p) => re(p, l)) && F("duplicate credential_id in rotation root"), c.some((p) => re(p, u)) && F("duplicate nonce in rotation root"), s.push(l), c.push(u);
  }
  return r;
}
function dx(e, t) {
  const n = Ue(Vn(e));
  ph(n, !1, { minCopies: 2, maxCopies: 2 });
  let r = -1, i = null;
  for (let c = 0; c < n.copies.length; c++) {
    const d = fh(n.copies[c]);
    if (d && d.credential_id === t) {
      r = c, i = d;
      break;
    }
  }
  (r < 0 || !i) && F("authorizing factor does not match a valid copy in 2-key root");
  const o = n.copies[1 - r], a = cx(o), s = a && !Xi(a, t) ? a : void 0;
  return {
    meta: n,
    authorizingCopyIndex: r,
    authorizingCopy: i,
    ...s ? { discardedTargetCredentialId: s } : {}
  };
}
function Fd(e, t) {
  if (t === null)
    return se(e, 321, As);
  if (se(t, 64, sx), e.includes(".")) {
    const r = se(e, 321, As);
    return r.endsWith(`.${t}`) || F("record field does not match dotted record name"), r;
  }
  return `${se(e, 256, qO)}.${t}`;
}
function _l(e) {
  (!Array.isArray(e) || e.length > WO) && F("rotation records must be a bounded array");
  const t = /* @__PURE__ */ new Set(), n = [];
  for (const r of e) {
    const i = et(r, ["record_key", "name", "field", "dek_nonce", "wrapped_dek"], ["record_meta"]), o = se(i.record_key, 256);
    t.has(o) && F("duplicate record_key in rotation records"), t.add(o);
    const a = i.field === null ? null : se(i.field, 64, sx), s = se(i.name, 321, As), c = Fd(s, a);
    Me(i.dek_nonce, 12), Me(i.wrapped_dek, 48);
    let d;
    if (i.record_meta === void 0 || i.record_meta === null)
      d = i.record_meta;
    else {
      const l = wi(i.record_meta, $t);
      _n(c, l), d = l;
    }
    n.push({
      record_key: o,
      name: s,
      field: a,
      dek_nonce: i.dek_nonce,
      wrapped_dek: i.wrapped_dek,
      ...d !== void 0 ? { record_meta: d } : {}
    });
  }
  return n;
}
function lx(e) {
  return [...e].map((t) => ({
    record_key: t.record_key,
    name: t.name,
    field: t.field,
    dek_nonce: t.dek_nonce,
    wrapped_dek: t.wrapped_dek
  })).sort((t, n) => t.record_key < n.record_key ? -1 : t.record_key > n.record_key ? 1 : 0);
}
function YO(e) {
  const t = lx(e);
  return X(ce(Xn.encode(oe(t))));
}
function gn(e) {
  return Ir(() => {
    const t = Ue(Vn(e));
    for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
    return X(ce(Xn.encode(oe(t))));
  });
}
function hh(e) {
  const { daemonSignature: t, ...n } = e;
  return oe(n);
}
function ux(e) {
  return ce(Xn.encode(zO + hh(e)));
}
function fx(e) {
  return ce(Xn.encode(NO + hh(e)));
}
async function jd(e, {
  rotationId: t,
  serverNonce: n,
  newWrapMeta: r,
  mode: i,
  rewrappedDigest: o
}) {
  e.length !== 32 && F("invalid VMK length");
  const a = Ir(() => {
    Vn(r);
    const l = lp(r), u = Ue(l), f = i === void 0 ? 1 : 2, p = i === "add" ? 2 : 1, h = i === void 0 || i === "replace" && u.copies.length === 1;
    return Xa(l, !0, { minCopies: p, maxCopies: f, requireEncodedHandle: h });
  });
  let s;
  i === "replace" ? (se(o, 64, qc), s = oe({
    domain: FO,
    mode: i,
    rotationId: t,
    serverNonce: n,
    newWrapMeta: a,
    rewrappedDigest: o
  })) : (o !== void 0 && F("rewrappedDigest is only valid for replace mode"), s = oe({
    domain: DO,
    rotationId: t,
    serverNonce: n,
    newWrapMeta: a
  }));
  const c = await crypto.subtle.importKey("raw", e, "HKDF", !1, ["deriveKey"]), d = await crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(0), info: Xn.encode(jO) },
    c,
    { name: "HMAC", hash: "SHA-256", length: 256 },
    !1,
    ["sign"]
  );
  return X(new Uint8Array(await crypto.subtle.sign("HMAC", d, Xn.encode(s))));
}
function yh(e, t = Date.now()) {
  if (!Number.isFinite(t) || !Number.isFinite(e) || e <= t)
    throw new y("context_expired", "passkey rotation expired", !0);
}
function Zt(e, t = Date.now(), n = rx) {
  const r = Date.parse(e);
  return yh(r, t), Math.min(n, r - t);
}
function px(e, t, n, r) {
  const i = et(wi(e), [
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
    ...n === Dd ? ["factors"] : ["serverNonce", "newRootSha256", "factor"]
  ], [
    "daemonSignature",
    "mode",
    ...n === nx ? ["rewrappedDigest"] : []
  ]), o = GO(i.mode);
  (i.v !== 1 || i.purpose !== n || se(i.rpId, 253) !== t.hostname || se(i.origin, 512) !== t.origin) && F("rotation purpose, version, origin or RP mismatch"), se(i.vaultHost, 256), se(i.rotationId, 128, Fi), se(i.challengeId, 128, ug), Fi.test(se(i.nonce, 128)) || Me(i.nonce, 32);
  const a = Date.parse(se(i.expiresAt, 32));
  (!Number.isFinite(a) || new Date(a).toISOString() !== i.expiresAt) && F("invalid rotation expiry"), yh(a, r);
  const s = o === void 0 ? 1 : 0;
  if ((typeof i.protectedCount != "number" || !Number.isSafeInteger(i.protectedCount) || i.protectedCount < s) && F("invalid rotation protectedCount"), se(i.oldRootSha256, 64, qc), i.daemonSignature !== void 0) {
    const d = et(i.daemonSignature, ["alg", "keyId", "value"]);
    d.alg !== "ed25519" && F("invalid daemon signature algorithm"), se(d.keyId, 256), se(d.value, 130);
  }
  function c(d) {
    const l = et(d, ["factorId", "credentialId"]);
    return se(l.factorId, 128, ug), Me(l.credentialId, 1, 1023), l.credentialId;
  }
  return n === Dd ? ((!Array.isArray(i.factors) || !i.factors.length || i.factors.length > 32) && F("invalid factor set"), (new Set(i.factors.map(c)).size !== i.factors.length || new Set(i.factors.map((d) => d.factorId)).size !== i.factors.length) && F("duplicate rotation factor")) : (c(i.factor), se(i.serverNonce, 128, Fi), se(i.newRootSha256, 64, qc) === i.oldRootSha256 && F("rotation requires a different root"), o === "replace" ? (se(i.rewrappedDigest, 64, qc), i.protectedCount === 0 && i.rewrappedDigest !== ix && F("empty replace rotation must carry empty rewrappedDigest")) : i.rewrappedDigest !== void 0 && F("rewrappedDigest is only valid in replace mode")), i;
}
function XO(e) {
  const t = et(e, ["name", "ciphertext", "nonce", "wrap_meta"]), n = {
    name: se(t.name, 321, As),
    ciphertext: se(t.ciphertext, 15e5),
    nonce: se(t.nonce, 16),
    wrap_meta: se(t.wrap_meta, $t)
  };
  return Me(n.nonce, 12), Me(n.ciphertext, 16, 1024 * 1024 + 16), n;
}
function JO(e) {
  const t = et(e, ["name", "ciphertext", "nonce", "wrap_meta"], ["record_key"]), n = {
    name: se(t.name, 321, As),
    ciphertext: se(t.ciphertext, 15e5),
    nonce: se(t.nonce, 16),
    wrap_meta: se(t.wrap_meta, $t),
    ...t.record_key !== void 0 ? { record_key: se(t.record_key, 256) } : {}
  };
  return Me(n.nonce, 12), Me(n.ciphertext, 16, 1024 * 1024 + 16), n;
}
function wh(e, t, n = Date.now()) {
  return Ir(() => {
    const r = et(e, ["context", "wrapMeta"], ["existingProviderId", "uiContext"]), i = px(r.context, t, Dd, n);
    i.mode === void 0 && (Object.hasOwn(r, "existingProviderId") || Object.hasOwn(r, "uiContext")) && F("existingProviderId and uiContext are not valid on legacy rotation");
    const o = Sl(r.existingProviderId), a = lh(r.uiContext), s = se(r.wrapMeta, $t), c = Ue(Vn(s));
    let d;
    if (i.mode === "replace" && c.copies.length === 2) {
      i.factors.length !== 1 && F("2-key replace requires exactly one authorizing surviving factor");
      const l = i.factors[0].credentialId;
      d = dx(s, l).meta;
    } else {
      const l = i.mode === "replace" ? 2 : 1;
      d = Xa(s, !1, { minCopies: 1, maxCopies: l }), i.factors.some((u) => u.credentialId === d.copies[0].credential_id) || F("old rotation root mismatch");
    }
    return (d.rp_id !== void 0 && d.rp_id !== t.hostname || gn(s) !== i.oldRootSha256) && F("old rotation root mismatch"), {
      context: i,
      wrapMeta: s,
      ...o !== void 0 ? { existingProviderId: o } : {},
      ...a !== void 0 ? { uiContext: a } : {}
    };
  });
}
function hx(e) {
  return Ir(() => {
    const t = et(
      e,
      ["rotationId", "serverNonce", "vaultUserHandle", "authzRegistrationOptions"],
      ["records", "existingProviderId", "uiContext"]
    ), n = se(t.rotationId, 128, Fi), r = se(t.serverNonce, 128, Fi), i = se(t.vaultUserHandle, 88);
    dh(i);
    const o = ji(wi(t.authzRegistrationOptions, $t)), a = Sl(t.existingProviderId), s = lh(t.uiContext), c = t.records !== void 0 ? _l(wi(t.records, ax)) : void 0;
    return {
      rotationId: n,
      serverNonce: r,
      vaultUserHandle: i,
      authzRegistrationOptions: o,
      ...c !== void 0 ? { records: c } : {},
      ...a !== void 0 ? { existingProviderId: a } : {},
      ...s !== void 0 ? { uiContext: s } : {}
    };
  });
}
function gh(e, t, n = Date.now()) {
  return Ir(() => {
    const r = et(e, ["context", "stagedNewWrapMeta", "sampleRecord"], ["uiContext"]), i = px(r.context, t, nx, n);
    i.mode === void 0 && Object.hasOwn(r, "uiContext") && F("uiContext is not valid on legacy rotation");
    const o = lh(r.uiContext), a = i.mode, s = se(r.stagedNewWrapMeta, $t), c = a === "add" ? 2 : 1, d = a === void 0 ? 1 : 2, l = Ue(Vn(s)), u = a === void 0 || a === "replace" && l.copies.length === 1, f = Xa(s, !0, { minCopies: c, maxCopies: d, requireEncodedHandle: u });
    if ((f.rp_id !== t.hostname || gn(s) !== i.newRootSha256) && F("staged rotation root mismatch"), a === "add" ? f.copies[1].credential_id !== i.factor.credentialId && F("staged add root second copy does not match verification factor") : a === "replace" ? f.copies.some((m) => m.credential_id === i.factor.credentialId) || F("staged replace root does not contain verification factor") : f.copies[0].credential_id !== i.factor.credentialId && F("staged rotation root mismatch"), i.protectedCount === 0)
      return r.sampleRecord !== null && F("sampleRecord must be null when protectedCount is 0"), { context: i, stagedNewWrapMeta: s, sampleRecord: null, ...o !== void 0 ? { uiContext: o } : {} };
    r.sampleRecord === null && F("sampleRecord is required when protectedCount > 0");
    const p = XO(r.sampleRecord), h = Vn(p.wrap_meta), g = Ct(p);
    Me(g.sealed.dek_nonce, 12), Me(g.sealed.wrapped_dek, 48);
    const w = gn(g.vmkWrapMeta);
    if (a === "replace") {
      let m;
      w === i.newRootSha256 ? m = Xa(g.vmkWrapMeta, !1, {
        minCopies: 1,
        maxCopies: 2,
        requireEncodedHandle: f.copies.length === 1
      }) : w === i.oldRootSha256 ? (m = Ue(Vn(g.vmkWrapMeta)), ph(m, !1, { minCopies: 1, maxCopies: 2 }), m.copies.some((v) => {
        const x = fh(v);
        return x !== null && x.credential_id === i.factor.credentialId;
      }) && F("invalid replace rotation sample or root transition")) : F("invalid replace rotation sample or root transition"), (m.rp_id && m.rp_id !== t.hostname || m.root_meta && !f.root_meta || oe(h.record_meta) !== oe(g.recordMetadata)) && F("invalid replace rotation sample or root transition");
    } else {
      const m = Xa(g.vmkWrapMeta, !1, { minCopies: 1, maxCopies: a === void 0 ? 1 : 2 });
      a === "add" ? (w !== i.oldRootSha256 || m.copies.length !== 1 || m.rp_id && m.rp_id !== t.hostname || m.root_meta && !f.root_meta || m.copies[0].credential_id !== f.copies[0].credential_id || m.copies[0].credential_id === i.factor.credentialId || oe(h.record_meta) !== oe(g.recordMetadata)) && F("invalid add rotation sample or root transition") : (w !== i.oldRootSha256 || m.rp_id && m.rp_id !== t.hostname || m.root_meta && !f.root_meta || m.copies[0].credential_id === i.factor.credentialId || oe(h.record_meta) !== oe(g.recordMetadata)) && F("invalid rotation sample or root transition");
    }
    return { context: i, stagedNewWrapMeta: s, sampleRecord: p, ...o !== void 0 ? { uiContext: o } : {} };
  });
}
function yx(e) {
  return Ir(() => {
    const t = et(e, ["rotationId", "records"], ["sampleRecord", "vaultUserHandle"]), n = se(t.rotationId, 128, Fi), r = _l(wi(t.records, ax)), i = t.sampleRecord === void 0 || t.sampleRecord === null ? t.sampleRecord : JO(t.sampleRecord), o = t.vaultUserHandle !== void 0 ? se(t.vaultUserHandle, 256) : void 0;
    return {
      rotationId: n,
      records: r,
      ...i !== void 0 ? { sampleRecord: i } : {},
      ...o !== void 0 ? { vaultUserHandle: o } : {}
    };
  });
}
function wx(e) {
  return globalThis.location ?? { hostname: e.rpId, origin: e.origin };
}
function gx(e, t, n) {
  try {
    const r = wi(e, $t * 4);
    et(r, ["type", "id", "rawId", "response"]);
    const i = et(r.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"]), o = Vn(new TextDecoder("utf-8", { fatal: !0 }).decode(Me(i.clientDataJSON, 1, $t))), a = t.purpose === Dd ? ux(t) : fx(t), s = Me(i.authenticatorData, 37, $t);
    return (r.type !== "public-key" || r.rawId !== n || r.id !== fg(Me(n, 1, 1023)) || o.type !== "webauthn.get" || o.origin !== t.origin || o.challenge !== fg(a) || (s[32] & 5) !== 5 || !re(s.subarray(0, 32), ce(Xn.encode(t.rpId)))) && F("rotation assertion binding mismatch"), Me(i.signature, 1, $t), i.userHandle !== null && Me(i.userHandle, 1, 64), r;
  } catch {
    throw new y("authorization_result_invalid", "invalid passkey rotation assertion");
  }
}
async function mx(e, t, n) {
  const r = e.daemonSignature;
  try {
    const i = await Yn(t, n);
    if (!i && !r) return null;
    if (i && r && ov({
      rootMetadata: ZO(i),
      keyId: r.keyId,
      signature: r.value,
      message: MO + hh(e)
    })) return i;
  } catch {
  }
  throw new y("context_signature_invalid", "rotation daemon signature is invalid");
}
let ke = null, ca = 0;
function QO() {
  return ca;
}
function Ms(e) {
  const t = e.pendingCandidate;
  t && (e.pendingCandidate = null, t.prfOutput.fill(0), t.prfSalt.fill(0));
}
function Ja(e, t) {
  e.madePasskey = !0;
  try {
    const n = W(t);
    if (n.length === 0 || e.rejectedCredentialIds.some((r) => re(r, n))) return;
    e.rejectedCredentialIds.push(n);
  } catch {
  }
}
function Qt(e, t, n = "authorization_cancelled") {
  const r = e.madePasskey || e.rejectedCredentialIds.length > 0 || e.pendingCandidate !== null;
  ke === e && (ke = null), clearTimeout(e.timer), e.activeCreateAttemptId = null, Ms(e), e.oldVmk?.fill(0), e.oldVmk = null, e.authorizingPrfOutput?.fill(0), e.authorizingPrfOutput = null, e.oldPrfSalt?.fill(0), e.oldPrfSalt = null;
  for (const i of e.rejectedCredentialIds) i.fill(0);
  e.rejectedCredentialIds = [], e.controller.abort(
    n === "passkey_rotate_expired" ? new y("passkey_rotate_expired", t, !0, void 0, { madePasskey: r }) : new y(n, t, !0)
  );
}
function mh(e = "passkey rotation cancelled") {
  ++ca, ke && Qt(ke, e);
}
fl(() => mh("vault lifecycle reset"));
function zo() {
  return ke !== null;
}
function st(e, t = Date.now()) {
  if (ke !== e || e.controller.signal.aborted)
    throw new y("authorization_cancelled", "passkey rotation cancelled", !0);
  if (!Number.isFinite(t) || t >= e.expiresAtMs)
    throw Qt(e, "passkey rotation expired"), new y("context_expired", "passkey rotation expired", !0);
}
function bh(e, t, n = Date.now()) {
  if (st(e, n), e.phase !== "creating" || e.activeCreateAttemptId !== t)
    throw new y("authorization_cancelled", "passkey creation attempt was superseded", !0);
}
function io(e, t) {
  const n = ke;
  if (!n || n.rotationId !== e || n.phase !== "authorized")
    throw new y("rotation_session_invalid", "no matching authorized rotation", !0);
  return st(n, t), n;
}
function vh(e) {
  return io(e).controller.signal;
}
function gu(e, t = Date.now()) {
  const n = io(e, t), r = (n.mode === "add" || n.mode === "replace" && n.oldCopyCount === 2) && n.oldPrfSalt ? Q(n.oldPrfSalt) : void 0;
  return {
    ...n.mode !== void 0 ? { mode: n.mode } : {},
    oldCopyCount: n.oldCopyCount,
    existingProviderId: n.existingProviderId,
    vaultHost: n.vaultHost,
    expiresAtMs: n.expiresAtMs,
    ...r !== void 0 ? { prfSalt: r } : {},
    retriesRemaining: Math.max(0, kr - n.createAttemptCount),
    rejectedCredentialIds: n.rejectedCredentialIds.map((i) => new Uint8Array(i))
  };
}
function Cc(e) {
  return !ke || ke.rotationId !== e ? !1 : ke.madePasskey || ke.rejectedCredentialIds.length > 0 || ke.pendingCandidate !== null;
}
function eR(e) {
  !ke || ke.rotationId !== e || (ke.madePasskey = !0);
}
function Vi(e, t) {
  const n = Ir(() => dh(t)), r = e.oldVaultUserHandle;
  let i;
  if (r)
    try {
      i = W(r);
    } catch {
    }
  if (r && (r === t || re(Xn.encode(r), n)) || i && re(i, n) || e.oldUserId && re(W(e.oldUserId), n))
    throw new y("rotation_user_handle_reused", "replacement requires a distinct user handle");
}
function tR(e) {
  const t = se(e, 1368, /^[A-Za-z0-9+/_-]+={0,2}$/);
  /[+/]/.test(t) && /[-_]/.test(t) && F("mixed excludeCredentials id alphabets");
  const n = W(t), r = t.replace(/-/g, "+").replace(/_/g, "/"), i = Q(n);
  return (!n.length || n.length > 1023 || r !== i && r !== i.replace(/=+$/, "")) && F("invalid excludeCredentials id encoding"), n;
}
function Gc(e, t) {
  const n = io(e.rotationId, t);
  n.mode === void 0 && (e.records !== void 0 || e.existingProviderId !== void 0) && F("legacy rotation does not accept records or existingProviderId"), n.mode !== "replace" && e.records !== void 0 && F("records are only accepted in replace mode"), n.existingProviderId !== null && e.existingProviderId !== void 0 && e.existingProviderId !== n.existingProviderId && F("existingProviderId mismatch between authorize and create"), (n.mode === "add" || n.mode === "replace" && n.oldCopyCount === 2) && n.oldVaultUserHandle || Vi(n, e.vaultUserHandle);
  const i = e.authzRegistrationOptions, o = Object.hasOwn(i, "webauthn") ? ji(i.webauthn) : i;
  if (Vi(n, se(ji(o.user).id, 88)), n.mode === "add" || n.mode === "replace" && n.oldCopyCount === 2) {
    const a = o.excludeCredentials;
    (!Array.isArray(a) || a.length !== 1) && F("excludeCredentials must contain strictly the single surviving/existing credential");
    const s = ji(a[0]);
    s.type !== "public-key" && F("excludeCredentials entry must have type public-key");
    const c = Ir(() => tR(s.id)), d = W(n.oldCredentialId);
    re(c, d) || F("excludeCredentials id must match the surviving/existing credential");
  } else if (n.mode === "replace" && n.oldCopyCount === 1) {
    const a = o.excludeCredentials;
    a !== void 0 && (!Array.isArray(a) || a.length !== 0) && F("1-key replace must not exclude existing credentials");
  }
}
function pg(e, t = Date.now()) {
  if (ke && ke.rotationId === e.rotationId && ke.phase === "creating")
    throw new Lo();
  const n = io(e.rotationId, t);
  if (n.pendingCandidate && (Ja(n, n.pendingCandidate.credentialId), Ms(n)), Gc(e, t), n.createAttemptCount >= kr)
    throw Qt(n, "passkey rotation max retries reached", "passkey_rotate_expired"), new y("passkey_rotate_retries_exhausted", "maximum passkey creation attempts reached");
  return n.phase = "creating", n.createAttemptCount += 1, n.lastAttemptId += 1, n.activeCreateAttemptId = n.lastAttemptId, {
    attemptId: n.lastAttemptId,
    retriesRemaining: kr - n.createAttemptCount,
    rejectedCredentialIds: n.rejectedCredentialIds.map((r) => new Uint8Array(r))
  };
}
function nR(e) {
  const t = e.now ?? Date.now(), n = ke;
  if (!n || n.rotationId !== e.rotationId || n.phase !== "creating" || n.activeCreateAttemptId !== e.attemptId)
    throw new y("rotation_session_invalid", "no matching in-progress rotation create attempt", !0);
  st(n, t), e.code !== "passkey_same_store_blocked" && e.rejectedCredentialId && Ja(n, e.rejectedCredentialId);
  const r = n.madePasskey || n.rejectedCredentialIds.length > 0 || n.pendingCandidate !== null, i = Math.max(0, kr - n.createAttemptCount);
  return Ho(e.code) && i > 0 ? (n.phase = "authorized", n.activeCreateAttemptId = null, {
    keptAlive: !0,
    attemptId: e.attemptId,
    retriesRemaining: i,
    rejectedCredentialIds: n.rejectedCredentialIds.map((o) => new Uint8Array(o)),
    restartRequired: !1,
    madePasskey: r
  }) : (Qt(
    n,
    Ho(e.code) ? "passkey creation retry limit reached" : "passkey rotation create failed",
    Ho(e.code) ? "passkey_rotate_expired" : "authorization_cancelled"
  ), {
    keptAlive: !1,
    attemptId: e.attemptId,
    retriesRemaining: 0,
    rejectedCredentialIds: [],
    restartRequired: !1,
    madePasskey: r
  });
}
function bx(e, t = Date.now()) {
  const n = ke;
  !n || n.rotationId !== e || (Ms(n), n.lastAttemptId += 1, n.activeCreateAttemptId = null, n.phase === "creating" && (st(n, t), n.phase = "authorized"));
}
async function rR(e) {
  if (e.expectedGeneration !== void 0 && e.expectedGeneration !== ca)
    throw new y("authorization_cancelled", "passkey rotation cancelled", !0);
  const t = e.now ?? Date.now(), { context: n, wrapMeta: r, existingProviderId: i } = wh(
    {
      context: e.context,
      wrapMeta: e.wrapMeta,
      ...e.existingProviderId !== void 0 ? { existingProviderId: e.existingProviderId } : {}
    },
    wx(e.context),
    t
  ), o = Ue(Vn(r)), a = o.copies.length;
  let s, c = 0, d, l;
  if (n.mode === "replace" && a === 2) {
    const m = n.factors[0].credentialId, v = dx(r, m);
    s = v.meta, c = v.authorizingCopyIndex, d = v.authorizingCopy, l = v.discardedTargetCredentialId;
  } else
    s = o, d = uh(s.copies[0]).copy;
  const u = d.credential_id, f = gx(e.assertion, n, u), p = n.mode === "add" || n.mode === "replace" && a === 2, h = {
    rotationId: n.rotationId,
    ...n.mode !== void 0 ? { mode: n.mode } : {},
    rpId: n.rpId,
    ...s.rp_id !== void 0 ? { oldRpId: s.rp_id } : {},
    vaultHost: n.vaultHost,
    oldWrapMeta: r,
    oldCopyCount: a,
    authorizingCopy: { ...d },
    ...l ? { discardedTargetCredentialId: l } : {},
    oldCredentialId: u,
    authorizingCopyIndex: c,
    authorizingCopyNonce: d.nonce,
    oldPrfSalt: p ? W(d.prf_salt) : null,
    authorizingPrfOutput: p ? new Uint8Array(e.prfOutput) : null,
    existingProviderId: i ?? null,
    oldVaultUserHandle: s.vault_user_handle,
    ...s.root_meta ? { oldRootMetaNonce: s.root_meta.nonce } : {},
    oldUserId: f.response.userHandle,
    oldVmk: null,
    existingRootMeta: null,
    protectedCount: n.protectedCount,
    phase: "authorizing",
    createAttemptCount: 0,
    lastAttemptId: 0,
    activeCreateAttemptId: null,
    rejectedCredentialIds: [],
    pendingCandidate: null,
    madePasskey: !1,
    controller: new AbortController(),
    expiresAtMs: Math.min(t + rx, Date.parse(n.expiresAt))
  }, g = new Uint8Array(e.prfOutput), w = ke;
  ++ca, ke = h, w && Qt(w, "rotation superseded");
  try {
    st(h, e.now), h.timer = setTimeout(
      () => Qt(h, "passkey rotation expired", "passkey_rotate_expired"),
      h.expiresAtMs - (e.now ?? Date.now())
    );
    let m;
    if (a === 2) {
      const v = await dl(r, {
        kind: "passkey",
        prfOutput: g,
        prfSalt: e.prfSalt,
        ...Zi(f)
      }), x = fh(o.copies[v.copyIndex]);
      if ((!x || x.credential_id !== u) && (v.vmk.fill(0), F("authenticated passkey copy does not match authorizing factor")), h.authorizingCopyIndex = v.copyIndex, h.authorizingCopy = { ...x }, h.authorizingCopyNonce = x.nonce, p && (h.oldPrfSalt?.fill(0), h.oldPrfSalt = W(x.prf_salt)), n.mode === "replace") {
        const b = cx(o.copies[1 - v.copyIndex]);
        h.discardedTargetCredentialId = b && !Xi(b, u) ? b : void 0;
      }
      m = v.vmk;
    } else
      m = await Ln(r, {
        kind: "passkey",
        prfOutput: g,
        prfSalt: e.prfSalt,
        ...Zi(f)
      });
    return h.oldVmk = m, st(h, e.now), h.existingRootMeta = await mx(n, r, m), st(h, e.now), h.phase = "authorized", { rotationId: n.rotationId, challengeId: n.challengeId, assertion: f };
  } catch (m) {
    throw Qt(h, "rotation authorization failed"), m;
  } finally {
    g.fill(0);
  }
}
async function vx(e, t, n, r, i, o) {
  if (r.protectedCount === 0)
    return e.length !== 0 && F("records must be empty when protectedCount is 0"), { rewrappedRecords: [], rewrappedDigest: ix };
  e.length < r.protectedCount && F("rotation records count is smaller than protectedCount");
  const a = [];
  for (const d of e) {
    const l = Fd(d.name, d.field), u = _n(l, d.record_meta ?? void 0), f = await vE(
      { dek_nonce: d.dek_nonce, wrapped_dek: d.wrapped_dek },
      t,
      n,
      u
    );
    o ? o() : st(r, i), a.push({
      record_key: d.record_key,
      name: d.name,
      field: d.field,
      dek_nonce: f.dek_nonce,
      wrapped_dek: f.wrapped_dek
    });
  }
  const s = lx(a), c = YO(s);
  return { rewrappedRecords: s, rewrappedDigest: c };
}
function iR(e, t) {
  const n = "credential" in e && e.credential ? e.credential : e;
  if (typeof n.rawId != "string" || !Xi(n.rawId, t))
    throw new y("authorization_result_invalid", "registration rawId does not match created credentialId");
  return HO(e);
}
async function kx(e) {
  const { session: t, attemptId: n, rotationId: r, serverNonce: i, vaultUserHandle: o, rpId: a, credentialId: s, prfOutput: c, prfSalt: d, provider: l, now: u } = e, f = () => bh(t, n, u), p = t.oldVmk;
  let h, g, w;
  try {
    if (t.mode === "add") {
      if (e.records !== void 0 && F("add mode does not accept records"), (!t.oldPrfSalt || !t.authorizingPrfOutput || t.oldCopyCount !== 1) && F("add session state is incomplete"), (d.length !== 32 || !re(d, t.oldPrfSalt)) && F("add passkey must use the existing shared prf_salt"), re(c, t.authorizingPrfOutput))
        throw new y("passkey_same_store", "second passkey returned identical PRF output");
      const R = { ...t.authorizingCopy }, M = W(R.nonce), V = await Da(
        p,
        { kind: "passkey", prfOutput: c, prfSalt: t.oldPrfSalt, credentialId: s },
        { forbiddenNonces: [M] }
      );
      f();
      const I = JSON.stringify({ v: 1, copies: [R, V] }), E = t.oldVaultUserHandle ?? o;
      t.oldVaultUserHandle || Vi(t, E);
      let _ = us(I, { rpId: a, vaultUserHandle: E });
      if (t.existingRootMeta) {
        const O = await Go(p, t.existingRootMeta, _, {
          forbiddenNonces: t.oldRootMetaNonce ? [W(t.oldRootMetaNonce)] : void 0
        });
        f(), _ = Zo(_, O);
        const H = await Yn(_, p);
        f(), oe(H) !== oe(t.existingRootMeta) && F("add metadata did not authenticate");
      }
      h = await Ln(_, {
        kind: "passkey",
        prfOutput: t.authorizingPrfOutput,
        prfSalt: t.oldPrfSalt,
        credentialId: R.credential_id
      }), f(), re(h, p) || F("existing copy VMK self-test failed"), h.fill(0), h = void 0, g = await Ln(_, {
        kind: "passkey",
        prfOutput: c,
        prfSalt: t.oldPrfSalt,
        credentialId: s
      }), f(), re(g, p) || F("new copy VMK self-test failed"), g.fill(0), g = void 0, gn(_) === gn(t.oldWrapMeta) && F("add rotation did not produce a new root");
      const A = await jd(p, { rotationId: r, serverNonce: i, newWrapMeta: _, mode: "add" });
      return f(), {
        rotationId: r,
        newWrapMeta: _,
        tag1: A,
        provider: l
      };
    }
    const m = e.records !== void 0 ? _l(e.records) : [];
    w = ls(), re(w, p) && (w.fill(0), w = ls()), re(w, p) && F("fresh VMK collided with old VMK");
    const v = t.oldCopyCount === 2;
    let x, b;
    if (v) {
      if ((!t.oldPrfSalt || !t.authorizingPrfOutput) && F("2-key replace session state is incomplete"), (d.length !== 32 || !re(d, t.oldPrfSalt)) && F("2-key replace must keep the existing shared prf_salt"), re(c, t.authorizingPrfOutput))
        throw new y("passkey_same_store", "replacement passkey returned identical PRF output to surviving passkey");
      const R = W(t.authorizingCopyNonce), M = await Da(
        w,
        {
          kind: "passkey",
          prfOutput: t.authorizingPrfOutput,
          prfSalt: t.oldPrfSalt,
          credentialId: t.oldCredentialId
        },
        { forbiddenNonces: [R] }
      );
      f();
      const V = W(M.nonce);
      re(V, R) && F("surviving copy nonce did not change during VMK renewal");
      const I = await Da(
        w,
        { kind: "passkey", prfOutput: c, prfSalt: t.oldPrfSalt, credentialId: s },
        { forbiddenNonces: [R, V] }
      );
      f(), x = JSON.stringify({ v: 1, copies: [M, I] }), b = t.oldVaultUserHandle ?? o, t.oldVaultUserHandle || Vi(t, b);
    } else {
      Vi(t, o);
      const R = W(t.authorizingCopy.prf_salt);
      (d.length !== 32 || re(d, R)) && F("1-key replace requires a fresh 32-byte prf_salt"), x = await cp(w, [{ kind: "passkey", prfOutput: c, prfSalt: d, credentialId: s }]), f(), b = o;
    }
    let k = us(x, { rpId: a, vaultUserHandle: b });
    if (t.existingRootMeta) {
      const R = await Go(w, t.existingRootMeta, k, {
        forbiddenNonces: t.oldRootMetaNonce ? [W(t.oldRootMetaNonce)] : void 0
      });
      f(), k = Zo(k, R);
      const M = await Yn(k, w);
      f(), oe(M) !== oe(t.existingRootMeta) && F("replacement metadata did not authenticate");
    }
    v && (h = await Ln(k, {
      kind: "passkey",
      prfOutput: t.authorizingPrfOutput,
      prfSalt: t.oldPrfSalt,
      credentialId: t.oldCredentialId
    }), f(), re(h, w) || F("surviving copy VMK_new self-test failed"), h.fill(0), h = void 0), g = await Ln(k, {
      kind: "passkey",
      prfOutput: c,
      prfSalt: v ? t.oldPrfSalt : d,
      credentialId: s
    }), f(), re(g, w) || F("new copy VMK_new self-test failed"), g.fill(0), g = void 0, gn(k) === gn(t.oldWrapMeta) && F("replace rotation did not produce a new root");
    const { rewrappedRecords: B, rewrappedDigest: U } = await vx(
      m,
      p,
      w,
      t,
      u,
      f
    ), L = await jd(w, {
      rotationId: r,
      serverNonce: i,
      newWrapMeta: k,
      mode: "replace",
      rewrappedDigest: U
    });
    return f(), {
      rotationId: r,
      newWrapMeta: k,
      rewrappedRecords: B,
      rewrappedDigest: U,
      tag1: L,
      provider: l
    };
  } finally {
    w?.fill(0), h?.fill(0), g?.fill(0);
  }
}
async function hg(e) {
  const { rotationId: t, serverNonce: n, vaultUserHandle: r, rpId: i, prfOutput: o, prfSalt: a, now: s } = e, c = e.claimedAttemptId === void 0 && ke?.phase === "authorized" ? ke : null;
  let d = null, l = 0, u = !1, f = !1, p;
  try {
    if (e.claimedAttemptId !== void 0) {
      const k = ke;
      if (!k || k.rotationId !== t || k.phase !== "creating" || k.activeCreateAttemptId !== e.claimedAttemptId)
        throw new y("rotation_session_invalid", "no matching in-progress rotation create attempt", !0);
      st(k, s), d = k, l = e.claimedAttemptId;
    } else {
      if (ke && ke.rotationId === t && ke.phase === "creating")
        throw new Lo();
      const k = io(t, s);
      if (k.pendingCandidate && (Ja(k, k.pendingCandidate.credentialId), Ms(k)), k.createAttemptCount >= kr)
        throw Qt(k, "passkey rotation max retries reached"), new y("passkey_rotate_retries_exhausted", "maximum passkey creation attempts reached");
      k.phase = "creating", k.createAttemptCount += 1, k.lastAttemptId += 1, k.activeCreateAttemptId = k.lastAttemptId, d = k, l = k.lastAttemptId;
    }
    const h = () => bh(d, l, s), g = d.oldVmk;
    se(n, 128, Fi);
    const w = e.createdCredential.credentialId;
    Ir(() => Me(w, 1, 1023)), i !== d.rpId && F("replacement RP mismatch"), (Xi(d.oldCredentialId, w) || d.discardedTargetCredentialId !== void 0 && Xi(d.discardedTargetCredentialId, w)) && F("replacement credential matches an existing credential"), d.existingProviderId !== null && e.existingProviderId !== void 0 && e.existingProviderId !== d.existingProviderId && F("existingProviderId mismatch between authorize and create");
    const m = e.existingProviderId ?? d.existingProviderId;
    if (d.mode === void 0) {
      (e.records !== void 0 || e.existingProviderId !== void 0) && F("legacy rotation does not accept records or existingProviderId"), Vi(d, r);
      const k = d.existingRootMeta, B = { kind: "passkey", prfOutput: o, prfSalt: a, credentialId: w }, U = await cp(g, [B]);
      h();
      let L = us(U, { rpId: i, vaultUserHandle: r });
      if (k) {
        const M = await Go(g, k, L, {
          forbiddenNonces: d.oldRootMetaNonce ? [W(d.oldRootMetaNonce)] : void 0
        });
        h(), L = Zo(L, M);
        const V = await Yn(L, g);
        h(), oe(V) !== oe(k) && F("replacement metadata did not authenticate");
      }
      p = await Ln(L, B), h(), re(p, g) || F("replacement VMK did not authenticate"), p.fill(0), p = void 0;
      const R = await jd(g, { rotationId: t, serverNonce: n, newWrapMeta: L });
      return h(), { rotationId: t, newWrapMeta: L, tag1: R };
    }
    if (!e.createdRegistration)
      throw new y("authorization_result_invalid", "createdRegistration is required for explicit passkey rotation");
    const v = d.mode === "add" || d.mode === "replace" && d.oldCopyCount === 2;
    d.mode === "add" ? (e.records !== void 0 && F("add mode does not accept records"), (!d.oldPrfSalt || !d.authorizingPrfOutput || d.oldCopyCount !== 1) && F("add session state is incomplete"), (a.length !== 32 || !re(a, d.oldPrfSalt)) && F("add passkey must use the existing shared prf_salt")) : v && ((!d.oldPrfSalt || !d.authorizingPrfOutput) && F("2-key replace session state is incomplete"), (a.length !== 32 || !re(a, d.oldPrfSalt)) && F("2-key replace must keep the existing shared prf_salt"));
    const x = iR(e.createdRegistration, w);
    let b = x;
    if (v) {
      if (re(o, d.authorizingPrfOutput))
        throw Ja(d, w), d.createAttemptCount < kr && (d.phase = "authorized", d.activeCreateAttemptId = null, u = !0), new y("passkey_same_store", "second passkey returned identical PRF output");
      try {
        b = LO(m, x, {
          allowLegacyAppleConfirm: !1
        });
      } catch (k) {
        throw k instanceof y && k.code === "passkey_legacy_apple_unconfirmed" ? (h(), d.madePasskey = !0, d.pendingCandidate = {
          attemptId: l,
          rotationId: t,
          serverNonce: n,
          vaultUserHandle: r,
          rpId: i,
          credentialId: w,
          registration: e.createdRegistration,
          prfOutput: o,
          prfSalt: new Uint8Array(a),
          ...e.records !== void 0 ? { records: _l(e.records) } : {},
          provider: x
        }, d.phase = "authorized", d.activeCreateAttemptId = null, u = !0, f = !0, new ox(l)) : (k instanceof y && (k.code === "passkey_same_store_apple" || k.code === "passkey_same_store") && (Ja(d, w), d.createAttemptCount < kr && (d.phase = "authorized", d.activeCreateAttemptId = null, u = !0)), k);
      }
    }
    return await kx({
      session: d,
      attemptId: l,
      rotationId: t,
      serverNonce: n,
      vaultUserHandle: r,
      rpId: i,
      credentialId: w,
      prfOutput: o,
      prfSalt: a,
      ...e.records !== void 0 ? { records: e.records } : {},
      provider: b,
      now: s
    });
  } finally {
    d !== null && d.activeCreateAttemptId === l && !u ? Qt(d, "rotation creation finished") : d === null && c && !u && Qt(c, "rotation creation finished"), p?.fill(0), f || o.fill(0);
  }
}
async function oR(e) {
  const t = e.now ?? Date.now();
  if (ke && ke.rotationId === e.rotationId && ke.phase === "creating")
    throw new Lo();
  const n = io(e.rotationId, t), r = n.pendingCandidate;
  if (!r || r.attemptId !== e.attemptId)
    return null;
  n.pendingCandidate = null, n.phase = "creating", n.lastAttemptId += 1;
  const i = n.lastAttemptId;
  n.activeCreateAttemptId = i;
  try {
    return bh(n, i, t), (Xi(n.oldCredentialId, r.credentialId) || n.discardedTargetCredentialId !== void 0 && Xi(n.discardedTargetCredentialId, r.credentialId)) && F("replacement credential matches an existing credential"), {
      ...await kx({
        session: n,
        attemptId: i,
        rotationId: r.rotationId,
        serverNonce: r.serverNonce,
        vaultUserHandle: r.vaultUserHandle,
        rpId: r.rpId,
        credentialId: r.credentialId,
        prfOutput: r.prfOutput,
        prfSalt: r.prfSalt,
        ...r.records !== void 0 ? { records: r.records } : {},
        provider: r.provider,
        now: t
      }),
      registration: r.registration,
      confirmLegacyNotApple: !0
    };
  } finally {
    r.prfOutput.fill(0), r.prfSalt.fill(0), n.activeCreateAttemptId === i && Qt(n, "legacy apple confirmation finished");
  }
}
async function aR(e) {
  const t = ke?.phase === "authorized" ? ke : null;
  let n, r, i;
  try {
    const o = yx({
      rotationId: e.rotationId,
      records: e.records,
      ...e.sampleRecord !== void 0 ? { sampleRecord: e.sampleRecord } : {},
      ...e.vaultUserHandle !== void 0 ? { vaultUserHandle: e.vaultUserHandle } : {}
    }), a = io(o.rotationId, e.now);
    if (Ms(a), a.mode !== "replace" || a.oldCopyCount !== 2 || !a.authorizingPrfOutput || !a.oldPrfSalt)
      throw new y("rotation_session_invalid", "revoke requires an authorized 2-key replace session");
    a.phase = "revoking";
    const s = a.oldVmk;
    a.protectedCount === 0 ? o.sampleRecord !== void 0 && o.sampleRecord !== null && F("sampleRecord must be null when protectedCount is 0") : o.sampleRecord || F("sampleRecord is required for revoke self-test when protectedCount > 0"), n = ls(), re(n, s) && (n.fill(0), n = ls()), re(n, s) && F("fresh VMK collided with old VMK");
    const c = W(a.authorizingCopyNonce), d = await Da(
      n,
      {
        kind: "passkey",
        prfOutput: a.authorizingPrfOutput,
        prfSalt: a.oldPrfSalt,
        credentialId: a.oldCredentialId
      },
      { forbiddenNonces: [c] }
    );
    st(a, e.now), re(W(d.nonce), c) && F("surviving copy nonce did not change during revoke VMK renewal");
    const l = JSON.stringify({ v: 1, copies: [d] }), u = a.oldVaultUserHandle ?? o.vaultUserHandle;
    let f = u ? us(l, { rpId: a.rpId, vaultUserHandle: u }) : JSON.stringify({ ...Ue(l), rp_id: a.rpId });
    const p = a.oldRootMetaNonce ? W(a.oldRootMetaNonce) : void 0;
    let h, g;
    if (a.existingRootMeta) {
      h = await Go(n, a.existingRootMeta, f, {
        forbiddenNonces: p ? [p] : void 0
      }), st(a, e.now), f = Zo(f, h);
      const x = await Yn(f, n);
      st(a, e.now), oe(x) !== oe(a.existingRootMeta) && F("revoke metadata did not authenticate");
      const b = {
        v: 1,
        copies: [{ ...a.authorizingCopy }],
        ...a.oldRpId !== void 0 ? { rp_id: a.oldRpId } : {},
        ...a.oldVaultUserHandle !== void 0 ? { vault_user_handle: a.oldVaultUserHandle } : {}
      }, k = [
        ...p ? [p] : [],
        W(h.nonce),
        ...o.records.map((L) => W(L.dek_nonce))
      ];
      g = await Go(s, a.existingRootMeta, b, {
        forbiddenNonces: k
      }), st(a, e.now);
      const B = Zo(JSON.stringify(b), g);
      r = await Ln(B, {
        kind: "passkey",
        prfOutput: a.authorizingPrfOutput,
        prfSalt: a.oldPrfSalt,
        credentialId: a.oldCredentialId
      }), st(a, e.now), re(r, s) || F("revoke rollback survivor copy did not unwrap old VMK");
      const U = await Yn(B, r);
      r.fill(0), r = void 0, st(a, e.now), oe(U) !== oe(a.existingRootMeta) && F("revoke rollback metadata did not authenticate");
    }
    r = await Ln(f, {
      kind: "passkey",
      prfOutput: a.authorizingPrfOutput,
      prfSalt: a.oldPrfSalt,
      credentialId: a.oldCredentialId
    }), st(a, e.now), re(r, n) || F("surviving copy revoke VMK_new self-test failed"), r.fill(0), r = void 0, gn(f) === gn(a.oldWrapMeta) && F("revoke did not produce a new root");
    const { rewrappedRecords: w, rewrappedDigest: m } = await vx(
      o.records,
      s,
      n,
      a,
      e.now
    );
    if (a.protectedCount > 0 && o.sampleRecord) {
      const x = o.sampleRecord, b = Ct(x);
      gn(b.vmkWrapMeta) !== gn(a.oldWrapMeta) && F("revoke sampleRecord does not match old root");
      let k;
      x.record_key !== void 0 ? k = o.records.find((L) => L.record_key === x.record_key) : k = o.records.find(
        (L) => Fd(L.name, L.field) === x.name && L.dek_nonce === b.sealed.dek_nonce && L.wrapped_dek === b.sealed.wrapped_dek
      ), k || F("revoke sampleRecord does not match any rewrapped record"), (k.dek_nonce !== b.sealed.dek_nonce || k.wrapped_dek !== b.sealed.wrapped_dek || Fd(k.name, k.field) !== x.name) && F("revoke sampleRecord metadata mismatch");
      const B = w.find((L) => L.record_key === k.record_key);
      B || F("revoke rewrapped record missing for sampleRecord");
      const U = _n(x.name, b.recordMetadata);
      i = await Yt(
        {
          ciphertext: x.ciphertext,
          nonce: x.nonce,
          dek_nonce: B.dek_nonce,
          wrapped_dek: B.wrapped_dek
        },
        n,
        U
      ), st(a, e.now), i.fill(0), i = void 0;
    }
    const { rollbackClearCommitment: v } = await mE(n, f);
    return st(a, e.now), {
      rotation_id: a.rotationId,
      new_wrap_meta: f,
      rewrapped_records: w,
      rewrapped_digest: m,
      rollback_clear_commitment: v,
      ...g ? { rollback_root_meta: g } : {}
    };
  } finally {
    t && Qt(t, "rotation revoke finished"), i?.fill(0), r?.fill(0), n?.fill(0);
  }
}
async function sR(e) {
  if (zo())
    throw new y("rotation_fresh_sandbox_required", "verify in a fresh sandbox");
  const t = ca, { context: n, stagedNewWrapMeta: r, sampleRecord: i } = gh({
    context: e.context,
    stagedNewWrapMeta: e.stagedNewWrapMeta,
    sampleRecord: e.sampleRecord
  }, wx(e.context), e.now), o = gx(e.assertion, n, n.factor.credentialId), a = () => {
    if (t !== ca) throw new y("authorization_cancelled", "rotation verification cancelled", !0);
    yh(Date.parse(n.expiresAt), e.now);
  }, s = new Uint8Array(e.prfOutput);
  let c, d;
  try {
    if (c = await Ln(r, { kind: "passkey", prfOutput: s, prfSalt: e.prfSalt, ...Zi(o) }), a(), await mx(n, r, c), a(), i !== null) {
      const w = Ct(i), m = _n(i.name, w.recordMetadata);
      if (n.mode === "replace") {
        d = await Yt(w.sealed, c, m);
        try {
          a();
        } finally {
          d.fill(0), d = void 0;
        }
      } else {
        const v = await fp(w.sealed, c, m);
        try {
          a();
        } finally {
          v.fill(0);
        }
      }
    }
    const { rotationId: l, challengeId: u, serverNonce: f, mode: p, rewrappedDigest: h } = n, g = await jd(c, {
      rotationId: l,
      serverNonce: f,
      newWrapMeta: r,
      ...p !== void 0 ? { mode: p } : {},
      ...h !== void 0 ? { rewrappedDigest: h } : {}
    });
    return a(), { rotationId: l, challengeId: u, assertion: o, tag2: g };
  } finally {
    d?.fill(0), c?.fill(0), s.fill(0);
  }
}
function Zc(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new y("invalid_payload", "reveal material must be an object");
  return e;
}
function Tc(e) {
  if (typeof e != "string" || e.length === 0) throw new y("invalid_payload", "reveal material requires nonempty strings");
  return e;
}
function Vd(e) {
  return e && typeof e == "object" && (Object.values(e).forEach(Vd), Object.freeze(e)), e;
}
function cR(e) {
  const t = { ciphertext: e.ciphertext, nonce: e.nonce, wrap_meta: e.wrap_meta };
  return on(t), X(ce(new TextEncoder().encode(oe(t))));
}
function xx(e) {
  Op({ context: e.context, expectedPurpose: "reveal", secret: { name: e.material.name, kind: "static" } });
  const t = e.context.release, n = t?.envelopeHash;
  if (!t || t.name !== e.material.name || !n || typeof n != "object" || Array.isArray(n))
    throw new y("invalid_reveal_binding", "reveal approval does not bind this envelope");
  const r = n;
  if (Object.keys(r).length !== 2 || r.alg !== "sha256" || typeof r.digest != "string" || !/^[0-9a-f]{64}$/.test(r.digest) || r.digest !== cR(e.material.envelope))
    throw new y("invalid_reveal_binding", "reveal approval does not bind this envelope");
}
const dR = /* @__PURE__ */ new Set(["material", "context", "fieldType"]), lR = /* @__PURE__ */ new Set(["name", "envelope", "kind"]), uR = /* @__PURE__ */ new Set(["ciphertext", "nonce", "wrap_meta"]);
function mu(e, t, n) {
  for (const r of Object.keys(e))
    if (!t.has(r)) throw new y("invalid_payload", `${n} has unknown fields`);
}
function fR(e) {
  on(e);
  const t = Zc(structuredClone(e));
  mu(t, dR, "reveal request");
  const n = Zc(t.material);
  if (mu(n, lR, "reveal material"), n.kind !== void 0 && n.kind !== null && n.kind !== "static")
    throw new y("invalid_payload", "reveal material kind must be static");
  const r = Zc(n.envelope);
  mu(r, uR, "reveal envelope");
  let i;
  if (t.fieldType !== void 0) {
    if (t.fieldType !== "secret" && t.fieldType !== "totp")
      throw new y("invalid_payload", "reveal fieldType must be secret or totp");
    i = t.fieldType;
  }
  const o = Vd({
    material: { name: Tc(n.name), envelope: {
      ciphertext: Tc(r.ciphertext),
      nonce: Tc(r.nonce),
      wrap_meta: Tc(r.wrap_meta)
    } },
    context: Tp(t.context),
    ...i !== void 0 ? { fieldType: i } : {}
  });
  return xx(o), o;
}
const kf = 128, pR = /^[A-Za-z_][A-Za-z0-9_]*$/, Sx = /^[a-z][a-z0-9_]{0,63}$/;
function hR(e) {
  const t = e.indexOf("."), n = t < 0 ? e : e.slice(0, t), r = t < 0 ? null : e.slice(t + 1);
  if (!pR.test(n) || r !== null && !Sx.test(r))
    throw new y("invalid_payload", "reveal record name is invalid");
  return { secret: n, field: r };
}
function yR(e) {
  on(e);
  const t = Zc(e), n = !Object.hasOwn(t, "items");
  if (!n) {
    for (const c of Object.keys(t))
      if (c !== "items" && c !== "defaultFieldLabel") throw new y("invalid_payload", "reveal request has unknown fields");
  }
  const r = n ? [t] : t.items;
  if (!Array.isArray(r) || r.length < 1 || r.length > kf)
    throw new y("invalid_payload", `reveal items must hold 1 to ${kf} fields`);
  const i = n ? void 0 : t.defaultFieldLabel;
  if (i !== void 0 && (typeof i != "string" || !Sx.test(i)))
    throw new y("invalid_payload", "reveal defaultFieldLabel is invalid");
  const o = /* @__PURE__ */ new Set();
  let a;
  const s = r.map((c) => {
    const d = fR(c), l = hR(d.material.name);
    if (a !== void 0 && l.secret !== a) throw new y("invalid_payload", "reveal items must belong to one secret");
    if (o.has(d.material.name)) throw new y("invalid_payload", "reveal items must be distinct fields");
    return a = l.secret, o.add(d.material.name), Vd({ ...d, field: l.field });
  });
  return Vd({ secret: a, items: s, ...i !== void 0 ? { defaultFieldLabel: i } : {} });
}
const yg = 30, wg = 6, gg = 300, wR = 512, gR = 4096;
function mR(e) {
  const t = e.trim().toUpperCase();
  if (t === "SHA1" || t === "SHA-1") return "SHA-1";
  if (t === "SHA256" || t === "SHA-256") return "SHA-256";
  if (t === "SHA512" || t === "SHA-512") return "SHA-512";
  throw new Error("unsupported TOTP algorithm");
}
function bR(e) {
  return e >= 65 && e <= 90 ? e - 65 : e >= 97 && e <= 122 ? e - 97 : e >= 50 && e <= 55 ? e - 50 + 26 : -1;
}
function mg(e) {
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
      const u = bR(l);
      if (u < 0) throw new Error("invalid Base32 character in TOTP secret");
      t.push(u);
    }
    if (t.length === 0) throw new Error("TOTP Base32 secret is empty");
    const r = t.length % 8;
    if (r === 1 || r === 3 || r === 6) throw new Error("invalid Base32 length");
    const i = Math.floor(t.length * 5 / 8);
    if (i === 0) throw new Error("TOTP Base32 secret decoded to zero bytes");
    if (i > wR) throw new Error("TOTP secret exceeds maximum length");
    const o = new Uint8Array(i);
    let a = 0, s = 0, c = 0;
    for (let d = 0; d < t.length; d += 1)
      s = s << 5 | t[d], c += 5, c >= 8 && (c -= 8, o[a++] = s >>> c & 255);
    return o.subarray(0, a);
  } finally {
    t.fill(0);
  }
}
function vR(e) {
  if (e.length > gR) throw new Error("TOTP seed input exceeds maximum length");
  const t = e.trim();
  if (!t) throw new Error("TOTP seed input is empty");
  if (t.slice(0, 10).toLowerCase() === "otpauth://") {
    const n = t.slice(10), r = n.indexOf("?");
    if (r < 0) throw new Error("otpauth URI is missing query parameters");
    if (n.slice(0, r).split("/")[0]?.toLowerCase() !== "totp") throw new Error("only otpauth://totp URIs are supported");
    const o = n.indexOf("#", r + 1), a = o >= 0 ? n.slice(r + 1, o) : n.slice(r + 1), s = new URLSearchParams(a), c = s.get("secret");
    if (!c) throw new Error("otpauth URI is missing secret parameter");
    const d = s.get("algorithm"), l = d && d.trim() ? mR(d) : "SHA-1", u = s.get("digits");
    let f = wg;
    if (u !== null && u.trim() !== "") {
      const g = Number(u.trim());
      if (g !== 6 && g !== 8) throw new Error("TOTP digits must be 6 or 8");
      f = g;
    }
    const p = s.get("period");
    let h = yg;
    if (p !== null && p.trim() !== "") {
      const g = Number(p.trim());
      if (!Number.isInteger(g) || g < 1 || g > gg)
        throw new Error(`TOTP period must be between 1 and ${gg} seconds`);
      h = g;
    }
    return {
      secret: mg(c),
      algorithm: l,
      digits: f,
      period: h
    };
  }
  return {
    secret: mg(t),
    algorithm: "SHA-1",
    digits: wg,
    period: yg
  };
}
function kR(e) {
  e?.secret.fill(0);
}
function xR(e) {
  const t = Math.floor(e.length / 2);
  return t > 0 ? `${e.slice(0, t)} ${e.slice(t)}` : e;
}
async function bu(e, t) {
  if (!Number.isFinite(t) || t < 0)
    throw new Error("TOTP timestamp must be a non-negative finite number");
  const n = Math.floor(t), r = BigInt(Math.floor(n / e.period)), i = new ArrayBuffer(8);
  new DataView(i).setBigUint64(0, r, !1);
  const o = new Uint8Array(e.secret.byteLength);
  o.set(e.secret);
  let a;
  try {
    const s = await crypto.subtle.importKey(
      "raw",
      o,
      { name: "HMAC", hash: { name: e.algorithm } },
      !1,
      ["sign"]
    ), c = await crypto.subtle.sign("HMAC", s, i);
    a = new Uint8Array(c);
    const d = a[a.length - 1] & 15, l = (a[d] & 127) << 24 | (a[d + 1] & 255) << 16 | (a[d + 2] & 255) << 8 | a[d + 3] & 255, u = 10 ** e.digits, f = String((l >>> 0) % u).padStart(e.digits, "0"), p = e.period - n % e.period;
    return {
      code: f,
      period: e.period,
      remainingSeconds: p,
      expiresAtUnix: n + p
    };
  } finally {
    o.fill(0), a?.fill(0);
  }
}
const SR = "••••••••";
function Oc(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function _R(e) {
  return xt(async (t) => {
    const n = [], r = [], i = [];
    try {
      if (t.aborted) throw Oc(t);
      if (e.abortSignal?.aborted) throw Oc(e.abortSignal);
      const o = e.rows.length === 1, a = e.rows.length > 0 && e.rows.every((v) => v.fieldType === "totp"), s = dn(
        a ? "plaintext.totpTitle" : "plaintext.title",
        Ce(e.name),
        a ? "plaintext.totpBody" : "plaintext.body"
      ), c = document.createElement("div");
      c.className = "secret-rows";
      const d = Bd();
      d.classList.add("secret-status"), d.setAttribute("role", "status");
      const l = (v) => {
        if (v === null) {
          d.textContent = "";
          return;
        }
        ie(d, v);
      }, u = e.clipboard ?? ((v) => navigator.clipboard.writeText(v)), f = [];
      let p = !1, h = !1;
      const g = /* @__PURE__ */ new Set(), w = (v) => new TextDecoder().decode(v.value);
      for (const v of e.rows) {
        const x = document.createElement("div");
        x.className = "secret-row";
        const b = v.label ?? te("plaintext.valueLabel"), k = document.createElement("span");
        k.className = "secret-row-label", k.textContent = b;
        const B = document.createElement("div");
        if (B.className = "secret-row-actions", v.fieldType === "totp") {
          const I = document.createElement("div");
          I.className = "secret-row-totp";
          let E = null;
          try {
            E = vR(w(v)), n.push(E);
          } catch {
            E = null;
          } finally {
            v.value.fill(0);
          }
          const _ = vt("plaintext.copy");
          if (_.classList.add("secondary", "secret-row-button"), _.setAttribute("aria-label", te("plaintext.copyRow", { label: b })), E) {
            const A = E, O = document.createElement("span");
            O.className = "secret-row-totp-code";
            const H = document.createElement("span");
            H.className = "secret-row-totp-timer", I.append(O, H);
            let P = null, S = null, T = null, C = null, K = "", N = -1;
            i.push(() => {
              P = null, S = null, T = null, C = null;
            });
            const $ = (D) => {
              const j = Math.floor(D / A.period);
              return P && P.counter === j && D < P.expiresAtUnix ? P : S && S.counter === j && D < S.expiresAtUnix ? (P = S, S = null, P) : null;
            }, z = (D, j) => {
              if (p) return;
              D.code !== K && (K = D.code, O.textContent = xR(D.code));
              const G = Math.max(1, D.expiresAtUnix - j);
              G !== N && (N = G, H.textContent = te("plaintext.totpCountdown", { seconds: G }), G <= 5 ? H.classList.add("secret-row-totp-timer-urgent") : H.classList.remove("secret-row-totp-timer-urgent"));
              const Y = D.counter + 1;
              !S && C !== Y && (C = Y, bu(A, D.expiresAtUnix).then(
                (ee) => {
                  p || (S = { counter: Y, code: ee.code, expiresAtUnix: ee.expiresAtUnix });
                },
                () => {
                  C === Y && (C = null);
                }
              ));
            }, q = () => {
              if (p) return;
              const D = Math.floor(Date.now() / 1e3), j = $(D);
              if (j) {
                z(j, D);
                return;
              }
              const G = Math.floor(D / A.period);
              T !== G && (T = G, bu(A, D).then((Y) => {
                p || (P = { counter: G, code: Y.code, expiresAtUnix: Y.expiresAtUnix }, S = null, C = null, z(P, Math.floor(Date.now() / 1e3)));
              }, () => {
                p || (T === G && (T = null), O.textContent = "", H.textContent = te("plaintext.totpInvalid"));
              }));
            };
            q(), r.push(setInterval(q, 500));
            let Z = !v.prepareCopy;
            f.push({ node: _, reset: () => {
              ie(_, "plaintext.copy"), _.setAttribute("aria-label", te("plaintext.copyRow", { label: b }));
            } }), _.addEventListener("click", () => {
              if (p || h) return;
              h = !0, _.disabled = !0;
              const D = new AbortController();
              g.add(D);
              const j = () => {
                if (!(D.signal.aborted || p)) {
                  v.prepareCopy && (Z = !1);
                  for (const Y of f) Y.reset();
                  ie(_, "plaintext.copied"), _.setAttribute("aria-label", te("plaintext.copiedRow", { label: b })), l(null);
                }
              };
              let G;
              if (v.prepareCopy && !Z)
                G = v.prepareCopy(D.signal).then(() => {
                  D.signal.aborted || p || (Z = !0, l(o ? "plaintext.copyReady" : Fe("plaintext.copyReadyRow", { label: b })));
                });
              else {
                const Y = $(Math.floor(Date.now() / 1e3));
                Y ? G = u(Y.code).then(j) : G = bu(A, Math.floor(Date.now() / 1e3)).then((ee) => {
                  if (!(D.signal.aborted || p))
                    return u(ee.code);
                }).then(j);
              }
              G.then(
                () => {
                },
                () => {
                  !D.signal.aborted && !p && l("plaintext.copyFailed");
                }
              ).finally(() => {
                g.delete(D), h = !1, p || (_.disabled = !1);
              });
            });
          } else {
            const A = document.createElement("span");
            A.className = "secret-row-totp-invalid", A.textContent = te("plaintext.totpInvalid"), I.append(A), _.disabled = !0;
          }
          B.append(_), x.append(k, I, B), c.append(x);
          continue;
        }
        const U = document.createElement("pre");
        U.className = "secret-row-value plaintext";
        let L = o;
        const R = () => {
          if (U.textContent = "", L) {
            U.textContent = w(v), U.classList.remove("secret-row-hidden");
            return;
          }
          const I = document.createElement("span");
          I.setAttribute("aria-hidden", "true"), I.textContent = SR;
          const E = document.createElement("span");
          E.className = "secret-row-spoken", E.textContent = te("plaintext.hiddenValue"), U.append(I, E), U.classList.add("secret-row-hidden");
        };
        if (R(), !o) {
          const I = vt("plaintext.show");
          I.classList.add("secondary", "secret-row-button"), I.setAttribute("aria-label", te("plaintext.showRow", { label: b })), I.addEventListener("click", () => {
            p || (L = !L, R(), ie(I, L ? "plaintext.hide" : "plaintext.show"), I.setAttribute("aria-label", te(L ? "plaintext.hideRow" : "plaintext.showRow", { label: b })));
          }), B.append(I);
        }
        const M = vt("plaintext.copy");
        M.classList.add("secondary", "secret-row-button"), M.setAttribute("aria-label", te("plaintext.copyRow", { label: b }));
        let V = !v.prepareCopy;
        f.push({ node: M, reset: () => {
          ie(M, "plaintext.copy"), M.setAttribute("aria-label", te("plaintext.copyRow", { label: b }));
        } }), M.addEventListener("click", () => {
          if (p || h) return;
          h = !0, M.disabled = !0;
          const I = new AbortController();
          g.add(I), (v.prepareCopy && !V ? v.prepareCopy(I.signal).then(() => {
            I.signal.aborted || p || (V = !0, l(o ? "plaintext.copyReady" : Fe("plaintext.copyReadyRow", { label: b })));
          }) : u(w(v)).then(() => {
            if (!(I.signal.aborted || p)) {
              v.prepareCopy && (V = !1);
              for (const _ of f) _.reset();
              ie(M, "plaintext.copied"), M.setAttribute("aria-label", te("plaintext.copiedRow", { label: b })), l(null);
            }
          })).then(
            () => {
            },
            () => {
              !I.signal.aborted && !p && l("plaintext.copyFailed");
            }
          ).finally(() => {
            g.delete(I), h = !1, p || (M.disabled = !1);
          });
        }), B.append(M), x.append(k, U, B), c.append(x);
      }
      const m = vt("common.done");
      fe(s.card, c), fe(s.card, d), fe(s.card, m), await new Promise((v, x) => {
        const b = (U) => {
          if (!p) {
            p = !0;
            for (const L of g) L.abort(new Error("operation-superseded"));
            t.removeEventListener("abort", k), e.abortSignal?.removeEventListener("abort", B), U();
          }
        }, k = () => b(() => x(Oc(t))), B = () => b(() => x(Oc(e.abortSignal)));
        t.addEventListener("abort", k, { once: !0 }), e.abortSignal?.addEventListener("abort", B, { once: !0 }), m.addEventListener("click", () => b(v), { once: !0 });
      });
    } finally {
      for (const o of r) clearInterval(o);
      for (const o of i) o();
      for (const o of n) kR(o);
      for (const o of e.rows) o.value.fill(0);
      gl();
    }
  });
}
function _x(e) {
  const t = yd(e);
  if (t.v !== 1 || !Array.isArray(t.copies) || t.copies.length === 0 || ["record_meta", "dek_nonce", "wrapped_dek"].some((n) => Object.hasOwn(t, n)) || t.scheme !== void 0 && t.scheme !== "machine-aesgcm-v1") throw new Error("protected HD requires an existing base/root wrap");
  for (const n of t.copies) {
    const r = mn(n);
    if (r.kind !== "passkey" || r.kdf !== "webauthn-prf-hkdf-sha256" || r.credential_id !== void 0 && (typeof r.credential_id != "string" || r.credential_id.length === 0)) throw new Error("invalid protected HD passkey copy");
    Ri(r.prf_salt, [32]), Ri(r.nonce, [12]), Ri(r.wrapped, [48]);
  }
  return e;
}
function bg(e) {
  const t = yd(e);
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return oe(t);
}
function Ax(e, t, n) {
  const r = mn(e);
  Mn(r, ["envelope", "accounts", "expectedAccount0"]);
  const i = mn(r.envelope);
  if (Mn(i, ["ciphertext", "nonce", "wrap_meta"]), typeof i.ciphertext != "string" || typeof i.nonce != "string" || typeof i.wrap_meta != "string") throw new Error("invalid protected HD envelope");
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(t)) throw new Error("invalid protected HD name");
  const o = i, a = Ct(o);
  if (a.recordMetadata?.kind !== "hd-seed" || bg(o.wrap_meta) !== bg(n)) throw new Error("protected HD result root mismatch");
  const s = eo({ kind: "hd-seed", profile: Wo, accounts: r.accounts });
  if (oe(s) !== oe(a.recordMetadata)) throw new Error("protected HD result table mismatch");
  const c = mn(r.expectedAccount0);
  Mn(c, ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"]);
  const d = il(s.accounts[0]);
  if (oe(c) !== oe(d)) throw new Error("protected HD result account0 mismatch");
  return { envelope: { ...o }, accounts: s.accounts, expectedAccount0: d };
}
async function AR(e) {
  e.assertCurrent(), _x(e.wrapMeta);
  const t = Vb(e.words, e.passphrase);
  let n, r, i;
  try {
    const o = is(t.seed);
    e.assertCurrent();
    const a = { kind: "hd-seed", profile: Wo, accounts: o }, s = _n(e.name, a);
    n = WA(t);
    const c = await zi(n, e.vmk, s);
    e.assertCurrent();
    const l = { envelope: Ni(c, e.wrapMeta, s), accounts: o, expectedAccount0: il(o[0]) };
    r = await Yt(c, e.vmk, s), e.assertCurrent(), i = Db(r);
    const u = (p, h) => p.length === h.length && p.every((g, w) => g === h[w]);
    if (!u(i.entropy, t.entropy) || !u(i.seed, t.seed) || i.passphraseRequired !== t.passphraseRequired || oe(is(i.seed)) !== oe(o)) throw new Error("protected HD creation reopen mismatch");
    const f = Ax(l, e.name, e.wrapMeta);
    return e.assertCurrent(), f;
  } finally {
    n?.fill(0), r?.fill(0), zu(i), zu(t);
  }
}
const Ex = 21e5;
function Ix(e) {
  try {
    const t = mn(e);
    if (Mn(t, ["name", "mode", "wrapMeta"]), typeof t.name != "string" || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(t.name) || t.mode !== "create" && t.mode !== "import") throw new Error("invalid protected HD name/mode");
    return { name: t.name, mode: t.mode, wrapMeta: _x(t.wrapMeta) };
  } catch {
    throw new y("invalid_payload", "sealHdWallet requires only name, create/import mode and an existing base root");
  }
}
function Ji(e) {
  const t = e.deadlineAt - Date.now();
  if (!Number.isSafeInteger(e.deadlineAt) || t <= 0 || t > Ex) throw new y("authorization_window_timeout", "protected HD window expired", !0);
  return t;
}
function ER(e) {
  const t = mn(e);
  if (Mn(t, ["kind", "name", "mode", "wrapMeta", "deadlineAt"]), t.kind !== "protected-hd-wallet" || typeof t.deadlineAt != "number") throw new y("invalid_payload", "invalid protected HD window request");
  const r = { ...Ix({ name: t.name, mode: t.mode, wrapMeta: t.wrapMeta }), kind: "protected-hd-wallet", deadlineAt: t.deadlineAt };
  return Ji(r), Object.freeze(r);
}
function Wd(e, t) {
  try {
    const n = mn(e);
    if (Mn(n, ["kind", "envelope", "accounts", "expectedAccount0"]), n.kind !== "sealed-hd-wallet") throw new Error("invalid result kind");
    return Ji(t), { kind: "sealed-hd-wallet", ...Ax({ envelope: n.envelope, accounts: n.accounts, expectedAccount0: n.expectedAccount0 }, t.name, t.wrapMeta) };
  } catch (n) {
    throw n instanceof y ? n : new y("authorization_result_invalid", "protected HD result is invalid");
  }
}
async function IR(e, t, n) {
  const r = new AbortController(), i = () => t.reason instanceof Error ? t.reason : new y("authorization_cancelled", "protected HD operation cancelled", !0), o = () => r.abort(i());
  t.addEventListener("abort", o, { once: !0 }), t.aborted && o();
  const a = () => {
    if (r.signal.aborted) throw r.signal.reason;
    Ji(e);
  };
  let s, c;
  const d = (l) => c ? Promise.reject(new y("authorization_result_invalid", "protected HD wallet is already being sealed")) : (c = (async () => {
    let u, f, p, h = [];
    try {
      a(), h = Li(e.wrapMeta);
      const g = await Jo(h, Ze(), r.signal);
      u = g.prfOutput, f = g.prfSalt, a(), p = await Ln(e.wrapMeta, {
        kind: "passkey",
        prfOutput: u,
        prfSalt: f,
        ...g.credentialId ? { credentialId: g.credentialId } : {},
        ...g.uv !== void 0 ? { uv: g.uv } : {},
        ...g.authFlags ? { authFlags: g.authFlags } : {}
      }), a();
      const w = await AR({ name: e.name, words: l.words, passphrase: l.passphrase, vmk: p, wrapMeta: e.wrapMeta, assertCurrent: a });
      if (a(), oe(w.accounts) !== oe(l.reviewedAccounts)) throw new y("authorization_result_invalid", "protected HD reviewed account table changed");
      s = Wd({ kind: "sealed-hd-wallet", ...w }, e);
    } finally {
      u?.fill(0), f?.fill(0), p?.fill(0), h.forEach((g) => g.prfSalt.fill(0)), l.words = "", l.passphrase = "", l.reviewedAccounts = [];
    }
  })(), c);
  try {
    if (a(), await n(e, r.signal, d), c && await c, a(), !s) throw new y("authorization_result_invalid", "protected HD wallet was not sealed");
    return Wd(s, e);
  } catch (l) {
    throw r.abort(l), c && await c.catch(() => {
    }), l;
  } finally {
    t.removeEventListener("abort", o);
  }
}
const PR = [12, 15, 18, 21, 24];
function xf(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean);
}
const CR = new Set(fa);
function TR(e, t = 3) {
  for (let n = Math.min(4, e.length); n >= 1; n -= 1) {
    const r = e.slice(0, n), i = fa.filter((o) => o.startsWith(r));
    if (i.length > 0) return i.slice(0, t);
  }
  return [];
}
function vg(e) {
  const t = xf(e);
  if (t.length === 0) return { ok: !1, reason: "empty" };
  const n = t.findIndex((r) => !CR.has(r));
  return n >= 0 ? { ok: !1, reason: "unknown-word", position: n + 1, word: t[n], suggestions: TR(t[n]) } : PR.includes(t.length) ? DA(t.join(" "), fa) ? { ok: !0, words: t } : { ok: !1, reason: "checksum" } : { ok: !1, reason: "count", count: t.length };
}
function OR(e, t = Math.random) {
  const n = /* @__PURE__ */ new Set();
  for (; n.size < 3; ) n.add(1 + Math.floor(t() * e.length));
  const r = [...n].sort((c, d) => c - d), i = new Set(r.map((c) => e[c - 1])), o = new Set(i), a = (c) => {
    const d = c.filter((u) => !o.has(u));
    if (d.length === 0) return null;
    const l = d[Math.floor(t() * d.length)];
    return o.add(l), l;
  }, s = [...new Set(e)];
  return r.map((c) => {
    const d = e[c - 1], l = [];
    for (; l.length < 2; ) l.push(a(s) ?? a(fa));
    const u = [d, ...l];
    for (let f = u.length - 1; f > 0; f -= 1) {
      const p = Math.floor(t() * (f + 1));
      [u[f], u[p]] = [u[p], u[f]];
    }
    return { position: c, options: u, answer: d };
  });
}
const kg = (e, t) => e.every((n) => t[n.position] === n.answer);
async function RR(e, t) {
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
function BR() {
  const e = new Uint32Array(1);
  return crypto.getRandomValues(e), e[0] / 2 ** 32;
}
function KR(e, t = BR) {
  return OR(e, t);
}
function ae(e, t, n) {
  const r = document.createElement(e);
  return r.className = `${t} dynamic`, n !== void 0 && ie(r, n), r;
}
function Px(e) {
  const t = document.createElement(e);
  return t.className = e === "textarea" ? "field textarea" : "field", t.setAttribute("autocomplete", "off"), t.setAttribute("autocapitalize", "off"), t.setAttribute("autocorrect", "off"), t.setAttribute("spellcheck", "false"), t instanceof HTMLInputElement && (t.type = "password"), t;
}
const qd = "http://www.w3.org/2000/svg", $R = ["M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0", "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0"], UR = [
  "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
  "M14.084 14.158a3 3 0 0 1-4.242-4.242",
  "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
  "m2 2 20 20"
];
function HR(e) {
  const t = document.createElementNS(qd, "svg"), n = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true"
  };
  for (const [r, i] of Object.entries(n)) t.setAttribute(r, i);
  for (const r of e ? UR : $R) {
    const i = document.createElementNS(qd, "path");
    i.setAttribute("d", r), t.append(i);
  }
  return t;
}
function LR(e) {
  const t = document.createElementNS(qd, "svg");
  for (const [r, i] of Object.entries({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })) t.setAttribute(r, i);
  const n = document.createElementNS(qd, "path");
  return n.setAttribute("d", e ? "m6 9 6 6 6-6" : "m9 18 6-6-6-6"), t.append(n), t;
}
let zR = 0;
function vu(e) {
  const t = ae("div", "hd-field"), n = `hd-passphrase-${++zR}`, r = ae("label", "hd-field-label", e);
  r.htmlFor = n;
  const i = ae("div", "hd-secret-row"), o = Px("input");
  o.id = n;
  const a = document.createElement("button");
  a.type = "button", a.className = "hd-reveal", a.setAttribute("aria-controls", n);
  const s = ae("span", "hd-reveal-label"), c = (d) => {
    o.type = d ? "text" : "password", a.setAttribute("aria-pressed", String(d)), ie(s, d ? "hd.hideValue" : "hd.showValue"), a.textContent = "", a.append(HR(d), s);
  };
  return a.addEventListener("click", () => c(o.type === "password")), c(!1), i.append(o, a), t.append(r, i), { wrap: t, input: o, toggle: a, hide: () => c(!1) };
}
function NR(e, t, n) {
  return t === "" || !n && t.length < e.length ? "hint" : e === t ? "match" : "mismatch";
}
function ko(e, ...t) {
  const n = ae("div", `hd-notice hd-notice-${e}`);
  return n.setAttribute("role", e === "error" ? "alert" : "note"), t.forEach((r, i) => n.append(ae("span", i === 0 && t.length > 1 ? "hd-notice-lead" : "hd-notice-text", r))), n;
}
function ku(e) {
  const t = ae("ol", "hd-stepper");
  return Cx(t, "hd.stepsLabel"), ["hd.stepSetup", "hd.stepBackup", "hd.stepCheck"].forEach((n, r) => {
    const i = r + 1, o = document.createElement("li");
    o.className = i < e ? "done" : i === e ? "current" : "", i === e && o.setAttribute("aria-current", "step");
    const a = document.createElement("span");
    a.className = "hd-step-dot", a.textContent = i < e ? "✓" : String(i);
    const s = document.createElement("span");
    s.className = "hd-step-name", ie(s, n), o.append(a, s), t.append(o);
  }), t;
}
function Cx(e, t) {
  const n = document.createElement("span");
  ie(n, t), e.setAttribute("aria-label", n.textContent ?? "");
}
function xg(e, t, n) {
  const r = ae("div", "hd-fold"), i = document.createElement("button");
  i.type = "button", i.className = "hd-fold-header";
  const o = ae("span", "hd-fold-chevron");
  o.setAttribute("aria-hidden", "true");
  const a = ae("span", "hd-fold-title", e), s = ae("span", "hd-fold-hint");
  i.append(o, a, s);
  const c = ae("div", "hd-fold-body"), d = () => {
    i.setAttribute("aria-expanded", String(n)), o.textContent = "", o.append(LR(n)), c.hidden = !n, s.hidden = n, ie(s, n ? Ce("") : t());
  };
  return i.addEventListener("click", () => {
    n = !n, d();
  }), d(), r.append(i, c), { wrap: r, body: c, refresh: d };
}
function Sg(e, t = {}) {
  const n = ae("ol", "hd-words");
  return Cx(n, "hd.stepBackup"), t.hidden && (n.classList.add("hd-words-hidden"), n.setAttribute("aria-hidden", "true")), e.forEach((r, i) => {
    const o = document.createElement("li");
    t.bad === i && (o.className = "bad");
    const a = document.createElement("span");
    a.className = "hd-word-index", a.textContent = String(i + 1);
    const s = document.createElement("span");
    t.hidden ? ie(s, "hd.hiddenWord") : s.textContent = r, o.append(a, s), n.append(o);
  }), n;
}
function MR(e) {
  const t = il(e), n = ae("div", "hd-addresses"), r = [
    ["hd.reviewEvm", t.eth],
    ["hd.reviewBitcoin", t.btc_taproot],
    ["hd.reviewSolana", t.solana]
  ];
  for (const [i, o] of r) {
    const a = document.createElement("div");
    a.className = "hd-address";
    const s = document.createElement("span");
    s.className = "hd-address-label", ie(s, i);
    const c = document.createElement("span");
    c.className = "hd-address-value", c.textContent = o, a.append(s, c), n.append(a);
  }
  return n;
}
function _g(e, t) {
  const n = Vb(e, t);
  try {
    return is(n.seed);
  } finally {
    zu(n);
  }
}
const DR = 250, FR = (e, t, n) => new Promise((r, i) => {
  const o = [];
  let a = [], s = "", c = "", d = "", l = [], u = {}, f = [], p = !1, h = !1, g = 0;
  const w = () => {
    for (const P of o.splice(0)) P();
  }, m = (P, S) => (w(), g += 1, dn(P, S)), v = (P) => {
    if (!p) {
      p = !0, t.removeEventListener("abort", x), w(), a = [], s = "", c = "", d = "";
      for (const S of l)
        S.answer = "", S.options.fill("");
      l = [], u = {}, f = [], gl(), P();
    }
  }, x = () => v(() => i(t.reason instanceof Error ? t.reason : new Error("operation-cancelled")));
  if (t.aborted) {
    x();
    return;
  }
  t.addEventListener("abort", x, { once: !0 });
  const b = "hd.title", k = Ce(e.name), B = (P, S, T = !1, C = !1) => {
    const K = g;
    P.addEventListener("click", () => {
      if (!(p || K !== g || h && !C))
        try {
          S();
        } catch (N) {
          v(() => i(N));
        }
    }, { once: T });
  }, U = (P, S, T = "input") => {
    const C = g;
    P.addEventListener(T, (K) => {
      if (!(p || C !== g || h))
        try {
          S(K);
        } catch (N) {
          v(() => i(N));
        }
    });
  }, L = (P) => {
    const S = vt(P);
    return S.classList.add("secondary"), S;
  }, R = () => {
    const P = L("common.cancel");
    return B(P, () => v(() => i(new Error("operation-cancelled"))), !0, !0), P;
  }, M = (P) => {
    o.push(() => {
      P.value = "";
    });
  }, V = (P) => {
    o.push(() => {
      P.textContent = "";
    });
  }, I = (P, S, T, C) => {
    if (h) return;
    h = !0;
    for (const N of ["input", "textarea", "button"])
      P.querySelectorAll(N).forEach(($) => {
        $ !== S && ($.disabled = !0);
      });
    ie(T, "hd.working"), n(C).then(() => v(r), (N) => v(() => i(N)));
  }, E = () => {
    const P = () => !!(s || c);
    let S = !1;
    const T = () => NR(s, c, S), C = () => {
      const D = T();
      return D === "mismatch" ? "hd.passphraseMismatch" : D === "match" ? "hd.passphraseMatch" : s !== c ? "hd.passphraseConfirmPending" : "hd.passphraseHint";
    }, K = xg("hd.passphraseTitle", () => s !== c ? C() : P() ? "hd.passphraseSet" : "hd.passphraseFolded", P()), N = vu("hd.passphraseLabel"), $ = vu("hd.passphraseAgain");
    N.input.value = s, $.input.value = c;
    for (const D of [N, $])
      M(D.input), o.push(D.hide);
    const z = ae("p", "hd-hint"), q = () => {
      c === "" && (S = !1);
      const D = T() === "mismatch";
      z.className = `hd-hint dynamic${D ? " hd-error" : T() === "match" ? " hd-ok" : ""}`, z.setAttribute("role", D ? "alert" : "status"), $.input.setAttribute("aria-invalid", String(D)), ie(z, C());
    }, Z = () => {
      S = !0, q();
    };
    return U($.input, Z, "blur"), U($.input, (D) => {
      D.key === "Enter" && Z();
    }, "keydown"), B($.toggle, Z), U($.input, () => {
      S = !1, q();
    }, "focus"), K.body.append(ae("p", "hd-hint", "hd.passphraseBody"), N.wrap, $.wrap, z), { wrap: K.wrap, fields: [N, $], refresh: q };
  }, _ = () => {
    const P = m(b, k);
    fe(P.card, ku(1)), fe(P.card, ae("p", "hd-hint", "hd.generateHint"));
    const S = E(), T = vt("hd.generateCta"), C = () => {
      s = S.fields[0].input.value, c = S.fields[1].input.value, S.refresh(), T.disabled = s !== c;
    };
    S.fields.forEach((K) => U(K.input, C)), S.refresh(), T.disabled = s !== c, B(T, () => {
      if (s === c) {
        if (a.length === 0) {
          const K = new Uint8Array(16);
          try {
            crypto.getRandomValues(K), a = GA(K).split(" ");
          } finally {
            K.fill(0);
          }
        }
        l.length === 0 && (l = KR(a)), A();
      }
    }), fe(P.card, S.wrap), fe(P.card, T), fe(P.card, R());
  }, A = () => {
    const P = m(b, k);
    fe(P.card, ku(2)), fe(P.card, ae("p", "hd-step-title", Fe("hd.backupTitle", { count: a.length }))), fe(P.card, ae("p", "hd-hint", "hd.backupBody"));
    const S = ae("div", "hd-backup");
    V(S);
    let T = !1;
    const C = ($) => {
      S.textContent = "";
      const z = ae("div", "hd-words-frame");
      if (z.append(Sg(a, { hidden: $ })), $) {
        const G = ae("div", "hd-reveal-overlay"), Y = L(Fe("hd.backupShow", { count: a.length }));
        Y.classList.add("hd-inline"), B(Y, () => C(!1)), G.append(Y, ae("span", "hd-reveal-note", "hd.backupScreen")), z.append(G), S.append(z);
        return;
      }
      const q = ae("div", "hd-word-tools"), Z = L(T ? "hd.backupCopied" : "hd.backupCopy");
      Z.classList.add("hd-inline");
      const D = g;
      B(Z, () => {
        RR(a.join(" "), () => !p && D === g).then((G) => {
          !G || p || D !== g || (T = !0, ie(Z, "hd.backupCopied"));
        }, () => {
        });
      });
      const j = L("hd.backupHide");
      j.classList.add("hd-inline"), B(j, () => C(!0)), q.append(Z, j, ae("span", "hd-hint", "hd.backupClipboard")), S.append(z, q);
    };
    C(!0), fe(P.card, S), s && fe(P.card, ko("warning", "hd.passphraseBackupReminder")), fe(P.card, ko("note", "hd.backupAgentNote"));
    const K = L("hd.back");
    B(K, () => {
      u = {}, _();
    }, !0);
    const N = vt("hd.backupDone");
    B(N, () => O(), !0), fe(P.card, N), fe(P.card, K), fe(P.card, R());
  }, O = () => {
    const P = m(b, k);
    f = _g(a.join(" "), s), fe(P.card, ku(3)), fe(P.card, ae("p", "hd-step-title", "hd.checkTitle")), fe(P.card, ae("p", "hd-hint", "hd.checkBody"));
    const S = ae("div", "hd-problem"), T = vt("hd.createCta");
    T.classList.add("hd-gated");
    const C = () => {
      const z = l.find((q) => u[q.position] && u[q.position] !== q.answer);
      S.textContent = "", z && S.append(ko("error", Fe("hd.checkWrong", { position: z.position }), Fe("hd.checkWrongHint", { position: z.position }))), T.disabled = h || !kg(l, u);
    };
    for (const z of l) {
      const q = ae("div", "hd-quiz");
      q.setAttribute("role", "radiogroup");
      const Z = ae("span", "hd-field-label", Fe("hd.checkWord", { position: z.position }));
      Z.id = `hd-quiz-${z.position}`, q.setAttribute("aria-labelledby", Z.id), q.append(Z);
      const D = z.options.map((j) => {
        const G = document.createElement("button");
        return G.type = "button", G.className = "hd-option", G.setAttribute("role", "radio"), G.setAttribute("aria-checked", "false"), G.textContent = j, B(G, () => {
          u = { ...u, [z.position]: j }, D.forEach((Y) => {
            const ee = Y === G;
            Y.setAttribute("aria-checked", String(ee)), Y.classList.remove("selected", "wrong"), ee && Y.classList.add(j === z.answer ? "selected" : "wrong");
          }), C();
        }), G;
      });
      q.append(...D), V(q), fe(P.card, q);
    }
    C();
    const K = Bd(), N = L("hd.checkAgain"), $ = R();
    B(N, () => {
      u = {}, f = [], A();
    }, !0), B(T, () => {
      T.disabled || !kg(l, u) || I(P.card, $, K, { words: a.join(" "), passphrase: s, reviewedAccounts: f });
    }), fe(P.card, S), fe(P.card, ae("p", "hd-hint", "hd.passkeyNote")), fe(P.card, K), fe(P.card, T), fe(P.card, N), fe(P.card, $);
  }, H = () => {
    const P = m(b, k);
    fe(P.card, ae("p", "hd-hint", "hd.importHint"));
    const S = ae("label", "hd-field"), T = ae("span", "hd-field-label", "hd.importLabel"), C = Px("textarea");
    C.rows = 3;
    const K = document.createElement("span");
    ie(K, "hd.importPlaceholder"), C.placeholder = K.textContent ?? "", C.value = d, M(C), S.append(T, C);
    const N = ae("div", "hd-import-words"), $ = ae("div", "hd-import-verdict"), z = ae("div", "hd-import-passphrase"), q = ae("div", "hd-preview");
    for (const De of [N, $, q]) V(De);
    const Z = xg("hd.importPassphrase", () => "hd.importPassphraseFolded", !!s), D = vu("hd.passphraseLabel");
    D.input.value = s, M(D.input), o.push(D.hide), Z.body.append(D.wrap, ae("p", "hd-hint", "hd.importPassphraseHint")), z.append(Z.wrap);
    const j = Bd(), G = vt("hd.importCta"), Y = R();
    G.classList.add("hd-gated");
    let ee = vg(d), Se = null, ot, Mt = 0;
    o.push(() => {
      ot !== void 0 && clearTimeout(ot), ot = void 0, Mt += 1, Se = null;
    });
    const An = () => ee.ok ? { words: jb(ee.words.join(" ")), passphrase: s } : null, er = () => {
      $.textContent = "";
      const De = xf(d);
      if (N.textContent = "", De.length > 0 ? N.append(Sg(De, { bad: !ee.ok && ee.reason === "unknown-word" ? ee.position - 1 : void 0 })) : N.append(ae("p", "hd-hint", "hd.importLocal")), ee.ok)
        $.append(ae("p", "hd-hint hd-ok", Fe("hd.importOk", { count: ee.words.length })));
      else if (ee.reason === "unknown-word") {
        const dt = ko(
          "error",
          Fe("hd.importUnknown", { position: ee.position, word: ee.word }),
          ...ee.suggestions[0] ? [Fe("hd.importDidYouMean", { word: ee.suggestions[0] })] : []
        );
        if (ee.suggestions.length > 0) {
          const Tt = ae("div", "hd-suggestions"), Pr = ee.position;
          for (const va of ee.suggestions) {
            const oo = L(Fe("hd.importUse", { word: va }));
            oo.classList.add("hd-inline"), B(oo, () => {
              d = xf(d).map((Te, Ie) => Ie === Pr - 1 ? va : Te).join(" "), C.value = d, In();
            }), Tt.append(oo);
          }
          dt.append(Tt);
        }
        $.append(dt);
      } else ee.reason === "checksum" ? $.append(ko("error", Fe("hd.importChecksum", { count: De.length }), "hd.importChecksumHint")) : ee.reason === "count" && $.append(ko("error", Fe("hd.importCount", { count: ee.count })));
      z.hidden = !ee.ok;
    }, En = () => {
      q.textContent = "";
      const De = An();
      if (G.disabled = h || !Se || !De || Se.words !== De.words || Se.passphrase !== De.passphrase, !Se || G.disabled) return;
      const dt = ae("div", "hd-preview-box"), Tt = ae("p", "hd-preview-title");
      Tt.append(ae("span", "hd-account-index", Fe("hd.accountIndex", { account: 0 })), ae("span", "", "hd.importPreviewTitle")), dt.append(Tt, MR(Se.accounts[0]), ae("p", "hd-hint", "hd.btcTaprootInfo"), ae("p", "hd-hint", "hd.importPreviewHint")), q.append(dt);
    }, Ds = () => {
      ot !== void 0 && clearTimeout(ot), ot = void 0, Se = null, Mt += 1, En();
      const De = An();
      if (!De) return;
      const dt = Mt, Tt = g;
      ot = setTimeout(() => {
        if (ot = void 0, !(p || Tt !== g || dt !== Mt))
          try {
            const Pr = _g(De.words, De.passphrase);
            if (p || Tt !== g || dt !== Mt) return;
            Se = { ...De, accounts: Pr }, En();
          } catch (Pr) {
            v(() => i(Pr));
          }
      }, DR);
    }, In = () => {
      ee = vg(d), er(), Ds();
    };
    U(C, () => {
      d = C.value, In();
    }), U(D.input, () => {
      s = D.input.value, Ds();
    }), B(G, () => {
      const De = An();
      G.disabled || !De || !Se || Se.words !== De.words || Se.passphrase !== De.passphrase || I(P.card, Y, j, { words: De.words, passphrase: De.passphrase, reviewedAccounts: Se.accounts });
    }), In(), fe(P.card, S), fe(P.card, N), fe(P.card, $), fe(P.card, z), fe(P.card, q), fe(P.card, ae("p", "hd-hint", "hd.passkeyNote")), fe(P.card, j), fe(P.card, G), fe(P.card, Y);
  };
  try {
    e.mode === "create" ? _() : H();
  } catch (P) {
    v(() => i(P));
  }
}), Tx = `avibe-vault-setup:v1:${he.buildHash}:`, jR = `avibe-vault-setup-result:${he.buildHash}:`, VR = `avibe-vault-setup-error:${he.buildHash}:`, WR = 300 * 1e3, lr = 300 * 1e3, Ag = 30 * 1e3, qR = 8 * 1e3, GR = 5 * 1e3, ZR = 1500, xe = new a1();
let Eg = !1;
function YR(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return (t.locale === "en" || t.locale === "zh") && (t.theme === "light" || t.theme === "dark");
}
function Ox(e) {
  if (!YR(e))
    throw new y("invalid_payload", "appearance must include locale and theme");
  return e;
}
function XR(e) {
  return e == null ? null : Ox(e);
}
function Al(e) {
  const t = EI(e.locale);
  document.documentElement.setAttribute("data-theme", e.theme), t && CI();
}
function Rx() {
  const e = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  return { locale: wa(), theme: e };
}
function nn(e) {
  if (typeof e != "object" || e === null)
    throw new y("invalid_payload", "request payload must be an object");
  return e;
}
function Bx(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new y("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function ve(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new y("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function kh(e, t) {
  if (typeof e != "object" || e === null) throw new y("invalid_payload", `${t} must be an object`);
  return e;
}
function JR(e) {
  const t = kh(e, "envelope");
  return {
    ciphertext: ve(t.ciphertext, "envelope.ciphertext"),
    nonce: ve(t.nonce, "envelope.nonce"),
    wrap_meta: ve(t.wrap_meta, "envelope.wrap_meta")
  };
}
function QR(e) {
  const t = kh(e, "material");
  return { name: ve(t.name, "material.name"), envelope: JR(t.envelope) };
}
function e8(e) {
  const t = e == null ? {} : nn(e);
  return { wrapMeta: Bx(t.wrapMeta, "wrapMeta") };
}
function Kx(e) {
  const t = nn(e), n = !!t.existingProtectedVault;
  if (n && t.rootMetadata !== void 0)
    throw new y("invalid_payload", "vault root metadata cannot be replaced during setup");
  const r = t.registrationSurface;
  if (r !== void 0 && r !== "top-level")
    throw new y("invalid_payload", "invalid setup registration surface");
  return {
    vaultUserHandle: ve(t.vaultUserHandle, "vaultUserHandle"),
    displayName: ve(t.displayName, "displayName"),
    existingProtectedVault: n,
    ...r === "top-level" ? { registrationSurface: r } : {},
    authzCreationOptions: t.authzCreationOptions,
    ...t.rootMetadata !== void 0 ? { rootMetadata: t.rootMetadata } : {},
    ...t.policy !== void 0 ? { policy: mp(t.policy) } : {}
  };
}
const xu = /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/;
function El(e) {
  if (e === void 0) return;
  const t = ve(e, "preferredCredentialId");
  let n;
  try {
    n = W(t);
  } catch {
    throw new y("invalid_payload", "preferredCredentialId is invalid");
  }
  if (n.byteLength === 0 || n.byteLength > 1023)
    throw new y("invalid_payload", "preferredCredentialId is invalid");
  return t;
}
function xh(e) {
  if (e === void 0) return;
  const t = nn(e);
  if (!t || Array.isArray(e)) throw new y("invalid_payload", "uiContext must be an object");
  for (const i of Object.keys(t))
    if (i !== "subject" && i !== "keys")
      throw new y("invalid_payload", "uiContext has unknown fields");
  let n;
  if (t.subject !== void 0 && (n = ve(t.subject, "uiContext.subject"), n.length > 256 || xu.test(n)))
    throw new y("invalid_payload", "uiContext.subject is invalid");
  let r;
  if (t.keys !== void 0) {
    if (!Array.isArray(t.keys) || t.keys.length > 2)
      throw new y("invalid_payload", "uiContext.keys must have at most 2 entries");
    r = t.keys.map((i, o) => {
      const a = nn(i);
      if (!a || Array.isArray(i)) throw new y("invalid_payload", `uiContext.keys[${o}] must be an object`);
      for (const u of Object.keys(a))
        if (!["credentialId", "label", "providerId", "createdAt"].includes(u))
          throw new y("invalid_payload", `uiContext.keys[${o}] has unknown fields`);
      const s = a.credentialId !== void 0 ? El(a.credentialId) : void 0;
      let c;
      if (a.label !== void 0 && (c = ve(a.label, `uiContext.keys[${o}].label`), c.length > 128 || xu.test(c)))
        throw new y("invalid_payload", `uiContext.keys[${o}].label is invalid`);
      let d;
      if (a.providerId !== void 0) {
        if (a.providerId !== null && !tx(a.providerId))
          throw new y("invalid_payload", `uiContext.keys[${o}].providerId is invalid`);
        d = a.providerId;
      }
      let l;
      if (a.createdAt !== void 0 && (l = ve(a.createdAt, `uiContext.keys[${o}].createdAt`), l.length > 64 || xu.test(l) || !Number.isFinite(Date.parse(l))))
        throw new y("invalid_payload", `uiContext.keys[${o}].createdAt is invalid`);
      return {
        ...s !== void 0 ? { credentialId: s } : {},
        ...c !== void 0 ? { label: c } : {},
        ...d !== void 0 ? { providerId: d } : {},
        ...l !== void 0 ? { createdAt: l } : {}
      };
    });
  }
  return {
    ...n !== void 0 ? { subject: n } : {},
    ...r !== void 0 ? { keys: r } : {}
  };
}
function Sh(e) {
  if (!e || typeof e != "object" || Array.isArray(e))
    return { cleanPayload: e };
  const t = e;
  if (!Object.hasOwn(t, "preferredCredentialId") && !Object.hasOwn(t, "uiContext"))
    return { cleanPayload: e };
  const n = El(t.preferredCredentialId), r = xh(t.uiContext), i = {};
  for (const [o, a] of Object.entries(t))
    o === "preferredCredentialId" || o === "uiContext" || (i[o] = a);
  return {
    cleanPayload: i,
    ...n !== void 0 ? { preferredCredentialId: n } : {},
    ...r !== void 0 ? { uiContext: r } : {}
  };
}
function t8(e) {
  const t = nn(e), n = El(t.preferredCredentialId), r = xh(t.uiContext);
  return {
    wrapMeta: ve(t.wrapMeta, "wrapMeta"),
    ...t.policy !== void 0 ? { policy: mp(t.policy) } : {},
    ...n !== void 0 ? { preferredCredentialId: n } : {},
    ...r !== void 0 ? { uiContext: r } : {}
  };
}
function n8(e) {
  const t = nn(e);
  if (!Array.isArray(t.items) || t.items.length === 0)
    throw new y("invalid_payload", "approveRelease requires a non-empty items array");
  return { items: t.items.map((n) => L3(n, QR)) };
}
function r8(e) {
  const t = nn(e);
  if (t.operation !== "delete_secret") throw new y("invalid_payload", "deleteAuthzAssertion only supports delete_secret");
  return {
    challengeId: ve(t.challengeId, "challengeId"),
    operation: "delete_secret",
    secretName: ve(t.secretName, "secretName"),
    webauthn: t.webauthn
  };
}
function $x() {
  if (typeof crypto.randomUUID == "function") return crypto.randomUUID();
  const e = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(e, (t) => t.toString(16).padStart(2, "0")).join("");
}
async function Ig(e) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(e)));
}
function i8(e) {
  return new Promise((t, n) => {
    const r = () => {
      n(Le(e));
    };
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function o8(e) {
  for (const t of e)
    if (t.aborted) return Le(t);
  return new Error("operation-superseded");
}
function Jn(e) {
  const t = new AbortController(), n = [], r = (i) => {
    t.signal.aborted || t.abort(Le(i));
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
async function Pg(e) {
  const t = Jn(e.abortSignals);
  try {
    await Promise.race([
      mI(Li(e.wrapMeta), Ze(), e.challenge, t.signal).catch((n) => {
        throw t.signal.aborted ? o8(e.abortSignals) : n;
      }),
      ...e.abortSignals.map((n) => i8(n))
    ]);
  } finally {
    t.cleanup();
  }
}
async function Il(e) {
  let t;
  return await xt(async (n) => {
    const r = async (a, s) => {
      const c = Jn([n, ...e.abortSignal ? [e.abortSignal] : []]);
      try {
        const d = await rn(
          {
            prompt: Cg(e),
            wrapMeta: e.wrapMeta,
            passkey: e.passkey,
            ...e.preferredCredentialId !== void 0 ? { preferredCredentialId: e.preferredCredentialId } : {},
            ...e.uiContext !== void 0 ? { uiContext: e.uiContext } : {}
          },
          c.signal,
          a,
          { onKeepOpen: e.keepOpen, knownTarget: s }
        );
        if (e.passkey === "unlock") {
          if (d.kind !== "unlock") throw new Error("authorization unlock result is missing");
          await Ks({
            wrapMeta: e.wrapMeta,
            currentRpId: Ze(),
            assertion: {
              prfOutput: W(d.prfOutput),
              prfSalt: W(d.prfSalt),
              ...d.credentialId ? { credentialId: d.credentialId } : {},
              ...d.uv !== void 0 ? { uv: d.uv } : {},
              ...d.authFlags ? { authFlags: d.authFlags } : {}
            },
            abortSignal: c.signal,
            ...e.policy ? { policy: e.policy } : {},
            ...e.onUnlocked ? { onCommitted: e.onUnlocked } : {}
          }), d.driftedCopyIndices && d.driftedCopyIndices.length > 0 && (t = d.driftedCopyIndices);
        } else if (d.kind !== "confirmed")
          throw new Error("authorization result is invalid");
      } finally {
        c.cleanup();
      }
    }, i = e.keptWindow;
    if (i?.isOpen())
      try {
        await r(i.id, i.target);
        return;
      } catch (a) {
        if (!_h(a)) throw a;
      }
    const o = e.authorizationWindow?.();
    if (o) {
      await r(o);
      return;
    }
    await We(pf(Cg(e), "common.continue"), n, void 0, r);
  }), t && t.length > 0 ? { driftedCopyIndices: t } : {};
}
function Cg(e) {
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
function a8(e) {
  if ("kind" in e && e.kind === "protected-display")
    return {
      ...e,
      rows: e.rows.map(({ copyChallenge: n, ...r }) => ({ ...r, ...n ? { copyChallenge: Q(n) } : {} }))
    };
  if ("kind" in e) return e;
  const t = I3(e.prompt);
  return mk(t), { ...e, prompt: t };
}
function s8(e) {
  const t = nn(e);
  if (!t) throw new y("invalid_payload", "authorization request must be an object");
  if (t.kind === "protected-hd-wallet") return ER(t);
  if (t.kind === "protected-display") {
    for (const o of Object.keys(t))
      if (!["kind", "name", "rows", "wrapMeta", "notAfter"].includes(o)) throw new y("invalid_payload", "display request has unknown fields");
    if (!Array.isArray(t.rows) || t.rows.length < 1 || t.rows.length > kf)
      throw new y("invalid_payload", "display rows are invalid");
    if (t.notAfter !== void 0 && (typeof t.notAfter != "number" || !Number.isFinite(t.notAfter)))
      throw new y("invalid_payload", "display notAfter is invalid");
    return {
      kind: "protected-display",
      name: ve(t.name, "name"),
      wrapMeta: ve(t.wrapMeta, "wrapMeta"),
      ...t.notAfter !== void 0 ? { notAfter: t.notAfter } : {},
      rows: t.rows.map((o) => {
        const a = kh(o, "row");
        for (const s of Object.keys(a))
          if (!["label", "value", "fieldType", "copyChallenge"].includes(s)) throw new y("invalid_payload", "display row has unknown fields");
        if (typeof a.value != "string") throw new y("invalid_payload", "display value must be a string");
        if (a.fieldType !== void 0 && a.fieldType !== "secret" && a.fieldType !== "totp")
          throw new y("invalid_payload", "display fieldType must be secret or totp");
        return {
          ...a.label !== void 0 ? { label: ve(a.label, "row.label") } : {},
          value: a.value,
          ...a.fieldType !== void 0 ? { fieldType: a.fieldType } : {},
          ...a.copyChallenge !== void 0 ? { copyChallenge: W(ve(a.copyChallenge, "row.copyChallenge")) } : {}
        };
      })
    };
  }
  if (t.kind === "signing-policy-downgrade") {
    const o = Object.hasOwn(t, "prfProbe") ? ["kind", "context", "prfProbe"] : ["kind", "context"];
    if (Object.keys(t).length !== o.length || !o.every((s) => Object.hasOwn(t, s)))
      throw new y("invalid_payload", "policy authorization request has unknown fields");
    const a = Gk(t.context, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    return {
      kind: "signing-policy-downgrade",
      context: a,
      ...Object.hasOwn(t, "prfProbe") ? { prfProbe: xd(t.prfProbe, a.factors.map((s) => s.credentialId)) } : {}
    };
  }
  if (t.kind === "standard-reveal") {
    const o = Object.hasOwn(t, "prfProbe") ? ["kind", "context", "prfProbe"] : ["kind", "context"];
    if (Object.keys(t).length !== o.length || !o.every((s) => Object.hasOwn(t, s)))
      throw new y("invalid_payload", "standard reveal authorization request has unknown fields");
    const a = Yk(t.context, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    return {
      kind: "standard-reveal",
      context: a,
      ...Object.hasOwn(t, "prfProbe") ? { prfProbe: xd(t.prfProbe, a.factors.map((s) => s.credentialId)) } : {}
    };
  }
  if (t.kind === "standard-upgrade") {
    const o = Object.hasOwn(t, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"];
    if (Object.keys(t).length !== o.length || !o.every((a) => Object.hasOwn(t, a)))
      throw new y("invalid_payload", "standard upgrade authorization request has unknown fields");
    return {
      kind: "standard-upgrade",
      context: Qk(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: lg(t.prfUnlock) } : {}
    };
  }
  if (t.kind === "standard-upgrade-key") {
    const o = Object.hasOwn(t, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"];
    if (Object.keys(t).length !== o.length || !o.every((a) => Object.hasOwn(t, a)))
      throw new y("invalid_payload", "standard upgrade key authorization request has unknown fields");
    return {
      kind: "standard-upgrade-key",
      context: Jv(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: lg(t.prfUnlock) } : {}
    };
  }
  if (t.kind === "standard-upgrade-key-verify") {
    if (Object.keys(t).length !== 3 || !Object.hasOwn(t, "context") || !Object.hasOwn(t, "stagedEnvelope"))
      throw new y("invalid_payload", "standard upgrade key verify request has unknown fields");
    const o = Qv(
      { context: t.context, stagedEnvelope: t.stagedEnvelope },
      { origin: window.location.origin, hostname: window.location.hostname }
    );
    return {
      kind: "standard-upgrade-key-verify",
      context: o.context,
      stagedEnvelope: o.stagedEnvelope
    };
  }
  if (t.kind === "passkey-rotate-authorize") {
    const o = ["keepOpen", "existingProviderId", "uiContext", "twoKey"], a = ["kind", "context", "wrapMeta"];
    if (!a.every((c) => Object.hasOwn(t, c)) || Object.keys(t).some((c) => !a.includes(c) && !o.includes(c)))
      throw new y("invalid_payload", "passkey rotate authorize request has unknown fields");
    if (t.keepOpen !== void 0 && t.keepOpen !== !0)
      throw new y("invalid_payload", "passkey rotate keepOpen is invalid");
    if (t.twoKey !== void 0 && t.twoKey !== !0)
      throw new y("invalid_payload", "passkey rotate twoKey is invalid");
    const s = wh(
      {
        context: t.context,
        wrapMeta: t.wrapMeta,
        ...Object.hasOwn(t, "existingProviderId") ? { existingProviderId: t.existingProviderId } : {},
        ...Object.hasOwn(t, "uiContext") ? { uiContext: t.uiContext } : {}
      },
      { origin: window.location.origin, hostname: window.location.hostname }
    );
    return {
      kind: "passkey-rotate-authorize",
      context: s.context,
      wrapMeta: s.wrapMeta,
      ...s.existingProviderId !== void 0 ? { existingProviderId: s.existingProviderId } : {},
      ...s.uiContext ? { uiContext: s.uiContext } : {},
      ...t.twoKey === !0 ? { twoKey: !0 } : {},
      ...t.keepOpen === !0 ? { keepOpen: !0 } : {}
    };
  }
  if (t.kind === "passkey-rotate-create") {
    const o = ["kind", "rotationId", "vaultHost", "vaultUserHandle", "authzRegistrationOptions", "expiresAtMs"], a = ["prfSalt", "mode", "twoKey", "existingProviderId", "uiContext", "rejectedCredentialIds", "retriesRemaining", "interactiveStep2"];
    if (!o.every((f) => Object.hasOwn(t, f)) || Object.keys(t).some((f) => !o.includes(f) && !a.includes(f)))
      throw new y("invalid_payload", "passkey rotate create request has unknown fields");
    const s = ve(t.vaultHost, "vaultHost");
    if (s.length > 256 || /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/.test(s))
      throw new y("invalid_payload", "vaultHost is invalid");
    if (typeof t.expiresAtMs != "number" || !Number.isFinite(t.expiresAtMs))
      throw new y("invalid_payload", "expiresAtMs is invalid");
    if (t.expiresAtMs <= Date.now())
      throw new y("context_expired", "passkey rotation expired", !0);
    if (t.mode !== void 0 && t.mode !== "add" && t.mode !== "replace")
      throw new y("invalid_payload", "passkey rotate mode is invalid");
    if (t.twoKey !== void 0 && t.twoKey !== !0)
      throw new y("invalid_payload", "passkey rotate twoKey is invalid");
    if (t.interactiveStep2 !== void 0 && t.interactiveStep2 !== !0)
      throw new y("invalid_payload", "passkey rotate interactiveStep2 is invalid");
    let c;
    if (Object.hasOwn(t, "retriesRemaining")) {
      if (typeof t.retriesRemaining != "number" || !Number.isInteger(t.retriesRemaining) || t.retriesRemaining < 0 || t.retriesRemaining > kr)
        throw new y("invalid_payload", "retriesRemaining is invalid");
      c = t.retriesRemaining;
    }
    let d;
    if (Object.hasOwn(t, "prfSalt")) {
      d = ve(t.prfSalt, "prfSalt");
      let f;
      try {
        f = W(d);
      } catch {
        throw new y("invalid_payload", "prfSalt is invalid");
      }
      if (f.byteLength !== 32 || Q(f) !== d)
        throw new y("invalid_payload", "prfSalt must be 32 canonical base64 bytes");
    }
    let l;
    if (Object.hasOwn(t, "rejectedCredentialIds")) {
      if (!Array.isArray(t.rejectedCredentialIds) || t.rejectedCredentialIds.length > 10)
        throw new y("invalid_payload", "rejectedCredentialIds is invalid");
      l = t.rejectedCredentialIds.map((f) => {
        const p = ve(f, "rejectedCredentialId"), h = W(p);
        if (h.byteLength === 0 || h.byteLength > 1023 || Q(h) !== p)
          throw new y("invalid_payload", "rejectedCredentialId is invalid");
        return p;
      });
    }
    const u = hx({
      rotationId: t.rotationId,
      serverNonce: "0".repeat(32),
      vaultUserHandle: t.vaultUserHandle,
      authzRegistrationOptions: t.authzRegistrationOptions,
      ...Object.hasOwn(t, "existingProviderId") ? { existingProviderId: t.existingProviderId } : {},
      ...Object.hasOwn(t, "uiContext") ? { uiContext: t.uiContext } : {}
    });
    try {
      Sp({
        rpId: Ze(),
        vaultUserHandle: u.vaultUserHandle,
        displayName: "Avibe Vault",
        authzCreationOptions: u.authzRegistrationOptions
      });
    } catch {
      throw new y("invalid_payload", "passkey rotation registration options are invalid");
    }
    return {
      kind: "passkey-rotate-create",
      rotationId: u.rotationId,
      ...t.mode !== void 0 ? { mode: t.mode } : {},
      ...t.twoKey === !0 ? { twoKey: !0 } : {},
      ...u.existingProviderId !== void 0 ? { existingProviderId: u.existingProviderId } : {},
      ...u.uiContext ? { uiContext: u.uiContext } : {},
      vaultHost: s,
      vaultUserHandle: u.vaultUserHandle,
      authzRegistrationOptions: u.authzRegistrationOptions,
      expiresAtMs: t.expiresAtMs,
      ...d !== void 0 ? { prfSalt: d } : {},
      ...l !== void 0 ? { rejectedCredentialIds: l } : {},
      ...c !== void 0 ? { retriesRemaining: c } : {},
      ...t.interactiveStep2 === !0 ? { interactiveStep2: !0 } : {}
    };
  }
  if (t.kind === "passkey-rotate-verify") {
    const o = ["kind", "context", "stagedNewWrapMeta", "sampleRecord"], a = ["uiContext"];
    if (!o.every((c) => Object.hasOwn(t, c)) || Object.keys(t).some((c) => !o.includes(c) && !a.includes(c)))
      throw new y("invalid_payload", "passkey rotate verify request has unknown fields");
    const s = gh(
      {
        context: t.context,
        stagedNewWrapMeta: t.stagedNewWrapMeta,
        sampleRecord: t.sampleRecord,
        ...Object.hasOwn(t, "uiContext") ? { uiContext: t.uiContext } : {}
      },
      { origin: window.location.origin, hostname: window.location.hostname }
    );
    return {
      kind: "passkey-rotate-verify",
      context: s.context,
      stagedNewWrapMeta: s.stagedNewWrapMeta,
      sampleRecord: s.sampleRecord,
      ...s.uiContext ? { uiContext: s.uiContext } : {}
    };
  }
  if (t.kind !== void 0) throw new y("invalid_payload", "authorization request kind is invalid");
  for (const o of Object.keys(t))
    if (!["prompt", "wrapMeta", "passkey", "keepOpen", "preferredCredentialId", "uiContext"].includes(o))
      throw new y("invalid_payload", "authorization request has unknown fields");
  const n = t.passkey;
  if (n !== "none" && n !== "unlock" && n !== "uv")
    throw new y("invalid_payload", "authorization passkey requirement is invalid");
  if (t.keepOpen !== void 0 && t.keepOpen !== !0) throw new y("invalid_payload", "authorization keepOpen is invalid");
  const r = El(t.preferredCredentialId), i = xh(t.uiContext);
  return mk(t.prompt), {
    prompt: T3(t.prompt),
    wrapMeta: ve(t.wrapMeta, "wrapMeta"),
    passkey: n,
    ...t.keepOpen === !0 ? { keepOpen: !0 } : {},
    ...r !== void 0 ? { preferredCredentialId: r } : {},
    ...i !== void 0 ? { uiContext: i } : {}
  };
}
function c8(e) {
  return Dg("authorize", e, Rx());
}
function Tg(e) {
  if (e.kind !== "unlock" || !Object.hasOwn(e, "prfOutput") || !Object.hasOwn(e, "prfSalt") || Object.keys(e).some((r) => !["kind", "prfOutput", "prfSalt", "credentialId", "uv", "authFlags", "driftedCopyIndices"].includes(r)))
    throw new y("authorization_result_invalid", "authorization result kind is invalid");
  if (e.uv !== void 0 && typeof e.uv != "boolean")
    throw new y("authorization_result_invalid", "authorization result uv is invalid");
  let t;
  if (e.driftedCopyIndices !== void 0) {
    if (!Array.isArray(e.driftedCopyIndices) || e.driftedCopyIndices.length > 16)
      throw new y("authorization_result_invalid", "authorization result driftedCopyIndices is invalid");
    const r = /* @__PURE__ */ new Set();
    for (const i of e.driftedCopyIndices) {
      if (typeof i != "number" || !Number.isInteger(i) || i < 0 || i >= 16)
        throw new y("authorization_result_invalid", "authorization result driftedCopyIndices is invalid");
      r.add(i);
    }
    t = Array.from(r).sort((i, o) => i - o);
  }
  const n = Mg(e.authFlags);
  return {
    kind: "unlock",
    prfOutput: ve(e.prfOutput, "result.prfOutput"),
    prfSalt: ve(e.prfSalt, "result.prfSalt"),
    ...e.credentialId !== void 0 ? { credentialId: ve(e.credentialId, "result.credentialId") } : {},
    ...e.uv !== void 0 ? { uv: e.uv } : {},
    ...n ? { authFlags: n } : {},
    ...t && t.length > 0 ? { driftedCopyIndices: t } : {}
  };
}
function d8(e, t) {
  const n = nn(e);
  if (!n) throw new y("authorization_result_invalid", "authorization result is invalid");
  if ("kind" in t) {
    if (t.kind === "protected-hd-wallet") return Wd(n, t);
    if (t.kind === "protected-display") {
      if (n.kind !== "displayed" || Object.keys(n).length !== 1) throw new y("authorization_result_invalid", "display result is invalid");
      return { kind: "displayed" };
    }
    if (t.kind === "signing-policy-downgrade" || t.kind === "standard-reveal") {
      if (t.prfProbe) {
        if (n.kind !== "assertion" || !Object.hasOwn(n, "assertion") || !Object.hasOwn(n, "prfProbe") || Object.keys(n).length !== 3)
          throw new y("authorization_result_invalid", "authorization result kind is invalid");
        return {
          kind: "assertion",
          assertion: n.assertion,
          prfProbe: gI(n.prfProbe)
        };
      }
      if (n.kind !== "assertion" || !Object.hasOwn(n, "assertion") || Object.keys(n).length !== 2)
        throw new y("authorization_result_invalid", "authorization result kind is invalid");
      return { kind: "assertion", assertion: n.assertion };
    }
    if (t.kind === "standard-upgrade" || t.kind === "standard-upgrade-key") {
      if (t.prfUnlock) {
        if (n.kind !== "standard-upgrade-unlock" || !Object.hasOwn(n, "assertion") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 4)
          throw new y("authorization_result_invalid", "authorization result kind is invalid");
        return {
          kind: "standard-upgrade-unlock",
          assertion: n.assertion,
          prfOutput: ve(n.prfOutput, "result.prfOutput"),
          prfSalt: ve(n.prfSalt, "result.prfSalt")
        };
      }
      if (n.kind !== "assertion" || !Object.hasOwn(n, "assertion") || Object.keys(n).length !== 2)
        throw new y("authorization_result_invalid", "authorization result kind is invalid");
      return { kind: "assertion", assertion: n.assertion };
    }
    if (t.kind === "standard-upgrade-key-verify") return Tg(n);
    if (t.kind === "passkey-rotate-authorize" || t.kind === "passkey-rotate-verify") {
      if (n.kind !== "passkey-rotate-unlock" || !Object.hasOwn(n, "assertion") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 4)
        throw new y("authorization_result_invalid", "authorization result kind is invalid");
      return {
        kind: "passkey-rotate-unlock",
        assertion: n.assertion,
        prfOutput: ve(n.prfOutput, "result.prfOutput"),
        prfSalt: ve(n.prfSalt, "result.prfSalt")
      };
    }
    if (t.kind === "passkey-rotate-create") {
      if (n.kind !== "passkey-rotate-created" || !Object.hasOwn(n, "credentialId") || !Object.hasOwn(n, "registration") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 5 || typeof n.registration != "object" || n.registration === null)
        throw new y("authorization_result_invalid", "authorization result kind is invalid");
      const r = n.prfOutput instanceof Uint8Array ? n.prfOutput : ve(n.prfOutput, "result.prfOutput"), i = n.prfSalt instanceof Uint8Array ? n.prfSalt : ve(n.prfSalt, "result.prfSalt");
      return {
        kind: "passkey-rotate-created",
        credentialId: ve(n.credentialId, "result.credentialId"),
        registration: n.registration,
        prfOutput: r,
        prfSalt: i
      };
    }
    throw new y("authorization_result_invalid", "authorization request kind is invalid");
  }
  return n.kind === "confirmed" ? { kind: "confirmed" } : Tg(n);
}
function rn(e, t, n, r = {}) {
  const { onKeepOpen: i, onExpiredWindow: o, knownTarget: a, onPosted: s, onStep2Message: c } = r;
  Ha(t);
  const d = !!i && (!("kind" in e) || e.kind === "passkey-rotate-authorize"), l = "kind" in e && e.kind === "protected-hd-wallet" ? e : void 0, u = "kind" in e && e.kind === "standard-reveal" ? e : void 0, f = "kind" in e && e.kind === "standard-upgrade" ? e : void 0, p = "kind" in e && e.kind === "standard-upgrade-key" ? e : void 0, h = "kind" in e && e.kind === "standard-upgrade-key-verify" ? e : void 0, g = "kind" in e && e.kind === "passkey-rotate-authorize" ? e : void 0, w = "kind" in e && e.kind === "passkey-rotate-create" ? e : void 0, m = "kind" in e && e.kind === "passkey-rotate-verify" ? e : void 0;
  if (l && Ji(l), u && Fn(u.context), f && vn(f.context), p && ct(p.context.expiresAt), h && ct(h.context.expiresAt, Date.now(), 33e4), g && Zt(g.context.expiresAt), w && (!Number.isFinite(w.expiresAtMs) || w.expiresAtMs <= Date.now()))
    throw new y("context_expired", "passkey rotation expired", !0);
  m && Zt(m.context.expiresAt);
  const v = n ?? $x(), x = `avibe-vault-authorization-${v}`;
  return new Promise((b, k) => {
    let B = null, U = !1, L = null, R = null, M = null, V = null;
    const I = (S) => {
      if (!(w && w.interactiveStep2 && B && !B.closed)) return !1;
      const T = w.mode ?? "replace";
      try {
        B.postMessage(
          {
            type: "passkey-rotate-step2-expired",
            build: he,
            id: v,
            outcome: "unknown",
            flow: T
          },
          window.location.origin
        );
      } catch {
      }
      const C = B, K = {
        id: v,
        target: C,
        isOpen: () => !C.closed,
        dismiss: () => {
          try {
            C.closed || C.postMessage(
              { type: "authorization-dismiss", build: he, id: v },
              window.location.origin
            );
          } catch {
          }
        }
      };
      return P(() => {
        o?.(K), k(
          new y(
            "passkey_rotate_expired",
            "passkey rotation expired",
            !0,
            void 0,
            typeof S == "boolean" ? { madePasskey: S } : void 0
          )
        );
      }, !0), !0;
    }, E = () => {
      const S = Le(t);
      S instanceof y && (S.code === "passkey_rotate_expired" || S.code === "context_expired") && I(S.madePasskey) || P(() => k(S));
    }, _ = () => P(() => k(new y("authorization_cancelled", "requesting sandbox was unloaded", !0))), A = () => new y("authorization_window_closed", "authorization window was closed", !0), O = (S) => {
      B = S, R = setInterval(() => {
        !S.closed || M || (M = setTimeout(() => P(() => k(A())), 2500));
      }, 500);
    }, H = (S) => {
      if (S.origin !== window.location.origin) return;
      const T = S.data;
      if (!(!T || T.id !== v || !_i(T.build)) && (!B && n && T.type === "authorization-ready" && S.source && (V && clearTimeout(V), V = null, O(S.source)), S.source === B)) {
        if (T.type === "authorization-ready") {
          V && clearTimeout(V), V = null;
          try {
            const C = d && (!("kind" in e) || e.kind === "passkey-rotate-authorize") ? { ...e, keepOpen: !0 } : e;
            B?.postMessage(
              {
                type: "authorization-request",
                build: he,
                id: v,
                request: a8(C)
              },
              window.location.origin
            ), s?.();
          } catch (C) {
            P(() => k(C));
          }
        } else if (T.type === "authorization-approved")
          try {
            const C = d8(T.result, e);
            if (d && i) {
              const K = B, N = {
                id: v,
                target: K,
                isOpen: () => !K.closed,
                dismiss: () => {
                  try {
                    K.closed || K.postMessage({ type: "authorization-dismiss", build: he, id: v }, window.location.origin);
                  } catch {
                  }
                }
              };
              P(() => {
                i(N), b(C);
              }, !0);
            } else P(() => b(C));
          } catch (C) {
            P(() => k(C));
          }
        else if (T.type === "authorization-error")
          P(() => k(new y(T.code, T.message, !!T.retryable, T.diagnostics)));
        else if (c && (T.type === "passkey-rotate-step2-created-notice" || T.type === "passkey-rotate-step2-attempt" || T.type === "passkey-rotate-step2-error" || T.type === "passkey-rotate-step2-confirm-legacy-apple" || T.type === "passkey-rotate-step2-revoke")) {
          const C = () => {
            if (!B) return;
            const K = B;
            return {
              id: v,
              target: K,
              isOpen: () => !K.closed,
              dismiss: () => {
                try {
                  K.closed || K.postMessage(
                    { type: "authorization-dismiss", build: he, id: v },
                    window.location.origin
                  );
                } catch {
                }
              }
            };
          };
          c(T, {
            post: (K) => {
              try {
                B && !B.closed && B.postMessage({ ...K, build: he }, window.location.origin);
              } catch {
              }
            },
            resolve: (K, N = !1) => {
              const $ = N ? C() : void 0;
              P(() => {
                $ && i && i($), b(K);
              }, N);
            },
            reject: (K, N = !1) => {
              const $ = N ? C() : void 0;
              P(() => {
                $ && o && o($), k(K);
              }, N);
            },
            getHandle: C
          });
        }
      }
    }, P = (S, T = !1) => {
      if (!U) {
        U = !0, L && clearTimeout(L), R && clearInterval(R), M && clearTimeout(M), V && clearTimeout(V), window.removeEventListener("message", H), window.removeEventListener("pagehide", _), t?.removeEventListener("abort", E);
        try {
          !T && B && !B.closed && B.close();
        } catch {
        }
        S();
      }
    };
    if (window.addEventListener("message", H), window.addEventListener("pagehide", _, { once: !0 }), n && a) {
      if (a.closed) {
        P(() => k(A()));
        return;
      }
      O(a), V = setTimeout(() => P(() => k(A())), Ag);
    } else if (n)
      V = setTimeout(() => P(() => k(A())), Ag);
    else {
      const S = window.open(c8(v), x, "popup,width=520,height=760");
      if (!S) {
        P(() => k(new y("authorization_popup_blocked", "authorization window was blocked", !0)));
        return;
      }
      S.focus(), O(S);
    }
    if (L = setTimeout(
      () => {
        I() || P(() => k(new y("authorization_window_timeout", "authorization window timed out", !0)));
      },
      l ? Ji(l) : u ? Math.min(lr, Fn(u.context)) : f ? Math.min(lr, vn(f.context)) : p ? Math.min(lr, ct(p.context.expiresAt)) : h ? Math.min(lr, ct(h.context.expiresAt, Date.now(), 33e4)) : g ? Math.min(lr, Zt(g.context.expiresAt)) : w ? Math.min(lr, Math.max(1, w.expiresAtMs - Date.now())) : m ? Math.min(lr, Zt(m.context.expiresAt)) : lr
    ), t) {
      if (t.aborted) {
        E();
        return;
      }
      t.addEventListener("abort", E, { once: !0 });
    }
  });
}
function l8(e) {
  return e === 0 ? "context.oneTime" : e % 60 === 0 ? Fe("context.minutes", { count: e / 60 }) : Fe("context.seconds", { count: e });
}
function Es(e, t, n = "access") {
  const r = [];
  e.sessionLabel && r.push({ label: "context.session", value: Ce(e.sessionLabel) }), e.command && r.push({ label: "context.command", value: Ce(e.command), variant: "command" }), e.egress && r.push({ label: n === "sign" ? "context.signReturns" : "context.egress", value: Ce(e.egress) });
  const i = [
    ...e.source?.env?.map((o) => Ce(`${te(n === "sign" ? "context.sourceRequestedName" : "context.sourceEnv")}: ${o}`)) ?? [],
    ...e.source?.tags?.map((o) => Ce(`${te("context.sourceTag")}: ${o}`)) ?? [],
    ...e.source?.skills?.map((o) => Ce(`${te("context.sourceSkill")}: ${o}`)) ?? []
  ];
  return i.length > 0 && r.push({ label: "context.source", values: i, variant: "chips" }), t?.agentFingerprint && r.push({ label: "context.agent", value: Ce(t.agentFingerprint), variant: "mono" }), t?.grantId && r.push({ label: "context.grant", value: Ce(t.grantId), variant: "mono" }), e.grantTtlSeconds !== void 0 && r.push({ label: "context.agentAccess", value: l8(e.grantTtlSeconds) }), r.push({
    label: "context.secrets",
    values: e.secrets.map(
      (o) => Ce(`${o.name} · ${te(o.kind === "static" ? "context.kindStatic" : "context.kindKeypair")}`)
    ),
    variant: "chips",
    tone: "warning"
  }), { rows: r };
}
function _h(e) {
  return e instanceof y && e.code === "authorization_window_closed";
}
async function u8(e, t, n, r) {
  let i = !1;
  const o = () => {
    i = !0, r();
  }, a = (s) => i && (s instanceof y && (s.code === "authorization_window_closed" || s.code === "authorization_window_timeout") || s instanceof Error && s.message === "operation-superseded");
  if (!(t?.isOpen() && await xt(async (c) => {
    const d = Jn([c, n]);
    try {
      return await rn(e, d.signal, t.id, { knownTarget: t.target, onPosted: o }), !0;
    } catch (l) {
      if (a(l)) return !0;
      if (i || !_h(l)) throw l;
      return !1;
    } finally {
      d.cleanup();
    }
  })))
    try {
      await xt(async (s) => {
        const c = Jn([s, n]);
        try {
          await We(
            { title: "reveal.openWindowTitle", subtitle: Ce(e.name), body: e.rows.length === 1 ? "reveal.openWindowBodyOne" : "reveal.openWindowBody", confirmLabel: "reveal.openWindow" },
            c.signal,
            void 0,
            async () => {
              try {
                await rn(e, c.signal, void 0, { onPosted: o });
              } catch (d) {
                if (!a(d)) throw d;
              }
            }
          );
        } finally {
          c.cleanup();
        }
      });
    } catch (s) {
      if (!a(s)) throw s;
    }
}
function f8(e) {
  return e instanceof Error && e.message === "vault-locked";
}
function p8(e) {
  return e instanceof Error && e.message === "vault-operation-aborted";
}
function Ux(e, t) {
  return f8(e) ? !0 : p8(e) && tn(t).state === "locked";
}
async function h8(e, t = pt(), n) {
  await tf({ wrapMeta: e, currentRpId: Ze(), policy: t, abortSignal: n });
}
async function y8(e, t = pt()) {
  await xt((n) => h8(e, t, n));
}
async function Ah(e) {
  let t;
  try {
    return await Il({
      ...e,
      passkey: "unlock",
      ...e.abortSignal ? { onUnlocked: (n) => {
        t = n, e.onUnlocked?.(n);
      } } : {}
    });
  } catch (n) {
    throw e.abortSignal ? (t?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), t?.release()) : tn(e.wrapMeta).state === "unlocked" && Ht({ broadcast: !0, reason: "manual-lock" }), n;
  } finally {
    e.onUnlocked || t?.release();
  }
}
async function w8(e, t) {
  if (tn(e).state !== "unlocked") {
    if (!e) throw new Error("vault-locked");
    await y8(e);
  }
  return await to(t, { renewOnSuccess: !0, ...e ? { expectedWrapMeta: e } : {} });
}
async function Hx(e) {
  const t = tn(e.bindRoot ? void 0 : e.wrapMeta).state, n = pt(), r = Vk({ tier: e.tier, vaultState: t, policy: n });
  let i = !1, o, a;
  const s = async () => {
    const l = e.bindRoot ? ha(e.wrapMeta) : void 0;
    try {
      const u = await Ah({
        ...e.lockedPrompt,
        wrapMeta: e.wrapMeta,
        policy: n,
        ...e.preferredCredentialId !== void 0 ? { preferredCredentialId: e.preferredCredentialId } : {},
        ...e.uiContext !== void 0 ? { uiContext: e.uiContext } : {},
        ...l ? { abortSignal: l.signal, onUnlocked: (f) => {
          o = f;
        } } : {},
        ...e.keepOpen ? { keepOpen: e.keepOpen } : {},
        parentSurface: e.parentSurface,
        authorizationWindow: e.authorizationWindow
      });
      u.driftedCopyIndices && u.driftedCopyIndices.length > 0 && (a = u.driftedCopyIndices), i = !0;
    } finally {
      l?.release();
    }
  }, c = (l) => a && a.length > 0 ? { ...l, driftedCopyIndices: a } : l, d = async (l, u = !1) => {
    let f = !1;
    try {
      o?.assertCurrent();
      const p = await to(
        async (h, g, w) => {
          const m = await e.buildPrompt(h, g, w);
          return r.confirm && !u && (await Il({
            ...m,
            wrapMeta: g,
            passkey: l,
            abortSignal: w.signal,
            ...e.keepOpen ? { keepOpen: e.keepOpen } : {},
            parentSurface: e.parentSurface,
            authorizationWindow: e.authorizationWindow
          }), w.assertCurrent()), e.operation(h, g, w);
        },
        {
          renewOnSuccess: r.renewOnSuccess,
          beforeSuccess: e.beforeSuccess,
          ...e.bindRoot ? { expectedWrapMeta: e.wrapMeta } : {}
        }
      );
      return f = !0, p;
    } catch (p) {
      throw !e.bindRoot && i && !f && tn().state === "unlocked" && Ht({ broadcast: !0, reason: "manual-lock" }), p;
    }
  };
  try {
    return r.passkey === "unlock" ? (await s(), c(await d("none", !0))) : c(await d(r.passkey === "uv" ? "uv" : "none"));
  } catch (l) {
    if (!e.bindRoot && r.passkey !== "unlock" && Ux(l, e.wrapMeta))
      return await s(), c(await d("none", !0));
    throw e.bindRoot && o?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    o?.release();
  }
}
function He(e, t) {
  if (e instanceof y) return e;
  if (Bo(e)) return new y("passkey_cancelled", "passkey-cancelled", !0);
  const n = e instanceof Error ? e.message : t;
  switch (n) {
    case "passkey-cancelled":
      return new y("passkey_cancelled", n, !0);
    case "passkey-prf-unavailable":
      return new y("passkey_prf_unavailable", n);
    case "passkey-not-configured":
      return new y("passkey_not_configured", n);
    case "passkey-multiple-not-supported":
      return new y("passkey_multiple_not_supported", n);
    case "passkey-prf-salt-mismatch":
      return new y("passkey_prf_salt_mismatch", n);
    case "passkey-preferred-credential-not-found":
      return new y("passkey_preferred_credential_not_found", n);
    case "vault-operation-aborted":
      return new y("vault_operation_aborted", n, !0);
    default:
      return new y(t, n);
  }
}
function g8(e) {
  return Q(new TextEncoder().encode(JSON.stringify(e))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function m8(e) {
  return Kx(JSON.parse(new TextDecoder().decode(W(e))));
}
function b8(e, t) {
  return Dg("setup", e, Rx(), { req: g8(t) });
}
function Su(e) {
  const t = nn(e);
  return {
    credentialId: ve(t.credentialId, "credentialId"),
    ...t.authzRegistration !== void 0 ? { authzRegistration: t.authzRegistration } : {}
  };
}
function Pl(e) {
  return `${jR}${e}`;
}
function Cl(e) {
  return `${VR}${e}`;
}
function Og(e) {
  try {
    localStorage.removeItem(Pl(e)), localStorage.removeItem(Cl(e));
  } catch {
  }
}
function v8(e, t) {
  try {
    localStorage.setItem(Pl(e), JSON.stringify({ build: he, result: t })), localStorage.removeItem(Cl(e));
  } catch {
  }
}
function k8(e, t) {
  try {
    localStorage.setItem(
      Cl(e),
      JSON.stringify({ build: he, code: t.code, message: t.message, retryable: t.retryable })
    ), localStorage.removeItem(Pl(e));
  } catch {
  }
}
function Lx(e) {
  if (window.self === window.top)
    return Ip({
      rpId: Ze(),
      vaultUserHandle: e.vaultUserHandle,
      displayName: e.displayName,
      authzCreationOptions: e.authzCreationOptions
    });
  const t = $x(), n = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${Tx}${t}`);
  let r = null;
  return Og(t), new Promise((i, o) => {
    let a = !1, s = null, c = null, d = null;
    const l = () => u(() => o(new y("setup_window_closed", "requesting sandbox was unloaded", !0))), u = (g) => {
      if (!a) {
        a = !0, s && clearTimeout(s), c && clearInterval(c), d && clearTimeout(d), window.removeEventListener("visibilitychange", p), window.removeEventListener("focus", p), window.removeEventListener("storage", p), window.removeEventListener("message", h), window.removeEventListener("pagehide", l), n?.close(), Og(t);
        try {
          r?.close();
        } catch {
        }
        g();
      }
    }, f = () => {
      let g = null, w = null;
      try {
        g = localStorage.getItem(Pl(t)), w = localStorage.getItem(Cl(t));
      } catch {
        return !1;
      }
      if (g) {
        try {
          const m = nn(JSON.parse(g));
          if (!_i(m.build)) throw new y("sandbox_build_mismatch");
          const v = Su(m.result);
          u(() => i(v));
        } catch (m) {
          const v = m instanceof Error ? m.message : "stored setup result is invalid";
          u(() => o(new y("setup_storage_invalid", v)));
        }
        return !0;
      }
      if (w) {
        try {
          const m = nn(JSON.parse(w));
          if (!_i(m.build)) throw new y("sandbox_build_mismatch");
          u(
            () => o(new y(ve(m.code, "code"), Bx(m.message, "message"), !!m.retryable))
          );
        } catch (m) {
          const v = m instanceof Error ? m.message : "stored setup error is invalid";
          u(() => o(new y("setup_storage_invalid", v)));
        }
        return !0;
      }
      return !1;
    }, p = () => {
      f();
    }, h = (g) => {
      if (g.origin !== window.location.origin || g.source !== r) return;
      const w = g.data;
      !w || w.id !== t || !_i(w.build) || (w.type === "setup-created" ? u(() => i(Su(w.result))) : w.type === "setup-error" && u(() => o(new y(w.code, w.message, !!w.retryable))));
    };
    if (s = setTimeout(() => {
      f() || u(() => o(new y("setup_window_timeout", "setup window timed out", !0)));
    }, WR), c = setInterval(() => {
      !r?.closed || d || f() || (d = setTimeout(() => {
        f() || u(() => o(new y("setup_window_closed", "setup window was closed", !0)));
      }, 2500));
    }, 500), n && (n.onmessage = (g) => {
      const w = g.data;
      !w || w.id !== t || !_i(w.build) || (w.type === "setup-created" ? u(() => i(Su(w.result))) : w.type === "setup-error" && u(() => o(new y(w.code, w.message, !!w.retryable))));
    }), window.addEventListener("visibilitychange", p), window.addEventListener("focus", p), window.addEventListener("storage", p), window.addEventListener("message", h), window.addEventListener("pagehide", l, { once: !0 }), r = window.open(b8(t, e), "avibe-vault-setup", "popup,width=440,height=620"), !r) {
      u(() => o(new y("setup_popup_blocked", "setup window was blocked", !0)));
      return;
    }
    r.focus();
  });
}
function Le(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function Ha(e) {
  if (e?.aborted) throw Le(e);
}
function Eh() {
  const e = window.navigator ?? globalThis.navigator;
  return e ? /iP(?:hone|ad|od)/.test(e.userAgent) || e.platform === "MacIntel" && e.maxTouchPoints > 1 : !1;
}
function Rg(e) {
  return Eh() && Kv(e);
}
async function zx(e, t, n, r, i = pt()) {
  const o = Nu();
  let a, s;
  try {
    Ha(r), a = (await Jo([{ credentialId: n.credentialId, prfSalt: o }], t, r)).prfOutput, Ha(r), s = ls();
    const d = await cp(s, [{ kind: "passkey", prfOutput: a, prfSalt: o, credentialId: n.credentialId }]);
    Ha(r);
    let l = us(d, {
      rpId: t,
      vaultUserHandle: e.vaultUserHandle
    });
    e.rootMetadata && (l = Zo(l, await Go(s, e.rootMetadata, l)), Ha(r));
    const u = kv({
      vmk: s,
      wrapMeta: l,
      freshSetup: !e.existingProtectedVault,
      scopeId: rI(e.vaultUserHandle),
      policy: i
    });
    return s = void 0, {
      wrapMeta: l,
      rpId: t,
      credentialId: n.credentialId,
      state: u.state,
      expiresAt: u.expiresAt,
      ...n.authzRegistration ? { authzRegistration: n.authzRegistration } : {}
    };
  } finally {
    a?.fill(0), o.fill(0), s?.fill(0);
  }
}
function x8(e, t, n) {
  return xt((r) => {
    const i = dn(
      "setup.title",
      "setup.subtitle",
      "setup.iframeBody"
    ), o = vt("setup.createPasskey"), a = Bd("setup.ready");
    return fe(i.card, o), fe(i.card, a), new Promise((s, c) => {
      let d = !1, l = "create", u = null, f = e.registrationSurface === "top-level";
      const p = (k) => {
        d || (d = !0, r.removeEventListener("abort", w), gl(), k());
      }, h = (k) => {
        p(() => c(k));
      }, g = (k) => {
        d || (l = "create", u = null, ie(o, "setup.createPasskey"), o.disabled = !1, ie(a, k));
      }, w = () => {
        h(Le(r));
      }, m = (k) => {
        if (k instanceof y && k.code === "setup_popup_blocked") {
          g("setup.popupBlocked");
          return;
        }
        h(k);
      }, v = () => {
        f = !0, o.disabled = !0, ie(a, "setup.popupPrompt");
        let k;
        try {
          k = Lx(e);
        } catch (B) {
          m(B);
          return;
        }
        k.then(
          (B) => {
            d || (u = B, l = "finish", ie(o, "setup.finish"), o.disabled = !1, ie(a, "setup.createdFinish"));
          },
          (B) => {
            m(B);
          }
        );
      }, x = (k) => {
        o.disabled = !0, ie(a, "setup.passkeyPrompt"), zx(e, t, k, r, n).then(
          (B) => p(() => s(B)),
          (B) => h(B)
        );
      }, b = () => {
        o.disabled = !0, ie(a, "setup.passkeyPrompt");
        let k;
        try {
          k = Ip({
            rpId: t,
            vaultUserHandle: e.vaultUserHandle,
            displayName: e.displayName,
            authzCreationOptions: e.authzCreationOptions
          });
        } catch (B) {
          if (Rg(B)) {
            v();
            return;
          }
          h(B);
          return;
        }
        k.then(
          (B) => x(B),
          (B) => {
            if (Rg(B)) {
              v();
              return;
            }
            h(B);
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
            v();
            return;
          }
          b();
        }
      });
    });
  });
}
async function S8(e) {
  const t = Kx(e);
  try {
    const n = Ze(), r = t.policy ?? pt(), i = window.self !== window.top ? await x8(t, n, r) : await zx(t, n, await Lx(t), void 0, r), o = t.policy ? bp(r) : pt();
    return { ...i, policy: o };
  } catch (n) {
    throw He(n, "setup_failed");
  }
}
function Gd(e, t, n) {
  const r = e?.keys;
  if (!r || r.length === 0) return {};
  const i = t.find((o) => o.copyIndex === n)?.entry.credentialId;
  if (i) {
    let o;
    try {
      o = W(i);
    } catch {
    }
    if (o) {
      const a = r.find((s) => {
        if (!s.credentialId) return !1;
        try {
          return re(W(s.credentialId), o);
        } catch {
          return !1;
        }
      });
      if (a) return a;
    }
  }
  return r[n] ?? {};
}
async function _8(e) {
  const t = t8(e);
  try {
    const n = Ze(), r = t.policy ?? pt(), i = await xt(async (a) => {
      if (!t.uiContext) {
        let p;
        if (await We(
          {
            title: "unlock.sessionTitle",
            subtitle: Fe("unlock.sessionSubtitle", {
              minutes: r.windowSeconds / 60
            }),
            body: "unlock.sessionBody",
            confirmLabel: "common.continue"
          },
          a,
          void 0,
          async () => {
            p = await tf({
              wrapMeta: t.wrapMeta,
              currentRpId: n,
              abortSignal: a,
              policy: r,
              ...t.preferredCredentialId ? { preferredCredentialId: t.preferredCredentialId } : {}
            });
          }
        ), !p) throw new Error("vault unlock did not complete");
        return p;
      }
      const s = Ue(t.wrapMeta).copies.length, c = dp(t.wrapMeta), d = /* @__PURE__ */ new Set();
      let l = t.preferredCredentialId, u = { kind: "initial" };
      const f = t.uiContext.subject ?? te("passkeyRotate.vault");
      for (; !a.aborted; ) {
        let p, h;
        const g = u.kind === "initial" ? {
          title: "unlock.sessionTitle",
          subtitle: Fe("unlock.sessionSubtitle", { minutes: r.windowSeconds / 60 }),
          body: "unlock.sessionBody",
          confirmLabel: "common.continue"
        } : u.kind === "open-with-other" ? s0({
          subject: f,
          failedKey: Gd(t.uiContext, c, u.failedIndex),
          otherKey: Gd(t.uiContext, c, u.otherIndex)
        }) : c0({ subject: f, only: u.only });
        if (await We(g, a, void 0, async () => {
          try {
            p = await tf({
              wrapMeta: t.wrapMeta,
              currentRpId: n,
              abortSignal: a,
              policy: r,
              ...l ? { preferredCredentialId: l } : {}
            });
          } catch (w) {
            if (Bo(w) || w instanceof Error && w.message === "passkey-cancelled") {
              if (u.kind !== "initial") {
                h = u;
                return;
              }
              throw w;
            }
            if (w instanceof y && w.code === "passkey_prf_mismatch") {
              const m = w.diagnostics?.copy_index ?? c[0]?.copyIndex ?? 0;
              d.add(m);
              const v = c.find(
                (x) => x.copyIndex !== m && !d.has(x.copyIndex)
              );
              v ? (l = v.entry.credentialId, h = { kind: "open-with-other", failedIndex: m, otherIndex: v.copyIndex }) : (l = void 0, h = { kind: "nothing-opens", only: s <= 1 });
              return;
            }
            throw w;
          }
        }), p) {
          const w = Array.from(d).sort((m, v) => m - v);
          return w.length > 0 ? { ...p, driftedCopyIndices: w } : p;
        }
        if (h) {
          u = h;
          continue;
        }
        throw new Error("vault unlock did not complete");
      }
      throw new Error("vault-operation-aborted");
    }), o = t.policy ? bp(r) : pt();
    return { ...i, policy: o };
  } catch (n) {
    throw He(n, "unlock_failed");
  }
}
async function A8(e) {
  const t = VP(e);
  t.wrapMeta && xp(t.wrapMeta);
  try {
    if (t.kind === "static" && !pt().parentValueSealAllowed)
      throw new y("parent_value_seal_disabled", "parent-value sealing is disabled by policy");
    return await w8(t.wrapMeta, async (n, r) => ({ ...t.kind === "static" ? await U3({ name: t.name, value: t.value, vmk: n, wrapMeta: r }) : await H3({ name: t.name, curve: t.curve, vmk: n, wrapMeta: r }), establishingVmk: Vu() }));
  } catch (n) {
    throw He(n, "seal_failed");
  }
}
async function E8(e, t) {
  try {
    const n = Ix(e), r = t.takeAuthorizationWindow();
    if (!r) throw new y("invalid_payload", "sealHdWallet requires a parent-opened authorization window");
    const i = ha(n.wrapMeta, { surviveAutoLock: !0 });
    let o = !1;
    const a = { ...n, kind: "protected-hd-wallet", deadlineAt: Date.now() + Ex };
    try {
      const s = await xt(async (c) => {
        const d = Jn([c, i.signal]);
        try {
          i.assertCurrent();
          const l = await rn(a, d.signal, r);
          i.assertCurrent();
          const u = Wd(l, a);
          return i.assertCurrent(), { envelope: u.envelope, accounts: u.accounts, expectedAccount0: u.expectedAccount0, establishingVmk: i.freshSetup };
        } finally {
          d.cleanup();
        }
      });
      return o = !0, s;
    } finally {
      i.release({ completed: o });
    }
  } catch (n) {
    throw He(n, "seal_hd_failed");
  }
}
async function I8(e, t) {
  const n = Sh(e), r = yR(n.cleanPayload);
  let i, o = !1;
  try {
    const a = r.items.map((f) => {
      const p = Ct(f.material.envelope);
      if (!ah(p.recordMetadata)) throw new Error("only static protected records can be revealed as plaintext");
      return Op({ context: f.context, expectedPurpose: "reveal", secret: { name: f.material.name, kind: "static" } }), { item: f, ...p };
    }), s = a[0].vmkWrapMeta;
    if (a.some((f) => f.vmkWrapMeta !== s)) throw new y("invalid_payload", "reveal items must share one VMK context");
    const c = r.items.map((f) => f.context), d = (f) => {
      const { secrets: p, ...h } = f.display;
      return oe(h);
    };
    if (c.some((f) => d(f) !== d(c[0])))
      throw new y("invalid_payload", "reveal items must share one request display");
    const l = { ...c[0].display, secrets: c.flatMap((f) => f.display.secrets) }, u = (f) => {
      for (const p of r.items)
        Pd({ context: p.context, rootMetadata: f, expectedPurpose: "reveal" }), xx(p);
    };
    return await Hx({
      tier: "R2",
      wrapMeta: s,
      ...n.preferredCredentialId !== void 0 ? { preferredCredentialId: n.preferredCredentialId } : {},
      ...n.uiContext !== void 0 ? { uiContext: n.uiContext } : {},
      bindRoot: !0,
      parentSurface: t.latestSurface,
      authorizationWindow: t.takeAuthorizationWindow,
      keepOpen: (f) => {
        i?.dismiss(), i = f;
      },
      lockedPrompt: {
        title: r.items.length > 1 ? "reveal.showSecretTitle" : "reveal.showConfirmTitle",
        subtitle: Ce(r.secret),
        body: r.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: Es(l),
        label: "common.continue"
      },
      buildPrompt: async (f, p) => (u(await Yn(p, f)), ea(c), {
        title: r.items.length > 1 ? "reveal.showSecretTitle" : "reveal.showConfirmTitle",
        subtitle: Ce(r.secret),
        body: r.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: Es(l),
        challenge: await Ig(c.map((h) => yl(h)).join(`
`)),
        label: "common.continue"
      }),
      operation: async (f, p, h) => {
        const g = await Yn(p, f);
        h.assertCurrent(), u(g), ea(c);
        const w = [];
        try {
          for (const k of a)
            w.push(await Yt(k.sealed, f, _n(k.item.material.name, k.recordMetadata))), h.assertCurrent();
          u(g), await ys(c), h.assertCurrent(), u(g);
          const m = i;
          i = void 0;
          const v = pt().strictApprovals, x = [];
          for (const [k, B] of a.entries()) {
            const U = B.item.field ?? r.defaultFieldLabel;
            x.push({
              ...U !== void 0 ? { label: U } : {},
              value: new TextDecoder().decode(w[k]),
              ...B.item.fieldType !== void 0 ? { fieldType: B.item.fieldType } : {},
              ...v ? { copyChallenge: await Ig(`reveal-copy:${B.item.context.requestId}:${B.item.material.name}`) } : {}
            });
          }
          const b = tn().expiresAt;
          await u8({ kind: "protected-display", name: r.secret, rows: x, wrapMeta: p, ...b !== void 0 ? { notAfter: b } : {} }, m, h.signal, () => {
            o = !0;
          });
        } finally {
          for (const m of w) m.fill(0);
        }
        return { completed: !0 };
      }
    });
  } catch (a) {
    if (o && a instanceof Error && ["vault-operation-aborted", "operation-superseded"].includes(a.message)) return { completed: !0 };
    throw He(a, "reveal_failed");
  } finally {
    i?.dismiss();
  }
}
async function P8(e, t) {
  try {
    const n = Sh(e), r = E3(n.cleanPayload), { request: i, unpacked: { vmkWrapMeta: o } } = r, a = (s) => {
      const c = i.context.display.sessionLabel;
      if (!s.review && s.display === void 0) throw new y("invalid_payload", "signing request has no reviewable content");
      return {
        title: "sign.title",
        subtitle: Ce(i.material.name),
        ...s.review ? { review: s.review, ...c ? { reviewSession: c } : {} } : { body: Ce(s.display ?? "") },
        details: Es(i.context.display, void 0, "sign"),
        label: "sign.confirm"
      };
    };
    if (r.hd || hi(i.signingContext)) {
      const s = !pt().strictApprovals;
      let c, d, l;
      try {
        if (tn().state !== "unlocked") {
          const f = ha(o);
          try {
            const p = await Ah({
              title: r.hd ? "hd.unlockTitle" : "unlock.sessionTitle",
              subtitle: Ce(i.material.name),
              body: s ? r.hd ? "hd.unlockBody" : "sign.unlockBody" : r.hd ? "hd.unlockBodyStrict" : "unlock.sessionBody",
              label: "common.continue",
              wrapMeta: o,
              policy: pt(),
              abortSignal: f.signal,
              ...n.preferredCredentialId !== void 0 ? { preferredCredentialId: n.preferredCredentialId } : {},
              ...n.uiContext !== void 0 ? { uiContext: n.uiContext } : {},
              onUnlocked: (h) => {
                c = h;
              },
              ...s ? { keepOpen: (h) => {
                d = h;
              } } : {},
              parentSurface: t.latestSurface,
              authorizationWindow: t.takeAuthorizationWindow
            });
            p.driftedCopyIndices && p.driftedCopyIndices.length > 0 && (l = p.driftedCopyIndices);
          } finally {
            f.release();
          }
        }
        c?.assertCurrent();
        const u = await to(async (f, p, h) => {
          const g = await Yw(r, f, p);
          h.assertCurrent();
          const w = s && c !== void 0 && d !== void 0, m = d;
          return d = void 0, await Il({
            ...a(g),
            wrapMeta: p,
            ...w && m ? { passkey: "none", keptWindow: m } : { passkey: "uv", challenge: new Uint8Array(r.challenge), authorizationWindow: t.takeAuthorizationWindow },
            abortSignal: h.signal,
            parentSurface: t.latestSurface
          }), w && c.assertCurrent(), h.assertCurrent(), Xw(r, f, p, h.assertCurrent);
        }, { renewOnSuccess: !1, expectedWrapMeta: o, beforeSuccess: () => ys([i.context]) });
        return l && l.length > 0 ? { ...u, driftedCopyIndices: l } : u;
      } catch (u) {
        throw c?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), u;
      } finally {
        d?.dismiss(), c?.release();
      }
    }
    return await Hx({
      tier: "R3",
      wrapMeta: o,
      ...n.preferredCredentialId !== void 0 ? { preferredCredentialId: n.preferredCredentialId } : {},
      ...n.uiContext !== void 0 ? { uiContext: n.uiContext } : {},
      parentSurface: t.latestSurface,
      authorizationWindow: t.takeAuthorizationWindow,
      lockedPrompt: a(r.verified),
      // Shown only after the daemon signature, expiry and replay state are
      // verified with the vault key, from content re-derived at that moment.
      buildPrompt: async (s, c) => ({
        ...a(await Yw(r, s, c)),
        challenge: new Uint8Array(r.challenge)
      }),
      operation: (s, c) => Xw(r, s, c),
      beforeSuccess: () => ys([i.context])
    });
  } catch (n) {
    throw He(n, "sign_failed");
  }
}
async function C8(e, t) {
  const n = Sh(e), r = n8(n.cleanPayload);
  try {
    const o = Ct(r.items[0].material.envelope).vmkWrapMeta;
    for (const g of r.items) {
      const w = Ct(g.material.envelope);
      if (w.vmkWrapMeta !== o) throw new y("invalid_payload", "approveRelease items must share one VMK context");
      if (!ah(w.recordMetadata)) throw new y("invalid_payload", "approveRelease only supports static protected records");
    }
    const a = Wk(r.items), s = tn(o).state, c = pt(), d = Vk({ tier: "R2", vaultState: s, policy: c });
    let l = !1, u;
    const f = async () => {
      const g = await Ah({
        title: "release.title",
        subtitle: Fe("release.subtitle", { count: r.items.length }),
        details: Es(a.display, a.recipient),
        label: "release.confirm",
        wrapMeta: o,
        policy: c,
        ...n.preferredCredentialId !== void 0 ? { preferredCredentialId: n.preferredCredentialId } : {},
        ...n.uiContext !== void 0 ? { uiContext: n.uiContext } : {},
        parentSurface: t.latestSurface,
        authorizationWindow: t.takeAuthorizationWindow
      });
      g.driftedCopyIndices && g.driftedCopyIndices.length > 0 && (u = g.driftedCopyIndices), l = !0;
    }, p = (g) => u && u.length > 0 ? { ...g, driftedCopyIndices: u } : g, h = async (g, w = !1) => {
      let m = !1, v;
      try {
        const x = await to(
          async (b, k, B) => {
            const U = await z3({
              items: r.items,
              vmk: b,
              wrapMeta: k,
              consumeReplayIds: !1,
              onApprovalAccepted: (L) => {
                v = L;
              },
              confirm: (L) => !d.confirm || w ? Promise.resolve() : Il({
                title: "release.title",
                subtitle: Fe("release.subtitle", { count: r.items.length }),
                details: Es(L.display, L.recipient),
                challenge: L.challenge,
                label: "release.confirm",
                wrapMeta: k,
                passkey: g,
                abortSignal: B.signal,
                parentSurface: t.latestSurface,
                authorizationWindow: t.takeAuthorizationWindow
              }).then(() => {
              })
            });
            return B.assertCurrent(), U;
          },
          {
            renewOnSuccess: d.renewOnSuccess,
            beforeSuccess: () => ys(r.items.map((b) => b.context), v)
          }
        );
        return m = !0, x;
      } catch (x) {
        throw l && !m && tn().state === "unlocked" && Ht({ broadcast: !0, reason: "manual-lock" }), x;
      }
    };
    try {
      return d.passkey === "unlock" ? (await f(), p(await h("none", !0))) : p(await h(d.passkey === "uv" ? "uv" : "none"));
    } catch (g) {
      if (d.passkey !== "unlock" && Ux(g, o))
        return await f(), p(await h("none", !0));
      throw g;
    }
  } catch (i) {
    throw He(i, "approve_release_failed");
  }
}
async function T8(e, t, n) {
  let r, i;
  if (await xt(async (o) => {
    si(e);
    const a = {
      kind: "signing-policy-downgrade",
      context: e,
      ...n ? { prfProbe: n } : {}
    }, s = async (l) => {
      si(e);
      const u = await rn(a, o, l);
      if (u.kind !== "assertion") throw new y("authorization_result_invalid", "policy assertion is missing");
      if (r = wf(u.assertion, e), n) {
        if (!u.prfProbe) throw new y("authorization_result_invalid", "policy prfProbe result is missing");
        i = u.prfProbe;
      }
    }, c = t.takeAuthorizationWindow();
    if (c) {
      await s(c);
      return;
    }
    si(e);
    const d = Hv(e);
    await We(
      d,
      o,
      (l) => bt({
        uiShowPending: mt,
        parentSurface: () => t.latestSurface(),
        visibilityTarget: l,
        requireParentSurface: !0
      }),
      () => s()
    );
  }), !r) throw new y("authorization_result_invalid", "policy assertion is missing");
  return { assertion: wf(r, e), ...i ? { prfProbe: i } : {} };
}
async function O8(e, t) {
  try {
    const { context: n, prfProbe: r } = W3(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), { assertion: i, prfProbe: o } = await T8(n, t, r);
    return { challengeId: n.challengeId, assertion: i, ...o ? { prfProbe: o } : {} };
  } catch (n) {
    throw He(n, "policy_authorization_failed");
  }
}
async function R8(e, t, n) {
  let r, i;
  if (await xt(async (o) => {
    Fn(e);
    const a = {
      kind: "standard-reveal",
      context: e,
      ...n ? { prfProbe: n } : {}
    }, s = async (l) => {
      Fn(e);
      const u = await rn(a, o, l);
      if (u.kind !== "assertion") throw new y("authorization_result_invalid", "standard reveal assertion is missing");
      if (r = gf(u.assertion, e), n) {
        if (!u.prfProbe) throw new y("authorization_result_invalid", "standard reveal prfProbe result is missing");
        i = u.prfProbe;
      }
    }, c = t.takeAuthorizationWindow();
    if (c) {
      await s(c);
      return;
    }
    Fn(e);
    const d = Mv(e);
    await We(
      d,
      o,
      (l) => bt({
        uiShowPending: mt,
        parentSurface: () => t.latestSurface(),
        visibilityTarget: l,
        requireParentSurface: !0
      }),
      () => s()
    );
  }), !r) throw new y("authorization_result_invalid", "standard reveal assertion is missing");
  return { assertion: gf(r, e), ...i ? { prfProbe: i } : {} };
}
async function B8(e, t) {
  try {
    const { context: n, prfProbe: r } = tO(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), { assertion: i, prfProbe: o } = await R8(n, t, r);
    return { challengeId: n.challengeId, assertion: i, ...o ? { prfProbe: o } : {} };
  } catch (n) {
    throw He(n, "standard_reveal_authorization_failed");
  }
}
async function K8() {
  try {
    return await bO();
  } catch (e) {
    throw He(e, "standard_upgrade_begin_failed");
  }
}
function Nx(e, t) {
  const n = Li(e);
  if (n.length === 0) throw new Error("passkey-not-configured");
  const r = n.filter(
    (c) => typeof c.credentialId == "string" && t.some((d) => d.credentialId === c.credentialId)
  );
  if (r.length === 0)
    throw new y("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = r[0].prfSalt, o = r.filter((c) => re(c.prfSalt, i)), a = [], s = [];
  for (const c of o) {
    const d = W(c.credentialId);
    if (!a.some((l) => re(l, d)) && (a.push(d), s.push(c.credentialId), s.length === 2))
      break;
  }
  return {
    credentialId: s[0],
    ...s.length > 1 ? { credentialIds: s } : {},
    prfSalt: Q(i)
  };
}
async function $8(e, t, n, r) {
  Pc(e, t);
  const i = vO(e), o = Ro(n);
  let a;
  o || (a = Nx(n, t.factors));
  let s;
  const c = a ? void 0 : ha(n);
  let d;
  try {
    if (await xt(async (u) => {
      const f = Jn([u, i, ...c ? [c.signal] : []]);
      try {
        vn(t), Pc(e, t), c?.assertCurrent();
        const p = {
          kind: "standard-upgrade",
          context: t,
          ...a ? { prfUnlock: a } : {}
        }, h = async (m) => {
          vn(t), Pc(e, t), c?.assertCurrent();
          const v = await rn(p, f.signal, m);
          if (f.signal.aborted) throw Le(f.signal);
          if (Pc(e, t), c?.assertCurrent(), a) {
            if (v.kind !== "standard-upgrade-unlock")
              throw new y("authorization_result_invalid", "standard upgrade unlock assertion is missing");
            const x = Ya(v.assertion, t);
            if (await kO(e, n, async () => {
              await Ks({
                wrapMeta: n,
                currentRpId: Ze(),
                assertion: {
                  prfOutput: W(v.prfOutput),
                  prfSalt: W(v.prfSalt),
                  ...Zi(x)
                },
                abortSignal: f.signal,
                onCommitted: (b) => {
                  d = b;
                }
              });
            }), f.signal.aborted) throw Le(f.signal);
            d?.assertCurrent(), s = x;
            return;
          }
          if (v.kind !== "assertion")
            throw new y("authorization_result_invalid", "standard upgrade assertion is missing");
          if (!Ro(n)) throw new Error("vault-locked");
          s = Ya(v.assertion, t);
        }, g = r.takeAuthorizationWindow();
        if (g) {
          await h(g);
          return;
        }
        vn(t);
        const w = Dv(t);
        await We(
          w,
          f.signal,
          (m) => bt({
            uiShowPending: mt,
            parentSurface: () => r.latestSurface(),
            visibilityTarget: m,
            requireParentSurface: !0
          }),
          () => h()
        );
      } finally {
        f.cleanup();
      }
    }), !s) throw new y("authorization_result_invalid", "standard upgrade assertion is missing");
    const l = Ya(s, t);
    if (a)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !Ro(n)) throw new Error("vault-locked");
    return xO(e, t, n), l;
  } catch (l) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    d?.release(), c?.release();
  }
}
async function U8(e, t) {
  try {
    const n = uO(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await $8(
      n.upgradeSessionId,
      n.context,
      n.wrapMeta,
      t
    );
    return { challengeId: n.context.challengeId, assertion: r };
  } catch (n) {
    throw He(n, "standard_upgrade_authorization_failed");
  }
}
async function H8(e) {
  const t = fO(e);
  try {
    return await to(
      async (n, r) => SO({
        upgradeSessionId: t.upgradeSessionId,
        requestId: t.requestId,
        items: t.items,
        vmk: n,
        wrapMeta: r
      }),
      { expectedWrapMeta: t.wrapMeta, renewOnSuccess: !0 }
    );
  } catch (n) {
    throw ex(t.upgradeSessionId), He(n, "standard_upgrade_complete_failed");
  }
}
function L8(e) {
  const t = pO(e);
  return ex(t.upgradeSessionId), { cancelled: !0 };
}
async function z8() {
  try {
    return await bP();
  } catch (e) {
    throw He(e, "standard_upgrade_begin_failed");
  }
}
async function N8(e, t, n, r) {
  bc(e, t);
  const i = vP(e), o = Ro(n);
  let a;
  o || (a = Nx(n, t.factors));
  let s;
  const c = a ? void 0 : ha(n);
  let d;
  try {
    if (await xt(async (u) => {
      const f = Jn([u, i, ...c ? [c.signal] : []]);
      try {
        ct(t.expiresAt), bc(e, t), c?.assertCurrent();
        const p = {
          kind: "standard-upgrade-key",
          context: t,
          ...a ? { prfUnlock: a } : {}
        }, h = async (m) => {
          ct(t.expiresAt), bc(e, t), c?.assertCurrent();
          const v = await rn(p, f.signal, m);
          if (f.signal.aborted) throw Le(f.signal);
          if (bc(e, t), c?.assertCurrent(), a) {
            if (v.kind !== "standard-upgrade-unlock")
              throw new y("authorization_result_invalid", "standard upgrade key unlock assertion is missing");
            const x = qa(v.assertion, t);
            if (await kP(e, n, async () => {
              await Ks({
                wrapMeta: n,
                currentRpId: Ze(),
                assertion: {
                  prfOutput: W(v.prfOutput),
                  prfSalt: W(v.prfSalt),
                  ...Zi(x)
                },
                abortSignal: f.signal,
                onCommitted: (b) => {
                  d = b;
                }
              });
            }), f.signal.aborted) throw Le(f.signal);
            d?.assertCurrent(), s = x;
            return;
          }
          if (v.kind !== "assertion")
            throw new y("authorization_result_invalid", "standard upgrade key assertion is missing");
          if (!Ro(n)) throw new Error("vault-locked");
          s = qa(v.assertion, t);
        }, g = r.takeAuthorizationWindow();
        if (g) {
          await h(g);
          return;
        }
        ct(t.expiresAt);
        const w = t0(t);
        await We(
          w,
          f.signal,
          (m) => bt({
            uiShowPending: mt,
            parentSurface: () => r.latestSurface(),
            visibilityTarget: m,
            requireParentSurface: !0
          }),
          () => h()
        );
      } finally {
        f.cleanup();
      }
    }), !s) throw new y("authorization_result_invalid", "standard upgrade key assertion is missing");
    const l = qa(s, t);
    if (a)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !Ro(n)) throw new Error("vault-locked");
    return xP(e, t, n), l;
  } catch (l) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    d?.release(), c?.release();
  }
}
async function M8(e, t) {
  try {
    const n = pP(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await N8(
      n.upgradeSessionId,
      n.context,
      n.wrapMeta,
      t
    );
    return { challengeId: n.context.challengeId, assertion: r };
  } catch (n) {
    throw He(n, "standard_upgrade_authorization_failed");
  }
}
async function D8(e) {
  const t = hP(e);
  try {
    return await to(
      async (n, r) => SP({
        upgradeSessionId: t.upgradeSessionId,
        requestId: t.requestId,
        blindBox: t.blindBox,
        vmk: n,
        wrapMeta: r
      }),
      { expectedWrapMeta: t.wrapMeta, renewOnSuccess: !0 }
    );
  } catch (n) {
    throw e0(t.upgradeSessionId), He(n, "standard_upgrade_complete_failed");
  }
}
function F8(e) {
  const t = yP(e);
  return e0(t.upgradeSessionId), { cancelled: !0 };
}
async function j8(e, t) {
  let n;
  try {
    const { context: r, stagedEnvelope: i } = Qv(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), a = Ct(i).vmkWrapMeta;
    return zs(), Rs(), Ht({ broadcast: !1, reason: "manual-lock" }), await xt(async (s) => {
      ct(r.expiresAt, Date.now(), 33e4);
      const c = {
        kind: "standard-upgrade-key-verify",
        context: r,
        stagedEnvelope: i
      }, d = async (f) => {
        ct(r.expiresAt, Date.now(), 33e4);
        const p = await rn(c, s, f);
        if (s.aborted) throw Le(s);
        if (p.kind !== "unlock")
          throw new y("authorization_result_invalid", "standard upgrade key verification unlock is missing");
        await Ks({
          wrapMeta: a,
          currentRpId: Ze(),
          assertion: {
            prfOutput: W(p.prfOutput),
            prfSalt: W(p.prfSalt),
            ...p.credentialId ? { credentialId: p.credentialId } : {},
            ...p.uv !== void 0 ? { uv: p.uv } : {},
            ...p.authFlags ? { authFlags: p.authFlags } : {}
          },
          abortSignal: s,
          onCommitted: (h) => {
            n = h;
          }
        });
      }, l = t.takeAuthorizationWindow();
      if (l) {
        await d(l);
        return;
      }
      const u = n0(r);
      await We(
        u,
        s,
        (f) => bt({
          uiShowPending: mt,
          parentSurface: () => t.latestSurface(),
          visibilityTarget: f,
          requireParentSurface: !0
        }),
        () => d()
      );
    }), n?.assertCurrent(), await to(
      async (s, c) => AP({
        context: r,
        stagedEnvelope: i,
        vmk: s,
        activeWrapMeta: c
      }),
      { expectedWrapMeta: a, renewOnSuccess: !1 }
    );
  } catch (r) {
    throw n?.lockIfCurrent({ broadcast: !1, reason: "manual-lock" }), He(r, "standard_upgrade_verify_failed");
  } finally {
    n?.lockIfCurrent({ broadcast: !1, reason: "manual-lock" }), n?.release();
  }
}
let Is = null, No = null, kn = null, Sf = null;
function V8(e = !1) {
  const t = No;
  if (No = null, !(!t || !e)) {
    t.handle.dismiss();
    try {
      t.handle.target.closed || t.handle.target.close();
    } catch {
    }
  }
}
function ba() {
  const e = Sf;
  Sf = null, e?.();
}
function W8(e) {
  ba(), Sf = tI(e);
}
function Ih() {
  kn && kn.abort(new y("authorization_cancelled", "passkey rotation superseded", !0));
  const e = new AbortController();
  return kn = e, e;
}
function Ph(e) {
  kn === e && (kn = null);
}
function q8(e) {
  const t = kn;
  kn = null, t?.abort(new y("authorization_cancelled", e, !0));
}
function Wi(e = !0) {
  const t = Is;
  if (Is = null, !!t && (clearTimeout(t.timer), t.cleanup(), e)) {
    t.handle.dismiss();
    try {
      t.handle.target.closed || t.handle.target.close();
    } catch {
    }
  }
}
const Mx = "passkey-rotate-switched-to-revoke";
function G8(e) {
  return e instanceof Error && e.message === Mx;
}
function Z8() {
  const e = kn;
  kn = null, e?.abort(new Error(Mx));
}
function en(e = "passkey rotation cancelled") {
  q8(e), Wi(!0), ba(), mh(e);
}
function Dx(e, t) {
  if (Wi(!0), !t.isOpen()) return;
  const n = vh(e), r = () => Wi(!0);
  n.addEventListener("abort", r, { once: !0 });
  const i = setTimeout(() => {
    Wi(!0), ba(), mh("passkey rotation handoff timed out");
  }, bf);
  Is = {
    rotationId: e,
    handle: t,
    timer: i,
    cleanup: () => n.removeEventListener("abort", r)
  };
}
function Y8(e) {
  const t = Is;
  if (t) {
    if (t.rotationId !== e) {
      Wi(!0);
      return;
    }
    return Is = null, clearTimeout(t.timer), t.cleanup(), t.handle;
  }
}
function Fx(e) {
  const t = xe.getPinnedParentOrigin();
  if (!t)
    throw new y("invalid_payload", "legacy root requires a pinned parent origin");
  let n;
  try {
    n = new URL(t).hostname.toLowerCase();
  } catch {
    throw new y("invalid_payload", "pinned parent origin is invalid");
  }
  if (e.toLowerCase() !== n)
    throw new y("invalid_payload", "legacy root vaultHost does not match parent origin");
}
async function X8(e, t) {
  let n, r;
  try {
    const i = wh(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    Ue(i.wrapMeta).root_meta === void 0 && Fx(i.context.vaultHost), en("passkey rotation superseded"), zs(), Rs(), Ht({ broadcast: !0, reason: "manual-lock" });
    const o = QO();
    r = Ih(), W8(kp(i.wrapMeta));
    const a = !Eh();
    let s;
    if (await xt(
      async (f) => {
        const p = Jn([f, r.signal]);
        try {
          Zt(i.context.expiresAt);
          const h = Ue(i.wrapMeta).copies, g = i.context.mode === "replace" && h.length === 2, w = {
            kind: "passkey-rotate-authorize",
            context: i.context,
            wrapMeta: i.wrapMeta,
            ...i.existingProviderId !== void 0 ? { existingProviderId: i.existingProviderId } : {},
            ...i.uiContext ? { uiContext: i.uiContext } : {},
            ...g ? { twoKey: !0 } : {}
          }, m = async (b) => {
            Zt(i.context.expiresAt);
            const k = await rn(
              w,
              p.signal,
              b,
              a ? {
                onKeepOpen: (B) => {
                  n?.dismiss(), n = B;
                }
              } : {}
            );
            if (p.signal.aborted) throw Le(p.signal);
            if (k.kind !== "passkey-rotate-unlock")
              throw new y("authorization_result_invalid", "passkey rotation unlock result is missing");
            s = k;
          }, v = t.takeAuthorizationWindow();
          if (v) {
            await m(v);
            return;
          }
          const x = o0(i.context, {
            ...i.existingProviderId !== void 0 ? { existingProviderId: i.existingProviderId } : {},
            ...i.uiContext ? { uiContext: i.uiContext } : {},
            ...g ? { twoKey: !0 } : {}
          });
          await We(
            x,
            p.signal,
            (b) => bt({
              uiShowPending: mt,
              parentSurface: () => t.latestSurface(),
              visibilityTarget: b,
              requireParentSurface: !0
            }),
            () => m()
          );
        } finally {
          p.cleanup();
        }
      },
      { preservePasskeyRotateCustody: !0 }
    ), r.signal.aborted) throw Le(r.signal);
    if (!s)
      throw new y("authorization_result_invalid", "passkey rotation unlock result is missing");
    const c = W(s.prfOutput), d = W(s.prfSalt);
    let l;
    try {
      if (r.signal.aborted) throw Le(r.signal);
      l = await rR({
        context: i.context,
        wrapMeta: i.wrapMeta,
        ...i.existingProviderId !== void 0 ? { existingProviderId: i.existingProviderId } : {},
        assertion: s.assertion,
        prfOutput: c,
        prfSalt: d,
        expectedGeneration: o
      });
    } finally {
      c.fill(0), d.fill(0);
    }
    if (r.signal.aborted) throw Le(r.signal);
    if (vh(i.context.rotationId).addEventListener("abort", () => ba(), { once: !0 }), n) {
      const f = n;
      n = void 0, Dx(i.context.rotationId, f);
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
    throw r && kn === r && en("passkey rotation authorize failed"), He(i, "passkey_rotate_authorize_failed");
  } finally {
    r && Ph(r);
  }
}
function Bg(e, t, n) {
  return {
    rotationId: e.rotationId,
    newWrapMeta: e.newWrapMeta,
    registration: t,
    tag1: e.tag1,
    ...e.rewrappedRecords !== void 0 ? { rewrappedRecords: e.rewrappedRecords, rewrappedDigest: e.rewrappedDigest } : {},
    ...e.provider ? {
      aaguid: e.provider.aaguid,
      providerId: e.provider.providerId,
      independence: e.provider.independence
    } : {},
    ...n ? { confirmLegacyNotApple: !0 } : {}
  };
}
async function J8(e, t) {
  let n, r, i, o, a, s, c = !1, d = !1, l = !1, u = !1, f = !1;
  V8(!1);
  try {
    n = hx(e), Gc(n), r = gu(n.rotationId), f = Cc(n.rotationId), i = vh(n.rotationId), o = Y8(n.rotationId);
  } catch (U) {
    throw U instanceof Lo || en("passkey rotation create validation failed"), He(U, "passkey_rotate_create_failed");
  }
  const p = r.vaultHost, h = r.expiresAtMs, g = r.prfSalt, w = n.existingProviderId ?? r.existingProviderId, m = r.mode === "replace" && r.oldCopyCount === 2, v = r.mode !== void 0, x = Ih();
  let b, k = 0, B = !1;
  try {
    if (await xt(
      async (M) => {
        const V = new AbortController(), I = () => {
          const _ = Le(i), A = _ instanceof y && (_.code === "passkey_rotate_expired" || _.code === "context_expired");
          (!B || A) && V.abort(_);
        };
        i.aborted ? I() : i.addEventListener("abort", I, { once: !0 });
        const E = Jn([M, V.signal, x.signal]);
        try {
          Gc(n);
          const _ = {
            kind: "passkey-rotate-create",
            rotationId: n.rotationId,
            ...r.mode !== void 0 ? { mode: r.mode } : {},
            ...m ? { twoKey: !0 } : {},
            ...r.mode !== void 0 ? { existingProviderId: w } : {},
            ...n.uiContext ? { uiContext: n.uiContext } : {},
            vaultHost: p,
            vaultUserHandle: n.vaultUserHandle,
            authzRegistrationOptions: n.authzRegistrationOptions,
            expiresAtMs: h,
            ...g !== void 0 ? { prfSalt: g } : {},
            ...r.rejectedCredentialIds.length > 0 ? { rejectedCredentialIds: r.rejectedCredentialIds.map((S) => Q(S)) } : {},
            ...v ? { retriesRemaining: r.retriesRemaining, interactiveStep2: !0 } : {}
          }, A = (S, T) => {
            if (!E.signal.aborted) {
              if (S.type === "passkey-rotate-step2-created-notice") {
                f = !0, eR(n.rotationId);
                return;
              }
              if (S.type === "passkey-rotate-step2-revoke") {
                if (!m) return;
                try {
                  bx(n.rotationId);
                } catch (C) {
                  T.reject(C);
                  return;
                }
                d = !0, T.resolve({ kind: "passkey-rotate-revoke-chosen" }, !0);
                return;
              }
              if (S.type === "passkey-rotate-step2-confirm-legacy-apple") {
                (async () => {
                  B = !0;
                  try {
                    const C = await oR({
                      rotationId: n.rotationId,
                      attemptId: S.attemptId,
                      confirmedInTopLevelWindow: !0
                    });
                    if (!C) {
                      B = !1;
                      return;
                    }
                    T.post({ type: "passkey-rotate-step2-done", id: S.id }), T.resolve(
                      {
                        kind: "passkey-rotate-step2-completed",
                        result: C
                      },
                      !0
                    );
                  } catch (C) {
                    if (B = !1, C instanceof Lo) return;
                    if (C instanceof y && (C.code === "context_expired" || C.code === "passkey_rotate_expired")) {
                      f = !0, T.post({
                        type: "passkey-rotate-step2-expired",
                        id: S.id,
                        outcome: "unknown",
                        flow: r.mode ?? "replace"
                      }), T.reject(
                        new y("passkey_rotate_expired", "passkey rotation expired", !0, void 0, { madePasskey: !0 }),
                        !0
                      );
                      return;
                    }
                    T.reject(C);
                  }
                })();
                return;
              }
              if (S.type === "passkey-rotate-step2-error") {
                if (typeof S.attemptId != "number" || S.attemptId <= k) return;
                k = S.attemptId;
                try {
                  const C = pg(n), K = nR({
                    rotationId: n.rotationId,
                    attemptId: C.attemptId,
                    code: S.code,
                    ...S.createdCredentialId ? { rejectedCredentialId: S.createdCredentialId } : {},
                    ...S.fromInvalidState ? { fromInvalidState: !0 } : {}
                  });
                  if (f = f || K.madePasskey || !!S.createdCredentialId, K.keptAlive) {
                    const N = S.code === "passkey_prf_unavailable" ? "unsupported" : S.code === "passkey_same_store_blocked" ? "held" : S.code === "passkey_same_store" || S.code === "passkey_same_store_apple" ? "same-place" : null;
                    T.post({
                      type: "passkey-rotate-step2-feedback",
                      id: S.id,
                      nextAttemptId: C.attemptId + 1,
                      refusal: N,
                      retriesRemaining: K.retriesRemaining,
                      rejectedCredentialIds: K.rejectedCredentialIds.map(($) => Q($))
                    });
                  } else
                    T.post({
                      type: "passkey-rotate-step2-expired",
                      id: S.id,
                      outcome: "unknown",
                      flow: r.mode ?? "replace"
                    }), T.reject(
                      new y("passkey_rotate_expired", "passkey creation retry limit reached", !0, void 0, {
                        madePasskey: f
                      }),
                      !0
                    );
                } catch (C) {
                  if (C instanceof y && C.code === "passkey_rotate_retries_exhausted") {
                    f = f || Cc(n.rotationId) || !!S.createdCredentialId, T.post({
                      type: "passkey-rotate-step2-expired",
                      id: S.id,
                      outcome: "unknown",
                      flow: r.mode ?? "replace"
                    }), T.reject(
                      new y("passkey_rotate_expired", "passkey creation retry limit reached", !0, void 0, {
                        madePasskey: f
                      }),
                      !0
                    );
                    return;
                  }
                  T.reject(C);
                }
                return;
              }
              if (S.type === "passkey-rotate-step2-attempt") {
                if (typeof S.attemptId != "number" || S.attemptId <= k) return;
                k = S.attemptId;
                const C = S.prfOutput instanceof Uint8Array ? S.prfOutput : W(S.prfOutput), K = S.prfSalt instanceof Uint8Array ? S.prfSalt : W(S.prfSalt);
                let N;
                try {
                  N = pg(n);
                } catch ($) {
                  if (C.fill(0), K.fill(0), $ instanceof y && $.code === "passkey_rotate_retries_exhausted") {
                    f = !0, T.post({
                      type: "passkey-rotate-step2-expired",
                      id: S.id,
                      outcome: "unknown",
                      flow: r.mode ?? "replace"
                    }), T.reject(
                      new y("passkey_rotate_expired", "passkey creation retry limit reached", !0, void 0, {
                        madePasskey: !0
                      }),
                      !0
                    );
                    return;
                  }
                  $ instanceof Lo || T.reject($);
                  return;
                }
                (async () => {
                  B = !0;
                  try {
                    const $ = await hg({
                      rotationId: n.rotationId,
                      serverNonce: n.serverNonce,
                      vaultUserHandle: n.vaultUserHandle,
                      rpId: Ze(),
                      createdCredential: { credentialId: S.credentialId },
                      createdRegistration: S.registration,
                      ...n.records !== void 0 ? { records: n.records } : {},
                      ...n.existingProviderId !== void 0 ? { existingProviderId: n.existingProviderId } : {},
                      prfOutput: C,
                      prfSalt: K,
                      claimedAttemptId: N.attemptId
                    });
                    T.post({ type: "passkey-rotate-step2-done", id: S.id }), T.resolve(
                      {
                        kind: "passkey-rotate-step2-completed",
                        result: { ...$, registration: S.registration }
                      },
                      !0
                    );
                  } catch ($) {
                    if (B = !1, $ instanceof ox && zo()) {
                      f = !0;
                      const z = gu(n.rotationId);
                      T.post({
                        type: "passkey-rotate-step2-feedback",
                        id: S.id,
                        nextAttemptId: $.attemptId + 1,
                        refusal: "legacy-apple-unconfirmed",
                        confirmAttemptId: $.attemptId,
                        retriesRemaining: z.retriesRemaining,
                        rejectedCredentialIds: z.rejectedCredentialIds.map((q) => Q(q))
                      });
                      return;
                    }
                    if ($ instanceof y && Ho($.code) && zo()) {
                      f = !0;
                      const z = gu(n.rotationId);
                      T.post({
                        type: "passkey-rotate-step2-feedback",
                        id: S.id,
                        nextAttemptId: N.attemptId + 1,
                        refusal: $.code === "passkey_prf_unavailable" ? "unsupported" : "same-place",
                        retriesRemaining: z.retriesRemaining,
                        rejectedCredentialIds: z.rejectedCredentialIds.map((q) => Q(q))
                      });
                      return;
                    }
                    if ($ instanceof y && Ho($.code)) {
                      f = !0, T.post({
                        type: "passkey-rotate-step2-expired",
                        id: S.id,
                        outcome: "unknown",
                        flow: r.mode ?? "replace"
                      }), T.reject(
                        new y("passkey_rotate_expired", "passkey creation retry limit reached", !0, void 0, {
                          madePasskey: !0
                        }),
                        !0
                      );
                      return;
                    }
                    if ($ instanceof y && ($.code === "context_expired" || $.code === "passkey_rotate_expired")) {
                      f = !0, T.post({
                        type: "passkey-rotate-step2-expired",
                        id: S.id,
                        outcome: "unknown",
                        flow: r.mode ?? "replace"
                      }), T.reject(
                        new y("passkey_rotate_expired", "passkey rotation expired", !0, void 0, { madePasskey: !0 }),
                        !0
                      );
                      return;
                    }
                    T.reject($);
                  } finally {
                    K.fill(0);
                  }
                })();
              }
            }
          }, O = async (S, T) => {
            Gc(n);
            let C = !1;
            try {
              const K = await rn(_, E.signal, S, {
                knownTarget: T,
                onPosted: () => {
                  C = !0;
                },
                onKeepOpen: (N) => {
                  a = N;
                },
                onExpiredWindow: (N) => {
                  f = f || Cc(n.rotationId), s = N;
                },
                ...v ? { onStep2Message: A } : {}
              });
              if (K.kind === "passkey-rotate-step2-completed") {
                if (M.aborted) throw Le(M);
                if (x.signal.aborted) throw Le(x.signal);
                b = K;
                return;
              }
              if (E.signal.aborted) throw Le(E.signal);
              if (K.kind !== "passkey-rotate-created" && K.kind !== "passkey-rotate-revoke-chosen")
                throw new y("authorization_result_invalid", "passkey rotation creation result is missing");
              b = K;
            } catch (K) {
              throw T && !C && _h(K) ? new Error("waiting-window-gone") : K;
            }
          };
          if (o?.isOpen())
            try {
              await O(o.id, o.target);
              return;
            } catch (S) {
              if (!(S instanceof Error && S.message === "waiting-window-gone")) throw S;
            }
          const H = t.takeAuthorizationWindow();
          if (H) {
            await O(H);
            return;
          }
          const P = Qu(p, {
            ...r.mode !== void 0 ? { mode: r.mode } : {},
            ...m ? { twoKey: !0 } : {},
            existingProviderId: w,
            ...n.uiContext ? { uiContext: n.uiContext } : {}
          });
          await We(
            P,
            E.signal,
            (S) => bt({
              uiShowPending: mt,
              parentSurface: () => t.latestSurface(),
              visibilityTarget: S,
              requireParentSurface: !0
            }),
            () => O()
          );
        } finally {
          i.removeEventListener("abort", I), E.cleanup();
        }
      },
      { preservePasskeyRotateCustody: !0 }
    ), x.signal.aborted) throw Le(x.signal);
    if (!b)
      throw new y("authorization_result_invalid", "passkey rotation creation result is missing");
    if (b.kind === "passkey-rotate-revoke-chosen") {
      if (d = !0, a) {
        const M = a;
        a = void 0, Dx(n.rotationId, M);
      }
      return { action: "revoke", rotationId: n.rotationId };
    }
    if (b.kind === "passkey-rotate-step2-completed")
      return c = !0, l = !0, Bg(
        b.result,
        b.result.registration,
        b.result.confirmLegacyNotApple
      );
    if (b.kind !== "passkey-rotate-created")
      throw new y("authorization_result_invalid", "passkey rotation creation result is missing");
    const U = b, L = U.prfOutput instanceof Uint8Array ? U.prfOutput : W(U.prfOutput), R = U.prfSalt instanceof Uint8Array ? U.prfSalt : W(U.prfSalt);
    try {
      if (x.signal.aborted) throw Le(x.signal);
      const M = await hg({
        rotationId: n.rotationId,
        serverNonce: n.serverNonce,
        vaultUserHandle: n.vaultUserHandle,
        rpId: Ze(),
        createdCredential: { credentialId: U.credentialId },
        createdRegistration: U.registration,
        ...n.records !== void 0 ? { records: n.records } : {},
        ...n.existingProviderId !== void 0 ? { existingProviderId: n.existingProviderId } : {},
        prfOutput: L,
        prfSalt: R
      });
      return c = !0, Bg(M, U.registration);
    } finally {
      R.fill(0);
    }
  } catch (U) {
    const L = U instanceof y && Ho(U.code) && zo();
    if (U instanceof y && U.code === "passkey_rotate_expired") {
      const R = !!(U.madePasskey || f || Cc(n.rotationId));
      throw en("passkey rotation expired"), s?.isOpen() && (u = !0, No = {
        handle: s,
        flow: r.mode ?? "replace"
      }, s = void 0), new y("passkey_rotate_expired", U.message, !0, void 0, { madePasskey: R });
    }
    throw G8(U) || L ? d = !0 : !c && kn === x && en("passkey rotation create failed"), He(U, "passkey_rotate_create_failed");
  } finally {
    if (Ph(x), o && !d && !u && !l) {
      o.dismiss();
      try {
        o.target.closed || o.target.close();
      } catch {
      }
    }
    if (a && !d && !l) {
      a.dismiss();
      try {
        a.target.closed || a.target.close();
      } catch {
      }
    }
    if (s && !u) {
      s.dismiss();
      try {
        s.target.closed || s.target.close();
      } catch {
      }
    }
    c && (ba(), Wi(!l));
  }
}
async function Q8(e, t) {
  let n;
  try {
    if (zo())
      throw new y("rotation_fresh_sandbox_required", "verify in a fresh sandbox");
    const r = gh(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    Ue(r.stagedNewWrapMeta).root_meta === void 0 && Fx(r.context.vaultHost), zs(), Rs(), Ht({ broadcast: !0, reason: "manual-lock" }), n = Ih();
    let i;
    if (await xt(
      async (s) => {
        const c = Jn([s, n.signal]);
        try {
          Zt(r.context.expiresAt);
          const d = {
            kind: "passkey-rotate-verify",
            context: r.context,
            stagedNewWrapMeta: r.stagedNewWrapMeta,
            sampleRecord: r.sampleRecord,
            ...r.uiContext ? { uiContext: r.uiContext } : {}
          }, l = async (p) => {
            Zt(r.context.expiresAt);
            const h = await rn(d, c.signal, p);
            if (c.signal.aborted) throw Le(c.signal);
            if (h.kind !== "passkey-rotate-unlock")
              throw new y("authorization_result_invalid", "passkey rotation verification result is missing");
            i = h;
          }, u = t.takeAuthorizationWindow();
          if (u) {
            await l(u);
            return;
          }
          const f = a0(r.context, {
            ...r.uiContext?.newProviderId !== void 0 ? { newProviderId: r.uiContext.newProviderId } : {}
          });
          await We(
            f,
            c.signal,
            (p) => bt({
              uiShowPending: mt,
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
    ), n.signal.aborted) throw Le(n.signal);
    if (!i)
      throw new y("authorization_result_invalid", "passkey rotation verification result is missing");
    const o = W(i.prfOutput), a = W(i.prfSalt);
    try {
      if (n.signal.aborted) throw Le(n.signal);
      return await sR({
        context: r.context,
        stagedNewWrapMeta: r.stagedNewWrapMeta,
        sampleRecord: r.sampleRecord,
        assertion: i.assertion,
        prfOutput: o,
        prfSalt: a
      });
    } finally {
      o.fill(0), a.fill(0);
    }
  } catch (r) {
    throw He(r, "passkey_rotate_verify_failed");
  } finally {
    n && Ph(n);
  }
}
async function eB(e) {
  let t = !1;
  try {
    const n = yx(e);
    Z8(), bx(n.rotationId);
    const r = await aR(n);
    return t = !0, r;
  } catch (n) {
    throw en("passkey rotation revoke failed"), He(n, "passkey_rotate_revoke_failed");
  } finally {
    t && (ba(), Wi(!0));
  }
}
function tB() {
  return en("passkey rotation cancelled"), { ok: !0 };
}
async function nB(e) {
  if (zo())
    throw new y("rotation_session_invalid", "cannot resolve expired screen while rotation session is still active");
  if (typeof e != "object" || e === null || Array.isArray(e))
    throw new y("invalid_payload", "resolvePasskeyRotateExpired payload must be an object");
  const t = e;
  if (!Object.keys(t).every((a) => a === "outcome" || a === "flow") || !Object.hasOwn(t, "outcome") || !Object.hasOwn(t, "flow"))
    throw new y("invalid_payload", "resolvePasskeyRotateExpired requires exact keys outcome and flow");
  const r = t.outcome, i = t.flow;
  if (r !== "unknown" && r !== "unchanged" && r !== "unchanged-made")
    throw new y("invalid_payload", "invalid expired outcome");
  if (i !== "add" && i !== "replace")
    throw new y("invalid_payload", "invalid expired flow");
  const o = No;
  if (!o || !o.handle.isOpen())
    return No = null, { ok: !0, delivered: !1 };
  try {
    return o.handle.target.postMessage(
      {
        type: "passkey-rotate-step2-expired",
        build: he,
        id: o.handle.id,
        outcome: r,
        flow: i
      },
      window.location.origin
    ), { ok: !0, delivered: !0 };
  } catch {
    return No = null, { ok: !0, delivered: !1 };
  }
}
async function rB(e) {
  const t = r8(e);
  try {
    const n = await bI(t.webauthn);
    return { challengeId: t.challengeId, assertion: n };
  } catch (n) {
    throw He(n, "delete_authz_failed");
  }
}
function iB() {
  const e = Kf();
  if (e.get("mode") !== "setup") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && Al({ locale: t, theme: n });
  const r = e.get("id"), i = document.getElementById("page"), o = i?.querySelector(".card"), a = i?.querySelector("h1"), s = i?.querySelector(".sub"), c = i?.querySelector(".body");
  if (!r || !o || !a || !s || !c) return;
  document.body.classList.add("setup-mode"), ie(a, "setup.title"), ie(s, "setup.subtitle"), ie(c, "setup.topLevelBody");
  const d = document.createElement("button");
  d.type = "button", d.className = "action", ie(d, "setup.createPasskey");
  const l = document.createElement("p");
  l.className = "setup-status", ie(l, "setup.readyOnOrigin"), o.append(d, l);
  const u = new URLSearchParams(window.location.hash.slice(1)).get("req");
  if (!u) {
    d.disabled = !0, ie(l, "setup.requestMissing");
    return;
  }
  let f;
  try {
    f = m8(u);
  } catch {
    d.disabled = !0, ie(l, "setup.requestInvalid");
    return;
  }
  const p = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${Tx}${r}`), h = (g) => {
    const w = He(g, "setup_create_failed"), m = {
      type: "setup-error",
      build: he,
      id: r,
      code: w.code,
      message: w.message,
      retryable: w.retryable
    };
    k8(r, w), p?.postMessage(m);
    try {
      window.opener?.postMessage(m, window.location.origin);
    } catch {
    }
    d.disabled = !1, ie(l, Ce(w.message));
  };
  d.addEventListener("click", () => {
    d.disabled = !0, ie(l, "setup.passkeyPrompt");
    let g;
    try {
      g = Ip({
        rpId: Ze(),
        vaultUserHandle: f.vaultUserHandle,
        displayName: f.displayName,
        authzCreationOptions: f.authzCreationOptions
      });
    } catch (w) {
      h(w);
      return;
    }
    g.then((w) => {
      const m = { type: "setup-created", build: he, id: r, result: w };
      v8(r, w), p?.postMessage(m);
      try {
        window.opener?.postMessage(m, window.location.origin);
      } catch {
      }
      ie(l, "setup.created"), setTimeout(() => window.close(), 250);
    }).catch(h);
  });
}
function oB() {
  const e = Kf();
  if (e.get("mode") !== "authorize") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && Al({ locale: t, theme: n });
  const r = e.get("id"), o = document.getElementById("page")?.querySelector(".card"), a = o?.querySelector(".body");
  if (!r || !o || !a || (a.classList.add("waiting"), ie(a, window.opener ? "authorize.waiting" : "authorize.waitingLong"), !window.opener)) return;
  const s = () => {
    const b = window.opener;
    if (!b) return [];
    const k = [b];
    try {
      for (let B = 0; B < b.frames.length; B += 1) k.push(b.frames[B]);
    } catch {
    }
    return k;
  };
  let c = null;
  const d = (b) => {
    try {
      c?.postMessage(b, window.location.origin);
    } catch {
    }
  };
  let l = !1, u = !1, f = "none", p = null, h = null, g = null;
  const w = setTimeout(() => ie(a, "authorize.waitingLong"), qR), m = () => {
    if (!l)
      for (const b of u ? c ? [c] : [] : s())
        try {
          b.postMessage({ type: "authorization-ready", build: he, id: r }, window.location.origin);
        } catch {
        }
  }, v = (b) => {
    if (l) return;
    l = !0, g && clearInterval(g), h && clearTimeout(h), clearTimeout(w), a.classList.remove("waiting"), document.body.classList.add("setup-mode");
    const k = new AbortController(), B = u;
    if (!(!B || (f === "passkey-rotate" ? "kind" in b && b.kind === "passkey-rotate-create" && b.rotationId === p : "kind" in b ? b.kind === "protected-display" : b.passkey === "none" && !b.keepOpen))) {
      d({ type: "authorization-error", build: he, id: r, code: "authorization_request_invalid", message: "authorization follow-up is not allowed", retryable: !1 }), setTimeout(() => window.close(), 250);
      return;
    }
    const L = !B && ("kind" in b && b.kind === "passkey-rotate-authorize" && b.keepOpen === !0 || !("kind" in b) && b.keepOpen === !0);
    L || window.removeEventListener("message", x);
    const R = (C) => {
      window.removeEventListener("message", x);
      const K = He(C, C instanceof Error && C.message === "operation-cancelled" ? "authorization_cancelled" : "authorization_failed");
      d({
        type: "authorization-error",
        build: he,
        id: r,
        ...K.toPayload()
      }), setTimeout(() => window.close(), 250);
    }, M = (C, K) => {
      C.then(
        () => {
          try {
            d({ type: "authorization-approved", build: he, id: r, result: K() }), L ? V() : setTimeout(() => window.close(), 250);
          } catch (N) {
            R(N);
          }
        },
        R
      );
    }, V = () => {
      const C = "kind" in b && b.kind === "passkey-rotate-authorize";
      if (u = !0, f = C ? "passkey-rotate" : "legacy", p = C ? b.context.rotationId : null, l = !1, C) {
        const K = BP(), N = dn(K.title, K.subtitle);
        N.body.classList.add("waiting"), ie(N.body, K.status), h = setTimeout(() => {
          l = !0, g && clearInterval(g), window.removeEventListener("message", x), N.body.classList.remove("waiting"), window.close();
        }, bf);
      } else {
        const K = dn("authorize.continuingTitle", "kind" in b ? Ce("") : b.prompt.subtitle);
        K.body.classList.add("waiting"), ie(K.body, "authorize.continuing"), h = setTimeout(() => {
          l = !0, g && clearInterval(g), window.removeEventListener("message", x), K.body.classList.remove("waiting"), ie(K.body, "authorize.continueInAvibe"), setTimeout(() => window.close(), ZR);
        }, GR);
      }
      m(), g = setInterval(m, 500);
    };
    if ("kind" in b && b.kind === "protected-display") {
      const C = Math.min(Date.now() + lr, b.notAfter ?? Number.POSITIVE_INFINITY);
      if (C <= Date.now()) {
        R(new y("authorization_window_timeout", "the unlocked session already ended", !0));
        return;
      }
      const K = () => k.abort(new y("authorization_window_timeout", "secure window display expired", !0)), N = () => {
        Date.now() >= C && K();
      }, $ = () => k.abort(new y("authorization_window_closed", "secure window was closed", !0)), z = setTimeout(K, Math.max(0, C - Date.now()));
      window.addEventListener("pagehide", $, { once: !0 });
      for (const Z of ["pageshow", "focus", "visibilitychange"]) window.addEventListener(Z, N);
      const q = _R({
        name: b.name,
        abortSignal: k.signal,
        rows: b.rows.map((Z) => {
          const D = Z.copyChallenge;
          return {
            label: Z.label,
            value: new TextEncoder().encode(Z.value),
            ...Z.fieldType !== void 0 ? { fieldType: Z.fieldType } : {},
            ...D ? {
              prepareCopy: async (j) => {
                await Pg({ wrapMeta: b.wrapMeta, challenge: D, abortSignals: [j, k.signal] });
              }
            } : {}
          };
        })
      }).finally(() => {
        clearTimeout(z), window.removeEventListener("pagehide", $);
        for (const Z of ["pageshow", "focus", "visibilitychange"]) window.removeEventListener(Z, N);
      });
      M(q, () => ({ kind: "displayed" }));
      return;
    }
    if ("kind" in b) {
      if (b.kind === "protected-hd-wallet") {
        let $;
        const z = () => k.abort(new y("authorization_cancelled", "protected HD window closed", !0)), q = setTimeout(() => k.abort(new y("authorization_window_timeout", "protected HD window expired", !0)), Ji(b));
        window.addEventListener("pagehide", z, { once: !0 });
        const Z = IR(b, k.signal, FR).then((D) => {
          $ = D;
        }).catch((D) => {
          throw Bo(D) || D instanceof Error && ["operation-cancelled", "passkey-cancelled"].includes(D.message) ? new y("authorization_cancelled", "protected HD operation cancelled", !0) : D;
        }).finally(() => {
          clearTimeout(q), window.removeEventListener("pagehide", z);
        });
        M(Z, () => {
          if (k.signal.aborted) throw Le(k.signal);
          if (Ji(b), !$) throw new y("authorization_result_invalid", "protected HD result is missing");
          return $;
        });
        return;
      }
      if (b.kind === "standard-reveal") {
        let $;
        try {
          $ = Fn(b.context);
        } catch (G) {
          R(G);
          return;
        }
        let z, q;
        const Z = Mv(b.context, { hideCancel: window.self === window.top }), D = () => k.abort(new y("authorization_window_closed", "authorization window closed", !0)), j = setTimeout(
          () => k.abort(new y("standard_reveal_context_expired", "reveal authorization has expired", !0)),
          $
        );
        window.addEventListener("pagehide", D, { once: !0 }), M(
          We(
            Z,
            k.signal,
            (G) => bt({
              uiShowPending: mt,
              visibilityTarget: G,
              requireParentSurface: !0
            }),
            async () => {
              Fn(b.context);
              const G = await rO(b.context, k.signal, b.prfProbe);
              z = G.assertion, q = G.prfProbe;
            }
          ).finally(() => {
            clearTimeout(j), window.removeEventListener("pagehide", D);
          }),
          () => {
            if (!z) throw new y("authorization_result_invalid", "standard reveal assertion is missing");
            return { kind: "assertion", assertion: z, ...q ? { prfProbe: q } : {} };
          }
        );
        return;
      }
      if (b.kind === "standard-upgrade") {
        let $;
        try {
          $ = vn(b.context);
        } catch (j) {
          R(j);
          return;
        }
        let z;
        const q = Dv(b.context, { hideCancel: window.self === window.top }), Z = () => k.abort(new y("authorization_window_closed", "authorization window closed", !0)), D = setTimeout(
          () => k.abort(new y("standard_upgrade_context_expired", "upgrade authorization has expired", !0)),
          $
        );
        window.addEventListener("pagehide", Z, { once: !0 }), M(
          We(
            q,
            k.signal,
            (j) => bt({
              uiShowPending: mt,
              visibilityTarget: j,
              requireParentSurface: !0
            }),
            async () => {
              vn(b.context), z = await yO(b.context, k.signal, b.prfUnlock);
            }
          ).finally(() => {
            clearTimeout(D), window.removeEventListener("pagehide", Z);
          }),
          () => {
            if (!z) throw new y("authorization_result_invalid", "standard upgrade assertion is missing");
            return z;
          }
        );
        return;
      }
      if (b.kind === "standard-upgrade-key") {
        let $;
        try {
          $ = ct(b.context.expiresAt);
        } catch (j) {
          R(j);
          return;
        }
        let z;
        const q = t0(b.context, { hideCancel: window.self === window.top }), Z = () => k.abort(new y("authorization_window_closed", "authorization window closed", !0)), D = setTimeout(
          () => k.abort(new y("standard_upgrade_context_expired", "upgrade authorization has expired", !0)),
          $
        );
        window.addEventListener("pagehide", Z, { once: !0 }), M(
          We(
            q,
            k.signal,
            (j) => bt({
              uiShowPending: mt,
              visibilityTarget: j,
              requireParentSurface: !0
            }),
            async () => {
              ct(b.context.expiresAt), z = await gP(b.context, k.signal, b.prfUnlock);
            }
          ).finally(() => {
            clearTimeout(D), window.removeEventListener("pagehide", Z);
          }),
          () => {
            if (!z) throw new y("authorization_result_invalid", "standard upgrade key assertion is missing");
            return z;
          }
        );
        return;
      }
      if (b.kind === "standard-upgrade-key-verify") {
        let $, z;
        try {
          $ = ct(b.context.expiresAt, Date.now(), 33e4), z = Ct(b.stagedEnvelope).vmkWrapMeta;
        } catch (G) {
          R(G);
          return;
        }
        let q;
        const Z = n0(b.context, { hideCancel: window.self === window.top }), D = () => k.abort(new y("authorization_window_closed", "authorization window closed", !0)), j = setTimeout(
          () => k.abort(new y("standard_upgrade_context_expired", "upgrade verification has expired", !0)),
          $
        );
        window.addEventListener("pagehide", D, { once: !0 }), M(
          We(
            Z,
            k.signal,
            (G) => bt({
              uiShowPending: mt,
              visibilityTarget: G,
              requireParentSurface: !0
            }),
            async () => {
              ct(b.context.expiresAt, Date.now(), 33e4);
              const G = Li(z), Y = await Jo(G, Ze(), k.signal);
              try {
                q = {
                  kind: "unlock",
                  prfOutput: Q(Y.prfOutput),
                  prfSalt: Q(Y.prfSalt),
                  ...Y.credentialId ? { credentialId: Y.credentialId } : {},
                  ...Y.uv !== void 0 ? { uv: Y.uv } : {},
                  ...Y.authFlags ? { authFlags: Y.authFlags } : {}
                };
              } finally {
                Y.prfOutput.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(j), window.removeEventListener("pagehide", D);
          }),
          () => {
            if (!q) throw new y("authorization_result_invalid", "standard upgrade key verification unlock is missing");
            return q;
          }
        );
        return;
      }
      if (b.kind === "passkey-rotate-authorize") {
        let $;
        try {
          $ = Zt(b.context.expiresAt);
        } catch (j) {
          R(j);
          return;
        }
        let z;
        const q = o0(b.context, {
          hideCancel: window.self === window.top,
          ...b.existingProviderId !== void 0 ? { existingProviderId: b.existingProviderId } : {},
          ...b.uiContext ? { uiContext: b.uiContext } : {},
          ...b.twoKey ? { twoKey: !0 } : {}
        }), Z = () => k.abort(new y("authorization_window_closed", "authorization window closed", !0)), D = setTimeout(
          () => k.abort(new y("context_expired", "passkey rotation expired", !0)),
          $
        );
        window.addEventListener("pagehide", Z, { once: !0 }), M(
          We(
            q,
            k.signal,
            (j) => bt({
              uiShowPending: mt,
              visibilityTarget: j,
              requireParentSurface: !0
            }),
            async () => {
              const j = Zt(b.context.expiresAt), G = Li(b.wrapMeta), Y = ux(b.context), ee = b.context.factors.length === 1 ? b.context.factors[0].credentialId : void 0, Se = await Sd(
                G,
                Ze(),
                Y,
                k.signal,
                j,
                ee
              );
              try {
                z = {
                  kind: "passkey-rotate-unlock",
                  assertion: Se.assertion,
                  prfOutput: Q(Se.prfOutput),
                  prfSalt: Q(Se.prfSalt)
                };
              } finally {
                Se.prfOutput.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(D), window.removeEventListener("pagehide", Z);
          }),
          () => {
            if (!z) throw new y("authorization_result_invalid", "passkey rotation unlock result is missing");
            return z;
          }
        );
        return;
      }
      if (b.kind === "passkey-rotate-create") {
        const $ = b.expiresAtMs - Date.now();
        if (!Number.isFinite($) || $ <= 0) {
          if (b.interactiveStep2 && window.self === window.top) {
            const j = b.mode ?? "replace", G = ow({ vaultHost: b.vaultHost, outcome: "unknown", flow: j }), Y = dn(G.title, G.subtitle);
            document.body.classList.add("confirming", "compact-confirm"), Y.card.classList.add("confirm-card", "compact-card"), xo(Y.body, G.passkeyRotate);
            const ee = vt("passkeyTwoKeys.close");
            ee.addEventListener("click", () => window.close()), Y.footer.append(ee), d({
              type: "authorization-error",
              build: he,
              id: r,
              code: "passkey_rotate_expired",
              message: "passkey rotation expired",
              retryable: !0
            });
            return;
          }
          R(new y("context_expired", "passkey rotation expired", !0));
          return;
        }
        if (b.interactiveStep2 && window.self === window.top) {
          let j = !1, G = !1, Y = !1, ee = "step2", Se = 1, ot = b.retriesRemaining ?? kr, Mt, An, er = (b.rejectedCredentialIds ?? []).map((Te) => W(Te)), En = null;
          const Ds = (Te, Ie) => {
            if (c) {
              try {
                if (Ie && Ie.length > 0) {
                  c.postMessage(Te, window.location.origin, Ie);
                  return;
                }
              } catch {
              }
              try {
                c.postMessage(Te, window.location.origin);
              } catch {
              }
            }
          }, In = () => {
            clearTimeout(oo), window.removeEventListener("message", Pr), window.removeEventListener("pagehide", va), En?.abort(new y("authorization_cancelled", "step 2 cancelled", !0)), En = null;
            for (const Te of er) Te.fill(0);
            er = [];
          }, De = (Te = "unknown", Ie = b.mode ?? "replace") => {
            if (Y) return;
            j = !0, G = !1, clearTimeout(oo), En?.abort(new y("passkey_rotate_expired", "passkey rotation expired", !0)), En = null;
            for (const tt of er) tt.fill(0);
            er = [];
            const lt = ow({ vaultHost: b.vaultHost, outcome: Te, flow: Ie }), tr = dn(lt.title, lt.subtitle);
            document.body.classList.add("confirming", "compact-confirm"), tr.card.classList.add("confirm-card", "compact-card"), xo(tr.body, lt.passkeyRotate);
            const Fs = vt("passkeyTwoKeys.close");
            Fs.addEventListener("click", () => {
              Y = !0, In(), window.close();
            }), tr.footer.append(Fs);
          }, dt = () => {
            j || Y || De("unknown", b.mode ?? "replace");
          }, Tt = () => {
            if (j || Y) return;
            if (Date.now() >= b.expiresAtMs) {
              dt();
              return;
            }
            if (ee === "reencrypting") {
              const tt = dn("passkeyTwoKeys.replaceTitle", Ce(b.vaultHost));
              document.body.classList.add("confirming", "compact-confirm"), tt.card.classList.add("confirm-card", "compact-card"), xo(tt.body, { stage: "two-keys-reencrypting", vaultHost: b.vaultHost });
              return;
            }
            const Te = ee === "revoke" ? RP(b.vaultHost, {
              ...b.uiContext?.targetKey ? { targetKey: b.uiContext.targetKey } : {},
              ...b.uiContext?.otherKey ? { otherKey: b.uiContext.otherKey } : {}
            }) : Qu(b.vaultHost, {
              ...b.mode !== void 0 ? { mode: b.mode } : {},
              ...b.twoKey ? { twoKey: !0 } : {},
              phone: Eh(),
              ...b.existingProviderId !== void 0 ? { existingProviderId: b.existingProviderId } : {},
              ...b.uiContext ? { uiContext: b.uiContext } : {},
              ...Mt ? { refusal: Mt } : {},
              ...An !== void 0 ? { confirmAttemptId: An } : {}
            }), Ie = dn(Te.title, Te.subtitle);
            document.body.classList.add("confirming", "compact-confirm"), Ie.card.classList.add("confirm-card", "compact-card"), xo(Ie.body, Te.passkeyRotate);
            const lt = vt(Te.cancelLabel ?? "common.cancel");
            lt.classList.add("secondary"), lt.disabled = G, lt.addEventListener("click", () => {
              if (!(j || Y || G)) {
                if (Date.now() >= b.expiresAtMs) {
                  dt();
                  return;
                }
                if (ee === "revoke") {
                  ee = "step2", Tt();
                  return;
                }
                Y = !0, In(), R(new y("authorization_cancelled", "passkey creation cancelled", !0));
              }
            });
            const tr = vt(Te.confirmLabel), Fs = ee === "step2" && ot <= 0;
            if (tr.disabled = G || Fs, tr.addEventListener("click", () => {
              if (j || Y || G || ee === "step2" && ot <= 0) return;
              if (Date.now() >= b.expiresAtMs) {
                dt();
                return;
              }
              if (ee === "revoke") {
                G = !0, ee = "reencrypting", Tt(), d({
                  type: "passkey-rotate-step2-revoke",
                  build: he,
                  id: r,
                  attemptId: Se
                });
                return;
              }
              const tt = Se;
              G = !0, tr.disabled = !0, lt.disabled = !0;
              const Lt = new AbortController();
              En = Lt;
              const ao = b.prfSalt ? W(b.prfSalt) : Nu(), Wx = er.map((ut) => new Uint8Array(ut));
              (async () => {
                try {
                  const ut = await qy({
                    rpId: Ze(),
                    vaultUserHandle: b.vaultUserHandle,
                    displayName: "Avibe Vault",
                    authzCreationOptions: b.authzRegistrationOptions,
                    prfSalt: ao,
                    abortSignal: Lt.signal,
                    extraExcludeCredentialIds: Wx,
                    onCredentialCreated: (qx) => {
                      d({
                        type: "passkey-rotate-step2-created-notice",
                        build: he,
                        id: r,
                        attemptId: tt,
                        credentialId: qx
                      });
                    }
                  });
                  if (j || Y || Lt.signal.aborted || Date.now() >= b.expiresAtMs) {
                    ut.prfOutput.fill(0), Date.now() >= b.expiresAtMs && dt();
                    return;
                  }
                  const gi = ut.prfOutput, js = new Uint8Array(ut.prfSalt);
                  try {
                    Ds(
                      {
                        type: "passkey-rotate-step2-attempt",
                        build: he,
                        id: r,
                        attemptId: tt,
                        credentialId: ut.credentialId,
                        registration: ut.authzRegistration,
                        prfOutput: gi,
                        prfSalt: js
                      },
                      [gi.buffer, js.buffer]
                    );
                  } finally {
                    gi.byteLength > 0 && gi.fill(0), js.byteLength > 0 && js.fill(0);
                  }
                } catch (ut) {
                  if (j || Y || Lt.signal.aborted) return;
                  if (Date.now() >= b.expiresAtMs) {
                    dt();
                    return;
                  }
                  if (ut instanceof Nc) {
                    d({
                      type: "passkey-rotate-step2-error",
                      build: he,
                      id: r,
                      attemptId: tt,
                      code: "passkey_prf_unavailable",
                      ...ut.createdCredentialId ? { createdCredentialId: ut.createdCredentialId } : {}
                    });
                    return;
                  }
                  if (SI(ut)) {
                    d({
                      type: "passkey-rotate-step2-error",
                      build: he,
                      id: r,
                      attemptId: tt,
                      code: "passkey_same_store_blocked",
                      fromInvalidState: !0
                    });
                    return;
                  }
                  if (Bo(ut) || ut instanceof Error && ut.message === "passkey-cancelled") {
                    const gi = xI(ut);
                    d({
                      type: "passkey-rotate-step2-error",
                      build: he,
                      id: r,
                      attemptId: tt,
                      code: "passkey_cancelled",
                      ...gi ? { createdCredentialId: gi } : {}
                    });
                    return;
                  }
                  Y = !0, In(), R(ut);
                } finally {
                  En === Lt && (En = null), ao.fill(0);
                }
              })();
            }), Ie.footer.append(lt, tr), Te.quietConfirmLabel && Te.quietConfirmAttemptId !== void 0) {
              if (Te.quietConfirmHint) {
                const ao = document.createElement("p");
                ao.className = "pk-two-aside dynamic", ie(ao, Te.quietConfirmHint), Ie.footer.append(ao);
              }
              const tt = Te.quietConfirmAttemptId, Lt = document.createElement("button");
              Lt.type = "button", Lt.className = "pk-two-quiet-btn dynamic", Lt.disabled = G, ie(Lt, Te.quietConfirmLabel), Lt.addEventListener("click", () => {
                if (!(j || Y || G)) {
                  if (Date.now() >= b.expiresAtMs) {
                    dt();
                    return;
                  }
                  G = !0, Lt.disabled = !0, tr.disabled = !0, lt.disabled = !0, d({
                    type: "passkey-rotate-step2-confirm-legacy-apple",
                    build: he,
                    id: r,
                    attemptId: tt
                  });
                }
              }), Ie.footer.append(Lt);
            }
            if (Te.secondaryLinkLabel && ee === "step2") {
              const tt = document.createElement("button");
              tt.type = "button", tt.className = "pk-two-link dynamic", tt.disabled = G, ie(tt, Te.secondaryLinkLabel), tt.addEventListener("click", () => {
                if (!(j || Y || G)) {
                  if (Date.now() >= b.expiresAtMs) {
                    dt();
                    return;
                  }
                  ee = "revoke", Tt();
                }
              }), Ie.footer.append(tt);
            }
          }, Pr = (Te) => {
            if (Te.origin !== window.location.origin || c && Te.source !== c) return;
            const Ie = Te.data;
            if (!(!Ie || Ie.id !== r || !_i(Ie.build)))
              if (Ie.type === "passkey-rotate-step2-feedback") {
                if (j || Y) return;
                G = !1, Se = Math.max(Se + 1, Ie.nextAttemptId), ot = Ie.retriesRemaining, Mt = Ie.refusal ?? void 0, An = Ie.confirmAttemptId;
                for (const lt of er) lt.fill(0);
                er = Ie.rejectedCredentialIds.map((lt) => W(lt)), Tt();
              } else if (Ie.type === "passkey-rotate-step2-done") {
                Y = !0, In();
                const lt = dn("passkeyTwoKeys.preparingTitle", Ce(b.vaultHost));
                document.body.classList.add("confirming", "compact-confirm"), lt.card.classList.add("confirm-card", "compact-card"), xo(lt.body, { stage: "two-keys-preparing", vaultHost: b.vaultHost }), setTimeout(() => window.close(), bf);
              } else Ie.type === "passkey-rotate-step2-expired" ? De(Ie.outcome, Ie.flow) : Ie.type === "authorization-dismiss" && (Y = !0, In(), window.close());
          }, va = () => {
            Y || (Y = !0, In(), j || d({
              type: "authorization-error",
              build: he,
              id: r,
              code: "authorization_window_closed",
              message: "authorization window closed",
              retryable: !0
            }));
          }, oo = setTimeout(dt, $);
          window.addEventListener("message", Pr), window.addEventListener("pagehide", va, { once: !0 }), Tt();
          return;
        }
        let z;
        const q = Qu(b.vaultHost, {
          hideCancel: window.self === window.top,
          ...b.mode !== void 0 ? { mode: b.mode } : {},
          ...b.twoKey ? { twoKey: !0 } : {},
          ...b.existingProviderId !== void 0 ? { existingProviderId: b.existingProviderId } : {},
          ...b.uiContext ? { uiContext: b.uiContext } : {}
        }), Z = () => k.abort(new y("authorization_window_closed", "authorization window closed", !0)), D = setTimeout(
          () => k.abort(new y("context_expired", "passkey rotation expired", !0)),
          $
        );
        window.addEventListener("pagehide", Z, { once: !0 }), M(
          We(
            q,
            k.signal,
            (j) => bt({
              uiShowPending: mt,
              visibilityTarget: j,
              requireParentSurface: !0
            }),
            async () => {
              if (Date.now() >= b.expiresAtMs)
                throw new y("context_expired", "passkey rotation expired", !0);
              const j = b.prfSalt ? W(b.prfSalt) : Nu(), G = (b.rejectedCredentialIds ?? []).map((Y) => W(Y));
              try {
                const Y = await qy({
                  rpId: Ze(),
                  vaultUserHandle: b.vaultUserHandle,
                  displayName: "Avibe Vault",
                  authzCreationOptions: b.authzRegistrationOptions,
                  prfSalt: j,
                  abortSignal: k.signal,
                  extraExcludeCredentialIds: G
                });
                try {
                  z = {
                    kind: "passkey-rotate-created",
                    credentialId: Y.credentialId,
                    registration: Y.authzRegistration,
                    prfOutput: Q(Y.prfOutput),
                    prfSalt: Q(Y.prfSalt)
                  };
                } finally {
                  Y.prfOutput.fill(0);
                }
              } finally {
                j.fill(0);
                for (const Y of G) Y.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(D), window.removeEventListener("pagehide", Z);
          }),
          () => {
            if (!z) throw new y("authorization_result_invalid", "passkey rotation creation result is missing");
            return z;
          }
        );
        return;
      }
      if (b.kind === "passkey-rotate-verify") {
        let $;
        try {
          $ = Zt(b.context.expiresAt);
        } catch (j) {
          R(j);
          return;
        }
        let z;
        const q = a0(b.context, {
          hideCancel: window.self === window.top,
          ...b.uiContext?.newProviderId !== void 0 ? { newProviderId: b.uiContext.newProviderId } : {}
        }), Z = () => k.abort(new y("authorization_window_closed", "authorization window closed", !0)), D = setTimeout(
          () => k.abort(new y("context_expired", "passkey rotation expired", !0)),
          $
        );
        window.addEventListener("pagehide", Z, { once: !0 }), M(
          We(
            q,
            k.signal,
            (j) => bt({
              uiShowPending: mt,
              visibilityTarget: j,
              requireParentSurface: !0
            }),
            async () => {
              const j = Zt(b.context.expiresAt), G = Li(b.stagedNewWrapMeta), Y = fx(b.context), ee = await Sd(
                G,
                Ze(),
                Y,
                k.signal,
                j,
                b.context.factor.credentialId
              );
              try {
                z = {
                  kind: "passkey-rotate-unlock",
                  assertion: ee.assertion,
                  prfOutput: Q(ee.prfOutput),
                  prfSalt: Q(ee.prfSalt)
                };
              } finally {
                ee.prfOutput.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(D), window.removeEventListener("pagehide", Z);
          }),
          () => {
            if (!z) throw new y("authorization_result_invalid", "passkey rotation verification result is missing");
            return z;
          }
        );
        return;
      }
      if (b.kind !== "signing-policy-downgrade") {
        R(new y("authorization_request_invalid", "authorization request kind is invalid"));
        return;
      }
      try {
        si(b.context);
      } catch ($) {
        R($);
        return;
      }
      let C, K;
      const N = Hv(b.context);
      M(
        We(
          N,
          k.signal,
          ($) => bt({
            uiShowPending: mt,
            visibilityTarget: $,
            requireParentSurface: !0
          }),
          async () => {
            si(b.context);
            const $ = await G3(b.context, k.signal, b.prfProbe);
            C = $.assertion, K = $.prfProbe;
          }
        ),
        () => {
          if (!C) throw new y("authorization_result_invalid", "policy assertion is missing");
          return { kind: "assertion", assertion: C, ...K ? { prfProbe: K } : {} };
        }
      );
      return;
    }
    if (b.passkey !== "unlock") {
      let C = { kind: "confirmed" };
      const K = async () => {
        if (b.passkey !== "none") {
          if (!b.prompt.challenge) throw new y("invalid_payload", "authorization challenge is missing");
          await Pg({
            wrapMeta: b.wrapMeta,
            challenge: b.prompt.challenge,
            abortSignals: [k.signal]
          });
        }
      };
      M(We(pf(b.prompt), k.signal, void 0, K), () => C);
      return;
    }
    let I;
    const E = Ue(b.wrapMeta).copies.length, _ = dp(b.wrapMeta), A = _.map((C) => C.entry), O = /* @__PURE__ */ new Set();
    let H = b.preferredCredentialId, P = { kind: "initial" };
    const S = b.uiContext?.subject ?? (typeof b.prompt.subtitle == "object" && "text" in b.prompt.subtitle ? b.prompt.subtitle.text : te("passkeyRotate.vault"));
    M((async () => {
      for (; !k.signal.aborted; ) {
        let C;
        const K = P.kind === "initial" ? pf(b.prompt) : P.kind === "open-with-other" ? s0({
          subject: S,
          failedKey: Gd(b.uiContext, _, P.failedIndex),
          otherKey: Gd(b.uiContext, _, P.otherIndex)
        }) : c0({ subject: S, only: P.only });
        if (await We(K, k.signal, void 0, async () => {
          let N, $;
          try {
            N = await Jo(A, Ze(), k.signal, H), $ = (await dl(b.wrapMeta, {
              kind: "passkey",
              prfOutput: N.prfOutput,
              prfSalt: N.prfSalt,
              ...N.credentialId ? { credentialId: N.credentialId } : {},
              ...N.uv !== void 0 ? { uv: N.uv } : {},
              ...N.authFlags ? { authFlags: N.authFlags } : {}
            })).vmk, $.fill(0), $ = void 0;
            const q = Array.from(O).sort((Z, D) => Z - D);
            I = {
              kind: "unlock",
              prfOutput: Q(N.prfOutput),
              prfSalt: Q(N.prfSalt),
              ...N.credentialId ? { credentialId: N.credentialId } : {},
              ...N.uv !== void 0 ? { uv: N.uv } : {},
              ...N.authFlags ? { authFlags: N.authFlags } : {},
              ...q.length > 0 ? { driftedCopyIndices: q } : {}
            };
          } catch (z) {
            if (Bo(z) || z instanceof Error && z.message === "passkey-cancelled") {
              if (P.kind !== "initial") {
                C = P;
                return;
              }
              throw z;
            }
            if (z instanceof y && z.code === "passkey_prf_mismatch") {
              const q = z.diagnostics?.copy_index ?? _[0]?.copyIndex ?? 0;
              O.add(q);
              const Z = _.find(
                (D) => D.copyIndex !== q && !O.has(D.copyIndex)
              );
              Z ? (H = Z.entry.credentialId, C = { kind: "open-with-other", failedIndex: q, otherIndex: Z.copyIndex }) : (H = void 0, C = { kind: "nothing-opens", only: E <= 1 });
              return;
            }
            throw z;
          } finally {
            $?.fill(0), N?.prfOutput.fill(0);
          }
        }), I) return;
        if (C) {
          P = C;
          continue;
        }
        throw new y("authorization_failed", "vault unlock did not complete");
      }
      throw new y("authorization_cancelled", "authorization cancelled", !0);
    })(), () => {
      if (!I) throw new y("authorization_result_invalid", "authorization unlock result is missing");
      return I;
    });
  }, x = (b) => {
    if (b.origin !== window.location.origin) return;
    const k = b.data;
    if (!k || k.id !== r || !_i(k.build)) return;
    if (k.type === "authorization-dismiss") {
      u && !l && b.source === c && (l = !0, g && clearInterval(g), h && clearTimeout(h), window.removeEventListener("message", x), window.close());
      return;
    }
    if (k.type !== "authorization-request" || l) return;
    const B = u ? b.source === c ? c : void 0 : s().find((U) => U === b.source);
    if (B) {
      c = B;
      try {
        v(s8(k.request));
      } catch (U) {
        const L = He(U, "authorization_request_invalid");
        d({
          type: "authorization-error",
          build: he,
          id: r,
          ...L.toPayload()
        });
      }
    }
  };
  window.addEventListener("message", x), m(), g = setInterval(m, 500);
}
function aB() {
  if (window.self !== window.top || Kf().has("mode")) return;
  const e = document.querySelector("#page .body");
  e && ie(e, "sandbox.intro");
}
xe.register("handshake", (e) => {
  const t = e ?? {}, n = typeof t.expectedBuildHash == "string" ? t.expectedBuildHash : null;
  if (typeof t.parentOrigin != "string" || typeof t.nonce != "string" || t.nonce.length < 16)
    throw new y("invalid_handshake", "handshake must include parentOrigin and nonce");
  if (n !== null && n !== he.buildHash)
    throw new y("build_hash_mismatch", "sandbox build hash does not match parent expectation");
  const r = XR(t.appearance);
  r && Al(r);
  const i = Eg ? pt() : bp(t.policy === void 0 ? void 0 : mp(t.policy));
  return Eg = !0, {
    accepted: !0,
    channel: Zr,
    version: Yr,
    sandboxOrigin: window.location.origin,
    build: he,
    policy: i
  };
});
xe.register("set-appearance", (e) => (Al(Ox(e)), { accepted: !0 }));
xe.register("status", (e) => {
  const t = e8(e);
  try {
    t.wrapMeta && tn(t.wrapMeta);
    const n = tn(), r = pt();
    return {
      ...n,
      policy: r,
      session: {
        ...n.expiresAt !== void 0 ? { expiresAt: n.expiresAt } : {},
        strict: r.strictApprovals
      }
    };
  } catch (n) {
    throw He(n, "invalid_wrap_meta");
  }
});
xe.register("setup", S8);
xe.register("unlock", _8);
xe.register("lock", () => (zs(), Rs(), en("vault locked"), { ...Ht({ broadcast: !0, reason: "manual-lock" }), policy: pt() }));
xe.register("seal", A8);
xe.register("sealHdWallet", E8);
xe.register("reveal", I8);
xe.register("sign", P8);
xe.register("approveRelease", C8);
xe.register("deleteAuthzAssertion", rB);
xe.register("authorizeSigningPolicyDowngrade", O8);
xe.register("authorizeStandardReveal", B8);
xe.register("beginStandardUpgrade", K8);
xe.register("authorizeStandardUpgrade", U8);
xe.register("completeStandardUpgrade", H8);
xe.register("cancelStandardUpgrade", L8);
xe.register("beginStandardUpgradeKey", z8);
xe.register("authorizeStandardUpgradeKey", M8);
xe.register("completeStandardUpgradeKey", D8);
xe.register("cancelStandardUpgradeKey", F8);
xe.register("verifyStandardUpgradeKey", j8);
xe.register("authorizePasskeyRotate", X8);
xe.register("createReplacementPasskey", J8);
xe.register("verifyReplacementPasskey", Q8);
xe.register("revokePasskeyRotate", eB);
xe.register("cancelPasskeyRotate", tB);
xe.register("resolvePasskeyRotateExpired", nB);
fl(() => en("vault lifecycle reset"));
NP((e) => {
  e.preservePasskeyRotateCustody || en("superseded by another vault operation");
});
eI((e) => xe.emit("vault.state", e));
KP((e) => xe.emit(e));
await s1();
xe.start();
window.addEventListener("pagehide", () => {
  zs(), Rs(), en("sandbox unloaded"), lI();
});
window.addEventListener("beforeunload", () => {
  en("passkey rotation interrupted by unload");
});
iB();
oB();
aB();
window.self !== window.top && document.body.classList.add("embedded");
const jx = globalThis.crypto, sB = { webcrypto: jx }, Vx = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: sB,
  webcrypto: jx
}, Symbol.toStringTag, { value: "Module" }));
export {
  s8 as decodeAuthorizationRequest,
  a8 as serializeAuthorizationRequest
};
