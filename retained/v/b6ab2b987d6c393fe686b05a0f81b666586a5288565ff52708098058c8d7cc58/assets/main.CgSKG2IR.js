function Mg(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in e && e.BYTES_PER_ELEMENT === 1;
}
function er(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(`${n}expected number, got ${typeof e}`);
  }
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new RangeError(`${n}expected integer >= 0, got ${e}`);
  }
}
function tr(e, t, n = "") {
  const r = Mg(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const a = n && `"${n}" `, s = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`, d = a + "expected Uint8Array" + s + ", got " + c;
    throw r ? new RangeError(d) : new TypeError(d);
  }
  return e;
}
function Dg(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new TypeError("Hash must wrapped by utils.createHasher");
  if (er(e.outputLen), er(e.blockLen), e.outputLen < 1)
    throw new Error('"outputLen" must be >= 1');
  if (e.blockLen < 1)
    throw new Error('"blockLen" must be >= 1');
}
function Wo(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function Tf(e, t) {
  tr(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new RangeError('"digestInto() output" expected to be of length >=' + n);
}
function e1(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function nr(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Kl(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Kn(e, t) {
  return e << 32 - t | e >>> t;
}
function Ys(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const t1 = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function n1(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function r1(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = n1(e[t]);
  return e;
}
const zh = t1 ? (e) => e : r1, Fg = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", i1 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function Of(e) {
  if (tr(e), Fg)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += i1[e[n]];
  return t;
}
const dr = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function Hh(e) {
  if (e >= dr._0 && e <= dr._9)
    return e - dr._0;
  if (e >= dr.A && e <= dr.F)
    return e - (dr.A - 10);
  if (e >= dr.a && e <= dr.f)
    return e - (dr.a - 10);
}
function Rf(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  if (Fg)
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
    const a = Hh(e.charCodeAt(o)), s = Hh(e.charCodeAt(o + 1));
    if (a === void 0 || s === void 0) {
      const c = e[o] + e[o + 1];
      throw new RangeError('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = a * 16 + s;
  }
  return r;
}
function o1(...e) {
  let t = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    tr(i), t += i.length;
  }
  const n = new Uint8Array(t);
  for (let r = 0, i = 0; r < e.length; r++) {
    const o = e[r];
    n.set(o, i), i += o.length;
  }
  return n;
}
function Qd(e, t = {}) {
  const n = (i, o) => e(o).update(i).digest(), r = e(void 0);
  return n.outputLen = r.outputLen, n.blockLen = r.blockLen, n.canXOF = r.canXOF, n.create = (i) => e(i), Object.assign(n, t), Object.freeze(n);
}
function Bf(e = 32) {
  er(e, "bytesLength");
  const t = typeof globalThis == "object" ? globalThis.crypto : null;
  if (typeof t?.getRandomValues != "function")
    throw new Error("crypto.getRandomValues must be defined");
  if (e > 65536)
    throw new RangeError(`"bytesLength" expected <= 65536, got ${e}`);
  return t.getRandomValues(new Uint8Array(e));
}
const jg = (e) => ({
  // Current NIST hashAlgs suffixes used here fit in one DER subidentifier octet.
  // Larger suffix values would need base-128 OID encoding and a different length byte.
  oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, e])
});
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Se = (e, t, n) => tr(e, t, n), Vg = er, J = Of, nn = (...e) => o1(...e), Qe = (e) => Rf(e), Kf = Mg, $f = (e) => Bf(e), td = /* @__PURE__ */ BigInt(0), Pu = /* @__PURE__ */ BigInt(1);
function wi(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function Uf(e) {
  if (typeof e == "bigint") {
    if (!zc(e))
      throw new RangeError("positive bigint expected, got " + e);
  } else
    Vg(e);
  return e;
}
function nd(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected number, got type=" + typeof e);
  }
  if (!Number.isSafeInteger(e)) {
    const n = t && `"${t}" `;
    throw new RangeError(n + "expected safe integer, got " + e);
  }
}
function Xs(e) {
  const t = Uf(e).toString(16);
  return t.length & 1 ? "0" + t : t;
}
function Wg(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  return e === "" ? td : BigInt("0x" + e);
}
function Ks(e) {
  return Wg(Of(e));
}
function qo(e) {
  return Wg(Of(Cu(tr(e)).reverse()));
}
function zf(e, t) {
  if (er(t), t === 0)
    throw new RangeError("zero length");
  e = Uf(e);
  const n = e.toString(16);
  if (n.length > t * 2)
    throw new RangeError("number too large");
  return Rf(n.padStart(t * 2, "0"));
}
function qg(e, t) {
  return zf(e, t).reverse();
}
function oe(e, t) {
  if (e = Se(e), t = Se(t), e.length !== t.length)
    return !1;
  let n = 0;
  for (let r = 0; r < e.length; r++)
    n |= e[r] ^ t[r];
  return n === 0;
}
function Cu(e) {
  return Uint8Array.from(Se(e));
}
function a1(e) {
  if (typeof e != "string")
    throw new TypeError("ascii string expected, got " + typeof e);
  return Uint8Array.from(e, (t, n) => {
    const r = t.charCodeAt(0);
    if (t.length !== 1 || r > 127)
      throw new RangeError(`string contains non-ASCII character "${e[n]}" with code ${r} at position ${n}`);
    return r;
  });
}
const zc = (e) => typeof e == "bigint" && td <= e;
function s1(e, t, n) {
  return zc(e) && zc(t) && zc(n) && t <= e && e < n;
}
function rd(e, t, n, r) {
  if (!s1(t, n, r))
    throw new RangeError("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function Hf(e) {
  if (e < td)
    throw new Error("expected non-negative bigint, got " + e);
  let t;
  for (t = 0; e > td; e >>= Pu, t += 1)
    ;
  return t;
}
const Lf = (e) => (Pu << BigInt(e)) - Pu;
function c1(e, t, n) {
  if (er(e, "hashLen"), er(t, "qByteLen"), typeof n != "function")
    throw new TypeError("hmacFn must be a function");
  const r = (w) => new Uint8Array(w), i = Uint8Array.of(), o = Uint8Array.of(0), a = Uint8Array.of(1), s = 1e3;
  let c = r(e), d = r(e), l = 0;
  const u = () => {
    c.fill(1), d.fill(0), l = 0;
  }, f = (...w) => n(d, nn(c, ...w)), p = (w = i) => {
    d = f(o, w), c = f(), w.length !== 0 && (d = f(a, w), c = f());
  }, y = () => {
    if (l++ >= s)
      throw new Error("drbg: tried max amount of iterations");
    let w = 0;
    const m = [];
    for (; w < t; ) {
      c = f();
      const v = c.slice();
      m.push(v), w += c.length;
    }
    return nn(...m);
  };
  return (w, m) => {
    u(), p(w);
    let v;
    for (; (v = m(y())) === void 0; )
      p();
    return u(), v;
  };
}
function ha(e, t = {}, n = {}) {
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
const Lh = () => {
  throw new Error("not implemented");
}, ei = "avibe.vault.crypto", ti = 2, ue = {
  sandboxVersion: "0.1.0",
  // Resource hashes are the authority; this source-input identity additionally
  // binds ready/handshake and same-release top-level ceremony pairing.
  buildHash: "b6ab2b987d6c393fe686b05a0f81b666586a5288565ff52708098058c8d7cc58"
};
function Gg(e) {
  if (!el(e)) return;
  const { up: t, uv: n, be: r, bs: i } = e;
  if (!(typeof t != "boolean" || typeof n != "boolean" || typeof r != "boolean" || typeof i != "boolean"))
    return { up: t, uv: n, be: r, bs: i };
}
function Go(e) {
  if (!el(e)) return;
  const t = Gg(e.auth_flags), { factor_match: n, copy_index: r } = e, i = {};
  return t && (i.auth_flags = t), (n === "matched" || n === "unmatched" || n === "unknown") && (i.factor_match = n), n === "matched" && typeof r == "number" && Number.isInteger(r) && r >= 0 && r < 4294967295 && (i.copy_index = r), t || i.factor_match ? i : void 0;
}
function Nh(e) {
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
class h extends Error {
  code;
  retryable;
  diagnostics;
  madePasskey;
  constructor(t, n, r = !1, i, o) {
    const a = Nh(t);
    super(a ?? n ?? t), this.code = t, this.retryable = r, a && (this.diagnostics = Go(i)), t === "passkey_rotate_expired" && typeof o?.madePasskey == "boolean" && (this.madePasskey = o.madePasskey);
  }
  toPayload() {
    const t = Nh(this.code), n = t ? Go(this.diagnostics) : void 0;
    return {
      code: this.code,
      message: t ?? this.message,
      retryable: this.retryable,
      ...n ? { diagnostics: n } : {},
      ...this.code === "passkey_rotate_expired" && typeof this.madePasskey == "boolean" ? { madePasskey: this.madePasskey } : {}
    };
  }
}
function Mh(e) {
  let t;
  try {
    t = new URL(e);
  } catch {
    return !1;
  }
  const n = t.hostname.toLowerCase();
  return n === "localhost" || n === "127.0.0.1" || n === "::1" || n === "[::1]" ? t.protocol === "http:" || t.protocol === "https:" : !!(t.protocol === "https:" && (n === "avibe.bot" || n.endsWith(".avibe.bot")));
}
function d1(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return t.channel === ei && t.version === ti && typeof t.id == "string" && t.id.length > 0 && typeof t.op == "string";
}
const l1 = /^[A-Za-z0-9_-]{16,128}$/;
function el(e) {
  return typeof e == "object" && e !== null;
}
function u1(e) {
  return el(e) ? e.channel === ei && e.version === ti && e.kind === "event" && e.event === "confirm.surface" : !1;
}
class f1 {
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
        channel: ei,
        version: ti,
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
      channel: ei,
      version: ti,
      build: ue,
      capabilities: {
        operations: Array.from(this.handlers.keys())
      }
    });
  }
  async onMessage(t) {
    if (window.parent === window || t.source !== window.parent || !Mh(t.origin)) return;
    if (u1(t.data)) {
      if (t.origin === this.pinnedParentOrigin && t.source === this.pinnedSource) {
        const c = t.data.surface ?? t.data.payload;
        c !== void 0 && this.recordParentSurfaceEvent(t.data, c);
      }
      return;
    }
    if (!d1(t.data)) return;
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
    if (n.authorizationWindow !== void 0 && (typeof n.authorizationWindow != "string" || !l1.test(n.authorizationWindow))) {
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
        channel: ei,
        version: ti,
        id: n.id,
        ok: !0,
        result: c
      });
    } catch (c) {
      const d = c instanceof h ? c.toPayload() : { code: "internal_error", retryable: !1 };
      this.reply(t.source, { channel: ei, version: ti, id: n.id, ok: !1, error: d }), r && this.clearPin();
    } finally {
      this.activeSurfaceSlots.delete(n.id);
    }
  }
  validateInitialHandshake(t, n) {
    if (t.op !== "handshake" || !el(t.payload)) return null;
    const r = t.payload.parentOrigin, i = t.payload.nonce;
    return typeof r != "string" || r !== n || !Mh(r) || typeof i != "string" || i.length < 16 || i.length > 256 ? null : i;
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
    return { channel: ei, version: ti, id: t, ok: !1, error: { code: n, message: r, retryable: i } };
  }
  reply(t, n) {
    !t || this.pinnedParentOrigin === null || t.postMessage(n, this.pinnedParentOrigin);
  }
  postToParent(t, n) {
    t.postMessage(n, "*");
  }
}
function Nf() {
  return new URLSearchParams((window.location.hash ?? "").slice(1));
}
function Zg(e, t, n, r = {}) {
  const i = new URL(window.location.href);
  return ue.buildHash !== "dev" && (i.pathname = `/v/${ue.buildHash}/index.html`), i.search = "", i.hash = new URLSearchParams({ mode: e, id: t, ...n, ...r }).toString(), i.toString();
}
function ai(e) {
  if (!e || typeof e != "object") return !1;
  const t = e;
  return t.buildHash === ue.buildHash && t.sandboxVersion === ue.sandboxVersion;
}
async function p1() {
  if (ue.buildHash === "dev") return;
  const e = new URL(window.location.href);
  if (e.pathname !== `/v/${ue.buildHash}/index.html` || e.search)
    throw new Error("Sandbox release document URL mismatch");
  const t = document.querySelectorAll('link[rel="stylesheet"]');
  if (t.length !== 1 || !t[0].integrity.startsWith("sha256-") || !t[0].href.startsWith(`${e.origin}/v/${ue.buildHash}/assets/`))
    throw new Error("Sandbox release stylesheet is not pinned");
  const n = t[0];
  n.sheet || await new Promise((r, i) => {
    const o = () => s(new Error("Sandbox release stylesheet failed integrity or loading")), a = () => n.sheet ? s() : o(), s = (d) => {
      clearTimeout(c), n.removeEventListener("load", a), n.removeEventListener("error", o), window.removeEventListener("load", a), window.removeEventListener("pagehide", o), d ? i(d) : r();
    }, c = setTimeout(o, 1e4);
    n.addEventListener("load", a, { once: !0 }), n.addEventListener("error", o, { once: !0 }), window.addEventListener("load", a, { once: !0 }), window.addEventListener("pagehide", o, { once: !0 }), (n.sheet || document.readyState === "complete") && a();
  });
}
class Rn extends Error {
  constructor(t) {
    let n;
    t instanceof Error ? n = t.message : typeof t == "string" ? n = t : n = "", super(n), this.name = this.constructor.name;
  }
}
class Nn extends Rn {
}
class Hc extends Rn {
}
class Js extends Rn {
}
class h1 extends Rn {
}
class y1 extends Rn {
}
class w1 extends Rn {
}
class g1 extends Rn {
}
class m1 extends Rn {
}
class b1 extends Rn {
}
class v1 extends Rn {
}
class Mf extends Rn {
}
const k1 = {}, Yg = x1(globalThis, k1);
function x1(e, t) {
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
async function _1() {
  if (Yg !== void 0 && globalThis.crypto !== void 0)
    return globalThis.crypto.subtle;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Xx);
    return e.subtle;
  } catch (e) {
    throw new Mf(e);
  }
}
class Df {
  constructor() {
    Object.defineProperty(this, "_api", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    });
  }
  async _setup() {
    this._api === void 0 && (this._api = await _1());
  }
}
const Kr = {
  Base: 0,
  Psk: 1,
  Auth: 2,
  AuthPsk: 3
}, Dh = {
  DhkemX25519HkdfSha256: 32
}, Xg = {
  HkdfSha256: 1
}, Ff = {
  Aes128Gcm: 1,
  Aes256Gcm: 2,
  ExportOnly: 65535
}, id = 8192, S1 = 268435456, Fh = 32, Ot = /* @__PURE__ */ new Uint8Array(0), Mn = 0n, wo = 1n, Qs = 2n, A1 = /* @__PURE__ */ new Uint8Array([
  75,
  69,
  77,
  0,
  0
]), jh = /* @__PURE__ */ new Uint8Array([
  72,
  80,
  75,
  69,
  45,
  118,
  49
]);
function Lc(e) {
  return new Uint8Array(Be(e));
}
function Be(e) {
  return e instanceof ArrayBuffer ? e : ArrayBuffer.isView(e) ? new Uint8Array(e.buffer, e.byteOffset, e.byteLength).slice().buffer : new Uint8Array(e).slice().buffer;
}
class E1 extends Df {
  constructor() {
    super(), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Xg.HkdfSha256
    }), Object.defineProperty(this, "hashSize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 0
    }), Object.defineProperty(this, "_suiteId", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Ot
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
    return r.set(jh, 0), r.set(this._suiteId, 7), r.set(t, 7 + this._suiteId.byteLength), r.set(n, 7 + this._suiteId.byteLength + t.byteLength), r;
  }
  buildLabeledInfo(t, n, r) {
    this._checkInit();
    const i = new Uint8Array(9 + this._suiteId.byteLength + t.byteLength + n.byteLength);
    return i.set(new Uint8Array([0, r]), 0), i.set(jh, 2), i.set(this._suiteId, 9), i.set(t, 9 + this._suiteId.byteLength), i.set(n, 9 + this._suiteId.byteLength + t.byteLength), i;
  }
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : Be(t);
    if (r.byteLength !== this.hashSize)
      throw new Nn("The salt length must be the same as the hashSize");
    const i = Be(n), o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
  async expand(t, n, r) {
    await this._setup();
    const i = Be(t), o = await this._api.importKey("raw", i, this.algHash, !1, [
      "sign"
    ]), a = new ArrayBuffer(r), s = new Uint8Array(a);
    let c = Ot;
    const d = Lc(n), l = new Uint8Array(1);
    if (r > 255 * this.hashSize)
      throw new Error("Entropy limit reached");
    const u = new Uint8Array(this.hashSize + d.length + 1);
    for (let f = 1, p = 0; p < s.length; f++)
      l[0] = f, u.set(c, 0), u.set(d, c.length), u.set(l, c.length + d.length), c = new Uint8Array(await this._api.sign("HMAC", o, u.slice(0, c.length + d.length + 1))), s.length - p >= c.length ? (s.set(c, p), p += c.length) : (s.set(c.slice(0, s.length - p), p), p += s.length - p);
    return a;
  }
  async extractAndExpand(t, n, r, i) {
    await this._setup();
    const o = Be(n), a = await this._api.importKey("raw", o, "HKDF", !1, ["deriveBits"]);
    return await this._api.deriveBits({
      name: "HKDF",
      hash: this.algHash.hash,
      salt: Be(t),
      info: Be(r)
    }, a, i * 8);
  }
  async labeledExtract(t, n, r) {
    return await this.extract(t, this.buildLabeledIkm(n, r));
  }
  async labeledExpand(t, n, r, i) {
    return await this.expand(t, this.buildLabeledInfo(n, r, i), i);
  }
  _checkInit() {
    if (this._suiteId === Ot)
      throw new Error("Not initialized. Call init()");
  }
}
class Jg extends E1 {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Xg.HkdfSha256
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
const Aa = (e) => typeof e == "object" && e !== null && typeof e.privateKey == "object" && typeof e.publicKey == "object";
function Da(e, t) {
  if (t <= 0)
    throw new Error("i2Osp: too small size");
  if (e >= 256 ** t)
    throw new Error("i2Osp: too large integer");
  const n = new Uint8Array(t);
  for (let r = 0; r < t && e; r++)
    n[t - (r + 1)] = e % 256, e = Math.floor(e / 256);
  return n;
}
function ec(e, t) {
  const n = new Uint8Array(e.length + t.length);
  return n.set(e, 0), n.set(t, e.length), n;
}
function Vh(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = atob(t), r = new Uint8Array(n.length);
  for (let i = 0; i < n.length; i++)
    r[i] = n.charCodeAt(i);
  return r;
}
async function I1() {
  if (typeof Yg < "u" && globalThis.crypto !== void 0)
    return globalThis.crypto;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Xx);
    return e;
  } catch {
    throw new Error("failed to load Crypto");
  }
}
function P1(e, t) {
  if (e.byteLength !== t.byteLength)
    throw new Error("xor: different length inputs");
  const n = new Uint8Array(e.byteLength);
  for (let r = 0; r < e.byteLength; r++)
    n[r] = e[r] ^ t[r];
  return n;
}
const C1 = /* @__PURE__ */ new Uint8Array([
  101,
  97,
  101,
  95,
  112,
  114,
  107
]), T1 = /* @__PURE__ */ new Uint8Array([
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
function O1(e, t, n) {
  const r = new Uint8Array(e.length + t.length + n.length);
  return r.set(e, 0), r.set(t, e.length), r.set(n, e.length + t.length), r;
}
class R1 {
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
    const i = new Uint8Array(A1);
    i.set(Da(this.id, 2), 3), this._kdf.init(i);
  }
  async serializePublicKey(t) {
    return await this._prim.serializePublicKey(t);
  }
  async deserializePublicKey(t) {
    return await this._prim.deserializePublicKey(Be(t));
  }
  async serializePrivateKey(t) {
    return await this._prim.serializePrivateKey(t);
  }
  async deserializePrivateKey(t) {
    return await this._prim.deserializePrivateKey(Be(t));
  }
  async importKey(t, n, r = !0) {
    return await this._prim.importKey(t, n, r);
  }
  async generateKeyPair() {
    return await this._prim.generateKeyPair();
  }
  async deriveKeyPair(t) {
    const n = Be(t);
    if (n.byteLength > id)
      throw new Nn("Too long ikm");
    return await this._prim.deriveKeyPair(n);
  }
  async encap(t) {
    let n;
    t.ekm === void 0 ? n = await this.generateKeyPair() : Aa(t.ekm) ? n = t.ekm : n = await this.deriveKeyPair(t.ekm);
    const r = await this._prim.serializePublicKey(n.publicKey), i = await this._prim.serializePublicKey(t.recipientPublicKey);
    try {
      let o;
      if (t.senderKey === void 0)
        o = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey));
      else {
        const c = Aa(t.senderKey) ? t.senderKey.privateKey : t.senderKey, d = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey)), l = new Uint8Array(await this._prim.dh(c, t.recipientPublicKey));
        o = ec(d, l);
      }
      let a;
      if (t.senderKey === void 0)
        a = ec(new Uint8Array(r), new Uint8Array(i));
      else {
        const c = Aa(t.senderKey) ? t.senderKey.publicKey : await this._prim.derivePublicKey(t.senderKey), d = await this._prim.serializePublicKey(c);
        a = O1(new Uint8Array(r), new Uint8Array(i), new Uint8Array(d));
      }
      const s = await this._generateSharedSecret(o, a);
      return {
        enc: r,
        sharedSecret: s
      };
    } catch (o) {
      throw new h1(o);
    }
  }
  async decap(t) {
    const n = Be(t.enc), r = await this._prim.deserializePublicKey(n), i = Aa(t.recipientKey) ? t.recipientKey.privateKey : t.recipientKey, o = Aa(t.recipientKey) ? t.recipientKey.publicKey : await this._prim.derivePublicKey(t.recipientKey), a = await this._prim.serializePublicKey(o);
    try {
      let s;
      if (t.senderPublicKey === void 0)
        s = new Uint8Array(await this._prim.dh(i, r));
      else {
        const d = new Uint8Array(await this._prim.dh(i, r)), l = new Uint8Array(await this._prim.dh(i, t.senderPublicKey));
        s = ec(d, l);
      }
      let c;
      if (t.senderPublicKey === void 0)
        c = ec(new Uint8Array(n), new Uint8Array(a));
      else {
        const d = await this._prim.serializePublicKey(t.senderPublicKey);
        c = new Uint8Array(n.byteLength + a.byteLength + d.byteLength), c.set(new Uint8Array(n), 0), c.set(new Uint8Array(a), n.byteLength), c.set(new Uint8Array(d), n.byteLength + a.byteLength);
      }
      return await this._generateSharedSecret(s, c);
    } catch (s) {
      throw new y1(s);
    }
  }
  async _generateSharedSecret(t, n) {
    const r = this._kdf.buildLabeledIkm(C1, t), i = this._kdf.buildLabeledInfo(T1, n, this.secretSize);
    return await this._kdf.extractAndExpand(Ot, r, i, this.secretSize);
  }
}
const tc = ["deriveBits"], B1 = /* @__PURE__ */ new Uint8Array([
  100,
  107,
  112,
  95,
  112,
  114,
  107
]), K1 = /* @__PURE__ */ new Uint8Array([115, 107]);
class go {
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
class $1 {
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
      return Promise.reject(new Hc(n));
    }
  }
  async deserializePublicKey(t) {
    try {
      return await this._importRawKey(Be(t), !0);
    } catch (n) {
      throw new Js(n);
    }
  }
  serializePrivateKey(t) {
    try {
      return Promise.resolve(t.key.buffer);
    } catch (n) {
      return Promise.reject(new Hc(n));
    }
  }
  async deserializePrivateKey(t) {
    try {
      return await this._importRawKey(Be(t), !1);
    } catch (n) {
      throw new Js(n);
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
      throw new Js(i);
    }
  }
  async generateKeyPair() {
    try {
      const t = await this._curve.utils.randomSecretKey(), n = new go(this._algName, t, "private", tc);
      return { publicKey: await this.derivePublicKey(n), privateKey: n };
    } catch (t) {
      throw new Mf(t);
    }
  }
  async deriveKeyPair(t) {
    try {
      const n = Be(t), r = await this._hkdf.labeledExtract(Ot.buffer, B1, new Uint8Array(n)), i = await this._hkdf.labeledExpand(r, K1, Ot, this._nSk), o = new go(this._algName, new Uint8Array(i), "private", tc);
      return {
        privateKey: o,
        publicKey: await this.derivePublicKey(o)
      };
    } catch (n) {
      throw new v1(n);
    }
  }
  derivePublicKey(t) {
    try {
      const n = this._curve.getPublicKey(t.key);
      return Promise.resolve(new go(this._algName, n, "public"));
    } catch (n) {
      return Promise.reject(new Js(n));
    }
  }
  dh(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t.key, n.key).buffer);
    } catch (r) {
      return Promise.reject(new Hc(r));
    }
  }
  _importRawKey(t, n) {
    return new Promise((r, i) => {
      n && t.byteLength !== this._nPk && i(new Error("Invalid length of the key")), !n && t.byteLength !== this._nSk && i(new Error("Invalid length of the key")), r(new go(this._algName, new Uint8Array(t), n ? "public" : "private", n ? [] : tc));
    });
  }
  _importJWK(t, n) {
    return new Promise((r, i) => {
      t.kty !== "OKP" && i(new Error(`Invalid kty: ${t.kty}`)), t.crv !== this._algName && i(new Error(`Invalid crv: ${t.crv}`)), n ? (typeof t.d < "u" && i(new Error("Invalid key: `d` should not be set")), typeof t.x != "string" && i(new Error("Invalid key: `x` not found")), r(new go(this._algName, Vh(t.x), "public"))) : (typeof t.d != "string" && i(new Error("Invalid key: `d` not found")), r(new go(this._algName, Vh(t.d), "private", tc)));
    });
  }
}
const U1 = ["encrypt", "decrypt"];
function z1(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function is(e, t = "") {
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new Error(`${n}expected integer >0, got ${e}`);
  }
}
function _r(e, t, n = "") {
  const r = z1(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const a = n && `"${n}" `, s = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(a + "expected Uint8Array" + s + ", got " + c);
  }
  return e;
}
function od(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function H1(e, t) {
  _r(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new Error('"digestInto() output" expected to be of length >=' + n);
}
function L1(e) {
  if (typeof e == "bigint") {
    if (!Nc(e))
      throw new Error("positive bigint expected, got " + e);
  } else
    is(e);
  return e;
}
function ad(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
const N1 = /* @__PURE__ */ new Uint32Array([287454020]), M1 = /* @__PURE__ */ new Uint8Array(N1.buffer);
M1[0];
function $l(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function $n(e, t) {
  return e << 32 - t | e >>> t;
}
const Qg = /* @ts-ignore: to use toHex */ typeof Uint8Array.from([]).toHex == "function" && // @ts-ignore: to use fromHex
typeof Uint8Array.fromHex == "function", D1 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0")), F1 = [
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
function j1(e) {
  if (_r(e), Qg)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += D1[e[n]];
  return t;
}
const lr = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function Tu(e) {
  if (e >= lr._0 && e <= lr._9)
    return e - lr._0;
  if (e >= lr.A && e <= lr.F)
    return e - (lr.A - 10);
  if (e >= lr.a && e <= lr.f)
    return e - (lr.a - 10);
}
function V1(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (Qg)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const a = Tu(e.charCodeAt(o)), s = Tu(e.charCodeAt(o + 1));
    if (a === void 0 || s === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = a * 16 + s;
  }
  return r;
}
function W1(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  let t = Mn;
  for (let n = 0; n < e.length; n++) {
    const r = Tu(e.charCodeAt(n));
    if (r === void 0)
      throw new Error('hex string expected, got non-hex character "' + e[n] + '" at index ' + n);
    t = t << 4n | F1[r];
  }
  return t;
}
function q1(e) {
  is(e, "numberToBigint");
  let t = e, n = Mn, r = 1n;
  for (; t > 0; )
    t % 2 === 1 && (n += r), t = Math.floor(t / 2), r <<= 1n;
  return n;
}
function Wh(e) {
  return W1(j1(Ou(_r(e)).reverse()));
}
function G1(e, t) {
  is(t), e = L1(e);
  const n = V1(e.toString(16).padStart(t * 2, "0"));
  if (n.length !== t)
    throw new Error("number too large");
  return n;
}
function Z1(e, t) {
  return G1(e, t).reverse();
}
function Ou(e) {
  return Uint8Array.from(e);
}
function Nc(e) {
  return typeof e == "bigint" && Mn <= e;
}
function Y1(e, t, n) {
  return Nc(e) && Nc(t) && Nc(n) && t <= e && e < n;
}
function qh(e, t, n, r) {
  if (!Y1(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function X1(e, t = {}, n = {}) {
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
async function J1(e = 32) {
  const t = await I1(), n = new Uint8Array(e);
  return t.getRandomValues(n), n;
}
function Q1(e) {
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
function e2(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash must wrapped by utils.createHasher");
  is(e.outputLen), is(e.blockLen);
}
function t2(e, t = {}) {
  const n = (o, a) => e(a).update(o).digest(), r = e(void 0), i = Object.assign(n, {
    outputLen: r.outputLen,
    blockLen: r.blockLen,
    create: (o) => e(o),
    ...t
  });
  return Object.freeze(i);
}
let em = class {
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
    }), e2(t), _r(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), ad(i);
  }
  update(t) {
    return od(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    od(this), _r(t, this.outputLen, "output"), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const tm = (e, t, n) => new em(e, t).update(n).digest();
tm.create = (e, t) => new em(e, t);
function n2(e, t, n) {
  return e & t ^ ~e & n;
}
function r2(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let i2 = class {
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
    }), this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = $l(this.buffer);
  }
  update(t) {
    od(this), _r(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = $l(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    od(this), H1(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, ad(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, q1(this.length * 8), o), this.process(r, 0);
    const s = $l(t), c = this.outputLen;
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
const $r = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), o2 = /* @__PURE__ */ Uint32Array.from([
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
]), Ur = /* @__PURE__ */ new Uint32Array(64);
let a2 = class extends i2 {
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
      Ur[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Ur[u - 15], p = Ur[u - 2], y = $n(f, 7) ^ $n(f, 18) ^ f >>> 3, g = $n(p, 17) ^ $n(p, 19) ^ p >>> 10;
      Ur[u] = g + Ur[u - 7] + y + Ur[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = $n(s, 6) ^ $n(s, 11) ^ $n(s, 25), p = l + f + n2(s, c, d) + o2[u] + Ur[u] | 0, g = ($n(r, 2) ^ $n(r, 13) ^ $n(r, 22)) + r2(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    ad(Ur);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), ad(this.buffer);
  }
}, s2 = class extends a2 {
  constructor() {
    super(32), Object.defineProperty(this, "A", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: $r[0] | 0
    }), Object.defineProperty(this, "B", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: $r[1] | 0
    }), Object.defineProperty(this, "C", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: $r[2] | 0
    }), Object.defineProperty(this, "D", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: $r[3] | 0
    }), Object.defineProperty(this, "E", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: $r[4] | 0
    }), Object.defineProperty(this, "F", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: $r[5] | 0
    }), Object.defineProperty(this, "G", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: $r[6] | 0
    }), Object.defineProperty(this, "H", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: $r[7] | 0
    });
  }
};
const c2 = /* @__PURE__ */ t2(
  () => new s2(),
  /* @__PURE__ */ Q1(1)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function nm(e, t) {
  const n = e % t;
  return n >= Mn ? n : t + n;
}
function wn(e, t, n) {
  let r = e;
  for (; t-- > Mn; )
    r *= r, r %= n;
  return r;
}
function d2(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function l2(e) {
  return X1(e, {
    adjustScalarBytes: "function",
    powPminus2: "function"
  }), Object.freeze({ ...e });
}
function u2(e) {
  const t = l2(e), { P: n, type: r, adjustScalarBytes: i, powPminus2: o, randomBytes: a } = t, s = r === "x25519";
  if (!s && r !== "x448")
    throw new Error("invalid type");
  const c = a || J1, d = s ? 255n : 448n, l = s ? 32 : 56, u = s ? 9n : 5n, f = s ? 121665n : 39081n, p = s ? Qs ** 254n : Qs ** 447n, y = s ? 8n * Qs ** 251n - wo : 4n * Qs ** 445n - wo, g = p + y + wo, w = (_) => nm(_, n), m = v(u);
  function v(_) {
    return Z1(w(_), l);
  }
  function x(_) {
    const S = Ou(_r(_, l, "uCoordinate"));
    return s && (S[31] &= 127), w(Wh(S));
  }
  function b(_) {
    return Wh(i(Ou(_r(_, l, "scalar"))));
  }
  function k(_, S) {
    const O = N(x(S), b(_));
    if (O === Mn)
      throw new Error("invalid private or public key received");
    return v(O);
  }
  function R(_) {
    return k(_, m);
  }
  const K = R, H = k;
  function C(_, S, O) {
    const z = w(_ * (S - O));
    return S = w(S - z), O = w(O + z), { x_2: S, x_3: O };
  }
  function N(_, S) {
    qh("u", _, Mn, n), qh("scalar", S, p, g);
    const O = S, z = _;
    let P = wo, E = Mn, T = _, B = wo, U = Mn;
    for (let $ = d - 1n; $ >= Mn; $--) {
      const M = O >> $ & wo;
      U ^= M, { x_2: P, x_3: T } = C(U, P, T), { x_2: E, x_3: B } = C(U, E, B), U = M;
      const D = P + E, V = w(D * D), L = P - E, Z = w(L * L), G = V - Z, X = T + B, Y = T - B, ie = w(Y * D), te = w(X * L), ze = ie + te, st = ie - te;
      T = w(ze * ze), B = w(z * w(st * st)), P = w(V * Z), E = w(G * (V + w(f * G)));
    }
    ({ x_2: P, x_3: T } = C(U, P, T)), { x_2: E, x_3: B } = C(U, E, B);
    const j = o(E);
    return w(P * j);
  }
  const W = {
    secretKey: l,
    publicKey: l,
    seed: l
  }, I = async (_) => (_ === void 0 && (_ = await c(l)), _r(_, W.seed, "seed"), _), A = { randomSecretKey: I };
  return Object.freeze({
    keygen: d2(I, K),
    getSharedSecret: H,
    getPublicKey: K,
    scalarMult: k,
    scalarMultBase: R,
    utils: A,
    GuBytes: m.slice(),
    lengths: W
  });
}
class f2 extends Df {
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
    }), this._rawKey = Be(t);
  }
  async seal(t, n, r) {
    await this._setupKey();
    const i = {
      name: "AES-GCM",
      iv: Be(t),
      additionalData: Be(r)
    };
    return await this._api.encrypt(i, this._key, Be(n));
  }
  async open(t, n, r) {
    await this._setupKey();
    const i = {
      name: "AES-GCM",
      iv: Be(t),
      additionalData: Be(r)
    };
    return await this._api.decrypt(i, this._key, Be(n));
  }
  async _setupKey() {
    if (this._key !== void 0)
      return;
    await this._setup();
    const t = await this._importKey(this._rawKey);
    new Uint8Array(this._rawKey).fill(0), this._key = t;
  }
  async _importKey(t) {
    return await this._api.importKey("raw", t, { name: "AES-GCM" }, !0, U1);
  }
}
class p2 {
  constructor() {
    Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Ff.Aes128Gcm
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
    return new f2(t);
  }
}
class h2 extends p2 {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Ff.Aes256Gcm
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
function Gh() {
  return new Promise((e, t) => {
    t(new Mf("Not supported"));
  });
}
const y2 = new Uint8Array([115, 101, 99]);
class jf {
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
    return await Gh();
  }
  async open(t, n) {
    return await Gh();
  }
  async export(t, n) {
    const r = Be(t);
    if (r.byteLength > id)
      throw new Nn("Too long exporter context");
    try {
      return await this._kdf.labeledExpand(this.exporterSecret, y2, new Uint8Array(r), n);
    } catch (i) {
      throw new w1(i);
    }
  }
}
class w2 extends jf {
}
class g2 extends jf {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), this.enc = i;
  }
}
class rm extends jf {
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
    const n = Da(t.seq, t.baseNonce.byteLength);
    return P1(t.baseNonce, n).buffer;
  }
  incrementSeq(t) {
    if (t.seq > Number.MAX_SAFE_INTEGER)
      throw new b1("Message limit reached");
    t.seq += 1;
  }
}
var m2 = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, b2 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Mc;
class im {
  constructor() {
    Mc.set(this, Promise.resolve());
  }
  async lock() {
    let t;
    const n = new Promise((i) => {
      t = i;
    }), r = m2(this, Mc, "f");
    return b2(this, Mc, n, "f"), await r, t;
  }
}
Mc = /* @__PURE__ */ new WeakMap();
var Zh = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, v2 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Ka;
class k2 extends rm {
  constructor() {
    super(...arguments), Ka.set(this, void 0);
  }
  async open(t, n = Ot.buffer) {
    v2(this, Ka, Zh(this, Ka, "f") ?? new im(), "f");
    const r = await Zh(this, Ka, "f").lock();
    let i;
    try {
      i = await this._ctx.key.open(this.computeNonce(this._ctx), Be(t), Be(n));
    } catch (o) {
      throw new m1(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
Ka = /* @__PURE__ */ new WeakMap();
var Yh = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, x2 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, $a;
class _2 extends rm {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), $a.set(this, void 0), this.enc = i;
  }
  async seal(t, n = Ot.buffer) {
    x2(this, $a, Yh(this, $a, "f") ?? new im(), "f");
    const r = await Yh(this, $a, "f").lock();
    let i;
    try {
      i = await this._ctx.key.seal(this.computeNonce(this._ctx), Be(t), Be(n));
    } catch (o) {
      throw new g1(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
$a = /* @__PURE__ */ new WeakMap();
const S2 = new Uint8Array([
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
]), A2 = new Uint8Array([101, 120, 112]), E2 = new Uint8Array([
  105,
  110,
  102,
  111,
  95,
  104,
  97,
  115,
  104
]), I2 = new Uint8Array([107, 101, 121]), P2 = new Uint8Array([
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
]), C2 = new Uint8Array([115, 101, 99, 114, 101, 116]), T2 = new Uint8Array([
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
class O2 extends Df {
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
      throw new Nn("KemId cannot be used");
    if (this._kem = t.kem, typeof t.kdf == "number")
      throw new Nn("KdfId cannot be used");
    if (this._kdf = t.kdf, typeof t.aead == "number")
      throw new Nn("AeadId cannot be used");
    this._aead = t.aead, this._suiteId = new Uint8Array(T2), this._suiteId.set(Da(this._kem.id, 2), 4), this._suiteId.set(Da(this._kdf.id, 2), 6), this._suiteId.set(Da(this._aead.id, 2), 8), this._kdf.init(this._suiteId);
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
    return t.psk !== void 0 ? r = t.senderKey !== void 0 ? Kr.AuthPsk : Kr.Psk : r = t.senderKey !== void 0 ? Kr.Auth : Kr.Base, await this._keyScheduleS(r, n.sharedSecret, n.enc, t);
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
    return t.psk !== void 0 ? r = t.senderPublicKey !== void 0 ? Kr.AuthPsk : Kr.Psk : r = t.senderPublicKey !== void 0 ? Kr.Auth : Kr.Base, await this._keyScheduleR(r, n, t);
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
  async seal(t, n, r = Ot.buffer) {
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
  async open(t, n, r = Ot.buffer) {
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
    const i = r.psk === void 0 ? Ot : Lc(r.psk.id), o = await this._kdf.labeledExtract(Ot, P2, i), a = r.info === void 0 ? Ot : Lc(r.info), s = await this._kdf.labeledExtract(Ot, E2, a), c = new Uint8Array(1 + o.byteLength + s.byteLength);
    c.set(new Uint8Array([t]), 0), c.set(new Uint8Array(o), 1), c.set(new Uint8Array(s), 1 + o.byteLength);
    const d = r.psk === void 0 ? Ot : Lc(r.psk.key), l = this._kdf.buildLabeledIkm(C2, d), u = this._kdf.buildLabeledInfo(A2, c, this._kdf.hashSize), f = await this._kdf.extractAndExpand(n, l, u, this._kdf.hashSize);
    if (this._aead.id === Ff.ExportOnly)
      return { aead: this._aead, exporterSecret: f };
    const p = this._kdf.buildLabeledInfo(I2, c, this._aead.keySize), y = await this._kdf.extractAndExpand(n, l, p, this._aead.keySize), g = this._kdf.buildLabeledInfo(S2, c, this._aead.nonceSize), w = await this._kdf.extractAndExpand(n, l, g, this._aead.nonceSize);
    return {
      aead: this._aead,
      exporterSecret: f,
      key: y,
      baseNonce: new Uint8Array(w),
      seq: 0
    };
  }
  async _keyScheduleS(t, n, r, i) {
    const o = await this._keySchedule(t, n, i);
    return o.key === void 0 ? new g2(this._api, this._kdf, o.exporterSecret, r) : new _2(this._api, this._kdf, o, r);
  }
  async _keyScheduleR(t, n, r) {
    const i = await this._keySchedule(t, n, r);
    return i.key === void 0 ? new w2(this._api, this._kdf, i.exporterSecret) : new k2(this._api, this._kdf, i);
  }
  _validateInputLength(t) {
    if (t.info !== void 0 && t.info.byteLength > S1)
      throw new Nn("Too long info");
    if (t.psk !== void 0) {
      if (t.psk.key.byteLength < Fh)
        throw new Nn(`PSK must have at least ${Fh} bytes`);
      if (t.psk.key.byteLength > id)
        throw new Nn("Too long psk.key");
      if (t.psk.id.byteLength > id)
        throw new Nn("Too long psk.id");
    }
  }
}
class R2 extends O2 {
}
let B2 = class extends Jg {
};
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const K2 = 1n, Xh = 2n, $2 = 3n, U2 = 5n, om = 0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffedn;
function z2(e) {
  const t = 10n, n = 20n, r = 40n, i = 80n, o = om, s = e * e % o * e % o, c = wn(s, Xh, o) * s % o, d = wn(c, K2, o) * e % o, l = wn(d, U2, o) * d % o, u = wn(l, t, o) * l % o, f = wn(u, n, o) * u % o, p = wn(f, r, o) * f % o, y = wn(p, i, o) * p % o, g = wn(y, i, o) * p % o, w = wn(g, t, o) * l % o;
  return { pow_p_5_8: wn(w, Xh, o) * e % o, b2: s };
}
function H2(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const L2 = /* @__PURE__ */ (() => {
  const e = om;
  return u2({
    P: e,
    type: "x25519",
    powPminus2: (t) => {
      const { pow_p_5_8: n, b2: r } = z2(t);
      return nm(wn(n, $2, e) * r, e);
    },
    adjustScalarBytes: H2
  });
})();
class N2 extends Jg {
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : Be(t), i = Be(n);
    if (r.byteLength !== this.hashSize)
      return tm(c2, new Uint8Array(r), new Uint8Array(i)).buffer;
    const o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
}
class M2 extends $1 {
  constructor(t) {
    super("X25519", 32, L2, t);
  }
  derive(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t, n));
    } catch (r) {
      return Promise.reject(new Hc(r));
    }
  }
}
class D2 extends R1 {
  constructor() {
    const t = new N2();
    super(Dh.DhkemX25519HkdfSha256, new M2(t), t), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Dh.DhkemX25519HkdfSha256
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
function F2(e, t, n) {
  return e & t ^ ~e & n;
}
function j2(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Vf = class {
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
    this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Kl(this.buffer);
  }
  update(t) {
    Wo(this), tr(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = Kl(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    Wo(this), Tf(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, nr(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const s = Kl(t), c = this.outputLen;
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
const zr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), _t = /* @__PURE__ */ Uint32Array.from([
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
]), nc = /* @__PURE__ */ BigInt(2 ** 32 - 1), Jh = /* @__PURE__ */ BigInt(32);
function V2(e, t = !1) {
  return t ? { h: Number(e & nc), l: Number(e >> Jh & nc) } : { h: Number(e >> Jh & nc) | 0, l: Number(e & nc) | 0 };
}
function am(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: a, l: s } = V2(e[o], t);
    [r[o], i[o]] = [a, s];
  }
  return [r, i];
}
const Qh = (e, t, n) => e >>> n, ey = (e, t, n) => e << 32 - n | t >>> n, mo = (e, t, n) => e >>> n | t << 32 - n, bo = (e, t, n) => e << 32 - n | t >>> n, rc = (e, t, n) => e << 64 - n | t >>> n - 32, ic = (e, t, n) => e >>> n - 32 | t << 64 - n, W2 = (e, t, n) => e << n | t >>> 32 - n, q2 = (e, t, n) => t << n | e >>> 32 - n, G2 = (e, t, n) => t << n - 32 | e >>> 64 - n, Z2 = (e, t, n) => e << n - 32 | t >>> 64 - n;
function ur(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const Y2 = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), X2 = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, J2 = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), Q2 = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, e_ = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), t_ = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, n_ = /* @__PURE__ */ Uint32Array.from([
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
]), Hr = /* @__PURE__ */ new Uint32Array(64);
class r_ extends Vf {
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
      Hr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Hr[u - 15], p = Hr[u - 2], y = Kn(f, 7) ^ Kn(f, 18) ^ f >>> 3, g = Kn(p, 17) ^ Kn(p, 19) ^ p >>> 10;
      Hr[u] = g + Hr[u - 7] + y + Hr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Kn(s, 6) ^ Kn(s, 11) ^ Kn(s, 25), p = l + f + F2(s, c, d) + n_[u] + Hr[u] | 0, g = (Kn(r, 2) ^ Kn(r, 13) ^ Kn(r, 22)) + j2(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    nr(Hr);
  }
  destroy() {
    this.destroyed = !0, this.set(0, 0, 0, 0, 0, 0, 0, 0), nr(this.buffer);
  }
}
class i_ extends r_ {
  // We cannot use array here since array allows indexing by variable
  // which means optimizer/compiler cannot use registers.
  A = zr[0] | 0;
  B = zr[1] | 0;
  C = zr[2] | 0;
  D = zr[3] | 0;
  E = zr[4] | 0;
  F = zr[5] | 0;
  G = zr[6] | 0;
  H = zr[7] | 0;
  constructor() {
    super(32);
  }
}
const sm = am([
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
].map((e) => BigInt(e))), o_ = sm[0], a_ = sm[1], Lr = /* @__PURE__ */ new Uint32Array(80), Nr = /* @__PURE__ */ new Uint32Array(80);
class s_ extends Vf {
  constructor(t) {
    super(128, t, 16, !1);
  }
  // prettier-ignore
  get() {
    const { Ah: t, Al: n, Bh: r, Bl: i, Ch: o, Cl: a, Dh: s, Dl: c, Eh: d, El: l, Fh: u, Fl: f, Gh: p, Gl: y, Hh: g, Hl: w } = this;
    return [t, n, r, i, o, a, s, c, d, l, u, f, p, y, g, w];
  }
  // prettier-ignore
  set(t, n, r, i, o, a, s, c, d, l, u, f, p, y, g, w) {
    this.Ah = t | 0, this.Al = n | 0, this.Bh = r | 0, this.Bl = i | 0, this.Ch = o | 0, this.Cl = a | 0, this.Dh = s | 0, this.Dl = c | 0, this.Eh = d | 0, this.El = l | 0, this.Fh = u | 0, this.Fl = f | 0, this.Gh = p | 0, this.Gl = y | 0, this.Hh = g | 0, this.Hl = w | 0;
  }
  process(t, n) {
    for (let x = 0; x < 16; x++, n += 4)
      Lr[x] = t.getUint32(n), Nr[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const b = Lr[x - 15] | 0, k = Nr[x - 15] | 0, R = mo(b, k, 1) ^ mo(b, k, 8) ^ Qh(b, k, 7), K = bo(b, k, 1) ^ bo(b, k, 8) ^ ey(b, k, 7), H = Lr[x - 2] | 0, C = Nr[x - 2] | 0, N = mo(H, C, 19) ^ rc(H, C, 61) ^ Qh(H, C, 6), W = bo(H, C, 19) ^ ic(H, C, 61) ^ ey(H, C, 6), I = J2(K, W, Nr[x - 7], Nr[x - 16]), A = Q2(I, R, N, Lr[x - 7], Lr[x - 16]);
      Lr[x] = A | 0, Nr[x] = I | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: a, Ch: s, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: y, Gh: g, Gl: w, Hh: m, Hl: v } = this;
    for (let x = 0; x < 80; x++) {
      const b = mo(u, f, 14) ^ mo(u, f, 18) ^ rc(u, f, 41), k = bo(u, f, 14) ^ bo(u, f, 18) ^ ic(u, f, 41), R = u & p ^ ~u & g, K = f & y ^ ~f & w, H = e_(v, k, K, a_[x], Nr[x]), C = t_(H, m, b, R, o_[x], Lr[x]), N = H | 0, W = mo(r, i, 28) ^ rc(r, i, 34) ^ rc(r, i, 39), I = bo(r, i, 28) ^ ic(r, i, 34) ^ ic(r, i, 39), A = r & o ^ r & s ^ o & s, _ = i & a ^ i & c ^ a & c;
      m = g | 0, v = w | 0, g = p | 0, w = y | 0, p = u | 0, y = f | 0, { h: u, l: f } = ur(d | 0, l | 0, C | 0, N | 0), d = s | 0, l = c | 0, s = o | 0, c = a | 0, o = r | 0, a = i | 0;
      const S = Y2(N, I, _);
      r = X2(S, C, W, A), i = S | 0;
    }
    ({ h: r, l: i } = ur(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: a } = ur(this.Bh | 0, this.Bl | 0, o | 0, a | 0), { h: s, l: c } = ur(this.Ch | 0, this.Cl | 0, s | 0, c | 0), { h: d, l } = ur(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = ur(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: y } = ur(this.Fh | 0, this.Fl | 0, p | 0, y | 0), { h: g, l: w } = ur(this.Gh | 0, this.Gl | 0, g | 0, w | 0), { h: m, l: v } = ur(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, a, s, c, d, l, u, f, p, y, g, w, m, v);
  }
  roundClean() {
    nr(Lr, Nr);
  }
  destroy() {
    this.destroyed = !0, nr(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
class c_ extends s_ {
  Ah = _t[0] | 0;
  Al = _t[1] | 0;
  Bh = _t[2] | 0;
  Bl = _t[3] | 0;
  Ch = _t[4] | 0;
  Cl = _t[5] | 0;
  Dh = _t[6] | 0;
  Dl = _t[7] | 0;
  Eh = _t[8] | 0;
  El = _t[9] | 0;
  Fh = _t[10] | 0;
  Fl = _t[11] | 0;
  Gh = _t[12] | 0;
  Gl = _t[13] | 0;
  Hh = _t[14] | 0;
  Hl = _t[15] | 0;
  constructor() {
    super(64);
  }
}
const le = /* @__PURE__ */ Qd(
  () => new i_(),
  /* @__PURE__ */ jg(1)
), Ru = /* @__PURE__ */ Qd(
  () => new c_(),
  /* @__PURE__ */ jg(3)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Pt = /* @__PURE__ */ BigInt(0), tt = /* @__PURE__ */ BigInt(1), Ki = /* @__PURE__ */ BigInt(2), cm = /* @__PURE__ */ BigInt(3), dm = /* @__PURE__ */ BigInt(4), lm = /* @__PURE__ */ BigInt(5), d_ = /* @__PURE__ */ BigInt(7), um = /* @__PURE__ */ BigInt(8), l_ = /* @__PURE__ */ BigInt(9), fm = /* @__PURE__ */ BigInt(16);
function rt(e, t) {
  if (t <= Pt)
    throw new Error("mod: expected positive modulus, got " + t);
  const n = e % t;
  return n >= Pt ? n : t + n;
}
function Xe(e, t, n) {
  if (t < Pt)
    throw new Error("pow2: expected non-negative exponent, got " + t);
  let r = e;
  for (; t-- > Pt; )
    r *= r, r %= n;
  return r;
}
function ty(e, t) {
  if (e === Pt)
    throw new Error("invert: expected non-zero number");
  if (t <= Pt)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = rt(e, t), r = t, i = Pt, o = tt;
  for (; n !== Pt; ) {
    const s = r / n, c = r - n * s, d = i - o * s;
    r = n, n = c, i = o, o = d;
  }
  if (r !== tt)
    throw new Error("invert: does not exist");
  return rt(i, t);
}
function Wf(e, t, n) {
  const r = e;
  if (!r.eql(r.sqr(t), n))
    throw new Error("Cannot find square root");
}
function pm(e, t) {
  const n = e, r = (n.ORDER + tt) / dm, i = n.pow(t, r);
  return Wf(n, i, t), i;
}
function u_(e, t) {
  const n = e, r = (n.ORDER - lm) / um, i = n.mul(t, Ki), o = n.pow(i, r), a = n.mul(t, o), s = n.mul(n.mul(a, Ki), o), c = n.mul(a, n.sub(s, n.ONE));
  return Wf(n, c, t), c;
}
function f_(e) {
  const t = tl(e), n = hm(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), a = (e + d_) / fm;
  return ((s, c) => {
    const d = s;
    let l = d.pow(c, a), u = d.mul(l, r);
    const f = d.mul(l, i), p = d.mul(l, o), y = d.eql(d.sqr(u), c), g = d.eql(d.sqr(f), c);
    l = d.cmov(l, u, y), u = d.cmov(p, f, g);
    const w = d.eql(d.sqr(u), c), m = d.cmov(l, u, w);
    return Wf(d, m, c), m;
  });
}
function hm(e) {
  if (e < cm)
    throw new Error("sqrt is not defined for small field");
  let t = e - tt, n = 0;
  for (; t % Ki === Pt; )
    t /= Ki, n++;
  let r = Ki;
  const i = tl(e);
  for (; ny(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return pm;
  let o = i.pow(r, t);
  const a = (t + tt) / Ki;
  return function(c, d) {
    const l = c;
    if (l.is0(d))
      return d;
    if (ny(l, d) !== 1)
      throw new Error("Cannot find square root");
    let u = n, f = l.mul(l.ONE, o), p = l.pow(d, t), y = l.pow(d, a);
    for (; !l.eql(p, l.ONE); ) {
      if (l.is0(p))
        return l.ZERO;
      let g = 1, w = l.sqr(p);
      for (; !l.eql(w, l.ONE); )
        if (g++, w = l.sqr(w), g === u)
          throw new Error("Cannot find square root");
      const m = tt << BigInt(u - g - 1), v = l.pow(f, m);
      u = g, f = l.sqr(v), p = l.mul(p, f), y = l.mul(y, v);
    }
    return y;
  };
}
function p_(e) {
  return e % dm === cm ? pm : e % um === lm ? u_ : e % fm === l_ ? f_(e) : hm(e);
}
const Ci = (e, t) => (rt(e, t) & tt) === tt, h_ = [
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
function y_(e) {
  const t = {
    ORDER: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = h_.reduce((r, i) => (r[i] = "function", r), t);
  if (ha(e, n), nd(e.BYTES, "BYTES"), nd(e.BITS, "BITS"), e.BYTES < 1 || e.BITS < 1)
    throw new Error("invalid field: expected BYTES/BITS > 0");
  if (e.ORDER <= tt)
    throw new Error("invalid field: expected ORDER > 1, got " + e.ORDER);
  return e;
}
function w_(e, t, n) {
  const r = e;
  if (n < Pt)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === Pt)
    return r.ONE;
  if (n === tt)
    return t;
  let i = r.ONE, o = t;
  for (; n > Pt; )
    n & tt && (i = r.mul(i, o)), o = r.sqr(o), n >>= tt;
  return i;
}
function ym(e, t, n = !1) {
  const r = e, i = new Array(t.length).fill(n ? r.ZERO : void 0), o = t.reduce((s, c, d) => r.is0(c) ? s : (i[d] = s, r.mul(s, c)), r.ONE), a = r.inv(o);
  return t.reduceRight((s, c, d) => r.is0(c) ? s : (i[d] = r.mul(s, i[d]), r.mul(s, c)), a), i;
}
function ny(e, t) {
  const n = e, r = (n.ORDER - tt) / Ki, i = n.pow(t, r), o = n.eql(i, n.ONE), a = n.eql(i, n.ZERO), s = n.eql(i, n.neg(n.ONE));
  if (!o && !a && !s)
    throw new Error("invalid Legendre symbol result");
  return o ? 1 : a ? 0 : -1;
}
function g_(e, t) {
  if (t !== void 0 && Vg(t), e <= Pt)
    throw new Error("invalid n length: expected positive n, got " + e);
  if (t !== void 0 && t < 1)
    throw new Error("invalid n length: expected positive bit length, got " + t);
  const n = Hf(e);
  if (t !== void 0 && t < n)
    throw new Error(`invalid n length: expected bit length (${n}) >= n.length (${t})`);
  const r = t !== void 0 ? t : n, i = Math.ceil(r / 8);
  return { nBitLength: r, nByteLength: i };
}
const ry = /* @__PURE__ */ new WeakMap();
class wm {
  ORDER;
  BITS;
  BYTES;
  isLE;
  ZERO = Pt;
  ONE = tt;
  _lengths;
  _mod;
  constructor(t, n = {}) {
    if (t <= tt)
      throw new Error("invalid field: expected ORDER > 1, got " + t);
    let r;
    this.isLE = !1, n != null && typeof n == "object" && (typeof n.BITS == "number" && (r = n.BITS), typeof n.sqrt == "function" && Object.defineProperty(this, "sqrt", { value: n.sqrt, enumerable: !0 }), typeof n.isLE == "boolean" && (this.isLE = n.isLE), n.allowedLengths && (this._lengths = Object.freeze(n.allowedLengths.slice())), typeof n.modFromBytes == "boolean" && (this._mod = n.modFromBytes));
    const { nBitLength: i, nByteLength: o } = g_(t, r);
    if (o > 2048)
      throw new Error("invalid field: expected ORDER of <= 2048 bytes");
    this.ORDER = t, this.BITS = i, this.BYTES = o, Object.freeze(this);
  }
  create(t) {
    return rt(t, this.ORDER);
  }
  isValid(t) {
    if (typeof t != "bigint")
      throw new TypeError("invalid field element: expected bigint, got " + typeof t);
    return Pt <= t && t < this.ORDER;
  }
  is0(t) {
    return t === Pt;
  }
  // is valid and invertible
  isValidNot0(t) {
    return !this.is0(t) && this.isValid(t);
  }
  isOdd(t) {
    return (t & tt) === tt;
  }
  neg(t) {
    return rt(-t, this.ORDER);
  }
  eql(t, n) {
    return t === n;
  }
  sqr(t) {
    return rt(t * t, this.ORDER);
  }
  add(t, n) {
    return rt(t + n, this.ORDER);
  }
  sub(t, n) {
    return rt(t - n, this.ORDER);
  }
  mul(t, n) {
    return rt(t * n, this.ORDER);
  }
  pow(t, n) {
    return w_(this, t, n);
  }
  div(t, n) {
    return rt(t * ty(n, this.ORDER), this.ORDER);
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
    return ty(t, this.ORDER);
  }
  sqrt(t) {
    let n = ry.get(this);
    return n || ry.set(this, n = p_(this.ORDER)), n(this, t);
  }
  toBytes(t) {
    return this.isLE ? qg(t, this.BYTES) : zf(t, this.BYTES);
  }
  fromBytes(t, n = !1) {
    Se(t);
    const { _lengths: r, BYTES: i, isLE: o, ORDER: a, _mod: s } = this;
    if (r) {
      if (t.length < 1 || !r.includes(t.length) || t.length > i)
        throw new Error("Field.fromBytes: expected " + r + " bytes, got " + t.length);
      const d = new Uint8Array(i);
      d.set(t, o ? 0 : d.length - t.length), t = d;
    }
    if (t.length !== i)
      throw new Error("Field.fromBytes: expected " + i + " bytes, got " + t.length);
    let c = o ? qo(t) : Ks(t);
    if (s && (c = rt(c, a)), !n && !this.isValid(c))
      throw new Error("invalid field element: outside of range 0..ORDER");
    return c;
  }
  // TODO: we don't need it here, move out to separate fn
  invertBatch(t) {
    return ym(this, t);
  }
  // We can't move this out because Fp6, Fp12 implement it
  // and it's unclear what to return in there.
  cmov(t, n, r) {
    return wi(r, "condition"), r ? n : t;
  }
}
Object.freeze(wm.prototype);
function tl(e, t = {}) {
  return new wm(e, t);
}
function gm(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  if (e <= tt)
    throw new Error("field order must be greater than 1");
  const t = Hf(e - tt);
  return Math.ceil(t / 8);
}
function mm(e) {
  const t = gm(e);
  return t + Math.ceil(t / 2);
}
function bm(e, t, n = !1) {
  Se(e);
  const r = e.length, i = gm(t), o = Math.max(mm(t), 16);
  if (r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const a = n ? qo(e) : Ks(e), s = rt(a, t - tt) + tt;
  return n ? qg(s, i) : zf(s, i);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Zo = /* @__PURE__ */ BigInt(0), $i = /* @__PURE__ */ BigInt(1);
function sd(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function Fa(e, t) {
  const n = ym(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function vm(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function Ul(e, t) {
  vm(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = Lf(e), a = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: a };
}
function iy(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: a } = n;
  let s = Number(e & i), c = e >> a;
  s > r && (s -= o, c += $i);
  const d = t * r, l = d + Math.abs(s) - 1, u = s === 0, f = s < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
const zl = /* @__PURE__ */ new WeakMap(), km = /* @__PURE__ */ new WeakMap();
function Hl(e) {
  return km.get(e) || 1;
}
function oy(e) {
  if (e !== Zo)
    throw new Error("invalid wNAF");
}
let xm = class {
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
    for (; n > Zo; )
      n & $i && (r = r.add(i)), i = i.double(), n >>= $i;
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
    const { windows: r, windowSize: i } = Ul(n, this.bits), o = [];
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
    const a = Ul(t, this.bits);
    for (let s = 0; s < a.windows; s++) {
      const { nextN: c, offset: d, isZero: l, isNeg: u, isNegF: f, offsetF: p } = iy(r, s, a);
      r = c, l ? o = o.add(sd(f, n[p])) : i = i.add(sd(u, n[d]));
    }
    return oy(r), { p: i, f: o };
  }
  /**
   * Implements unsafe EC multiplication using precomputed tables
   * and w-ary non-adjacent form.
   * @param acc - accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = Ul(t, this.bits);
    for (let a = 0; a < o.windows && r !== Zo; a++) {
      const { nextN: s, offset: c, isZero: d, isNeg: l } = iy(r, a, o);
      if (r = s, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return oy(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = zl.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), zl.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = Hl(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = Hl(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    vm(n, this.bits), km.set(t, n), zl.delete(t);
  }
  hasCache(t) {
    return Hl(t) !== 1;
  }
};
function m_(e, t, n, r) {
  let i = t, o = e.ZERO, a = e.ZERO;
  for (; n > Zo || r > Zo; )
    n & $i && (o = o.add(i)), r & $i && (a = a.add(i)), i = i.double(), n >>= $i, r >>= $i;
  return { p1: o, p2: a };
}
function ay(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return y_(t), t;
  } else
    return tl(e, { isLE: n });
}
function _m(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > Zo))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = ay(t.p, n.Fp, r), o = ay(t.n, n.Fn, r), s = ["Gx", "Gy", "a", e === "weierstrass" ? "b" : "d"];
  for (const c of s)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
function qf(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Mr = /* @__PURE__ */ BigInt(0), ht = /* @__PURE__ */ BigInt(1), Ll = /* @__PURE__ */ BigInt(2), b_ = /* @__PURE__ */ BigInt(8);
function v_(e, t, n, r) {
  const i = e.sqr(n), o = e.sqr(r), a = e.add(e.mul(t.a, i), o), s = e.add(e.ONE, e.mul(t.d, e.mul(i, o)));
  return e.eql(a, s);
}
function k_(e, t = {}) {
  const n = t, r = _m("edwards", e, n, n.FpFnLE), { Fp: i, Fn: o } = r;
  let a = r.CURVE;
  const { h: s } = a;
  ha(n, {}, { uvRatio: "function" });
  const c = Ll << BigInt(o.BYTES * 8) - ht, d = (g) => i.create(g), l = n.uvRatio === void 0 ? (g, w) => {
    try {
      return { isValid: !0, value: i.sqrt(i.div(g, w)) };
    } catch {
      return { isValid: !1, value: Mr };
    }
  } : n.uvRatio;
  if (!v_(i, a, a.Gx, a.Gy))
    throw new Error("bad curve params: generator point");
  function u(g, w, m = !1) {
    const v = m ? ht : Mr;
    return rd("coordinate " + g, w, v, c), w;
  }
  function f(g) {
    if (!(g instanceof p))
      throw new Error("EdwardsPoint expected");
  }
  class p {
    // base / generator point
    static BASE = new p(a.Gx, a.Gy, ht, d(a.Gx * a.Gy));
    // zero / infinity / identity point
    static ZERO = new p(Mr, ht, ht, Mr);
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
      return u("x", m), u("y", v), new p(m, v, ht, d(m * v));
    }
    // Uses algo from RFC8032 5.1.3.
    static fromBytes(w, m = !1) {
      const v = i.BYTES, { a: x, d: b } = a;
      w = Cu(Se(w, v, "point")), wi(m, "zip215");
      const k = Cu(w), R = w[v - 1];
      k[v - 1] = R & -129;
      const K = qo(k), H = m ? c : i.ORDER;
      rd("point.y", K, Mr, H);
      const C = d(K * K), N = d(C - ht), W = d(b * C - x);
      let { isValid: I, value: A } = l(N, W);
      if (!I)
        throw new Error("bad point: invalid y coordinate");
      const _ = (A & ht) === ht, S = (R & 128) !== 0;
      if (!m && A === Mr && S)
        throw new Error("bad point: x=0 and x_0=1");
      return S !== _ && (A = d(-A)), p.fromAffine({ x: A, y: K });
    }
    static fromHex(w, m = !1) {
      return p.fromBytes(Qe(w), m);
    }
    get x() {
      return this.toAffine().x;
    }
    get y() {
      return this.toAffine().y;
    }
    precompute(w = 8, m = !0) {
      return y.createCache(this, w), m || this.multiply(Ll), this;
    }
    // Useful in fromAffine() - not for fromBytes(), which always created valid points.
    assertValidity() {
      const w = this, { a: m, d: v } = a;
      if (w.is0())
        throw new Error("bad point: ZERO");
      const { X: x, Y: b, Z: k, T: R } = w, K = d(x * x), H = d(b * b), C = d(k * k), N = d(C * C), W = d(K * m), I = d(C * d(W + H)), A = d(N + d(v * d(K * H)));
      if (I !== A)
        throw new Error("bad point: equation left != right (1)");
      const _ = d(x * b), S = d(k * R);
      if (_ !== S)
        throw new Error("bad point: equation left != right (2)");
    }
    // Compare one point to another.
    equals(w) {
      f(w);
      const { X: m, Y: v, Z: x } = this, { X: b, Y: k, Z: R } = w, K = d(m * R), H = d(b * x), C = d(v * R), N = d(k * x);
      return K === H && C === N;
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
      const { a: w } = a, { X: m, Y: v, Z: x } = this, b = d(m * m), k = d(v * v), R = d(Ll * d(x * x)), K = d(w * b), H = m + v, C = d(d(H * H) - b - k), N = K + k, W = N - R, I = K - k, A = d(C * W), _ = d(N * I), S = d(C * I), O = d(W * N);
      return new p(A, _, O, S);
    }
    // Fast algo for adding 2 Extended Points.
    // https://hyperelliptic.org/EFD/g1p/auto-twisted-extended.html#addition-add-2008-hwcd
    // Cost: 9M + 1*a + 1*d + 7add.
    add(w) {
      f(w);
      const { a: m, d: v } = a, { X: x, Y: b, Z: k, T: R } = this, { X: K, Y: H, Z: C, T: N } = w, W = d(x * K), I = d(b * H), A = d(R * v * N), _ = d(k * C), S = d((x + b) * (K + H) - W - I), O = _ - A, z = _ + A, P = d(I - m * W), E = d(S * O), T = d(z * P), B = d(S * P), U = d(O * z);
      return new p(E, T, U, B);
    }
    subtract(w) {
      return f(w), this.add(w.negate());
    }
    // Constant-time multiplication.
    multiply(w) {
      if (!o.isValidNot0(w))
        throw new RangeError("invalid scalar: expected 1 <= sc < curve.n");
      const { p: m, f: v } = y.cached(this, w, (x) => Fa(p, x));
      return Fa(p, [m, v])[0];
    }
    // Non-constant-time multiplication. Uses double-and-add algorithm.
    // It's faster, but should only be used when you don't care about
    // an exposed private key e.g. sig verification.
    // Keeps the same subgroup-scalar contract: 0 is allowed for public-scalar callers, but
    // n and larger values are rejected instead of being reduced mod n to the identity point.
    multiplyUnsafe(w) {
      if (!o.isValid(w))
        throw new RangeError("invalid scalar: expected 0 <= sc < curve.n");
      return w === Mr ? p.ZERO : this.is0() || w === ht ? this : y.unsafe(this, w, (m) => Fa(p, m));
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
      return y.unsafe(this, a.n).is0();
    }
    // Converts Extended point to default (x, y) coordinates.
    // Can accept precomputed Z^-1 - for example, from invertBatch.
    toAffine(w) {
      const m = this;
      let v = w;
      const { X: x, Y: b, Z: k } = m, R = m.is0();
      v == null && (v = R ? b_ : i.inv(k));
      const K = d(x * v), H = d(b * v), C = i.mul(k, v);
      if (R)
        return { x: Mr, y: ht };
      if (C !== ht)
        throw new Error("invZ was invalid");
      return { x: K, y: H };
    }
    clearCofactor() {
      return s === ht ? this : this.multiplyUnsafe(s);
    }
    toBytes() {
      const { x: w, y: m } = this.toAffine(), v = i.toBytes(m);
      return v[v.length - 1] |= w & ht ? 128 : 0, v;
    }
    toHex() {
      return J(this.toBytes());
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const y = new xm(p, o.BITS);
  return o.BITS >= 8 && p.BASE.precompute(8), Object.freeze(p.prototype), Object.freeze(p), p;
}
class x_ {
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
    Lh();
  }
  static fromHex(t) {
    Lh();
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
    return J(this.toBytes());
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
function __(e, t, n = {}) {
  if (typeof t != "function")
    throw new Error('"hash" function param is required');
  const r = t, i = n;
  ha(i, {}, {
    adjustScalarBytes: "function",
    randomBytes: "function",
    domain: "function",
    prehash: "function",
    zip215: "boolean",
    mapToCurve: "function"
  });
  const { prehash: o } = i, { BASE: a, Fp: s, Fn: c } = e, d = r.outputLen, l = 2 * s.BYTES;
  if (d !== void 0 && (nd(d, "hash.outputLen"), d !== l))
    throw new Error(`hash.outputLen must be ${l}, got ${d}`);
  const u = i.randomBytes === void 0 ? $f : i.randomBytes, f = i.adjustScalarBytes === void 0 ? (I) => I : i.adjustScalarBytes, p = i.domain === void 0 ? (I, A, _) => {
    if (wi(_, "phflag"), A.length || _)
      throw new Error("Contexts/pre-hash are not supported");
    return I;
  } : i.domain;
  function y(I) {
    return c.create(qo(I));
  }
  function g(I) {
    const A = K.secretKey;
    Se(I, K.secretKey, "secretKey");
    const _ = Se(r(I), 2 * A, "hashedSecretKey"), S = f(_.slice(0, A)), O = _.slice(A, 2 * A), z = y(S);
    return { head: S, prefix: O, scalar: z };
  }
  function w(I) {
    const { head: A, prefix: _, scalar: S } = g(I), O = a.multiply(S), z = O.toBytes();
    return { head: A, prefix: _, scalar: S, point: O, pointBytes: z };
  }
  function m(I) {
    return w(I).pointBytes;
  }
  function v(I = Uint8Array.of(), ...A) {
    const _ = nn(...A);
    return y(r(p(_, Se(I, void 0, "context"), !!o)));
  }
  function x(I, A, _ = {}) {
    I = Se(I, void 0, "message"), o && (I = o(I));
    const { prefix: S, scalar: O, pointBytes: z } = w(A), P = v(_.context, S, I), E = a.multiply(P).toBytes(), T = v(_.context, E, z, I), B = c.create(P + T * O);
    if (!c.isValid(B))
      throw new Error("sign failed: invalid s");
    const U = nn(E, c.toBytes(B));
    return Se(U, K.signature, "result");
  }
  const b = {
    zip215: i.zip215
  };
  function k(I, A, _, S = b) {
    const { context: O } = S, z = S.zip215 === void 0 ? !!b.zip215 : S.zip215, P = K.signature;
    I = Se(I, P, "signature"), A = Se(A, void 0, "message"), _ = Se(_, K.publicKey, "publicKey"), z !== void 0 && wi(z, "zip215"), o && (A = o(A));
    const E = P / 2, T = I.subarray(0, E), B = qo(I.subarray(E, P));
    let U, j, $;
    try {
      U = e.fromBytes(_, z), j = e.fromBytes(T, z), $ = a.multiplyUnsafe(B);
    } catch {
      return !1;
    }
    if (!z && U.isSmallOrder())
      return !1;
    const M = v(O, T, _, A);
    return j.add(U.multiplyUnsafe(M)).subtract($).clearCofactor().is0();
  }
  const R = s.BYTES, K = {
    secretKey: R,
    publicKey: R,
    signature: 2 * R,
    seed: R
  };
  function H(I) {
    return I = I === void 0 ? u(K.seed) : I, Se(I, K.seed, "seed");
  }
  function C(I) {
    return Kf(I) && I.length === K.secretKey;
  }
  function N(I, A) {
    try {
      return !!e.fromBytes(I, A === void 0 ? b.zip215 : A);
    } catch {
      return !1;
    }
  }
  const W = {
    getExtendedPublicKey: w,
    randomSecretKey: H,
    isValidSecretKey: C,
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
    toMontgomery(I) {
      const { y: A } = e.fromBytes(I), _ = K.publicKey, S = _ === 32;
      if (!S && _ !== 57)
        throw new Error("only defined for 25519 and 448");
      const O = S ? s.div(ht + A, ht - A) : s.div(A - ht, A + ht);
      return s.toBytes(O);
    },
    toMontgomerySecret(I) {
      const A = K.secretKey;
      Se(I, A);
      const _ = r(I.subarray(0, A));
      return f(_).subarray(0, A);
    }
  };
  return Object.freeze(K), Object.freeze(W), Object.freeze({
    keygen: qf(H, m),
    getPublicKey: m,
    sign: x,
    verify: k,
    utils: W,
    Point: e,
    lengths: K
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const S_ = /* @__PURE__ */ BigInt(0), ja = /* @__PURE__ */ BigInt(1), sy = /* @__PURE__ */ BigInt(2), A_ = /* @__PURE__ */ BigInt(5), E_ = /* @__PURE__ */ BigInt(8), os = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffed"), Sm = {
  p: os,
  n: BigInt("0x1000000000000000000000000000000014def9dea2f79cd65812631a5cf5d3ed"),
  h: E_,
  a: BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec"),
  d: BigInt("0x52036cee2b6ffe738cc740797779e89800700a4d4141d8ab75eb4dca135978a3"),
  Gx: BigInt("0x216936d3cd6e53fec0a4e231fdd6dc5c692cc7609525a7b2c9562d608f25d51a"),
  Gy: BigInt("0x6666666666666666666666666666666666666666666666666666666666666658")
};
function I_(e) {
  const t = BigInt(10), n = BigInt(20), r = BigInt(40), i = BigInt(80), o = os, s = e * e % o * e % o, c = Xe(s, sy, o) * s % o, d = Xe(c, ja, o) * e % o, l = Xe(d, A_, o) * d % o, u = Xe(l, t, o) * l % o, f = Xe(u, n, o) * u % o, p = Xe(f, r, o) * f % o, y = Xe(p, i, o) * p % o, g = Xe(y, i, o) * p % o, w = Xe(g, t, o) * l % o;
  return { pow_p_5_8: Xe(w, sy, o) * e % o, b2: s };
}
function P_(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const Bu = /* @__PURE__ */ BigInt("19681161376707505956807079304988542015446066515923890162744021073123829784752");
function Am(e, t) {
  const n = os, r = rt(t * t * t, n), i = rt(r * r * t, n), o = I_(e * i).pow_p_5_8;
  let a = rt(e * r * o, n);
  const s = rt(t * a * a, n), c = a, d = rt(a * Bu, n), l = s === e, u = s === rt(-e, n), f = s === rt(-e * Bu, n);
  return l && (a = c), (u || f) && (a = d), Ci(a, n) && (a = rt(-a, n)), { isValid: l || u, value: a };
}
const Ui = /* @__PURE__ */ k_(Sm, { uvRatio: Am }), Ti = Ui.Fp, C_ = Ui.Fn;
function T_(e) {
  return __(Ui, Ru, Object.assign({ adjustScalarBytes: P_, zip215: !0 }, e));
}
const Kt = /* @__PURE__ */ T_({}), cy = Bu, O_ = /* @__PURE__ */ BigInt("54469307008909316920995813868745141605393597292927456921205312896311721017578"), dy = (e) => Am(ja, e), R_ = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"), B_ = (e) => Ti.create(qo(e) & R_);
class Wt extends x_ {
  // Do NOT change syntax: the following gymnastics is done,
  // because typescript strips comments, which makes bundlers disable tree-shaking.
  // prettier-ignore
  static BASE = new Wt(Ui.BASE);
  // prettier-ignore
  static ZERO = new Wt(Ui.ZERO);
  // prettier-ignore
  static Fp = Ti;
  // prettier-ignore
  static Fn = C_;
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
    return new Wt(Ui.fromAffine(t));
  }
  assertSame(t) {
    if (!(t instanceof Wt))
      throw new Error("RistrettoPoint expected");
  }
  init(t) {
    return new Wt(t);
  }
  static fromBytes(t) {
    tr(t, 32);
    const { a: n, d: r } = Sm, i = os, o = (b) => Ti.create(b), a = B_(t);
    if (!oe(Ti.toBytes(a), t) || Ci(a, i))
      throw new Error("invalid ristretto255 encoding 1");
    const s = o(a * a), c = o(ja + n * s), d = o(ja - n * s), l = o(c * c), u = o(d * d), f = o(n * r * l - u), { isValid: p, value: y } = dy(o(f * u)), g = o(y * d), w = o(y * g * f);
    let m = o((a + a) * g);
    Ci(m, i) && (m = o(-m));
    const v = o(c * w), x = o(m * v);
    if (!p || Ci(x, i) || v === S_)
      throw new Error("invalid ristretto255 encoding 2");
    return new Wt(new Ui(m, v, ja, x));
  }
  /**
   * Converts ristretto-encoded string to ristretto point.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-decode).
   * @param hex - Ristretto-encoded 32 bytes. Not every 32-byte string is valid ristretto encoding
   */
  static fromHex(t) {
    return Wt.fromBytes(Rf(t));
  }
  /**
   * Encodes ristretto point to Uint8Array.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-encode).
   */
  toBytes() {
    let { X: t, Y: n, Z: r, T: i } = this.ep;
    const o = os, a = (w) => Ti.create(w), s = a(a(r + n) * a(r - n)), c = a(t * n), d = a(c * c), { value: l } = dy(a(s * d)), u = a(l * s), f = a(l * c), p = a(u * f * i);
    let y;
    if (Ci(i * p, o)) {
      let w = a(n * cy), m = a(t * cy);
      t = w, n = m, y = a(u * O_);
    } else
      y = f;
    Ci(t * p, o) && (n = a(-n));
    let g = a((r - n) * y);
    return Ci(g, o) && (g = a(-g)), Ti.toBytes(g);
  }
  /**
   * Compares two Ristretto points.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-equals).
   */
  equals(t) {
    this.assertSame(t);
    const { X: n, Y: r } = this.ep, { X: i, Y: o } = t.ep, a = (d) => Ti.create(d), s = a(n * o) === a(r * i), c = a(r * o) === a(n * i);
    return s || c;
  }
  is0() {
    return this.equals(Wt.ZERO);
  }
}
Object.freeze(Wt.BASE);
Object.freeze(Wt.ZERO);
Object.freeze(Wt.prototype);
Object.freeze(Wt);
class ly {
  oHash;
  iHash;
  blockLen;
  outputLen;
  canXOF = !1;
  finished = !1;
  destroyed = !1;
  constructor(t, n) {
    if (Dg(t), tr(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), nr(i);
  }
  update(t) {
    return Wo(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    Wo(this), Tf(t, this), this.finished = !0;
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
const Ku = /* @__PURE__ */ (() => {
  const e = ((t, n, r) => new ly(t, n).update(r).digest());
  return e.create = (t, n) => new ly(t, n), e;
})();
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const uy = (e, t) => (e + (e >= 0 ? t : -t) / Em) / t;
function K_(e, t, n) {
  rd("scalar", e, Dn, n);
  const [[r, i], [o, a]] = t, s = uy(a * e, n), c = uy(-i * e, n);
  let d = e - s * r - c * o, l = -s * i - c * a;
  const u = d < Dn, f = l < Dn;
  u && (d = -d), f && (l = -l);
  const p = Lf(Math.ceil(Hf(n) / 2)) + si;
  if (d < Dn || d >= p || l < Dn || l >= p)
    throw new Error("splitScalar (endomorphism): failed for k");
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function $u(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function Nl(e, t) {
  ha(e);
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return wi(n.lowS, "lowS"), wi(n.prehash, "prehash"), n.format !== void 0 && $u(n.format), n;
}
let $_ = class extends Error {
  constructor(t = "") {
    super(t);
  }
};
const bn = {
  // asn.1 DER encoding utils
  Err: $_,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = bn;
      if (nd(e, "tag"), e < 0 || e > 255)
        throw new n("tlv.encode: wrong tag");
      if (typeof t != "string")
        throw new TypeError('"data" expected string, got type=' + typeof t);
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = Xs(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? Xs(i.length / 2 | 128) : "";
      return Xs(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = bn;
      t = Se(t, void 0, "DER data");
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
      const { Err: t } = bn;
      if (Uf(e), e < Dn)
        throw new t("integer: negative integers are not allowed");
      let n = Xs(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = bn;
      if (e.length < 1)
        throw new t("invalid signature integer: empty");
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e.length > 1 && e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return Ks(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = bn, i = Se(e, void 0, "signature"), { v: o, l: a } = r.decode(48, i);
    if (a.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: s, l: c } = r.decode(2, o), { v: d, l } = r.decode(2, c);
    if (l.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(s), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = bn, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
};
Object.freeze(bn._tlv);
Object.freeze(bn._int);
Object.freeze(bn);
const Dn = /* @__PURE__ */ BigInt(0), si = /* @__PURE__ */ BigInt(1), Em = /* @__PURE__ */ BigInt(2), oc = /* @__PURE__ */ BigInt(3), U_ = /* @__PURE__ */ BigInt(4);
function z_(e, t = {}) {
  const n = _m("weierstrass", e, t), r = n.Fp, i = n.Fn;
  let o = n.CURVE;
  const { h: a, n: s } = o;
  ha(t, {}, {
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
  const l = Pm(r, i);
  function u() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function f(W, I, A) {
    if (d && I.is0())
      return Uint8Array.of(0);
    const { x: _, y: S } = I.toAffine(), O = r.toBytes(_);
    if (wi(A, "isCompressed"), A) {
      u();
      const z = !r.isOdd(S);
      return nn(Im(z), O);
    } else
      return nn(Uint8Array.of(4), O, r.toBytes(S));
  }
  function p(W) {
    Se(W, void 0, "Point");
    const { publicKey: I, publicKeyUncompressed: A } = l, _ = W.length, S = W[0], O = W.subarray(1);
    if (d && _ === 1 && S === 0)
      return { x: r.ZERO, y: r.ZERO };
    if (_ === I && (S === 2 || S === 3)) {
      const z = r.fromBytes(O);
      if (!r.isValid(z))
        throw new Error("bad point: is not on curve, wrong x");
      const P = w(z);
      let E;
      try {
        E = r.sqrt(P);
      } catch (U) {
        const j = U instanceof Error ? ": " + U.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + j);
      }
      u();
      const T = r.isOdd(E);
      return (S & 1) === 1 !== T && (E = r.neg(E)), { x: z, y: E };
    } else if (_ === A && S === 4) {
      const z = r.BYTES, P = r.fromBytes(O.subarray(0, z)), E = r.fromBytes(O.subarray(z, z * 2));
      if (!m(P, E))
        throw new Error("bad point: is not on curve");
      return { x: P, y: E };
    } else
      throw new Error(`bad point: got length ${_}, expected compressed=${I} or uncompressed=${A}`);
  }
  const y = t.toBytes === void 0 ? f : t.toBytes, g = t.fromBytes === void 0 ? p : t.fromBytes;
  function w(W) {
    const I = r.sqr(W), A = r.mul(I, W);
    return r.add(r.add(A, r.mul(W, o.a)), o.b);
  }
  function m(W, I) {
    const A = r.sqr(I), _ = w(W);
    return r.eql(A, _);
  }
  if (!m(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const v = r.mul(r.pow(o.a, oc), U_), x = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(v, x)))
    throw new Error("bad curve params: a or b");
  function b(W, I, A = !1) {
    if (!r.isValid(I) || A && r.is0(I))
      throw new Error(`bad point coordinate ${W}`);
    return I;
  }
  function k(W) {
    if (!(W instanceof H))
      throw new Error("Weierstrass Point expected");
  }
  function R(W) {
    if (!c || !c.basises)
      throw new Error("no endo");
    return K_(W, c.basises, i.ORDER);
  }
  function K(W, I, A, _, S) {
    return A = new H(r.mul(A.X, W), A.Y, A.Z), I = sd(_, I), A = sd(S, A), I.add(A);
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
    constructor(I, A, _) {
      this.X = b("x", I), this.Y = b("y", A, !0), this.Z = b("z", _), Object.freeze(this);
    }
    static CURVE() {
      return o;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(I) {
      const { x: A, y: _ } = I || {};
      if (!I || !r.isValid(A) || !r.isValid(_))
        throw new Error("invalid affine point");
      if (I instanceof H)
        throw new Error("projective point not allowed");
      return r.is0(A) && r.is0(_) ? H.ZERO : new H(A, _, r.ONE);
    }
    static fromBytes(I) {
      const A = H.fromAffine(g(Se(I, void 0, "point")));
      return A.assertValidity(), A;
    }
    static fromHex(I) {
      return H.fromBytes(Qe(I));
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
    precompute(I = 8, A = !0) {
      return N.createCache(this, I), A || this.multiply(oc), this;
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
      const { x: A, y: _ } = I.toAffine();
      if (!r.isValid(A) || !r.isValid(_))
        throw new Error("bad point: x or y not field elements");
      if (!m(A, _))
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
      const { X: A, Y: _, Z: S } = this, { X: O, Y: z, Z: P } = I, E = r.eql(r.mul(A, P), r.mul(O, S)), T = r.eql(r.mul(_, P), r.mul(z, S));
      return E && T;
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
      const { a: I, b: A } = o, _ = r.mul(A, oc), { X: S, Y: O, Z: z } = this;
      let P = r.ZERO, E = r.ZERO, T = r.ZERO, B = r.mul(S, S), U = r.mul(O, O), j = r.mul(z, z), $ = r.mul(S, O);
      return $ = r.add($, $), T = r.mul(S, z), T = r.add(T, T), P = r.mul(I, T), E = r.mul(_, j), E = r.add(P, E), P = r.sub(U, E), E = r.add(U, E), E = r.mul(P, E), P = r.mul($, P), T = r.mul(_, T), j = r.mul(I, j), $ = r.sub(B, j), $ = r.mul(I, $), $ = r.add($, T), T = r.add(B, B), B = r.add(T, B), B = r.add(B, j), B = r.mul(B, $), E = r.add(E, B), j = r.mul(O, z), j = r.add(j, j), B = r.mul(j, $), P = r.sub(P, B), T = r.mul(j, U), T = r.add(T, T), T = r.add(T, T), new H(P, E, T);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(I) {
      k(I);
      const { X: A, Y: _, Z: S } = this, { X: O, Y: z, Z: P } = I;
      let E = r.ZERO, T = r.ZERO, B = r.ZERO;
      const U = o.a, j = r.mul(o.b, oc);
      let $ = r.mul(A, O), M = r.mul(_, z), D = r.mul(S, P), V = r.add(A, _), L = r.add(O, z);
      V = r.mul(V, L), L = r.add($, M), V = r.sub(V, L), L = r.add(A, S);
      let Z = r.add(O, P);
      return L = r.mul(L, Z), Z = r.add($, D), L = r.sub(L, Z), Z = r.add(_, S), E = r.add(z, P), Z = r.mul(Z, E), E = r.add(M, D), Z = r.sub(Z, E), B = r.mul(U, L), E = r.mul(j, D), B = r.add(E, B), E = r.sub(M, B), B = r.add(M, B), T = r.mul(E, B), M = r.add($, $), M = r.add(M, $), D = r.mul(U, D), L = r.mul(j, L), M = r.add(M, D), D = r.sub($, D), D = r.mul(U, D), L = r.add(L, D), $ = r.mul(M, L), T = r.add(T, $), $ = r.mul(Z, L), E = r.mul(V, E), E = r.sub(E, $), $ = r.mul(V, M), B = r.mul(Z, B), B = r.add(B, $), new H(E, T, B);
    }
    subtract(I) {
      return k(I), this.add(I.negate());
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
    multiply(I) {
      const { endo: A } = t;
      if (!i.isValidNot0(I))
        throw new RangeError("invalid scalar: out of range");
      let _, S;
      const O = (z) => N.cached(this, z, (P) => Fa(H, P));
      if (A) {
        const { k1neg: z, k1: P, k2neg: E, k2: T } = R(I), { p: B, f: U } = O(P), { p: j, f: $ } = O(T);
        S = U.add($), _ = K(A.beta, B, j, z, E);
      } else {
        const { p: z, f: P } = O(I);
        _ = z, S = P;
      }
      return Fa(H, [_, S])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(I) {
      const { endo: A } = t, _ = this, S = I;
      if (!i.isValid(S))
        throw new RangeError("invalid scalar: out of range");
      if (S === Dn || _.is0())
        return H.ZERO;
      if (S === si)
        return _;
      if (N.hasCache(this))
        return this.multiply(S);
      if (A) {
        const { k1neg: O, k1: z, k2neg: P, k2: E } = R(S), { p1: T, p2: B } = m_(H, _, z, E);
        return K(A.beta, T, B, O, P);
      } else
        return N.unsafe(_, S);
    }
    /**
     * Converts Projective point to affine (x, y) coordinates.
     * (X, Y, Z) ∋ (x=X/Z, y=Y/Z).
     * @param invertedZ - Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
     */
    toAffine(I) {
      const A = this;
      let _ = I;
      const { X: S, Y: O, Z: z } = A;
      if (r.eql(z, r.ONE))
        return { x: S, y: O };
      const P = A.is0();
      _ == null && (_ = P ? r.ONE : r.inv(z));
      const E = r.mul(S, _), T = r.mul(O, _), B = r.mul(z, _);
      if (P)
        return { x: r.ZERO, y: r.ZERO };
      if (!r.eql(B, r.ONE))
        throw new Error("invZ was invalid");
      return { x: E, y: T };
    }
    /**
     * Checks whether Point is free of torsion elements (is in prime subgroup).
     * Always torsion-free for cofactor=1 curves.
     */
    isTorsionFree() {
      const { isTorsionFree: I } = t;
      return a === si ? !0 : I ? I(H, this) : N.unsafe(this, s).is0();
    }
    clearCofactor() {
      const { clearCofactor: I } = t;
      return a === si ? this : I ? I(H, this) : this.multiplyUnsafe(a);
    }
    isSmallOrder() {
      return a === si ? this.is0() : this.clearCofactor().is0();
    }
    toBytes(I = !0) {
      return wi(I, "isCompressed"), this.assertValidity(), y(H, this, I);
    }
    toHex(I = !0) {
      return J(this.toBytes(I));
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const C = i.BITS, N = new xm(H, t.endo ? Math.ceil(C / 2) : C);
  return C >= 8 && H.BASE.precompute(8), Object.freeze(H.prototype), Object.freeze(H), H;
}
function Im(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function Pm(e, t) {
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
function H_(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes === void 0 ? $f : t.randomBytes, i = Object.assign(Pm(e.Fp, n), {
    seed: Math.max(mm(n.ORDER), 16)
  });
  function o(p) {
    try {
      const y = n.fromBytes(p);
      return n.isValidNot0(y);
    } catch {
      return !1;
    }
  }
  function a(p, y) {
    const { publicKey: g, publicKeyUncompressed: w } = i;
    try {
      const m = p.length;
      return y === !0 && m !== g || y === !1 && m !== w ? !1 : !!e.fromBytes(p);
    } catch {
      return !1;
    }
  }
  function s(p) {
    return p = p === void 0 ? r(i.seed) : p, bm(Se(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, y = !0) {
    return e.BASE.multiply(n.fromBytes(p)).toBytes(y);
  }
  function d(p) {
    const { secretKey: y, publicKey: g, publicKeyUncompressed: w } = i, m = n._lengths;
    if (!Kf(p))
      return;
    const v = Se(p, void 0, "key").length, x = v === g || v === w, b = v === y || !!m?.includes(v);
    if (!(x && b))
      return x;
  }
  function l(p, y, g = !0) {
    if (d(p) === !0)
      throw new Error("first arg must be private key");
    if (d(y) === !1)
      throw new Error("second arg must be public key");
    const w = n.fromBytes(p);
    return e.fromBytes(y).multiply(w).toBytes(g);
  }
  const u = {
    isValidSecretKey: o,
    isValidPublicKey: a,
    randomSecretKey: s
  }, f = qf(s, c);
  return Object.freeze(u), Object.freeze(i), Object.freeze({ getPublicKey: c, getSharedSecret: l, keygen: f, Point: e, utils: u, lengths: i });
}
function L_(e, t, n = {}) {
  const r = t;
  Dg(r), ha(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  }), n = Object.assign({}, n);
  const i = n.randomBytes === void 0 ? $f : n.randomBytes, o = n.hmac === void 0 ? (S, O) => Ku(r, S, O) : n.hmac, { Fp: a, Fn: s } = e, { ORDER: c, BITS: d } = s, { keygen: l, getPublicKey: u, getSharedSecret: f, utils: p, lengths: y } = H_(e, n), g = {
    prehash: !0,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !0,
    format: "compact",
    extraEntropy: !1
  }, w = c * Em + si < a.ORDER;
  function m(S) {
    const O = c >> si;
    return S > O;
  }
  function v(S, O) {
    if (!s.isValidNot0(O))
      throw new Error(`invalid signature ${S}: out of range 1..Point.Fn.ORDER`);
    return O;
  }
  function x() {
    if (w)
      throw new Error('"recovered" sig type is not supported for cofactor >2 curves');
  }
  function b(S, O) {
    $u(O);
    const z = y.signature, P = O === "compact" ? z : O === "recovered" ? z + 1 : void 0;
    return Se(S, P);
  }
  class k {
    r;
    s;
    recovery;
    constructor(O, z, P) {
      if (this.r = v("r", O), this.s = v("s", z), P != null) {
        if (x(), ![0, 1, 2, 3].includes(P))
          throw new Error("invalid recovery id");
        this.recovery = P;
      }
      Object.freeze(this);
    }
    static fromBytes(O, z = g.format) {
      b(O, z);
      let P;
      if (z === "der") {
        const { r: U, s: j } = bn.toSig(Se(O));
        return new k(U, j);
      }
      z === "recovered" && (P = O[0], z = "compact", O = O.subarray(1));
      const E = y.signature / 2, T = O.subarray(0, E), B = O.subarray(E, E * 2);
      return new k(s.fromBytes(T), s.fromBytes(B), P);
    }
    static fromHex(O, z) {
      return this.fromBytes(Qe(O), z);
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
      const { r: z, s: P } = this, E = this.assertRecovery(), T = E === 2 || E === 3 ? z + c : z;
      if (!a.isValid(T))
        throw new Error("invalid recovery id: sig.r+curve.n != R.x");
      const B = a.toBytes(T), U = e.fromBytes(nn(Im((E & 1) === 0), B)), j = s.inv(T), $ = K(Se(O, void 0, "msgHash")), M = s.create(-$ * j), D = s.create(P * j), V = e.BASE.multiplyUnsafe(M).add(U.multiplyUnsafe(D));
      if (V.is0())
        throw new Error("invalid recovery: point at infinify");
      return V.assertValidity(), V;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return m(this.s);
    }
    toBytes(O = g.format) {
      if ($u(O), O === "der")
        return Qe(bn.hexFromSig(this));
      const { r: z, s: P } = this, E = s.toBytes(z), T = s.toBytes(P);
      return O === "recovered" ? (x(), nn(Uint8Array.of(this.assertRecovery()), E, T)) : nn(E, T);
    }
    toHex(O) {
      return J(this.toBytes(O));
    }
  }
  Object.freeze(k.prototype), Object.freeze(k);
  const R = n.bits2int === void 0 ? function(O) {
    if (O.length > 8192)
      throw new Error("input is too large");
    const z = Ks(O), P = O.length * 8 - d;
    return P > 0 ? z >> BigInt(P) : z;
  } : n.bits2int, K = n.bits2int_modN === void 0 ? function(O) {
    return s.create(R(O));
  } : n.bits2int_modN, H = Lf(d);
  function C(S) {
    return rd("num < 2^" + d, S, Dn, H), s.toBytes(S);
  }
  function N(S, O) {
    return Se(S, void 0, "message"), O ? Se(r(S), void 0, "prehashed message") : S;
  }
  function W(S, O, z) {
    const { lowS: P, prehash: E, extraEntropy: T } = Nl(z, g);
    S = N(S, E);
    const B = K(S), U = s.fromBytes(O);
    if (!s.isValidNot0(U))
      throw new Error("invalid private key");
    const j = [C(U), C(B)];
    if (T != null && T !== !1) {
      const V = T === !0 ? i(y.secretKey) : T;
      j.push(Se(V, void 0, "extraEntropy"));
    }
    const $ = nn(...j), M = B;
    function D(V) {
      const L = R(V);
      if (!s.isValidNot0(L))
        return;
      const Z = s.inv(L), G = e.BASE.multiply(L).toAffine(), X = s.create(G.x);
      if (X === Dn)
        return;
      const Y = s.create(Z * s.create(M + X * U));
      if (Y === Dn)
        return;
      let ie = (G.x === X ? 0 : 2) | Number(G.y & si), te = Y;
      return P && m(Y) && (te = s.neg(Y), ie ^= 1), new k(X, te, w ? void 0 : ie);
    }
    return { seed: $, k2sig: D };
  }
  function I(S, O, z = {}) {
    const { seed: P, k2sig: E } = W(S, O, z);
    return c1(r.outputLen, s.BYTES, o)(P, E).toBytes(z.format);
  }
  function A(S, O, z, P = {}) {
    const { lowS: E, prehash: T, format: B } = Nl(P, g);
    if (z = Se(z, void 0, "publicKey"), O = N(O, T), !Kf(S)) {
      const U = S instanceof k ? ", use sig.toBytes()" : "";
      throw new Error("verify expects Uint8Array signature" + U);
    }
    b(S, B);
    try {
      const U = k.fromBytes(S, B), j = e.fromBytes(z);
      if (E && U.hasHighS())
        return !1;
      const { r: $, s: M } = U, D = K(O), V = s.inv(M), L = s.create(D * V), Z = s.create($ * V), G = e.BASE.multiplyUnsafe(L).add(j.multiplyUnsafe(Z));
      return G.is0() ? !1 : s.create(G.x) === $;
    } catch {
      return !1;
    }
  }
  function _(S, O, z = {}) {
    const { prehash: P } = Nl(z, g);
    return O = N(O, P), k.fromBytes(S, "recovered").recoverPublicKey(O).toBytes();
  }
  return Object.freeze({
    keygen: l,
    getPublicKey: u,
    getSharedSecret: f,
    utils: p,
    lengths: y,
    Point: e,
    sign: I,
    verify: A,
    recoverPublicKey: _,
    Signature: k,
    hash: r
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const nl = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, N_ = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, M_ = /* @__PURE__ */ BigInt(0), Uu = /* @__PURE__ */ BigInt(2);
function D_(e) {
  const t = nl.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), a = BigInt(23), s = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = Xe(l, n, t) * l % t, f = Xe(u, n, t) * l % t, p = Xe(f, Uu, t) * d % t, y = Xe(p, i, t) * p % t, g = Xe(y, o, t) * y % t, w = Xe(g, s, t) * g % t, m = Xe(w, c, t) * w % t, v = Xe(m, s, t) * g % t, x = Xe(v, n, t) * l % t, b = Xe(x, a, t) * y % t, k = Xe(b, r, t) * d % t, R = Xe(k, Uu, t);
  if (!cd.eql(cd.sqr(R), e))
    throw new Error("Cannot find square root");
  return R;
}
const cd = tl(nl.p, { sqrt: D_ }), co = /* @__PURE__ */ z_(nl, {
  Fp: cd,
  endo: N_
}), Ie = /* @__PURE__ */ L_(co, le), fy = {};
function dd(e, ...t) {
  let n = fy[e];
  if (n === void 0) {
    const r = le(a1(e));
    n = nn(r, r), fy[e] = n;
  }
  return le(nn(n, ...t));
}
const rl = (e) => e.toBytes(!0).slice(1), il = (e) => e % Uu === M_;
function Cm(e) {
  const { Fn: t, BASE: n } = co, r = t.fromBytes(e), i = n.multiply(r);
  return { scalar: il(i.y) ? r : t.neg(r), bytes: rl(i) };
}
function Tm(e) {
  const t = cd;
  if (!t.isValidNot0(e))
    throw new Error("invalid x: Fail if x ≥ p");
  const n = t.create(e * e), r = t.create(n * e + BigInt(7));
  let i = t.sqrt(r);
  il(i) || (i = t.neg(i));
  const o = co.fromAffine({ x: e, y: i });
  return o.assertValidity(), o;
}
const zo = Ks;
function Om(...e) {
  return co.Fn.create(zo(dd("BIP0340/challenge", ...e)));
}
function py(e) {
  return Cm(e).bytes;
}
function F_(e, t, n = Bf(32)) {
  const { Fn: r, BASE: i } = co, o = Se(e, void 0, "message"), { bytes: a, scalar: s } = Cm(t), c = Se(n, 32, "auxRand"), d = r.toBytes(s ^ zo(dd("BIP0340/aux", c))), l = dd("BIP0340/nonce", d, a, o), u = r.create(zo(l));
  if (u === 0n)
    throw new Error("sign failed: k is zero");
  const f = i.multiply(u), p = il(f.y) ? u : r.neg(u), y = rl(f), g = Om(y, a, o), w = new Uint8Array(64);
  if (w.set(y, 0), w.set(r.toBytes(r.create(p + g * s)), 32), !Rm(w, o, a))
    throw new Error("sign: Invalid signature produced");
  return w;
}
function Rm(e, t, n) {
  const { Fp: r, Fn: i, BASE: o } = co, a = Se(e, 64, "signature"), s = Se(t, void 0, "message"), c = Se(n, 32, "publicKey");
  try {
    const d = Tm(zo(c)), l = zo(a.subarray(0, 32));
    if (!r.isValidNot0(l))
      return !1;
    const u = zo(a.subarray(32, 64));
    if (!i.isValidNot0(u))
      return !1;
    const f = Om(i.toBytes(l), rl(d), s), p = o.multiplyUnsafe(u).add(d.multiplyUnsafe(i.neg(f))), { x: y, y: g } = p.toAffine();
    return !(p.is0() || !il(g) || y !== l);
  } catch {
    return !1;
  }
}
const Jr = /* @__PURE__ */ (() => {
  const n = (r) => (r = r === void 0 ? Bf(48) : r, bm(r, nl.n));
  return Object.freeze({
    keygen: qf(n, py),
    getPublicKey: py,
    sign: F_,
    verify: Rm,
    Point: co,
    utils: Object.freeze({
      randomSecretKey: n,
      taggedHash: dd,
      lift_x: Tm,
      pointToBytes: rl
    }),
    lengths: Object.freeze({
      secretKey: 32,
      publicKey: 32,
      publicKeyHasPrefix: !1,
      signature: 64,
      seed: 48
    })
  });
})(), j_ = /* @__PURE__ */ Uint8Array.from([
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
]), Bm = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), V_ = Bm.map((e) => (9 * e + 5) % 16), Km = /* @__PURE__ */ (() => {
  const n = [[Bm], [V_]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => j_[o]));
  return n;
})(), $m = Km[0], Um = Km[1], zm = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), W_ = /* @__PURE__ */ $m.map((e, t) => e.map((n) => zm[t][n])), q_ = /* @__PURE__ */ Um.map((e, t) => e.map((n) => zm[t][n])), G_ = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), Z_ = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function hy(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const ac = /* @__PURE__ */ new Uint32Array(16);
class Y_ extends Vf {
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
      ac[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, a = o, s = this.h2 | 0, c = s, d = this.h3 | 0, l = d, u = this.h4 | 0, f = u;
    for (let p = 0; p < 5; p++) {
      const y = 4 - p, g = G_[p], w = Z_[p], m = $m[p], v = Um[p], x = W_[p], b = q_[p];
      for (let k = 0; k < 16; k++) {
        const R = Ys(r + hy(p, o, s, d) + ac[m[k]] + g, x[k]) + u | 0;
        r = u, u = d, d = Ys(s, 10) | 0, s = o, o = R;
      }
      for (let k = 0; k < 16; k++) {
        const R = Ys(i + hy(y, a, c, l) + ac[v[k]] + w, b[k]) + f | 0;
        i = f, f = l, l = Ys(c, 10) | 0, c = a, a = R;
      }
    }
    this.set(this.h1 + s + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + a | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    nr(ac);
  }
  destroy() {
    this.destroyed = !0, nr(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const Gf = /* @__PURE__ */ Qd(() => new Y_()), X_ = BigInt(0), Ea = BigInt(1), J_ = BigInt(2), Q_ = BigInt(7), eS = BigInt(256), tS = BigInt(113), Hm = [], Lm = [], Nm = [];
for (let e = 0, t = Ea, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], Hm.push(2 * (5 * r + n)), Lm.push((e + 1) * (e + 2) / 2 % 64);
  let i = X_;
  for (let o = 0; o < 7; o++)
    t = (t << Ea ^ (t >> Q_) * tS) % eS, t & J_ && (i ^= Ea << (Ea << BigInt(o)) - Ea);
  Nm.push(i);
}
const Mm = am(Nm, !0), nS = Mm[0], rS = Mm[1], yy = (e, t, n) => n > 32 ? G2(e, t, n) : W2(e, t, n), wy = (e, t, n) => n > 32 ? Z2(e, t, n) : q2(e, t, n);
function iS(e, t = 24) {
  if (er(t, "rounds"), t < 1 || t > 24)
    throw new Error('"rounds" expected integer 1..24');
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let a = 0; a < 10; a++)
      n[a] = e[a] ^ e[a + 10] ^ e[a + 20] ^ e[a + 30] ^ e[a + 40];
    for (let a = 0; a < 10; a += 2) {
      const s = (a + 8) % 10, c = (a + 2) % 10, d = n[c], l = n[c + 1], u = yy(d, l, 1) ^ n[s], f = wy(d, l, 1) ^ n[s + 1];
      for (let p = 0; p < 50; p += 10)
        e[a + p] ^= u, e[a + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let a = 0; a < 24; a++) {
      const s = Lm[a], c = yy(i, o, s), d = wy(i, o, s), l = Hm[a];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let a = 0; a < 50; a += 10) {
      const s = e[a], c = e[a + 1], d = e[a + 2], l = e[a + 3];
      e[a] ^= ~e[a + 2] & e[a + 4], e[a + 1] ^= ~e[a + 3] & e[a + 5], e[a + 2] ^= ~e[a + 4] & e[a + 6], e[a + 3] ^= ~e[a + 5] & e[a + 7], e[a + 4] ^= ~e[a + 6] & e[a + 8], e[a + 5] ^= ~e[a + 7] & e[a + 9], e[a + 6] ^= ~e[a + 8] & s, e[a + 7] ^= ~e[a + 9] & c, e[a + 8] ^= ~s & d, e[a + 9] ^= ~c & l;
    }
    e[0] ^= nS[r], e[1] ^= rS[r];
  }
  nr(n);
}
let oS = class Dm {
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
    if (this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.canXOF = i, this.rounds = o, er(r, "outputLen"), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = e1(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    zh(this.state32), iS(this.state32, this.rounds), zh(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    Wo(this), tr(t);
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
    Wo(this, !1), tr(t), this.finish();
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
    return er(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (Tf(t, this), this.finished)
      throw new Error("digest() was already called");
    this.writeInto(t.subarray(0, this.outputLen)), this.destroy();
  }
  digest() {
    const t = new Uint8Array(this.outputLen);
    return this.digestInto(t), t;
  }
  destroy() {
    this.destroyed = !0, nr(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: a } = this;
    return t ||= new Dm(n, r, i, a, o), t.blockLen = n, t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = a, t.canXOF = this.canXOF, t.destroyed = this.destroyed, t;
  }
};
const aS = (e, t, n, r = {}) => Qd(() => new oS(t, e, n), r), ld = /* @__PURE__ */ aS(1, 136, 32), sS = 1024 * 1024, Fm = Object.getPrototypeOf(Uint8Array.prototype), cS = Object.getOwnPropertyDescriptor(Fm, Symbol.toStringTag).get, dS = Object.getOwnPropertyDescriptor(Fm, "byteLength").get, lS = Uint8Array.prototype.set;
function jm(e) {
  if (!Number.isSafeInteger(e) || e < 0) throw new Error("exact message byte length is invalid");
  if (e > sS) throw new Error("exact message exceeds the 1 MiB decoded limit");
}
function Vm(e) {
  const t = e.startsWith("0x") ? 2 : 0;
  jm(Math.ceil((e.length - t) / 2));
}
function Zf(e) {
  if (typeof e == "string")
    return Vm(e), Qe(e.startsWith("0x") ? e.slice(2) : e);
  if (cS.call(e) !== "Uint8Array") throw new TypeError("exact message must be hex or Uint8Array");
  const t = dS.call(e);
  jm(t);
  const n = new Uint8Array(t);
  return lS.call(n, e), n;
}
const vo = typeof globalThis == "object" && "crypto" in globalThis ? globalThis.crypto : void 0;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function ol(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function zu(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function qt(e, ...t) {
  if (!ol(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Wm(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  zu(e.outputLen), zu(e.blockLen);
}
function ud(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function uS(e, t) {
  qt(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function gi(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Ho(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Un(e, t) {
  return e << 32 - t | e >>> t;
}
function sc(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const qm = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", fS = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function Wi(e) {
  if (qt(e), qm)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += fS[e[n]];
  return t;
}
const fr = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function gy(e) {
  if (e >= fr._0 && e <= fr._9)
    return e - fr._0;
  if (e >= fr.A && e <= fr.F)
    return e - (fr.A - 10);
  if (e >= fr.a && e <= fr.f)
    return e - (fr.a - 10);
}
function as(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (qm)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const a = gy(e.charCodeAt(o)), s = gy(e.charCodeAt(o + 1));
    if (a === void 0 || s === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = a * 16 + s;
  }
  return r;
}
function Gm(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Yf(e) {
  return typeof e == "string" && (e = Gm(e)), qt(e), e;
}
function tn(...e) {
  let t = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    qt(i), t += i.length;
  }
  const n = new Uint8Array(t);
  for (let r = 0, i = 0; r < e.length; r++) {
    const o = e[r];
    n.set(o, i), i += o.length;
  }
  return n;
}
let Zm = class {
};
function Xf(e) {
  const t = (r) => e().update(Yf(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
function Ym(e = 32) {
  if (vo && typeof vo.getRandomValues == "function")
    return vo.getRandomValues(new Uint8Array(e));
  if (vo && typeof vo.randomBytes == "function")
    return Uint8Array.from(vo.randomBytes(e));
  throw new Error("crypto.getRandomValues must be defined");
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Jf = /* @__PURE__ */ BigInt(0), Hu = /* @__PURE__ */ BigInt(1);
function fd(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}"`;
    throw new Error(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function zi(e, t, n = "") {
  const r = ol(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const a = n && `"${n}" `, s = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(a + "expected Uint8Array" + s + ", got " + c);
  }
  return e;
}
function cc(e) {
  const t = e.toString(16);
  return t.length & 1 ? "0" + t : t;
}
function Xm(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  return e === "" ? Jf : BigInt("0x" + e);
}
function al(e) {
  return Xm(Wi(e));
}
function Jm(e) {
  return qt(e), Xm(Wi(Uint8Array.from(e).reverse()));
}
function Qf(e, t) {
  return as(e.toString(16).padStart(t * 2, "0"));
}
function Qm(e, t) {
  return Qf(e, t).reverse();
}
function Ht(e, t, n) {
  let r;
  if (typeof t == "string")
    try {
      r = as(t);
    } catch (i) {
      throw new Error(e + " must be hex string or Uint8Array, cause: " + i);
    }
  else if (ol(t))
    r = Uint8Array.from(t);
  else
    throw new Error(e + " must be hex string or Uint8Array");
  return r.length, r;
}
const Ml = (e) => typeof e == "bigint" && Jf <= e;
function pS(e, t, n) {
  return Ml(e) && Ml(t) && Ml(n) && t <= e && e < n;
}
function hS(e, t, n, r) {
  if (!pS(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function eb(e) {
  let t;
  for (t = 0; e > Jf; e >>= Hu, t += 1)
    ;
  return t;
}
const $s = (e) => (Hu << BigInt(e)) - Hu;
function yS(e, t, n) {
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
    const y = [];
    for (; p < t; ) {
      o = d();
      const g = o.slice();
      y.push(g), p += o.length;
    }
    return tn(...y);
  };
  return (p, y) => {
    c(), l(p);
    let g;
    for (; !(g = y(u())); )
      l();
    return c(), g;
  };
}
function ep(e, t, n = {}) {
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
function my(e) {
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
const Mt = BigInt(0), $t = BigInt(1), Hi = /* @__PURE__ */ BigInt(2), tb = /* @__PURE__ */ BigInt(3), nb = /* @__PURE__ */ BigInt(4), rb = /* @__PURE__ */ BigInt(5), wS = /* @__PURE__ */ BigInt(7), ib = /* @__PURE__ */ BigInt(8), gS = /* @__PURE__ */ BigInt(9), ob = /* @__PURE__ */ BigInt(16);
function en(e, t) {
  const n = e % t;
  return n >= Mt ? n : t + n;
}
function Xt(e, t, n) {
  let r = e;
  for (; t-- > Mt; )
    r *= r, r %= n;
  return r;
}
function by(e, t) {
  if (e === Mt)
    throw new Error("invert: expected non-zero number");
  if (t <= Mt)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = en(e, t), r = t, i = Mt, o = $t;
  for (; n !== Mt; ) {
    const s = r / n, c = r % n, d = i - o * s;
    r = n, n = c, i = o, o = d;
  }
  if (r !== $t)
    throw new Error("invert: does not exist");
  return en(i, t);
}
function tp(e, t, n) {
  if (!e.eql(e.sqr(t), n))
    throw new Error("Cannot find square root");
}
function ab(e, t) {
  const n = (e.ORDER + $t) / nb, r = e.pow(t, n);
  return tp(e, r, t), r;
}
function mS(e, t) {
  const n = (e.ORDER - rb) / ib, r = e.mul(t, Hi), i = e.pow(r, n), o = e.mul(t, i), a = e.mul(e.mul(o, Hi), i), s = e.mul(o, e.sub(a, e.ONE));
  return tp(e, s, t), s;
}
function bS(e) {
  const t = Us(e), n = sb(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), a = (e + wS) / ob;
  return (s, c) => {
    let d = s.pow(c, a), l = s.mul(d, r);
    const u = s.mul(d, i), f = s.mul(d, o), p = s.eql(s.sqr(l), c), y = s.eql(s.sqr(u), c);
    d = s.cmov(d, l, p), l = s.cmov(f, u, y);
    const g = s.eql(s.sqr(l), c), w = s.cmov(d, l, g);
    return tp(s, w, c), w;
  };
}
function sb(e) {
  if (e < tb)
    throw new Error("sqrt is not defined for small field");
  let t = e - $t, n = 0;
  for (; t % Hi === Mt; )
    t /= Hi, n++;
  let r = Hi;
  const i = Us(e);
  for (; vy(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return ab;
  let o = i.pow(r, t);
  const a = (t + $t) / Hi;
  return function(c, d) {
    if (c.is0(d))
      return d;
    if (vy(c, d) !== 1)
      throw new Error("Cannot find square root");
    let l = n, u = c.mul(c.ONE, o), f = c.pow(d, t), p = c.pow(d, a);
    for (; !c.eql(f, c.ONE); ) {
      if (c.is0(f))
        return c.ZERO;
      let y = 1, g = c.sqr(f);
      for (; !c.eql(g, c.ONE); )
        if (y++, g = c.sqr(g), y === l)
          throw new Error("Cannot find square root");
      const w = $t << BigInt(l - y - 1), m = c.pow(u, w);
      l = y, u = c.sqr(m), f = c.mul(f, u), p = c.mul(p, m);
    }
    return p;
  };
}
function vS(e) {
  return e % nb === tb ? ab : e % ib === rb ? mS : e % ob === gS ? bS(e) : sb(e);
}
const kS = [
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
function xS(e) {
  const t = {
    ORDER: "bigint",
    MASK: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = kS.reduce((r, i) => (r[i] = "function", r), t);
  return ep(e, n), e;
}
function _S(e, t, n) {
  if (n < Mt)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === Mt)
    return e.ONE;
  if (n === $t)
    return t;
  let r = e.ONE, i = t;
  for (; n > Mt; )
    n & $t && (r = e.mul(r, i)), i = e.sqr(i), n >>= $t;
  return r;
}
function cb(e, t, n = !1) {
  const r = new Array(t.length).fill(n ? e.ZERO : void 0), i = t.reduce((a, s, c) => e.is0(s) ? a : (r[c] = a, e.mul(a, s)), e.ONE), o = e.inv(i);
  return t.reduceRight((a, s, c) => e.is0(s) ? a : (r[c] = e.mul(a, r[c]), e.mul(a, s)), o), r;
}
function vy(e, t) {
  const n = (e.ORDER - $t) / Hi, r = e.pow(t, n), i = e.eql(r, e.ONE), o = e.eql(r, e.ZERO), a = e.eql(r, e.neg(e.ONE));
  if (!i && !o && !a)
    throw new Error("invalid Legendre symbol result");
  return i ? 1 : o ? 0 : -1;
}
function db(e, t) {
  t !== void 0 && zu(t);
  const n = t !== void 0 ? t : e.toString(2).length, r = Math.ceil(n / 8);
  return { nBitLength: n, nByteLength: r };
}
function Us(e, t, n = !1, r = {}) {
  if (e <= Mt)
    throw new Error("invalid field: expected ORDER > 0, got " + e);
  let i, o, a = !1, s;
  if (typeof t == "object" && t != null) {
    if (r.sqrt || n)
      throw new Error("cannot specify opts in two arguments");
    const f = t;
    f.BITS && (i = f.BITS), f.sqrt && (o = f.sqrt), typeof f.isLE == "boolean" && (n = f.isLE), typeof f.modFromBytes == "boolean" && (a = f.modFromBytes), s = f.allowedLengths;
  } else
    typeof t == "number" && (i = t), r.sqrt && (o = r.sqrt);
  const { nBitLength: c, nByteLength: d } = db(e, i);
  if (d > 2048)
    throw new Error("invalid field: expected ORDER of <= 2048 bytes");
  let l;
  const u = Object.freeze({
    ORDER: e,
    isLE: n,
    BITS: c,
    BYTES: d,
    MASK: $s(c),
    ZERO: Mt,
    ONE: $t,
    allowedLengths: s,
    create: (f) => en(f, e),
    isValid: (f) => {
      if (typeof f != "bigint")
        throw new Error("invalid field element: expected bigint, got " + typeof f);
      return Mt <= f && f < e;
    },
    is0: (f) => f === Mt,
    // is valid and invertible
    isValidNot0: (f) => !u.is0(f) && u.isValid(f),
    isOdd: (f) => (f & $t) === $t,
    neg: (f) => en(-f, e),
    eql: (f, p) => f === p,
    sqr: (f) => en(f * f, e),
    add: (f, p) => en(f + p, e),
    sub: (f, p) => en(f - p, e),
    mul: (f, p) => en(f * p, e),
    pow: (f, p) => _S(u, f, p),
    div: (f, p) => en(f * by(p, e), e),
    // Same as above, but doesn't normalize
    sqrN: (f) => f * f,
    addN: (f, p) => f + p,
    subN: (f, p) => f - p,
    mulN: (f, p) => f * p,
    inv: (f) => by(f, e),
    sqrt: o || ((f) => (l || (l = vS(e)), l(u, f))),
    toBytes: (f) => n ? Qm(f, d) : Qf(f, d),
    fromBytes: (f, p = !0) => {
      if (s) {
        if (!s.includes(f.length) || f.length > d)
          throw new Error("Field.fromBytes: expected " + s + " bytes, got " + f.length);
        const g = new Uint8Array(d);
        g.set(f, n ? 0 : g.length - f.length), f = g;
      }
      if (f.length !== d)
        throw new Error("Field.fromBytes: expected " + d + " bytes, got " + f.length);
      let y = n ? Jm(f) : al(f);
      if (a && (y = en(y, e)), !p && !u.isValid(y))
        throw new Error("invalid field element: outside of range 0..ORDER");
      return y;
    },
    // TODO: we don't need it here, move out to separate fn
    invertBatch: (f) => cb(u, f),
    // We can't move this out because Fp6, Fp12 implement it
    // and it's unclear what to return in there.
    cmov: (f, p, y) => y ? p : f
  });
  return Object.freeze(u);
}
function lb(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  const t = e.toString(2).length;
  return Math.ceil(t / 8);
}
function ub(e) {
  const t = lb(e);
  return t + Math.ceil(t / 2);
}
function SS(e, t, n = !1) {
  const r = e.length, i = lb(t), o = ub(t);
  if (r < 16 || r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const a = n ? Jm(e) : al(e), s = en(a, t - $t) + $t;
  return n ? Qm(s, i) : Qf(s, i);
}
function AS(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), a = Number(n >> i & o), s = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, a, r), e.setUint32(t + d, s, r);
}
function ES(e, t, n) {
  return e & t ^ ~e & n;
}
function IS(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let np = class extends Zm {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Ho(this.buffer);
  }
  update(t) {
    ud(this), t = Yf(t), qt(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = Ho(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    ud(this), uS(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, gi(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    AS(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const s = Ho(t), c = this.outputLen;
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
const Dr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), St = /* @__PURE__ */ Uint32Array.from([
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
]), dc = /* @__PURE__ */ BigInt(2 ** 32 - 1), ky = /* @__PURE__ */ BigInt(32);
function PS(e, t = !1) {
  return t ? { h: Number(e & dc), l: Number(e >> ky & dc) } : { h: Number(e >> ky & dc) | 0, l: Number(e & dc) | 0 };
}
function CS(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: a, l: s } = PS(e[o], t);
    [r[o], i[o]] = [a, s];
  }
  return [r, i];
}
const xy = (e, t, n) => e >>> n, _y = (e, t, n) => e << 32 - n | t >>> n, ko = (e, t, n) => e >>> n | t << 32 - n, xo = (e, t, n) => e << 32 - n | t >>> n, lc = (e, t, n) => e << 64 - n | t >>> n - 32, uc = (e, t, n) => e >>> n - 32 | t << 64 - n;
function pr(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const TS = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), OS = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, RS = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), BS = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, KS = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), $S = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, US = /* @__PURE__ */ Uint32Array.from([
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
]), Fr = /* @__PURE__ */ new Uint32Array(64);
let zS = class extends np {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = Dr[0] | 0, this.B = Dr[1] | 0, this.C = Dr[2] | 0, this.D = Dr[3] | 0, this.E = Dr[4] | 0, this.F = Dr[5] | 0, this.G = Dr[6] | 0, this.H = Dr[7] | 0;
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
      Fr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Fr[u - 15], p = Fr[u - 2], y = Un(f, 7) ^ Un(f, 18) ^ f >>> 3, g = Un(p, 17) ^ Un(p, 19) ^ p >>> 10;
      Fr[u] = g + Fr[u - 7] + y + Fr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Un(s, 6) ^ Un(s, 11) ^ Un(s, 25), p = l + f + ES(s, c, d) + US[u] + Fr[u] | 0, g = (Un(r, 2) ^ Un(r, 13) ^ Un(r, 22)) + IS(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    gi(Fr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), gi(this.buffer);
  }
};
const fb = CS([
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
].map((e) => BigInt(e))), HS = fb[0], LS = fb[1], jr = /* @__PURE__ */ new Uint32Array(80), Vr = /* @__PURE__ */ new Uint32Array(80);
let NS = class extends np {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = St[0] | 0, this.Al = St[1] | 0, this.Bh = St[2] | 0, this.Bl = St[3] | 0, this.Ch = St[4] | 0, this.Cl = St[5] | 0, this.Dh = St[6] | 0, this.Dl = St[7] | 0, this.Eh = St[8] | 0, this.El = St[9] | 0, this.Fh = St[10] | 0, this.Fl = St[11] | 0, this.Gh = St[12] | 0, this.Gl = St[13] | 0, this.Hh = St[14] | 0, this.Hl = St[15] | 0;
  }
  // prettier-ignore
  get() {
    const { Ah: t, Al: n, Bh: r, Bl: i, Ch: o, Cl: a, Dh: s, Dl: c, Eh: d, El: l, Fh: u, Fl: f, Gh: p, Gl: y, Hh: g, Hl: w } = this;
    return [t, n, r, i, o, a, s, c, d, l, u, f, p, y, g, w];
  }
  // prettier-ignore
  set(t, n, r, i, o, a, s, c, d, l, u, f, p, y, g, w) {
    this.Ah = t | 0, this.Al = n | 0, this.Bh = r | 0, this.Bl = i | 0, this.Ch = o | 0, this.Cl = a | 0, this.Dh = s | 0, this.Dl = c | 0, this.Eh = d | 0, this.El = l | 0, this.Fh = u | 0, this.Fl = f | 0, this.Gh = p | 0, this.Gl = y | 0, this.Hh = g | 0, this.Hl = w | 0;
  }
  process(t, n) {
    for (let x = 0; x < 16; x++, n += 4)
      jr[x] = t.getUint32(n), Vr[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const b = jr[x - 15] | 0, k = Vr[x - 15] | 0, R = ko(b, k, 1) ^ ko(b, k, 8) ^ xy(b, k, 7), K = xo(b, k, 1) ^ xo(b, k, 8) ^ _y(b, k, 7), H = jr[x - 2] | 0, C = Vr[x - 2] | 0, N = ko(H, C, 19) ^ lc(H, C, 61) ^ xy(H, C, 6), W = xo(H, C, 19) ^ uc(H, C, 61) ^ _y(H, C, 6), I = RS(K, W, Vr[x - 7], Vr[x - 16]), A = BS(I, R, N, jr[x - 7], jr[x - 16]);
      jr[x] = A | 0, Vr[x] = I | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: a, Ch: s, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: y, Gh: g, Gl: w, Hh: m, Hl: v } = this;
    for (let x = 0; x < 80; x++) {
      const b = ko(u, f, 14) ^ ko(u, f, 18) ^ lc(u, f, 41), k = xo(u, f, 14) ^ xo(u, f, 18) ^ uc(u, f, 41), R = u & p ^ ~u & g, K = f & y ^ ~f & w, H = KS(v, k, K, LS[x], Vr[x]), C = $S(H, m, b, R, HS[x], jr[x]), N = H | 0, W = ko(r, i, 28) ^ lc(r, i, 34) ^ lc(r, i, 39), I = xo(r, i, 28) ^ uc(r, i, 34) ^ uc(r, i, 39), A = r & o ^ r & s ^ o & s, _ = i & a ^ i & c ^ a & c;
      m = g | 0, v = w | 0, g = p | 0, w = y | 0, p = u | 0, y = f | 0, { h: u, l: f } = pr(d | 0, l | 0, C | 0, N | 0), d = s | 0, l = c | 0, s = o | 0, c = a | 0, o = r | 0, a = i | 0;
      const S = TS(N, I, _);
      r = OS(S, C, W, A), i = S | 0;
    }
    ({ h: r, l: i } = pr(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: a } = pr(this.Bh | 0, this.Bl | 0, o | 0, a | 0), { h: s, l: c } = pr(this.Ch | 0, this.Cl | 0, s | 0, c | 0), { h: d, l } = pr(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = pr(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: y } = pr(this.Fh | 0, this.Fl | 0, p | 0, y | 0), { h: g, l: w } = pr(this.Gh | 0, this.Gl | 0, g | 0, w | 0), { h: m, l: v } = pr(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, a, s, c, d, l, u, f, p, y, g, w, m, v);
  }
  roundClean() {
    gi(jr, Vr);
  }
  destroy() {
    gi(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
};
const rp = /* @__PURE__ */ Xf(() => new zS()), Sy = /* @__PURE__ */ Xf(() => new NS());
let pb = class extends Zm {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, Wm(t);
    const r = Yf(n);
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
    this.oHash.update(o), gi(o);
  }
  update(t) {
    return ud(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    ud(this), qt(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const pd = (e, t, n) => new pb(e, t).update(n).digest();
pd.create = (e, t) => new pb(e, t);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Yo = BigInt(0), Li = BigInt(1);
function hd(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function Dl(e, t) {
  const n = cb(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function hb(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function Fl(e, t) {
  hb(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = $s(e), a = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: a };
}
function Ay(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: a } = n;
  let s = Number(e & i), c = e >> a;
  s > r && (s -= o, c += Li);
  const d = t * r, l = d + Math.abs(s) - 1, u = s === 0, f = s < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
function MS(e, t) {
  if (!Array.isArray(e))
    throw new Error("array expected");
  e.forEach((n, r) => {
    if (!(n instanceof t))
      throw new Error("invalid point at index " + r);
  });
}
function DS(e, t) {
  if (!Array.isArray(e))
    throw new Error("array of scalars expected");
  e.forEach((n, r) => {
    if (!t.isValid(n))
      throw new Error("invalid scalar at index " + r);
  });
}
const jl = /* @__PURE__ */ new WeakMap(), yb = /* @__PURE__ */ new WeakMap();
function Vl(e) {
  return yb.get(e) || 1;
}
function Ey(e) {
  if (e !== Yo)
    throw new Error("invalid wNAF");
}
class FS {
  // Parametrized with a given Point class (not individual point)
  constructor(t, n) {
    this.BASE = t.BASE, this.ZERO = t.ZERO, this.Fn = t.Fn, this.bits = n;
  }
  // non-const time multiplication ladder
  _unsafeLadder(t, n, r = this.ZERO) {
    let i = t;
    for (; n > Yo; )
      n & Li && (r = r.add(i)), i = i.double(), n >>= Li;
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
    const { windows: r, windowSize: i } = Fl(n, this.bits), o = [];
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
    const a = Fl(t, this.bits);
    for (let s = 0; s < a.windows; s++) {
      const { nextN: c, offset: d, isZero: l, isNeg: u, isNegF: f, offsetF: p } = Ay(r, s, a);
      r = c, l ? o = o.add(hd(f, n[p])) : i = i.add(hd(u, n[d]));
    }
    return Ey(r), { p: i, f: o };
  }
  /**
   * Implements ec unsafe (non const-time) multiplication using precomputed tables and w-ary non-adjacent form.
   * @param acc accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = Fl(t, this.bits);
    for (let a = 0; a < o.windows && r !== Yo; a++) {
      const { nextN: s, offset: c, isZero: d, isNeg: l } = Ay(r, a, o);
      if (r = s, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return Ey(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = jl.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), jl.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = Vl(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = Vl(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    hb(n, this.bits), yb.set(t, n), jl.delete(t);
  }
  hasCache(t) {
    return Vl(t) !== 1;
  }
}
function jS(e, t, n, r) {
  let i = t, o = e.ZERO, a = e.ZERO;
  for (; n > Yo || r > Yo; )
    n & Li && (o = o.add(i)), r & Li && (a = a.add(i)), i = i.double(), n >>= Li, r >>= Li;
  return { p1: o, p2: a };
}
function VS(e, t, n, r) {
  MS(n, e), DS(r, t);
  const i = n.length, o = r.length;
  if (i !== o)
    throw new Error("arrays of points and scalars must have equal length");
  const a = e.ZERO, s = eb(BigInt(i));
  let c = 1;
  s > 12 ? c = s - 3 : s > 4 ? c = s - 2 : s > 0 && (c = 2);
  const d = $s(c), l = new Array(Number(d) + 1).fill(a), u = Math.floor((t.BITS - 1) / c) * c;
  let f = a;
  for (let p = u; p >= 0; p -= c) {
    l.fill(a);
    for (let g = 0; g < o; g++) {
      const w = r[g], m = Number(w >> BigInt(p) & d);
      l[m] = l[m].add(n[g]);
    }
    let y = a;
    for (let g = l.length - 1, w = a; g > 0; g--)
      w = w.add(l[g]), y = y.add(w);
    if (f = f.add(y), p !== 0)
      for (let g = 0; g < c; g++)
        f = f.double();
  }
  return f;
}
function Iy(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return xS(t), t;
  } else
    return Us(e, { isLE: n });
}
function WS(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > Yo))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = Iy(t.p, n.Fp, r), o = Iy(t.n, n.Fn, r), s = ["Gx", "Gy", "a", "b"];
  for (const c of s)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Py = (e, t) => (e + (e >= 0 ? t : -t) / wb) / t;
function qS(e, t, n) {
  const [[r, i], [o, a]] = t, s = Py(a * e, n), c = Py(-i * e, n);
  let d = e - s * r - c * o, l = -s * i - c * a;
  const u = d < xr, f = l < xr;
  u && (d = -d), f && (l = -l);
  const p = $s(Math.ceil(eb(n) / 2)) + Lo;
  if (d < xr || d >= p || l < xr || l >= p)
    throw new Error("splitScalar (endomorphism): failed, k=" + e);
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function Lu(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function Wl(e, t) {
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return fd(n.lowS, "lowS"), fd(n.prehash, "prehash"), n.format !== void 0 && Lu(n.format), n;
}
class GS extends Error {
  constructor(t = "") {
    super(t);
  }
}
const mr = {
  // asn.1 DER encoding utils
  Err: GS,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = mr;
      if (e < 0 || e > 256)
        throw new n("tlv.encode: wrong tag");
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = cc(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? cc(i.length / 2 | 128) : "";
      return cc(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = mr;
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
      const { Err: t } = mr;
      if (e < xr)
        throw new t("integer: negative integers are not allowed");
      let n = cc(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = mr;
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return al(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = mr, i = Ht("signature", e), { v: o, l: a } = r.decode(48, i);
    if (a.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: s, l: c } = r.decode(2, o), { v: d, l } = r.decode(2, c);
    if (l.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(s), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = mr, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
}, xr = BigInt(0), Lo = BigInt(1), wb = BigInt(2), fc = BigInt(3), ZS = BigInt(4);
function Oo(e, t) {
  const { BYTES: n } = e;
  let r;
  if (typeof t == "bigint")
    r = t;
  else {
    let i = Ht("private key", t);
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
function YS(e, t = {}) {
  const n = WS("weierstrass", e, t), { Fp: r, Fn: i } = n;
  let o = n.CURVE;
  const { h: a, n: s } = o;
  ep(t, {}, {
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
  const d = mb(r, i);
  function l() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function u(I, A, _) {
    const { x: S, y: O } = A.toAffine(), z = r.toBytes(S);
    if (fd(_, "isCompressed"), _) {
      l();
      const P = !r.isOdd(O);
      return tn(gb(P), z);
    } else
      return tn(Uint8Array.of(4), z, r.toBytes(O));
  }
  function f(I) {
    zi(I, void 0, "Point");
    const { publicKey: A, publicKeyUncompressed: _ } = d, S = I.length, O = I[0], z = I.subarray(1);
    if (S === A && (O === 2 || O === 3)) {
      const P = r.fromBytes(z);
      if (!r.isValid(P))
        throw new Error("bad point: is not on curve, wrong x");
      const E = g(P);
      let T;
      try {
        T = r.sqrt(E);
      } catch (j) {
        const $ = j instanceof Error ? ": " + j.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + $);
      }
      l();
      const B = r.isOdd(T);
      return (O & 1) === 1 !== B && (T = r.neg(T)), { x: P, y: T };
    } else if (S === _ && O === 4) {
      const P = r.BYTES, E = r.fromBytes(z.subarray(0, P)), T = r.fromBytes(z.subarray(P, P * 2));
      if (!w(E, T))
        throw new Error("bad point: is not on curve");
      return { x: E, y: T };
    } else
      throw new Error(`bad point: got length ${S}, expected compressed=${A} or uncompressed=${_}`);
  }
  const p = t.toBytes || u, y = t.fromBytes || f;
  function g(I) {
    const A = r.sqr(I), _ = r.mul(A, I);
    return r.add(r.add(_, r.mul(I, o.a)), o.b);
  }
  function w(I, A) {
    const _ = r.sqr(A), S = g(I);
    return r.eql(_, S);
  }
  if (!w(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const m = r.mul(r.pow(o.a, fc), ZS), v = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(m, v)))
    throw new Error("bad curve params: a or b");
  function x(I, A, _ = !1) {
    if (!r.isValid(A) || _ && r.is0(A))
      throw new Error(`bad point coordinate ${I}`);
    return A;
  }
  function b(I) {
    if (!(I instanceof C))
      throw new Error("ProjectivePoint expected");
  }
  function k(I) {
    if (!c || !c.basises)
      throw new Error("no endo");
    return qS(I, c.basises, i.ORDER);
  }
  const R = my((I, A) => {
    const { X: _, Y: S, Z: O } = I;
    if (r.eql(O, r.ONE))
      return { x: _, y: S };
    const z = I.is0();
    A == null && (A = z ? r.ONE : r.inv(O));
    const P = r.mul(_, A), E = r.mul(S, A), T = r.mul(O, A);
    if (z)
      return { x: r.ZERO, y: r.ZERO };
    if (!r.eql(T, r.ONE))
      throw new Error("invZ was invalid");
    return { x: P, y: E };
  }), K = my((I) => {
    if (I.is0()) {
      if (t.allowInfinityPoint && !r.is0(I.Y))
        return;
      throw new Error("bad point: ZERO");
    }
    const { x: A, y: _ } = I.toAffine();
    if (!r.isValid(A) || !r.isValid(_))
      throw new Error("bad point: x or y not field elements");
    if (!w(A, _))
      throw new Error("bad point: equation left != right");
    if (!I.isTorsionFree())
      throw new Error("bad point: not in prime-order subgroup");
    return !0;
  });
  function H(I, A, _, S, O) {
    return _ = new C(r.mul(_.X, I), _.Y, _.Z), A = hd(S, A), _ = hd(O, _), A.add(_);
  }
  class C {
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    constructor(A, _, S) {
      this.X = x("x", A), this.Y = x("y", _, !0), this.Z = x("z", S), Object.freeze(this);
    }
    static CURVE() {
      return o;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(A) {
      const { x: _, y: S } = A || {};
      if (!A || !r.isValid(_) || !r.isValid(S))
        throw new Error("invalid affine point");
      if (A instanceof C)
        throw new Error("projective point not allowed");
      return r.is0(_) && r.is0(S) ? C.ZERO : new C(_, S, r.ONE);
    }
    static fromBytes(A) {
      const _ = C.fromAffine(y(zi(A, void 0, "point")));
      return _.assertValidity(), _;
    }
    static fromHex(A) {
      return C.fromBytes(Ht("pointHex", A));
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
    precompute(A = 8, _ = !0) {
      return W.createCache(this, A), _ || this.multiply(fc), this;
    }
    // TODO: return `this`
    /** A point on curve is valid if it conforms to equation. */
    assertValidity() {
      K(this);
    }
    hasEvenY() {
      const { y: A } = this.toAffine();
      if (!r.isOdd)
        throw new Error("Field doesn't support isOdd");
      return !r.isOdd(A);
    }
    /** Compare one point to another. */
    equals(A) {
      b(A);
      const { X: _, Y: S, Z: O } = this, { X: z, Y: P, Z: E } = A, T = r.eql(r.mul(_, E), r.mul(z, O)), B = r.eql(r.mul(S, E), r.mul(P, O));
      return T && B;
    }
    /** Flips point to one corresponding to (x, -y) in Affine coordinates. */
    negate() {
      return new C(this.X, r.neg(this.Y), this.Z);
    }
    // Renes-Costello-Batina exception-free doubling formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 3
    // Cost: 8M + 3S + 3*a + 2*b3 + 15add.
    double() {
      const { a: A, b: _ } = o, S = r.mul(_, fc), { X: O, Y: z, Z: P } = this;
      let E = r.ZERO, T = r.ZERO, B = r.ZERO, U = r.mul(O, O), j = r.mul(z, z), $ = r.mul(P, P), M = r.mul(O, z);
      return M = r.add(M, M), B = r.mul(O, P), B = r.add(B, B), E = r.mul(A, B), T = r.mul(S, $), T = r.add(E, T), E = r.sub(j, T), T = r.add(j, T), T = r.mul(E, T), E = r.mul(M, E), B = r.mul(S, B), $ = r.mul(A, $), M = r.sub(U, $), M = r.mul(A, M), M = r.add(M, B), B = r.add(U, U), U = r.add(B, U), U = r.add(U, $), U = r.mul(U, M), T = r.add(T, U), $ = r.mul(z, P), $ = r.add($, $), U = r.mul($, M), E = r.sub(E, U), B = r.mul($, j), B = r.add(B, B), B = r.add(B, B), new C(E, T, B);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(A) {
      b(A);
      const { X: _, Y: S, Z: O } = this, { X: z, Y: P, Z: E } = A;
      let T = r.ZERO, B = r.ZERO, U = r.ZERO;
      const j = o.a, $ = r.mul(o.b, fc);
      let M = r.mul(_, z), D = r.mul(S, P), V = r.mul(O, E), L = r.add(_, S), Z = r.add(z, P);
      L = r.mul(L, Z), Z = r.add(M, D), L = r.sub(L, Z), Z = r.add(_, O);
      let G = r.add(z, E);
      return Z = r.mul(Z, G), G = r.add(M, V), Z = r.sub(Z, G), G = r.add(S, O), T = r.add(P, E), G = r.mul(G, T), T = r.add(D, V), G = r.sub(G, T), U = r.mul(j, Z), T = r.mul($, V), U = r.add(T, U), T = r.sub(D, U), U = r.add(D, U), B = r.mul(T, U), D = r.add(M, M), D = r.add(D, M), V = r.mul(j, V), Z = r.mul($, Z), D = r.add(D, V), V = r.sub(M, V), V = r.mul(j, V), Z = r.add(Z, V), M = r.mul(D, Z), B = r.add(B, M), M = r.mul(G, Z), T = r.mul(L, T), T = r.sub(T, M), M = r.mul(L, D), U = r.mul(G, U), U = r.add(U, M), new C(T, B, U);
    }
    subtract(A) {
      return this.add(A.negate());
    }
    is0() {
      return this.equals(C.ZERO);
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
    multiply(A) {
      const { endo: _ } = t;
      if (!i.isValidNot0(A))
        throw new Error("invalid scalar: out of range");
      let S, O;
      const z = (P) => W.cached(this, P, (E) => Dl(C, E));
      if (_) {
        const { k1neg: P, k1: E, k2neg: T, k2: B } = k(A), { p: U, f: j } = z(E), { p: $, f: M } = z(B);
        O = j.add(M), S = H(_.beta, U, $, P, T);
      } else {
        const { p: P, f: E } = z(A);
        S = P, O = E;
      }
      return Dl(C, [S, O])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(A) {
      const { endo: _ } = t, S = this;
      if (!i.isValid(A))
        throw new Error("invalid scalar: out of range");
      if (A === xr || S.is0())
        return C.ZERO;
      if (A === Lo)
        return S;
      if (W.hasCache(this))
        return this.multiply(A);
      if (_) {
        const { k1neg: O, k1: z, k2neg: P, k2: E } = k(A), { p1: T, p2: B } = jS(C, S, z, E);
        return H(_.beta, T, B, O, P);
      } else
        return W.unsafe(S, A);
    }
    multiplyAndAddUnsafe(A, _, S) {
      const O = this.multiplyUnsafe(_).add(A.multiplyUnsafe(S));
      return O.is0() ? void 0 : O;
    }
    /**
     * Converts Projective point to affine (x, y) coordinates.
     * @param invertedZ Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
     */
    toAffine(A) {
      return R(this, A);
    }
    /**
     * Checks whether Point is free of torsion elements (is in prime subgroup).
     * Always torsion-free for cofactor=1 curves.
     */
    isTorsionFree() {
      const { isTorsionFree: A } = t;
      return a === Lo ? !0 : A ? A(C, this) : W.unsafe(this, s).is0();
    }
    clearCofactor() {
      const { clearCofactor: A } = t;
      return a === Lo ? this : A ? A(C, this) : this.multiplyUnsafe(a);
    }
    isSmallOrder() {
      return this.multiplyUnsafe(a).is0();
    }
    toBytes(A = !0) {
      return fd(A, "isCompressed"), this.assertValidity(), p(C, this, A);
    }
    toHex(A = !0) {
      return Wi(this.toBytes(A));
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
    toRawBytes(A = !0) {
      return this.toBytes(A);
    }
    _setWindowSize(A) {
      this.precompute(A);
    }
    static normalizeZ(A) {
      return Dl(C, A);
    }
    static msm(A, _) {
      return VS(C, i, A, _);
    }
    static fromPrivateKey(A) {
      return C.BASE.multiply(Oo(i, A));
    }
  }
  C.BASE = new C(o.Gx, o.Gy, r.ONE), C.ZERO = new C(r.ZERO, r.ONE, r.ZERO), C.Fp = r, C.Fn = i;
  const N = i.BITS, W = new FS(C, t.endo ? Math.ceil(N / 2) : N);
  return C.BASE.precompute(8), C;
}
function gb(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function mb(e, t) {
  return {
    secretKey: t.BYTES,
    publicKey: 1 + e.BYTES,
    publicKeyUncompressed: 1 + 2 * e.BYTES,
    publicKeyHasPrefix: !0,
    signature: 2 * t.BYTES
  };
}
function XS(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes || Ym, i = Object.assign(mb(e.Fp, n), { seed: ub(n.ORDER) });
  function o(p) {
    try {
      return !!Oo(n, p);
    } catch {
      return !1;
    }
  }
  function a(p, y) {
    const { publicKey: g, publicKeyUncompressed: w } = i;
    try {
      const m = p.length;
      return y === !0 && m !== g || y === !1 && m !== w ? !1 : !!e.fromBytes(p);
    } catch {
      return !1;
    }
  }
  function s(p = r(i.seed)) {
    return SS(zi(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, y = !0) {
    return e.BASE.multiply(Oo(n, p)).toBytes(y);
  }
  function d(p) {
    const y = s(p);
    return { secretKey: y, publicKey: c(y) };
  }
  function l(p) {
    if (typeof p == "bigint")
      return !1;
    if (p instanceof e)
      return !0;
    const { secretKey: y, publicKey: g, publicKeyUncompressed: w } = i;
    if (n.allowedLengths || y === g)
      return;
    const m = Ht("key", p).length;
    return m === g || m === w;
  }
  function u(p, y, g = !0) {
    if (l(p) === !0)
      throw new Error("first arg must be private key");
    if (l(y) === !1)
      throw new Error("second arg must be public key");
    const w = Oo(n, p);
    return e.fromHex(y).multiply(w).toBytes(g);
  }
  return Object.freeze({ getPublicKey: c, getSharedSecret: u, keygen: d, Point: e, utils: {
    isValidSecretKey: o,
    isValidPublicKey: a,
    randomSecretKey: s,
    // TODO: remove
    isValidPrivateKey: o,
    randomPrivateKey: s,
    normPrivateKeyToScalar: (p) => Oo(n, p),
    precompute(p = 8, y = e.BASE) {
      return y.precompute(p, !1);
    }
  }, lengths: i });
}
function JS(e, t, n = {}) {
  Wm(t), ep(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  });
  const r = n.randomBytes || Ym, i = n.hmac || ((_, ...S) => pd(t, _, tn(...S))), { Fp: o, Fn: a } = e, { ORDER: s, BITS: c } = a, { keygen: d, getPublicKey: l, getSharedSecret: u, utils: f, lengths: p } = XS(e, n), y = {
    prehash: !1,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !1,
    format: void 0,
    //'compact' as ECDSASigFormat,
    extraEntropy: !1
  }, g = "compact";
  function w(_) {
    const S = s >> Lo;
    return _ > S;
  }
  function m(_, S) {
    if (!a.isValidNot0(S))
      throw new Error(`invalid signature ${_}: out of range 1..Point.Fn.ORDER`);
    return S;
  }
  function v(_, S) {
    Lu(S);
    const O = p.signature, z = S === "compact" ? O : S === "recovered" ? O + 1 : void 0;
    return zi(_, z, `${S} signature`);
  }
  class x {
    constructor(S, O, z) {
      this.r = m("r", S), this.s = m("s", O), z != null && (this.recovery = z), Object.freeze(this);
    }
    static fromBytes(S, O = g) {
      v(S, O);
      let z;
      if (O === "der") {
        const { r: B, s: U } = mr.toSig(zi(S));
        return new x(B, U);
      }
      O === "recovered" && (z = S[0], O = "compact", S = S.subarray(1));
      const P = a.BYTES, E = S.subarray(0, P), T = S.subarray(P, P * 2);
      return new x(a.fromBytes(E), a.fromBytes(T), z);
    }
    static fromHex(S, O) {
      return this.fromBytes(as(S), O);
    }
    addRecoveryBit(S) {
      return new x(this.r, this.s, S);
    }
    recoverPublicKey(S) {
      const O = o.ORDER, { r: z, s: P, recovery: E } = this;
      if (E == null || ![0, 1, 2, 3].includes(E))
        throw new Error("recovery id invalid");
      if (s * wb < O && E > 1)
        throw new Error("recovery id is ambiguous for h>1 curve");
      const B = E === 2 || E === 3 ? z + s : z;
      if (!o.isValid(B))
        throw new Error("recovery id 2 or 3 invalid");
      const U = o.toBytes(B), j = e.fromBytes(tn(gb((E & 1) === 0), U)), $ = a.inv(B), M = k(Ht("msgHash", S)), D = a.create(-M * $), V = a.create(P * $), L = e.BASE.multiplyUnsafe(D).add(j.multiplyUnsafe(V));
      if (L.is0())
        throw new Error("point at infinify");
      return L.assertValidity(), L;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return w(this.s);
    }
    toBytes(S = g) {
      if (Lu(S), S === "der")
        return as(mr.hexFromSig(this));
      const O = a.toBytes(this.r), z = a.toBytes(this.s);
      if (S === "recovered") {
        if (this.recovery == null)
          throw new Error("recovery bit must be present");
        return tn(Uint8Array.of(this.recovery), O, z);
      }
      return tn(O, z);
    }
    toHex(S) {
      return Wi(this.toBytes(S));
    }
    // TODO: remove
    assertValidity() {
    }
    static fromCompact(S) {
      return x.fromBytes(Ht("sig", S), "compact");
    }
    static fromDER(S) {
      return x.fromBytes(Ht("sig", S), "der");
    }
    normalizeS() {
      return this.hasHighS() ? new x(this.r, a.neg(this.s), this.recovery) : this;
    }
    toDERRawBytes() {
      return this.toBytes("der");
    }
    toDERHex() {
      return Wi(this.toBytes("der"));
    }
    toCompactRawBytes() {
      return this.toBytes("compact");
    }
    toCompactHex() {
      return Wi(this.toBytes("compact"));
    }
  }
  const b = n.bits2int || function(S) {
    if (S.length > 8192)
      throw new Error("input is too large");
    const O = al(S), z = S.length * 8 - c;
    return z > 0 ? O >> BigInt(z) : O;
  }, k = n.bits2int_modN || function(S) {
    return a.create(b(S));
  }, R = $s(c);
  function K(_) {
    return hS("num < 2^" + c, _, xr, R), a.toBytes(_);
  }
  function H(_, S) {
    return zi(_, void 0, "message"), S ? zi(t(_), void 0, "prehashed message") : _;
  }
  function C(_, S, O) {
    if (["recovered", "canonical"].some((D) => D in O))
      throw new Error("sign() legacy options not supported");
    const { lowS: z, prehash: P, extraEntropy: E } = Wl(O, y);
    _ = H(_, P);
    const T = k(_), B = Oo(a, S), U = [K(B), K(T)];
    if (E != null && E !== !1) {
      const D = E === !0 ? r(p.secretKey) : E;
      U.push(Ht("extraEntropy", D));
    }
    const j = tn(...U), $ = T;
    function M(D) {
      const V = b(D);
      if (!a.isValidNot0(V))
        return;
      const L = a.inv(V), Z = e.BASE.multiply(V).toAffine(), G = a.create(Z.x);
      if (G === xr)
        return;
      const X = a.create(L * a.create($ + G * B));
      if (X === xr)
        return;
      let Y = (Z.x === G ? 0 : 2) | Number(Z.y & Lo), ie = X;
      return z && w(X) && (ie = a.neg(X), Y ^= 1), new x(G, ie, Y);
    }
    return { seed: j, k2sig: M };
  }
  function N(_, S, O = {}) {
    _ = Ht("message", _);
    const { seed: z, k2sig: P } = C(_, S, O);
    return yS(t.outputLen, a.BYTES, i)(z, P);
  }
  function W(_) {
    let S;
    const O = typeof _ == "string" || ol(_), z = !O && _ !== null && typeof _ == "object" && typeof _.r == "bigint" && typeof _.s == "bigint";
    if (!O && !z)
      throw new Error("invalid signature, expected Uint8Array, hex string or Signature instance");
    if (z)
      S = new x(_.r, _.s);
    else if (O) {
      try {
        S = x.fromBytes(Ht("sig", _), "der");
      } catch (P) {
        if (!(P instanceof mr.Err))
          throw P;
      }
      if (!S)
        try {
          S = x.fromBytes(Ht("sig", _), "compact");
        } catch {
          return !1;
        }
    }
    return S || !1;
  }
  function I(_, S, O, z = {}) {
    const { lowS: P, prehash: E, format: T } = Wl(z, y);
    if (O = Ht("publicKey", O), S = H(Ht("message", S), E), "strict" in z)
      throw new Error("options.strict was renamed to lowS");
    const B = T === void 0 ? W(_) : x.fromBytes(Ht("sig", _), T);
    if (B === !1)
      return !1;
    try {
      const U = e.fromBytes(O);
      if (P && B.hasHighS())
        return !1;
      const { r: j, s: $ } = B, M = k(S), D = a.inv($), V = a.create(M * D), L = a.create(j * D), Z = e.BASE.multiplyUnsafe(V).add(U.multiplyUnsafe(L));
      return Z.is0() ? !1 : a.create(Z.x) === j;
    } catch {
      return !1;
    }
  }
  function A(_, S, O = {}) {
    const { prehash: z } = Wl(O, y);
    return S = H(S, z), x.fromBytes(_, "recovered").recoverPublicKey(S).toBytes();
  }
  return Object.freeze({
    keygen: d,
    getPublicKey: l,
    getSharedSecret: u,
    utils: f,
    lengths: p,
    Point: e,
    sign: N,
    verify: I,
    recoverPublicKey: A,
    Signature: x,
    hash: t
  });
}
function QS(e) {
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
  const i = Us(t.n, {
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
function eA(e) {
  const { CURVE: t, curveOpts: n } = QS(e), r = {
    hmac: e.hmac,
    randomBytes: e.randomBytes,
    lowS: e.lowS,
    bits2int: e.bits2int,
    bits2int_modN: e.bits2int_modN
  };
  return { CURVE: t, curveOpts: n, hash: e.hash, ecdsaOpts: r };
}
function tA(e, t) {
  const n = t.Point;
  return Object.assign({}, t, {
    ProjectivePoint: n,
    CURVE: Object.assign({}, e, db(n.Fn.ORDER, n.Fn.BITS))
  });
}
function nA(e) {
  const { CURVE: t, curveOpts: n, hash: r, ecdsaOpts: i } = eA(e), o = YS(t, n), a = JS(o, r, i);
  return tA(e, a);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function rA(e, t) {
  const n = (r) => nA({ ...e, hash: r });
  return { ...n(t), create: n };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const ip = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, iA = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, Cy = /* @__PURE__ */ BigInt(2);
function oA(e) {
  const t = ip.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), a = BigInt(23), s = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = Xt(l, n, t) * l % t, f = Xt(u, n, t) * l % t, p = Xt(f, Cy, t) * d % t, y = Xt(p, i, t) * p % t, g = Xt(y, o, t) * y % t, w = Xt(g, s, t) * g % t, m = Xt(w, c, t) * w % t, v = Xt(m, s, t) * g % t, x = Xt(v, n, t) * l % t, b = Xt(x, a, t) * y % t, k = Xt(b, r, t) * d % t, R = Xt(k, Cy, t);
  if (!Nu.eql(Nu.sqr(R), e))
    throw new Error("Cannot find square root");
  return R;
}
const Nu = Us(ip.p, { sqrt: oA }), wr = rA({ ...ip, Fp: Nu, lowS: !0, endo: iA }, rp), aA = /* @__PURE__ */ Uint8Array.from([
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
]), bb = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), sA = bb.map((e) => (9 * e + 5) % 16), vb = /* @__PURE__ */ (() => {
  const n = [[bb], [sA]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => aA[o]));
  return n;
})(), kb = vb[0], xb = vb[1], _b = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), cA = /* @__PURE__ */ kb.map((e, t) => e.map((n) => _b[t][n])), dA = /* @__PURE__ */ xb.map((e, t) => e.map((n) => _b[t][n])), lA = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), uA = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function Ty(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const pc = /* @__PURE__ */ new Uint32Array(16);
class fA extends np {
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
      pc[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, a = o, s = this.h2 | 0, c = s, d = this.h3 | 0, l = d, u = this.h4 | 0, f = u;
    for (let p = 0; p < 5; p++) {
      const y = 4 - p, g = lA[p], w = uA[p], m = kb[p], v = xb[p], x = cA[p], b = dA[p];
      for (let k = 0; k < 16; k++) {
        const R = sc(r + Ty(p, o, s, d) + pc[m[k]] + g, x[k]) + u | 0;
        r = u, u = d, d = sc(s, 10) | 0, s = o, o = R;
      }
      for (let k = 0; k < 16; k++) {
        const R = sc(i + Ty(y, a, c, l) + pc[v[k]] + w, b[k]) + f | 0;
        i = f, f = l, l = sc(c, 10) | 0, c = a, a = R;
      }
    }
    this.set(this.h1 + s + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + a | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    gi(pc);
  }
  destroy() {
    this.destroyed = !0, gi(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const pA = /* @__PURE__ */ Xf(() => new fA());
/*! scure-base - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function ss(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Sb(e, t) {
  return Array.isArray(t) ? t.length === 0 ? !0 : e ? t.every((n) => typeof n == "string") : t.every((n) => Number.isSafeInteger(n)) : !1;
}
function Ab(e) {
  if (typeof e != "function")
    throw new Error("function expected");
  return !0;
}
function Xo(e, t) {
  if (typeof t != "string")
    throw new Error(`${e}: string expected`);
  return !0;
}
function ya(e) {
  if (!Number.isSafeInteger(e))
    throw new Error(`invalid integer: ${e}`);
}
function yd(e) {
  if (!Array.isArray(e))
    throw new Error("array expected");
}
function wd(e, t) {
  if (!Sb(!0, t))
    throw new Error(`${e}: array of strings expected`);
}
function op(e, t) {
  if (!Sb(!1, t))
    throw new Error(`${e}: array of numbers expected`);
}
// @__NO_SIDE_EFFECTS__
function sl(...e) {
  const t = (o) => o, n = (o, a) => (s) => o(a(s)), r = e.map((o) => o.encode).reduceRight(n, t), i = e.map((o) => o.decode).reduce(n, t);
  return { encode: r, decode: i };
}
// @__NO_SIDE_EFFECTS__
function ap(e) {
  const t = typeof e == "string" ? e.split("") : e, n = t.length;
  wd("alphabet", t);
  const r = new Map(t.map((i, o) => [i, o]));
  return {
    encode: (i) => (yd(i), i.map((o) => {
      if (!Number.isSafeInteger(o) || o < 0 || o >= n)
        throw new Error(`alphabet.encode: digit index outside alphabet "${o}". Allowed: ${e}`);
      return t[o];
    })),
    decode: (i) => (yd(i), i.map((o) => {
      Xo("alphabet.decode", o);
      const a = r.get(o);
      if (a === void 0)
        throw new Error(`Unknown letter: "${o}". Allowed: ${e}`);
      return a;
    }))
  };
}
// @__NO_SIDE_EFFECTS__
function sp(e = "") {
  return Xo("join", e), {
    encode: (t) => (wd("join.decode", t), t.join(e)),
    decode: (t) => (Xo("join.decode", t), t.split(e))
  };
}
// @__NO_SIDE_EFFECTS__
function hA(e, t = "=") {
  return ya(e), Xo("padding", t), {
    encode(n) {
      for (wd("padding.encode", n); n.length * e % 8; )
        n.push(t);
      return n;
    },
    decode(n) {
      wd("padding.decode", n);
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
function Mu(e, t, n) {
  if (t < 2)
    throw new Error(`convertRadix: invalid from=${t}, base cannot be less than 2`);
  if (n < 2)
    throw new Error(`convertRadix: invalid to=${n}, base cannot be less than 2`);
  if (yd(e), !e.length)
    return [];
  let r = 0;
  const i = [], o = Array.from(e, (s) => {
    if (ya(s), s < 0 || s >= t)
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
      const y = Math.floor(p);
      if (o[d] = y, !Number.isSafeInteger(y) || y * n + s !== f)
        throw new Error("convertRadix: carry overflow");
      if (c)
        y ? c = !1 : r = d;
      else continue;
    }
    if (i.push(s), c)
      break;
  }
  for (let s = 0; s < e.length - 1 && e[s] === 0; s++)
    i.push(0);
  return i.reverse();
}
const Eb = (e, t) => t === 0 ? e : Eb(t, e % t), gd = /* @__NO_SIDE_EFFECTS__ */ (e, t) => e + (t - Eb(e, t)), Dc = /* @__PURE__ */ (() => {
  let e = [];
  for (let t = 0; t < 40; t++)
    e.push(2 ** t);
  return e;
})();
function md(e, t, n, r) {
  if (yd(e), t <= 0 || t > 32)
    throw new Error(`convertRadix2: wrong from=${t}`);
  if (n <= 0 || n > 32)
    throw new Error(`convertRadix2: wrong to=${n}`);
  if (/* @__PURE__ */ gd(t, n) > 32)
    throw new Error(`convertRadix2: carry overflow from=${t} to=${n} carryBits=${/* @__PURE__ */ gd(t, n)}`);
  let i = 0, o = 0;
  const a = Dc[t], s = Dc[n] - 1, c = [];
  for (const d of e) {
    if (ya(d), d >= a)
      throw new Error(`convertRadix2: invalid data word=${d} from=${t}`);
    if (i = i << t | d, o + t > 32)
      throw new Error(`convertRadix2: carry overflow pos=${o} from=${t}`);
    for (o += t; o >= n; o -= n)
      c.push((i >> o - n & s) >>> 0);
    const l = Dc[o];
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
function Ib(e) {
  ya(e);
  const t = 2 ** 8;
  return {
    encode: (n) => {
      if (!ss(n))
        throw new Error("radix.encode input should be Uint8Array");
      return Mu(Array.from(n), t, e);
    },
    decode: (n) => (op("radix.decode", n), Uint8Array.from(Mu(n, e, t)))
  };
}
// @__NO_SIDE_EFFECTS__
function Pb(e, t = !1) {
  if (ya(e), e <= 0 || e > 32)
    throw new Error("radix2: bits should be in (0..32]");
  if (/* @__PURE__ */ gd(8, e) > 32 || /* @__PURE__ */ gd(e, 8) > 32)
    throw new Error("radix2: carry overflow");
  return {
    encode: (n) => {
      if (!ss(n))
        throw new Error("radix2.encode input should be Uint8Array");
      return md(Array.from(n), 8, e, !t);
    },
    decode: (n) => (op("radix2.decode", n), Uint8Array.from(md(n, e, 8, t)))
  };
}
function Oy(e) {
  return Ab(e), function(...t) {
    try {
      return e.apply(null, t);
    } catch {
    }
  };
}
function Cb(e, t) {
  return ya(e), Ab(t), {
    encode(n) {
      if (!ss(n))
        throw new Error("checksum.encode: input should be Uint8Array");
      const r = t(n).slice(0, e), i = new Uint8Array(n.length + e);
      return i.set(n), i.set(r, n.length), i;
    },
    decode(n) {
      if (!ss(n))
        throw new Error("checksum.decode: input should be Uint8Array");
      const r = n.slice(0, -e), i = n.slice(-e), o = t(r).slice(0, e);
      for (let a = 0; a < e; a++)
        if (o[a] !== i[a])
          throw new Error("Invalid checksum");
      return r;
    }
  };
}
const hc = {
  alphabet: ap,
  chain: sl,
  checksum: Cb,
  convertRadix: Mu,
  convertRadix2: md,
  radix: Ib,
  radix2: Pb,
  join: sp,
  padding: hA
}, yA = /* @__NO_SIDE_EFFECTS__ */ (e) => /* @__PURE__ */ sl(/* @__PURE__ */ Ib(58), /* @__PURE__ */ ap(e), /* @__PURE__ */ sp("")), Tb = /* @__PURE__ */ yA("123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"), Ob = (e) => /* @__PURE__ */ sl(Cb(4, (t) => e(e(t))), Tb), wA = Ob, Du = /* @__PURE__ */ sl(/* @__PURE__ */ ap("qpzry9x8gf2tvdw0s3jn54khce6mua7l"), /* @__PURE__ */ sp("")), Ry = [996825010, 642813549, 513874426, 1027748829, 705979059];
function Ia(e) {
  const t = e >> 25;
  let n = (e & 33554431) << 5;
  for (let r = 0; r < Ry.length; r++)
    (t >> r & 1) === 1 && (n ^= Ry[r]);
  return n;
}
function By(e, t, n = 1) {
  const r = e.length;
  let i = 1;
  for (let o = 0; o < r; o++) {
    const a = e.charCodeAt(o);
    if (a < 33 || a > 126)
      throw new Error(`Invalid prefix (${e})`);
    i = Ia(i) ^ a >> 5;
  }
  i = Ia(i);
  for (let o = 0; o < r; o++)
    i = Ia(i) ^ e.charCodeAt(o) & 31;
  for (let o of t)
    i = Ia(i) ^ o;
  for (let o = 0; o < 6; o++)
    i = Ia(i);
  return i ^= n, Du.encode(md([i % Dc[30]], 30, 5, !1));
}
// @__NO_SIDE_EFFECTS__
function Rb(e) {
  const t = e === "bech32" ? 1 : 734539939, n = /* @__PURE__ */ Pb(5), r = n.decode, i = n.encode, o = Oy(r);
  function a(u, f, p = 90) {
    Xo("bech32.encode prefix", u), ss(f) && (f = Array.from(f)), op("bech32.encode", f);
    const y = u.length;
    if (y === 0)
      throw new TypeError(`Invalid prefix length ${y}`);
    const g = y + 7 + f.length;
    if (p !== !1 && g > p)
      throw new TypeError(`Length ${g} exceeds limit ${p}`);
    const w = u.toLowerCase(), m = By(w, f, t);
    return `${w}1${Du.encode(f)}${m}`;
  }
  function s(u, f = 90) {
    Xo("bech32.decode input", u);
    const p = u.length;
    if (p < 8 || f !== !1 && p > f)
      throw new TypeError(`invalid string length: ${p} (${u}). Expected (8..${f})`);
    const y = u.toLowerCase();
    if (u !== y && u !== u.toUpperCase())
      throw new Error("String must be lowercase or uppercase");
    const g = y.lastIndexOf("1");
    if (g === 0 || g === -1)
      throw new Error('Letter "1" must be present between prefix and data only');
    const w = y.slice(0, g), m = y.slice(g + 1);
    if (m.length < 6)
      throw new Error("Data must be at least 6 characters long");
    const v = Du.decode(m).slice(0, -6), x = By(w, v, t);
    if (!m.endsWith(x))
      throw new Error(`Invalid checksum in ${u}: expected "${x}"`);
    return { prefix: w, words: v };
  }
  const c = Oy(s);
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
const Ky = /* @__PURE__ */ Rb("bech32"), $y = /* @__PURE__ */ Rb("bech32m");
/*! scure-bip32 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const yc = wr.ProjectivePoint, ql = Ob(rp);
function Uy(e) {
  qt(e);
  const t = e.length === 0 ? "0" : Wi(e);
  return BigInt("0x" + t);
}
function gA(e) {
  if (typeof e != "bigint")
    throw new Error("bigint expected");
  return as(e.toString(16).padStart(64, "0"));
}
const mA = Gm("Bitcoin seed"), Gl = { private: 76066276, public: 76067358 }, Zl = 2147483648, bA = (e) => pA(rp(e)), vA = (e) => Ho(e).getUint32(0, !1), wc = (e) => {
  if (!Number.isSafeInteger(e) || e < 0 || e > 2 ** 32 - 1)
    throw new Error("invalid number, should be from 0 to 2**32-1, got " + e);
  const t = new Uint8Array(4);
  return Ho(t).setUint32(0, e, !1), t;
};
class ni {
  get fingerprint() {
    if (!this.pubHash)
      throw new Error("No publicKey set!");
    return vA(this.pubHash);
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
    return ql.encode(this.serialize(this.versions.private, tn(new Uint8Array([0]), t)));
  }
  get publicExtendedKey() {
    if (!this.pubKey)
      throw new Error("No public key");
    return ql.encode(this.serialize(this.versions.public, this.pubKey));
  }
  static fromMasterSeed(t, n = Gl) {
    if (qt(t), 8 * t.length < 128 || 8 * t.length > 512)
      throw new Error("HDKey: seed length must be between 128 and 512 bits; 256 bits is advised, got " + t.length);
    const r = pd(Sy, mA, t);
    return new ni({
      versions: n,
      chainCode: r.slice(32),
      privateKey: r.slice(0, 32)
    });
  }
  static fromExtendedKey(t, n = Gl) {
    const r = ql.decode(t), i = Ho(r), o = i.getUint32(0, !1), a = {
      versions: n,
      depth: r[4],
      parentFingerprint: i.getUint32(5, !1),
      index: i.getUint32(9, !1),
      chainCode: r.slice(13, 45)
    }, s = r.slice(45), c = s[0] === 0;
    if (o !== n[c ? "private" : "public"])
      throw new Error("Version mismatch");
    return c ? new ni({ ...a, privateKey: s.slice(1) }) : new ni({ ...a, publicKey: s });
  }
  static fromJSON(t) {
    return ni.fromExtendedKey(t.xpriv);
  }
  constructor(t) {
    if (this.depth = 0, this.index = 0, this.chainCode = null, this.parentFingerprint = 0, !t || typeof t != "object")
      throw new Error("HDKey.constructor must not be called directly");
    if (this.versions = t.versions || Gl, this.depth = t.depth || 0, this.chainCode = t.chainCode || null, this.index = t.index || 0, this.parentFingerprint = t.parentFingerprint || 0, !this.depth && (this.parentFingerprint || this.index))
      throw new Error("HDKey: zero depth with non-zero index/parent fingerprint");
    if (t.publicKey && t.privateKey)
      throw new Error("HDKey: publicKey and privateKey at same time.");
    if (t.privateKey) {
      if (!wr.utils.isValidPrivateKey(t.privateKey))
        throw new Error("Invalid private key");
      this.privKey = typeof t.privateKey == "bigint" ? t.privateKey : Uy(t.privateKey), this.privKeyBytes = gA(this.privKey), this.pubKey = wr.getPublicKey(t.privateKey, !0);
    } else if (t.publicKey)
      this.pubKey = yc.fromHex(t.publicKey).toRawBytes(!0);
    else
      throw new Error("HDKey: no public or private key provided");
    this.pubHash = bA(this.pubKey);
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
      if (!Number.isSafeInteger(s) || s >= Zl)
        throw new Error("Invalid index");
      o[2] === "'" && (s += Zl), r = r.deriveChild(s);
    }
    return r;
  }
  deriveChild(t) {
    if (!this.pubKey || !this.chainCode)
      throw new Error("No publicKey or chainCode set");
    let n = wc(t);
    if (t >= Zl) {
      const s = this.privateKey;
      if (!s)
        throw new Error("Could not derive hardened child key");
      n = tn(new Uint8Array([0]), s, n);
    } else
      n = tn(this.pubKey, n);
    const r = pd(Sy, this.chainCode, n), i = Uy(r.slice(0, 32)), o = r.slice(32);
    if (!wr.utils.isValidPrivateKey(i))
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
        const s = en(this.privKey + i, wr.CURVE.n);
        if (!wr.utils.isValidPrivateKey(s))
          throw new Error("The tweak was out of range or the resulted private key is invalid");
        a.privateKey = s;
      } else {
        const s = yc.fromHex(this.pubKey).add(yc.fromPrivateKey(i));
        if (s.equals(yc.ZERO))
          throw new Error("The tweak was equal to negative P, which made the result key invalid");
        a.publicKey = s.toRawBytes(!0);
      }
      return new ni(a);
    } catch {
      return this.deriveChild(t + 1);
    }
  }
  sign(t) {
    if (!this.privateKey)
      throw new Error("No privateKey set!");
    return qt(t, 32), wr.sign(t, this.privKey).toCompactRawBytes();
  }
  verify(t, n) {
    if (qt(t, 32), qt(n, 64), !this.publicKey)
      throw new Error("No publicKey set!");
    let r;
    try {
      r = wr.Signature.fromCompact(n);
    } catch {
      return !1;
    }
    return wr.verify(r, t, this.publicKey);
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
    return qt(n, 33), tn(wc(t), new Uint8Array([this.depth]), wc(this.parentFingerprint), wc(this.index), this.chainCode, n);
  }
}
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function kA(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Va(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function wa(e, ...t) {
  if (!kA(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Bb(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  Va(e.outputLen), Va(e.blockLen);
}
function bd(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function xA(e, t) {
  wa(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function no(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Fc(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function zn(e, t) {
  return e << 32 - t | e >>> t;
}
function Kb(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function cp(e) {
  return typeof e == "string" && (e = Kb(e)), wa(e), e;
}
function zy(e) {
  return typeof e == "string" && (e = Kb(e)), wa(e), e;
}
function _A(e, t) {
  if (t !== void 0 && {}.toString.call(t) !== "[object Object]")
    throw new Error("options should be object or undefined");
  return Object.assign(e, t);
}
let $b = class {
};
function Ub(e) {
  const t = (r) => e().update(cp(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
class zb extends $b {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, Bb(t);
    const r = cp(n);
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
    this.oHash.update(o), no(o);
  }
  update(t) {
    return bd(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    bd(this), wa(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const Hb = (e, t, n) => new zb(e, t).update(n).digest();
Hb.create = (e, t) => new zb(e, t);
function SA(e, t, n, r) {
  Bb(e);
  const i = _A({ dkLen: 32, asyncTick: 10 }, r), { c: o, dkLen: a, asyncTick: s } = i;
  if (Va(o), Va(a), Va(s), o < 1)
    throw new Error("iterations (c) should be >= 1");
  const c = zy(t), d = zy(n), l = new Uint8Array(a), u = Hb.create(e, c), f = u._cloneInto().update(d);
  return { c: o, dkLen: a, asyncTick: s, DK: l, PRF: u, PRFSalt: f };
}
function AA(e, t, n, r, i) {
  return e.destroy(), t.destroy(), r && r.destroy(), no(i), n;
}
function EA(e, t, n, r) {
  const { c: i, dkLen: o, DK: a, PRF: s, PRFSalt: c } = SA(e, t, n, r);
  let d;
  const l = new Uint8Array(4), u = Fc(l), f = new Uint8Array(s.outputLen);
  for (let p = 1, y = 0; y < o; p++, y += s.outputLen) {
    const g = a.subarray(y, y + s.outputLen);
    u.setInt32(0, p, !1), (d = c._cloneInto(d)).update(l).digestInto(f), g.set(f.subarray(0, g.length));
    for (let w = 1; w < i; w++) {
      s._cloneInto(d).update(f).digestInto(f);
      for (let m = 0; m < g.length; m++)
        g[m] ^= f[m];
    }
  }
  return AA(s, c, a, d, f);
}
function IA(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), a = Number(n >> i & o), s = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, a, r), e.setUint32(t + d, s, r);
}
function PA(e, t, n) {
  return e & t ^ ~e & n;
}
function CA(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Lb = class extends $b {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Fc(this.buffer);
  }
  update(t) {
    bd(this), t = cp(t), wa(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = Fc(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    bd(this), xA(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, no(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    IA(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const s = Fc(t), c = this.outputLen;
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
const Wr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), At = /* @__PURE__ */ Uint32Array.from([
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
]), gc = /* @__PURE__ */ BigInt(2 ** 32 - 1), Hy = /* @__PURE__ */ BigInt(32);
function TA(e, t = !1) {
  return t ? { h: Number(e & gc), l: Number(e >> Hy & gc) } : { h: Number(e >> Hy & gc) | 0, l: Number(e & gc) | 0 };
}
function OA(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: a, l: s } = TA(e[o], t);
    [r[o], i[o]] = [a, s];
  }
  return [r, i];
}
const Ly = (e, t, n) => e >>> n, Ny = (e, t, n) => e << 32 - n | t >>> n, _o = (e, t, n) => e >>> n | t << 32 - n, So = (e, t, n) => e << 32 - n | t >>> n, mc = (e, t, n) => e << 64 - n | t >>> n - 32, bc = (e, t, n) => e >>> n - 32 | t << 64 - n;
function hr(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const RA = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), BA = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, KA = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), $A = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, UA = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), zA = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, HA = /* @__PURE__ */ Uint32Array.from([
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
]), qr = /* @__PURE__ */ new Uint32Array(64);
let LA = class extends Lb {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = Wr[0] | 0, this.B = Wr[1] | 0, this.C = Wr[2] | 0, this.D = Wr[3] | 0, this.E = Wr[4] | 0, this.F = Wr[5] | 0, this.G = Wr[6] | 0, this.H = Wr[7] | 0;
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
      qr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = qr[u - 15], p = qr[u - 2], y = zn(f, 7) ^ zn(f, 18) ^ f >>> 3, g = zn(p, 17) ^ zn(p, 19) ^ p >>> 10;
      qr[u] = g + qr[u - 7] + y + qr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = zn(s, 6) ^ zn(s, 11) ^ zn(s, 25), p = l + f + PA(s, c, d) + HA[u] + qr[u] | 0, g = (zn(r, 2) ^ zn(r, 13) ^ zn(r, 22)) + CA(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    no(qr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), no(this.buffer);
  }
};
const Nb = OA([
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
].map((e) => BigInt(e))), NA = Nb[0], MA = Nb[1], Gr = /* @__PURE__ */ new Uint32Array(80), Zr = /* @__PURE__ */ new Uint32Array(80);
class DA extends Lb {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = At[0] | 0, this.Al = At[1] | 0, this.Bh = At[2] | 0, this.Bl = At[3] | 0, this.Ch = At[4] | 0, this.Cl = At[5] | 0, this.Dh = At[6] | 0, this.Dl = At[7] | 0, this.Eh = At[8] | 0, this.El = At[9] | 0, this.Fh = At[10] | 0, this.Fl = At[11] | 0, this.Gh = At[12] | 0, this.Gl = At[13] | 0, this.Hh = At[14] | 0, this.Hl = At[15] | 0;
  }
  // prettier-ignore
  get() {
    const { Ah: t, Al: n, Bh: r, Bl: i, Ch: o, Cl: a, Dh: s, Dl: c, Eh: d, El: l, Fh: u, Fl: f, Gh: p, Gl: y, Hh: g, Hl: w } = this;
    return [t, n, r, i, o, a, s, c, d, l, u, f, p, y, g, w];
  }
  // prettier-ignore
  set(t, n, r, i, o, a, s, c, d, l, u, f, p, y, g, w) {
    this.Ah = t | 0, this.Al = n | 0, this.Bh = r | 0, this.Bl = i | 0, this.Ch = o | 0, this.Cl = a | 0, this.Dh = s | 0, this.Dl = c | 0, this.Eh = d | 0, this.El = l | 0, this.Fh = u | 0, this.Fl = f | 0, this.Gh = p | 0, this.Gl = y | 0, this.Hh = g | 0, this.Hl = w | 0;
  }
  process(t, n) {
    for (let x = 0; x < 16; x++, n += 4)
      Gr[x] = t.getUint32(n), Zr[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const b = Gr[x - 15] | 0, k = Zr[x - 15] | 0, R = _o(b, k, 1) ^ _o(b, k, 8) ^ Ly(b, k, 7), K = So(b, k, 1) ^ So(b, k, 8) ^ Ny(b, k, 7), H = Gr[x - 2] | 0, C = Zr[x - 2] | 0, N = _o(H, C, 19) ^ mc(H, C, 61) ^ Ly(H, C, 6), W = So(H, C, 19) ^ bc(H, C, 61) ^ Ny(H, C, 6), I = KA(K, W, Zr[x - 7], Zr[x - 16]), A = $A(I, R, N, Gr[x - 7], Gr[x - 16]);
      Gr[x] = A | 0, Zr[x] = I | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: a, Ch: s, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: y, Gh: g, Gl: w, Hh: m, Hl: v } = this;
    for (let x = 0; x < 80; x++) {
      const b = _o(u, f, 14) ^ _o(u, f, 18) ^ mc(u, f, 41), k = So(u, f, 14) ^ So(u, f, 18) ^ bc(u, f, 41), R = u & p ^ ~u & g, K = f & y ^ ~f & w, H = UA(v, k, K, MA[x], Zr[x]), C = zA(H, m, b, R, NA[x], Gr[x]), N = H | 0, W = _o(r, i, 28) ^ mc(r, i, 34) ^ mc(r, i, 39), I = So(r, i, 28) ^ bc(r, i, 34) ^ bc(r, i, 39), A = r & o ^ r & s ^ o & s, _ = i & a ^ i & c ^ a & c;
      m = g | 0, v = w | 0, g = p | 0, w = y | 0, p = u | 0, y = f | 0, { h: u, l: f } = hr(d | 0, l | 0, C | 0, N | 0), d = s | 0, l = c | 0, s = o | 0, c = a | 0, o = r | 0, a = i | 0;
      const S = RA(N, I, _);
      r = BA(S, C, W, A), i = S | 0;
    }
    ({ h: r, l: i } = hr(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: a } = hr(this.Bh | 0, this.Bl | 0, o | 0, a | 0), { h: s, l: c } = hr(this.Ch | 0, this.Cl | 0, s | 0, c | 0), { h: d, l } = hr(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = hr(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: y } = hr(this.Fh | 0, this.Fl | 0, p | 0, y | 0), { h: g, l: w } = hr(this.Gh | 0, this.Gl | 0, g | 0, w | 0), { h: m, l: v } = hr(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, a, s, c, d, l, u, f, p, y, g, w, m, v);
  }
  roundClean() {
    no(Gr, Zr);
  }
  destroy() {
    no(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
const FA = /* @__PURE__ */ Ub(() => new LA()), jA = /* @__PURE__ */ Ub(() => new DA());
/*! scure-bip39 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const VA = (e) => e[0] === "あいこくしん";
function Mb(e) {
  if (typeof e != "string")
    throw new TypeError("invalid mnemonic type: " + typeof e);
  return e.normalize("NFKD");
}
function Db(e) {
  const t = Mb(e), n = t.split(" ");
  if (![12, 15, 18, 21, 24].includes(n.length))
    throw new Error("Invalid mnemonic");
  return { nfkd: t, words: n };
}
function Fb(e) {
  wa(e, 16, 20, 24, 28, 32);
}
const WA = (e) => {
  const t = 8 - e.length / 4;
  return new Uint8Array([FA(e)[0] >> t << t]);
};
function jb(e) {
  if (!Array.isArray(e) || e.length !== 2048 || typeof e[0] != "string")
    throw new Error("Wordlist: expected array of 2048 strings");
  return e.forEach((t) => {
    if (typeof t != "string")
      throw new Error("wordlist: non-string element: " + t);
  }), hc.chain(hc.checksum(1, WA), hc.radix2(11, !0), hc.alphabet(e));
}
function Vb(e, t) {
  const { words: n } = Db(e), r = jb(t).decode(n);
  return Fb(r), r;
}
function qA(e, t) {
  return Fb(e), jb(t).encode(e).join(VA(t) ? "　" : " ");
}
function GA(e, t) {
  try {
    Vb(e, t);
  } catch {
    return !1;
  }
  return !0;
}
const ZA = (e) => Mb("mnemonic" + e);
function YA(e, t = "") {
  return EA(jA, Db(e).nfkd, ZA(t), { c: 2048, dkLen: 64 });
}
const ga = `abandon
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
`), Jo = "bitcoin-address-types-v1", Tr = 20, Wb = new TextEncoder().encode(`avibe:protected-hd-wallet:v1
`), Ni = new TextEncoder().encode(`avibe:protected-hd-seed-only:v1
`), qb = [16, 20, 24, 28, 32], XA = ["account", "evm", "bitcoin", "bitcoin_p2pkh", "bitcoin_p2wpkh", "solana"];
function En(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new Error("invalid protected HD object");
  return e;
}
function Gn(e, t) {
  if (Object.keys(e).length !== t.length || t.some((n) => !Object.hasOwn(e, n))) throw new Error("invalid protected HD fields");
}
function dp(e) {
  if (typeof e != "number" || !Number.isInteger(e) || e < 0 || e >= Tr) throw new Error("invalid protected HD account");
  return e;
}
function Gb(e) {
  const t = En(e), n = dp(t.account);
  if (t.chain === "bitcoin") {
    if (Gn(t, ["chain", "account", "address_type"]), t.address_type !== "p2pkh" && t.address_type !== "p2wpkh" && t.address_type !== "p2tr") throw new Error("invalid protected HD Bitcoin address type");
    return { chain: "bitcoin", account: n, address_type: t.address_type };
  }
  if (Gn(t, ["chain", "account"]), t.chain !== "evm" && t.chain !== "solana") throw new Error("invalid protected HD chain");
  return { chain: t.chain, account: n };
}
function cs(e, t, n = "p2tr") {
  if (dp(t), e === "evm") return `m/44'/60'/0'/0/${t}`;
  if (e === "bitcoin") {
    const r = n === "p2pkh" ? 44 : n === "p2wpkh" ? 84 : n === "p2tr" ? 86 : void 0;
    if (r === void 0) throw new Error("invalid protected HD Bitcoin address type");
    return `m/${r}'/0'/0'/0/${t}`;
  }
  if (e === "solana") return `m/44'/501'/${t}'/0'`;
  throw new Error("invalid protected HD chain");
}
function vr(e, t = !1) {
  if (typeof e != "string" || !(t ? /^[0-9a-f]{64}$/ : /^(02|03)[0-9a-f]{64}$/).test(e)) throw new Error("invalid protected HD public key");
  const n = Qe(e);
  if (t ? !Kt.utils.isValidPublicKey(n, !1) : !Ie.utils.isValidPublicKey(n)) throw new Error("invalid protected HD public key");
  return e;
}
function lo(e) {
  const t = En(e);
  if (Gn(t, ["kind", "profile", "accounts"]), t.kind !== "hd-seed" || t.profile !== Jo || !Array.isArray(t.accounts) || t.accounts.length !== Tr) throw new Error("invalid protected HD profile/table");
  return { kind: "hd-seed", profile: Jo, accounts: t.accounts.map((n, r) => {
    const i = En(n);
    if (Gn(i, XA), dp(i.account) !== r) throw new Error("protected HD accounts must be ordered 0..19");
    return { account: r, evm: vr(i.evm), bitcoin: vr(i.bitcoin), solana: vr(i.solana, !0), bitcoin_p2pkh: vr(i.bitcoin_p2pkh), bitcoin_p2wpkh: vr(i.bitcoin_p2wpkh) };
  }) };
}
function JA(e) {
  if (!qb.includes(e.entropy.length) || e.seed.length !== 64 || typeof e.passphraseRequired != "boolean") throw new Error("invalid protected HD payload");
  const t = new Uint8Array(95 + e.entropy.length);
  return t.set(Wb), t[29] = e.entropy.length, t.set(e.entropy, 30), t.set(e.seed, 30 + e.entropy.length), t[t.length - 1] = Number(e.passphraseRequired), t;
}
function Zb(e) {
  const t = e[29];
  if (!qb.includes(t) || e.length !== 95 + t || Wb.some((n, r) => n !== e[r]) || ![0, 1].includes(e[e.length - 1])) throw new Error("invalid protected HD payload");
  return { entropy: e.slice(30, 30 + t), seed: e.slice(30 + t, 94 + t), passphraseRequired: e[e.length - 1] === 1 };
}
function QA(e) {
  if (e.length !== 64) throw new Error("invalid protected HD seed-only payload");
  const t = new Uint8Array(Ni.length + 64);
  return t.set(Ni), t.set(e, Ni.length), t;
}
function Yb(e) {
  if (e.length === Ni.length + 64 && Ni.every((n, r) => n === e[r]))
    return e.slice(Ni.length, Ni.length + 64);
  const t = Zb(e);
  return t.entropy.fill(0), t.seed;
}
function Fu(e) {
  e?.entropy.fill(0), e?.seed.fill(0);
}
function Xb(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean).join(" ");
}
function eE(e) {
  return qA(e, ga);
}
function Jb(e, t) {
  const n = Xb(e), r = Vb(n, ga);
  try {
    return { entropy: r, seed: YA(n, t), passphraseRequired: t.normalize("NFKD").length > 0 };
  } catch (i) {
    throw r.fill(0), i;
  }
}
function Qb(e, t) {
  let n = Ku(Ru, new TextEncoder().encode("ed25519 seed"), e);
  try {
    for (const r of [44, 501, t, 0]) {
      const i = new Uint8Array(37);
      i.set(n.subarray(0, 32), 1), new DataView(i.buffer).setUint32(33, 2147483648 + r, !1);
      let o;
      try {
        o = Ku(Ru, n.subarray(32), i);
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
function tE(e, t, n) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const r = ni.fromMasterSeed(e);
  let i, o;
  try {
    if (i = r.derive(t), !i.privateKey) throw new Error("protected HD derivation failed");
    return o = new Uint8Array(i.privateKey), n(o);
  } finally {
    o?.fill(0), i?.wipePrivateData(), r.wipePrivateData();
  }
}
function My(e, t, n) {
  const r = Gb(t);
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  if (r.chain !== "solana") return tE(e, cs(r.chain, r.account, r.chain === "bitcoin" ? r.address_type : void 0), n);
  const i = Qb(e, r.account);
  try {
    return n(i);
  } finally {
    i.fill(0);
  }
}
function ds(e) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const t = ni.fromMasterSeed(e);
  try {
    return Array.from({ length: Tr }, (n, r) => {
      const i = (a) => {
        const s = t.derive(a);
        try {
          if (!s.publicKey) throw new Error("protected HD derivation failed");
          return J(s.publicKey);
        } finally {
          s.wipePrivateData();
        }
      }, o = Qb(e, r);
      try {
        return { account: r, evm: i(cs("evm", r)), bitcoin: i(cs("bitcoin", r)), solana: J(Kt.getPublicKey(o)), bitcoin_p2pkh: i(`m/44'/0'/0'/0/${r}`), bitcoin_p2wpkh: i(`m/84'/0'/0'/0/${r}`) };
      } finally {
        o.fill(0);
      }
    });
  } finally {
    t.wipePrivateData();
  }
}
function cl(e) {
  const t = Qe(vr(e.evm)), n = J(ld(Ie.Point.fromBytes(t).toBytes(!1).slice(1)).slice(-20)), r = J(ld(new TextEncoder().encode(n))), i = (d) => Gf(le(Qe(vr(d)))), o = Qe(vr(e.bitcoin)).slice(1), a = BigInt(`0x${J(Jr.utils.taggedHash("TapTweak", o))}`);
  if (a >= Ie.Point.Fn.ORDER) throw new Error("invalid protected HD Taproot tweak");
  const s = Ie.Point.fromBytes(new Uint8Array([2, ...o])), c = a === 0n ? s : s.add(Ie.Point.BASE.multiply(a));
  if (c.equals(Ie.Point.ZERO)) throw new Error("invalid protected HD Taproot output");
  return {
    eth: "0x" + [...n].map((d, l) => parseInt(r[l], 16) >= 8 ? d.toUpperCase() : d).join(""),
    btc_legacy: wA(le).encode(new Uint8Array([0, ...i(e.bitcoin_p2pkh)])),
    btc_segwit: Ky.encode("bc", [0, ...Ky.toWords(i(e.bitcoin_p2wpkh))]),
    btc_taproot: $y.encode("bc", [1, ...$y.toWords(c.toBytes(!0).slice(1))]),
    solana: Tb.encode(Qe(vr(e.solana, !0)))
  };
}
function lp(e) {
  const t = JSON.stringify([e.ciphertext, e.nonce, e.wrap_meta]).replace(/[\u007f-\uffff]/g, (n) => "\\u" + n.charCodeAt(0).toString(16).padStart(4, "0"));
  return J(le(new TextEncoder().encode(t)));
}
function vd(e) {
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
  return r(t, 1), En(t);
}
function Mi(e, t) {
  if (typeof e != "string" || e.length > Math.ceil(Math.max(...t) / 3) * 4 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) throw new Error("invalid protected HD base64");
  const n = Uint8Array.from(atob(e), (r) => r.charCodeAt(0));
  if (!t.includes(n.length) || btoa(String.fromCharCode(...n)) !== e) throw new Error("invalid protected HD field length/encoding");
  return n;
}
function nE(e, t) {
  if (t.v !== 1 || t.scheme !== "machine-aesgcm-v1") throw new Error("invalid protected HD envelope version/scheme");
  Mi(e.nonce, [12]), Mi(e.ciphertext, [112, 127, 131, 135, 139, 143]), Mi(t.dek_nonce, [12]), Mi(t.wrapped_dek, [48]);
}
const Dy = { '"': 34, "\\": 92, "/": 47, b: 8, f: 12, n: 10, r: 13, t: 9 };
function rE(e) {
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
          if (!Object.hasOwn(Dy, u)) return !1;
          l = Dy[u];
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
const Qo = "hpke-x25519-hkdfsha256-aes256gcm-v1", ev = "avault:blind-box:v1", iE = "avault:blind-box:aad:v1", ls = "machine-aesgcm-v1", dl = 1, oE = 2, aE = "avault:passkey-probe-salt:v1\0", sE = "avault:passkey-probe-fp:v1\0", ll = "ecdsa-secp256k1-recoverable", us = "ed25519", kd = "ecdsa-secp256k1-der", up = "schnorr-secp256k1-bip340", fs = "schnorr-secp256k1-bip341-keypath", Pe = 32, Zn = 12, rr = 32, cE = "avault:protected-vmk:kek-passkey:v1", dE = "avibe:vault:root-unlock-proof-key:v1", lE = `avibe:vault:root-unlock-proof:v1
`, uE = /^[A-Za-z_][A-Za-z0-9_]*$/, fE = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/, pE = "avault:protected-root-meta:v1", hE = new TextEncoder(), yE = new TextDecoder();
function fp(e) {
  switch (e) {
    case us:
    case ll:
    case kd:
    case up:
    case fs:
      return e;
    default:
      throw new Error("unsupported signing scheme");
  }
}
function Or(e) {
  if (e === void 0 || e === "secp256k1") return "secp256k1";
  if (e === "ed25519") return e;
  throw new Error("unsupported signing curve");
}
function pp(e) {
  if (fp(e), e === us) throw new Error("Ed25519 requires exact-message signing, not a digest");
}
function ve(e, t = "bytes") {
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
function pt(e) {
  const t = ve(e), n = new ArrayBuffer(t.byteLength);
  return new Uint8Array(n).set(t), t.fill(0), n;
}
function We(e) {
  return hE.encode(e);
}
function ps(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(ps).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${ps(t[n])}`).join(",")}}`;
}
function In(e) {
  const t = new Uint8Array(e);
  return crypto.getRandomValues(t), t;
}
function Q(e) {
  const t = ve(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return t.fill(0), btoa(n);
}
function q(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = t.padEnd(Math.ceil(t.length / 4) * 4, "=");
  return Uint8Array.from(atob(n), (r) => r.charCodeAt(0));
}
function rn(e) {
  return Qe(e.startsWith("0x") ? e.slice(2) : e);
}
function Fy(e) {
  return /^(0x)?[0-9a-fA-F]+$/.test(e) && (e.startsWith("0x"), e.length % 2 === 0) ? rn(e) : q(e);
}
function wE(e) {
  return J(ve(e));
}
function ma(e, t = "bytes") {
  return ve(e, t);
}
function be(e, t, n) {
  if (e.length !== t)
    throw new Error(`${n} must be ${t} bytes`);
}
function on(e) {
  e && new Uint8Array(e).fill(0);
}
async function hs(e, t, n, r) {
  let i, o, a, s;
  try {
    i = pt(e), o = pt(t), a = pt(n), s = r ? pt(r) : void 0;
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
    on(i), on(o), on(a), on(s);
  }
}
async function zs(e, t, n, r) {
  let i, o, a, s;
  try {
    i = pt(e), o = pt(t), a = pt(n), s = r ? pt(r) : void 0;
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
    on(i), on(o), on(a), on(s);
  }
}
async function gE(e, t, n, r) {
  let i, o, a;
  try {
    i = pt(e), o = pt(t), a = pt(n);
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
    on(i), on(o), on(a);
  }
}
async function tv(e, t) {
  const n = ve(e, "passkey PRF output");
  try {
    const r = ve(t, "passkey PRF salt");
    try {
      if (n.length === 0)
        throw new Error("passkey PRF output is empty");
      return be(r, rr, "passkey PRF salt"), await gE(n, r, We(cE), Pe);
    } finally {
      r.fill(0);
    }
  } finally {
    n.fill(0);
  }
}
function ys() {
  return In(Pe);
}
function ju() {
  return In(rr);
}
function ul(e) {
  const t = ve(e, "passkey PRF salt");
  try {
    return be(t, rr, "passkey PRF salt"), { prf: { eval: { first: pt(t) } } };
  } finally {
    t.fill(0);
  }
}
function Me(e) {
  const t = typeof e == "string" ? JSON.parse(e) : e;
  if (t?.v !== dl || !Array.isArray(t.copies))
    throw new Error("invalid protected wrap_meta");
  return t;
}
async function Wa(e, t, n) {
  let r, i, o;
  try {
    r = ve(e, "VMK"), be(r, Pe, "VMK");
    const a = (n?.forbiddenNonces ?? []).map((d) => ve(d, "forbidden nonce"));
    let s = In(Zn);
    if (a.some((d) => oe(d, s)) && (s = In(Zn)), a.some((d) => oe(d, s)))
      throw new Error("fresh passkey copy nonce collided with forbidden nonce");
    o = ve(t.prfSalt, "passkey PRF salt"), be(o, rr, "passkey PRF salt"), i = await tv(t.prfOutput, o);
    const c = await hs(i, s, r);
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
async function hp(e, t) {
  const n = ve(e, "VMK");
  try {
    if (be(n, Pe, "VMK"), t.length === 0)
      throw new Error("at least one protected unlock factor is required");
    if (t.length > oE)
      throw new Error("too many protected unlock factors");
    if (t.length > 1) {
      const o = ve(t[0].prfSalt, "passkey PRF salt");
      be(o, rr, "passkey PRF salt");
      const a = [];
      for (const s of t) {
        const c = ve(s.prfSalt, "passkey PRF salt");
        if (be(c, rr, "passkey PRF salt"), !oe(c, o))
          throw new Error("mismatched passkey PRF salt across copies");
        if (s.credentialId !== void 0) {
          const d = q(s.credentialId);
          if (d.length === 0) throw new Error("invalid passkey credential_id");
          if (a.some((l) => oe(l, d)))
            throw new Error("duplicate passkey credential_id across copies");
          a.push(d);
        }
      }
    }
    const r = [], i = [];
    for (const o of t) {
      const a = await Wa(n, o, { forbiddenNonces: i });
      i.push(q(a.nonce)), r.push(a);
    }
    return JSON.stringify({ v: dl, copies: r });
  } finally {
    n.fill(0);
  }
}
class nv extends Error {
  constructor() {
    super("passkey copy authentication failed"), this.name = "CopyDecryptAuthError";
  }
}
async function mE(e, t) {
  const n = q(e.prf_salt);
  if (t.prfSalt && Q(t.prfSalt) !== e.prf_salt)
    throw n.fill(0), new Error("passkey PRF salt does not match copy");
  const r = q(e.nonce), i = q(e.wrapped), o = await tv(t.prfOutput, n);
  try {
    return await zs(o, r, i);
  } catch (a) {
    throw typeof a == "object" && a !== null && a.name === "OperationError" ? new nv() : a;
  } finally {
    o.fill(0), n.fill(0);
  }
}
function fl(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  if (t.kind !== "passkey" || typeof t.prf_salt != "string" || typeof t.nonce != "string" || typeof t.wrapped != "string")
    return !1;
  try {
    return !(q(t.prf_salt).length !== rr || q(t.nonce).length !== Zn || q(t.wrapped).length !== Pe + 16 || t.credential_id !== void 0 && t.credential_id !== null && t.credential_id !== "" && (typeof t.credential_id != "string" || q(t.credential_id).length === 0));
  } catch {
    return !1;
  }
}
function bE(e) {
  if (!fl(e)) return !1;
  const t = e;
  return !(t.credential_id !== void 0 && (typeof t.credential_id != "string" || t.credential_id.length === 0));
}
function vE(e, t) {
  if (e.length <= 1) return !1;
  const n = e[t];
  if (!fl(n)) return !0;
  const r = q(n.prf_salt), i = [q(n.nonce)], o = typeof n.credential_id == "string" && n.credential_id.length > 0, a = o ? [q(n.credential_id)] : [];
  for (let s = 0; s < e.length; s++) {
    if (s === t) continue;
    const c = e[s];
    if (!bE(c)) return !0;
    const d = q(c.prf_salt);
    if (!oe(d, r)) return !0;
    const l = q(c.nonce);
    if (i.some((u) => oe(u, l))) return !0;
    if (i.push(l), c.credential_id !== void 0) {
      const u = q(c.credential_id);
      if (a.some((f) => oe(f, u))) return !0;
      a.push(u);
    } else
      return !0;
  }
  return !o;
}
function jy(e, t) {
  if (!(typeof e.credential_id != "string" || e.credential_id.length === 0 || !t.credentialId && t.credentialIdBytes === void 0))
    try {
      const n = q(e.credential_id), r = t.credentialIdBytes !== void 0 ? ve(t.credentialIdBytes, "credentialId") : q(t.credentialId);
      return n.length === 0 || r.length === 0 ? void 0 : oe(r, n);
    } catch {
      return;
    }
}
async function ws(e, t) {
  const n = Me(e), r = [], i = [], o = [];
  for (const [d, l] of n.copies.entries())
    typeof l != "object" || l === null || l.kind !== "passkey" || (jy(l, t) === !0 ? r.push(d) : l.credential_id ? o.push(d) : i.push(d));
  let a = !1, s = null, c = !1;
  for (const d of [...r, ...i, ...o]) {
    const l = n.copies[d];
    try {
      const u = await mE(l, t);
      try {
        return be(u, Pe, "VMK"), {
          vmk: u,
          copyIndex: d,
          ...typeof l.credential_id == "string" && l.credential_id.length > 0 ? { credentialId: l.credential_id } : {},
          otherCopyCorrupt: vE(n.copies, d)
        };
      } catch (f) {
        throw u.fill(0), f;
      }
    } catch (u) {
      if (u instanceof nv && fl(l)) {
        a = !0;
        const f = jy(l, t);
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
    throw new h(l, void 0, !1, d);
  }
  throw new Error("no protected VMK copy could be unwrapped");
}
async function Vn(e, t) {
  return (await ws(e, t)).vmk;
}
function rv(e, t) {
  const n = ve(e, "passkey probe salt");
  let r;
  try {
    be(n, rr, "passkey probe salt");
    const i = We(aE), o = new Uint8Array(i.length + n.length);
    let a;
    try {
      o.set(i, 0), o.set(n, i.length), a = le(o);
    } finally {
      o.fill(0);
    }
    if (t !== void 0 && (r = ve(t, "VMK PRF salt"), be(r, rr, "VMK PRF salt"), oe(n, r) || oe(a, r)))
      throw a.fill(0), new Error("passkey probe salt collides with VMK PRF salt");
    return a;
  } finally {
    n.fill(0), r?.fill(0);
  }
}
function kE(e, t, n) {
  const r = typeof e == "string" ? q(e) : ve(e, "credentialId"), i = ve(t, "evalProbe"), o = ve(n, "prfProbeOut"), a = We(sE);
  let s;
  try {
    if (r.length === 0 || r.length > 4294967295)
      throw new Error("credentialId must be non-empty");
    if (be(i, rr, "evalProbe"), o.length === 0)
      throw new Error("prfProbeOut must be non-empty");
    s = new Uint8Array(a.length + 4 + r.length + i.length + o.length);
    let c = 0;
    return s.set(a, c), c += a.length, new DataView(s.buffer, s.byteOffset + c, 4).setUint32(0, r.length, !1), c += 4, s.set(r, c), c += r.length, s.set(i, c), c += i.length, s.set(o, c), J(le(s));
  } finally {
    s?.fill(0), o.fill(0), i.fill(0);
  }
}
function xE(e, t, n, r) {
  try {
    if (typeof e != "string" || !/^[0-9a-f]{64}$/.test(e))
      return !1;
    const i = kE(t, n, r);
    return oe(Qe(i), Qe(e));
  } finally {
    r instanceof Uint8Array && r.fill(0);
  }
}
function yp(e) {
  const t = [], n = Me(e).copies;
  for (let r = 0; r < n.length; r++) {
    const i = n[r];
    fl(i) && t.push({
      copyIndex: r,
      entry: {
        prfSalt: q(i.prf_salt),
        ...typeof i.credential_id == "string" && i.credential_id.length > 0 ? { credentialId: i.credential_id } : {}
      }
    });
  }
  return t;
}
function ci(e) {
  return yp(e).map((t) => t.entry);
}
function iv(e) {
  const t = { ...Me(e) };
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return J(le(We(ps(t))));
}
async function ov(e, t) {
  if (typeof t != "string" || !/^[0-9a-f]{64}$/.test(t))
    throw new Error("rootSha256 must be 64 lowercase hex characters");
  const n = ve(e, "VMK");
  let r;
  try {
    be(n, Pe, "VMK"), r = pt(n);
    const i = await crypto.subtle.importKey("raw", r, "HKDF", !1, ["deriveKey"]), o = await crypto.subtle.deriveKey(
      {
        name: "HKDF",
        hash: "SHA-256",
        salt: new Uint8Array(0),
        info: We(dE)
      },
      i,
      { name: "HMAC", hash: "SHA-256", length: 256 },
      !1,
      ["sign"]
    ), a = await crypto.subtle.sign("HMAC", o, pt(We(lE + t)));
    return new Uint8Array(a);
  } finally {
    n.fill(0), on(r);
  }
}
async function _E(e, t) {
  const n = iv(t);
  let r;
  try {
    return r = await ov(e, n), { rootSha256: n, rootUnlockProof: J(r) };
  } finally {
    r?.fill(0);
  }
}
async function SE(e, t) {
  const n = iv(t);
  let r;
  try {
    return r = await ov(e, n), { rootSha256: n, rollbackClearCommitment: J(le(r)) };
  } finally {
    r?.fill(0);
  }
}
function gs(e, t) {
  const n = Me(e);
  return JSON.stringify({
    ...n,
    rp_id: t.rpId,
    vault_user_handle: t.vaultUserHandle
  });
}
function wp(e) {
  const t = Me(e);
  return delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, JSON.stringify(t);
}
function gp(e) {
  if (e.kind === "hd-seed") {
    if (e.publicKey !== void 0 || e.curve !== void 0 || !e.hd) throw new Error("invalid protected HD context");
    return lo(e.hd);
  }
  if (e.hd !== void 0) throw new Error("protected HD table requires HD metadata");
  if (!e.kind) {
    if (e.curve !== void 0) throw new Error("protected record curve requires keypair metadata");
    return;
  }
  const t = Or(e.curve);
  if (e.kind === "static") {
    if (e.curve !== void 0) throw new Error("static protected records cannot carry a curve");
    return { kind: "static" };
  }
  if (e.kind === "keypair") {
    if (typeof e.publicKey != "string" || e.publicKey.length === 0)
      throw new Error("keypair protected record requires a public key");
    return t === "ed25519" && kp(e.publicKey), {
      kind: "keypair",
      public_key: e.publicKey.toLowerCase(),
      ...t === "ed25519" ? { curve: t } : {}
    };
  }
  throw new Error("unsupported protected record kind");
}
function AE(e) {
  if (e === void 0) return;
  if (typeof e != "object" || e === null)
    throw new Error("protected record metadata is invalid");
  const t = e;
  if (t.kind === "hd-seed") return lo(t);
  if (t.curve !== void 0 && t.curve !== "ed25519")
    throw new Error("protected record metadata curve is invalid");
  if (t.kind === "static") {
    if (t.curve !== void 0) throw new Error("static protected records cannot carry a curve");
    return { kind: "static" };
  }
  if (t.kind === "keypair")
    return gp({ kind: "keypair", publicKey: t.public_key, curve: t.curve });
  throw new Error("protected record metadata kind is invalid");
}
function Bn(e, t) {
  return t?.kind === "hd-seed" ? { name: e, kind: "hd-seed", hd: lo(t) } : {
    name: e,
    ...t ? { kind: t.kind } : {},
    ...t?.public_key ? { publicKey: t.public_key } : {},
    ...t?.curve ? { curve: t.curve } : {}
  };
}
function pl(e) {
  return We(
    ps({
      domain: "avault:protected-record:aad:v2",
      name: e.kind === "keypair" || e.kind === "hd-seed" ? di(e.name) : Pr(e.name),
      scheme: e.scheme ?? ls,
      version: e.version ?? dl,
      record: gp(e) ?? null
    })
  );
}
async function qi(e, t, n) {
  const r = ve(t, "VMK"), i = In(Pe);
  let o;
  try {
    be(r, Pe, "VMK"), o = ve(e, "value");
    const a = pl(n), s = In(Zn), c = await hs(i, s, o, a), d = In(Zn), l = await hs(r, d, i, a);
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
async function mp(e, t, n) {
  const r = ve(t, "VMK");
  try {
    be(r, Pe, "VMK");
    const i = await zs(
      r,
      q(e.dek_nonce),
      q(e.wrapped_dek),
      pl(n)
    );
    try {
      return be(i, Pe, "DEK"), i;
    } catch (o) {
      throw i.fill(0), o;
    }
  } finally {
    r.fill(0);
  }
}
async function EE(e, t, n, r) {
  let i, o, a;
  try {
    i = ve(t, "old VMK"), o = ve(n, "new VMK"), be(i, Pe, "old VMK"), be(o, Pe, "new VMK");
    const s = q(e.dek_nonce);
    be(s, Zn, "DEK nonce");
    const c = q(e.wrapped_dek);
    be(c, Pe + 16, "wrapped DEK");
    const d = pl(r);
    a = await zs(i, s, c, d), be(a, Pe, "DEK");
    let l = In(Zn);
    if (oe(l, s) && (l = In(Zn)), oe(l, s))
      throw new Error("fresh DEK nonce collided with previous nonce");
    const u = await hs(o, l, a, d);
    return {
      dek_nonce: Q(l),
      wrapped_dek: Q(u)
    };
  } finally {
    a?.fill(0), i?.fill(0), o?.fill(0);
  }
}
async function an(e, t, n) {
  const r = await mp(e, t, n);
  try {
    return await zs(
      r,
      q(e.nonce),
      q(e.ciphertext),
      pl(n)
    );
  } finally {
    r.fill(0);
  }
}
function Gi(e, t, n) {
  const r = Me(t);
  if ("dek_nonce" in r || "wrapped_dek" in r)
    throw new Error("vmk wrap_meta must not already carry a wrapped DEK");
  if ("scheme" in r && r.scheme !== ls)
    throw new Error("protected wrap_meta has unsupported scheme");
  const i = n ? gp(n) : void 0;
  return {
    ciphertext: e.ciphertext,
    nonce: e.nonce,
    wrap_meta: JSON.stringify({
      ...r,
      scheme: ls,
      ...i ? { record_meta: i } : {},
      dek_nonce: e.dek_nonce,
      wrapped_dek: e.wrapped_dek
    })
  };
}
function Ut(e) {
  const t = rE(e.wrap_meta), n = Me(t ? vd(e.wrap_meta) : e.wrap_meta);
  if (n.record_meta?.kind === "hd-seed") {
    const c = t ? n : vd(e.wrap_meta);
    nE(e, c);
  }
  const { dek_nonce: r, wrapped_dek: i, record_meta: o, ...a } = n;
  if (typeof r != "string" || typeof i != "string")
    throw new Error("protected record wrap_meta is missing the wrapped DEK");
  const s = AE(o);
  return {
    sealed: { ciphertext: e.ciphertext, nonce: e.nonce, dek_nonce: r, wrapped_dek: i },
    vmkWrapMeta: JSON.stringify(a),
    ...s ? { recordMetadata: s } : {}
  };
}
function av(e) {
  const t = { ...Me(e) };
  return delete t.root_meta, delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, delete t.scheme, We(ps({ domain: pE, vault: t }));
}
async function ea(e, t, n, r) {
  const i = (r?.forbiddenNonces ?? []).map((s) => ve(s, "forbidden root_meta nonce"));
  let o = In(Zn);
  for (let s = 0; s < 8 && i.some((c) => oe(c, o)); s++)
    o = In(Zn);
  if (i.some((s) => oe(s, o)))
    throw new Error("fresh root_meta nonce collided with forbidden nonce");
  const a = We(JSON.stringify(t));
  try {
    const s = await hs(e, o, a, av(n));
    return { v: 1, nonce: Q(o), ciphertext: Q(s) };
  } finally {
    a.fill(0);
  }
}
async function ir(e, t) {
  const n = Me(e).root_meta;
  if (!n) return null;
  if (n.v !== 1 || typeof n.nonce != "string" || typeof n.ciphertext != "string")
    throw new Error("invalid protected root metadata");
  const r = await zs(t, q(n.nonce), q(n.ciphertext), av(e));
  try {
    const i = JSON.parse(yE.decode(r));
    if (typeof i != "object" || i === null) throw new Error("invalid protected root metadata");
    return i;
  } finally {
    r.fill(0);
  }
}
function ta(e, t) {
  const n = Me(e);
  return JSON.stringify({ ...n, root_meta: t });
}
function sv() {
  return new R2({
    kem: new D2(),
    kdf: new B2(),
    aead: new h2()
  });
}
function bp(e) {
  return q(typeof e == "string" ? e : e.public_key);
}
async function cv(e) {
  const t = await crypto.subtle.digest("SHA-256", pt(e));
  return J(new Uint8Array(t));
}
async function IE(e) {
  return cv(bp(e));
}
function PE(e) {
  if (!e.fingerprint)
    throw new Error("protected DEK release requires a pinned avault public key fingerprint");
  return e;
}
async function CE(e) {
  const t = PE(e), n = bp(t);
  if (be(n, Pe, "avault public key"), await cv(n) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  return t;
}
async function TE(e, t, n) {
  const r = sv(), i = bp(t);
  if (be(i, Pe, "avault public key"), typeof t != "string" && t.fingerprint && await IE(t) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  const o = await r.kem.deserializePublicKey(i), a = typeof e == "string" ? We(e) : ve(e, "plaintext");
  try {
    const s = await r.seal(
      { recipientPublicKey: o, info: We(ev) },
      a,
      uv(n)
    );
    return {
      scheme: Qo,
      enc: Q(new Uint8Array(s.enc)),
      ct: Q(new Uint8Array(s.ct))
    };
  } finally {
    a.fill(0);
  }
}
async function dv() {
  const e = sv(), t = await e.kem.generateKeyPair();
  let n = t.privateKey;
  const r = new Uint8Array(await e.kem.serializePublicKey(t.publicKey));
  be(r, Pe, "standard upgrade public key");
  const i = Q(r), o = J(new Uint8Array(await crypto.subtle.digest("SHA-256", pt(r)))), a = async (s, c) => {
    if (!n)
      throw new Error("standard upgrade keypair has been destroyed");
    if (s.scheme !== Qo)
      throw new Error("unsupported blind-box scheme");
    const d = q(s.enc), l = q(s.ct), u = await e.open(
      {
        recipientKey: n,
        enc: pt(d),
        info: We(ev)
      },
      pt(l),
      pt(uv(c))
    );
    return new Uint8Array(u);
  };
  return {
    publicKeyB64: i,
    publicKeySha256: o,
    async openRaw(s, c, d) {
      const l = await HE(c, d, r);
      return a(s, l);
    },
    async openKeypairRaw(s, c, d, l, u) {
      const f = await NE(
        c,
        d,
        l,
        u,
        r
      );
      return a(s, f);
    },
    async openHdSeedRaw(s, c, d, l) {
      const u = await DE(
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
function di(e) {
  if (typeof e != "string" || !uE.test(e))
    throw new Error("vault secret name must match ^[A-Za-z_][A-Za-z0-9_]*$");
  return e;
}
function Pr(e) {
  if (typeof e != "string" || !fE.test(e))
    throw new Error("vault record name must match ^[A-Za-z_][A-Za-z0-9_]*(\\.[a-z][a-z0-9_]{0,63})?$");
  return e;
}
function vn(e, t) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error(`${t} is required`);
  return e;
}
function vp(e) {
  const t = typeof e == "string" ? rn(e) : ve(e, "digest");
  return be(t, Pe, "digest"), t;
}
function OE(e) {
  const t = typeof e == "string" ? rn(e) : ve(e, "private key");
  try {
    if (be(t, Pe, "private key"), !Ie.utils.isValidSecretKey(t))
      throw new Error("invalid secp256k1 private key");
    return t;
  } catch (n) {
    throw t.fill(0), n;
  }
}
function li(e, t) {
  return typeof e == "string" ? rn(e) : ve(e, t);
}
function ri(e) {
  const t = li(e, "operation hash");
  return be(t, Pe, "operation hash"), t;
}
function xd(e, t) {
  if (typeof e == "number" && (!Number.isSafeInteger(e) || e < 0))
    throw new Error(`${t} out of bounds`);
  const n = typeof e == "bigint" ? e : BigInt(e);
  if (n < 0n || n > 0xffffffffffffffffn)
    throw new Error(`${t} out of bounds`);
  return n;
}
function lv(e, t) {
  const n = xd(e, t), r = new Uint8Array(8);
  return new DataView(r.buffer).setBigUint64(0, n, !1), r;
}
function RE(e) {
  return lv(e, "approval expiry");
}
function Vy(e) {
  const t = ve(e.nonce, "approval nonce");
  if (t.length < 16 || t.length > 128)
    throw new Error("approval nonce must be 16..128 bytes");
  return { approvalNonce: t, approvalExpiresAtUnix: xd(e.expiresAtUnix, "approval expiry") };
}
function Qt(e, t) {
  const n = ve(t);
  if (n.length > 4294967295)
    throw new Error("blind-box AAD field is too large");
  e.push(n.length >>> 24 & 255, n.length >>> 16 & 255, n.length >>> 8 & 255, n.length & 255), e.push(...n);
}
function BE(e) {
  switch (e.purpose) {
    case "seal":
      return KE(e.name);
    case "standard-reveal":
      return {
        purpose: "standard-reveal",
        name: Pr(e.name),
        requestId: vn(e.requestId, "request id"),
        operationHash: ri(e.operationHash)
      };
    case "standard-upgrade-keypair":
      return {
        purpose: "standard-upgrade-keypair",
        name: di(e.name),
        requestId: vn(e.requestId, "request id"),
        curve: Or(e.curve),
        operationHash: ri(e.operationHash)
      };
    case "standard-upgrade-hd-seed":
      return {
        purpose: "standard-upgrade-hd-seed",
        name: di(e.name),
        requestId: vn(e.requestId, "request id"),
        operationHash: ri(e.operationHash)
      };
    case "agent-deliver": {
      const t = Vy({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-deliver",
        name: Pr(e.name),
        grantId: vn(e.grantId, "grant id"),
        ttlSecs: xd(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: ri(e.operationHash)
      };
    }
    case "agent-sign": {
      pp(e.signScheme);
      const t = Vy({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-sign",
        name: di(e.name),
        grantId: vn(e.grantId, "grant id"),
        signScheme: e.signScheme,
        digest: vp(e.digest),
        ttlSecs: xd(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: ri(e.operationHash)
      };
    }
    default:
      throw new Error("unsupported blind-box context purpose");
  }
}
function KE(e) {
  return { purpose: "seal", name: Pr(e) };
}
async function $E(e) {
  const t = ri(e.operationHash), n = await UE(e.name, e.ttlSecs);
  if (J(t) !== J(n))
    throw new Error("operation hash does not match release operation fields");
}
async function hl(e) {
  const t = [];
  for (const n of e)
    Qt(t, typeof n == "string" ? We(n) : ve(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new Uint8Array(t)));
}
async function UE(e, t) {
  return hl(["agent-deliver", Pr(e), lv(t, "ttl seconds")]);
}
async function zE(e, t, n) {
  const r = typeof n == "string" ? q(n) : ve(n, "recipient public key");
  return be(r, Pe, "recipient public key"), hl([
    "standard-reveal",
    vn(e, "request id"),
    Pr(t),
    r
  ]);
}
async function HE(e, t, n) {
  const r = Pr(t), i = vn(e, "request id");
  return {
    purpose: "standard-reveal",
    name: r,
    requestId: i,
    operationHash: await zE(
      i,
      r,
      n
    )
  };
}
async function LE(e, t, n, r, i) {
  const o = Or(n), a = li(r, "expected public key");
  be(a, o === "ed25519" ? 32 : 33, "expected public key");
  const s = typeof i == "string" ? q(i) : ve(i, "recipient public key");
  return be(s, Pe, "recipient public key"), hl([
    "standard-upgrade-keypair",
    vn(e, "request id"),
    di(t),
    o,
    a,
    s
  ]);
}
async function NE(e, t, n, r, i) {
  const o = di(t), a = vn(e, "request id"), s = Or(n);
  return {
    purpose: "standard-upgrade-keypair",
    name: o,
    requestId: a,
    curve: s,
    operationHash: await LE(
      a,
      o,
      s,
      r,
      i
    )
  };
}
async function ME(e, t, n, r) {
  const i = li(n.evm, "expected account0 evm public key"), o = li(n.bitcoin, "expected account0 bitcoin public key"), a = li(n.solana, "expected account0 solana public key");
  be(i, 33, "expected account0 evm public key"), be(o, 33, "expected account0 bitcoin public key"), be(a, 32, "expected account0 solana public key");
  const s = typeof r == "string" ? q(r) : ve(r, "recipient public key");
  return be(s, Pe, "recipient public key"), hl([
    "standard-upgrade-hd-seed",
    vn(e, "request id"),
    di(t),
    "hd-seed",
    i,
    o,
    a,
    s
  ]);
}
async function DE(e, t, n, r) {
  const i = di(t), o = vn(e, "request id");
  return {
    purpose: "standard-upgrade-hd-seed",
    name: i,
    requestId: o,
    operationHash: await ME(
      o,
      i,
      n,
      r
    )
  };
}
function uv(e) {
  const t = BE(e), n = t.purpose === "agent-deliver" || t.purpose === "agent-sign" ? t : null, r = t.purpose === "standard-reveal" || t.purpose === "standard-upgrade-keypair" || t.purpose === "standard-upgrade-hd-seed" ? t : null, i = new Uint8Array(), o = [...We(iE)];
  return Qt(o, We(t.purpose)), Qt(o, We(t.name)), Qt(o, We(ls)), Qt(o, new Uint8Array([dl])), Qt(o, n ? We(n.grantId) : r ? We(r.requestId) : i), Qt(o, i), Qt(
    o,
    t.purpose === "agent-sign" ? We(t.signScheme) : t.purpose === "standard-upgrade-keypair" ? We(t.curve) : t.purpose === "standard-upgrade-hd-seed" ? We("hd-seed") : i
  ), Qt(o, t.purpose === "agent-sign" ? vp(t.digest) : i), Qt(o, n ? ve(n.approvalNonce, "approval nonce") : i), Qt(o, n ? RE(n.approvalExpiresAtUnix) : i), Qt(
    o,
    n ? ri(n.operationHash) : r ? ri(r.operationHash) : i
  ), new Uint8Array(o);
}
async function FE(e, t, n, r, i) {
  if (r.kind !== void 0 && r.kind !== "static")
    throw new Error("protected DEK release requires a static protected record");
  if (Pr(r.name) !== Pr(i.name))
    throw new Error("protected DEK release context name does not match record name");
  await $E(i);
  const o = await CE(n), a = await mp(e, t, r);
  try {
    return await TE(a, o, i);
  } finally {
    a.fill(0);
  }
}
function jE(e = "secp256k1") {
  if (Or(e) === "ed25519") {
    const n = Kt.utils.randomSecretKey();
    try {
      return { privateKey: n, publicKey: J(Kt.getPublicKey(n)) };
    } catch (r) {
      throw n.fill(0), r;
    }
  }
  const t = Ie.utils.randomSecretKey();
  return { privateKey: t, publicKey: J(Ie.getPublicKey(t, !0)) };
}
function Wy(e) {
  return rn(e.toString(16).padStart(Pe * 2, "0"));
}
function ms(e, t, n, r = {}) {
  if (pp(n), !r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((a) => a !== "schnorrAuxRand"))
    throw new Error("unsupported signing option; script trees are not supported");
  const i = OE(e);
  let o;
  try {
    const a = vp(t);
    if (n === ll) {
      const s = Ie.sign(a, i, { prehash: !1, lowS: !0, format: "recovered" });
      return {
        scheme: n,
        signature: J(s.slice(1)),
        recovery_id: s[0] ?? null
      };
    }
    if (n === kd)
      return {
        scheme: n,
        signature: J(Ie.sign(a, i, { prehash: !1, lowS: !0, format: "der" })),
        recovery_id: null
      };
    if (n === up) {
      o = r.schnorrAuxRand !== void 0 ? li(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(Pe)), be(o, Pe, "schnorr aux randomness");
      const s = Jr.sign(a, i, o);
      if (!Jr.verify(s, a, Jr.getPublicKey(i))) throw new Error("signing self-verification failed");
      return { scheme: n, signature: J(s), recovery_id: null };
    }
    if (n === fs) {
      const s = Ie.getPublicKey(i, !0), c = xp(s.slice(1));
      let d = BigInt(`0x${J(i)}`);
      s[0] === 3 && (d = Ua - d);
      const l = BigInt(`0x${J(Jr.utils.taggedHash("TapTweak", s.slice(1)))}`);
      if (l >= Ua) throw new Error("invalid taproot tweak");
      let u = (d + l) % Ua;
      if (u === 0n) throw new Error("invalid taproot signing key");
      let f = Wy(u);
      try {
        c.toBytes(!0)[0] === 3 && (u = Ua - u, f.fill(0), f = Wy(u)), o = r.schnorrAuxRand !== void 0 ? li(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(Pe)), be(o, Pe, "schnorr aux randomness");
        const p = Jr.sign(a, f, o);
        if (!Jr.verify(p, a, c.toBytes(!0).slice(1))) throw new Error("Taproot signing self-verification failed");
        return { scheme: n, signature: J(p), recovery_id: null };
      } finally {
        f.fill(0);
      }
    }
    throw new Error("unsupported signing scheme");
  } finally {
    o?.fill(0), i.fill(0);
  }
}
async function VE(e, t, n, r, i, o = {}) {
  if (n.kind !== "keypair" || !n.publicKey)
    throw new Error("protected signing requires a keypair protected record");
  if (pp(i), Or(n.curve) !== "secp256k1") throw new Error("digest signing requires a secp256k1 protected record");
  const a = await an(e, t, n);
  try {
    if (J(Ie.getPublicKey(a, !0)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return ms(a, r, i, o);
  } finally {
    a.fill(0);
  }
}
function _d(e, t) {
  const n = Zf(t), r = li(e, "Ed25519 seed");
  try {
    be(r, Pe, "Ed25519 seed");
    const i = Kt.sign(n, r);
    if (!Kt.verify(i, n, Kt.getPublicKey(r), { zip215: !1 }))
      throw new Error("Ed25519 signing self-verification failed");
    return { scheme: us, signature: J(i), recovery_id: null };
  } finally {
    r.fill(0);
  }
}
function kp(e) {
  if (!/^[0-9a-fA-F]{64}$/.test(e)) throw new Error("expected a 32-byte Ed25519 public key");
  const t = rn(e);
  if (!Kt.utils.isValidPublicKey(t, !1)) throw new Error("invalid Ed25519 public key");
  return t;
}
async function WE(e, t, n, r) {
  if (n.kind !== "keypair" || n.curve !== "ed25519" || !n.publicKey)
    throw new Error("exact-message signing requires an Ed25519 keypair protected record");
  const i = Zf(r);
  if (i.length === 0) throw new Error("protected Ed25519 message must not be empty");
  kp(n.publicKey);
  const o = await an(e, t, n);
  try {
    if (be(o, Pe, "Ed25519 seed"), J(Kt.getPublicKey(o)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return _d(o, i);
  } finally {
    o.fill(0);
  }
}
function Sd(e) {
  return yv(kp(e));
}
function fv(e) {
  const t = e.rootMetadata?.daemon?.verificationKeys?.find(
    (n) => n.alg === "ed25519" && n.keyId === e.keyId
  );
  if (!t)
    throw new Error("daemon verification key is not pinned");
  return Kt.verify(Fy(e.signature), We(e.message), Fy(t.publicKey));
}
function pv(e) {
  const t = rn(e.trim());
  if (t.length === 33 && (t[0] === 2 || t[0] === 3) && Ie.utils.isValidPublicKey(t))
    return t;
  if (t.length === 65 && t[0] === 4 && Ie.utils.isValidPublicKey(t))
    return Ie.Point.fromBytes(t).toBytes(!0);
  throw new Error("expected a valid secp256k1 public key");
}
const qE = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", GE = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", ZE = 1, YE = 734539939, Ua = BigInt("0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141");
function XE(e) {
  return Gf(le(e));
}
function hv(e) {
  const t = le(le(e)).slice(0, 4), n = new Uint8Array(e.length + t.length);
  return n.set(e), n.set(t, e.length), yv(n);
}
function yv(e) {
  let t = BigInt(`0x${J(e)}`), n = "";
  for (; t > 0n; ) {
    const i = Number(t % 58n);
    t /= 58n, n = qE[i] + n;
  }
  let r = 0;
  for (const i of e) {
    if (i !== 0) break;
    r += 1;
  }
  return "1".repeat(r) + n;
}
function JE(e) {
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
function QE(e) {
  return [...e].map((t) => t.charCodeAt(0) >>> 5).concat([0], [...e].map((t) => t.charCodeAt(0) & 31));
}
function eI(e, t, n) {
  const r = QE(e).concat(t), i = JE(r.concat([0, 0, 0, 0, 0, 0])) ^ n;
  return [0, 1, 2, 3, 4, 5].map((o) => i >>> 5 * (5 - o) & 31);
}
function tI(e, t, n) {
  let r = 0, i = 0;
  const o = [], a = (1 << n) - 1;
  for (const s of e)
    for (r = r << t | s, i += t; i >= n; )
      i -= n, o.push(r >>> i & a);
  return i && o.push(r << n - i & a), o;
}
function Vu(e, t, n) {
  const r = t === 0 ? ZE : YE, i = [t].concat(tI(n, 8, 5));
  return `${e}1${i.concat(eI(e, i, r)).map((o) => GE[o]).join("")}`;
}
function wv(e) {
  const t = e.toLowerCase(), n = J(ld(We(t)));
  return [...t].map((r, i) => /[a-f]/.test(r) && Number.parseInt(n[i], 16) >= 8 ? r.toUpperCase() : r).join("");
}
function xp(e) {
  const t = BigInt(`0x${J(Jr.utils.taggedHash("TapTweak", e))}`);
  if (t >= Ua) throw new Error("invalid taproot tweak");
  const n = Ie.Point.fromBytes(new Uint8Array([2, ...e])), r = t === 0n ? n : n.add(Ie.Point.BASE.multiply(t));
  if (r.equals(Ie.Point.ZERO)) throw new Error("invalid taproot output key");
  return r;
}
function gv(e) {
  return xp(pv(e).slice(1)).toBytes(!0).slice(1);
}
function ui(e) {
  const t = pv(e), n = Ie.Point.fromBytes(t), r = n.toBytes(!1).slice(1), i = ld(r), o = XE(t), a = new Uint8Array(21);
  a[0] = 0, a.set(o, 1);
  const s = n.toBytes(!1).slice(1, 33), c = xp(s);
  return {
    eth: `0x${wv(J(i.slice(-20)))}`,
    btc_legacy: hv(a),
    btc_segwit: Vu("bc", 0, o),
    btc_taproot: Vu("bc", 1, c.toBytes(!1).slice(1, 33))
  };
}
const _p = {
  windowSeconds: 600,
  strictApprovals: !1,
  parentValueSealAllowed: !0
};
let Wu = { ..._p };
function nI(e) {
  return e === 300 || e === 600 || e === 1800 ? e : _p.windowSeconds;
}
function rI(e, t) {
  if (e === 300 || e === 600 || e === 1800) return e;
  throw new h("invalid_payload", `${t}.windowSeconds must be 300, 600, or 1800`);
}
function Sp(e, t = "policy") {
  if (typeof e != "object" || e === null) throw new h("invalid_payload", `${t} must be an object`);
  const n = e;
  if (typeof n.strictApprovals != "boolean") throw new h("invalid_payload", `${t}.strictApprovals must be a boolean`);
  if (typeof n.parentValueSealAllowed != "boolean")
    throw new h("invalid_payload", `${t}.parentValueSealAllowed must be a boolean`);
  return {
    windowSeconds: rI(n.windowSeconds, t),
    strictApprovals: n.strictApprovals,
    parentValueSealAllowed: n.parentValueSealAllowed
  };
}
function iI(e) {
  if (typeof e != "object" || e === null) return { ..._p };
  const t = e;
  return {
    windowSeconds: nI(t.windowSeconds),
    strictApprovals: t.strictApprovals === !0,
    parentValueSealAllowed: t.parentValueSealAllowed !== !1
  };
}
function Ap(e) {
  return Wu = iI(e), Wu;
}
function xt() {
  return { ...Wu };
}
const oI = "avibe-vault-lock:v1:", ee = {
  vmk: null,
  wrapMeta: null,
  freshSetup: !1,
  scopeId: null
};
let Sr = null, na = null, Zi = null, bs = null, qu = null, Cr = 0;
const Ad = /* @__PURE__ */ new Set(), qa = /* @__PURE__ */ new Set();
let Ro = 0, mv = null;
const Gu = /* @__PURE__ */ new Set();
function yl(e) {
  return Gu.add(e), () => {
    Gu.delete(e);
  };
}
function bv(e) {
  for (const t of Gu)
    try {
      t(e);
    } catch {
    }
}
function aI(e) {
  mv = e;
}
function qy() {
  return ee.vmk ? "unlocked" : ee.wrapMeta ? "locked" : "needs-setup";
}
function vv(e) {
  mv?.({
    state: qy(),
    ...Sr !== null && qy() === "unlocked" ? { expiresAt: Sr } : {},
    reason: e
  });
}
function Ep() {
  Zi !== null && (clearTimeout(Zi), Zi = null);
}
function ra() {
  bs?.close(), bs = null, qu = null;
}
function sI(e) {
  const t = { scopeId: e };
  qa.add(t), wl(e);
  let n = !1;
  return () => {
    n || (n = !0, qa.delete(t), !ee.vmk && Lt.size === 0 && qa.size === 0 && ra());
  };
}
function kv(e) {
  const t = new TextEncoder().encode(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return btoa(n).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function cI(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619) >>> 0;
  return t.toString(16).padStart(8, "0");
}
function Ip(e) {
  const t = Me(e);
  return typeof t.vault_user_handle == "string" && t.vault_user_handle.length > 0 ? kv(t.vault_user_handle) : `wrap-${cI(e)}`;
}
function dI(e) {
  return kv(e);
}
function wl(e) {
  if (typeof window > "u" || typeof BroadcastChannel > "u" || !e) {
    ra();
    return;
  }
  const t = `${oI}${e}`;
  qu !== t && (ra(), qu = t, bs = new BroadcastChannel(t), bs.onmessage = (n) => {
    const r = n.data;
    r?.type === "lock" && r.scopeId === e && jt({ broadcast: !1, reason: "manual-lock" });
  });
}
function lI() {
  ee.scopeId && (wl(ee.scopeId), bs?.postMessage({ type: "lock", scopeId: ee.scopeId }));
}
function Fn() {
  return new Error("vault-operation-aborted");
}
function xv(e = {}) {
  Cr += 1;
  for (const t of Ad)
    t.abort(Fn());
  Ad.clear();
  for (const [t, n] of Lt)
    e.preserveAutoLockOperations && n.surviveAutoLock || (t.abort(Fn()), Lt.delete(t));
}
function Rt(e) {
  const t = { ...Me(e) };
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return t;
}
function Wn(e, t) {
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
function mi(e, t) {
  return Wn(Rt(e), Rt(t));
}
function No(e) {
  return vs(), !ee.vmk || !ee.wrapMeta ? !1 : mi(ee.wrapMeta, e);
}
const Lt = /* @__PURE__ */ new Map();
function _v(e) {
  if (Lt.size === 0) return;
  const t = Rt(e);
  for (const [n, r] of Lt)
    Wn(r.root, t) || n.abort(Fn());
}
function ba(e, t = {}) {
  vs();
  const n = Rt(e);
  if (ee.wrapMeta && !Wn(Rt(ee.wrapMeta), n) || (un(e), !ee.wrapMeta || !Wn(Rt(ee.wrapMeta), n))) throw Fn();
  for (const d of Lt.keys()) d.abort(Fn());
  Lt.clear();
  const r = ++Ro, i = Cr, o = t.surviveAutoLock === !0, a = o ? Gy() : Zu(), s = Gy(), c = new AbortController();
  return Lt.set(c, { root: n, surviveAutoLock: o }), wl(ee.scopeId), {
    freshSetup: a,
    signal: c.signal,
    assertCurrent: () => {
      if (vs(), c.signal.aborted || r !== Ro || !o && i !== Cr || !o && a !== Zu() || !ee.wrapMeta || !Wn(Rt(ee.wrapMeta), n)) throw Fn();
    },
    lockIfCurrent: (d = {}) => c.signal.aborted || r !== Ro ? !1 : Sv(i, n, d),
    release: (d = {}) => {
      const l = !d.completed && !c.signal.aborted && r === Ro && s && !ee.vmk && ee.freshSetup && ee.wrapMeta !== null && Wn(Rt(ee.wrapMeta), n);
      Lt.delete(c), c.abort(Fn()), l && Av(), !ee.vmk && Lt.size === 0 && qa.size === 0 && ra();
    }
  };
}
function Sv(e, t, n = {}) {
  return e !== Cr || !ee.vmk || !ee.wrapMeta || !Wn(Rt(ee.wrapMeta), t) ? !1 : (jt(n), !0);
}
function Av() {
  ee.wrapMeta = null, ee.freshSetup = !1, ee.scopeId = null;
}
function uI(e = {}) {
  ee.vmk?.fill(0), ee.vmk = null, Sr = null, na = null, Ep(), !e.preserveLockChannel && qa.size === 0 && ra(), ee.freshSetup && !e.preserveFreshSetupRoot && Av();
}
function fI() {
  return Sr !== null && Date.now() >= Sr;
}
function vs() {
  return ee.vmk && fI() ? (jt({ broadcast: !1, reason: "auto-lock" }), !1) : ee.vmk !== null;
}
function Ev(e) {
  const t = setTimeout(() => {
    Zi !== t || na !== e || e.epoch !== Cr || !ee.vmk || (Zi = null, jt({ broadcast: !1, reason: "auto-lock" }));
  }, Math.max(0, e.expiresAt - Date.now()));
  Zi = t;
}
function Iv(e, t = xt()) {
  if (!ee.vmk)
    throw new Error("vault VMK is not loaded");
  const n = t.windowSeconds * 1e3;
  return Sr = Date.now() + n, na = { epoch: Cr, expiresAt: Sr, pendingCommits: 0 }, Ep(), Ev(na), vv(e), Sr;
}
function pI() {
  const e = na;
  if (!ee.vmk || !e) return () => {
  };
  e.pendingCommits += 1, Ep();
  let t = !1;
  return () => {
    if (!t && (t = !0, e.pendingCommits -= 1, !(na !== e || e.epoch !== Cr || !ee.vmk || e.pendingCommits !== 0 || Zi !== null))) {
      if (e.expiresAt <= Date.now()) {
        jt({ broadcast: !1, reason: "auto-lock" });
        return;
      }
      Ev(e);
    }
  };
}
function hI(e) {
  if (e instanceof h && e.retryable) return !0;
  const t = e instanceof Error ? e.message : String(e);
  return t === "operation-cancelled" || t === "operation-superseded" || t === "passkey-cancelled" || t === "vault-operation-aborted";
}
function yI(e) {
  if (e.signal.aborted || e.epoch !== Cr || !ee.vmk)
    throw Fn();
}
async function uo(e, t = {}) {
  if (!vs() || !ee.vmk || !ee.wrapMeta)
    throw new Error("vault-locked");
  const n = ee.wrapMeta, r = t.expectedWrapMeta === void 0 ? void 0 : Rt(t.expectedWrapMeta);
  if (r !== void 0 && !Wn(Rt(n), r)) throw Fn();
  const i = new Uint8Array(ee.vmk), o = Cr, a = Ro, s = new AbortController();
  Ad.add(s), r !== void 0 && Lt.set(s, { root: r, surviveAutoLock: !1 });
  const c = {
    epoch: o,
    signal: s.signal,
    assertCurrent: () => yI(c)
  };
  let d = null;
  try {
    c.assertCurrent();
    const l = await e(i, n, c);
    return c.assertCurrent(), t.renewOnSuccess !== !1 && Iv("renew"), c.assertCurrent(), t.beforeSuccess && (d = pI(), await t.beforeSuccess(), c.assertCurrent(), d(), d = null), l;
  } catch (l) {
    throw hI(l) || (r !== void 0 ? !s.signal.aborted && a === Ro && Sv(o, r, { broadcast: !0, reason: "manual-lock" }) : jt({ broadcast: !0, reason: "manual-lock" })), l;
  } finally {
    d?.(), Ad.delete(s), Lt.delete(s), i.fill(0);
  }
}
function Zu() {
  return ee.vmk !== null && ee.freshSetup;
}
function Gy() {
  return ee.freshSetup && ee.wrapMeta !== null;
}
function Pv(e) {
  xv(), bv({ kind: "commit", wrapMeta: e.wrapMeta }), ee.vmk?.fill(0), ee.vmk = e.vmk, ee.wrapMeta = e.wrapMeta, ee.freshSetup = e.freshSetup, ee.scopeId = e.scopeId, wl(e.scopeId);
  const t = { state: "unlocked", expiresAt: Iv("unlock", e.policy) };
  if (e.onCommitted) {
    const n = ba(e.wrapMeta);
    try {
      e.onCommitted(n);
    } catch (r) {
      throw n.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), n.release(), r;
    }
  }
  return t;
}
function Cv(e, t) {
  e.broadcast && lI();
  const n = e.reason === "auto-lock", r = n && ee.freshSetup && [...Lt.values()].some((i) => i.surviveAutoLock);
  return xv({ preserveAutoLockOperations: n }), bv(t), uI({
    preserveFreshSetupRoot: r,
    preserveLockChannel: n && Lt.size > 0
  }), vv(e.reason ?? "manual-lock"), { state: "locked" };
}
function jt(e = {}) {
  return Cv(e, { kind: e.reason === "unload" ? "unload" : "lock" });
}
function un(e) {
  vs();
  const t = e ? wp(e) : void 0;
  if (t && _v(t), ee.vmk)
    return {
      state: "unlocked",
      expiresAt: Sr ?? void 0,
      ...ee.freshSetup ? { freshSetup: !0 } : {}
    };
  if (t) {
    const n = ee.wrapMeta !== null && Wn(Rt(ee.wrapMeta), Rt(t));
    ee.freshSetup && !n && (ee.freshSetup = !1), ee.wrapMeta = t, ee.scopeId = Ip(t);
  }
  return ee.wrapMeta ? { state: "locked" } : { state: "needs-setup" };
}
function Pp(e) {
  const t = wp(e), n = Ip(t), r = ee.wrapMeta !== null && Wn(Rt(ee.wrapMeta), Rt(t));
  return _v(t), ee.freshSetup && !r && (ee.freshSetup = !1), ee.vmk && !r && Cv({ broadcast: !1, reason: "manual-lock" }, { kind: "root-switch", wrapMeta: t }), ee.wrapMeta = t, ee.scopeId = n, { wrapMeta: t, scopeId: n };
}
function wI() {
  jt({ broadcast: !1, reason: "unload" }), ra();
}
const vc = "Avibe Vault", Zy = "avibe-vault";
function ro(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function sn(e) {
  const t = new ArrayBuffer(e.byteLength);
  return new Uint8Array(t).set(e), t;
}
function Tv() {
  return sn(crypto.getRandomValues(new Uint8Array(32)));
}
function Ov(e) {
  try {
    return q(e);
  } catch {
    return null;
  }
}
function gl(e, t) {
  if (e instanceof ArrayBuffer || ArrayBuffer.isView(e))
    return sn(ma(e));
  if (typeof e == "string") {
    const n = Ov(e);
    return sn(n ?? new TextEncoder().encode(e));
  }
  if (Array.isArray(e))
    return sn(Uint8Array.from(e));
  throw new Error("webauthn bytes are missing");
}
function Yl(e) {
  if (typeof e != "object" || e === null || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null)
    throw new Error("invalid webauthn creation options object");
  return e;
}
function gI(e) {
  if (typeof e != "string" || e.length === 0 || e.length > 88 || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(e) || /[+/]/.test(e) && /[-_]/.test(e))
    throw new Error("invalid webauthn user.id encoding");
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = Ov(t);
  if (!n || n.byteLength === 0 || n.byteLength > 64)
    throw new Error("webauthn user.id must be 1-64 bytes");
  const r = Q(n);
  if (t !== r && t !== r.replace(/=+$/, ""))
    throw new Error("invalid webauthn user.id encoding");
  return sn(n);
}
function mI(e) {
  const t = gl(e);
  if (t.byteLength === 0 || t.byteLength > 64)
    throw new Error("vault user handle must be 1-64 bytes");
  return t;
}
function Ed(e) {
  if (Array.isArray(e))
    return e.map((t) => {
      const n = ro(t);
      if (!n || n.type !== "public-key")
        throw new Error("invalid WebAuthn credential descriptor");
      return {
        type: "public-key",
        id: gl(n.id),
        ...Array.isArray(n.transports) ? { transports: n.transports } : {}
      };
    });
}
function Yy(e) {
  return !Array.isArray(e) || e.length === 0 ? [
    { type: "public-key", alg: -7 },
    { type: "public-key", alg: -257 }
  ] : e.map((t) => {
    const n = ro(t);
    if (!n || n.type !== "public-key" || typeof n.alg != "number")
      throw new Error("invalid WebAuthn pubKeyCredParams");
    return { type: "public-key", alg: n.alg };
  });
}
function Xy(e) {
  return {
    ...ro(e) ?? {},
    residentKey: "required",
    userVerification: "required"
  };
}
function Jy(e) {
  if (e === "none" || e === "indirect" || e === "direct" || e === "enterprise") return e;
}
function Qy(e, t) {
  const n = ro(e) ?? {}, r = ro(n.prf) ?? {};
  return {
    ...n,
    prf: t ? { ...r, eval: { first: sn(t) } } : r
  };
}
function Je() {
  return window.location.hostname;
}
function Cp(e) {
  const t = e.authzCreationOptions === void 0 ? void 0 : Yl(e.authzCreationOptions), n = t && Object.prototype.hasOwnProperty.call(t, "webauthn") ? Yl(t.webauthn) : t, r = typeof t?.challenge_id == "string" ? t.challenge_id : void 0, i = ro(n?.rp), o = typeof i?.id == "string" ? i.id : void 0;
  if (o && o !== e.rpId)
    throw new Error("webauthn rp_id does not match sandbox host");
  if (!n)
    return {
      options: {
        rp: { name: vc, id: e.rpId },
        user: {
          id: mI(e.vaultUserHandle),
          name: e.vaultUserHandle || Zy,
          displayName: e.displayName || vc
        },
        challenge: Tv(),
        pubKeyCredParams: Yy(void 0),
        authenticatorSelection: Xy(void 0),
        extensions: Qy(void 0, e.prfSalt)
      }
    };
  const a = Yl(n.user);
  return {
    options: {
      rp: {
        name: typeof i?.name == "string" ? i.name : vc,
        id: e.rpId
      },
      user: {
        id: gI(a.id),
        name: typeof a.name == "string" ? a.name : e.vaultUserHandle || Zy,
        displayName: typeof a.displayName == "string" ? a.displayName : e.displayName || vc
      },
      challenge: gl(n.challenge),
      pubKeyCredParams: Yy(n.pubKeyCredParams),
      authenticatorSelection: Xy(n.authenticatorSelection),
      extensions: Qy(n.extensions, e.prfSalt),
      ...Ed(n.excludeCredentials) ? { excludeCredentials: Ed(n.excludeCredentials) } : {},
      ...typeof n.timeout == "number" ? { timeout: n.timeout } : {},
      ...Jy(n.attestation) ? { attestation: Jy(n.attestation) } : {}
    },
    ...r ? { challengeId: r } : {}
  };
}
function Tp(e, t) {
  try {
    const n = q(e), r = q(t);
    return n.byteLength > 0 && oe(n, r);
  } catch {
    return !1;
  }
}
function bI(e) {
  if (!e || !(e.prfSalt instanceof Uint8Array) || e.prfSalt.byteLength !== 32) return !1;
  if (e.credentialId !== void 0) {
    if (typeof e.credentialId != "string" || e.credentialId.length === 0) return !1;
    try {
      if (q(e.credentialId).byteLength === 0) return !1;
    } catch {
      return !1;
    }
  }
  return !0;
}
function Rv(e, t) {
  const n = e.filter(bI);
  if (n.length === 0) throw new Error("passkey-not-configured");
  if (t !== void 0) {
    const a = n.find(
      (s) => s.credentialId !== void 0 && Tp(s.credentialId, t)
    );
    if (!a)
      throw new Error("passkey-preferred-credential-not-found");
    return {
      prfSalt: a.prfSalt,
      allowCredentials: [
        {
          type: "public-key",
          id: sn(q(a.credentialId))
        }
      ]
    };
  }
  const r = n[0].prfSalt, i = [], o = [];
  for (const a of n) {
    if (!oe(a.prfSalt, r) || !a.credentialId) continue;
    const s = q(a.credentialId);
    i.some((c) => oe(c, s)) || (i.push(s), o.push({
      type: "public-key",
      id: sn(s)
    }));
  }
  return {
    prfSalt: r,
    ...o.length > 0 ? { allowCredentials: o } : {}
  };
}
function vI(e, t, n) {
  const r = {
    challenge: sn(n),
    rpId: t,
    userVerification: "required"
  }, i = e.filter((o) => o.credentialId).map((o) => ({ type: "public-key", id: sn(q(o.credentialId)) }));
  return i.length > 0 && (r.allowCredentials = i), r;
}
function kI(e, t = Je()) {
  const n = ro(e);
  if (!n) throw new Error("webauthn assertion options are missing");
  const r = typeof n.rpId == "string" ? n.rpId : typeof n.rp_id == "string" ? n.rp_id : void 0;
  if (r && r !== t)
    throw new Error("webauthn rpId does not match sandbox host");
  return {
    challenge: gl(n.challenge),
    rpId: t,
    userVerification: "required",
    ...Ed(n.allowCredentials) ? { allowCredentials: Ed(n.allowCredentials) } : {},
    ...typeof n.timeout == "number" ? { timeout: n.timeout } : {}
  };
}
function Op(e, t) {
  return {
    publicKey: e,
    ...t ? { signal: t } : {}
  };
}
function Bv(e) {
  return {
    id: e.id,
    rawId: Q(e.rawId),
    type: e.type
  };
}
function Kv(e) {
  const t = e.response, n = typeof t.getTransports == "function" ? t.getTransports() : [];
  return {
    ...Bv(e),
    response: {
      clientDataJSON: Q(t.clientDataJSON),
      attestationObject: Q(t.attestationObject),
      transports: n
    }
  };
}
function va(e) {
  const t = e.response;
  return {
    ...Bv(e),
    response: {
      clientDataJSON: Q(t.clientDataJSON),
      authenticatorData: Q(t.authenticatorData),
      signature: Q(t.signature),
      userHandle: t.userHandle ? Q(t.userHandle) : null
    }
  };
}
function $v(e) {
  const n = (typeof e?.getClientExtensionResults == "function" ? e.getClientExtensionResults() : void 0)?.prf?.results?.first;
  if (!n) return null;
  const r = ma(n, "passkey PRF output");
  return r.byteLength === 0 ? null : r;
}
function Uv(e) {
  const t = $v(e);
  if (!t) throw new Error("passkey-prf-unavailable");
  return t;
}
const xI = /^[0-9a-f]{64}$/;
function jc(e, t, n, r) {
  if (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e))
    throw new h("invalid_payload", `${r} must be canonical base64`);
  const i = q(e);
  if (i.byteLength < t || i.byteLength > n || Q(i) !== e)
    throw new h("invalid_payload", `${r} length or padding is invalid`);
  return i;
}
function Yu(e, t) {
  if (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null)
    throw new h("invalid_payload", `${t} must be a plain object`);
  return e;
}
function Id(e, t) {
  const n = Yu(e, "prfProbe"), r = Object.keys(n), i = ["probeSalt", "expectedByCredential"], o = ["probeSalt", "expectedByCredential", "vmkPrfSalt"];
  if (i.some((f) => !Object.hasOwn(n, f)) || r.some((f) => !o.includes(f)))
    throw new h("invalid_payload", "prfProbe has missing or unexpected fields");
  const a = jc(n.probeSalt, 32, 32, "prfProbe.probeSalt");
  let s;
  n.vmkPrfSalt !== void 0 && (s = jc(n.vmkPrfSalt, 32, 32, "prfProbe.vmkPrfSalt"));
  let c;
  try {
    c = rv(a, s);
  } catch {
    throw new h("invalid_payload", "prfProbe salt collides with VMK PRF salt");
  } finally {
    a.fill(0), s?.fill(0), c?.fill(0);
  }
  const d = Yu(n.expectedByCredential, "prfProbe.expectedByCredential"), l = Object.entries(d);
  if (l.length > 32)
    throw new h("invalid_payload", "prfProbe.expectedByCredential exceeds bound");
  const u = {};
  for (const [f, p] of l) {
    if (jc(f, 1, 1023, "prfProbe credentialId"), !t.some((y) => Tp(y, f)))
      throw new h("invalid_payload", "prfProbe credentialId is not in authorized factors");
    if (typeof p != "string" || !xI.test(p))
      throw new h("invalid_payload", "prfProbe fingerprint must be 64 lowercase hex characters");
    u[f] = p;
  }
  return {
    probeSalt: n.probeSalt,
    expectedByCredential: u,
    ...n.vmkPrfSalt !== void 0 ? { vmkPrfSalt: n.vmkPrfSalt } : {}
  };
}
function zv(e) {
  return rv(
    q(e.probeSalt),
    e.vmkPrfSalt ? q(e.vmkPrfSalt) : void 0
  );
}
function Hv(e, t, n, r) {
  const i = Nv(e) ?? bi(t).authFlags;
  if (i?.uv === !1)
    throw new h("passkey_uv_missing", void 0, !1, {
      auth_flags: i,
      factor_match: "matched"
    });
  const o = Object.entries(n.expectedByCredential).find(
    ([c]) => Tp(c, t.rawId)
  );
  if (!o)
    return { status: "skipped", credentialId: t.rawId };
  const a = $v(e);
  return a ? { status: xE(o[1], t.rawId, r, a) ? "matched" : "drifted", credentialId: t.rawId } : { status: "unavailable", credentialId: t.rawId };
}
function _I(e) {
  const t = Yu(e, "prfProbeResult");
  if (Object.keys(t).length !== 2 || !Object.hasOwn(t, "status") || !Object.hasOwn(t, "credentialId"))
    throw new h("authorization_result_invalid", "prfProbe result shape is invalid");
  const { status: n, credentialId: r } = t;
  if (n !== "matched" && n !== "drifted" && n !== "unavailable" && n !== "skipped")
    throw new h("authorization_result_invalid", "prfProbe status is invalid");
  return jc(r, 1, 1023, "prfProbeResult.credentialId"), { status: n, credentialId: r };
}
function Lv(e) {
  if (e.byteLength < 33) return;
  const t = e[32];
  return { up: (t & 1) !== 0, uv: (t & 4) !== 0, be: (t & 8) !== 0, bs: (t & 16) !== 0 };
}
function Nv(e) {
  try {
    const t = e.response.authenticatorData;
    return !(t instanceof ArrayBuffer) && !ArrayBuffer.isView(t) ? void 0 : Lv(ma(t));
  } catch {
    return;
  }
}
function bi(e) {
  const t = e.rawId;
  try {
    const n = e.response.authenticatorData, r = typeof n == "string" ? Lv(q(n)) : void 0;
    return { credentialId: t, ...r ? { authFlags: r, uv: r.uv } : {} };
  } catch {
    return { credentialId: t };
  }
}
async function ia(e, t, n, r) {
  const i = Rv(e, r), o = {
    challenge: Tv(),
    rpId: t,
    userVerification: "required",
    extensions: ul(i.prfSalt),
    ...i.allowCredentials ? { allowCredentials: i.allowCredentials } : {}
  }, a = await navigator.credentials.get(
    Op(o, n)
  );
  if (!a) throw new Error("passkey-cancelled");
  const s = Uv(a);
  try {
    const c = Q(a.rawId), d = Nv(a);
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
async function Ga(e, t, n, r, i, o) {
  const a = Rv(e, o), s = {
    challenge: sn(n),
    rpId: t,
    userVerification: "required",
    extensions: ul(a.prfSalt),
    ...a.allowCredentials ? { allowCredentials: a.allowCredentials } : {}
  };
  i !== void 0 && (s.timeout = i);
  const c = await navigator.credentials.get(
    Op(s, r)
  );
  if (!c) throw new Error("passkey-cancelled");
  const d = va(c);
  return {
    prfOutput: Uv(c),
    prfSalt: a.prfSalt,
    ...bi(d),
    assertion: d
  };
}
async function SI(e, t, n, r) {
  const i = Op(vI(e, t, n), r);
  let o;
  try {
    o = await navigator.credentials.get(i);
  } catch (a) {
    throw new Error(kr(a) ? "passkey-cancelled" : "passkey-verification-failed");
  }
  if (!o) throw new Error("passkey-cancelled");
}
async function AI(e) {
  const t = await navigator.credentials.get({
    publicKey: kI(e)
  });
  if (!t) throw new Error("passkey-cancelled");
  return va(t);
}
const EI = /ancestor|not the same as its|cross-?origin|different origin/i;
function Rp(e) {
  return typeof e?.name == "string" ? e.name : "";
}
function II(e) {
  return e instanceof Error || typeof e?.message == "string" ? e.message : typeof e == "string" ? e : "";
}
function Mv(e) {
  const t = Rp(e);
  return t === "SecurityError" || t === "NotSupportedError" || EI.test(II(e));
}
function kr(e) {
  return Rp(e) === "NotAllowedError" && !Mv(e);
}
function Dv(e) {
  return Rp(e) === "InvalidStateError";
}
function Bp(e) {
  const { options: t, challengeId: n } = Cp(e);
  return navigator.credentials.create({
    publicKey: t
  }).then((i) => {
    if (!i) throw new Error("passkey-cancelled");
    const o = Q(i.rawId), a = Kv(i), s = e.authzCreationOptions !== void 0;
    return {
      credentialId: o,
      ...s ? { authzRegistration: n ? { challenge_id: n, credential: a } : a } : {}
    };
  });
}
class Vc extends h {
  createdCredentialId;
  constructor(t) {
    super("passkey_prf_unavailable", "passkey-prf-unavailable"), this.name = "PasskeyPrfUnavailableError", t && (this.createdCredentialId = t);
  }
}
class Fv extends h {
  fromInvalidState = !0;
  constructor() {
    super("passkey_same_store_blocked", "a passkey for this vault already exists in this authenticator"), this.name = "PasskeyInvalidStateError";
  }
}
function PI(e) {
  if (typeof e != "object" || e === null) return;
  const t = e.createdCredentialId;
  return typeof t == "string" && t.length > 0 ? t : void 0;
}
function CI(e) {
  return e instanceof Fv || typeof e == "object" && e !== null && e.fromInvalidState === !0 || Dv(e);
}
function TI(e, t) {
  if (!t || t.length === 0) return;
  const n = [...e.excludeCredentials ?? []], r = n.map((i) => ma(i.id, "excludeCredentials.id"));
  for (const i of t)
    !(i instanceof Uint8Array) || i.byteLength === 0 || r.some((o) => oe(o, i)) || (r.push(new Uint8Array(i)), n.push({ type: "public-key", id: sn(i) }));
  n.length > 0 && (e.excludeCredentials = n);
}
async function ew(e) {
  const { options: t, challengeId: n } = Cp({
    rpId: e.rpId,
    vaultUserHandle: e.vaultUserHandle,
    displayName: e.displayName,
    authzCreationOptions: e.authzCreationOptions,
    prfSalt: e.prfSalt
  });
  TI(t, e.extraExcludeCredentialIds);
  let r;
  try {
    r = await navigator.credentials.create({
      publicKey: t,
      ...e.abortSignal ? { signal: e.abortSignal } : {}
    });
  } catch (d) {
    throw Dv(d) ? new Fv() : d;
  }
  if (!r) throw new Error("passkey-cancelled");
  const i = Q(r.rawId);
  e.onCredentialCreated?.(i);
  const o = Kv(r), a = n ? { challenge_id: n, credential: o } : o, s = typeof r.getClientExtensionResults == "function" ? r.getClientExtensionResults() : void 0, c = s?.prf?.results?.first;
  if (c) {
    const d = ma(c, "passkey PRF output");
    if (d.byteLength === 0) throw new Vc(i);
    return { credentialId: i, authzRegistration: a, prfOutput: d, prfSalt: e.prfSalt };
  }
  if (s?.prf?.enabled === !1)
    throw new Vc(i);
  try {
    const d = await ia([{ credentialId: i, prfSalt: e.prfSalt }], e.rpId, e.abortSignal);
    return { credentialId: i, authzRegistration: a, prfOutput: d.prfOutput, prfSalt: d.prfSalt };
  } catch (d) {
    throw d instanceof Error && d.message === "passkey-prf-unavailable" ? new Vc(i) : (d instanceof Error && (d.createdCredentialId = i), d);
  }
}
const Xu = {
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
    "passkeyTwoKeys.replaceStep2RevokeLink": "Can't create a new one now? Revoke the old one first",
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
let Pd = "en";
function OI(e) {
  return e === "zh" ? "zh" : "en";
}
function RI(e) {
  const t = OI(e);
  return t === Pd ? !1 : (Pd = t, !0);
}
function ka() {
  return Pd;
}
function BI(e) {
  return typeof e == "string" && Object.hasOwn(Xu.en, e);
}
function ne(e, t = {}) {
  const n = Xu[Pd], r = Xu.en;
  return (n[e] ?? r[e] ?? e).replace(/\{\{(\w+)\}\}/g, (o, a) => String(t[a] ?? ""));
}
function KI(e) {
  return JSON.stringify(e ?? {});
}
function tw(e) {
  if (!e) return {};
  try {
    const t = JSON.parse(e);
    return typeof t == "object" && t !== null ? t : {};
  } catch {
    return {};
  }
}
function he(e, t, n) {
  e.dataset.i18nKey = t, e.dataset.i18nParams = KI(n), e.textContent = ne(t, n);
}
function Ke(e, t) {
  delete e.dataset.i18nKey, delete e.dataset.i18nParams, e.textContent = t;
}
function $I(e = document) {
  e.querySelectorAll("[data-i18n-key]").forEach((t) => {
    const n = t.dataset.i18nKey;
    n && (t.textContent = ne(n, tw(t.dataset.i18nParams)));
  }), e.querySelectorAll("[data-i18n-placeholder-key]").forEach((t) => {
    const n = t.dataset.i18nPlaceholderKey;
    n && (t.placeholder = ne(n, tw(t.dataset.i18nPlaceholderParams)));
  });
}
function jv(e) {
  return {
    title: "policyDowngrade.title",
    subtitle: { text: e.target.name },
    confirmLabel: "policyDowngrade.confirm",
    policyDowngrade: e
  };
}
function jn(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
function Jt(e, t, n = "mono") {
  const r = jn("div", "review-field"), i = jn("span", "review-label");
  he(i, e);
  const o = jn("div", "review-value"), a = jn("span", n === "word" ? "review-word" : "review-mono");
  return typeof t == "string" ? Ke(a, t) : he(a, t.key, t.params), o.append(a), r.append(i, o), r;
}
function kc(e, t) {
  const n = jn("p", t);
  return he(n, e), n;
}
function UI(e, t) {
  Ke(e, "");
  const { target: n } = t, r = jn("div", "review policy-downgrade-review");
  r.append(n.protection === "standard" ? kc("policyDowngrade.standardWarning", "review-warning") : kc("policyDowngrade.protectedNotice", "review-info"));
  const i = jn("div", "review-summary");
  i.append(
    Jt("policyDowngrade.setting", { key: "policyDowngrade.settingValue" }, "word"),
    Jt("policyDowngrade.key", n.name),
    Jt("policyDowngrade.tier", { key: n.protection === "standard" ? "policyDowngrade.standard" : "policyDowngrade.protected" }, "word")
  ), n.account !== null && i.append(
    Jt("policyDowngrade.account", n.accountName !== null ? { key: "policyDowngrade.accountNamed", params: { index: n.account, name: n.accountName } } : { key: "policyDowngrade.accountUnnamed", params: { index: n.account } }, "word"),
    Jt("policyDowngrade.appliesTo", { key: "policyDowngrade.appliesToValue" }, "word")
  ), r.append(i, kc("policyDowngrade.onlyPolicy", "confirmation-note"));
  const o = jn("details", "review-details"), a = jn("summary", "review-details-toggle");
  he(a, "policyDowngrade.details");
  const s = jn("div", "review-details-body"), c = [
    ["eth", "policyDowngrade.eth"],
    ["btc_legacy", "policyDowngrade.btcLegacy"],
    ["btc_segwit", "policyDowngrade.btcSegwit"],
    ["btc_taproot", "policyDowngrade.btcTaproot"],
    ["solana", "policyDowngrade.solana"]
  ];
  s.append(kc("policyDowngrade.serverFacts", "confirmation-note"));
  for (const [d, l] of c) {
    const u = n.addresses[d];
    u !== null ? s.append(Jt(l, u)) : n.signerKind === "hd-seed" && s.append(Jt(l, { key: "policyDowngrade.notUsed" }));
  }
  s.append(
    Jt("policyDowngrade.recordId", n.secretId),
    Jt("policyDowngrade.identity", n.identitySha256),
    Jt("policyDowngrade.revision", t.change.revision),
    Jt("policyDowngrade.expires", t.expiresAt),
    Jt("policyDowngrade.challengeId", t.challengeId)
  ), o.append(a, s), r.append(o), e.append(r);
}
const Vv = {
  sol: { symbol: "SOL", baseUnit: "lamports", decimals: 9 },
  eth: { symbol: "ETH", baseUnit: "wei", decimals: 18 },
  btc: { symbol: "BTC", baseUnit: "sats", decimals: 8 }
}, Kp = /^(?:0|[1-9][0-9]*)$/;
function Wv(e, t) {
  if (t === 0) return e;
  const n = e.padStart(t + 1, "0"), r = n.slice(-t).replace(/0+$/, "");
  return `${n.slice(0, -t)}${r ? `.${r}` : ""}`;
}
function nw(e, t, n) {
  const { symbol: r, baseUnit: i, decimals: o } = Vv[t];
  if (!Kp.test(e) || n === "base") return `${e} ${i}`;
  const a = `${Wv(e, o)} ${r}`;
  return n === "symbol" ? a : `${a} (${e} ${i})`;
}
const zI = 253402300799n;
function HI(e) {
  if (!Kp.test(e) || e.length > 12 || BigInt(e) > zI) return null;
  const t = new Date(Number(e) * 1e3).toISOString(), n = t.slice(17, 19);
  return `${t.slice(0, 10)} ${t.slice(11, 16)}${n === "00" ? "" : `:${n}`} UTC`;
}
const Cd = 8, Td = 6, rw = 28;
function iw(e, t) {
  if (!t || e.length <= Cd + Td + 2) {
    const r = _e("span", "review-mono");
    return Ke(r, e), r;
  }
  const n = _e("button", "review-mono review-elided");
  return n.type = "button", n.setAttribute("aria-expanded", "false"), n.title = e, Ke(n, `${e.slice(0, Cd)}…${e.slice(-Td)}`), n.addEventListener("click", () => {
    n.getAttribute("aria-expanded") !== "true" && (n.setAttribute("aria-expanded", "true"), Ke(n, e));
  }), n;
}
function _e(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
const LI = "http://www.w3.org/2000/svg";
function xc(e, t) {
  const n = document.createElementNS(LI, e);
  for (const [r, i] of Object.entries(t)) n.setAttribute(r, i);
  return n;
}
function ow() {
  const e = xc("svg", {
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
    xc("path", { d: "M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" }),
    xc("path", { d: "M12 9v4.5" }),
    xc("path", { d: "M12 17h.01" })
  ), e;
}
function NI(e) {
  if (!e.notes?.length) return null;
  const t = _e("span", "review-notes");
  for (const n of e.notes) {
    const r = _e("span", "review-note");
    typeof n == "string" ? he(r, n) : he(r, n.key, { count: n.count }), t.append(r);
  }
  return t;
}
function Xl(e, t = "review-label") {
  const n = _e(e.heading ? "p" : "span", t), r = {
    ...e.index === void 0 ? {} : { index: e.index },
    ...e.name === void 0 ? {} : { name: e.name }
  };
  return he(n, e.label, Object.keys(r).length > 0 ? r : void 0), n;
}
function MI(e, t) {
  const n = _e("button", "review-copy");
  return n.type = "button", he(n, "review.copy"), n.addEventListener("click", () => {
    const r = () => {
      window.getSelection()?.selectAllChildren(e), he(n, "review.copySelected");
    };
    let i;
    try {
      i = navigator.clipboard.writeText(t);
    } catch {
      r();
      return;
    }
    i.then(() => he(n, "review.copied"), r);
  }), n;
}
function _c(e, t = !1) {
  if (e.heading) return Xl(e, "review-subheading");
  const n = _e("div", e.raw ? "review-field review-field-raw" : "review-field"), r = NI(e);
  if (e.raw) {
    const c = _e("div", "review-raw-head"), d = _e("pre", "review-raw");
    return Ke(d, e.value), c.append(Xl(e)), r && c.append(r), c.append(MI(d, e.value)), n.append(c, d), n;
  }
  const i = _e("div", "review-value"), o = e.decimals !== void 0 && Kp.test(e.value) ? Wv(e.value, e.decimals) : null, a = e.time ? HI(e.value) : null, s = t && e.shownAs ? 0 : e.native ? nw(e.value, e.native, e.unit).length : o !== null || e.time ? rw + 1 : t && e.elide && e.value.length > Cd + Td + 2 ? Cd + Td + 1 : e.value.length;
  if (t && e.to === void 0 && s + (e.secondary?.length ?? 0) <= rw && n.classList.add("review-field-inline"), t && e.shownAs) {
    const c = _e("span", "review-word");
    he(c, e.shownAs), i.append(c);
  } else if (e.native) {
    const c = _e("span", "review-mono");
    Ke(c, nw(e.value, e.native, e.unit)), i.append(c);
  } else if (o !== null) {
    const c = _e("span", "review-mono");
    Ke(c, o);
    const d = _e("span", "review-exact");
    he(d, "review.amount.baseUnitsDecimals", { value: e.value, count: e.decimals }), i.append(c, d);
  } else if (e.time) {
    const c = _e("span", "review-mono");
    Ke(c, a ?? e.value);
    const d = _e("span", "review-exact");
    a === null ? he(d, "review.time.noDate") : he(d, "review.time.raw", { value: e.value }), i.append(c, d);
  } else
    i.append(iw(e.value, t && e.elide === !0));
  if (e.secondary !== void 0) {
    const c = _e("span", "review-mono review-secondary");
    Ke(c, e.secondary), i.append(c);
  }
  if (e.to !== void 0) {
    const c = _e("span", "review-arrow");
    Ke(c, "→"), i.append(c, iw(e.to, t));
  }
  return r && i.append(r), n.append(Xl(e), i), n;
}
function aw(e, t, n) {
  const r = _e("section", "review-group"), i = _e("h2", "review-group-title");
  return he(i, e, t === void 0 ? void 0 : { index: t }), r.append(i, ...n), r;
}
function DI(e, t, n = {}) {
  Ke(e, "");
  const r = _e("div", "review"), i = _e("div", "review-heading"), o = _e("p", "review-kind");
  if (he(o, t.kind), i.append(o), n.session) {
    const l = _e("p", "review-session"), u = _e("span", "review-session-label");
    he(u, "context.session");
    const f = _e("span", "review-session-value");
    Ke(f, n.session), l.append(u, f), i.append(l);
  }
  r.append(i);
  for (const l of t.warnings ?? []) {
    const u = _e("p", "review-warning"), f = _e("span", "review-warning-text");
    he(f, l), u.append(ow(), f), r.append(u);
  }
  if (t.undecoded) {
    const l = _e("p", "review-notice"), u = _e("span", "review-notice-text");
    he(u, "sign.blindNotice"), l.append(ow(), u), r.append(l);
  }
  const a = _e("div", "review-summary");
  a.append(...t.summary.map((l) => _c(l, !0)), _c(t.signer, !0)), r.append(a);
  const s = _e("details", "review-details"), c = _e("summary", "review-details-toggle");
  he(c, "review.details");
  const d = _e("div", "review-details-body");
  t.details.forEach((l, u) => {
    const f = l.fields.map((p) => _c(p));
    d.append(aw(l.title, l.index, u === 0 ? [_c(t.signer), ...f] : f));
  }), n.rows && d.append(aw("review.group.request", void 0, [n.rows])), s.append(c, d), r.append(s), e.append(r);
}
function ut(e) {
  throw new Error(`signing review is malformed: ${e}`);
}
function Od(e, t, n) {
  (typeof e != "object" || e === null || Array.isArray(e)) && ut(`${n} must be an object`);
  const r = e;
  for (const i of Object.keys(r)) t.includes(i) || ut(`${n}.${i} is not a review field`);
  return r;
}
function Di(e, t, n) {
  return (!BI(e) || !e.startsWith(`${t}.`)) && ut(`${n} must be a ${t} translation key`), e;
}
function Ju(e, t) {
  if (e !== void 0)
    return (typeof e != "number" || !Number.isSafeInteger(e) || e < 0) && ut(`${t} must be a non-negative integer`), e;
}
function za(e, t) {
  return Array.isArray(e) || ut(`${t} must be a list`), e;
}
const FI = 4096, jI = /^[A-Za-z_][A-Za-z0-9_]{0,63} \([a-z][a-z0-9[\]]{0,31}\)$/;
function Jl(e, t) {
  const n = Od(e, ["label", "index", "name", "value", "native", "unit", "decimals", "time", "to", "secondary", "elide", "shownAs", "notes", "raw", "heading"], t), r = Ju(n.index, `${t}.index`);
  n.name !== void 0 && (typeof n.name != "string" || (n.label === "review.field.typedField" ? n.name.length > FI : !jI.test(n.name))) && ut(`${t}.name is not a valid field name`), typeof n.value != "string" && ut(`${t}.value must be a string`), n.native !== void 0 && !Object.hasOwn(Vv, n.native) && ut(`${t}.native is not a native currency`), n.unit !== void 0 && (n.native === void 0 || n.unit !== "symbol" && n.unit !== "base") && ut(`${t}.unit is not a unit of its currency`), n.decimals !== void 0 && (typeof n.decimals != "number" || !Number.isInteger(n.decimals) || n.decimals < 0 || n.decimals > 255 || n.native !== void 0) && ut(`${t}.decimals must be an encoded decimal count`), n.time !== void 0 && (n.time !== "unix-seconds" || n.native !== void 0 || n.decimals !== void 0) && ut(`${t}.time is not a time form`), n.to !== void 0 && typeof n.to != "string" && ut(`${t}.to must be a string`), n.secondary !== void 0 && typeof n.secondary != "string" && ut(`${t}.secondary must be a string`), n.elide !== void 0 && typeof n.elide != "boolean" && ut(`${t}.elide must be a boolean`);
  const i = n.shownAs === void 0 ? void 0 : Di(n.shownAs, "review.value", `${t}.shownAs`);
  n.raw !== void 0 && typeof n.raw != "boolean" && ut(`${t}.raw must be a boolean`), n.heading !== void 0 && typeof n.heading != "boolean" && ut(`${t}.heading must be a boolean`), n.heading && (n.value !== "" || n.native !== void 0 || n.decimals !== void 0 || n.time !== void 0 || n.notes !== void 0 || n.raw !== void 0 || n.to !== void 0 || n.secondary !== void 0 || n.elide !== void 0 || i !== void 0) && ut(`${t} is a heading and cannot carry a value`);
  const o = n.notes === void 0 ? void 0 : za(n.notes, `${t}.notes`).map((a, s) => {
    const c = `${t}.notes[${s}]`;
    if (typeof a == "string") return Di(a, "review.note", c);
    const d = Od(a, ["key", "count"], c), l = Ju(d.count, `${c}.count`);
    return l === void 0 && ut(`${c}.count is required`), { key: Di(d.key, "review.note", `${c}.key`), count: l };
  });
  return {
    label: Di(n.label, "review.field", `${t}.label`),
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
function qv(e) {
  const t = Od(e, ["kind", "signer", "summary", "undecoded", "warnings", "details"], "review");
  typeof t.undecoded != "boolean" && ut("review.undecoded must be a boolean");
  const n = t.warnings === void 0 ? void 0 : za(t.warnings, "review.warnings").map((r, i) => Di(r, "review.warning", `review.warnings[${i}]`));
  return {
    kind: Di(t.kind, "review.kind", "review.kind"),
    signer: Jl(t.signer, "review.signer"),
    summary: za(t.summary, "review.summary").map((r, i) => Jl(r, `review.summary[${i}]`)),
    undecoded: t.undecoded,
    ...n === void 0 ? {} : { warnings: n },
    details: za(t.details, "review.details").map((r, i) => {
      const o = `review.details[${i}]`, a = Od(r, ["title", "index", "fields"], o), s = Ju(a.index, `${o}.index`);
      return {
        title: Di(a.title, "review.group", `${o}.title`),
        ...s === void 0 ? {} : { index: s },
        fields: za(a.fields, `${o}.fields`).map((c, d) => Jl(c, `${o}.fields[${d}]`))
      };
    })
  };
}
function Gv(e, t = {}) {
  return {
    title: "standardReveal.title",
    subtitle: { text: "" },
    confirmLabel: "standardReveal.confirm",
    standardReveal: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function VI(e, t) {
  Ke(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  if (r.className = "compact-secret-name", Ke(r, t.target.name), n.append(r), t.target.fields.length > 1 || t.target.fields.length === 1 && t.target.fields[0] !== "value") {
    const o = document.createElement("div");
    o.className = "compact-fields";
    for (const a of t.target.fields) {
      const s = document.createElement("span");
      s.className = "compact-field-chip", Ke(s, a), o.append(s);
    }
    n.append(o);
  }
  e.append(n);
}
function Zv(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgrade: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function WI(e, t) {
  Ke(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  r.className = "compact-secret-name", Ke(r, t.target.name), n.append(r);
  const i = t.target.fields.length, o = document.createElement("div");
  o.className = "compact-fields";
  const a = document.createElement("span");
  a.className = "compact-field-chip", he(a, i === 1 ? "standardUpgrade.fieldCountOne" : "standardUpgrade.fieldCountMany", { count: i }), o.append(a), n.append(o), e.append(n);
}
function hn(e) {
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
const qI = 512, Yv = "avibe-vault-signed-context-replay:v2", GI = "avibe-vault-signed-context-replay:v2", ZI = "avibe-vault-signed-context-replay:v2", Sn = /* @__PURE__ */ new Map();
let sw = !1, Ha = null;
function gn(e) {
  return typeof e == "object" && e !== null;
}
function gr(e, t) {
  if (typeof e != "string" || e.length === 0) throw new h("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function Pa(e, t) {
  if (e !== void 0) {
    if (typeof e != "string") throw new h("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function Ql(e, t) {
  if (e !== void 0) {
    if (!Array.isArray(e) || !e.every((n) => typeof n == "string"))
      throw new h("invalid_payload", `${t} must be a string array`);
    return e;
  }
}
function YI(e, t) {
  if (e !== "static" && e !== "keypair") throw new h("invalid_payload", `${t} must be static or keypair`);
  return e;
}
function XI(e) {
  if (e !== "agent-deliver" && e !== "sign" && e !== "reveal")
    throw new h("invalid_payload", "context purpose is invalid");
  return e;
}
function Qu(e, t) {
  if (typeof e != "number" || !Number.isSafeInteger(e) || e < 0)
    throw new h("invalid_payload", `${t} must be a non-negative integer`);
  return e;
}
function JI(e, t) {
  if (!Array.isArray(e) || e.length < 16 || e.length > 128 || !e.every((n) => Number.isInteger(n) && n >= 0 && n <= 255))
    throw new h("invalid_payload", `${t} must contain 16..128 byte integers`);
  return e;
}
function $p(e, t) {
  if (!gn(e)) throw new h(t, "agent delivery context.release must be an object");
  return {
    name: gr(e.name, "context.release.name"),
    ttlSecs: Qu(e.ttlSecs, "context.release.ttlSecs"),
    approvalNonce: JI(e.approvalNonce, "context.release.approvalNonce"),
    approvalExpiresAtUnix: Qu(e.approvalExpiresAtUnix, "context.release.approvalExpiresAtUnix"),
    operationHash: gr(e.operationHash, "context.release.operationHash")
  };
}
function se(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(se).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${se(t[n])}`).join(",")}}`;
}
function Up(e) {
  const t = gn(e) ? e : null;
  if (!t) throw new h("invalid_payload", "context must be an object");
  if (t.v !== 2) throw new h("invalid_payload", "context version must be 2");
  const n = XI(t.purpose);
  gr(t.requestId, "context.requestId"), t.grantId !== void 0 && Pa(t.grantId, "context.grantId");
  const r = gn(t.display) ? t.display : null;
  if (!r) throw new h("invalid_payload", "context.display must be an object");
  if (!Array.isArray(r.secrets) || r.secrets.length === 0)
    throw new h("invalid_payload", "context.display.secrets must be a non-empty array");
  r.secrets.forEach((c, d) => {
    if (!gn(c)) throw new h("invalid_payload", `context.display.secrets[${d}] must be an object`);
    gr(c.name, `context.display.secrets[${d}].name`), YI(c.kind, `context.display.secrets[${d}].kind`);
  }), r.sessionLabel !== void 0 && Pa(r.sessionLabel, "context.display.sessionLabel"), r.command !== void 0 && Pa(r.command, "context.display.command"), r.egress !== void 0 && Pa(r.egress, "context.display.egress");
  const i = r.source;
  if (i !== void 0) {
    if (!gn(i)) throw new h("invalid_payload", "context.display.source must be an object");
    i.env !== void 0 && Ql(i.env, "context.display.source.env"), i.tags !== void 0 && Ql(i.tags, "context.display.source.tags"), i.skills !== void 0 && Ql(i.skills, "context.display.source.skills");
  }
  r.grantTtlSeconds !== void 0 && Qu(r.grantTtlSeconds, "context.display.grantTtlSeconds");
  const o = gn(t.signature) ? t.signature : null;
  if (!o) throw new h("invalid_payload", "context.signature must be an object");
  if (o.alg !== "ed25519") throw new h("invalid_payload", "context signature alg must be ed25519");
  gr(o.keyId, "context.signature.keyId"), gr(o.value, "context.signature.value");
  const a = t.agent;
  if (a !== void 0) {
    if (!gn(a)) throw new h("invalid_payload", "context.agent must be an object");
    const c = gn(a.publicKey) ? a.publicKey : null;
    if (!c) throw new h("invalid_payload", "context.agent.publicKey must be an object");
    gr(c.public_key, "context.agent.publicKey.public_key"), c.fingerprint !== void 0 && Pa(c.fingerprint, "context.agent.publicKey.fingerprint"), gr(a.fingerprint, "context.agent.fingerprint");
  }
  const s = t.release;
  if (n === "agent-deliver") {
    const c = $p(s, "invalid_payload");
    if (r.grantTtlSeconds === void 0)
      throw new h("invalid_payload", "agent delivery context must display its release TTL");
    if (r.grantTtlSeconds !== c.ttlSecs)
      throw new h("invalid_payload", "signed release TTL does not match display TTL");
  } else if (s !== void 0 && !gn(s))
    throw new h("invalid_payload", "context.release must be an object");
  return gr(t.expiresAt, "context.expiresAt"), t;
}
function ml(e) {
  const { signature: t, ...n } = e;
  return se(n);
}
function zp(e) {
  if (e.context.purpose !== e.expectedPurpose)
    throw new h("invalid_context", `${e.expectedPurpose} context has the wrong purpose`);
  if (!e.context.display.secrets.some(
    (n) => n.name === e.secret.name && n.kind === e.secret.kind
  )) {
    const n = e.secret.kind === "keypair" ? "key" : "secret";
    throw new h("invalid_context", `${e.expectedPurpose} context does not cover the requested ${n}`);
  }
}
function Rd(e) {
  if (e.expectedPurpose && e.context.purpose !== e.expectedPurpose)
    throw new h("invalid_context", "signed context purpose does not match operation");
  const t = e.now ?? Date.now(), n = Date.parse(e.context.expiresAt);
  if (!Number.isFinite(n) || n <= t)
    throw new h("context_expired", "signed context is expired", !0);
  if (!fv({
    rootMetadata: e.rootMetadata,
    keyId: e.context.signature.keyId,
    signature: e.context.signature.value,
    message: ml(e.context)
  })) throw new h("invalid_context_signature", "signed context signature is invalid");
  if (e.context.purpose === "agent-deliver" && $p(e.context.release, "invalid_context").approvalExpiresAtUnix * 1e3 <= t)
    throw new h("context_expired", "signed release approval is expired", !0);
}
function Hp(e) {
  for (const [t, n] of Sn)
    n <= e && Sn.delete(t);
}
function QI() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function oa() {
  return typeof window < "u";
}
function Lp() {
  return new h("context_replay_state_unavailable", "signed context replay state is unavailable", !0);
}
function Xv(e) {
  const t = QI();
  if (!t && e && oa()) throw Lp();
  return t;
}
function Jv(e, t) {
  const n = /* @__PURE__ */ new Map();
  if (!gn(e) || e.version !== 2 || !Array.isArray(e.entries)) return n;
  for (const r of e.entries) {
    if (!Array.isArray(r) || r.length !== 2) continue;
    const [i, o] = r;
    typeof i != "string" || i.length === 0 || typeof o != "number" || !Number.isFinite(o) || o > t && n.set(i, Math.max(n.get(i) ?? 0, o));
  }
  return n;
}
function Np(e = Date.now(), t = !1) {
  Hp(e);
  const n = Xv(t);
  if (n)
    try {
      n.setItem(Yv, JSON.stringify({ version: 2, entries: [...Sn] }));
    } catch {
      if (t && oa()) throw Lp();
    }
}
function Qv(e, t = Date.now(), n = !0) {
  for (const [r, i] of e)
    i > t && Sn.set(r, Math.max(Sn.get(r) ?? 0, i));
  n && Np(t);
}
function Mp() {
  if (!(Ha || typeof BroadcastChannel > "u"))
    try {
      Ha = new BroadcastChannel(GI), Ha.addEventListener("message", (e) => {
        const t = gn(e.data) ? e.data : null;
        !t || t.type !== "signed-context-consumed" || Qv(Jv({ version: 2, entries: t.entries }, Date.now()));
      });
    } catch {
      Ha = null;
    }
}
function eP(e = Date.now()) {
  sw || (Mp(), e0(e, oa()), sw = !0);
}
function e0(e = Date.now(), t = !1) {
  Mp();
  const n = Xv(t);
  if (n)
    try {
      Qv(Jv(JSON.parse(n.getItem(Yv) ?? "null"), e), e, !1), Hp(e);
    } catch {
      if (t && oa()) throw Lp();
      Np(e);
    }
}
function tP(e) {
  Mp();
  try {
    Ha?.postMessage({ type: "signed-context-consumed", entries: e });
  } catch {
  }
}
function nP() {
  const t = globalThis.navigator?.locks;
  return !t || typeof t != "object" || typeof t.request != "function" ? null : t;
}
async function rP(e) {
  const t = nP();
  if (t) return await t.request(ZI, { mode: "exclusive" }, e);
  if (typeof window < "u")
    throw new h("context_replay_lock_unavailable", "signed context replay lock is unavailable", !0);
  return await e();
}
function t0(e, t) {
  eP(t);
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const i = Date.parse(r.expiresAt);
    if (!Number.isFinite(i) || i <= t)
      throw new h("context_expired", "signed context is expired", !0);
    n.set(r.requestId, Math.max(n.get(r.requestId) ?? 0, i));
  }
  Hp(t);
  for (const r of n.keys())
    if (Sn.has(r))
      throw new h("context_replayed", "signed context requestId was already used", !0);
  if (Sn.size + n.size > qI)
    throw new h("context_replay_cache_full", "signed context replay cache is full", !0);
  return n;
}
function aa(e, t = Date.now()) {
  t0(e, t);
}
async function ks(e, t = Date.now()) {
  const n = [...e];
  await rP(() => {
    e0(t, oa());
    const r = t0(n, t), i = /* @__PURE__ */ new Map();
    for (const o of r.keys()) i.set(o, Sn.get(o));
    for (const [o, a] of r) Sn.set(o, a);
    try {
      Np(t, oa());
    } catch (o) {
      for (const [a, s] of i)
        s === void 0 ? Sn.delete(a) : Sn.set(a, s);
      throw o;
    }
    tP([...r]);
  });
}
async function iP(e, t) {
  if (e.purpose !== "agent-deliver") throw new h("invalid_context", "context is not an agent delivery");
  if (!e.grantId) throw new h("invalid_context", "agent delivery context is missing grantId");
  const n = $p(e.release, "invalid_context");
  if (n.name !== t) throw new h("invalid_context", "signed release name does not match release item");
  if (e.display.grantTtlSeconds === void 0 || e.display.grantTtlSeconds !== n.ttlSecs)
    throw new h("invalid_context", "signed release TTL does not match display TTL");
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
function oP(e) {
  if (!e.agent) throw new h("invalid_context", "agent delivery context is missing agent key");
  if (e.agent.publicKey.fingerprint && e.agent.publicKey.fingerprint !== e.agent.fingerprint)
    throw new h("invalid_context", "agent public key fingerprint mismatch");
  return { ...e.agent.publicKey, fingerprint: e.agent.fingerprint };
}
async function aP(e) {
  const t = e.map((n) => ml(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(se(t))));
}
function cw(e) {
  return se(e.display);
}
function Dp(e, t) {
  try {
    const n = Gb(e.context.release?.derivation), r = t.accounts[n.account], i = n.chain === "bitcoin" ? n.address_type : void 0, o = i === "p2pkh" ? r.bitcoin_p2pkh : i === "p2wpkh" ? r.bitcoin_p2wpkh : r[n.chain], a = e.signingContext.kind, s = i === "p2tr" ? e.scheme === "schnorr-secp256k1-bip341-keypath" && a === "bitcoin-taproot-keypath-v1" : e.scheme === "ecdsa-secp256k1-der" && a === (i === "p2pkh" ? "bitcoin-p2pkh-v1" : "bitcoin-p2wpkh-v1");
    if (n.chain === "bitcoin" ? !s : n.chain === "solana" ? e.scheme !== "ed25519" || a !== "solana-transaction-v1" : e.scheme !== "ecdsa-secp256k1-recoverable" || a !== "evm-transaction" && a !== "eip-712-typed-data") throw new Error("protected HD chain/scheme/context mismatch");
    const c = e.context.release?.signingKey;
    if (!c || typeof c != "object" || Array.isArray(c)) throw new Error("missing protected HD signing key binding");
    const d = c;
    if (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || d.public_key !== o || e.context.release?.publicKey !== o || typeof d.envelope_sha256 != "string" || !/^[0-9a-f]{64}$/.test(d.envelope_sha256) || d.envelope_sha256 !== lp(e.material.envelope)) throw new Error("protected HD signing identity mismatch");
    return {
      selection: n,
      publicKey: o,
      path: cs(n.chain, n.account, i),
      ...i && i !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: r.bitcoin_p2pkh, p2wpkh: r.bitcoin_p2wpkh, p2tr: r.bitcoin } } : {}
    };
  } catch {
    throw new h("invalid_sign_binding", "protected HD signing requires the exact signed selection/key/envelope binding");
  }
}
async function bl(e, t) {
  if (e.context.kind !== "hd-seed") throw new Error("protected HD custody requires HD metadata");
  const n = await an(e.sealed, e.vmk, e.context);
  let r;
  try {
    return r = Yb(n), My(r, e.identity.selection, (i) => {
      const o = J(e.identity.selection.chain === "solana" ? Kt.getPublicKey(i) : Ie.getPublicKey(i, !0));
      if (o !== e.identity.publicKey) throw new h("invalid_sign_binding", "protected HD seed does not match the selected authenticated public key");
      const a = e.identity.selection, s = e.identity.bitcoinReturnKeys;
      if (a.chain === "bitcoin" && a.address_type !== "p2tr") {
        if (!s || s[a.address_type] !== o) throw new h("invalid_sign_binding", "protected HD Bitcoin return identity is missing");
        for (const c of ["p2pkh", "p2wpkh", "p2tr"])
          c !== a.address_type && My(r, { chain: "bitcoin", account: a.account, address_type: c }, (d) => {
            if (J(Ie.getPublicKey(d, !0)) !== s[c]) throw new h("invalid_sign_binding", "protected HD seed does not match an authenticated Bitcoin sibling point");
          });
      }
      return t(i);
    });
  } finally {
    n.fill(0), r?.fill(0);
  }
}
async function sP(e) {
  return bl(e, (t) => e.payload.kind === "message" ? _d(t, e.payload.messageHex) : ms(t, e.payload.digest, e.request.scheme));
}
const dw = "vault-standard-upgrade-key", cP = `avibe:vault:standard-upgrade-key:v1
`, lw = "vault-standard-upgrade-key-verify", dP = "avibe:vault-standard-upgrade:key-proof:v1\0", Fi = 131072, lP = 300 * 1e3, ef = /^[A-Za-z0-9_-]{1,80}$/, xs = /^[0-9a-f]{64}$/, uP = /^(02|03)[0-9a-f]{64}$/, fP = /^[0-9a-f]{64}$/, pP = /[\u0000-\u001f\u007f]/, Za = /^[A-Za-z_][A-Za-z0-9_]*$/, hP = /^hd:([0-9]|1[0-9]):(evm|btc:p2pkh|btc:p2wpkh|btc:p2tr|solana)$/;
let Ne = null;
const sa = /* @__PURE__ */ new Map();
let vi = 0;
function Pi(e) {
  if (!e.controller.signal.aborted) return;
  const t = e.controller.signal.reason;
  throw t instanceof h ? t : new h("authorization_cancelled", "upgrade key session cancelled", !0);
}
function cn(e, t = "upgrade key session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new h("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    Ne === e && (Ne = null), sa.get(e.id) === e && sa.delete(e.id);
  }
}
function Fp(e = "upgrade key session cancelled") {
  for (const t of [...sa.values()])
    cn(t, e);
}
yl((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    let n = !1;
    Ne && (Ne.unlockingWrapMeta === null || !mi(Ne.unlockingWrapMeta, e.wrapMeta)) && (n = !0, cn(Ne, "vault root changed"));
    for (const r of [...sa.values()])
      (!r.authorized || !mi(r.authorized.wrapMeta, e.wrapMeta)) && (n = !0, cn(r, "vault root changed"));
    n && (vi += 1);
    return;
  }
  vi += 1;
  const t = e.kind === "unload" ? "sandbox unloaded" : "vault locked";
  Ne && cn(Ne, t), Fp(t);
});
function re(e) {
  throw new h("standard_upgrade_context_invalid", e);
}
function bt(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && re(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && re(`${n} has missing or unknown fields`), r;
}
function Ya(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || pP.test(e)) && re(`${t} must be a valid nonempty label`), e;
}
function kn(e, t) {
  return (typeof e != "string" || !ef.test(e)) && re(`${t} is not a valid ID`), e;
}
function xn(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && re("noncanonical base64");
  const r = q(e);
  return (r.length < t || r.length > n || Q(r) !== e) && re("base64 length or padding is invalid"), r;
}
function tf(e) {
  return Q(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function Xa(e, t) {
  return (typeof e != "string" || !uP.test(e)) && re(`${t} must be 66 lowercase hex compressed secp256k1`), Ie.utils.isValidPublicKey(Qe(e)) || re(`${t} is not a valid secp256k1 point`), e;
}
function Bd(e, t) {
  return (typeof e != "string" || !fP.test(e)) && re(`${t} must be 64 lowercase hex ed25519`), Kt.utils.isValidPublicKey(Qe(e), !1) || re(`${t} is not a valid ed25519 point`), e;
}
function n0(e) {
  const t = Ya(e, "expiresAt", 32), n = Date.parse(t);
  return (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(t) || !Number.isFinite(n) || new Date(n).toISOString() !== t) && re("upgrade expiry must be an exact UTC millisecond date"), t;
}
function br(e, t) {
  const n = t.length;
  e.push(n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255);
  for (let r = 0; r < n; r += 1) e.push(t[r]);
}
function r0(e) {
  const t = new TextEncoder(), n = [];
  return br(n, t.encode(e.ciphertext)), br(n, t.encode(e.nonce)), br(n, t.encode(e.wrap_meta)), J(le(new Uint8Array(n)));
}
function yP(e) {
  return e === "local:secp256k1:ecdsa" || e === "local:secp256k1:taproot" || e === "local:ed25519" || e === "hd:0:evm" || e === "hd:0:btc:p2pkh" || e === "hd:0:btc:p2wpkh" || e === "hd:0:btc:p2tr" || e === "hd:0:solana" ? !0 : !!/^hd:([1-9]|1[0-9]):(evm|btc:p2tr|solana)$/.exec(e);
}
function wP(e) {
  if (e.mode === "keypair-secp256k1") {
    const n = ui(Xa(e.expectedPublicKey, "context.expectedPublicKey"));
    return { eth: n.eth, btc_taproot: n.btc_taproot };
  }
  if (e.mode === "keypair-ed25519")
    return { solana: Sd(Bd(e.expectedPublicKey, "context.expectedPublicKey")) };
  (!e.expectedAccounts || e.expectedAccounts.length !== Tr) && re("context.expectedAccounts must have 20 accounts");
  const t = cl(e.expectedAccounts[0]);
  return { eth: t.eth, btc_taproot: t.btc_taproot, solana: t.solana };
}
function i0(e, t) {
  const n = Ut(e);
  if (q(e.nonce).length !== 12)
    throw new h("upgrade_self_verify_failed", "staged envelope nonce must be 12 bytes");
  const i = q(e.ciphertext);
  if (i.length < 16)
    throw new h("upgrade_self_verify_failed", "staged envelope ciphertext is too short");
  const o = Bn(t.name, n.recordMetadata);
  if (t.mode === "keypair-secp256k1") {
    if (o.kind !== "keypair" || o.curve && o.curve !== "secp256k1")
      throw new h("upgrade_self_verify_failed", "staged envelope metadata is not a secp256k1 keypair");
    if (o.publicKey !== t.expectedPublicKey)
      throw new h("upgrade_self_verify_failed", "staged envelope secp256k1 public key mismatch");
    return n;
  }
  if (t.mode === "keypair-ed25519") {
    if (o.kind !== "keypair" || o.curve !== "ed25519")
      throw new h("upgrade_self_verify_failed", "staged envelope metadata is not an ed25519 keypair");
    if (o.publicKey !== t.expectedPublicKey)
      throw new h("upgrade_self_verify_failed", "staged envelope ed25519 public key mismatch");
    return n;
  }
  if (o.kind !== "hd-seed" || !t.expectedAccounts)
    throw new h("upgrade_self_verify_failed", "staged envelope metadata is not an HD wallet");
  if (i.length !== 112)
    throw new h("upgrade_self_verify_failed", "staged seed-only HD ciphertext must be exactly 112 bytes");
  const a = lo(n.recordMetadata);
  for (let s = 0; s < Tr; s += 1) {
    const c = a.accounts[s], d = t.expectedAccounts[s];
    if (c.evm !== d.evm || c.bitcoin !== d.bitcoin || c.bitcoin_p2pkh !== d.bitcoin_p2pkh || c.bitcoin_p2wpkh !== d.bitcoin_p2wpkh || c.solana !== d.solana)
      throw new h("upgrade_self_verify_failed", `staged envelope HD metadata disagrees at account ${s}`);
  }
  return n;
}
function eu(e) {
  ef.test(e.verifyChallengeId) || re("invalid verifyChallengeId for proof message"), ef.test(e.secretId) || re("invalid secretId for proof message"), Za.test(e.name) || re("invalid secret name for proof message"), xs.test(e.proofNonceHex) || re("invalid proofNonce for proof message"), xs.test(e.actualEnvelopeSha256Hex) || re("invalid envelope digest for proof message"), yP(e.slot) || re("invalid slot for proof message");
  const t = new TextEncoder(), n = t.encode(dP), r = Array.from(n);
  return br(r, t.encode(e.verifyChallengeId)), br(r, t.encode(e.secretId)), br(r, t.encode(e.name)), br(r, Qe(e.proofNonceHex)), br(r, Qe(e.actualEnvelopeSha256Hex)), br(r, t.encode(e.slot)), new Uint8Array(r);
}
function gP(e, t) {
  if (e === "keypair-secp256k1") return ["local:secp256k1:ecdsa", "local:secp256k1:taproot"];
  if (e === "keypair-ed25519") return ["local:ed25519"];
  const n = t ?? 1;
  (!Number.isInteger(n) || n < 1 || n > Tr) && re("enabledAccountCount must be an integer between 1 and 20");
  const r = ["hd:0:evm", "hd:0:btc:p2pkh", "hd:0:btc:p2wpkh", "hd:0:btc:p2tr", "hd:0:solana"];
  if (n > 1) {
    const i = n - 1;
    r.push(`hd:${i}:evm`, `hd:${i}:btc:p2tr`, `hd:${i}:solana`);
  }
  return r;
}
function mP(e) {
  return cP + se(e);
}
function jp(e) {
  return le(new TextEncoder().encode(mP(e)));
}
function wt(e, t = Date.now(), n = 15e4) {
  const r = Date.parse(e) - t;
  if (Number.isFinite(r) || re("invalid upgrade expiry"), r <= 0) throw new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (r > n) throw new h("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return r;
}
function o0(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > Fi) && re("upgrade key context exceeds its size bound"), hn(e);
    const i = bt(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== dw) && re("unsupported upgrade key context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && re("upgrade origin or RP does not match this sandbox");
    const o = n0(i.expiresAt);
    xn(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !xs.test(i.recipientPublicKeySha256)) && re("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const a = i.target;
    (!a || typeof a != "object" || Array.isArray(a)) && re("target must be an object");
    const s = a.mode;
    let c;
    if (s === "keypair-secp256k1") {
      const p = bt(a, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target"), y = kn(p.secretId, "target.secretId"), g = Ya(p.name, "target.name", 256);
      Za.test(g) || re("target.name must be a valid vault secret name");
      const w = Xa(p.expectedPublicKey, "target.expectedPublicKey"), m = ui(w);
      (!m.eth || !m.btc_legacy || !m.btc_segwit || !m.btc_taproot) && re("derived secp256k1 addresses are incomplete");
      const v = bt(p.addresses, ["eth", "btc_legacy", "btc_segwit", "btc_taproot"], "target.addresses");
      (v.eth !== m.eth || v.btc_legacy !== m.btc_legacy || v.btc_segwit !== m.btc_segwit || v.btc_taproot !== m.btc_taproot) && re("target.addresses disagree with derived secp256k1 addresses"), c = {
        secretId: y,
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
      const p = bt(a, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target"), y = kn(p.secretId, "target.secretId"), g = Ya(p.name, "target.name", 256);
      Za.test(g) || re("target.name must be a valid vault secret name");
      const w = Bd(p.expectedPublicKey, "target.expectedPublicKey"), m = Sd(w);
      bt(p.addresses, ["solana"], "target.addresses").solana !== m && re("target.addresses.solana disagrees with derived ed25519 address"), c = { secretId: y, name: g, mode: s, expectedPublicKey: w, addresses: { solana: m } };
    } else if (s === "hd-seed") {
      const p = bt(
        a,
        ["secretId", "name", "mode", "enabledAccountCount", "expectedAccount0", "account0Addresses"],
        "target"
      ), y = kn(p.secretId, "target.secretId"), g = Ya(p.name, "target.name", 256);
      Za.test(g) || re("target.name must be a valid vault secret name"), (typeof p.enabledAccountCount != "number" || !Number.isInteger(p.enabledAccountCount) || p.enabledAccountCount < 1 || p.enabledAccountCount > Tr) && re("target.enabledAccountCount must be an integer 1..20");
      const w = bt(p.expectedAccount0, ["evm", "bitcoin", "solana"], "target.expectedAccount0"), m = Xa(w.evm, "target.expectedAccount0.evm"), v = Xa(w.bitcoin, "target.expectedAccount0.bitcoin"), x = Bd(w.solana, "target.expectedAccount0.solana"), b = ui(m).eth, k = ui(v).btc_taproot;
      (!b || !k) && re("derived account-0 addresses are incomplete");
      const R = Sd(x), K = bt(p.account0Addresses, ["eth", "btc_taproot", "solana"], "target.account0Addresses");
      (K.eth !== b || K.btc_taproot !== k || K.solana !== R) && re("target.account0Addresses disagree with derived account-0 addresses"), c = {
        secretId: y,
        name: g,
        mode: s,
        enabledAccountCount: p.enabledAccountCount,
        expectedAccount0: { evm: m, bitcoin: v, solana: x },
        account0Addresses: { eth: b, btc_taproot: k, solana: R }
      };
    } else
      re("unsupported upgrade key mode");
    (!Array.isArray(i.factors) || i.factors.length === 0) && re("upgrade factors must be nonempty");
    const d = /* @__PURE__ */ new Set();
    let l = "";
    const u = i.factors.map((p) => {
      const y = bt(p, ["factorId", "credentialId"], "factor"), g = kn(y.factorId, "factorId");
      xn(y.credentialId, 1, 1023);
      const w = y.credentialId;
      return (g <= l || d.has(w)) && re("upgrade factors must have unique credentials and sorted unique IDs"), l = g, d.add(w), { factorId: g, credentialId: w };
    }), f = {
      v: 1,
      purpose: dw,
      challengeId: kn(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: c,
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: u
    };
    return new TextEncoder().encode(se(f)).length > Fi && re("upgrade key context exceeds its UTF-8 size bound"), wt(f.expiresAt, n), f;
  } catch (r) {
    if (r instanceof h) throw r;
    re("upgrade key context is not canonical JSON");
  }
}
function bP(e, t, n = Date.now()) {
  const r = bt(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = kn(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new h("invalid_payload", "wrapMeta must be a non-empty string");
  const o = o0(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function vP(e) {
  const t = bt(e, ["upgradeSessionId", "requestId", "wrapMeta", "blindBox"], "payload"), n = kn(t.upgradeSessionId, "upgradeSessionId"), r = kn(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new h("invalid_payload", "wrapMeta must be a non-empty string");
  const i = bt(t.blindBox, ["scheme", "enc", "ct"], "blindBox");
  if (i.scheme !== Qo)
    throw new h("invalid_payload", "blindBox has unsupported scheme");
  return xn(i.enc, 32, 32), xn(i.ct, 16, 1024), {
    upgradeSessionId: n,
    requestId: r,
    wrapMeta: t.wrapMeta,
    blindBox: { scheme: Qo, enc: i.enc, ct: i.ct }
  };
}
function kP(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new h("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new h("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: kn(t.upgradeSessionId, "upgradeSessionId") };
}
function a0(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > Fi) && re("verify payload exceeds size bound"), hn(e);
    const i = bt(e, ["context", "stagedEnvelope"], "payload"), o = bt(i.stagedEnvelope, ["ciphertext", "nonce", "wrap_meta"], "stagedEnvelope");
    (typeof o.ciphertext != "string" || o.ciphertext.length === 0 || typeof o.nonce != "string" || o.nonce.length === 0 || typeof o.wrap_meta != "string" || o.wrap_meta.length === 0) && re("stagedEnvelope fields must be non-empty strings");
    const a = {
      ciphertext: o.ciphertext,
      nonce: o.nonce,
      wrap_meta: o.wrap_meta
    }, s = i.context;
    (!s || typeof s != "object" || Array.isArray(s)) && re("context must be an object");
    const c = s.mode;
    c !== "keypair-secp256k1" && c !== "keypair-ed25519" && c !== "hd-seed" && re("unsupported verify key mode");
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
    ], l = c === "hd-seed" ? ["expectedAccounts", "enabledAccountCount"] : ["expectedPublicKey"], u = bt(s, [...d, ...l], "context");
    (u.v !== 1 || u.purpose !== lw) && re("unsupported verify context version or purpose"), (u.origin !== t.origin || u.rpId !== t.hostname) && re("verify origin or RP does not match this sandbox");
    const f = kn(u.verifyChallengeId, "context.verifyChallengeId"), p = kn(u.secretId, "context.secretId"), y = Ya(u.name, "context.name", 256);
    Za.test(y) || re("context.name must be a valid vault secret name"), (typeof u.proofNonce != "string" || !xs.test(u.proofNonce)) && re("context.proofNonce must be 64 lowercase hex characters"), (typeof u.stagedEnvelopeSha256 != "string" || !xs.test(u.stagedEnvelopeSha256)) && re("context.stagedEnvelopeSha256 must be 64 lowercase hex characters");
    const g = n0(u.expiresAt);
    if (wt(g, n, 33e4), r0(a) !== u.stagedEnvelopeSha256)
      throw new h("upgrade_self_verify_failed", "staged envelope digest does not match context");
    let m, v, x;
    c === "keypair-secp256k1" ? m = Xa(u.expectedPublicKey, "context.expectedPublicKey") : c === "keypair-ed25519" ? m = Bd(u.expectedPublicKey, "context.expectedPublicKey") : ((typeof u.enabledAccountCount != "number" || !Number.isInteger(u.enabledAccountCount) || u.enabledAccountCount < 1 || u.enabledAccountCount > Tr) && re("context.enabledAccountCount must be an integer 1..20"), x = u.enabledAccountCount, v = lo({ kind: "hd-seed", profile: Jo, accounts: u.expectedAccounts }).accounts);
    const b = gP(c, x), k = u.slots;
    (!Array.isArray(k) || k.length !== b.length || !b.every((K, H) => k[H] === K)) && re("context.slots do not match the closed verification slot allowlist for this key");
    const R = {
      v: 1,
      purpose: lw,
      verifyChallengeId: f,
      secretId: p,
      name: y,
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
    return i0(a, R), {
      context: R,
      stagedEnvelope: a
    };
  } catch (r) {
    if (r instanceof h) throw r;
    re("verify payload is not canonical JSON");
  }
}
function xP(e) {
  const t = wt(e.expiresAt), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  return {
    challenge: new Uint8Array(jp(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(xn(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function Ja(e, t) {
  try {
    const n = bt(e, ["id", "rawId", "type", "response"], "assertion"), r = xn(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== tf(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && re("assertion does not identify a frozen factor");
    const i = bt(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = xn(i.clientDataJSON, 1, Fi), a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (a.type !== "webauthn.get" || a.challenge !== tf(jp(t)) || a.origin !== t.origin || a.crossOrigin !== void 0 && a.crossOrigin !== !1) && re("assertion client data does not bind this upgrade key context");
    const s = xn(i.authenticatorData, 37, Fi), c = le(new TextEncoder().encode(t.rpId));
    return ((s[32] & 5) !== 5 || !s.slice(0, 32).every((d, l) => d === c[l])) && re("assertion RP or UP/UV flags are invalid"), xn(i.signature, 1, Fi), i.userHandle !== null && xn(i.userHandle, 0, Fi), wt(t.expiresAt), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof h && n.code !== "standard_upgrade_context_invalid" ? n : new h("authorization_result_invalid", "invalid standard upgrade key assertion");
  }
}
async function _P(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const c = await navigator.credentials.get({
      publicKey: xP(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!c) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: Ja(va(c), e) };
  }
  const r = n.credentialIds ?? [n.credentialId];
  if (r.some((c) => !e.factors.some((d) => d.credentialId === c)))
    throw new h("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = wt(e.expiresAt), o = Math.min(12e4, Math.floor(i));
  if (o <= 0) throw new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const a = xn(n.prfSalt, 16, 128), s = await Ga(
    r.map((c) => ({ credentialId: c, prfSalt: a })),
    e.rpId,
    jp(e),
    t,
    o
  );
  try {
    if (t.aborted) throw t.reason;
    return {
      kind: "standard-upgrade-unlock",
      assertion: Ja(s.assertion, e),
      prfOutput: Q(s.prfOutput),
      prfSalt: Q(s.prfSalt)
    };
  } finally {
    s.prfOutput.fill(0), a.fill(0);
  }
}
function SP() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upgk_${tf(e)}`;
}
function Hs() {
  vi += 1, Ne && cn(Ne, "vault locked"), Fp("vault locked");
}
async function AP(e = Date.now()) {
  const t = ++vi;
  Ne && cn(Ne, "upgrade key session superseded");
  const n = await dv();
  if (vi !== t)
    throw n.destroy(), new h("upgrade_session_invalid", "sandbox upgrade key session was invalidated during initialization", !0);
  Ne && cn(Ne, "upgrade key session superseded");
  const r = SP();
  return Ne = {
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
  if (!Ne || Ne.id !== e)
    throw new h("upgrade_session_invalid", "no active sandbox upgrade key session matches this id");
  if (t - Ne.createdAt > lP)
    throw vi += 1, cn(Ne, "upgrade key session expired"), new h("upgrade_session_expired", "sandbox upgrade key session expired", !0);
  return Ne;
}
function EP(e, t = Date.now()) {
  return Ls(e, t).controller.signal;
}
async function IP(e, t, n, r = Date.now()) {
  const i = Ls(e, r);
  i.unlockingWrapMeta = t;
  try {
    return await n();
  } finally {
    i.unlockingWrapMeta = null;
  }
}
function Sc(e, t, n = Date.now()) {
  const r = Ls(e, n);
  if (r.authorized !== null)
    throw new h("upgrade_session_used", "this sandbox upgrade key session was already authorized");
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new h(
      "upgrade_recipient_key_mismatch",
      "upgrade key context recipientPublicKeySha256 does not match this sandbox session key"
    );
}
function PP(e, t, n, r = Date.now()) {
  const i = Ls(e, r);
  if (t.recipientPublicKeySha256 !== i.keypair.publicKeySha256)
    throw new h(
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
async function CP(e) {
  const t = Ls(e.upgradeSessionId, e.now);
  Ne = null, sa.set(t.id, t);
  try {
    Pi(t);
    const n = t.authorized;
    if (!n)
      throw new h("upgrade_session_unauthorized", "sandbox upgrade key session has not been authorized");
    if (!mi(e.wrapMeta, n.wrapMeta))
      throw new h("upgrade_root_mismatch", "vault root does not match the authorized upgrade key session");
    if (e.requestId !== n.requestId)
      throw new h("upgrade_request_mismatch", "requestId does not match the authorized upgrade key challenge");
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
        ), Pi(t), i.length !== 32 || !Ie.utils.isValidSecretKey(i))
          throw new h("upgrade_self_verify_failed", "reboxed secp256k1 key material is invalid");
        const l = J(Ie.getPublicKey(i, !0));
        if (l !== r.expectedPublicKey)
          throw new h("upgrade_self_verify_failed", "reboxed secp256k1 public key mismatch");
        const u = { name: r.name, kind: "keypair", publicKey: l }, f = await qi(i, e.vmk, u);
        Pi(t);
        const p = Gi(f, e.wrapMeta, u);
        return { name: r.name, mode: r.mode, envelope: p };
      }
      if (r.mode === "keypair-ed25519") {
        if (i = await t.keypair.openKeypairRaw(
          e.blindBox,
          e.requestId,
          r.name,
          "ed25519",
          r.expectedPublicKey
        ), Pi(t), i.length !== 32)
          throw new h("upgrade_self_verify_failed", "reboxed ed25519 key material has invalid length");
        const l = J(Kt.getPublicKey(i));
        if (l !== r.expectedPublicKey)
          throw new h("upgrade_self_verify_failed", "reboxed ed25519 public key mismatch");
        const u = { name: r.name, kind: "keypair", publicKey: l, curve: "ed25519" }, f = await qi(i, e.vmk, u);
        Pi(t);
        const p = Gi(f, e.wrapMeta, u);
        return { name: r.name, mode: r.mode, envelope: p };
      }
      if (i = await t.keypair.openHdSeedRaw(
        e.blindBox,
        e.requestId,
        r.name,
        r.expectedAccount0
      ), Pi(t), i.length !== 64)
        throw new h("upgrade_self_verify_failed", "reboxed HD seed has invalid length");
      const a = ds(i);
      if (a[0].evm !== r.expectedAccount0.evm || a[0].bitcoin !== r.expectedAccount0.bitcoin || a[0].solana !== r.expectedAccount0.solana)
        throw new h("upgrade_self_verify_failed", "reboxed HD seed account-0 public keys mismatch");
      o = QA(i);
      const s = {
        name: r.name,
        kind: "hd-seed",
        hd: { kind: "hd-seed", profile: Jo, accounts: a }
      }, c = await qi(o, e.vmk, s);
      Pi(t);
      const d = Gi(c, e.wrapMeta, s);
      return { name: r.name, mode: r.mode, envelope: d };
    } finally {
      i?.fill(0), o?.fill(0);
    }
  } finally {
    cn(t, "upgrade key session completed");
  }
}
function s0(e) {
  if (e === void 0) {
    vi += 1, Ne && cn(Ne, "upgrade key session cancelled"), Fp("upgrade key session cancelled");
    return;
  }
  const t = Ne && Ne.id === e ? Ne : null, n = sa.get(e) ?? null;
  !t && !n || (vi += 1, t && cn(t, "upgrade key session cancelled"), n && n !== t && cn(n, "upgrade key session cancelled"));
}
function TP(e) {
  const t = hP.exec(e);
  t || re(`invalid HD verification slot: ${e}`);
  const n = Number(t[1]), r = t[2];
  return r === "evm" ? { derivation: { chain: "evm", account: n }, scheme: "ecdsa-secp256k1-recoverable" } : r === "solana" ? { derivation: { chain: "solana", account: n }, scheme: "ed25519" } : r === "btc:p2pkh" ? { derivation: { chain: "bitcoin", account: n, address_type: "p2pkh" }, scheme: "ecdsa-secp256k1-der" } : r === "btc:p2wpkh" ? { derivation: { chain: "bitcoin", account: n, address_type: "p2wpkh" }, scheme: "ecdsa-secp256k1-der" } : { derivation: { chain: "bitcoin", account: n, address_type: "p2tr" }, scheme: "schnorr-secp256k1-bip341-keypath" };
}
async function OP(e) {
  const { context: t, stagedEnvelope: n, vmk: r, activeWrapMeta: i } = e, o = r0(n);
  if (o !== t.stagedEnvelopeSha256)
    throw new h("upgrade_self_verify_failed", "staged envelope digest mismatch");
  const a = i0(n, t);
  if (!mi(a.vmkWrapMeta, i))
    throw new h("upgrade_root_mismatch", "staged envelope root disagrees with freshly unlocked Passkey root");
  const s = Bn(t.name, a.recordMetadata);
  if (t.mode === "keypair-secp256k1") {
    const p = await an(a.sealed, r, s);
    try {
      if (p.length !== 32 || !Ie.utils.isValidSecretKey(p))
        throw new h("upgrade_self_verify_failed", "reopened secp256k1 scalar is invalid");
      if (J(Ie.getPublicKey(p, !0)) !== t.expectedPublicKey)
        throw new h("upgrade_self_verify_failed", "reopened secp256k1 public key disagrees with stored key");
      const g = {};
      for (const w of t.slots) {
        w !== "local:secp256k1:ecdsa" && w !== "local:secp256k1:taproot" && re(`unsupported secp256k1 verification slot ${w}`);
        const m = eu({
          verifyChallengeId: t.verifyChallengeId,
          secretId: t.secretId,
          name: t.name,
          proofNonceHex: t.proofNonce,
          actualEnvelopeSha256Hex: o,
          slot: w
        }), v = J(le(m)), x = w === "local:secp256k1:ecdsa" ? "ecdsa-secp256k1-recoverable" : "schnorr-secp256k1-bip341-keypath";
        g[w] = ms(p, v, x);
      }
      return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: g };
    } finally {
      p.fill(0);
    }
  }
  if (t.mode === "keypair-ed25519") {
    const p = await an(a.sealed, r, s);
    try {
      if (p.length !== 32)
        throw new h("upgrade_self_verify_failed", "reopened ed25519 seed has invalid length");
      if (J(Kt.getPublicKey(p)) !== t.expectedPublicKey)
        throw new h("upgrade_self_verify_failed", "reopened ed25519 public key disagrees with stored key");
      const g = {};
      for (const w of t.slots) {
        w !== "local:ed25519" && re(`unsupported ed25519 verification slot ${w}`);
        const m = eu({
          verifyChallengeId: t.verifyChallengeId,
          secretId: t.secretId,
          name: t.name,
          proofNonceHex: t.proofNonce,
          actualEnvelopeSha256Hex: o,
          slot: w
        });
        g[w] = _d(p, J(m));
      }
      return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: g };
    } finally {
      p.fill(0);
    }
  }
  const c = t.expectedAccounts;
  if (!c)
    throw new h("upgrade_self_verify_failed", "staged envelope metadata is not an HD wallet");
  const d = lo(a.recordMetadata), l = await an(a.sealed, r, s);
  let u;
  try {
    u = Yb(l);
    const p = ds(u);
    for (let y = 0; y < Tr; y += 1) {
      const g = p[y], w = d.accounts[y], m = c[y];
      if (g.evm !== w.evm || g.bitcoin !== w.bitcoin || g.bitcoin_p2pkh !== w.bitcoin_p2pkh || g.bitcoin_p2wpkh !== w.bitcoin_p2wpkh || g.solana !== w.solana || g.evm !== m.evm || g.bitcoin !== m.bitcoin || g.bitcoin_p2pkh !== m.bitcoin_p2pkh || g.bitcoin_p2wpkh !== m.bitcoin_p2wpkh || g.solana !== m.solana)
        throw new h("upgrade_self_verify_failed", `reopened HD seed disagrees at account ${y}`);
    }
  } finally {
    l.fill(0), u?.fill(0);
  }
  lp(n);
  const f = {};
  for (const p of t.slots) {
    const { derivation: y, scheme: g } = TP(p), w = d.accounts[y.account], m = y.chain === "bitcoin" ? y.address_type : void 0, v = m === "p2pkh" ? w.bitcoin_p2pkh : m === "p2wpkh" ? w.bitcoin_p2wpkh : w[y.chain], x = {
      selection: y,
      publicKey: v,
      path: cs(y.chain, y.account, m),
      ...m && m !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: w.bitcoin_p2pkh, p2wpkh: w.bitcoin_p2wpkh, p2tr: w.bitcoin } } : {}
    }, b = eu({
      verifyChallengeId: t.verifyChallengeId,
      secretId: t.secretId,
      name: t.name,
      proofNonceHex: t.proofNonce,
      actualEnvelopeSha256Hex: o,
      slot: p
    });
    f[p] = await bl(
      { sealed: a.sealed, vmk: r, context: s, identity: x },
      (k) => g === "ed25519" ? _d(k, J(b)) : ms(k, J(le(b)), g)
    );
  }
  return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: f };
}
function RP(e) {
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
function BP(e) {
  return {
    name: e.name,
    mode: e.mode,
    ...e.enabledAccountCount !== void 0 ? { enabledAccountCount: e.enabledAccountCount } : {},
    addresses: wP(e)
  };
}
function c0(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgradeKey: RP(e),
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function d0(e, t = {}) {
  return {
    title: "standardUpgradeKey.verifyTitle",
    subtitle: "standardUpgradeKey.verifySubtitle",
    confirmLabel: "standardUpgradeKey.verifyConfirm",
    standardUpgradeKey: BP(e),
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function tu(e, t, n) {
  const r = document.createElement("div");
  r.className = "compact-address-row";
  const i = document.createElement("span");
  i.className = "compact-address-label", Ke(i, t);
  const o = document.createElement("span");
  o.className = "compact-address-value", Ke(o, n), r.append(i, o), e.append(r);
}
function KP(e, t) {
  Ke(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  r.className = "compact-secret-name", Ke(r, t.name), n.append(r);
  const i = document.createElement("div");
  i.className = "compact-fields";
  const o = document.createElement("span");
  if (o.className = "compact-field-chip", he(o, t.mode === "hd-seed" ? "standardUpgradeKey.kindWallet" : "standardUpgradeKey.kindSigningKey"), i.append(o), t.mode === "hd-seed" && t.enabledAccountCount !== void 0) {
    const s = document.createElement("span");
    s.className = "compact-field-chip", he(
      s,
      t.enabledAccountCount === 1 ? "standardUpgradeKey.accountCountOne" : "standardUpgradeKey.accountCountMany",
      { count: t.enabledAccountCount }
    ), i.append(s);
  }
  n.append(i);
  const a = document.createElement("div");
  a.className = "compact-address-list", t.addresses.eth && tu(a, "ETH", t.addresses.eth), t.addresses.btc_taproot && tu(a, "BTC", t.addresses.btc_taproot), t.addresses.solana && tu(a, "SOL", t.addresses.solana), n.append(a), e.append(n);
}
const _s = "苹果「密码」", Ss = "Apple Passwords";
function ki(e, t) {
  if (e !== void 0) {
    if (e === null || e === "unknown") return null;
    switch (e) {
      case "apple_passwords":
        return t === "zh" ? _s : Ss;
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
function ca(e) {
  return typeof e != "string" || e.length === 0 ? !1 : Number.isFinite(Date.parse(e));
}
function $P(e, t) {
  return !ca(e) || !ca(t) ? !1 : new Date(e).toDateString() === new Date(t).toDateString();
}
function nf(e, t, n = Date.now()) {
  const r = new Date(e), i = n - r.getTime() > 365 * 864e5, o = t === "zh" ? "zh-CN" : "en-US", a = new Intl.DateTimeFormat(o, {
    month: "long",
    day: "numeric",
    ...i ? { year: "numeric" } : {}
  }).format(r);
  return t === "zh" ? a.replace(/\d+/g, " $& ").trim() : a;
}
function Kd(e, t) {
  const n = t === "zh" ? "zh-CN" : "en-US";
  return new Intl.DateTimeFormat(n, { hour: "numeric", minute: "2-digit" }).format(new Date(e));
}
function $d(e, t, n) {
  if (!t) return !1;
  const r = ki(e.providerId, n), i = ki(t.providerId, n);
  return r || i || !ca(e.createdAt) || !ca(t.createdAt) ? !1 : $P(e.createdAt, t.createdAt);
}
const UP = /^(?=[A-Za-z0-9])/, zP = /(?<=[A-Za-z0-9])$/;
function da(e) {
  return e.replace(UP, " ").replace(zP, " ");
}
function Ud(e, t) {
  if (!e || e.providerId === void 0)
    return t === "zh" ? _s : Ss;
  const n = ki(e.providerId, t);
  return n ? t === "zh" ? da(n) : n : null;
}
function Wc(e) {
  return !e || e.providerId === void 0 || e.providerId === "apple_passwords";
}
function l0(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "现有通行密钥" : "your existing passkey";
  const i = ki(e.providerId, t);
  if (i) return i;
  if (!ca(e.createdAt))
    return t === "zh" ? "现有通行密钥" : "your existing passkey";
  const o = nf(e.createdAt, t, r);
  return t === "zh" ? `${$d(e, n, t) ? `${o} ${Kd(e.createdAt, t)} ` : o}建的通行密钥` : $d(e, n, t) ? `passkey created ${o} at ${Kd(e.createdAt, t)}` : `passkey created ${o}`;
}
function u0(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "另一把通行密钥" : "the other passkey";
  const i = ki(e.providerId, t);
  if (i) return t === "zh" ? da(i) : i;
  const o = l0(e, t, n, r);
  return t === "zh" ? `「${o}」` : `the ${o}`;
}
function uw(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "旧通行密钥" : "the old passkey";
  const i = ki(e.providerId, t);
  return i ? t === "zh" ? `存在${da(i)}里的那把` : `the passkey in ${i}` : u0(e, t, n, r);
}
function Vp(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "另一把" : "the other passkey";
  const i = ki(e.providerId, t);
  return i ? t === "zh" ? da(i) : i : ca(e.createdAt) ? t === "zh" ? $d(e, n, t) ? ` ${Kd(e.createdAt, t)} 那把` : da(`${nf(e.createdAt, t, r)}那把`) : $d(e, n, t) ? `the ${Kd(e.createdAt, t)} passkey` : `the ${nf(e.createdAt, t, r)} passkey` : t === "zh" ? "另一把" : "the other passkey";
}
function io(e, t) {
  return Oe(`${ne("passkeyTwoKeys.step", { step: e })} · ${t}`);
}
function f0(e, t = {}) {
  if (e.mode === "add") {
    const n = t.uiContext?.firstKey ?? (t.existingProviderId !== void 0 ? { providerId: t.existingProviderId === null ? void 0 : t.existingProviderId } : void 0);
    return {
      title: "passkeyTwoKeys.addTitle",
      subtitle: io(1, e.vaultHost),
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
    const n = ka(), r = t.twoKey ?? !!t.uiContext?.otherKey, i = t.uiContext?.targetKey, o = r ? t.uiContext?.otherKey ?? (t.existingProviderId !== void 0 ? { providerId: t.existingProviderId === null ? void 0 : t.existingProviderId } : void 0) : null, a = r ? Ve("passkeyTwoKeys.replaceStep1ConfirmTwo", {
      otherShort: Vp(o ?? void 0, n, i)
    }) : "passkeyTwoKeys.replaceStep1ConfirmOne";
    return {
      title: "passkeyTwoKeys.replaceTitle",
      subtitle: io(1, e.vaultHost),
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
function rf(e, t = {}) {
  if (t.mode === "add") {
    const n = t.uiContext?.firstKey ?? (t.existingProviderId !== void 0 ? { providerId: t.existingProviderId === null ? void 0 : t.existingProviderId } : void 0), r = t.refusal === "legacy-apple-unconfirmed" && t.confirmAttemptId !== void 0;
    return {
      title: "passkeyTwoKeys.addStep2Title",
      subtitle: io(2, e),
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
      subtitle: io(2, e),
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
function HP(e, t = {}) {
  return {
    title: "passkeyTwoKeys.revokeTitle",
    subtitle: Oe(e),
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
function of(e, t = {}) {
  return e.mode === "add" ? {
    title: "passkeyTwoKeys.addStep3Title",
    subtitle: io(3, e.vaultHost),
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
    subtitle: io(3, e.vaultHost),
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
function fw(e) {
  return {
    title: e.outcome === "unknown" ? "passkeyTwoKeys.expiredUnknownTitle" : "passkeyTwoKeys.expiredTitle",
    subtitle: Oe(e.vaultHost),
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
function p0(e) {
  const t = ka(), n = e.failedKey.label && e.failedKey.label.length > 0 ? e.failedKey.label : l0(e.failedKey, t, e.otherKey), r = t === "en" && n.length > 0 ? n.charAt(0).toUpperCase() + n.slice(1) : n, i = e.otherKey.label && e.otherKey.label.length > 0 ? t === "zh" ? da(e.otherKey.label) : e.otherKey.label : Vp(e.otherKey, t, e.failedKey);
  return {
    title: Ve("passkeyTwoKeys.otherKeyTitle", { failedName: r }),
    subtitle: Oe(e.subject),
    confirmLabel: Ve("passkeyTwoKeys.otherKeyConfirm", { otherShort: i }),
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
function h0(e) {
  return {
    title: e.only ? "passkeyTwoKeys.noneOpenOnlyTitle" : "passkeyTwoKeys.noneOpenTitle",
    subtitle: Oe(e.subject),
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
function LP(e, t) {
  return e === "add" || e === "replace" ? {
    title: e === "add" ? "passkeyTwoKeys.addStep2Title" : "passkeyTwoKeys.replaceStep2Title",
    subtitle: t ? io(2, t) : Ve("passkeyTwoKeys.step", { step: 2 }),
    status: "passkeyRotate.tap2Waiting"
  } : {
    title: "passkeyRotate.tap2Title",
    subtitle: "passkeyRotate.tap2Step",
    status: "passkeyRotate.tap2Waiting"
  };
}
function Ac(e, t, n) {
  const r = document.createElement("div");
  r.className = "compact-fact-row";
  const i = document.createElement("dt");
  i.className = "compact-fact-label", he(i, t);
  const o = document.createElement("dd");
  o.className = "raw" in n && n.mono ? "compact-fact-value compact-fact-mono" : "compact-fact-value", "raw" in n ? Ke(o, n.raw) : he(o, n.key, n.params), r.append(i, o), e.append(r);
}
function Le(e, t) {
  const n = document.createElement("p");
  return t && (n.className = t), "raw" in e ? Ke(n, e.raw) : he(n, e.key, e.params), n;
}
function pw(e, t) {
  const n = document.createElement("details");
  n.className = "pk-two-details", t && (n.open = !0);
  const r = document.createElement("summary");
  he(r, "passkeyTwoKeys.otherPlacesSummary");
  const i = document.createElement("ul"), o = document.createElement("li"), a = document.createElement("span");
  a.className = "pk-two-details-lead", he(a, "passkeyTwoKeys.otherPlacesHardwareLead");
  const s = document.createElement("span");
  he(s, "passkeyTwoKeys.otherPlacesHardwareNote"), o.append(a, s);
  const c = document.createElement("li"), d = document.createElement("span");
  d.className = "pk-two-details-lead", he(d, "passkeyTwoKeys.otherPlacesOtherLead");
  const l = document.createElement("span");
  he(l, "passkeyTwoKeys.otherPlacesOtherNote"), c.append(d, l), i.append(o, c), n.append(r, i), e.append(n);
}
function hw(e, t, n) {
  const r = ka(), i = Ud(t, r);
  if (Wc(t)) {
    e.append(
      Le({
        key: n ? "passkeyTwoKeys.putElsewhereApplePhone" : "passkeyTwoKeys.putElsewhereAppleDesktop"
      })
    );
    return;
  }
  if (i) {
    e.append(Le({ key: "passkeyTwoKeys.putElsewhereOther", params: { taken: i.trimEnd() } }));
    return;
  }
  e.append(Le({ key: "passkeyTwoKeys.putElsewhereUnknown" }));
}
function yw(e, t, n) {
  const r = ka(), i = Ud(n.stays, r), o = document.createElement("p");
  if (o.className = "pk-two-alert", o.setAttribute("role", "alert"), t === "held") {
    he(o, "passkeyTwoKeys.refusedHeld"), e.append(o);
    return;
  }
  if (t === "unsupported") {
    he(o, "passkeyTwoKeys.refusedUnsupported"), e.append(o), e.append(Le({ key: "passkeyTwoKeys.refusedUnsupportedAside" }, "pk-two-aside"));
    return;
  }
  if (t === "legacy-apple-unconfirmed") {
    const s = r === "zh" ? _s : Ss;
    he(
      o,
      n.mode === "add" ? "passkeyTwoKeys.legacyAppleErrorAdd" : "passkeyTwoKeys.legacyAppleErrorReplace"
    ), e.append(o), e.append(Le({ key: "passkeyTwoKeys.refusedLeftBehind", params: { place: s } }, "pk-two-aside"));
    return;
  }
  const a = i ?? (r === "zh" ? _s : Ss);
  he(
    o,
    n.mode === "add" ? "passkeyTwoKeys.refusedSamePlaceAdd" : "passkeyTwoKeys.refusedSamePlaceReplace",
    { taken: a }
  ), e.append(o), e.append(
    Le({ key: "passkeyTwoKeys.refusedLeftBehind", params: { place: a.trimStart() } }, "pk-two-aside")
  );
}
function ww(e, t) {
  const n = document.createElement("div");
  n.className = "pk-two-busy", n.setAttribute("role", "status");
  const r = document.createElement("span");
  r.className = "pk-two-spinner", r.setAttribute("aria-hidden", "true");
  const i = document.createElement("span");
  he(i, t), n.append(r, i), e.append(n);
}
function To(e, t) {
  if (Ke(e, ""), t.stage === "authorize" || t.stage === "create" || t.stage === "verify") {
    const i = document.createElement("dl");
    i.className = "compact-facts", Ac(i, "passkeyRotate.vault", { raw: t.vaultHost, mono: !0 }), t.stage === "authorize" ? Ac(i, "passkeyRotate.tap1ProtectedItems", {
      key: t.protectedCount === 1 ? "passkeyRotate.tap1ProtectedCountOne" : "passkeyRotate.tap1ProtectedCountMany",
      params: { count: t.protectedCount }
    }) : t.stage === "create" ? Ac(i, "passkeyRotate.tap2OldPasskey", {
      key: "passkeyRotate.tap2OldPasskeyValue"
    }) : Ac(i, "passkeyRotate.tap3AfterVerify", {
      key: "passkeyRotate.tap3AfterVerifyValue"
    }), e.append(i);
    return;
  }
  const n = document.createElement("div");
  n.className = "pk-two-body";
  const r = ka();
  if (t.stage === "two-keys-add-step1") {
    n.append(Le({ key: "passkeyTwoKeys.addStep1Body" }));
    const i = Ud(t.firstKey, r), o = Wc(t.firstKey);
    if (i) {
      const a = o ? r === "zh" ? " 1Password " : "1Password" : r === "zh" ? _s : Ss;
      n.append(Le({ key: "passkeyTwoKeys.addStep1Separate", params: { suggested: a, taken: i } }));
    } else
      n.append(Le({ key: "passkeyTwoKeys.addStep1SeparateUnknown" }));
    o && pw(n, t.placesOpen), e.append(n);
    return;
  }
  if (t.stage === "two-keys-add-step2") {
    hw(n, t.firstKey, t.phone), Wc(t.firstKey) && pw(n, t.placesOpen), t.refusal && yw(n, t.refusal, { mode: "add", stays: t.firstKey }), e.append(n);
    return;
  }
  if (t.stage === "two-keys-add-step3") {
    const i = ki(t.newProviderId, r);
    if (n.append(
      Le(i ? { key: "passkeyTwoKeys.addStep3BodyPlace", params: { place: i } } : { key: "passkeyTwoKeys.addStep3Body" })
    ), t.failed) {
      const o = document.createElement("p");
      o.className = "pk-two-alert", o.setAttribute("role", "alert"), he(o, "passkeyTwoKeys.addStep3Failed"), n.append(o);
    }
    e.append(n);
    return;
  }
  if (t.stage === "two-keys-replace-step1") {
    const i = uw(t.targetKey, r, t.otherKey);
    if (n.append(Le({ key: "passkeyTwoKeys.replaceStep1Lead", params: { oldKey: i } }, "pk-two-lead")), t.twoKey) {
      const o = Vp(t.otherKey ?? void 0, r, t.targetKey).trim();
      n.append(Le({ key: "passkeyTwoKeys.replaceStep1BodyTwo", params: { otherShort: o } }));
    } else
      n.append(Le({ key: "passkeyTwoKeys.replaceStep1BodyOne" }));
    n.append(Le({ key: "passkeyTwoKeys.replaceStep1BackupNote" })), e.append(n);
    return;
  }
  if (t.stage === "two-keys-replace-step2") {
    if (!t.twoKey)
      n.append(Le({ key: "passkeyTwoKeys.replaceStep2OnlyWhere" }));
    else {
      const i = Ud(t.otherKey ?? void 0, r);
      i && !Wc(t.otherKey ?? void 0) ? n.append(Le({ key: "passkeyTwoKeys.replaceStep2OtherWhere", params: { taken: i } })) : hw(n, t.otherKey ?? void 0, t.phone);
    }
    t.refusal && yw(n, t.refusal, { mode: "replace", stays: t.otherKey ?? void 0 }), e.append(n);
    return;
  }
  if (t.stage === "two-keys-revoke") {
    const i = uw(t.targetKey, r, t.otherKey), o = u0(t.otherKey, r, t.targetKey);
    n.append(Le({ key: "passkeyTwoKeys.revokeLead", params: { oldKey: i } }, "pk-two-lead")), n.append(Le({ key: "passkeyTwoKeys.revokeBody", params: { otherKey: o } })), e.append(n);
    return;
  }
  if (t.stage === "two-keys-replace-step3") {
    if (n.append(Le({ key: "passkeyTwoKeys.replaceStep3Body" })), t.failed) {
      const i = document.createElement("p");
      i.className = "pk-two-alert", i.setAttribute("role", "alert"), he(i, "passkeyTwoKeys.addStep3Failed"), n.append(i);
    }
    e.append(n);
    return;
  }
  if (t.stage === "two-keys-preparing") {
    ww(n, "passkeyTwoKeys.preparingBusy"), e.append(n);
    return;
  }
  if (t.stage === "two-keys-reencrypting") {
    ww(n, "passkeyTwoKeys.reencryptingBusy"), e.append(n);
    return;
  }
  if (t.stage === "two-keys-expired") {
    t.outcome === "unknown" ? n.append(
      Le({
        key: t.flow === "add" ? "passkeyTwoKeys.expiredUnknownBodyAdd" : "passkeyTwoKeys.expiredUnknownBodyReplace"
      })
    ) : (n.append(Le({ key: "passkeyTwoKeys.expiredBody" })), t.outcome === "unchanged-made" && n.append(Le({ key: "passkeyTwoKeys.expiredMadeAside" }))), e.append(n);
    return;
  }
  if (t.stage === "two-keys-open-with-other") {
    n.append(Le({ key: "passkeyTwoKeys.otherKeyBody" })), e.append(n);
    return;
  }
  n.append(Le({ key: "passkeyTwoKeys.noneOpenBody" })), n.append(Le({ key: "passkeyTwoKeys.noneOpenKeep" }, "pk-two-lead")), e.append(n);
}
let Wp = null, qp = 0;
function NP(e) {
  Wp = e;
}
function vt() {
  return Date.now() < qp;
}
function MP() {
  qp = Date.now() + 150, Wp?.("ui.show");
}
function DP() {
  qp = 0, Wp?.("ui.hide");
}
function FP() {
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
function y0(e) {
  e.querySelectorAll(".dynamic").forEach((t) => t.remove());
}
function Oe(e) {
  return { text: e };
}
function Ve(e, t) {
  return { key: e, params: t };
}
function ae(e, t) {
  if (typeof t == "string") {
    he(e, t);
    return;
  }
  if ("text" in t) {
    Ke(e, t.text);
    return;
  }
  he(e, t.key, t.params);
}
function mn(e, t, n) {
  const r = FP();
  return document.body.classList.add("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm"), MP(), r.card.classList.remove("confirm-card"), r.card.classList.remove("compact-card"), ae(r.title, e), ae(r.subtitle, t), n ? ae(r.body, n) : Ke(r.body, ""), y0(r.card), r;
}
function vl() {
  document.body.classList.remove("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm");
  const e = document.getElementById("page")?.querySelector(".card");
  e && (e.classList.remove("confirm-card"), e.classList.remove("compact-card"), y0(e)), DP();
}
function we(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic"), (e.querySelector(".card-scroll") ?? e).append(t);
}
function gw(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic");
  const n = e.querySelector(".card-footer");
  if (!n) throw new Error("sandbox confirmation footer is unavailable");
  n.append(t);
}
function jP(e) {
  const t = document.createElement("div");
  if (t.className = "detail-value", e.variant === "chips") {
    t.classList.add("detail-chips");
    for (const r of e.values) {
      const i = document.createElement("span");
      i.className = `detail-chip${e.tone === "warning" ? " detail-chip-warning" : ""}`, ae(i, r), t.append(i);
    }
    return t;
  }
  const n = document.createElement(e.variant === "command" ? "code" : "span");
  return n.className = e.variant === "command" ? "detail-command" : e.variant === "mono" ? "detail-mono" : "detail-text", ae(n, e.value), e.variant === "mono" && (n.title = n.textContent ?? ""), t.append(n), t;
}
function w0(e) {
  const t = document.createElement("div");
  t.className = "confirmation-details";
  for (const n of e.rows) {
    const r = document.createElement("div");
    r.className = "detail-row";
    const i = document.createElement("span");
    i.className = "detail-label", ae(i, n.label), r.append(i, jP(n)), t.append(r);
  }
  return t;
}
function VP(e, t, n) {
  if (Ke(e, ""), e.append(w0(t)), n) {
    const r = document.createElement("p");
    r.className = "confirmation-note", ae(r, n), e.append(r);
  }
}
function It(e) {
  const t = document.createElement("button");
  return t.type = "button", t.className = "action dynamic", ae(t, e), t;
}
function zd(e = Oe("")) {
  const t = document.createElement("p");
  return t.className = "setup-status dynamic", ae(t, e), t;
}
let Ec = null;
const af = /* @__PURE__ */ new Set();
function WP(e) {
  return af.add(e), () => af.delete(e);
}
function g0() {
  return new Error("operation-superseded");
}
function qP(e) {
  const t = e.reason;
  return t instanceof Error ? t : g0();
}
function Ct(e, t = {}) {
  for (const r of af) r(t);
  Ec?.abort(g0());
  const n = new AbortController();
  return Ec = n, Promise.resolve().then(() => e(n.signal)).finally(() => {
    Ec === n && (Ec = null);
  });
}
function Ge(e, t, n, r) {
  const i = mn(e.title, e.subtitle, e.review ? void 0 : e.body);
  document.body.classList.add("confirming"), i.card.classList.add("confirm-card"), e.compact && (document.body.classList.add("compact-confirm"), i.card.classList.add("compact-card")), e.standardReveal ? VI(i.body, e.standardReveal) : e.standardUpgrade ? WI(i.body, e.standardUpgrade) : e.standardUpgradeKey ? KP(i.body, e.standardUpgradeKey) : e.passkeyRotate ? To(i.body, e.passkeyRotate) : e.policyDowngrade ? UI(i.body, e.policyDowngrade) : e.review ? DI(i.body, e.review, {
    session: e.reviewSession,
    rows: e.details && w0(e.details)
  }) : e.details && VP(i.body, e.details, e.body);
  const o = It(e.confirmLabel), a = e.hideCancel ? null : It("common.cancel");
  return a && (a.classList.add("secondary"), gw(i.card, a)), gw(i.card, o), o.disabled = !0, new Promise((s, c) => {
    let d = !1, l;
    const u = setTimeout(() => {
      try {
        l = n?.(i.card);
      } catch (w) {
        y(() => c(w));
        return;
      }
      (l?.ready ?? Promise.resolve()).then(
        () => {
          !d && !t.aborted && (o.disabled = !1);
        },
        (w) => y(() => c(w))
      );
    }, 500), f = () => {
      y(() => c(qP(t)));
    }, p = (g) => {
      g.key === "Escape" && y(() => c(new Error("operation-cancelled")));
    }, y = (g) => {
      d || (d = !0, clearTimeout(u), l?.dispose(), t.removeEventListener("abort", f), e.hideCancel && typeof window < "u" && typeof window.removeEventListener == "function" && window.removeEventListener("keydown", p), vl(), g());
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
        y(() => c(w));
        return;
      }
      g.then(
        () => y(s),
        (w) => y(() => c(w))
      );
    }), a?.addEventListener(
      "click",
      () => {
        y(() => c(new Error("operation-cancelled")));
      },
      { once: !0 }
    );
  });
}
function Hd(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function GP(e) {
  return new Promise((t, n) => {
    const r = () => n(Hd(e));
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function nu(e) {
  if (e?.aborted) throw Hd(e);
}
async function sf(e) {
  const t = Pp(e.wrapMeta), n = ci(t.wrapMeta);
  let r;
  try {
    const i = await Promise.race([
      ia(n, e.currentRpId, e.abortSignal, e.preferredCredentialId).then(
        (o) => {
          if (e.abortSignal?.aborted)
            throw o.prfOutput.fill(0), Hd(e.abortSignal);
          return o;
        },
        (o) => {
          throw e.abortSignal?.aborted ? Hd(e.abortSignal) : o;
        }
      ),
      ...e.abortSignal ? [GP(e.abortSignal)] : []
    ]);
    return r = i.prfOutput, await Ns({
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
async function Ns(e) {
  const t = Pp(e.wrapMeta);
  let n;
  try {
    nu(e.abortSignal);
    const r = await ws(t.wrapMeta, {
      kind: "passkey",
      prfOutput: e.assertion.prfOutput,
      prfSalt: e.assertion.prfSalt,
      ...e.assertion.credentialId ? { credentialId: e.assertion.credentialId } : {},
      ...e.assertion.uv !== void 0 ? { uv: e.assertion.uv } : {},
      ...e.assertion.authFlags ? { authFlags: e.assertion.authFlags } : {}
    });
    n = r.vmk, nu(e.abortSignal);
    const i = await _E(n, t.wrapMeta).catch(() => {
    });
    nu(e.abortSignal);
    const o = Pv({
      vmk: n,
      wrapMeta: t.wrapMeta,
      freshSetup: !1,
      scopeId: t.scopeId,
      ...e.policy ? { policy: e.policy } : {},
      ...e.onCommitted ? { onCommitted: e.onCommitted } : {}
    });
    return n = void 0, {
      state: o.state,
      rpId: e.currentRpId,
      expiresAt: o.expiresAt,
      copyIndex: r.copyIndex,
      ...r.credentialId ? { credentialId: r.credentialId } : {},
      otherCopyCorrupt: r.otherCopyCorrupt,
      ...i ?? {}
    };
  } finally {
    e.assertion.prfOutput.fill(0), n?.fill(0);
  }
}
function ZP(e) {
  if (typeof e != "object" || e === null)
    throw new h("invalid_payload", "request payload must be an object");
  return e;
}
function YP(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new h("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function mw(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new h("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function XP(e) {
  const t = ZP(e), n = t.kind === "keypair" ? "keypair" : t.kind === "static" ? "static" : null;
  if (!n) throw new h("invalid_payload", "kind must be static or keypair");
  const r = mw(t.name, "name");
  if (t.rootMetadata !== void 0) throw new h("invalid_payload", "seal cannot set vault root metadata");
  const i = YP(t.wrapMeta, "wrapMeta");
  if (n === "static") {
    if (t.curve !== void 0) throw new h("invalid_payload", "static seal cannot carry a curve");
    if (t.inputMode !== "parent-value")
      throw new h("invalid_payload", "static seal inputMode must be parent-value");
    return {
      name: r,
      kind: "static",
      inputMode: "parent-value",
      value: mw(t.value, "value"),
      wrapMeta: i
    };
  }
  if (t.inputMode !== void 0)
    throw new h("invalid_payload", "keypair seal is generate-only and does not accept inputMode");
  if (t.value !== void 0)
    throw new h("invalid_payload", "keypair seal cannot accept parent-provided private key material");
  let o;
  try {
    o = Or(t.curve);
  } catch {
    throw new h("invalid_payload", "unsupported signing curve");
  }
  return {
    name: r,
    kind: "keypair",
    ...t.curve !== void 0 ? { curve: o } : {},
    wrapMeta: i
  };
}
const JP = "1.2.3";
let yn = class cf extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof cf ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof cf && n.cause.docsPath || n.docsPath, o = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...i ? [`Docs: https://abitype.dev${i}`] : [],
      ...r ? [`Details: ${r}`] : [],
      `Version: abitype@${JP}`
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
function Rr(e, t) {
  return e.exec(t)?.groups;
}
const m0 = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, b0 = /^u?int(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/, v0 = /^\(.+?\).*?$/, bw = /^tuple(?<array>(\[(\d*)\])*)$/;
function df(e) {
  let t = e.type;
  if (bw.test(e.type) && "components" in e) {
    t = "(";
    const n = e.components.length;
    for (let i = 0; i < n; i++) {
      const o = e.components[i];
      t += df(o), i < n - 1 && (t += ", ");
    }
    const r = Rr(bw, e.type);
    return t += `)${r?.array || ""}`, df({
      ...e,
      type: t
    });
  }
  return "indexed" in e && e.indexed && (t = `${t} indexed`), e.name ? `${t} ${e.name}` : t;
}
function Ca(e) {
  let t = "";
  const n = e.length;
  for (let r = 0; r < n; r++) {
    const i = e[r];
    t += df(i), r !== n - 1 && (t += ", ");
  }
  return t;
}
function QP(e) {
  return e.type === "function" ? `function ${e.name}(${Ca(e.inputs)})${e.stateMutability && e.stateMutability !== "nonpayable" ? ` ${e.stateMutability}` : ""}${e.outputs?.length ? ` returns (${Ca(e.outputs)})` : ""}` : e.type === "event" ? `event ${e.name}(${Ca(e.inputs)})` : e.type === "error" ? `error ${e.name}(${Ca(e.inputs)})` : e.type === "constructor" ? `constructor(${Ca(e.inputs)})${e.stateMutability === "payable" ? " payable" : ""}` : e.type === "fallback" ? `fallback() external${e.stateMutability === "payable" ? " payable" : ""}` : "receive() external payable";
}
const k0 = /^error (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function eC(e) {
  return k0.test(e);
}
function tC(e) {
  return Rr(k0, e);
}
const x0 = /^event (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function nC(e) {
  return x0.test(e);
}
function rC(e) {
  return Rr(x0, e);
}
const _0 = /^function (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)(?: (?<scope>external|public{1}))?(?: (?<stateMutability>pure|view|nonpayable|payable{1}))?(?: returns\s?\((?<returns>.*?)\))?$/;
function iC(e) {
  return _0.test(e);
}
function oC(e) {
  return Rr(_0, e);
}
const S0 = /^struct (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*) \{(?<properties>.*?)\}$/;
function A0(e) {
  return S0.test(e);
}
function aC(e) {
  return Rr(S0, e);
}
const E0 = /^constructor\((?<parameters>.*?)\)(?:\s(?<stateMutability>payable{1}))?$/;
function sC(e) {
  return E0.test(e);
}
function cC(e) {
  return Rr(E0, e);
}
const I0 = /^fallback\(\) external(?:\s(?<stateMutability>payable{1}))?$/;
function dC(e) {
  return I0.test(e);
}
function lC(e) {
  return Rr(I0, e);
}
const uC = /^receive\(\) external payable$/;
function fC(e) {
  return uC.test(e);
}
const pC = /* @__PURE__ */ new Set(["indexed"]), lf = /* @__PURE__ */ new Set([
  "calldata",
  "memory",
  "storage"
]);
class hC extends yn {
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
class yC extends yn {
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
class wC extends yn {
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
class gC extends yn {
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
class mC extends yn {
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
class bC extends yn {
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
class vC extends yn {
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
class xa extends yn {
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
class kC extends yn {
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
class xC extends yn {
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
class _C extends yn {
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
class SC extends yn {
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
function AC(e, t, n) {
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
const ru = /* @__PURE__ */ new Map([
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
function EC(e, t = {}) {
  if (iC(e))
    return IC(e, t);
  if (nC(e))
    return PC(e, t);
  if (eC(e))
    return CC(e, t);
  if (sC(e))
    return TC(e, t);
  if (dC(e))
    return OC(e);
  if (fC(e))
    return {
      type: "receive",
      stateMutability: "payable"
    };
  throw new kC({ signature: e });
}
function IC(e, t = {}) {
  const n = oC(e);
  if (!n)
    throw new xa({ signature: e, type: "function" });
  const r = _n(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(oo(r[s], {
      modifiers: lf,
      structs: t,
      type: "function"
    }));
  const a = [];
  if (n.returns) {
    const s = _n(n.returns), c = s.length;
    for (let d = 0; d < c; d++)
      a.push(oo(s[d], {
        modifiers: lf,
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
function PC(e, t = {}) {
  const n = rC(e);
  if (!n)
    throw new xa({ signature: e, type: "event" });
  const r = _n(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(oo(r[a], {
      modifiers: pC,
      structs: t,
      type: "event"
    }));
  return { name: n.name, type: "event", inputs: i };
}
function CC(e, t = {}) {
  const n = tC(e);
  if (!n)
    throw new xa({ signature: e, type: "error" });
  const r = _n(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(oo(r[a], { structs: t, type: "error" }));
  return { name: n.name, type: "error", inputs: i };
}
function TC(e, t = {}) {
  const n = cC(e);
  if (!n)
    throw new xa({ signature: e, type: "constructor" });
  const r = _n(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(oo(r[a], { structs: t, type: "constructor" }));
  return {
    type: "constructor",
    stateMutability: n.stateMutability ?? "nonpayable",
    inputs: i
  };
}
function OC(e) {
  const t = lC(e);
  if (!t)
    throw new xa({ signature: e, type: "fallback" });
  return {
    type: "fallback",
    stateMutability: t.stateMutability ?? "nonpayable"
  };
}
const RC = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*(?:\spayable)?)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, BC = /^\((?<type>.+?)\)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, KC = /^u?int$/;
function oo(e, t) {
  const n = AC(e, t?.type, t?.structs);
  if (ru.has(n))
    return ru.get(n);
  const r = v0.test(e), i = Rr(r ? BC : RC, e);
  if (!i)
    throw new wC({ param: e });
  if (i.name && UC(i.name))
    throw new gC({ param: e, name: i.name });
  const o = i.name ? { name: i.name } : {}, a = i.modifier === "indexed" ? { indexed: !0 } : {}, s = t?.structs ?? {};
  let c, d = {};
  if (r) {
    c = "tuple";
    const u = _n(i.type), f = [], p = u.length;
    for (let y = 0; y < p; y++)
      f.push(oo(u[y], { structs: s }));
    d = { components: f };
  } else if (i.type in s)
    c = "tuple", d = { components: s[i.type] };
  else if (KC.test(i.type))
    c = `${i.type}256`;
  else if (i.type === "address payable")
    c = "address";
  else if (c = i.type, t?.type !== "struct" && !P0(c))
    throw new yC({ type: c });
  if (i.modifier) {
    if (!t?.modifiers?.has?.(i.modifier))
      throw new mC({
        param: e,
        type: t?.type,
        modifier: i.modifier
      });
    if (lf.has(i.modifier) && !zC(c, !!i.array))
      throw new bC({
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
  return ru.set(n, l), l;
}
function _n(e, t = [], n = "", r = 0) {
  const i = e.trim().length;
  for (let o = 0; o < i; o++) {
    const a = e[o], s = e.slice(o + 1);
    switch (a) {
      case ",":
        return r === 0 ? _n(s, [...t, n.trim()]) : _n(s, t, `${n}${a}`, r);
      case "(":
        return _n(s, t, `${n}${a}`, r + 1);
      case ")":
        return _n(s, t, `${n}${a}`, r - 1);
      default:
        return _n(s, t, `${n}${a}`, r);
    }
  }
  if (n === "")
    return t;
  if (r !== 0)
    throw new SC({ current: n, depth: r });
  return t.push(n.trim()), t;
}
function P0(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || m0.test(e) || b0.test(e);
}
const $C = /^(?:after|alias|anonymous|apply|auto|byte|calldata|case|catch|constant|copyof|default|defined|error|event|external|false|final|function|immutable|implements|in|indexed|inline|internal|let|mapping|match|memory|mutable|null|of|override|partial|private|promise|public|pure|reference|relocatable|return|returns|sizeof|static|storage|struct|super|supports|switch|this|true|try|typedef|typeof|var|view|virtual)$/;
function UC(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || e === "tuple" || m0.test(e) || b0.test(e) || $C.test(e);
}
function zC(e, t) {
  return t || e === "bytes" || e === "string" || e === "tuple";
}
function HC(e) {
  const t = {}, n = e.length;
  for (let a = 0; a < n; a++) {
    const s = e[a];
    if (!A0(s))
      continue;
    const c = aC(s);
    if (!c)
      throw new xa({ signature: s, type: "struct" });
    const d = c.properties.split(";"), l = [], u = d.length;
    for (let f = 0; f < u; f++) {
      const y = d[f].trim();
      if (!y)
        continue;
      const g = oo(y, {
        type: "struct"
      });
      l.push(g);
    }
    if (!l.length)
      throw new xC({ signature: s });
    t[c.name] = l;
  }
  const r = {}, i = Object.entries(t), o = i.length;
  for (let a = 0; a < o; a++) {
    const [s, c] = i[a];
    r[s] = C0(c, t);
  }
  return r;
}
const LC = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*)(?<array>(?:\[\d*?\])+?)?$/;
function C0(e = [], t = {}, n = /* @__PURE__ */ new Set()) {
  const r = [], i = e.length;
  for (let o = 0; o < i; o++) {
    const a = e[o];
    if (v0.test(a.type))
      r.push(a);
    else {
      const c = Rr(LC, a.type);
      if (!c?.type)
        throw new vC({ abiParameter: a });
      const { array: d, type: l } = c;
      if (l in t) {
        if (n.has(l))
          throw new _C({ type: l });
        r.push({
          ...a,
          type: `tuple${d ?? ""}`,
          components: C0(t[l], t, /* @__PURE__ */ new Set([...n, l]))
        });
      } else if (P0(l))
        r.push(a);
      else
        throw new hC({ type: l });
    }
  }
  return r;
}
function NC(e) {
  const t = HC(e), n = [], r = e.length;
  for (let i = 0; i < r; i++) {
    const o = e[i];
    A0(o) || n.push(EC(o, t));
  }
  return n;
}
function T0(e, { includeName: t = !1 } = {}) {
  return e ? e.map((n) => MC(n, { includeName: t })).join(t ? ", " : ",") : "";
}
function MC(e, { includeName: t }) {
  return e.type.startsWith("tuple") ? `(${T0(e.components, { includeName: t })})${e.type.slice(5)}` : e.type + (t && e.name ? ` ${e.name}` : "");
}
function Ms(e, { strict: t = !0 } = {}) {
  return !e || typeof e != "string" ? !1 : t ? /^0x[0-9a-fA-F]*$/.test(e) : e.startsWith("0x");
}
function ot(e) {
  return Ms(e, { strict: !1 }) ? Math.ceil((e.length - 2) / 2) : e.length;
}
const O0 = "2.54.6";
let iu = {
  getDocsUrl: ({ docsBaseUrl: e, docsPath: t = "", docsSlug: n }) => t ? `${e ?? "https://viem.sh"}${t}${n ? `#${n}` : ""}` : void 0,
  version: `viem@${O0}`
};
class ye extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof ye ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof ye && n.cause.docsPath || n.docsPath, o = iu.getDocsUrl?.({ ...n, docsPath: i }), a = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...o ? [`Docs: ${o}`] : [],
      ...r ? [`Details: ${r}`] : [],
      ...iu.version ? [`Version: ${iu.version}`] : []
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
    }), this.details = r, this.docsPath = i, this.metaMessages = n.metaMessages, this.name = n.name ?? this.name, this.shortMessage = t, this.version = O0;
  }
  walk(t) {
    return R0(this, t);
  }
}
function R0(e, t) {
  return t?.(e) ? e : e && typeof e == "object" && "cause" in e && e.cause !== void 0 ? R0(e.cause, t) : t ? null : e;
}
class DC extends ye {
  constructor({ data: t, params: n, size: r }) {
    super([`Data size of ${r} bytes is too small for given parameters.`].join(`
`), {
      metaMessages: [
        `Params: (${T0(n, { includeName: !0 })})`,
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
class FC extends ye {
  constructor({ cause: t } = {}) {
    super('Cannot decode zero data ("0x") with ABI parameters.', {
      name: "AbiDecodingZeroDataError",
      cause: t
    });
  }
}
class jC extends ye {
  constructor({ expectedLength: t, givenLength: n, type: r }) {
    super([
      `ABI encoding array length mismatch for type ${r}.`,
      `Expected length: ${t}`,
      `Given length: ${n}`
    ].join(`
`), { name: "AbiEncodingArrayLengthMismatchError" });
  }
}
class VC extends ye {
  constructor({ expectedSize: t, value: n }) {
    super(`Size of bytes "${n}" (bytes${ot(n)}) does not match expected size (bytes${t}).`, { name: "AbiEncodingBytesSizeMismatchError" });
  }
}
class WC extends ye {
  constructor({ expectedLength: t, givenLength: n }) {
    super([
      "ABI encoding params/values length mismatch.",
      `Expected length (params): ${t}`,
      `Given length (values): ${n}`
    ].join(`
`), { name: "AbiEncodingLengthMismatchError" });
  }
}
class qC extends ye {
  constructor({ expectedSize: t, givenSize: n }) {
    super(`Expected bytes${t}, got bytes${n}.`, {
      name: "BytesSizeMismatchError"
    });
  }
}
class GC extends ye {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid encoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiEncodingType" });
  }
}
class ZC extends ye {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid decoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiDecodingType" });
  }
}
class YC extends ye {
  constructor(t) {
    super([`Value "${t}" is not a valid array.`].join(`
`), {
      name: "InvalidArrayError"
    });
  }
}
class B0 extends ye {
  constructor({ offset: t, position: n, size: r }) {
    super(`Slice ${n === "start" ? "starting" : "ending"} at offset "${t}" is out-of-bounds (size: ${r}).`, { name: "SliceOffsetOutOfBoundsError" });
  }
}
class K0 extends ye {
  constructor({ size: t, targetSize: n, type: r }) {
    super(`${r.charAt(0).toUpperCase()}${r.slice(1).toLowerCase()} size (${t}) exceeds padding size (${n}).`, { name: "SizeExceedsPaddingSizeError" });
  }
}
function _a(e, { dir: t, size: n = 32 } = {}) {
  return typeof e == "string" ? fi(e, { dir: t, size: n }) : XC(e, { dir: t, size: n });
}
function fi(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  const r = e.replace("0x", "");
  if (r.length > n * 2)
    throw new K0({
      size: Math.ceil(r.length / 2),
      targetSize: n,
      type: "hex"
    });
  return `0x${r[t === "right" ? "padEnd" : "padStart"](n * 2, "0")}`;
}
function XC(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  if (e.length > n)
    throw new K0({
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
class Gp extends ye {
  constructor({ max: t, min: n, signed: r, size: i, value: o }) {
    super(`Number "${o}" is not in safe ${i ? `${i * 8}-bit ${r ? "signed" : "unsigned"} ` : ""}integer range ${t ? `(${n} to ${t})` : `(above ${n})`}`, { name: "IntegerOutOfRangeError" });
  }
}
class JC extends ye {
  constructor(t) {
    super(`Bytes value "${t}" is not a valid boolean. The bytes array must contain a single byte of either a 0 or 1 value.`, {
      name: "InvalidBytesBooleanError"
    });
  }
}
class QC extends ye {
  constructor({ givenSize: t, maxSize: n }) {
    super(`Size cannot exceed ${n} bytes. Given size: ${t} bytes.`, { name: "SizeOverflowError" });
  }
}
function As(e, { dir: t = "left" } = {}) {
  let n = typeof e == "string" ? e.replace("0x", "") : e, r = 0;
  for (let i = 0; i < n.length - 1 && n[t === "left" ? i : n.length - i - 1].toString() === "0"; i++)
    r++;
  return n = t === "left" ? n.slice(r) : n.slice(0, n.length - r), typeof e == "string" ? (n.length === 1 && t === "right" && (n = `${n}0`), `0x${n.length % 2 === 1 ? `0${n}` : n}`) : n;
}
function ar(e, { size: t }) {
  if (ot(e) > t)
    throw new QC({
      givenSize: ot(e),
      maxSize: t
    });
}
function $0(e, t = {}) {
  const { signed: n } = t;
  t.size && ar(e, { size: t.size });
  const r = BigInt(e);
  if (!n)
    return r;
  const i = (e.length - 2) / 2, o = (1n << BigInt(i) * 8n - 1n) - 1n;
  return r <= o ? r : r - BigInt(`0x${"f".padStart(i * 2, "f")}`) - 1n;
}
function Zp(e, t = {}) {
  const n = $0(e, t), r = Number(n);
  if (!Number.isSafeInteger(r))
    throw new Gp({
      max: `${Number.MAX_SAFE_INTEGER}`,
      min: `${Number.MIN_SAFE_INTEGER}`,
      signed: t.signed,
      size: t.size,
      value: `${n}n`
    });
  return r;
}
const eT = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function Es(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? pe(e, t) : typeof e == "string" ? z0(e, t) : typeof e == "boolean" ? U0(e, t) : Ft(e, t);
}
function U0(e, t = {}) {
  const n = `0x${Number(e)}`;
  return typeof t.size == "number" ? (ar(n, { size: t.size }), _a(n, { size: t.size })) : n;
}
function Ft(e, t = {}) {
  let n = "";
  for (let i = 0; i < e.length; i++)
    n += eT[e[i]];
  const r = `0x${n}`;
  return typeof t.size == "number" ? (ar(r, { size: t.size }), _a(r, { dir: "right", size: t.size })) : r;
}
function pe(e, t = {}) {
  const { signed: n, size: r } = t, i = BigInt(e);
  let o;
  r ? n ? o = (1n << BigInt(r) * 8n - 1n) - 1n : o = 2n ** (BigInt(r) * 8n) - 1n : typeof e == "number" && (o = BigInt(Number.MAX_SAFE_INTEGER));
  const a = typeof o == "bigint" && n ? -o - 1n : 0;
  if (o && i > o || i < a) {
    const c = typeof e == "bigint" ? "n" : "";
    throw new Gp({
      max: o ? `${o}${c}` : void 0,
      min: `${a}${c}`,
      signed: n,
      size: r,
      value: `${e}${c}`
    });
  }
  const s = `0x${(n && i < 0 ? (1n << BigInt(r * 8)) + BigInt(i) : i).toString(16)}`;
  return r ? _a(s, { size: r }) : s;
}
const tT = /* @__PURE__ */ new TextEncoder();
function z0(e, t = {}) {
  const n = tT.encode(e);
  return Ft(n, t);
}
const nT = /* @__PURE__ */ new TextEncoder();
function Yp(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? iT(e, t) : typeof e == "boolean" ? rT(e, t) : Ms(e) ? xi(e, t) : H0(e, t);
}
function rT(e, t = {}) {
  const n = new Uint8Array(1);
  return n[0] = Number(e), typeof t.size == "number" ? (ar(n, { size: t.size }), _a(n, { size: t.size })) : n;
}
const yr = {
  zero: 48,
  nine: 57,
  A: 65,
  F: 70,
  a: 97,
  f: 102
};
function vw(e) {
  if (e >= yr.zero && e <= yr.nine)
    return e - yr.zero;
  if (e >= yr.A && e <= yr.F)
    return e - (yr.A - 10);
  if (e >= yr.a && e <= yr.f)
    return e - (yr.a - 10);
}
function xi(e, t = {}) {
  let n = e;
  t.size && (ar(n, { size: t.size }), n = _a(n, { dir: "right", size: t.size }));
  let r = n.slice(2);
  r.length % 2 && (r = `0${r}`);
  const i = r.length / 2, o = new Uint8Array(i);
  for (let a = 0, s = 0; a < i; a++) {
    const c = vw(r.charCodeAt(s++)), d = vw(r.charCodeAt(s++));
    if (c === void 0 || d === void 0)
      throw new ye(`Invalid byte sequence ("${r[s - 2]}${r[s - 1]}" in "${r}").`);
    o[a] = c * 16 + d;
  }
  return o;
}
function iT(e, t) {
  const n = pe(e, t);
  return xi(n);
}
function H0(e, t = {}) {
  const n = nT.encode(e);
  return typeof t.size == "number" ? (ar(n, { size: t.size }), _a(n, { dir: "right", size: t.size })) : n;
}
const Ic = /* @__PURE__ */ BigInt(2 ** 32 - 1), kw = /* @__PURE__ */ BigInt(32);
function oT(e, t = !1) {
  return t ? { h: Number(e & Ic), l: Number(e >> kw & Ic) } : { h: Number(e >> kw & Ic) | 0, l: Number(e & Ic) | 0 };
}
function aT(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: a, l: s } = oT(e[o], t);
    [r[o], i[o]] = [a, s];
  }
  return [r, i];
}
const sT = (e, t, n) => e << n | t >>> 32 - n, cT = (e, t, n) => t << n | e >>> 32 - n, dT = (e, t, n) => t << n - 32 | e >>> 64 - n, lT = (e, t, n) => e << n - 32 | t >>> 64 - n;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function uT(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function xw(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function Is(e, ...t) {
  if (!uT(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Ld(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function L0(e, t) {
  Is(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function fT(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function Ps(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function ou(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Hn(e, t) {
  return e << 32 - t | e >>> t;
}
const pT = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function hT(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function yT(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = hT(e[t]);
  return e;
}
const _w = pT ? (e) => e : yT;
function wT(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Xp(e) {
  return typeof e == "string" && (e = wT(e)), Is(e), e;
}
class N0 {
}
function M0(e) {
  const t = (r) => e().update(Xp(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
const gT = BigInt(0), Ta = BigInt(1), mT = BigInt(2), bT = BigInt(7), vT = BigInt(256), kT = BigInt(113), D0 = [], F0 = [], j0 = [];
for (let e = 0, t = Ta, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], D0.push(2 * (5 * r + n)), F0.push((e + 1) * (e + 2) / 2 % 64);
  let i = gT;
  for (let o = 0; o < 7; o++)
    t = (t << Ta ^ (t >> bT) * kT) % vT, t & mT && (i ^= Ta << (Ta << /* @__PURE__ */ BigInt(o)) - Ta);
  j0.push(i);
}
const V0 = aT(j0, !0), xT = V0[0], _T = V0[1], Sw = (e, t, n) => n > 32 ? dT(e, t, n) : sT(e, t, n), Aw = (e, t, n) => n > 32 ? lT(e, t, n) : cT(e, t, n);
function ST(e, t = 24) {
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let a = 0; a < 10; a++)
      n[a] = e[a] ^ e[a + 10] ^ e[a + 20] ^ e[a + 30] ^ e[a + 40];
    for (let a = 0; a < 10; a += 2) {
      const s = (a + 8) % 10, c = (a + 2) % 10, d = n[c], l = n[c + 1], u = Sw(d, l, 1) ^ n[s], f = Aw(d, l, 1) ^ n[s + 1];
      for (let p = 0; p < 50; p += 10)
        e[a + p] ^= u, e[a + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let a = 0; a < 24; a++) {
      const s = F0[a], c = Sw(i, o, s), d = Aw(i, o, s), l = D0[a];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let a = 0; a < 50; a += 10) {
      for (let s = 0; s < 10; s++)
        n[s] = e[a + s];
      for (let s = 0; s < 10; s++)
        e[a + s] ^= ~n[(s + 2) % 10] & n[(s + 4) % 10];
    }
    e[0] ^= xT[r], e[1] ^= _T[r];
  }
  Ps(n);
}
class Jp extends N0 {
  // NOTE: we accept arguments in bytes instead of bits here.
  constructor(t, n, r, i = !1, o = 24) {
    if (super(), this.pos = 0, this.posOut = 0, this.finished = !1, this.destroyed = !1, this.enableXOF = !1, this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.rounds = o, xw(r), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = fT(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    _w(this.state32), ST(this.state32, this.rounds), _w(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    Ld(this), t = Xp(t), Is(t);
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
    Ld(this, !1), Is(t), this.finish();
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
    return xw(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (L0(t, this), this.finished)
      throw new Error("digest() was already called");
    return this.writeInto(t), this.destroy(), t;
  }
  digest() {
    return this.digestInto(new Uint8Array(this.outputLen));
  }
  destroy() {
    this.destroyed = !0, Ps(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: a } = this;
    return t || (t = new Jp(n, r, i, a, o)), t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = a, t.destroyed = this.destroyed, t;
  }
}
const AT = (e, t, n) => M0(() => new Jp(t, e, n)), ET = AT(1, 136, 256 / 8);
function qn(e, t) {
  const n = t || "hex", r = ET(Ms(e, { strict: !1 }) ? Yp(e) : e);
  return n === "bytes" ? r : Es(r);
}
const IT = (e) => qn(Yp(e));
function PT(e) {
  return IT(e);
}
function CT(e) {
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
    throw new ye("Unable to normalize signature.");
  return i;
}
const TT = (e) => {
  const t = typeof e == "string" ? e : QP(e);
  return CT(t);
};
function OT(e) {
  return PT(TT(e));
}
class fo extends ye {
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
class W0 extends Map {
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
const au = /* @__PURE__ */ new W0(8192);
function q0(e, t) {
  if (au.has(`${e}.${t}`))
    return au.get(`${e}.${t}`);
  const n = e.substring(2).toLowerCase(), r = qn(H0(n), "bytes"), i = n.split("");
  for (let a = 0; a < 40; a += 2)
    r[a >> 1] >> 4 >= 8 && i[a] && (i[a] = i[a].toUpperCase()), (r[a >> 1] & 15) >= 8 && i[a + 1] && (i[a + 1] = i[a + 1].toUpperCase());
  const o = `0x${i.join("")}`;
  return au.set(`${e}.${t}`, o), o;
}
const RT = /^0x[a-fA-F0-9]{40}$/, su = /* @__PURE__ */ new W0(8192);
function po(e, t) {
  const { strict: n = !0 } = t ?? {}, r = `${e}.${n}`;
  if (su.has(r))
    return su.get(r);
  const i = RT.test(e) ? e.toLowerCase() === e ? !0 : n ? q0(e) === e : !0 : !1;
  return su.set(r, i), i;
}
function BT(e) {
  return typeof e[0] == "string" ? Tn(e) : KT(e);
}
function KT(e) {
  let t = 0;
  for (const i of e)
    t += i.length;
  const n = new Uint8Array(t);
  let r = 0;
  for (const i of e)
    n.set(i, r), r += i.length;
  return n;
}
function Tn(e) {
  return `0x${e.reduce((t, n) => t + n.replace("0x", ""), "")}`;
}
function Qp(e, t, n, { strict: r } = {}) {
  return Ms(e, { strict: !1 }) ? X0(e, t, n, {
    strict: r
  }) : Y0(e, t, n, {
    strict: r
  });
}
function G0(e, t) {
  if (typeof t == "number" && t > 0 && t > ot(e) - 1)
    throw new B0({
      offset: t,
      position: "start",
      size: ot(e)
    });
}
function Z0(e, t, n) {
  if (typeof t == "number" && typeof n == "number" && ot(e) !== n - t)
    throw new B0({
      offset: n,
      position: "end",
      size: ot(e)
    });
}
function Y0(e, t, n, { strict: r } = {}) {
  G0(e, t);
  const i = e.slice(t, n);
  return r && Z0(i, t, n), i;
}
function X0(e, t, n, { strict: r } = {}) {
  G0(e, t);
  const i = `0x${e.replace("0x", "").slice((t ?? 0) * 2, (n ?? e.length) * 2)}`;
  return r && Z0(i, t, n), i;
}
const $T = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, J0 = /^(u?int)(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/;
function eh(e, t) {
  if (e.length !== t.length)
    throw new WC({
      expectedLength: e.length,
      givenLength: t.length
    });
  const n = UT({
    params: e,
    values: t
  });
  return nh(n);
}
function UT({ params: e, values: t }) {
  const n = [];
  for (let r = 0; r < e.length; r++)
    n.push(th({ param: e[r], value: t[r] }));
  return n;
}
function th({ param: e, value: t }) {
  const n = kl(e.type);
  if (n) {
    const [r, i] = n;
    return HT(t, { length: r, param: { ...e, type: i } });
  }
  if (e.type === "tuple")
    return FT(t, {
      param: e
    });
  if (e.type === "address")
    return zT(t);
  if (e.type === "bool")
    return NT(t);
  if (e.type.startsWith("uint") || e.type.startsWith("int")) {
    const r = e.type.startsWith("int"), [, , i = "256"] = J0.exec(e.type) ?? [];
    return MT(t, {
      signed: r,
      size: Number(i)
    });
  }
  if (e.type.startsWith("bytes"))
    return LT(t, { param: e });
  if (e.type === "string")
    return DT(t);
  throw new GC(e.type, {
    docsPath: "/docs/contract/encodeAbiParameters"
  });
}
function nh(e) {
  let t = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: a, encoded: s } = e[o];
    a ? t += 32 : t += ot(s);
  }
  const n = [], r = [];
  let i = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: a, encoded: s } = e[o];
    a ? (n.push(pe(t + i, { size: 32 })), r.push(s), i += ot(s)) : n.push(s);
  }
  return Tn([...n, ...r]);
}
function zT(e) {
  if (!po(e))
    throw new fo({ address: e });
  return { dynamic: !1, encoded: fi(e.toLowerCase()) };
}
function HT(e, { length: t, param: n }) {
  const r = t === null;
  if (!Array.isArray(e))
    throw new YC(e);
  if (!r && e.length !== t)
    throw new jC({
      expectedLength: t,
      givenLength: e.length,
      type: `${n.type}[${t}]`
    });
  let i = e.length === 0 && uf(n);
  const o = [];
  for (let a = 0; a < e.length; a++) {
    const s = th({ param: n, value: e[a] });
    s.dynamic && (i = !0), o.push(s);
  }
  if (r || i) {
    const a = nh(o);
    if (r) {
      const s = pe(o.length, { size: 32 });
      return {
        dynamic: !0,
        encoded: Tn([s, a])
      };
    }
    if (i)
      return { dynamic: !0, encoded: a };
  }
  return {
    dynamic: !1,
    encoded: Tn(o.map(({ encoded: a }) => a))
  };
}
function LT(e, { param: t }) {
  const [, n] = t.type.split("bytes"), r = ot(e);
  if (!n) {
    let i = e;
    return r % 32 !== 0 && (i = fi(i, {
      dir: "right",
      size: Math.ceil((e.length - 2) / 2 / 32) * 32
    })), {
      dynamic: !0,
      encoded: Tn([
        fi(pe(r, { size: 32 })),
        i
      ])
    };
  }
  if (r !== Number.parseInt(n, 10))
    throw new VC({
      expectedSize: Number.parseInt(n, 10),
      value: e
    });
  return { dynamic: !1, encoded: fi(e, { dir: "right" }) };
}
function NT(e) {
  if (typeof e != "boolean")
    throw new ye(`Invalid boolean value: "${e}" (type: ${typeof e}). Expected: \`true\` or \`false\`.`);
  return { dynamic: !1, encoded: fi(U0(e)) };
}
function MT(e, { signed: t, size: n = 256 }) {
  if (typeof n == "number") {
    const r = 2n ** (BigInt(n) - (t ? 1n : 0n)) - 1n, i = t ? -r - 1n : 0n;
    if (e > r || e < i)
      throw new Gp({
        max: r.toString(),
        min: i.toString(),
        signed: t,
        size: n / 8,
        value: e.toString()
      });
  }
  return {
    dynamic: !1,
    encoded: pe(e, {
      size: 32,
      signed: t
    })
  };
}
function DT(e) {
  const t = z0(e), n = Math.ceil(ot(t) / 32), r = [];
  for (let i = 0; i < n; i++)
    r.push(fi(Qp(t, i * 32, (i + 1) * 32), {
      dir: "right"
    }));
  return {
    dynamic: !0,
    encoded: Tn([
      fi(pe(ot(t), { size: 32 })),
      ...r
    ])
  };
}
function FT(e, { param: t }) {
  let n = !1;
  const r = [];
  for (let i = 0; i < t.components.length; i++) {
    const o = t.components[i], a = Array.isArray(e) ? i : o.name, s = th({
      param: o,
      value: e[a]
    });
    r.push(s), s.dynamic && (n = !0);
  }
  return {
    dynamic: n,
    encoded: n ? nh(r) : Tn(r.map(({ encoded: i }) => i))
  };
}
function kl(e) {
  const t = e.match(/^(.*)\[(\d+)?\]$/);
  return t ? (
    // Return `null` if the array is dynamic.
    [t[2] ? Number(t[2]) : null, t[1]]
  ) : void 0;
}
function uf(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components.some(uf);
  const n = kl(t);
  return n ? uf({ ...e, type: n[1] }) : !1;
}
const jT = (e) => Qp(OT(e), 0, 4);
class Ew extends ye {
  constructor({ offset: t }) {
    super(`Offset \`${t}\` cannot be negative.`, {
      name: "NegativeOffsetError"
    });
  }
}
class VT extends ye {
  constructor({ length: t, position: n }) {
    super(`Position \`${n}\` is out of bounds (\`0 < position < ${t}\`).`, { name: "PositionOutOfBoundsError" });
  }
}
class WT extends ye {
  constructor({ count: t, limit: n }) {
    super(`Recursive read limit of \`${n}\` exceeded (recursive read count: \`${t}\`).`, { name: "RecursiveReadLimitExceededError" });
  }
}
const qT = {
  bytes: new Uint8Array(),
  dataView: new DataView(new ArrayBuffer(0)),
  position: 0,
  positionReadCount: /* @__PURE__ */ new Map(),
  recursiveReadCount: 0,
  recursiveReadLimit: Number.POSITIVE_INFINITY,
  assertReadLimit() {
    if (this.recursiveReadCount >= this.recursiveReadLimit)
      throw new WT({
        count: this.recursiveReadCount + 1,
        limit: this.recursiveReadLimit
      });
  },
  assertPosition(e) {
    if (e < 0 || e > this.bytes.length - 1)
      throw new VT({
        length: this.bytes.length,
        position: e
      });
  },
  decrementPosition(e) {
    if (e < 0)
      throw new Ew({ offset: e });
    const t = this.position - e;
    this.assertPosition(t), this.position = t;
  },
  getReadCount(e) {
    return this.positionReadCount.get(e || this.position) || 0;
  },
  incrementPosition(e) {
    if (e < 0)
      throw new Ew({ offset: e });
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
function rh(e, { recursiveReadLimit: t = 8192 } = {}) {
  const n = Object.create(qT);
  return n.bytes = e, n.dataView = new DataView(e.buffer ?? e, e.byteOffset, e.byteLength), n.positionReadCount = /* @__PURE__ */ new Map(), n.recursiveReadLimit = t, n;
}
function GT(e, t = {}) {
  typeof t.size < "u" && ar(e, { size: t.size });
  const n = Ft(e, t);
  return $0(n, t);
}
function ZT(e, t = {}) {
  let n = e;
  if (typeof t.size < "u" && (ar(n, { size: t.size }), n = As(n)), n.length > 1 || n[0] > 1)
    throw new JC(n);
  return !!n[0];
}
function Ar(e, t = {}) {
  typeof t.size < "u" && ar(e, { size: t.size });
  const n = Ft(e, t);
  return Zp(n, t);
}
function YT(e, t = {}) {
  let n = e;
  return typeof t.size < "u" && (ar(n, { size: t.size }), n = As(n, { dir: "right" })), new TextDecoder().decode(n);
}
function XT(e, t) {
  const n = typeof t == "string" ? xi(t) : t, r = rh(n);
  if (ot(n) === 0 && e.length > 0)
    throw new FC();
  if (ot(t) && ot(t) < 32)
    throw new DC({
      data: typeof t == "string" ? t : Ft(t),
      params: e,
      size: ot(t)
    });
  let i = 0;
  const o = [];
  for (let a = 0; a < e.length; ++a) {
    const s = e[a];
    i < n.length && r.setPosition(i);
    const [c, d] = Mo(r, s, {
      staticPosition: 0
    });
    i += d, o.push(c);
  }
  return o;
}
function Mo(e, t, { staticPosition: n }) {
  const r = kl(t.type);
  if (r) {
    const [i, o] = r;
    return QT(e, { ...t, type: o }, { length: i, staticPosition: n });
  }
  if (t.type === "tuple")
    return r5(e, t, { staticPosition: n });
  if (t.type === "address")
    return JT(e);
  if (t.type === "bool")
    return e5(e);
  if (t.type.startsWith("bytes"))
    return t5(e, t, { staticPosition: n });
  if (t.type.startsWith("uint") || t.type.startsWith("int"))
    return n5(e, t);
  if (t.type === "string")
    return i5(e, { staticPosition: n });
  throw new ZC(t.type, {
    docsPath: "/docs/contract/decodeAbiParameters"
  });
}
const Iw = 32, ff = 32;
function JT(e) {
  const t = e.readBytes(32);
  return [q0(Ft(Y0(t, -20))), 32];
}
function QT(e, t, { length: n, staticPosition: r }) {
  if (n === null) {
    const a = Ar(e.readBytes(ff)), s = r + a, c = s + Iw;
    e.setPosition(s);
    const d = Ar(e.readBytes(Iw)), l = Cs(t);
    let u = 0;
    const f = [];
    for (let p = 0; p < d; ++p) {
      e.setPosition(c + (l ? p * 32 : u));
      const [y, g] = Mo(e, t, {
        staticPosition: c
      });
      u += g, f.push(y), g === 0 && (e.assertReadLimit(), e._touch());
    }
    return e.setPosition(r + 32), [f, 32];
  }
  if (Cs(t)) {
    const a = Ar(e.readBytes(ff)), s = r + a, c = [];
    for (let d = 0; d < n; ++d) {
      e.setPosition(s + d * 32);
      const [l] = Mo(e, t, {
        staticPosition: s
      });
      c.push(l);
    }
    return e.setPosition(r + 32), [c, 32];
  }
  let i = 0;
  const o = [];
  for (let a = 0; a < n; ++a) {
    const [s, c] = Mo(e, t, {
      staticPosition: r + i
    });
    i += c, o.push(s), c === 0 && (e.assertReadLimit(), e._touch());
  }
  return [o, i];
}
function e5(e) {
  return [ZT(e.readBytes(32), { size: 32 }), 32];
}
function t5(e, t, { staticPosition: n }) {
  const [r, i] = t.type.split("bytes");
  if (!i) {
    const a = Ar(e.readBytes(32));
    e.setPosition(n + a);
    const s = Ar(e.readBytes(32));
    if (s === 0)
      return e.setPosition(n + 32), ["0x", 32];
    const c = e.readBytes(s);
    return e.setPosition(n + 32), [Ft(c), 32];
  }
  return [Ft(e.readBytes(Number.parseInt(i, 10), 32)), 32];
}
function n5(e, t) {
  const n = t.type.startsWith("int"), r = Number.parseInt(t.type.split("int")[1] || "256", 10), i = e.readBytes(32);
  return [
    r > 48 ? GT(i, { signed: n }) : Ar(i, { signed: n }),
    32
  ];
}
function r5(e, t, { staticPosition: n }) {
  const r = t.components.length === 0 || t.components.some(({ name: a }) => !a), i = r ? [] : {};
  let o = 0;
  if (Cs(t)) {
    const a = Ar(e.readBytes(ff)), s = n + a;
    for (let c = 0; c < t.components.length; ++c) {
      const d = t.components[c];
      e.setPosition(s + o);
      const [l, u] = Mo(e, d, {
        staticPosition: s
      });
      o += u, i[r ? c : d?.name] = l;
    }
    return e.setPosition(n + 32), [i, 32];
  }
  for (let a = 0; a < t.components.length; ++a) {
    const s = t.components[a], [c, d] = Mo(e, s, {
      staticPosition: n
    });
    i[r ? a : s?.name] = c, o += d;
  }
  return [i, o];
}
function i5(e, { staticPosition: t }) {
  const n = Ar(e.readBytes(32)), r = t + n;
  e.setPosition(r);
  const i = Ar(e.readBytes(32));
  if (i === 0)
    return e.setPosition(t + 32), ["", 32];
  const o = e.readBytes(i, 32), a = YT(As(o));
  return e.setPosition(t + 32), [a, 32];
}
function Cs(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components?.some(Cs);
  const n = kl(e.type);
  return !!(n && Cs({ ...e, type: n[1] }));
}
const o5 = (e, t, n) => JSON.stringify(e, (r, i) => typeof i == "bigint" ? i.toString() : i, n), a5 = {
  ether: -9,
  wei: 9
};
function s5(e, t) {
  let n = e.toString();
  const r = n.startsWith("-");
  r && (n = n.slice(1)), n = n.padStart(t, "0");
  let [i, o] = [
    n.slice(0, n.length - t),
    n.slice(n.length - t)
  ];
  return o = o.replace(/(0+)$/, ""), `${r ? "-" : ""}${i || "0"}${o ? `.${o}` : ""}`;
}
function pf(e, t = "wei") {
  return s5(e, a5[t]);
}
function c5(e) {
  const t = Object.entries(e).map(([r, i]) => i === void 0 || i === !1 ? null : [r, i]).filter(Boolean), n = t.reduce((r, [i]) => Math.max(r, i.length), 0);
  return t.map(([r, i]) => `  ${`${r}:`.padEnd(n + 1)}  ${i}`).join(`
`);
}
class d5 extends ye {
  constructor({ transaction: t }) {
    super("Cannot infer a transaction type from provided transaction.", {
      metaMessages: [
        "Provided Transaction:",
        "{",
        c5(t),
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
class l5 extends ye {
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
class u5 extends ye {
  constructor({ storageKey: t }) {
    super(`Size for storage key "${t}" is invalid. Expected 32 bytes. Got ${Math.floor((t.length - 2) / 2)} bytes.`, { name: "InvalidStorageKeySizeError" });
  }
}
function la(e, t = "hex") {
  const n = Q0(e), r = rh(new Uint8Array(n.length));
  return n.encode(r), t === "hex" ? Ft(r.bytes) : r.bytes;
}
function Q0(e) {
  return Array.isArray(e) ? f5(e.map((t) => Q0(t))) : p5(e);
}
function f5(e) {
  const t = e.reduce((i, o) => i + o.length, 0), n = ek(t);
  return {
    length: t <= 55 ? 1 + t : 1 + n + t,
    encode(i) {
      t <= 55 ? i.pushByte(192 + t) : (i.pushByte(247 + n), n === 1 ? i.pushUint8(t) : n === 2 ? i.pushUint16(t) : n === 3 ? i.pushUint24(t) : i.pushUint32(t));
      for (const { encode: o } of e)
        o(i);
    }
  };
}
function p5(e) {
  const t = typeof e == "string" ? xi(e) : e, n = ek(t.length);
  return {
    length: t.length === 1 && t[0] < 128 ? 1 : t.length <= 55 ? 1 + t.length : 1 + n + t.length,
    encode(i) {
      t.length === 1 && t[0] < 128 ? i.pushBytes(t) : t.length <= 55 ? (i.pushByte(128 + t.length), i.pushBytes(t)) : (i.pushByte(183 + n), n === 1 ? i.pushUint8(t.length) : n === 2 ? i.pushUint16(t.length) : n === 3 ? i.pushUint24(t.length) : i.pushUint32(t.length), i.pushBytes(t));
    }
  };
}
function ek(e) {
  if (e < 2 ** 8)
    return 1;
  if (e < 2 ** 16)
    return 2;
  if (e < 2 ** 24)
    return 3;
  if (e < 2 ** 32)
    return 4;
  throw new ye("Length is too large.");
}
class xl extends ye {
  constructor({ cause: t, maxFeePerGas: n } = {}) {
    super(`The fee cap (\`maxFeePerGas\`${n ? ` = ${pf(n)} gwei` : ""}) cannot be higher than the maximum allowed value (2^256-1).`, {
      cause: t,
      name: "FeeCapTooHighError"
    });
  }
}
Object.defineProperty(xl, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max fee per gas higher than 2\^256-1|fee cap higher than 2\^256-1/
});
class tk extends ye {
  constructor({ cause: t, maxPriorityFeePerGas: n, maxFeePerGas: r } = {}) {
    super([
      `The provided tip (\`maxPriorityFeePerGas\`${n ? ` = ${pf(n)} gwei` : ""}) cannot be higher than the fee cap (\`maxFeePerGas\`${r ? ` = ${pf(r)} gwei` : ""}).`
    ].join(`
`), {
      cause: t,
      name: "TipAboveFeeCapError"
    });
  }
}
Object.defineProperty(tk, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max priority fee per gas higher than max fee per gas|tip higher than fee cap/
});
const ih = 2n ** 256n - 1n;
function nk(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((o) => xi(o)) : e.blobs, i = [];
  for (const o of r)
    i.push(Uint8Array.from(t.blobToKzgCommitment(o)));
  return n === "bytes" ? i : i.map((o) => Ft(o));
}
function rk(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((a) => xi(a)) : e.blobs, i = typeof e.commitments[0] == "string" ? e.commitments.map((a) => xi(a)) : e.commitments, o = [];
  for (let a = 0; a < r.length; a++) {
    const s = r[a], c = i[a];
    o.push(Uint8Array.from(t.computeBlobKzgProof(s, c)));
  }
  return n === "bytes" ? o : o.map((a) => Ft(a));
}
function h5(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), a = Number(n >> i & o), s = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, a, r), e.setUint32(t + d, s, r);
}
function y5(e, t, n) {
  return e & t ^ ~e & n;
}
function w5(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
class g5 extends N0 {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = ou(this.buffer);
  }
  update(t) {
    Ld(this), t = Xp(t), Is(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = ou(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    Ld(this), L0(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, Ps(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    h5(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const s = ou(t), c = this.outputLen;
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
const Yr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), m5 = /* @__PURE__ */ Uint32Array.from([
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
]), Xr = /* @__PURE__ */ new Uint32Array(64);
class b5 extends g5 {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = Yr[0] | 0, this.B = Yr[1] | 0, this.C = Yr[2] | 0, this.D = Yr[3] | 0, this.E = Yr[4] | 0, this.F = Yr[5] | 0, this.G = Yr[6] | 0, this.H = Yr[7] | 0;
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
      Xr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Xr[u - 15], p = Xr[u - 2], y = Hn(f, 7) ^ Hn(f, 18) ^ f >>> 3, g = Hn(p, 17) ^ Hn(p, 19) ^ p >>> 10;
      Xr[u] = g + Xr[u - 7] + y + Xr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Hn(s, 6) ^ Hn(s, 11) ^ Hn(s, 25), p = l + f + y5(s, c, d) + m5[u] + Xr[u] | 0, g = (Hn(r, 2) ^ Hn(r, 13) ^ Hn(r, 22)) + w5(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    Ps(Xr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Ps(this.buffer);
  }
}
const v5 = /* @__PURE__ */ M0(() => new b5()), k5 = v5;
function x5(e, t) {
  return k5(Ms(e, { strict: !1 }) ? Yp(e) : e);
}
function _5(e) {
  const { commitment: t, version: n = 1 } = e, r = e.to ?? (typeof t == "string" ? "hex" : "bytes"), i = x5(t);
  return i.set([n], 0), r === "bytes" ? i : Ft(i);
}
function S5(e) {
  const { commitments: t, version: n } = e, r = e.to ?? (typeof t[0] == "string" ? "hex" : "bytes"), i = [];
  for (const o of t)
    i.push(_5({
      commitment: o,
      to: r,
      version: n
    }));
  return i;
}
const Pw = 6, ik = 32, oh = 4096, ok = ik * oh, Cw = ok * Pw - // terminator byte (0x80).
1 - // zero byte (0x00) appended to each field element.
1 * oh * Pw, ak = 1;
class A5 extends ye {
  constructor({ maxSize: t, size: n }) {
    super("Blob size is too large.", {
      metaMessages: [`Max: ${t} bytes`, `Given: ${n} bytes`],
      name: "BlobSizeTooLargeError"
    });
  }
}
class sk extends ye {
  constructor() {
    super("Blob data must not be empty.", { name: "EmptyBlobError" });
  }
}
class E5 extends ye {
  constructor({ hash: t, size: n }) {
    super(`Versioned hash "${t}" size is invalid.`, {
      metaMessages: ["Expected: 32", `Received: ${n}`],
      name: "InvalidVersionedHashSizeError"
    });
  }
}
class I5 extends ye {
  constructor({ hash: t, version: n }) {
    super(`Versioned hash "${t}" version is invalid.`, {
      metaMessages: [
        `Expected: ${ak}`,
        `Received: ${n}`
      ],
      name: "InvalidVersionedHashVersionError"
    });
  }
}
function P5(e) {
  const t = e.to ?? (typeof e.data == "string" ? "hex" : "bytes"), n = typeof e.data == "string" ? xi(e.data) : e.data, r = ot(n);
  if (!r)
    throw new sk();
  if (r > Cw)
    throw new A5({
      maxSize: Cw,
      size: r
    });
  const i = [];
  let o = !0, a = 0;
  for (; o; ) {
    const s = rh(new Uint8Array(ok));
    let c = 0;
    for (; c < oh; ) {
      const d = n.slice(a, a + (ik - 1));
      if (s.pushByte(0), s.pushBytes(d), d.length < 31) {
        s.pushByte(128), o = !1;
        break;
      }
      c++, a += 31;
    }
    i.push(s);
  }
  return t === "bytes" ? i.map((s) => s.bytes) : i.map((s) => Ft(s.bytes));
}
function C5(e) {
  const { data: t, kzg: n, to: r } = e, i = e.blobs ?? P5({ data: t, to: r }), o = e.commitments ?? nk({ blobs: i, kzg: n, to: r }), a = e.proofs ?? rk({ blobs: i, commitments: o, kzg: n, to: r }), s = [];
  for (let c = 0; c < i.length; c++)
    s.push({
      blob: i[c],
      commitment: o[c],
      proof: a[c]
    });
  return s;
}
function T5(e) {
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
  throw new d5({ transaction: e });
}
class _l extends ye {
  constructor({ chainId: t }) {
    super(typeof t == "number" ? `Chain ID "${t}" is invalid.` : "Chain ID is invalid.", { name: "InvalidChainIdError" });
  }
}
function O5(e) {
  const { authorizationList: t } = e;
  if (t)
    for (const n of t) {
      const { chainId: r } = n, i = n.address;
      if (!po(i))
        throw new fo({ address: i });
      if (r < 0)
        throw new _l({ chainId: r });
    }
  ah(e);
}
function R5(e) {
  const { blobVersionedHashes: t } = e;
  if (t) {
    if (t.length === 0)
      throw new sk();
    for (const n of t) {
      const r = ot(n), i = Zp(Qp(n, 0, 1));
      if (r !== 32)
        throw new E5({ hash: n, size: r });
      if (i !== ak)
        throw new I5({
          hash: n,
          version: i
        });
    }
  }
  ah(e);
}
function ah(e) {
  const { chainId: t, maxPriorityFeePerGas: n, maxFeePerGas: r, to: i } = e;
  if (t <= 0)
    throw new _l({ chainId: t });
  if (i && !po(i))
    throw new fo({ address: i });
  if (r && r > ih)
    throw new xl({ maxFeePerGas: r });
  if (n && r && n > r)
    throw new tk({ maxFeePerGas: r, maxPriorityFeePerGas: n });
}
function B5(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (t <= 0)
    throw new _l({ chainId: t });
  if (o && !po(o))
    throw new fo({ address: o });
  if (n || i)
    throw new ye("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid EIP-2930 Transaction attribute.");
  if (r && r > ih)
    throw new xl({ maxFeePerGas: r });
}
function K5(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (o && !po(o))
    throw new fo({ address: o });
  if (typeof t < "u" && t <= 0)
    throw new _l({ chainId: t });
  if (n || i)
    throw new ye("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid Legacy Transaction attribute.");
  if (r && r > ih)
    throw new xl({ maxFeePerGas: r });
}
function Sl(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const { address: r, storageKeys: i } = e[n];
    for (let o = 0; o < i.length; o++)
      if (i[o].length - 2 !== 64)
        throw new u5({ storageKey: i[o] });
    if (!po(r, { strict: !1 }))
      throw new fo({ address: r });
    t.push([r, i]);
  }
  return t;
}
function $5(e, t) {
  const n = T5(e);
  return n === "eip1559" ? H5(e, t) : n === "eip2930" ? L5(e, t) : n === "eip4844" ? z5(e, t) : n === "eip7702" ? U5(e, t) : N5(e);
}
function U5(e, t) {
  const { authorizationList: n, chainId: r, gas: i, nonce: o, to: a, value: s, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  O5(e);
  const f = Sl(l), p = M5(n);
  return Tn([
    "0x04",
    la([
      pe(r),
      o ? pe(o) : "0x",
      d ? pe(d) : "0x",
      c ? pe(c) : "0x",
      i ? pe(i) : "0x",
      a ?? "0x",
      s ? pe(s) : "0x",
      u ?? "0x",
      f,
      p,
      ...Ds(e, t)
    ])
  ]);
}
function z5(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: a, maxFeePerBlobGas: s, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  R5(e);
  let f = e.blobVersionedHashes, p = e.sidecars;
  if (e.blobs && (typeof f > "u" || typeof p > "u")) {
    const x = typeof e.blobs[0] == "string" ? e.blobs : e.blobs.map((R) => Ft(R)), b = e.kzg, k = nk({
      blobs: x,
      kzg: b
    });
    if (typeof f > "u" && (f = S5({
      commitments: k
    })), typeof p > "u") {
      const R = rk({ blobs: x, commitments: k, kzg: b });
      p = C5({ blobs: x, commitments: k, proofs: R });
    }
  }
  const y = Sl(l), g = [
    pe(n),
    i ? pe(i) : "0x",
    d ? pe(d) : "0x",
    c ? pe(c) : "0x",
    r ? pe(r) : "0x",
    o ?? "0x",
    a ? pe(a) : "0x",
    u ?? "0x",
    y,
    s ? pe(s) : "0x",
    f ?? [],
    ...Ds(e, t)
  ], w = [], m = [], v = [];
  if (p)
    for (let x = 0; x < p.length; x++) {
      const { blob: b, commitment: k, proof: R } = p[x];
      w.push(b), m.push(k), v.push(R);
    }
  return Tn([
    "0x03",
    // If sidecars are enabled, envelope turns into a "wrapper":
    la(p ? [g, w, m, v] : g)
  ]);
}
function H5(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: a, maxFeePerGas: s, maxPriorityFeePerGas: c, accessList: d, data: l } = e;
  ah(e);
  const u = Sl(d), f = [
    pe(n),
    i ? pe(i) : "0x",
    c ? pe(c) : "0x",
    s ? pe(s) : "0x",
    r ? pe(r) : "0x",
    o ?? "0x",
    a ? pe(a) : "0x",
    l ?? "0x",
    u,
    ...Ds(e, t)
  ];
  return Tn([
    "0x02",
    la(f)
  ]);
}
function L5(e, t) {
  const { chainId: n, gas: r, data: i, nonce: o, to: a, value: s, accessList: c, gasPrice: d } = e;
  B5(e);
  const l = Sl(c), u = [
    pe(n),
    o ? pe(o) : "0x",
    d ? pe(d) : "0x",
    r ? pe(r) : "0x",
    a ?? "0x",
    s ? pe(s) : "0x",
    i ?? "0x",
    l,
    ...Ds(e, t)
  ];
  return Tn([
    "0x01",
    la(u)
  ]);
}
function N5(e, t) {
  const { chainId: n = 0, gas: r, data: i, nonce: o, to: a, value: s, gasPrice: c } = e;
  K5(e);
  let d = [
    o ? pe(o) : "0x",
    c ? pe(c) : "0x",
    r ? pe(r) : "0x",
    a ?? "0x",
    s ? pe(s) : "0x",
    i ?? "0x"
  ];
  return n > 0 && (d = [
    ...d,
    pe(n),
    "0x",
    "0x"
  ]), la(d);
}
function Ds(e, t) {
  const n = t ?? e, { v: r, yParity: i } = n;
  if (typeof n.r > "u")
    return [];
  if (typeof n.s > "u")
    return [];
  if (typeof r > "u" && typeof i > "u")
    return [];
  const o = As(n.r), a = As(n.s);
  return [typeof i == "number" ? i ? pe(1) : "0x" : r === 0n ? "0x" : r === 1n ? pe(1) : r === 27n ? "0x" : pe(1), o === "0x00" ? "0x" : o, a === "0x00" ? "0x" : a];
}
function M5(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (const n of e) {
    const { chainId: r, nonce: i, ...o } = n, a = n.address;
    t.push([
      r ? Es(r) : "0x",
      a,
      i ? Es(i) : "0x",
      ...Ds({}, o)
    ]);
  }
  return t;
}
class D5 extends ye {
  constructor({ domain: t }) {
    super(`Invalid domain "${o5(t)}".`, {
      metaMessages: ["Must be a valid EIP-712 domain."]
    });
  }
}
class F5 extends ye {
  constructor({ primaryType: t, types: n }) {
    super(`Invalid primary type \`${t}\` must be one of \`${JSON.stringify(Object.keys(n))}\`.`, {
      docsPath: "/api/glossary/Errors#typeddatainvalidprimarytypeerror",
      metaMessages: ["Check that the primary type is a key in `types`."]
    });
  }
}
class j5 extends ye {
  constructor({ type: t }) {
    super(`Struct type "${t}" is invalid.`, {
      metaMessages: ["Struct type must not be a Solidity type."],
      name: "InvalidStructTypeError"
    });
  }
}
function V5(e) {
  const { domain: t, message: n, primaryType: r, types: i } = e, o = (a, s) => {
    for (const c of a) {
      const { name: d, type: l } = c, u = s[d], f = l.match(J0);
      if (f && (typeof u == "number" || typeof u == "bigint")) {
        const [g, w, m] = f;
        pe(u, {
          signed: w === "int",
          size: Number.parseInt(m, 10) / 8
        });
      }
      if (l === "address" && typeof u == "string" && !po(u))
        throw new fo({ address: u });
      const p = l.match($T);
      if (p) {
        const [g, w] = p;
        if (w && ot(u) !== Number.parseInt(w, 10))
          throw new qC({
            expectedSize: Number.parseInt(w, 10),
            givenSize: ot(u)
          });
      }
      const y = i[l];
      y && (W5(l), o(y, u));
    }
  };
  if (i.EIP712Domain && t) {
    if (typeof t != "object")
      throw new D5({ domain: t });
    o(i.EIP712Domain, t);
  }
  if (r !== "EIP712Domain")
    if (i[r])
      o(i[r], n);
    else
      throw new F5({ primaryType: r, types: i });
}
function ck({ domain: e }) {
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
function W5(e) {
  if (e === "address" || e === "bool" || e === "string" || e.startsWith("bytes") || e.startsWith("uint") || e.startsWith("int"))
    throw new j5({ type: e });
}
function q5(e) {
  const { domain: t = {}, message: n, primaryType: r } = e, i = {
    EIP712Domain: ck({ domain: t }),
    ...e.types
  };
  V5({
    domain: t,
    message: n,
    primaryType: r,
    types: i
  });
  const o = ["0x1901"];
  return t && o.push(G5({
    domain: t,
    types: i
  })), r !== "EIP712Domain" && o.push(dk({
    data: n,
    primaryType: r,
    types: i
  })), qn(BT(o));
}
function G5({ domain: e, types: t }) {
  return dk({
    data: e,
    primaryType: "EIP712Domain",
    types: t
  });
}
function dk({ data: e, primaryType: t, types: n }) {
  const r = lk({
    data: e,
    primaryType: t,
    types: n
  });
  return qn(r);
}
function lk({ data: e, primaryType: t, types: n }) {
  const r = [{ type: "bytes32" }], i = [Z5({ primaryType: t, types: n })];
  for (const o of n[t]) {
    const [a, s] = fk({
      types: n,
      name: o.name,
      type: o.type,
      value: e[o.name]
    });
    r.push(a), i.push(s);
  }
  return eh(r, i);
}
function Z5({ primaryType: e, types: t }) {
  const n = Es(Y5({ primaryType: e, types: t }));
  return qn(n);
}
function Y5({ primaryType: e, types: t }) {
  let n = "";
  const r = uk({ primaryType: e, types: t });
  r.delete(e);
  const i = [e, ...Array.from(r).sort()];
  for (const o of i)
    n += `${o}(${t[o].map(({ name: a, type: s }) => `${s} ${a}`).join(",")})`;
  return n;
}
function uk({ primaryType: e, types: t }, n = /* @__PURE__ */ new Set()) {
  const i = e.match(/^\w*/u)?.[0];
  if (n.has(i) || t[i] === void 0)
    return n;
  n.add(i);
  for (const o of t[i])
    uk({ primaryType: o.type, types: t }, n);
  return n;
}
function fk({ types: e, name: t, type: n, value: r }) {
  if (e[n] !== void 0)
    return [
      { type: "bytes32" },
      qn(lk({ data: r, primaryType: n, types: e }))
    ];
  if (n === "bytes")
    return [{ type: "bytes32" }, qn(r)];
  if (n === "string")
    return [{ type: "bytes32" }, qn(Es(r))];
  if (n.lastIndexOf("]") === n.length - 1) {
    const i = n.slice(0, n.lastIndexOf("[")), o = r.map((a) => fk({
      name: t,
      type: i,
      types: e,
      value: a
    }));
    return [
      { type: "bytes32" },
      qn(eh(o.map(([a]) => a), o.map(([, a]) => a)))
    ];
  }
  return [{ type: n }, r];
}
function X5(e) {
  const t = X0(e, 0, 1);
  if (t === "0x04")
    return "eip7702";
  if (t === "0x03")
    return "eip4844";
  if (t === "0x02")
    return "eip1559";
  if (t === "0x01")
    return "eip2930";
  if (t !== "0x" && Zp(t) >= 192)
    return "legacy";
  throw new l5({ serializedType: t });
}
const Tw = "bitcoin-taproot-keypath-v1", Ow = "bip341-sighash-default-keypath", pk = ["bitcoin", "testnet", "signet", "regtest"], ua = 21000000n * 100000000n, hk = 137, yk = /^[0-9a-f]+$/, J5 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", Q5 = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", e6 = 734539939, t6 = 1;
function ke(e) {
  throw new h("invalid_payload", e);
}
function Rw(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && ke(`${t} must be an object`), e;
}
function Bw(e, t, n) {
  const r = Object.keys(e).filter((o) => !t.includes(o));
  r.length > 0 && ke(`${n} carries unsupported fields: ${r.sort().join(", ")}`);
  const i = t.filter((o) => !(o in e));
  i.length > 0 && ke(`${n} is missing required fields: ${i.join(", ")}`);
}
function qc(e, t, n) {
  return (typeof e != "string" || n !== void 0 && e.length !== n || e.length === 0 || !yk.test(e)) && ke(`${t} must be lowercase hexadecimal${n === void 0 ? "" : ` of length ${n}`}`), e;
}
function n6(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < n || e > r) && ke(`${t} must be an integer in ${n}..${r}`), e;
}
function je(...e) {
  const t = new Uint8Array(e.reduce((r, i) => r + i.length, 0));
  let n = 0;
  for (const r of e)
    t.set(r, n), n += r.length;
  return t;
}
function Ao(e, t, n, r) {
  return t + n > e.length && ke(`transaction is truncated while reading ${r}`), [e.slice(t, t + n), t + n];
}
function Pc(e, t, n) {
  t >= e.length && ke(`transaction is truncated before ${n}`);
  const r = e[t];
  return r >= 253 && ke(`${n} must use a single-byte CompactSize`), [r, t + 1];
}
function cu(e) {
  return ((e[0] ?? 0) | (e[1] ?? 0) << 8 | (e[2] ?? 0) << 16 | (e[3] ?? 0) << 24) >>> 0;
}
function r6(e) {
  let t = 0n;
  for (let n = 0; n < 8; n += 1) t |= BigInt(e[n] ?? 0) << BigInt(n * 8);
  return t;
}
function Tt(e) {
  return new Uint8Array([e & 255, e >>> 8 & 255, e >>> 16 & 255, e >>> 24 & 255]);
}
function Nd(e) {
  const t = new Uint8Array(8);
  let n = e;
  for (let r = 0; r < 8; r += 1)
    t[r] = Number(n & 0xffn), n >>= 8n;
  return t;
}
function wk(e) {
  if (e.length === 25 && e[0] === 118 && e[1] === 169 && e[2] === 20 && e[23] === 136 && e[24] === 172) return "p2pkh";
  if (e.length === 23 && e[0] === 169 && e[1] === 20 && e[22] === 135) return "p2sh";
  if (e.length === 22 && e[0] === 0 && e[1] === 20) return "p2wpkh";
  if (e.length === 34 && e[0] === 0 && e[1] === 32) return "p2wsh";
  if (e.length === 34 && e[0] === 81 && e[1] === 32) return "p2tr";
  ke("transaction output uses an unsupported script template");
}
function gk(e) {
  (e.length === 0 || e.length % 2 || e.length > hk * 2 || !yk.test(e)) && ke("unsignedTransaction must be lowercase hex, without 0x or whitespace, and at most 137 bytes");
  const t = Uint8Array.from(e.match(/../g), (K) => Number.parseInt(K, 16));
  (t.length < 4 || t[0] !== 2 || t[1] !== 0 || t[2] !== 0 || t[3] !== 0) && ke("transaction version must be exactly 2");
  let n = 4;
  const [r, i] = Pc(t, n, "input count");
  n = i, r !== 1 && ke("transaction must contain exactly one input");
  const [o, a] = Ao(t, n, 32, "outpoint hash");
  n = a, o.every((K) => K === 0) && ke("outpoint hash must not be null");
  const [s, c] = Ao(t, n, 4, "outpoint index");
  n = c;
  const d = cu(s), [l, u] = Pc(t, n, "scriptSig length");
  n = u, l !== 0 && ke("scriptSig must be empty");
  const [f, p] = Ao(t, n, 4, "sequence");
  n = p;
  const y = cu(f);
  y !== 4294967293 && y !== 4294967294 && y !== 4294967295 && ke("sequence must be 0xfffffffd, 0xfffffffe, or 0xffffffff");
  const [g, w] = Pc(t, n, "output count");
  n = w, g !== 1 && g !== 2 && ke("transaction must contain one or two outputs");
  const m = [], v = { p2pkh: 546n, p2sh: 540n, p2wpkh: 294n, p2wsh: 330n, p2tr: 330n };
  for (let K = 0; K < g; K += 1) {
    const [H, C] = Ao(t, n, 8, `output ${K} amount`);
    n = C;
    const N = r6(H);
    (N < 1n || N > ua) && ke(`output ${K} amount is outside the Bitcoin money range`);
    const [W, I] = Pc(t, n, `output ${K} script length`);
    n = I;
    const [A, _] = Ao(t, n, W, `output ${K} script`);
    n = _;
    const S = wk(A);
    W !== { p2pkh: 25, p2sh: 23, p2wpkh: 22, p2wsh: 34, p2tr: 34 }[S] && ke(`output ${K} script length is not canonical for ${S}`), N < v[S] && ke(`output ${K} is below the V1 ${S} dust floor`), m.push({ amountSats: N, scriptPubKey: A, kind: S });
  }
  const [x, b] = Ao(t, n, 4, "locktime");
  n = b;
  const k = cu(x);
  k !== 0 && ke("locktime must be exactly zero"), n !== t.length && ke("transaction has trailing bytes");
  const R = m.reduce((K, H) => K + H.amountSats, 0n);
  return (R < 1n || R > ua) && ke("output total is outside the Bitcoin money range"), { raw: t, prevoutHashLe: o, prevoutIndex: d, sequence: y, outputs: m, locktime: k };
}
function i6(e, t) {
  const n = le(new TextEncoder().encode(e));
  return le(je(n, n, t));
}
function o6(e, t, n) {
  const r = je(e.prevoutHashLe, Tt(e.prevoutIndex)), i = je(new Uint8Array([n.length]), n), o = e.outputs.map((s) => je(Nd(s.amountSats), new Uint8Array([s.scriptPubKey.length]), s.scriptPubKey)), a = je(
    new Uint8Array([0, 0]),
    Tt(2),
    Tt(e.locktime),
    le(r),
    le(Nd(t)),
    le(i),
    le(Tt(e.sequence)),
    le(je(...o)),
    new Uint8Array([0]),
    Tt(0)
  );
  return i6("TapSighash", a);
}
function a6(e) {
  return BigInt(`0x${J(e)}`);
}
function hf(e) {
  return Gf(le(e));
}
function Kw(e, t) {
  const n = je(new Uint8Array([e]), t), r = le(le(n)).slice(0, 4), i = je(n, r);
  let o = a6(i), a = "";
  for (; o > 0n; ) {
    const s = Number(o % 58n);
    a = J5[s] + a, o /= 58n;
  }
  for (const s of i) {
    if (s !== 0) break;
    a = `1${a}`;
  }
  return a;
}
function s6(e, t, n) {
  let r = 0, i = 0;
  const o = [], a = (1 << n) - 1;
  for (const s of e)
    for (r = r << t | s, i += t; i >= n; )
      i -= n, o.push(r >> i & a);
  return i > 0 && o.push(r << n - i & a), o;
}
function c6(e) {
  const t = [996825010, 642813549, 513874426, 1027748829, 705979059];
  let n = 1;
  for (const r of e) {
    const i = n >>> 25;
    n = (n & 33554431) << 5 ^ r;
    for (let o = 0; o < 5; o += 1) i >>> o & 1 && (n ^= t[o]);
  }
  return n >>> 0;
}
function du(e, t, n) {
  const r = e === "bitcoin" ? "bc" : e === "regtest" ? "bcrt" : "tb", i = [t, ...s6(n, 8, 5)], o = [...r].map((d) => d.charCodeAt(0) >> 5).concat([0], [...r].map((d) => d.charCodeAt(0) & 31)), a = t === 0 ? t6 : e6, s = c6(o.concat(i, [0, 0, 0, 0, 0, 0])) ^ a, c = Array.from({ length: 6 }, (d, l) => s >>> 5 * (5 - l) & 31);
  return `${r}1${i.concat(c).map((d) => Q5[d]).join("")}`;
}
function Ts(e, t) {
  const n = wk(t), r = e === "bitcoin";
  return n === "p2pkh" ? Kw(r ? 0 : 111, t.slice(3, 23)) : n === "p2sh" ? Kw(r ? 5 : 196, t.slice(2, 22)) : n === "p2wpkh" || n === "p2wsh" ? du(e, 0, t.slice(2)) : du(e, 1, t.slice(2));
}
function d6(e) {
  const t = hf(e), n = je(new Uint8Array([0, 20]), t);
  return [
    je(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    n,
    je(new Uint8Array([169, 20]), hf(n), new Uint8Array([135]))
  ];
}
function Do(e, t) {
  return e.length === t.length && e.every((n, r) => n === t[r]);
}
function Cc(e) {
  const t = e / 100000000n, n = e % 100000000n;
  return n === 0n ? `${t}.00000000` : `${t}.${n.toString().padStart(8, "0")}`;
}
function mk(e, t) {
  const n = e / BigInt(t), r = e % BigInt(t);
  if (r === 0n) return `${n.toString()} sat/vB`;
  const i = (r * 10000n / BigInt(t)).toString().padStart(4, "0").replace(/0+$/, "");
  return `${n.toString()}.${i} sat/vB`;
}
function bk(e) {
  return J(le(le(e.raw)).slice().reverse());
}
function l6(e, t) {
  const n = t.transaction, r = ne("bitcoin.network", { network: e.network }), i = [
    ne("bitcoin.title"),
    ...t.highFeeWarning ? [ne("bitcoin.highFeeWarning"), ""] : [],
    r,
    ne("bitcoin.networkWarning"),
    ne("bitcoin.input", { txid: J(n.prevoutHashLe.slice().reverse()), vout: n.prevoutIndex }),
    ne("bitcoin.inputAmount", { sats: e.prevout.amountSats, btc: Cc(BigInt(e.prevout.amountSats)) }),
    ne("bitcoin.outputs")
  ];
  return n.outputs.forEach((o, a) => {
    const s = t.sameKeyOutputIndexes.includes(a);
    i.push(ne("bitcoin.output", {
      index: a + 1,
      address: Ts(e.network, o.scriptPubKey),
      sats: o.amountSats.toString(),
      btc: Cc(o.amountSats),
      role: ne(s ? "bitcoin.sameKeyReturn" : "bitcoin.recipient")
    }));
  }), i.push(
    ne("bitcoin.fee", { sats: t.feeSats.toString(), btc: Cc(t.feeSats), rate: mk(t.feeSats, t.signedVsize) }),
    ne("bitcoin.vsize", { vsize: t.signedVsize }),
    ne(n.sequence === 4294967293 ? "bitcoin.rbfSignals" : "bitcoin.rbfDoesNotSignal"),
    ne("bitcoin.netLeaving", { sats: t.netLeavingSats.toString(), btc: Cc(t.netLeavingSats) }),
    ne("bitcoin.unsignedTxid", { txid: bk(n) }),
    ne("bitcoin.outputKey", { key: J(t.outputKeyXOnly) })
  ), i.join(`
`);
}
function u6(e, t) {
  const n = Rw(e, "signingContext");
  Bw(n, ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"], "bitcoin signingContext"), n.kind !== Tw && ke("unsupported Bitcoin signing_context kind"), (typeof n.network != "string" || !pk.includes(n.network)) && ke("bitcoin signing_context network is invalid");
  const r = qc(n.unsignedTransaction, "unsignedTransaction");
  r.length > hk * 2 && ke("unsignedTransaction exceeds the 137-byte V1 limit");
  const i = Rw(n.prevout, "signingContext.prevout");
  Bw(i, ["amountSats", "scriptPubKey"], "signingContext.prevout");
  const o = n6(i.amountSats, "prevout.amountSats", 1, Number(ua)), a = qc(i.scriptPubKey, "prevout.scriptPubKey", 68);
  a.startsWith("5120") || ke("prevout.scriptPubKey must be a lowercase P2TR output key script"), n.digestAlgorithm !== Ow && ke("unsupported Bitcoin digest algorithm");
  const s = qc(n.digest, "signingContext.digest", 64);
  return s !== t && ke("Bitcoin signing_context digest must match the sign request digest exactly"), {
    kind: Tw,
    network: n.network,
    unsignedTransaction: r,
    prevout: { amountSats: o, scriptPubKey: a },
    digestAlgorithm: Ow,
    digest: s
  };
}
function vk(e, t, n) {
  const r = u6(e, t), i = gk(r.unsignedTransaction), o = Uint8Array.from(r.prevout.scriptPubKey.match(/../g), (m) => Number.parseInt(m, 16)), a = o.slice(2);
  let s;
  if (n !== void 0) {
    const m = qc(n, "signing public key", 66);
    s = Uint8Array.from(m.match(/../g), (x) => Number.parseInt(x, 16)), s[0] !== 2 && s[0] !== 3 && ke("signing public key must be compressed secp256k1");
    const v = gv(m);
    Do(a, v) || ke("prevout.scriptPubKey does not bind to the signing key's BIP86 output key");
  }
  if (s)
    for (const m of i.outputs)
      d6(s).some((v) => Do(v, m.scriptPubKey)) && ke("transaction sends to a same-key legacy or SegWit-v0 address this workflow cannot spend");
  const c = i.outputs.flatMap((m, v) => Do(m.scriptPubKey, o) ? [v] : []);
  c.length > 1 && ke("transaction may contain at most one same-key P2TR return output");
  const d = i.outputs.reduce((m, v) => m + v.amountSats, 0n), l = BigInt(r.prevout.amountSats) - d;
  l <= 0n && ke("transaction fee must be positive");
  const u = i.raw.length * 4 + 68, f = Math.ceil(u / 4);
  l > 10000n * BigInt(f) && ke("transaction fee rate exceeds the 10,000 sat/vB V1 safety ceiling");
  const p = J(o6(i, BigInt(r.prevout.amountSats), o));
  p !== r.digest && ke("Bitcoin signing_context digest does not match the independently computed BIP341 digest");
  const y = c.reduce((m, v) => m + i.outputs[v].amountSats, 0n), g = l > 100n * BigInt(f) || l * 100n > BigInt(r.prevout.amountSats) * 2n, w = BigInt(r.prevout.amountSats) - y;
  return {
    digest: p,
    display: l6(r, {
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
      spendingAddress: Ts(r.network, o),
      inputTxid: J(i.prevoutHashLe.slice().reverse()),
      inputVout: i.prevoutIndex,
      inputAmountSats: BigInt(r.prevout.amountSats),
      outputs: i.outputs.map((m, v) => ({
        address: Ts(r.network, m.scriptPubKey),
        amountSats: m.amountSats,
        sameKey: c.includes(v)
      })),
      feeSats: l,
      feeRate: mk(l, f),
      signedVsize: f,
      netLeavingSats: w,
      highFeeWarning: g,
      sequence: i.sequence,
      signalsRbf: i.sequence === 4294967293,
      locktime: i.locktime,
      unsignedTxid: bk(i),
      ...n !== void 0 ? { internalKeyXOnly: n.slice(2).toLowerCase() } : {},
      outputKeyXOnly: J(a),
      unsignedTransaction: r.unsignedTransaction,
      prevoutScriptPubKey: r.prevout.scriptPubKey
    },
    transaction: i,
    outputKeyXOnly: a
  };
}
const $w = `avault-agent-operation:v1
`;
function Eo(e) {
  if (typeof e != "object" || e === null || Array.isArray(e)) throw new Error("signing context is malformed");
  return e;
}
function Uw(e) {
  return e.startsWith("0x") ? e.toLowerCase() : `0x${e.toLowerCase()}`;
}
function lu(e, t) {
  const n = Uw(e), r = Uw(t);
  if (n !== r)
    throw new Error("signing digest does not match verified context");
  return r.slice(2);
}
function Gc(e) {
  return typeof e == "bigint" ? e.toString() : typeof e == "string" || typeof e == "number" || typeof e == "boolean" ? String(e) : e == null ? "" : Fo(e);
}
function Fo(e) {
  if (typeof e == "bigint") return JSON.stringify(e.toString());
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(Fo).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${Fo(t[n])}`).join(",")}}`;
}
const f6 = NC([
  "function approve(address spender,uint256 amount)",
  // A common extension, not an EIP-20 method: the amount is added to the current allowance.
  "function increaseAllowance(address spender,uint256 addedValue)",
  "function transfer(address to,uint256 amount)",
  "function transferFrom(address from,address to,uint256 amount)",
  "function permit(address owner,address spender,uint256 value,uint256 deadline,uint8 v,bytes32 r,bytes32 s)",
  "function setApprovalForAll(address operator,bool approved)",
  "function safeTransferFrom(address from,address to,uint256 tokenId)",
  "function safeTransferFrom(address from,address to,uint256 tokenId,bytes data)"
]), p6 = {
  approve: "ERC-20/ERC-721 approve",
  increaseAllowance: "ERC-20 increaseAllowance (extension)",
  transfer: "ERC-20 transfer",
  transferFrom: "ERC-20/ERC-721 transferFrom",
  permit: "ERC-20 permit",
  setApprovalForAll: "ERC-721 setApprovalForAll",
  safeTransferFrom: "ERC-721 safeTransferFrom",
  safeTransferFromWithData: "ERC-721 safeTransferFrom"
}, h6 = new Map(
  f6.map((e) => {
    const t = e.name === "safeTransferFrom" && e.inputs.length === 4 ? "safeTransferFromWithData" : e.name;
    return [jT(e), { call: t, item: e }];
  })
);
function y6(e) {
  return `${e.name}(${e.inputs.map((t) => t.type).join(",")})`;
}
function w6(e) {
  if (e == null || e === "" || e === "0x") return "0x";
  if (typeof e != "string" || !/^0x[0-9a-fA-F]*$/.test(e) || e.length % 2 !== 0)
    throw new Error("EVM transaction calldata is malformed");
  return e.toLowerCase();
}
const g6 = /* @__PURE__ */ new Set([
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
]), m6 = /* @__PURE__ */ new Set(["domain", "types", "primaryType", "message"]);
function uu(e, t, n) {
  const r = Object.keys(e).filter((i) => !t.has(i));
  if (r.length > 0)
    throw new Error(`${n} carries unsupported field: ${r.sort().join(", ")}`);
}
function kk(e) {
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
function b6(e, t) {
  if (t.chainId === void 0 || t.chainId === null || t.chainId === "")
    throw new Error("EVM transaction chain id is required");
  if (String(t.chainId) !== String(e.chainId))
    throw new Error("EVM transaction chain id mismatch");
}
function v6(e) {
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
function k6(e) {
  if (e.length < 10) return null;
  const t = h6.get(e.slice(0, 10));
  if (!t) return null;
  let n;
  try {
    if (n = XT(t.item.inputs, `0x${e.slice(10)}`), eh(t.item.inputs, n).toLowerCase() !== `0x${e.slice(10)}`) return null;
  } catch {
    return null;
  }
  return {
    call: t.call,
    signature: y6(t.item),
    arguments: t.item.inputs.map((r, i) => ({
      name: r.name ?? `arg${i}`,
      type: r.type,
      value: Gc(n[i])
    }))
  };
}
function x6(e, t, n) {
  const r = kk(e), i = w6(e.data), o = (c) => (t[c] === void 0 ? 0n : t[c]).toString(), a = e.to === void 0 || e.to === null || e.to === "" ? null : String(e.to), s = a === null ? null : k6(i);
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
function _6(e) {
  const t = [ne("evm.title", { chainId: e.chainId })];
  if (e.blindSigning && t.push(ne("sign.blindNotice")), t.push(
    ne("evm.type", { type: e.type }),
    e.to === null ? ne("evm.contractCreation") : ne("evm.to", { to: e.to }),
    ne("evm.value", { value: e.value }),
    ne("evm.nonce", { value: e.nonce }),
    ne("evm.gas", { value: e.gas })
  ), e.gasPrice !== void 0 && t.push(ne("evm.gasPrice", { value: e.gasPrice })), e.maxFeePerGas !== void 0 && t.push(ne("evm.maxFeePerGas", { value: e.maxFeePerGas })), e.maxPriorityFeePerGas !== void 0 && t.push(ne("evm.maxPriorityFeePerGas", { value: e.maxPriorityFeePerGas })), e.decoded) {
    t.push(ne("evm.call", { call: `${p6[e.decoded.call]} ${e.decoded.signature}` }));
    for (const n of e.decoded.arguments) t.push(`  ${n.name} (${n.type}): ${n.value}`);
  }
  return t.push(
    e.selector === null ? ne("evm.selectorNone") : ne("evm.selector", { selector: e.selector }),
    e.calldata === "0x" ? ne("evm.calldataNone") : ne("evm.calldata", { bytes: e.calldataBytes, calldata: e.calldata })
  ), t.join(`
`);
}
function S6(e) {
  hn(e);
  const t = Eo(e), n = {
    "evm-transaction": ["kind", "chainId", "unsignedTransaction", "digestAlgorithm", "digest"],
    "eip-712-typed-data": ["kind", "typedData", "digestAlgorithm", "digest"],
    "avault-agent-operation": ["kind", "canonicalPreimage", "digestAlgorithm", "digest"],
    "bitcoin-taproot-keypath-v1": ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"]
  }, r = Object.hasOwn(n, e.kind) ? n[e.kind] : void 0;
  if (!r) throw new Error("unsupported signing context");
  if (uu(t, new Set(r), "signing context"), typeof e.digest != "string" || !/^(?:0x)?[0-9a-fA-F]{64}$/.test(e.digest))
    throw new Error("signing context digest must be 32 bytes");
  switch (e.kind) {
    case "evm-transaction": {
      if (e.digestAlgorithm !== "keccak256") throw new Error("unsupported EVM digest algorithm");
      const i = Eo(e.unsignedTransaction);
      uu(i, g6, "EVM transaction"), b6(e, i), kk(i);
      const o = v6(i), a = $5(o), s = lu(e.digest, qn(a)), c = x6(i, o, a);
      if (X5(a) !== c.type) throw new Error("EVM transaction type does not match its serialization");
      return {
        digest: s,
        challenge: rn(s),
        display: _6(c),
        evm: c
      };
    }
    case "eip-712-typed-data": {
      if (e.digestAlgorithm !== "eip712") throw new Error("unsupported EIP-712 digest algorithm");
      const i = Eo(e.typedData);
      uu(i, m6, "EIP-712 typed data");
      const o = Eo(i.domain);
      if (o.chainId === void 0 || o.verifyingContract === void 0)
        throw new Error("EIP-712 domain must include chainId and verifyingContract");
      const a = lu(e.digest, q5(i));
      return {
        digest: a,
        challenge: rn(a),
        display: [
          "EIP-712 typed data",
          `domain.chainId: ${Gc(o.chainId)}`,
          `domain.verifyingContract: ${Gc(o.verifyingContract)}`,
          `domain: ${Fo(o)}`,
          `types: ${Fo(Eo(i.types))}`,
          `primaryType: ${Gc(i.primaryType)}`,
          `message: ${Fo(Eo(i.message))}`
        ].join(`
`),
        typedData: i
      };
    }
    case "avault-agent-operation": {
      if (e.digestAlgorithm !== "avault-operation-hash-v1") throw new Error("unsupported avault digest algorithm");
      if (typeof e.canonicalPreimage != "string" || !e.canonicalPreimage.startsWith($w) || e.canonicalPreimage.slice($w.length).trim().length === 0)
        throw new Error("canonical preimage must start with avault-agent-operation:v1\\n followed by operation text; recreate the request");
      const i = lu(e.digest, wE(le(new TextEncoder().encode(e.canonicalPreimage))));
      return {
        digest: i,
        challenge: rn(i),
        display: ["Avault agent operation", e.canonicalPreimage].join(`
`)
      };
    }
    case "bitcoin-taproot-keypath-v1": {
      const i = vk(e, e.digest);
      return {
        digest: i.digest,
        challenge: rn(i.digest),
        display: i.display
      };
    }
    default:
      throw new Error("unsupported signing context");
  }
}
function Zc(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const t = e.messageHex;
  if (typeof t == "string")
    try {
      Vm(t);
    } catch {
      throw new h("invalid_payload", "signing messageHex exceeds the 1 MiB decoded limit");
    }
}
function Al(e) {
  if (Zc(e), hn(e), !e || typeof e != "object" || Array.isArray(e)) throw new h("invalid_payload", "Solana signing context must be an object");
  const t = e;
  if (t.kind !== "solana-transaction-v1" || Object.keys(t).some((n) => n !== "kind" && n !== "messageHex") || typeof t.messageHex != "string" || t.messageHex.length === 0 || t.messageHex.length % 2 !== 0 || !/^[0-9a-f]+$/.test(t.messageHex))
    throw new h("invalid_payload", "Solana context requires only kind and nonempty lowercase even messageHex; no digest alias");
  return { kind: "solana-transaction-v1", messageHex: t.messageHex };
}
function A6(e, t, n) {
  if (n.kind !== "keypair" || !n.publicKey) throw new Error("protected signing requires a keypair protected record");
  const r = Or(n.curve);
  if (e === us || t.kind === "solana-transaction-v1" || r === "ed25519") {
    if (e !== us || t.kind !== "solana-transaction-v1" || r !== "ed25519")
      throw new h("invalid_payload", "Ed25519 signing requires an Ed25519 record, ed25519 scheme and Solana context together");
    Al(t);
  }
}
const Fs = 1048576, E6 = ["bitcoin-p2pkh-v1", "bitcoin-p2wpkh-v1"];
function Bt(e, t, n, r) {
  if (typeof e != "string" || e.length === 0 || e.length > t * 2 || e.length % 2 || r !== void 0 && e.length !== r * 2) throw new h("invalid_payload", `${n} has an invalid hexadecimal size`);
  for (let i = 0; i < e.length; i++) {
    const o = e.charCodeAt(i);
    if (!(o >= 48 && o <= 57) && !(o >= 97 && o <= 102)) throw new h("invalid_payload", `${n} must be lowercase hexadecimal`);
  }
  return e;
}
const zw = 524288, I6 = 4718592, P6 = 2162688;
function et(e) {
  throw new h("invalid_payload", `Bitcoin resource limit: ${e}`);
}
function Te(e, t) {
  if (!(!e || typeof e != "object"))
    return Object.getOwnPropertyDescriptor(e, t)?.value;
}
function Md(e, t) {
  return !!e && typeof e == "object" && Object.hasOwn(e, t);
}
function C6(e) {
  return E6.includes(Te(e, "kind")) || Md(Te(e, "prevout"), "parentTransaction");
}
function xk(e, t) {
  if (!e || typeof e != "object") return;
  const n = Te(e, "prevout");
  Md(n, "parentTransaction") && (Bt(Te(n, "parentTransaction"), Fs, "parentTransaction"), t.set(n, "parentTransaction"));
  const r = Te(e, "unsignedTransaction");
  r !== void 0 && Bt(r, 137, "unsignedTransaction");
  const i = Te(e, "digest");
  i !== void 0 && Bt(i, 32, "digest", 32);
  const o = Te(n, "txid");
  o !== void 0 && Bt(o, 32, "parent txid", 32);
  const a = Te(n, "scriptPubKey");
  a !== void 0 && Bt(a, 25, "prevout script");
}
function sh(e, t, n, r = 2) {
  let i = 0, o = 0, a = 0, s = 0, c = 0;
  const d = /* @__PURE__ */ new Set();
  function l(p, y = !1) {
    i += p, y || (o += p), (i > n || o > zw) && et("canonical byte budget exceeded");
  }
  function u(p, y = !1) {
    p.length > (y ? Fs * 2 : zw) && et("string size exceeded"), l(2);
    for (let g = 0; g < p.length; g++) {
      const w = p.charCodeAt(g);
      let m;
      if (w === 34 || w === 92 || w === 8 || w === 9 || w === 10 || w === 12 || w === 13) m = 2;
      else if (w < 32) m = 6;
      else if (w < 128) m = 1;
      else if (w < 2048) m = 2;
      else if (w >= 55296 && w <= 56319) {
        const v = p.charCodeAt(++g);
        v >= 56320 && v <= 57343 || et("unpaired Unicode surrogate"), m = 4;
      } else
        w >= 56320 && w <= 57343 && et("unpaired Unicode surrogate"), m = 3;
      l(m, y);
    }
  }
  const f = [{ value: e, depth: 0 }];
  for (; f.length; ) {
    const p = f.pop();
    if ("exit" in p) {
      d.delete(p.exit);
      continue;
    }
    (++a > 4096 || p.depth > 16) && et("node/depth budget exceeded");
    const y = p.value;
    if (y === null) {
      l(4);
      continue;
    }
    if (typeof y == "boolean") {
      l(y ? 4 : 5);
      continue;
    }
    if (typeof y == "number") {
      Number.isSafeInteger(y) || et("numbers must be safe integers"), l(String(y).length);
      continue;
    }
    if (typeof y == "string") {
      p.proof && (++s > r || (c += y.length) > 4194304) && et("proof-copy budget exceeded"), u(y, p.proof);
      continue;
    }
    (!y || typeof y != "object") && et("only JSON values are permitted"), d.has(y) && et("cyclic structure");
    const g = Array.isArray(y);
    !g && Object.getPrototypeOf(y) !== Object.prototype && Object.getPrototypeOf(y) !== null && et("only plain JSON objects are permitted"), g && y.length > 2048 && et("array size/shape exceeded"), d.add(y), f.push({ exit: y });
    const w = Reflect.ownKeys(y);
    if (g) {
      w.length !== y.length + 1 && et("array size/shape exceeded"), l(2 + Math.max(0, y.length - 1));
      for (let m = y.length - 1; m >= 0; m--) {
        const v = Object.getOwnPropertyDescriptor(y, String(m));
        (!v || !("value" in v) || !v.enumerable) && et("array accessors/holes are not JSON"), f.push({ value: v.value, depth: p.depth + 1 });
      }
    } else {
      w.length > 128 && et("object field budget exceeded");
      const m = [];
      for (const v of w) {
        typeof v != "string" && et("symbol fields are not JSON");
        const x = Object.getOwnPropertyDescriptor(y, v);
        (!("value" in x) || !x.enumerable) && et("accessor/nonenumerable fields are not JSON"), m.push([v, x.value]);
      }
      l(2 + Math.max(0, m.length - 1));
      for (const [v, x] of m) {
        u(v), l(1), v === "parentTransaction" && t.get(y) !== v && et("additional embedded proof copy");
        const b = t.get(y) === v;
        b && typeof x != "string" && et("proof must be a string"), f.push({ value: x, depth: p.depth + 1, proof: b });
      }
    }
  }
}
function _k(e) {
  const t = /* @__PURE__ */ new Map();
  xk(e, t), sh(e, t, Te(e, "kind") === "bitcoin-p2wpkh-v1" ? 4096 : P6);
}
function T6(e) {
  const t = Te(Te(e, "context"), "release"), n = Te(e, "delivery"), r = Te(Te(n, "operation_context"), "release"), i = [Te(e, "signingContext"), Te(e, "signing_context"), Te(t, "signingContext"), Te(n, "signing_context"), Te(r, "signingContext")];
  if (!i.some(C6)) return;
  Md(e, "signingContext") && Md(e, "signing_context") && et("multiple direct context aliases");
  const o = /* @__PURE__ */ new Map();
  for (const s of i) xk(s, o);
  const a = Te(Te(e, "material"), "envelope");
  if (a && typeof a == "object") {
    const s = Reflect.ownKeys(a);
    s.length > 128 && et("material envelope field budget exceeded");
    for (const c of s) {
      const d = Object.getOwnPropertyDescriptor(a, c)?.value;
      typeof d == "string" && d.length > 262144 && et("material envelope string exceeded");
    }
  }
  sh(e, o, I6);
  for (const s of i) s !== void 0 && _k(s);
}
const O6 = ["review.kind.bitcoinLegacyTransfer", "review.kind.bitcoinNativeTransfer"], R6 = 2621440;
function Sk(e) {
  const t = Te(e, "review");
  if (!O6.includes(Te(t, "kind"))) return;
  const n = Te(t, "details"), r = /* @__PURE__ */ new Map();
  if (Array.isArray(n) && n.length <= 16)
    for (let i = 0; i < n.length; i++) {
      const o = Te(Te(n, String(i)), "fields");
      if (!(!Array.isArray(o) || o.length > 512))
        for (let a = 0; a < o.length; a++) {
          const s = Te(o, String(a));
          Te(s, "label") === "review.field.parentTransaction" && (Bt(Te(s, "value"), Fs, "parentTransaction"), r.set(s, "value"));
        }
    }
  sh(e, r, R6, 1);
}
function _i(e) {
  if (!e || typeof e != "object") return !1;
  const t = e.kind;
  return t === "bitcoin-p2pkh-v1" || t === "bitcoin-p2wpkh-v1";
}
function Ce(e) {
  throw new h("invalid_payload", e);
}
function Hw(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && Ce(`${t} must be an object`), e;
}
function Lw(e, t, n) {
  (Object.keys(e).length !== t.length || t.some((r) => !Object.hasOwn(e, r))) && Ce(`${n} has unsupported or missing fields`);
}
function Nw(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < t || e > n) && Ce(`${r} is outside its integer range`), e;
}
function Bo(e) {
  return le(le(e));
}
function yf(e) {
  return J(Bo(e).reverse());
}
function ch(e) {
  Bt(e, 33, "selected public key", 33), /^(02|03)/.test(e) || Ce("selected public key must be compressed secp256k1");
  const t = Qe(e);
  try {
    Ie.Point.fromBytes(t).assertValidity();
  } catch {
    Ce("selected public key is not a secp256k1 point");
  }
  return t;
}
function Tc(e) {
  const t = hf(ch(e));
  return {
    p2pkh: je(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    p2wpkh: je(new Uint8Array([0, 20]), t),
    p2tr: je(new Uint8Array([81, 32]), gv(e))
  };
}
function B6(e) {
  const t = Bt(e, Fs, "parentTransaction"), n = Qe(t);
  let r = 0;
  function i(f) {
    (!Number.isSafeInteger(f) || f < 0 || f > n.length - r) && Ce("funding transaction is truncated");
    const p = n.subarray(r, r + f);
    return r += f, p;
  }
  function o(f) {
    const p = i(f);
    let y = 0n;
    for (let g = 0; g < f; g++) y |= BigInt(p[g]) << BigInt(g * 8);
    return y;
  }
  function a(f, p) {
    const y = i(1)[0], g = y < 253 ? BigInt(y) : o(y === 253 ? 2 : y === 254 ? 4 : 8);
    return (y === 253 && g < 253n || y === 254 && g < 65536n || y === 255 && g < 4294967296n) && Ce(`funding ${p} has a nonminimal CompactSize`), (g > BigInt(Number.MAX_SAFE_INTEGER) || g > BigInt(f)) && Ce(`funding ${p} exceeds its bound`), Number(g);
  }
  i(4);
  const s = a(128, "input count");
  s === 0 && Ce("funding transaction must have 1..128 inputs, without witness serialization");
  for (let f = 0; f < s; f++)
    i(36), i(a(1e4, "input script length")), i(4);
  const c = a(128, "output count");
  c === 0 && Ce("funding transaction must have 1..128 outputs");
  const d = [];
  let l = 0n;
  for (let f = 0; f < c; f++) {
    const p = o(8);
    l += p, (p > ua || l > ua) && Ce("funding output amount/total exceeds the Bitcoin money range");
    const y = i(a(1e4, "output script length"));
    d.push({ amountSats: p, scriptPubKey: y });
  }
  i(4), r !== n.length && Ce("funding transaction has trailing bytes or witnesses");
  const u = Bo(n);
  return { raw: n, outputs: d, hash: u, txid: J(u.slice().reverse()) };
}
function K6(e, t) {
  _k(e);
  const n = Hw(e, "Bitcoin signingContext"), r = Hw(n.prevout, "Bitcoin prevout");
  Object.hasOwn(r, "parentTransaction") && Bt(r.parentTransaction, Fs, "parentTransaction"), Lw(n, ["kind", "addressType", "network", "unsignedTransaction", "prevout", "sighashType", "digestAlgorithm", "digest"], "Bitcoin signingContext");
  const i = n.kind === "bitcoin-p2pkh-v1";
  return (!i && n.kind !== "bitcoin-p2wpkh-v1" || n.addressType !== (i ? "p2pkh" : "p2wpkh") || n.digestAlgorithm !== (i ? "bitcoin-legacy-sighash-all" : "bitcoin-bip143-sighash-all") || n.sighashType !== 1) && Ce("Bitcoin context kind/type/algorithm/SIGHASH_ALL mismatch"), pk.includes(n.network) || Ce("Bitcoin network is invalid"), Bt(n.unsignedTransaction, 137, "unsignedTransaction"), Bt(n.digest, 32, "digest", 32), n.digest !== t && Ce("Bitcoin context digest differs from request digest"), Lw(r, i ? ["parentTransaction", "txid", "vout", "amountSats", "scriptPubKey"] : ["amountSats", "scriptPubKey"], "Bitcoin prevout"), Nw(r.amountSats, 1, Number(ua), "prevout amount"), Bt(r.scriptPubKey, i ? 25 : 22, "prevout script", i ? 25 : 22), i && (Bt(r.txid, 32, "parent txid", 32), Nw(r.vout, 0, 4294967295, "prevout vout")), n;
}
function $6(e) {
  return je(...e.outputs.map((t) => je(Nd(t.amountSats), new Uint8Array([t.scriptPubKey.length]), t.scriptPubKey)));
}
function U6(e, t, n, r) {
  t !== "p2pkh" && t !== "p2wpkh" && Ce("unsupported ECDSA Bitcoin type");
  const i = je(e.prevoutHashLe, Tt(e.prevoutIndex)), o = je(new Uint8Array([r.length]), r), a = $6(e), s = t === "p2pkh" ? je(Tt(2), new Uint8Array([1]), i, o, Tt(e.sequence), new Uint8Array([e.outputs.length]), a, Tt(e.locktime), Tt(1)) : je(Tt(2), Bo(i), Bo(Tt(e.sequence)), i, o, Nd(n), Tt(e.sequence), Bo(a), Tt(e.locktime), Tt(1));
  return J(Bo(s));
}
function z6(e, t) {
  return e === "p2pkh" ? { min: t + 44, max: t + 107 } : { min: Math.ceil((4 * t + 47) / 4), max: Math.ceil((4 * t + 110) / 4) };
}
function Ak(e, t, n) {
  const r = 100n * e / BigInt(n), i = (100n * e + BigInt(t) - 1n) / BigInt(t), o = (a) => `${a / 100n}.${(a % 100n).toString().padStart(2, "0")}`;
  return { lo100: r, hi100: i, lower: o(r), upper: o(i) };
}
function Ek(e, t, n) {
  return e <= 0n && Ce("transaction fee must be positive"), e > 10000n * BigInt(n) && Ce("transaction fee exceeds the conservative 10,000 sat/vB ceiling"), e > 100n * BigInt(n) || 100n * e > 2n * t;
}
function Ik(e, t, n, r) {
  const i = K6(e, t), o = gk(i.unsignedTransaction), a = Tc(n), s = a[i.addressType];
  let c;
  if (i.kind === "bitcoin-p2pkh-v1") {
    const v = i.prevout;
    c = B6(v.parentTransaction), (!Do(o.prevoutHashLe, c.hash) || v.txid !== c.txid || v.vout !== o.prevoutIndex || v.vout >= c.outputs.length) && Ce("Legacy parent txid/outpoint/vout mismatch");
    const x = c.outputs[v.vout];
    (x.amountSats <= 0n || x.amountSats !== BigInt(v.amountSats) || J(x.scriptPubKey) !== v.scriptPubKey) && Ce("Legacy selected parent amount/script mismatch");
  }
  i.prevout.scriptPubKey !== J(s) && Ce("prevout script does not match the selected key/type");
  const d = U6(o, i.addressType, BigInt(i.prevout.amountSats), a.p2pkh);
  d !== i.digest && Ce("Bitcoin digest differs from independently computed SIGHASH_ALL");
  const l = r ?? { p2pkh: n, p2wpkh: n, p2tr: n };
  l[i.addressType] !== n && Ce("selected BTC purpose point differs from selected key");
  const u = r ? [Tc(l.p2pkh).p2pkh, Tc(l.p2wpkh).p2wpkh, Tc(l.p2tr).p2tr] : Object.values(a), f = o.outputs.flatMap((v, x) => u.some((b) => Do(b, v.scriptPubKey)) ? [x] : []);
  f.length > 1 && Ce("transaction must not have more than one same-key/account return OUTPUT");
  const p = BigInt(i.prevout.amountSats), y = p - o.outputs.reduce((v, x) => v + x.amountSats, 0n), g = z6(i.addressType, o.raw.length), w = Ek(y, p, g.min), m = f.length ? o.outputs[f[0]].amountSats : 0n;
  return {
    context: i,
    transaction: o,
    digest: d,
    publicKey: n,
    facts: {
      network: i.network,
      addressType: i.addressType,
      spendingAddress: Ts(i.network, s),
      inputTxid: J(o.prevoutHashLe.slice().reverse()),
      inputVout: o.prevoutIndex,
      inputAmountSats: p,
      prevoutScriptPubKey: i.prevout.scriptPubKey,
      scriptCode: J(a.p2pkh),
      serializedScriptCode: `19${J(a.p2pkh)}`,
      outputs: o.outputs.map((v, x) => ({ index: x, address: Ts(i.network, v.scriptPubKey), kind: v.kind, amountSats: v.amountSats, scriptPubKey: J(v.scriptPubKey), returned: f.includes(x) })),
      feeSats: y,
      vsize: g,
      rate: Ak(y, g.min, g.max),
      highFeeWarning: w,
      returnedSats: m,
      netLeavingSats: p - m,
      sequence: o.sequence,
      signalsRbf: o.sequence === 4294967293,
      locktime: o.locktime,
      unsignedTransaction: i.unsignedTransaction,
      unsignedTemplateHash: yf(o.raw),
      ...c ? { parent: { transaction: i.kind === "bitcoin-p2pkh-v1" ? i.prevout.parentTransaction : "", txid: c.txid, byteLength: c.raw.length } } : {}
    }
  };
}
function H6(e, t, n) {
  const r = Bt(e, 71, "DER signature");
  r.length < 16 && Ce("DER signature must be 8..71 bytes"), Bt(t, 32, "digest", 32);
  const i = ch(n), o = Qe(r);
  try {
    const a = Ie.Signature.fromBytes(o, "der");
    (a.r <= 0n || a.s <= 0n || a.hasHighS() || !Do(a.toBytes("der"), o) || !Ie.verify(o, Qe(t), i, { prehash: !1, lowS: !0, format: "der" })) && Ce("invalid strict low-S DER signature for selected point/digest");
  } catch {
    Ce("invalid strict low-S DER signature for selected point/digest");
  }
  return o;
}
function L6(e, t, n, r, i) {
  const o = Ik(e, t, n, i), a = H6(r, o.digest, n), s = o.transaction, c = ch(n), d = je(a, new Uint8Array([1]));
  let l, u;
  if (o.context.addressType === "p2pkh") {
    const y = je(new Uint8Array([d.length]), d, new Uint8Array([33]), c);
    l = je(s.raw.subarray(0, 41), new Uint8Array([y.length]), y, s.raw.subarray(42)), u = 4 * l.length, l.length !== s.raw.length + a.length + 36 && Ce("Legacy signed size closure failed");
  } else {
    const y = je(new Uint8Array([2, d.length]), d, new Uint8Array([33]), c);
    l = je(s.raw.subarray(0, 4), new Uint8Array([0, 1]), s.raw.subarray(4, s.raw.length - 4), y, s.raw.subarray(s.raw.length - 4)), u = 3 * s.raw.length + l.length, u !== 4 * s.raw.length + a.length + 39 && Ce("Native signed weight closure failed");
  }
  const f = Math.ceil(u / 4);
  (f < o.facts.vsize.min || f > o.facts.vsize.max) && Ce("signed vsize is outside its conservative range");
  const p = Ek(o.facts.feeSats, o.facts.inputAmountSats, f);
  return {
    signature: J(a),
    signedTransaction: J(l),
    weight: u,
    vsize: f,
    txid: yf(o.context.addressType === "p2wpkh" ? s.raw : l),
    wtxid: yf(l),
    feeSats: o.facts.feeSats,
    rate: Ak(o.facts.feeSats, f, f),
    highFeeWarning: p || o.facts.highFeeWarning
  };
}
const Yc = Object.freeze({
  // The source now includes authenticated fresh-UV/key proof and one-sign local
  // closure for BOTH new kinds. Release/pin registry enablement remains separate.
  ordinaryInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  hdInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  ecdsaReturnTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"])
});
function N6(e = Yc) {
  return ["p2pkh", "p2wpkh", "p2tr"].every((t) => e.ordinaryInputTypes.includes(t));
}
const Pk = "11111111111111111111111111111111", Ck = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", M6 = "SysvarRecentB1ockHashes11111111111111111111", D6 = 2, F6 = 4, j6 = 3, V6 = 12;
function Er(e) {
  return { decoded: null, undecodedReason: e };
}
function Tk(e, t) {
  let n = 0n;
  for (let r = 7; r >= 0; r -= 1) n = n << 8n | BigInt(e[t + r]);
  return n.toString();
}
function dh(e) {
  const t = [];
  for (const n of e) {
    if (n.source !== "static") return null;
    t.push(n.address);
  }
  return t;
}
function W6(e, t) {
  const n = t.length >= 4 ? (t[0] | t[1] << 8 | t[2] << 16 | t[3] << 24) >>> 0 : -1;
  return n === D6 && t.length === 12 ? q6(e, t) : n === F6 && t.length === 4 ? G6(e) : Er("unsupported_instruction");
}
function q6(e, t) {
  if (e.length !== 2) return Er("unsupported_instruction");
  const n = dh(e);
  if (!n) return Er("unresolved_account");
  const [r, i] = n;
  return { decoded: { kind: "system-transfer", source: r, destination: i, lamports: Tk(t, 4) }, undecodedReason: null };
}
function G6(e) {
  if (e.length !== 3) return Er("unsupported_instruction");
  const t = dh(e);
  if (!t) return Er("unresolved_account");
  const [n, r, i] = t;
  return r !== M6 ? Er("unsupported_instruction") : { decoded: { kind: "system-advance-nonce", nonceAccount: n, recentBlockhashesSysvar: r, nonceAuthority: i }, undecodedReason: null };
}
function Z6(e, t) {
  const n = t.length === 9 && t[0] === j6 && e.length === 3, r = t.length === 10 && t[0] === V6 && e.length === 4;
  if (!n && !r) return Er("unsupported_instruction");
  const i = dh(e);
  if (!i) return Er("unresolved_account");
  const o = Tk(t, 1);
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
function Y6(e, t, n) {
  return e === Pk ? W6(t, n) : e === Ck ? Z6(t, n) : Er("unsupported_program");
}
const X6 = 32, fu = 512, Oa = 256, Mw = 8, Ok = 3, Rk = /* @__PURE__ */ new Map([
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
]), Bk = /* @__PURE__ */ new Set(["1", "10", "8453", "42161", "11155111", "11155420", "84532", "421614"]);
function Kk(e) {
  return Rk.has(e) ? [] : ["review.note.unknownChain"];
}
function $k(e) {
  const t = Rk.get(e);
  return t === void 0 ? e : `${e} · ${t}`;
}
function Dd(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Uk(e) {
  if (typeof e == "bigint") return e;
  if (typeof e != "string" && typeof e != "number" && typeof e != "boolean" && !Array.isArray(e)) return null;
  try {
    return BigInt(e);
  } catch {
    return null;
  }
}
function pi(e, t) {
  if (/^u?int\d*$/.test(e)) {
    const n = Uk(t);
    return n === null ? JSON.stringify(t) ?? String(t) : n.toString();
  }
  return typeof t == "string" ? t : JSON.stringify(t) ?? String(t);
}
class Dw extends Error {
}
function Fd(e, t, n, r, i, o) {
  if (i > X6) {
    o.omitted += 1;
    return;
  }
  const a = e[t];
  if (a !== void 0) {
    if (!Object.hasOwn(e, t) || !Array.isArray(a) || n === null || n === void 0) throw new Dw(r);
    const s = Object(n), c = new Set(a.map((d) => d.name));
    for (const d of a) Fd(e, d.type, s[d.name], r ? `${r}.${d.name}` : d.name, i + 1, o);
    if (typeof n == "object")
      for (const d of Object.keys(n)) c.has(d) || o.uncovered.push(r ? `${r}.${d}` : d);
    return;
  }
  if (t !== "bytes" && t !== "string" && t.endsWith("]")) {
    if (!Array.isArray(n)) throw new Dw(r);
    const s = t.slice(0, t.lastIndexOf("["));
    n.length === 0 && o.covered.push({ path: r, type: t, value: "[]" }), n.forEach((c, d) => Fd(e, s, c, `${r}[${d}]`, i + 1, o));
    return;
  }
  o.covered.push({ path: r, type: t, value: pi(t, n) });
}
function J6(e, t) {
  const n = /* @__PURE__ */ new Set(), r = (i) => {
    const o = /^\w*/.exec(i)[0];
    if (!(n.has(o) || !e[o])) {
      n.add(o);
      for (const a of e[o]) r(a.type);
    }
  };
  return r(t), n;
}
const zk = [["token", "address"], ["amount", "uint160"], ["expiration", "uint48"], ["nonce", "uint48"]], Hk = [["token", "address"], ["amount", "uint256"]], Q6 = { primaryType: "Permit", types: { Permit: [["owner", "address"], ["spender", "address"], ["value", "uint256"], ["nonce", "uint256"], ["deadline", "uint256"]] } }, e3 = { primaryType: "PermitSingle", types: { PermitSingle: [["details", "PermitDetails"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: zk } }, t3 = { primaryType: "PermitBatch", types: { PermitBatch: [["details", "PermitDetails[]"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: zk } }, n3 = {
  primaryType: "PermitTransferFrom",
  types: { PermitTransferFrom: [["permitted", "TokenPermissions"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: Hk }
}, r3 = {
  primaryType: "PermitBatchTransferFrom",
  types: { PermitBatchTransferFrom: [["permitted", "TokenPermissions[]"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: Hk }
};
function Ra(e, t, n) {
  if (t !== n.primaryType) return !1;
  const r = J6(e, t), i = Object.keys(n.types);
  return r.size !== i.length || !i.every((o) => r.has(o)) ? !1 : i.every((o) => {
    const a = e[o], s = n.types[o];
    return Array.isArray(a) && a.length === s.length && a.every((c, d) => c.name === s[d][0] && c.type === s[d][1]);
  });
}
const Fw = (1n << 256n) - 1n, i3 = (1n << 160n) - 1n;
function pu(e, t, n, r, i) {
  const o = Uk(t), a = o === n;
  return {
    field: {
      label: e,
      ...i === void 0 ? {} : { index: i },
      value: o === null ? pi("string", t) : o.toString(),
      ...a ? { shownAs: r, notes: ["review.note.exactInDetails"] } : { notes: ["review.note.rawTokenUnits"] }
    },
    isMax: a
  };
}
function Oi(e) {
  return typeof e == "string" ? e : pi("string", e);
}
function hu(e, t, n) {
  return { label: e, value: pi("uint256", t), time: "unix-seconds", notes: [n] };
}
function jw(e) {
  const t = e.filter((o) => o.isMax), n = e.filter((o) => !o.isMax), r = n.slice(0, Math.max(0, Ok - t.length)), i = n.length - r.length;
  return {
    rows: [
      ...[...t, ...r].flatMap((o) => o.rows()),
      ...i > 0 ? [{ label: "review.field.moreTokens", value: "", notes: [{ key: "review.note.moreEntriesInDetails", count: i }] }] : []
    ],
    maxima: t.length
  };
}
function Vw(e, t, n, r) {
  return t.maxima <= Ok ? [e, ...t.rows, r] : [
    e,
    { label: "review.field.maxEntries", value: String(t.maxima), notes: [{ key: "review.note.ofEntries", count: n }] },
    r,
    ...t.rows
  ];
}
function o3(e, t, n) {
  const r = ["review.warning.tokenAuthorization"];
  if (Ra(e, t, Q6)) {
    const a = pu("review.field.permitAmount", n.value, Fw, "review.value.unlimited");
    return {
      kind: "review.kind.erc2612Permit",
      warnings: a.isMax ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: [
        { label: "review.field.spender", value: Oi(n.spender), elide: !0 },
        a.field,
        hu("review.field.permitDeadline", n.deadline, "review.note.permitDeadline")
      ],
      identity: [
        { label: "review.field.permitOwner", value: Oi(n.owner), elide: !0 },
        { label: "review.field.permitNonce", value: pi("uint256", n.nonce) }
      ]
    };
  }
  const i = Ra(e, t, e3);
  if (i || Ra(e, t, t3)) {
    const a = i ? [n.details] : Array.isArray(n.details) ? n.details : [], s = jw(a.map((c, d) => {
      const l = Dd(c) ? c : {}, u = pu("review.field.permitTokenAmount", l.amount, i3, "review.value.unlimited", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [
          u.field,
          { label: "review.field.permitToken", index: d + 1, value: Oi(l.token), elide: !0 },
          { label: "review.field.permitExpiration", index: d + 1, value: pi("uint48", l.expiration), notes: ["review.note.permit2Expiration"] }
        ]
      };
    }));
    return {
      kind: "review.kind.permit2Allowance",
      warnings: s.maxima > 0 ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: Vw(
        { label: "review.field.spender", value: Oi(n.spender), elide: !0 },
        s,
        a.length,
        hu("review.field.signatureDeadline", n.sigDeadline, "review.note.signatureDeadline")
      ),
      identity: []
    };
  }
  const o = Ra(e, t, n3);
  if (o || Ra(e, t, r3)) {
    const a = o ? [n.permitted] : Array.isArray(n.permitted) ? n.permitted : [], s = jw(a.map((c, d) => {
      const l = Dd(c) ? c : {}, u = pu("review.field.permitTokenAmount", l.amount, Fw, "review.value.maximumOneTime", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [u.field, { label: "review.field.permitToken", index: d + 1, value: Oi(l.token), elide: !0 }]
      };
    }));
    return {
      kind: "review.kind.permit2Transfer",
      warnings: s.maxima > 0 ? ["review.warning.oneTimeTransfer", "review.warning.maximumOneTimeTransfer"] : ["review.warning.oneTimeTransfer"],
      summary: Vw(
        // The Permit2 contract signs msg.sender as the spender; this is the value in the message.
        { label: "review.field.spender", value: Oi(n.spender), elide: !0 },
        s,
        a.length,
        hu("review.field.permitDeadline", n.deadline, "review.note.signatureDeadline")
      ),
      identity: [{ label: "review.field.permitNonce", value: pi("uint256", n.nonce) }]
    };
  }
  return null;
}
function Lk(e) {
  return e.length <= fu ? { name: e } : { name: `${e.slice(0, fu / 2)} … ${e.slice(-fu / 4)}`, notes: ["review.note.pathShortened"] };
}
function yu(e) {
  const { name: t, notes: n } = Lk(`${e.path} (${e.type})`);
  return { label: "review.field.typedField", name: t, value: e.value, ...n ? { notes: n } : {} };
}
function a3(e, t) {
  const n = e, r = Dd(n.domain) ? n.domain : {}, i = n.types, o = {
    EIP712Domain: ck({ domain: r }),
    ...i
  }, a = ui(t.publicKey).eth;
  if (!a) throw new Error("EIP-712 review requires a secp256k1 signing key");
  const s = { covered: [], uncovered: [], omitted: 0 };
  Fd(o, "EIP712Domain", r, "domain", 0, s);
  const c = s.covered, d = s.uncovered, l = new Set(o.EIP712Domain.map((K) => K.name)), u = (K, H) => {
    if (!Object.hasOwn(r, K)) return [];
    const C = l.has(K), N = o.EIP712Domain.find((I) => I.name === K), W = C && N ? pi(N.type, r[K]) : Oi(r[K]);
    return [{
      label: H,
      value: K === "chainId" ? $k(W) : W,
      notes: [...K === "chainId" ? Kk(W) : [], ...C ? [] : ["review.note.notInTypedHash"]]
    }];
  }, f = n.primaryType !== "EIP712Domain", p = Dd(n.message) ? n.message : {}, y = { covered: [], uncovered: d, omitted: 0 };
  f ? Fd(o, n.primaryType, n.message, "", 0, y) : n.message !== void 0 && d.push("message");
  const g = y.covered, w = s.omitted + y.omitted;
  let m = null;
  try {
    m = f ? o3(o, n.primaryType, p) : null;
  } catch {
    m = null;
  }
  const v = g.slice(0, Mw).map((K) => K.type === "address" ? { ...yu(K), elide: !0 } : yu(K)), x = Math.max(0, g.length - Mw) + w;
  x > 0 && v.push({ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInstructionsInDetails", count: x }] });
  const b = (K, H = 0) => {
    const C = Math.max(0, K.length - Oa) + H;
    return [
      ...K.slice(0, Oa).map(yu),
      ...C > 0 ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: C }] }] : []
    ];
  }, k = JSON.stringify(n, null, 2), R = [
    { title: "review.group.typedDomain", fields: b(c, s.omitted) },
    ...f ? [{ title: "review.group.typedMessage", fields: b(g, y.omitted) }] : [],
    ...d.length > 0 ? [{
      title: "review.group.notInTypedHash",
      fields: [
        ...d.slice(0, Oa).map((K) => {
          const H = Lk(K);
          return { label: "review.field.typedField", name: H.name, value: "", notes: ["review.note.notInTypedHash", ...H.notes ?? []] };
        }),
        ...d.length > Oa ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: d.length - Oa }] }] : []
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
      ...u("verifyingContract", "review.field.verifyingContract").map((K) => ({ ...K, elide: !0 })),
      { label: "review.field.primaryType", value: n.primaryType, ...f ? {} : { notes: ["review.note.messageNotHashed"] } },
      ...m ? m.identity : []
    ],
    // Every hashed value is shown; nothing is blind.
    undecoded: !1,
    ...m ? { warnings: m.warnings } : {},
    details: R
  };
}
const Ww = 3, qw = 3, s3 = 3;
function Nk(e) {
  return e === Pk ? ["review.note.systemProgram"] : e === Ck ? ["review.note.tokenProgram"] : [];
}
function js(e) {
  return e.length / 2;
}
function Mk(e) {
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
function c3(e) {
  return e.kind === "spl-transfer-checked" ? "TransferChecked" : "Transfer";
}
function Gw(e) {
  return {
    label: "review.field.undecodedInstruction",
    value: e.programId,
    notes: [{ key: "review.note.dataBytes", count: js(e.dataHex) }, "review.note.notDecoded"]
  };
}
function d3(e, t) {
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
function Zw(e) {
  return e === 0 ? [] : [{ label: "review.field.durableNonce", value: "", ...e > 1 ? { notes: [{ key: "review.note.nonceAdvances", count: e }] } : {} }];
}
function l3(e) {
  const t = Mk(e).map((r) => r.label === "review.field.amount" ? r : { ...r, elide: !0 }), n = ["review.field.amount", "review.field.to", "review.field.toTokenAccount", "review.field.mint", "review.field.from", "review.field.fromTokenAccount"];
  return [...t].sort((r, i) => n.indexOf(r.label) - n.indexOf(i.label));
}
const jd = (e) => e.kind !== "system-advance-nonce";
function u3(e) {
  if (e.instructions.length === 1) {
    const [a] = e.instructions;
    return a.decoded ? jd(a.decoded) ? l3(a.decoded) : Zw(1) : [{ ...Gw(a), elide: !0 }];
  }
  let t = 0, n = 0, r = 0;
  const i = e.instructions.flatMap((a) => {
    const s = a.decoded;
    return s && jd(s) ? (t += 1, t <= Ww ? d3(s, t) : []) : s ? (n += 1, []) : (r += 1, r <= qw ? [{ ...Gw(a), elide: !0 }] : []);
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
    ...o("review.field.moreTransfers", "review.note.moreInDetails", t, Ww),
    ...o("review.field.moreUndecoded", "review.note.moreInstructionsInDetails", r, qw),
    ...Zw(n)
  ];
}
function f3(e) {
  return jd(e) ? [
    { label: "review.field.instruction", value: c3(e) },
    ...Mk(e),
    ...e.kind === "system-transfer" ? [] : [{ label: "review.field.authority", value: e.authority }]
  ] : [
    { label: "review.field.instruction", value: "AdvanceNonceAccount" },
    { label: "review.field.nonceAccount", value: e.nonceAccount },
    { label: "review.field.recentBlockhashesSysvar", value: e.recentBlockhashesSysvar },
    { label: "review.field.nonceAuthority", value: e.nonceAuthority }
  ];
}
function p3(e) {
  return e.map((t) => t.index).join(", ");
}
function h3(e) {
  const t = e.decoded, n = {
    label: "review.field.data",
    value: e.dataHex,
    notes: [{ key: "review.note.bytes", count: js(e.dataHex) }, ...t ? [] : ["review.note.notDecoded"]]
  };
  return {
    title: "review.group.instruction",
    index: e.index + 1,
    fields: [
      { label: "review.field.program", value: e.programId, notes: Nk(e.programId) },
      ...t ? f3(t) : [],
      { label: "review.field.accountIndexes", value: p3(e.accounts) },
      n
    ]
  };
}
function y3(e) {
  const t = e.instructions.length === 1 ? e.instructions[0].decoded : null;
  return {
    kind: !t || !jd(t) ? "review.kind.solanaTransaction" : t.kind === "system-transfer" ? "review.kind.solanaSystemTransfer" : "review.kind.solanaTokenTransfer",
    signer: { label: "review.field.signingKey", value: e.expectedSigner.address, elide: !0 },
    summary: u3(e),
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
            ...Nk(n.address)
          ]
        }))
      },
      ...e.instructions.map(h3),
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
function wf(e) {
  return Bk.has(e.chainId) ? { label: "review.field.value", value: e.value, native: "eth" } : { label: "review.field.value", value: e.value, notes: ["review.note.wei"] };
}
function Dk(e) {
  return e.to === null ? { label: "review.field.contract", value: "", notes: ["review.note.contractCreation"] } : { label: "review.field.contract", value: e.to };
}
function Fk(e) {
  return (e.decoded?.arguments ?? []).map((t, n) => ({
    label: "review.field.argument",
    index: n + 1,
    name: `${t.name} (${t.type})`,
    value: t.value
  }));
}
function w3(e) {
  if (e.decoded) {
    const n = { label: "review.field.call", value: e.decoded.signature }, r = Fk(e).map((i) => i.name?.endsWith(" (address)") ? { ...i, elide: !0 } : i);
    return r.length <= s3 ? [n, ...r] : [{ ...n, notes: [{ key: "review.note.argumentsInDetails", count: r.length }] }];
  }
  if (e.calldata === "0x") return [];
  const t = [{ key: "review.note.dataBytes", count: e.calldataBytes }, "review.note.notDecoded"];
  return e.to === null || e.selector === null ? [{ label: "review.field.initCode", value: "", notes: t }] : [{ label: "review.field.selector", value: e.selector, notes: t }];
}
const Yw = ((1n << 256n) - 1n).toString();
function g3(e) {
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
    const i = r.value === Yw;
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
    const i = r.value === Yw;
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
function m3(e) {
  const t = { label: "review.field.chainId", value: $k(e.chainId), notes: Kk(e.chainId) };
  if (e.to !== null && e.calldata === "0x")
    return { kind: "review.kind.evmTransaction", summary: [Bk.has(e.chainId) ? { label: "review.field.nativeTransfer", value: e.value, native: "eth", unit: "symbol", to: e.to } : { label: "review.field.nativeTransfer", value: e.value, notes: ["review.note.wei"], to: e.to }, t] };
  const n = g3(e);
  return n ? {
    kind: n.kind,
    ...n.warnings ? { warnings: n.warnings } : {},
    // The native value the transaction carries, as encoded, never assumed to be zero.
    summary: [...n.lead, { label: "review.field.tokenContract", value: e.to, elide: !0 }, wf(e), t]
  } : { kind: "review.kind.evmTransaction", summary: [{ ...Dk(e), elide: !0 }, wf(e), ...w3(e), t] };
}
function b3(e, t) {
  const n = ui(t.publicKey).eth;
  if (!n) throw new Error("EVM review requires a secp256k1 signing key");
  const r = (s, c) => c === void 0 ? [] : [{ label: s, value: c, notes: ["review.note.wei"] }], { kind: i, summary: o, warnings: a } = m3(e);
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
          Dk(e),
          wf(e),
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
          ...Fk(e)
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
            notes: [{ key: "review.note.bytes", count: js(e.unsignedTransactionHex) - 1 }],
            raw: !0
          },
          { label: "review.field.digest", value: `0x${t.digest}` }
        ]
      }
    ]
  };
}
function jk(e, t) {
  return [...e.filter((n) => !t(n)), ...e.filter(t)];
}
function v3(e, t) {
  const n = (a) => a.toString(), r = { label: "review.field.network", value: e.network, notes: ["review.note.requesterNetwork"] }, i = jk(e.outputs, (a) => a.sameKey).map((a) => a.sameKey ? { label: "review.field.returnToKey", value: n(a.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(a.amountSats), native: "btc", unit: "symbol", to: a.address }), o = e.outputs.filter((a) => !a.sameKey).map((a) => ({ label: "review.field.recipientAddress", value: a.address }));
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
            notes: [{ key: "review.note.bytes", count: js(e.unsignedTransaction) }],
            raw: !0
          },
          { label: "review.field.prevoutScript", value: e.prevoutScriptPubKey }
        ]
      }
    ]
  };
}
const Xw = {
  p2pkh: "review.note.scriptP2pkh",
  p2sh: "review.note.scriptP2sh",
  p2wpkh: "review.note.scriptP2wpkh",
  p2wsh: "review.note.scriptP2wsh",
  p2tr: "review.note.scriptP2tr"
};
function k3(e, t) {
  const n = (f) => f.toString(), r = t.boundary.kind === "account", i = e.addressType === "p2pkh", o = `${e.rate.lower} – ${e.rate.upper} sat/vB`, a = r ? "review.field.returnToAccount" : "review.field.returnToKey", s = r ? "review.field.netLeavingAccount" : "review.field.netLeaving", c = r ? "review.note.sameAccountReturn" : "review.note.sameKeyReturn", d = jk(e.outputs, (f) => f.returned).map((f) => f.returned ? { label: a, value: n(f.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(f.amountSats), native: "btc", unit: "symbol", to: f.address }), l = e.outputs.filter((f) => !f.returned).map((f) => ({ label: "review.field.recipientAddress", value: f.address })), u = i ? ["review.note.legacyAmountFromParent", "review.note.legacyNoAmountField"] : ["review.note.nativeAmountSupplied", "review.note.nativeFormOnly"];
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
          { label: "review.field.addressType", value: e.addressType, notes: [Xw[e.addressType]] },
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
              notes: [Xw[f.kind], f.returned ? c : "review.note.recipient"]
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
            notes: [{ key: "review.note.bytes", count: js(e.unsignedTransaction) }],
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
const x3 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function La(e) {
  let t = 0;
  for (; t < e.length && e[t] === 0; ) t += 1;
  let n = 0n;
  for (const i of e) n = n << 8n | BigInt(i);
  let r = "";
  for (; n > 0n; )
    r = x3[Number(n % 58n)] + r, n /= 58n;
  return "1".repeat(t) + r;
}
class Vk extends Error {
  code;
  constructor(t, n) {
    super(n), this.name = "SolanaMessageError", this.code = t;
  }
}
const Oc = 1232, Jw = 64, Ba = 32, _3 = 32, Qw = 128, eg = 256;
function ft(e, t) {
  throw new Vk(e, t);
}
function tg(e) {
  let t = "";
  for (const n of e) t += n.toString(16).padStart(2, "0");
  return t;
}
function S3(e) {
  return e < 128 ? 1 : e < 16384 ? 2 : 3;
}
function A3(e, t, n = "compact-u16") {
  let r = 0;
  for (let i = 0; ; i += 1) {
    t + i >= e.length && ft("truncated", `message ends inside ${n}`);
    const o = e[t + i];
    o === 0 && i !== 0 && ft("invalid_compact_u16", `${n} is not minimally encoded`);
    const a = (o & 128) === 0;
    if (i === 2 && !a && ft("invalid_compact_u16", `${n} is longer than three bytes`), r |= (o & 127) << 7 * i, r > 65535 && ft("invalid_compact_u16", `${n} exceeds 65535`), a) return { value: r, length: i + 1 };
  }
}
class E3 {
  bytes;
  offset = 0;
  constructor(t) {
    this.bytes = t;
  }
  get remaining() {
    return this.bytes.length - this.offset;
  }
  u8(t) {
    return this.remaining < 1 && ft("truncated", `message ends before ${t}`), this.bytes[this.offset++];
  }
  take(t, n) {
    this.remaining < t && ft("truncated", `message ends inside ${n}`);
    const r = this.bytes.subarray(this.offset, this.offset + t);
    return this.offset += t, r;
  }
  compactU16(t) {
    const { value: n, length: r } = A3(this.bytes, this.offset, t);
    return this.offset += r, n;
  }
}
function Wk(e) {
  if (typeof e == "object" && e !== null) {
    for (const t of Object.values(e)) Wk(t);
    Object.freeze(e);
  }
  return e;
}
function I3(e, t) {
  e instanceof Uint8Array || ft("invalid_input", "message must be a byte array"), (!(t instanceof Uint8Array) || t.length !== Ba) && ft("invalid_input", "expected public key must be 32 bytes"), e.length > Oc - 1 - Jw && ft("packet_too_large", `message of ${e.length} bytes cannot fit a ${Oc}-byte transaction`);
  const n = new Uint8Array(e), r = La(new Uint8Array(t)), i = new E3(n), o = i.u8("message prefix");
  let a = "legacy", s = o;
  if ((o & Qw) !== 0) {
    const C = o & ~Qw;
    C !== 0 && ft("unsupported_version", `Solana message version ${C} is not supported`), a = "v0", s = i.u8("required signature count");
  }
  const c = i.u8("read-only signed account count"), d = i.u8("read-only unsigned account count"), l = i.compactU16("account key count"), u = i.take(l * Ba, "account keys"), f = Array.from({ length: l }, (C, N) => La(u.subarray(N * Ba, (N + 1) * Ba))), p = La(i.take(_3, "recent blockhash")), y = [];
  for (let C = i.compactU16("instruction count"); C > 0; C -= 1) {
    const N = i.u8("instruction program id index"), W = i.take(i.compactU16("instruction account count"), "instruction account indexes"), I = i.take(i.compactU16("instruction data length"), "instruction data");
    y.push({ programIdIndex: N, accountIndexes: W, data: I });
  }
  const g = [];
  if (a === "v0")
    for (let C = i.compactU16("address table lookup count"); C > 0; C -= 1) {
      const N = i.take(Ba, "address table key"), W = i.take(i.compactU16("writable lookup index count"), "writable lookup indexes"), I = i.take(i.compactU16("read-only lookup index count"), "read-only lookup indexes");
      g.push({ accountKey: N, writableIndexes: W, readonlyIndexes: I });
    }
  i.remaining !== 0 && ft("trailing_bytes", `${i.remaining} bytes follow the message`), s + d > l && ft("invalid_header", "header counts more signed and read-only unsigned accounts than the message carries"), c >= s && ft("invalid_header", "header leaves no writable signer to pay the fee");
  let w = 0, m = 0;
  for (const C of g)
    C.writableIndexes.length + C.readonlyIndexes.length === 0 && ft("invalid_address_table_lookup", "an address table lookup loads no account"), w += C.writableIndexes.length, m += C.readonlyIndexes.length;
  const v = l + w + m;
  v > eg && ft("invalid_address_table_lookup", `message addresses ${v} accounts; the limit is ${eg}`);
  for (const C of y) {
    (C.programIdIndex === 0 || C.programIdIndex >= l) && ft("invalid_program_id_index", `instruction program id index ${C.programIdIndex} is not a static non-payer key`);
    for (const N of C.accountIndexes)
      N >= v && ft("invalid_account_index", `instruction account index ${N} is outside the message's ${v} accounts`);
  }
  const x = S3(s) + s * Jw + n.length;
  x > Oc && ft("packet_too_large", `signed transaction would be ${x} bytes; the limit is ${Oc}`);
  const b = f.indexOf(r);
  (b === -1 || b >= s) && ft("signer_not_required", "the expected key is not a required signer of this message");
  const k = f.map((C, N) => ({
    index: N,
    address: C,
    signer: N < s,
    writable: N < s ? N < s - c : N < l - d
  })), R = g.map((C) => ({
    accountKey: La(C.accountKey),
    writableIndexes: Array.from(C.writableIndexes),
    readonlyIndexes: Array.from(C.readonlyIndexes)
  })), K = (C) => {
    if (C < l) return { source: "static", ...k[C] };
    const N = C - l < w;
    let W = C - l - (N ? 0 : w);
    for (const [I, A] of R.entries()) {
      const _ = N ? A.writableIndexes : A.readonlyIndexes;
      if (W < _.length)
        return { source: "lookup", index: C, lookupIndex: I, accountKey: A.accountKey, tableIndex: _[W], writable: N };
      W -= _.length;
    }
    throw new Error("account index was validated against the lookup tables");
  }, H = y.map((C, N) => {
    const W = f[C.programIdIndex], I = Array.from(C.accountIndexes, K);
    return {
      index: N,
      programIdIndex: C.programIdIndex,
      programId: W,
      accounts: I,
      dataHex: tg(C.data),
      ...Y6(W, I, C.data)
    };
  });
  return Wk({
    version: a,
    messageHex: tg(n),
    messageLength: n.length,
    transactionLength: x,
    header: { numRequiredSignatures: s, numReadonlySignedAccounts: c, numReadonlyUnsignedAccounts: d },
    feePayer: f[0],
    expectedSigner: { index: b, address: r, isFeePayer: b === 0 },
    staticAccountKeys: k,
    recentBlockhash: p,
    instructions: H,
    addressTableLookups: R,
    hasUndecodedContent: R.length > 0 || H.some((C) => C.decoded === null)
  });
}
function Qr(e, t) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new h("invalid_payload", `${t} must be an object`);
  return e;
}
function Rc(e, t) {
  if (typeof e != "string" || e.length === 0) throw new h("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function ji(e, t, n) {
  if (Object.keys(e).some((r) => !t.includes(r)))
    throw new h("invalid_payload", `${n} carries unsupported fields; script trees are not supported`);
}
function lh(e) {
  if (e && typeof e == "object") {
    for (const t of Object.values(e)) lh(t);
    Object.freeze(e);
  }
  return e;
}
function uh(e, t) {
  if (Zc(e), t && typeof t == "object") {
    const n = t.release;
    Zc(n), n && typeof n == "object" && Zc(n.signingContext);
  }
}
function qk(e) {
  const t = Qr(e, "sign request");
  T6(t), uh(t.signingContext, t.context), hn(t);
  const n = Qr(structuredClone(t), "sign request");
  ji(n, ["material", "scheme", "signingContext", "context"], "sign request");
  const r = Qr(n.material, "material");
  ji(r, ["name", "envelope"], "material");
  const i = Qr(r.envelope, "envelope");
  ji(i, ["ciphertext", "nonce", "wrap_meta"], "envelope");
  const o = Up(n.context);
  ji(Qr(o, "context"), ["v", "purpose", "requestId", "grantId", "display", "release", "agent", "expiresAt", "signature"], "sign context");
  let a;
  try {
    a = fp(n.scheme);
  } catch {
    throw new h("invalid_payload", "unsupported signing scheme");
  }
  const s = Qr(n.signingContext, "signingContext");
  return s.kind === "solana-transaction-v1" && Al(s), lh({
    material: {
      name: Rc(r.name, "material.name"),
      envelope: {
        ciphertext: Rc(i.ciphertext, "envelope.ciphertext"),
        nonce: Rc(i.nonce, "envelope.nonce"),
        wrap_meta: Rc(i.wrap_meta, "envelope.wrap_meta")
      }
    },
    scheme: a,
    signingContext: s,
    context: o
  });
}
function Et() {
  throw new h("invalid_sign_binding", "signing approval is missing or does not match its signed binding; update Avibe and recreate the request");
}
function gf(e, t, n) {
  uh(e.signingContext, e.context), zp({ context: e.context, expectedPurpose: "sign", secret: { name: e.material.name, kind: "keypair" } });
  const r = e.context.release;
  (!r || Array.isArray(r)) && Et();
  const i = t.kind === "message";
  !i && (t.kind !== "digest" || !/^[0-9a-f]{64}$/.test(t.digest)) && Et();
  const o = Ut(e.material.envelope).recordMetadata, a = o?.kind === "hd-seed" ? Dp(e, o) : void 0;
  a && a.publicKey !== n && Et();
  const s = _i(e.signingContext);
  if (ji(r, ["name", "scheme", i ? "messageHex" : "digest", "publicKey", "signingContext", ...a || s ? ["signingKey"] : [], ...a ? ["derivation"] : [], ...s ? ["sandboxCohort"] : []], "sign context.release"), s && _i(e.signingContext)) {
    const c = a ? Yc.hdInputTypes : Yc.ordinaryInputTypes;
    ["p2pkh", "p2wpkh", "p2tr"].every((f) => c.includes(f) && Yc.ecdsaReturnTypes.includes(f)) || Et();
    const d = Qr(r.signingKey, "sign context.release.signingKey");
    ji(d, ["secret_id", "public_key", "envelope_sha256"], "sign context.release.signingKey");
    const l = Qr(r.sandboxCohort, "sign context.release.sandboxCohort");
    ji(l, ["buildHash", "manifestHash"], "sign context.release.sandboxCohort"), (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || !/^(02|03)[0-9a-f]{64}$/.test(n) || d.public_key !== n || r.publicKey !== n || d.envelope_sha256 !== lp(e.material.envelope) || Object.keys(l).length !== 2 || l.buildHash !== ue.buildHash || typeof l.manifestHash != "string" || !/^sha256-[A-Za-z0-9+/]{43}=$/.test(l.manifestHash)) && Et();
    const u = l.manifestHash.slice(7);
    Q(q(u)) !== u && Et(), a && (a.selection.chain !== "bitcoin" || a.selection.address_type !== e.signingContext.addressType) && Et();
  }
  if (i) {
    const c = Al(e.signingContext);
    (t.messageHex !== c.messageHex || r.messageHex !== t.messageHex || e.scheme !== "ed25519" || !/^[0-9a-f]{64}$/.test(n) || r.publicKey !== n) && Et();
  } else (e.scheme === "ed25519" || e.signingContext.kind === "solana-transaction-v1" || r.digest !== t.digest) && Et();
  (r.name !== e.material.name || r.scheme !== e.scheme || typeof r.publicKey != "string" || r.publicKey.toLowerCase() !== n.toLowerCase() || !r.signingContext || se(r.signingContext) !== se(e.signingContext)) && Et();
}
function P3(e) {
  return uh(e.signingContext, e.context), le(new TextEncoder().encode(ml(e.context)));
}
function ng(e, t) {
  if (fp(e), e === "ed25519") throw new Error("Ed25519 exact-message signing is reviewed structurally and has no prose description");
  if (!/^(02|03)[0-9a-fA-F]{64}$/.test(t)) throw new Error("signing public key must be compressed secp256k1");
  return e === up ? `BIP340 raw Schnorr (untweaked internal key)
internal key: ${t.slice(2).toLowerCase()}` : e === fs ? ne("bitcoin.signingIdentity", { key: t.slice(2).toLowerCase() }) : `${e === ll ? "ECDSA secp256k1 recoverable" : "ECDSA secp256k1 DER"}
public key: ${t.toLowerCase()}`;
}
function C3(e, t) {
  const n = Al(e.signingContext);
  gf(e, { kind: "message", messageHex: n.messageHex }, t);
  let r;
  try {
    r = I3(Zf(n.messageHex), rn(t));
  } catch (i) {
    throw i instanceof Vk ? new h("invalid_payload", `Solana message cannot be signed (${i.code}): ${i.message}`) : i;
  }
  return r.messageHex !== n.messageHex && Et(), { payload: { kind: "message", messageHex: r.messageHex }, review: y3(r) };
}
function T3(e, t, n) {
  const r = e.signingContext;
  if (r.kind === "solana-transaction-v1" && Et(), _i(r)) {
    if (e.scheme !== kd) throw new h("invalid_payload", "Legacy/Native Bitcoin contexts require the DER ECDSA scheme");
    const a = Ik(r, r.digest, t, n?.bitcoinReturnKeys);
    return gf(e, { kind: "digest", digest: a.digest }, t), {
      payload: { kind: "digest", digest: a.digest },
      display: ng(e.scheme, t),
      review: k3(a.facts, {
        scheme: e.scheme,
        digest: a.digest,
        publicKey: t,
        boundary: n ? { kind: "account", index: n.selection.account, path: n.path } : { kind: "key" }
      })
    };
  }
  let i = S6(r);
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    if (e.scheme !== fs)
      throw new h("invalid_payload", "Bitcoin Taproot contexts require the BIP341 key-path signing scheme");
  } else {
    if (e.scheme === fs)
      throw new h("invalid_payload", "the BIP341 key-path signing scheme requires a Bitcoin Taproot context");
    if (r.kind !== "avault-agent-operation" && e.scheme !== ll && e.scheme !== kd)
      throw new h("invalid_payload", "EVM signing contexts require an ECDSA scheme");
  }
  let o;
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    const a = vk(r, i.digest, t);
    i = { digest: a.digest, challenge: i.challenge, display: a.display }, o = a.facts;
  }
  return gf(e, { kind: "digest", digest: i.digest }, t), {
    payload: { kind: "digest", digest: i.digest },
    display: `${ng(e.scheme, t)}
scheme: ${e.scheme}
${i.display}`,
    ...i.evm ? { review: b3(i.evm, { publicKey: t, scheme: e.scheme, digest: i.digest }) } : {},
    ...o ? { review: v3(o, { scheme: e.scheme, digest: i.digest }) } : {},
    ...O3(i.typedData, { publicKey: t, scheme: e.scheme, digest: i.digest })
  };
}
function O3(e, t) {
  if (e === void 0) return {};
  try {
    const n = a3(e, t);
    return qv(JSON.parse(JSON.stringify(n))), { review: n };
  } catch {
    return {};
  }
}
function Gk(e) {
  const t = Ut(e.material.envelope), n = Bn(e.material.name, t.recordMetadata), r = t.recordMetadata?.kind === "hd-seed" ? Dp(e, t.recordMetadata) : void 0, i = r ? {
    name: e.material.name,
    kind: "keypair",
    publicKey: r.publicKey,
    ...r.selection.chain === "solana" ? { curve: "ed25519" } : {}
  } : n;
  A6(e.scheme, e.signingContext, i);
  const o = i.publicKey, a = e.signingContext.kind === "solana-transaction-v1" ? C3(e, o) : T3(e, o, r);
  if (r && !_i(e.signingContext)) {
    const s = `#${r.selection.account} · ${r.path}${r.selection.chain === "bitcoin" ? " · Taproot" : ""}`;
    if (a.review) {
      const c = [{ label: "review.field.walletAccount", value: s }];
      a.review = { ...a.review, summary: [...a.review.summary, ...c], details: [{ title: "review.group.hdAccount", fields: c }, ...a.review.details] };
    } else if (typeof a.display == "string") {
      const c = ui(r.publicKey).eth;
      (!c || r.selection.chain !== "evm") && Et(), a.display = `${ne("review.field.walletAccount")}: ${s}
${ne("review.field.signingAddress")}: ${c}

${a.display}`;
    }
  }
  return { unpacked: t, recordContext: n, content: a, ...r ? { hd: r } : {} };
}
function R3(e) {
  const t = qk(e), { unpacked: n, recordContext: r, content: i } = Gk(t), o = P3(t);
  return lh({ request: t, verified: i, unpacked: n, recordContext: r, challenge: [...o], ...n.recordMetadata?.kind === "hd-seed" ? { hd: Dp(t, n.recordMetadata) } : {} });
}
async function Zk(e, t, n, r = !0) {
  const i = qk(e.request), o = Gk(i);
  (!e.verified || se(e.verified.payload) !== se(o.content.payload)) && Et();
  const a = await ir(n, t);
  return Rd({ context: i.context, rootMetadata: a, expectedPurpose: "sign" }), aa([i.context]), r && (o.hd ? await bl({ sealed: o.unpacked.sealed, vmk: t, context: o.recordContext, identity: o.hd }, () => {
  }) : _i(i.signingContext) && await Yk(o, t, () => {
  })), { request: i, ...o };
}
async function rg(e, t, n) {
  return (await Zk(e, t, n)).content;
}
async function Yk(e, t, n) {
  const { recordContext: r } = e;
  (r.kind !== "keypair" || !r.publicKey || r.curve === "ed25519") && Et();
  const i = await an(e.unpacked.sealed, t, r);
  try {
    return J(Ie.getPublicKey(i, !0)) !== r.publicKey && Et(), n(i);
  } finally {
    i.fill(0);
  }
}
async function ig(e, t, n, r) {
  const i = await Zk(e, t, n, !_i(e.request.signingContext)), { request: o, content: a, unpacked: s, recordContext: c, hd: d } = i;
  if (_i(o.signingContext)) {
    if (!r || a.payload.kind !== "digest") throw new h("invalid_sign_binding", "new Bitcoin signing requires the current scoped authorization lease");
    const l = d?.publicKey ?? c.publicKey, u = a.payload.digest, f = (p) => {
      r(), aa([o.context]);
      const y = ms(p, u, o.scheme);
      return L6(o.signingContext, u, l, y.signature, d?.bitcoinReturnKeys), r(), y;
    };
    return d ? bl({ sealed: s.sealed, vmk: t, context: c, identity: d }, f) : Yk(i, t, f);
  }
  return d ? sP({ request: o, sealed: s.sealed, vmk: t, context: c, identity: d, payload: a.payload }) : a.payload.kind === "message" ? WE(s.sealed, t, c, a.payload.messageHex) : VE(s.sealed, t, c, a.payload.digest, o.scheme);
}
function mf(e, t = e.label) {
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
function B3(e) {
  const { challenge: t, ...n } = e;
  return {
    ...n,
    ...t ? { challenge: Q(t) } : {}
  };
}
function bf(e, t) {
  if (typeof e != "object" || e === null) throw new h("invalid_payload", `${t} must be an object`);
  return e;
}
function Vi(e, t) {
  if (typeof e == "string" && e.length > 0) return e;
  if (typeof e != "object" || e === null) throw new h("invalid_payload", `${t} must be a text spec`);
  const n = e;
  if (typeof n.text == "string") return Oe(n.text);
  if (typeof n.key == "string") {
    const r = n.params;
    if (r !== void 0 && (typeof r != "object" || r === null || Array.isArray(r)))
      throw new h("invalid_payload", `${t}.params must be an object`);
    return {
      key: n.key,
      ...r !== void 0 ? { params: r } : {}
    };
  }
  throw new h("invalid_payload", `${t} must be a text spec`);
}
function K3(e) {
  const t = bf(e, "details");
  if (!Array.isArray(t.rows)) throw new h("invalid_payload", "details must contain rows");
  const n = [];
  for (const [r, i] of t.rows.entries()) {
    const o = bf(i, `details.rows[${r}]`), a = o.variant;
    if (a !== void 0 && a !== "text" && a !== "command" && a !== "mono" && a !== "chips")
      throw new h("invalid_payload", `details.rows[${r}].variant is invalid`);
    const s = Vi(o.label, `details.rows[${r}].label`);
    if (a === "chips") {
      if (!Array.isArray(o.values)) throw new h("invalid_payload", `details.rows[${r}].values must be an array`);
      const c = o.tone;
      if (c !== void 0 && c !== "default" && c !== "warning")
        throw new h("invalid_payload", `details.rows[${r}].tone is invalid`);
      const d = c === "default" || c === "warning" ? c : void 0;
      n.push({
        label: s,
        values: o.values.map((l, u) => Vi(l, `details.rows[${r}].values[${u}]`)),
        variant: "chips",
        ...d !== void 0 ? { tone: d } : {}
      });
      continue;
    }
    n.push({
      label: s,
      value: Vi(o.value, `details.rows[${r}].value`),
      ...a !== void 0 ? { variant: a } : {}
    });
  }
  return { rows: n };
}
function $3(e) {
  try {
    return qv(e);
  } catch (t) {
    throw new h("invalid_payload", t instanceof Error ? t.message : "signing review is malformed");
  }
}
function U3(e) {
  const t = bf(e, "authorization prompt");
  if (t.challenge !== void 0 && (typeof t.challenge != "string" || t.challenge.length === 0))
    throw new h("invalid_payload", "prompt.challenge must be a non-empty string");
  if (t.reviewSession !== void 0 && typeof t.reviewSession != "string")
    throw new h("invalid_payload", "prompt.reviewSession must be a string");
  const n = t.challenge === void 0 ? void 0 : q(t.challenge);
  return {
    title: Vi(t.title, "prompt.title"),
    subtitle: Vi(t.subtitle, "prompt.subtitle"),
    ...t.body !== void 0 ? { body: Vi(t.body, "prompt.body") } : {},
    ...t.details !== void 0 ? { details: K3(t.details) } : {},
    ...t.review !== void 0 ? { review: $3(t.review) } : {},
    ...t.reviewSession !== void 0 ? { reviewSession: t.reviewSession } : {},
    ...n ? { challenge: n } : {},
    label: Vi(t.label, "prompt.label")
  };
}
const og = 320, ag = 220, z3 = 6e4, H3 = 1e3;
function L3(e, t = {}) {
  if (e.uiShowPending) return { ok: !1, code: "sandbox_not_visible", detail: "ui show is still pending" };
  if (!e.documentVisible) return { ok: !1, code: "sandbox_not_visible", detail: "document is not visible" };
  if ((t.requireFocus ?? !0) && !e.documentFocused)
    return { ok: !1, code: "sandbox_not_visible", detail: "document is not focused" };
  if (e.frameWidth < og || e.frameHeight < ag)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is too small" };
  if (!e.visibleByIntersectionObserver || e.intersectionRatio < 0.99)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is not fully visible" };
  const n = [];
  if (e.embedded) {
    const r = e.parent;
    r ? (r.ageMs > z3 && n.push("parent frame visibility is stale"), (r.frameWidth < og || r.frameHeight < ag) && n.push("parent frame is too small"), (!r.visibleByIntersectionObserver || r.intersectionRatio < 0.99) && n.push("parent frame is not fully visible"), (r.opacity < 0.99 || !r.pointerEvents) && n.push("parent frame is visually occluded")) : n.push("parent frame visibility is not attested");
  }
  return n.length > 0 ? { ok: !0, warnings: n } : { ok: !0 };
}
function sg(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function Ri(e) {
  if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
  if (typeof e != "string" || e.trim() === "") return;
  const t = Number(e);
  return Number.isFinite(t) ? t : void 0;
}
function Io(e) {
  const t = Ri(e);
  if (t !== void 0) return t;
  if (typeof e != "string" || e.trim() === "") return;
  const n = Date.parse(e);
  return Number.isFinite(n) ? n : void 0;
}
function wu(e) {
  return typeof e == "boolean" ? e : void 0;
}
function N3(e) {
  if (typeof e == "boolean") return e;
  if (typeof e == "string")
    return e.toLowerCase() !== "none";
}
function M3(e) {
  if (!e) return;
  const t = sg(e.value);
  if (!t) return;
  const n = sg(t.frame) ?? t, r = Ri(n.frameWidth) ?? Ri(n.width), i = Ri(n.frameHeight) ?? Ri(n.height), o = Ri(n.intersectionRatio), a = wu(n.visibleByIntersectionObserver) ?? wu(n.isVisible) ?? wu(n.visible), s = Ri(n.opacity), c = N3(n.pointerEvents), d = Io(t.sampledAt) ?? Io(t.measuredAt) ?? Io(t.timestamp) ?? Io(n.sampledAt) ?? Io(n.measuredAt) ?? Io(n.timestamp);
  if (r === void 0 || i === void 0 || o === void 0 || a === void 0 || s === void 0 || c === void 0 || d === void 0)
    return;
  const l = Date.now();
  if (!(d > l + H3))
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
function kt(e) {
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
    parent: M3(e.parentSurface?.())
  }), c = (y) => {
    const g = s(), w = L3(g, { requireFocus: y });
    if (!w.ok) throw new h(w.code, w.detail, !0);
    if (e.requireParentSurface && g.embedded && (w.warnings?.length ?? 0) > 0)
      throw new h("sandbox_not_visible", w.warnings[0], !0);
    for (const m of w.warnings ?? []) console.warn(`[vault-sandbox] Confirm surface advisory: ${m}`);
  }, d = () => c(!0), l = new Promise((y, g) => {
    o = y, a = g;
  }), u = () => {
    if (!(i || r)) {
      i = !0;
      try {
        c(!1), o();
      } catch (y) {
        a(y);
      }
    }
  }, f = typeof IntersectionObserver > "u" ? null : new IntersectionObserver(
    (y) => {
      const g = y[0], w = g?.isVisible;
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
function Xk(e) {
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
async function D3(e) {
  let t = new TextEncoder().encode(e.value);
  try {
    const n = { name: e.name, kind: "static" }, r = await qi(t, e.vmk, n);
    return { envelope: Gi(r, e.wrapMeta, n) };
  } finally {
    t?.fill(0), t = void 0;
  }
}
async function F3(e) {
  const t = Or(e.curve), n = jE(t);
  let r = n.privateKey;
  try {
    const i = {
      name: e.name,
      kind: "keypair",
      publicKey: n.publicKey,
      ...t === "ed25519" ? { curve: t } : {}
    }, o = await qi(r, e.vmk, i);
    return {
      envelope: Gi(o, e.wrapMeta, i),
      publicKey: n.publicKey,
      addresses: t === "ed25519" ? { solana: Sd(n.publicKey) } : ui(n.publicKey)
    };
  } finally {
    r?.fill(0), r = void 0;
  }
}
function fh(e) {
  return (e?.kind ?? "static") === "static";
}
function j3(e, t) {
  if (typeof e != "object" || e === null) throw new h("invalid_payload", "approveRelease item must be an object");
  const n = e;
  return {
    material: t(n.material),
    context: Up(n.context)
  };
}
function Jk(e) {
  const t = e[0]?.context.display;
  if (!t) throw new h("invalid_payload", "approveRelease requires at least one item");
  if (e[0].context.purpose !== "agent-deliver") throw new h("invalid_context", "approveRelease only accepts agent-deliver contexts");
  const n = cw(e[0].context), r = cg(e[0].context);
  for (const a of e) {
    if (a.context.purpose !== "agent-deliver") throw new h("invalid_context", "approveRelease only accepts agent-deliver contexts");
    if (cw(a.context) !== n)
      throw new h("invalid_context", "approveRelease batch contexts must share one signed display block");
    if (cg(a.context) !== r)
      throw new h("invalid_context", "approveRelease batch contexts must share one signed recipient");
  }
  const i = new Set(t.secrets.map((a) => `${a.name}:${a.kind}`));
  for (const a of e) {
    const { recordMetadata: s } = Ut(a.material.envelope), c = s?.kind ?? "static";
    if (!i.has(`${a.material.name}:${c}`))
      throw new h("invalid_context", "signed display block does not cover every release item");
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
function cg(e) {
  if (!e.grantId) throw new h("invalid_context", "agent delivery context is missing grantId");
  if (!e.agent) throw new h("invalid_context", "agent delivery context is missing agent key");
  return se({ agent: e.agent, grantId: e.grantId });
}
async function V3(e) {
  if (e.items.length === 0) throw new h("invalid_payload", "approveRelease requires at least one item");
  const t = Jk(e.items), n = await ir(e.wrapMeta, e.vmk), r = e.items.map((s) => s.context);
  for (const s of e.items)
    Rd({
      context: s.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: e.now
    });
  aa(r, e.now);
  const i = await aP(r);
  await e.confirm({
    ...t,
    challenge: i
  });
  const o = e.now ?? Date.now();
  for (const s of e.items)
    Rd({
      context: s.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: o
    });
  e.onApprovalAccepted?.(o), aa(r, o);
  const a = [];
  for (const s of e.items) {
    const { sealed: c, recordMetadata: d } = Ut(s.material.envelope);
    if (!fh(d)) throw new h("invalid_payload", "approveRelease requires static protected records");
    a.push(
      await FE(
        c,
        e.vmk,
        oP(s.context),
        Bn(s.material.name, d),
        await iP(s.context, s.material.name)
      )
    );
  }
  return e.consumeReplayIds !== !1 && await ks(r, o), { blindBoxes: a };
}
const dg = "vault-signing-policy-downgrade", W3 = `avibe:vault:signing-policy-downgrade:v1
`, Ko = 65536, q3 = /^[A-Za-z0-9_-]{1,80}$/, lg = ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"];
function ge(e) {
  throw new h("policy_context_invalid", e);
}
function Bi(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && ge(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && ge(`${n} has missing or unknown fields`), r;
}
function vf(e, t) {
  return (typeof e != "string" || e.length === 0) && ge(`${t} must be a nonempty string`), e;
}
function gu(e, t) {
  return (typeof e != "string" || !q3.test(e)) && ge(`${t} is not a valid ID`), e;
}
function ii(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && ge("noncanonical policy base64");
  const r = q(e);
  return (r.length < t || r.length > n || Q(r) !== e) && ge("policy base64 length or padding is invalid"), r;
}
const G3 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function Z3(e) {
  let t = 0n;
  for (const i of e) {
    const o = G3.indexOf(i);
    o < 0 && ge("invalid Base58 address"), t = t * 58n + BigInt(o);
  }
  const n = [];
  for (; t > 0n; )
    n.push(Number(t & 255n)), t >>= 8n;
  const r = /^1*/.exec(e)[0].length;
  return Uint8Array.from([...new Array(r).fill(0), ...n.reverse()]);
}
const ug = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
function fg(e, t, n) {
  (!e.startsWith(`bc1${ug[t]}`) || e.length !== (n === 20 ? 42 : 62)) && ge("invalid mainnet witness address");
  const r = [...e.slice(4, -6)].map((c) => {
    const d = ug.indexOf(c);
    return d < 0 && ge("invalid Bech32 address character"), d;
  });
  let i = 0, o = 0;
  const a = [];
  for (const c of r)
    i = (i << 5 | c) & 65535, o += 5, o >= 8 && (o -= 8, a.push(i >>> o & 255));
  (o >= 5 || (i & (1 << o) - 1) !== 0 || a.length !== n) && ge("noncanonical witness address padding");
  const s = Uint8Array.from(a);
  return Vu("bc", t, s) !== e && ge("invalid witness address checksum"), s;
}
function Y3(e, t) {
  if (e === null) return null;
  const n = vf(e, `addresses.${t}`);
  if (n.length > 128 && ge("policy address is too long"), t === "eth")
    (!/^0x[0-9a-fA-F]{40}$/.test(n) || `0x${wv(n.slice(2))}` !== n) && ge("noncanonical EIP-55 address");
  else if (t === "btc_segwit") fg(n, 0, 20);
  else if (t === "btc_taproot") fg(n, 1, 32);
  else {
    const r = Z3(n);
    t === "solana" ? (r.length !== 32 || La(r) !== n) && ge("noncanonical Solana address") : (r.length !== 25 || r[0] !== 0 || hv(r.slice(0, 21)) !== n) && ge("invalid mainnet P2PKH address");
  }
  return n;
}
function X3(e) {
  return W3 + se(e);
}
function Qk(e) {
  return le(new TextEncoder().encode(X3(e)));
}
function hi(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || ge("invalid policy expiry"), n <= 0) throw new h("policy_context_expired", "policy context has expired", !0);
  if (n > 15e4) throw new h("policy_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function ex(e, t, n = Date.now(), r) {
  try {
    const i = JSON.stringify(e);
    (i === void 0 || i.length > Ko) && ge("policy context exceeds its size bound"), hn(e);
    const o = Bi(e, ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "change", "factors"], "context");
    (o.v !== 1 || o.purpose !== dg) && ge("unsupported policy context version or purpose"), (o.origin !== t.origin || o.rpId !== t.hostname) && ge("policy origin or RP does not match this sandbox");
    const a = vf(o.expiresAt, "expiresAt"), s = Date.parse(a);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(a) || !Number.isFinite(s) || new Date(s).toISOString() !== a) && ge("policy expiry must be an exact UTC millisecond date"), ii(o.nonce, 32, 32);
    const c = Bi(o.target, ["secretId", "name", "protection", "signerKind", "account", "accountName", "addresses", "identitySha256"], "target");
    c.protection !== "standard" && c.protection !== "protected" && ge("invalid protection tier"), c.signerKind !== "local" && c.signerKind !== "hd-seed" && ge("unsupported signer kind"), (typeof c.identitySha256 != "string" || !/^[0-9a-f]{64}$/.test(c.identitySha256)) && ge("invalid identity digest");
    const d = Bi(c.addresses, lg, "addresses"), l = Object.fromEntries(lg.map((w) => [w, Y3(d[w], w)]));
    if (c.signerKind === "hd-seed")
      (c.protection !== "standard" || typeof c.account != "number" || !Number.isSafeInteger(c.account) || c.account < 0 || c.account > 19) && ge("invalid shared HD account"), c.accountName !== null && (typeof c.accountName != "string" || [...c.accountName].length < 1 || [...c.accountName].length > 80) && ge("invalid HD account name"), (l.eth === null || l.btc_taproot === null || l.solana === null || l.btc_legacy !== null || l.btc_segwit !== null) && ge("invalid shared HD address set");
    else {
      (c.account !== null || c.accountName !== null) && ge("ordinary keys cannot carry an HD account");
      const w = l.eth !== null && l.btc_legacy !== null && l.btc_segwit !== null && l.btc_taproot !== null && l.solana === null, m = l.solana !== null && l.eth === null && l.btc_legacy === null && l.btc_segwit === null && l.btc_taproot === null;
      !w && !m && ge("invalid ordinary key address set"), w && c.protection === "protected" && !N6(r) && ge("this sandbox build does not support every protected Bitcoin address type");
    }
    const u = Bi(o.change, ["field", "from", "to", "revision"], "change");
    (u.field !== "always_ask" || u.from !== !0 || u.to !== !1 || typeof u.revision != "string" || !/^(?:legacy|[0-9a-f]{32})$/.test(u.revision)) && ge("only true-to-false always_ask changes are supported"), (!Array.isArray(o.factors) || o.factors.length === 0) && ge("policy factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const y = o.factors.map((w) => {
      const m = Bi(w, ["factorId", "credentialId"], "factor"), v = gu(m.factorId, "factorId");
      ii(m.credentialId, 1, 1023);
      const x = m.credentialId;
      return (v <= p || f.has(x)) && ge("policy factors must have unique credentials and sorted unique IDs"), p = v, f.add(x), { factorId: v, credentialId: x };
    }), g = {
      v: 1,
      purpose: dg,
      challengeId: gu(o.challengeId, "challengeId"),
      nonce: o.nonce,
      expiresAt: a,
      rpId: o.rpId,
      origin: o.origin,
      target: {
        secretId: gu(c.secretId, "secretId"),
        name: vf(c.name, "name"),
        protection: c.protection,
        signerKind: c.signerKind,
        account: c.account,
        accountName: c.accountName,
        addresses: l,
        identitySha256: c.identitySha256
      },
      change: { field: "always_ask", from: !0, to: !1, revision: u.revision },
      factors: y
    };
    return new TextEncoder().encode(se(g)).length > Ko && ge("policy context exceeds its UTF-8 size bound"), hi(g, n), g;
  } catch (i) {
    if (i instanceof h) throw i;
    ge("policy context is not canonical JSON");
  }
}
function J3(e, t) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && ge("payload must be an object");
  const n = e, r = Object.keys(n), i = Object.hasOwn(n, "prfProbe"), o = i ? ["context", "prfProbe"] : ["context"];
  (r.length !== o.length || !o.every((c) => Object.hasOwn(n, c))) && ge("payload has missing or unknown fields");
  const a = ex(n.context, t);
  if (!i) return { context: a };
  const s = Id(
    n.prfProbe,
    a.factors.map((c) => c.credentialId)
  );
  return { context: a, prfProbe: s };
}
function Q3(e, t) {
  const n = hi(e), r = Math.min(12e4, Math.floor(n));
  if (r <= 0) throw new h("policy_context_expired", "policy context has expired", !0);
  return {
    challenge: new Uint8Array(Qk(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: r,
    allowCredentials: e.factors.map((o) => ({ type: "public-key", id: new Uint8Array(ii(o.credentialId, 1, 1023)).buffer }))
  };
}
function pg(e) {
  return Q(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function kf(e, t) {
  try {
    const n = Bi(e, ["id", "rawId", "type", "response"], "assertion"), r = ii(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== pg(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && ge("assertion does not identify a frozen factor");
    const i = Bi(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = ii(i.clientDataJSON, 1, Ko), a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (a.type !== "webauthn.get" || a.challenge !== pg(Qk(t)) || a.origin !== t.origin || a.crossOrigin !== void 0 && a.crossOrigin !== !1) && ge("assertion client data does not bind this policy context");
    const s = ii(i.authenticatorData, 37, Ko), c = le(new TextEncoder().encode(t.rpId));
    return ((s[32] & 5) !== 5 || !s.slice(0, 32).every((d, l) => d === c[l])) && ge("assertion RP or UP/UV flags are invalid"), ii(i.signature, 1, Ko), i.userHandle !== null && ii(i.userHandle, 0, Ko), hi(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof h && n.code !== "policy_context_invalid" ? n : new h("authorization_result_invalid", "invalid policy assertion");
  }
}
async function eO(e, t, n) {
  if (t.aborted) throw t.reason;
  const r = n ? zv(n) : void 0;
  try {
    const i = Q3(e);
    r && (i.extensions = ul(r));
    const o = await navigator.credentials.get({ publicKey: i, signal: t });
    if (t.aborted) throw t.reason;
    if (!o) throw new Error("passkey-cancelled");
    const a = va(o);
    let s;
    return n && r && (s = Hv(o, a, n, r)), { assertion: kf(a, e), ...s ? { prfProbe: s } : {} };
  } finally {
    r?.fill(0);
  }
}
const hg = "vault-standard-reveal", tO = `avibe:vault:standard-reveal:v1
`, $o = 65536, nO = 128, rO = /^[A-Za-z0-9_-]{1,80}$/, iO = /^[0-9a-f]{64}$/, oO = /[\u0000-\u001f\u007f]/;
function Ze(e) {
  throw new h("standard_reveal_context_invalid", e);
}
function Qa(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Ze(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Ze(`${n} has missing or unknown fields`), r;
}
function mu(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || oO.test(e)) && Ze(`${t} must be a valid nonempty label`), e;
}
function bu(e, t) {
  return (typeof e != "string" || !rO.test(e)) && Ze(`${t} is not a valid ID`), e;
}
function oi(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Ze("noncanonical base64");
  const r = q(e);
  return (r.length < t || r.length > n || Q(r) !== e) && Ze("base64 length or padding is invalid"), r;
}
function aO(e) {
  return tO + se(e);
}
function tx(e) {
  return le(new TextEncoder().encode(aO(e)));
}
function Yn(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || Ze("invalid reveal expiry"), n <= 0) throw new h("standard_reveal_context_expired", "reveal authorization has expired", !0);
  if (n > 15e4) throw new h("standard_reveal_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function nx(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > $o) && Ze("reveal context exceeds its size bound"), hn(e);
    const i = Qa(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== hg) && Ze("unsupported reveal context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Ze("reveal origin or RP does not match this sandbox");
    const o = mu(i.expiresAt, "expiresAt", 32), a = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(a) || new Date(a).toISOString() !== o) && Ze("reveal expiry must be an exact UTC millisecond date"), oi(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !iO.test(i.recipientPublicKeySha256)) && Ze("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const s = Qa(i.target, ["secretId", "name", "fields"], "target"), c = bu(s.secretId, "target.secretId"), d = mu(s.name, "target.name", 256);
    (!Array.isArray(s.fields) || s.fields.length === 0 || s.fields.length > nO) && Ze("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = s.fields.map((w, m) => {
      const v = mu(w, `target.fields[${m}]`, 128);
      return v <= l && Ze("target.fields must be strictly sorted and unique"), l = v, v;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && Ze("reveal factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const y = i.factors.map((w) => {
      const m = Qa(w, ["factorId", "credentialId"], "factor"), v = bu(m.factorId, "factorId");
      oi(m.credentialId, 1, 1023);
      const x = m.credentialId;
      return (v <= p || f.has(x)) && Ze("reveal factors must have unique credentials and sorted unique IDs"), p = v, f.add(x), { factorId: v, credentialId: x };
    }), g = {
      v: 1,
      purpose: hg,
      challengeId: bu(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: y
    };
    return new TextEncoder().encode(se(g)).length > $o && Ze("reveal context exceeds its UTF-8 size bound"), Yn(g, n), g;
  } catch (r) {
    if (r instanceof h) throw r;
    Ze("reveal context is not canonical JSON");
  }
}
function sO(e, t) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Ze("payload must be an object");
  const n = e, r = Object.keys(n), i = Object.hasOwn(n, "prfProbe"), o = i ? ["context", "prfProbe"] : ["context"];
  (r.length !== o.length || !o.every((c) => Object.hasOwn(n, c))) && Ze("payload has missing or unknown fields");
  const a = nx(n.context, t);
  if (!i) return { context: a };
  const s = Id(
    n.prfProbe,
    a.factors.map((c) => c.credentialId)
  );
  return { context: a, prfProbe: s };
}
function cO(e, t) {
  const n = Yn(e), r = Math.min(12e4, Math.floor(n));
  if (r <= 0) throw new h("standard_reveal_context_expired", "reveal authorization has expired", !0);
  return {
    challenge: new Uint8Array(tx(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: r,
    allowCredentials: e.factors.map((o) => ({
      type: "public-key",
      id: new Uint8Array(oi(o.credentialId, 1, 1023)).buffer
    }))
  };
}
function yg(e) {
  return Q(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function xf(e, t) {
  try {
    const n = Qa(e, ["id", "rawId", "type", "response"], "assertion"), r = oi(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== yg(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Ze("assertion does not identify a frozen factor");
    const i = Qa(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = oi(i.clientDataJSON, 1, $o), a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (a.type !== "webauthn.get" || a.challenge !== yg(tx(t)) || a.origin !== t.origin || a.crossOrigin !== void 0 && a.crossOrigin !== !1) && Ze("assertion client data does not bind this reveal context");
    const s = oi(i.authenticatorData, 37, $o), c = le(new TextEncoder().encode(t.rpId));
    return ((s[32] & 5) !== 5 || !s.slice(0, 32).every((d, l) => d === c[l])) && Ze("assertion RP or UP/UV flags are invalid"), oi(i.signature, 1, $o), i.userHandle !== null && oi(i.userHandle, 0, $o), Yn(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof h && n.code !== "standard_reveal_context_invalid" ? n : new h("authorization_result_invalid", "invalid standard reveal assertion");
  }
}
async function dO(e, t, n) {
  if (t.aborted) throw t.reason;
  const r = n ? zv(n) : void 0;
  try {
    const i = cO(e);
    r && (i.extensions = ul(r));
    const o = await navigator.credentials.get({ publicKey: i, signal: t });
    if (t.aborted) throw t.reason;
    if (!o) throw new Error("passkey-cancelled");
    const a = va(o);
    let s;
    return n && r && (s = Hv(o, a, n, r)), { assertion: xf(a, e), ...s ? { prfProbe: s } : {} };
  } finally {
    r?.fill(0);
  }
}
const wg = "vault-standard-upgrade", lO = `avibe:vault:standard-upgrade:v1
`, Uo = 65536, rx = 128, uO = 300 * 1e3, fO = /^[A-Za-z0-9_-]{1,80}$/, pO = /^[0-9a-f]{64}$/, hO = /[\u0000-\u001f\u007f]/, yO = /^[A-Za-z_][A-Za-z0-9_]*$/, ix = /^[a-z][a-z0-9_]{0,63}$/;
let it = null;
const fa = /* @__PURE__ */ new Map();
let Si = 0;
function Po(e) {
  if (!e.controller.signal.aborted) return;
  const t = e.controller.signal.reason;
  throw t instanceof h ? t : new h("authorization_cancelled", "upgrade session cancelled", !0);
}
function Ir(e, t = "upgrade session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new h("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    it === e && (it = null), fa.get(e.id) === e && fa.delete(e.id);
  }
}
function ph(e = "upgrade session cancelled") {
  for (const t of [...fa.values()])
    Ir(t, e);
}
yl((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    let n = !1;
    it && (it.unlockingWrapMeta === null || !mi(it.unlockingWrapMeta, e.wrapMeta)) && (n = !0, Ir(it, "vault root changed"));
    for (const r of [...fa.values()])
      (!r.authorized || !mi(r.authorized.wrapMeta, e.wrapMeta)) && (n = !0, Ir(r, "vault root changed"));
    n && (Si += 1);
    return;
  }
  Si += 1;
  const t = e.kind === "unload" ? "sandbox unloaded" : "vault locked";
  it && Ir(it, t), ph(t);
});
function Re(e) {
  throw new h("standard_upgrade_context_invalid", e);
}
function Xn(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Re(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Re(`${n} has missing or unknown fields`), r;
}
function es(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || hO.test(e)) && Re(`${t} must be a valid nonempty label`), e;
}
function Yi(e, t) {
  return (typeof e != "string" || !fO.test(e)) && Re(`${t} is not a valid ID`), e;
}
function Nt(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Re("noncanonical base64");
  const r = q(e);
  return (r.length < t || r.length > n || Q(r) !== e) && Re("base64 length or padding is invalid"), r;
}
function wO(e) {
  return lO + se(e);
}
function hh(e) {
  return le(new TextEncoder().encode(wO(e)));
}
function Pn(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || Re("invalid upgrade expiry"), n <= 0) throw new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (n > 15e4) throw new h("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function ox(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > Uo) && Re("upgrade context exceeds its size bound"), hn(e);
    const i = Xn(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== wg) && Re("unsupported upgrade context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Re("upgrade origin or RP does not match this sandbox");
    const o = es(i.expiresAt, "expiresAt", 32), a = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(a) || new Date(a).toISOString() !== o) && Re("upgrade expiry must be an exact UTC millisecond date"), Nt(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !pO.test(i.recipientPublicKeySha256)) && Re("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const s = Xn(i.target, ["secretId", "name", "fields"], "target"), c = Yi(s.secretId, "target.secretId"), d = es(s.name, "target.name", 256);
    yO.test(d) || Re("target.name must be a valid vault secret name"), (!Array.isArray(s.fields) || s.fields.length === 0 || s.fields.length > rx) && Re("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = s.fields.map((w, m) => {
      const v = es(w, `target.fields[${m}]`, 64);
      return ix.test(v) || Re(`target.fields[${m}] is not a valid field name`), v <= l && Re("target.fields must be strictly sorted and unique"), l = v, v;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && Re("upgrade factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const y = i.factors.map((w) => {
      const m = Xn(w, ["factorId", "credentialId"], "factor"), v = Yi(m.factorId, "factorId");
      Nt(m.credentialId, 1, 1023);
      const x = m.credentialId;
      return (v <= p || f.has(x)) && Re("upgrade factors must have unique credentials and sorted unique IDs"), p = v, f.add(x), { factorId: v, credentialId: x };
    }), g = {
      v: 1,
      purpose: wg,
      challengeId: Yi(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: y
    };
    return new TextEncoder().encode(se(g)).length > Uo && Re("upgrade context exceeds its UTF-8 size bound"), Pn(g, n), g;
  } catch (r) {
    if (r instanceof h) throw r;
    Re("upgrade context is not canonical JSON");
  }
}
function gO(e, t, n = Date.now()) {
  const r = Xn(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = Yi(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new h("invalid_payload", "wrapMeta must be a non-empty string");
  const o = ox(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function mO(e) {
  const t = Xn(e, ["upgradeSessionId", "requestId", "wrapMeta", "items"], "payload"), n = Yi(t.upgradeSessionId, "upgradeSessionId"), r = Yi(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new h("invalid_payload", "wrapMeta must be a non-empty string");
  if (!Array.isArray(t.items) || t.items.length === 0 || t.items.length > rx)
    throw new h("invalid_payload", "items must contain 1 to 128 blind-box entries");
  const i = t.items.map((o, a) => {
    const s = Xn(o, ["field", "name", "blindBox"], `items[${a}]`), c = es(s.field, `items[${a}].field`, 64);
    ix.test(c) || Re(`items[${a}].field is invalid`);
    const d = es(s.name, `items[${a}].name`, 320), l = Xn(s.blindBox, ["scheme", "enc", "ct"], `items[${a}].blindBox`);
    if (l.scheme !== Qo)
      throw new h("invalid_payload", `items[${a}].blindBox has unsupported scheme`);
    return Nt(l.enc, 32, 32), Nt(l.ct, 16, 1024 * 1024), {
      field: c,
      name: d,
      blindBox: {
        scheme: Qo,
        enc: l.enc,
        ct: l.ct
      }
    };
  });
  return { upgradeSessionId: n, requestId: r, wrapMeta: t.wrapMeta, items: i };
}
function bO(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new h("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new h("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: Yi(t.upgradeSessionId, "upgradeSessionId") };
}
function gg(e) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Re("prfUnlock must be an object");
  const t = e, n = Object.hasOwn(t, "credentialIds"), r = Xn(e, n ? ["credentialId", "credentialIds", "prfSalt"] : ["credentialId", "prfSalt"], "prfUnlock");
  Nt(r.credentialId, 1, 1023), Nt(r.prfSalt, 16, 128);
  let i;
  if (n) {
    (!Array.isArray(r.credentialIds) || r.credentialIds.length === 0 || r.credentialIds.length > 2) && Re("prfUnlock.credentialIds must contain 1 or 2 credentials");
    const o = /* @__PURE__ */ new Set();
    i = r.credentialIds.map((a) => {
      Nt(a, 1, 1023);
      const s = a;
      return o.has(s) && Re("duplicate credentialId in prfUnlock.credentialIds"), o.add(s), s;
    }), o.has(r.credentialId) || Re("prfUnlock.credentialId must appear in credentialIds");
  }
  return {
    credentialId: r.credentialId,
    ...i ? { credentialIds: i } : {},
    prfSalt: r.prfSalt
  };
}
function _f(e) {
  return Q(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function vO(e) {
  const t = Pn(e), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  return {
    challenge: new Uint8Array(hh(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(Nt(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function ts(e, t) {
  try {
    const n = Xn(e, ["id", "rawId", "type", "response"], "assertion"), r = Nt(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== _f(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Re("assertion does not identify a frozen factor");
    const i = Xn(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Nt(i.clientDataJSON, 1, Uo), a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (a.type !== "webauthn.get" || a.challenge !== _f(hh(t)) || a.origin !== t.origin || a.crossOrigin !== void 0 && a.crossOrigin !== !1) && Re("assertion client data does not bind this upgrade context");
    const s = Nt(i.authenticatorData, 37, Uo), c = le(new TextEncoder().encode(t.rpId));
    return ((s[32] & 5) !== 5 || !s.slice(0, 32).every((d, l) => d === c[l])) && Re("assertion RP or UP/UV flags are invalid"), Nt(i.signature, 1, Uo), i.userHandle !== null && Nt(i.userHandle, 0, Uo), Pn(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof h && n.code !== "standard_upgrade_context_invalid" ? n : new h("authorization_result_invalid", "invalid standard upgrade assertion");
  }
}
async function kO(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const c = await navigator.credentials.get({
      publicKey: vO(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!c) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: ts(va(c), e) };
  }
  const r = n.credentialIds ?? [n.credentialId];
  if (r.some((c) => !e.factors.some((d) => d.credentialId === c)))
    throw new h("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = Pn(e), o = Math.min(12e4, Math.floor(i));
  if (o <= 0) throw new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const a = Nt(n.prfSalt, 16, 128), s = await Ga(
    r.map((c) => ({ credentialId: c, prfSalt: a })),
    e.rpId,
    hh(e),
    t,
    o
  );
  try {
    if (t.aborted) throw t.reason;
    return {
      kind: "standard-upgrade-unlock",
      assertion: ts(s.assertion, e),
      prfOutput: Q(s.prfOutput),
      prfSalt: Q(s.prfSalt)
    };
  } finally {
    s.prfOutput.fill(0), a.fill(0);
  }
}
function xO(e, t) {
  if (e.length !== t.length) return !1;
  let n = 0;
  for (let r = 0; r < e.length; r += 1) n |= e[r] ^ t[r];
  return n === 0;
}
async function _O(e) {
  const t = { name: e.name, kind: "static" }, n = await qi(e.plaintext, e.vmk, t), r = Gi(n, e.wrapMeta, t), i = e.transformEnvelopeForTest ? e.transformEnvelopeForTest(r) : r;
  let o;
  try {
    const a = Ut(i);
    if (o = await an(
      a.sealed,
      e.vmk,
      Bn(e.name, a.recordMetadata)
    ), !xO(o, e.plaintext))
      throw new h("upgrade_self_verify_failed", "sealed envelope failed byte-for-byte self-verification");
    return i;
  } catch (a) {
    throw a instanceof h && a.code === "upgrade_self_verify_failed" ? a : new h("upgrade_self_verify_failed", "sealed envelope could not be reopened for self-verification");
  } finally {
    o?.fill(0);
  }
}
function SO() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upg_${_f(e)}`;
}
function Vd(e = "upgrade session cancelled") {
  it && Ir(it, e);
}
function Vs() {
  Si += 1, Vd("vault locked"), ph("vault locked");
}
async function AO(e = Date.now()) {
  const t = ++Si;
  Vd("upgrade session superseded");
  const n = await dv();
  if (Si !== t)
    throw n.destroy(), new h("upgrade_session_invalid", "sandbox upgrade session was invalidated during initialization", !0);
  Vd("upgrade session superseded");
  const r = SO();
  return it = {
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
function Ws(e, t = Date.now()) {
  if (!it || it.id !== e)
    throw new h("upgrade_session_invalid", "no active sandbox upgrade session matches this id");
  if (t - it.createdAt > uO)
    throw Si += 1, Ir(it, "upgrade session expired"), new h("upgrade_session_expired", "sandbox upgrade session expired", !0);
  return it;
}
function EO(e, t = Date.now()) {
  return Ws(e, t).controller.signal;
}
async function IO(e, t, n, r = Date.now()) {
  const i = Ws(e, r);
  i.unlockingWrapMeta = t;
  try {
    return await n();
  } finally {
    i.unlockingWrapMeta = null;
  }
}
function Bc(e, t, n = Date.now()) {
  const r = Ws(e, n);
  if (r.authorized !== null)
    throw new h("upgrade_session_used", "this sandbox upgrade session was already authorized");
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new h(
      "upgrade_recipient_key_mismatch",
      "upgrade context recipientPublicKeySha256 does not match this sandbox session key"
    );
}
function PO(e, t, n, r = Date.now()) {
  const i = Ws(e, r);
  if (t.recipientPublicKeySha256 !== i.keypair.publicKeySha256)
    throw new h(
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
async function CO(e) {
  const t = Ws(e.upgradeSessionId, e.now);
  it = null, fa.set(t.id, t);
  try {
    Po(t);
    const n = t.authorized;
    if (!n)
      throw new h("upgrade_session_unauthorized", "sandbox upgrade session has not been authorized");
    if (!mi(e.wrapMeta, n.wrapMeta))
      throw new h("upgrade_root_mismatch", "vault root does not match the authorized upgrade session");
    if (e.requestId !== n.requestId)
      throw new h("upgrade_request_mismatch", "requestId does not match the authorized upgrade challenge");
    if (e.items.length !== n.fields.length)
      throw new h("upgrade_fields_mismatch", "blind-box item count does not match authorized fields");
    const r = new Set(n.fields), i = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
    let a = !1;
    for (const c of e.items) {
      if (!r.has(c.field) || i.has(c.field))
        throw new h("upgrade_fields_mismatch", "blind-box fields do not match the authorized field set");
      i.add(c.field);
      const d = c.name === n.secretName, l = c.name === `${n.secretName}.${c.field}`;
      if (!d && !l)
        throw new h("upgrade_record_name_mismatch", "blind-box record name does not match the authorized secret");
      if (d) {
        if (a)
          throw new h("upgrade_record_name_mismatch", "multiple items claimed the default secret record name");
        a = !0;
      }
      if (o.has(c.name))
        throw new h("upgrade_record_name_mismatch", "duplicate blind-box record name");
      o.add(c.name);
    }
    const s = [];
    for (const c of e.items) {
      Po(t);
      let d;
      try {
        try {
          d = await t.keypair.openRaw(c.blindBox, e.requestId, c.name);
        } catch (u) {
          throw Po(t), u;
        }
        Po(t);
        const l = await _O({
          name: c.name,
          plaintext: d,
          vmk: e.vmk,
          wrapMeta: e.wrapMeta,
          ...e.transformEnvelopeForTest ? { transformEnvelopeForTest: (u) => e.transformEnvelopeForTest(u, c) } : {}
        });
        Po(t), s.push({ field: c.field, name: c.name, envelope: l });
      } finally {
        d?.fill(0);
      }
    }
    return Po(t), { envelopes: s };
  } finally {
    Ir(t, "upgrade session completed");
  }
}
function ax(e) {
  if (e === void 0) {
    Si += 1, Vd("upgrade session cancelled"), ph("upgrade session cancelled");
    return;
  }
  const t = it && it.id === e ? it : null, n = fa.get(e) ?? null;
  !t && !n || (Si += 1, t && Ir(t, "upgrade session cancelled"), n && n !== t && Ir(n, "upgrade session cancelled"));
}
const TO = /* @__PURE__ */ new Set([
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
function sx(e) {
  return typeof e == "string" && TO.has(e);
}
const OO = {
  "fbfc3007-154e-4ecc-8c0b-6e020557d7bd": { providerId: "apple_passwords", synced: !0 },
  "dd4ec289-e01d-41c9-bb89-70fa845d4bf2": { providerId: "apple_passwords", synced: !0 },
  "bada5566-a7aa-401f-bd96-45619a55120d": { providerId: "1password", synced: !0 },
  "d548826e-79b4-db40-a3d8-11116f7e8349": { providerId: "bitwarden", synced: !0 },
  "531126d6-e717-415c-9320-3d9aa6981239": { providerId: "dashlane", synced: !0 },
  "50726f74-6f6e-5061-7373-50726f746f6e": { providerId: "proton_pass", synced: !0 },
  "fdb141b2-5d84-443e-8a35-4698c205a502": { providerId: "keepassxc", synced: !1 },
  "ea9b8d66-4d01-1d21-3ce4-b6b48cb575d4": { providerId: "google_password_manager", synced: !0 },
  "adce0002-35bc-c60a-648b-0b25f1f05503": { providerId: "chrome_mac", synced: !1 }
}, RO = /* @__PURE__ */ new Set([
  "apple_passwords",
  "1password",
  "bitwarden",
  "dashlane",
  "proton_pass",
  "google_password_manager"
]), BO = /* @__PURE__ */ new Set(["usb", "nfc", "ble"]), KO = 16, $O = 128 * 1024, UO = new TextDecoder("utf-8", { fatal: !0 });
function Xc(e, t) {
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
function Na(e, t, n) {
  if (n > KO) throw new Error("CBOR nesting exceeds bound");
  const { major: r, arg: i, next: o } = Xc(e, t);
  if (r === 0 || r === 1 || r === 7)
    return o;
  if (r === 2 || r === 3) {
    if (o + i > e.length) throw new Error("truncated CBOR string");
    return o + i;
  }
  if (r === 4) {
    let a = o;
    for (let s = 0; s < i; s++) a = Na(e, a, n + 1);
    return a;
  }
  if (r === 5) {
    let a = o;
    for (let s = 0; s < i; s++)
      a = Na(e, a, n + 1), a = Na(e, a, n + 1);
    return a;
  }
  if (r === 6)
    return Na(e, o, n + 1);
  throw new Error("invalid CBOR major type");
}
function zO(e) {
  const t = typeof e == "string" ? q(e) : ma(e, "attestationObject");
  if (t.byteLength === 0 || t.byteLength > $O)
    throw new Error("attestationObject length out of bounds");
  const n = Xc(t, 0);
  if (n.major !== 5) throw new Error("attestationObject must be a definite-length CBOR map");
  let r = n.next, i;
  const o = /* @__PURE__ */ new Set();
  for (let a = 0; a < n.arg; a++) {
    const s = Xc(t, r);
    if (s.major !== 3)
      throw new Error("attestationObject map key must be a UTF-8 text string");
    if (s.next + s.arg > t.length) throw new Error("truncated CBOR map key");
    const c = UO.decode(t.subarray(s.next, s.next + s.arg));
    if (o.has(c)) throw new Error(`duplicate key in attestationObject: ${c}`);
    if (o.add(c), r = s.next + s.arg, c === "authData") {
      const d = Xc(t, r);
      if (d.major !== 2 || d.next + d.arg > t.length)
        throw new Error("attestationObject authData must be a definite byte string");
      i = t.slice(d.next, d.next + d.arg), r = d.next + d.arg;
    } else
      r = Na(t, r, 1);
  }
  if (r !== t.length) throw new Error("trailing bytes in attestationObject");
  if (!i) throw new Error("attestationObject missing authData");
  return i;
}
function HO(e) {
  if (e.byteLength !== 16) throw new Error("AAGUID must be 16 bytes");
  const t = Array.from(e, (n) => n.toString(16).padStart(2, "0")).join("");
  return `${t.slice(0, 8)}-${t.slice(8, 12)}-${t.slice(12, 16)}-${t.slice(16, 20)}-${t.slice(20, 32)}`;
}
function LO(e) {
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
  return { aaguid: HO(e.subarray(37, 53)), authFlags: n };
}
function NO(e) {
  const t = zO(e);
  return LO(t);
}
function MO(e) {
  const t = e.aaguid.toLowerCase(), n = OO[t];
  if (n)
    return {
      aaguid: t,
      providerId: n.providerId,
      independence: "verified",
      synced: n.synced
    };
  const r = (e.transports ?? []).map((a) => String(a).toLowerCase()), i = r.some((a) => BO.has(a)), o = r.includes("internal");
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
function DO(e) {
  const t = e.response, n = t?.attestationObject;
  if (typeof n != "string" || n.length === 0)
    throw new h("authorization_result_invalid", "registration attestationObject is missing");
  const r = Array.isArray(t.transports) ? t.transports.filter((a) => typeof a == "string") : [];
  let i;
  try {
    i = NO(n);
  } catch {
    throw new h("authorization_result_invalid", "registration attestationObject is malformed");
  }
  return {
    ...MO({
      aaguid: i.aaguid,
      be: i.authFlags.be,
      transports: r
    }),
    authFlags: i.authFlags
  };
}
function FO(e) {
  const t = "credential" in e && e.credential ? e.credential : e;
  return DO(t);
}
function jO(e, t, n) {
  if (e === "apple_passwords" && t.providerId === "apple_passwords")
    throw new h(
      "passkey_same_store_apple",
      "second passkey cannot be stored in Apple Passwords alongside an existing Apple Passwords passkey"
    );
  if (e == null && t.providerId === "apple_passwords" && n?.allowLegacyAppleConfirm !== !0)
    throw new h(
      "passkey_legacy_apple_unconfirmed",
      "cannot store second passkey in Apple Passwords without confirming the legacy passkey is stored elsewhere"
    );
  if (e && RO.has(e) && e === t.providerId)
    throw new h(
      "passkey_same_store",
      "second passkey cannot be stored in the same synced password manager"
    );
  return t;
}
const Wd = "vault-passkey-rotate-authorize", VO = `avibe:vault:passkey-rotate:v1
`, cx = "vault-passkey-rotate-verify", WO = `avibe:vault:passkey-rotate-verify:v1
`, qO = `avibe:vault:passkey-rotate-context:v1
`, GO = "avibe:vault:passkey-rotate-proof:v1", ZO = "avibe:vault:passkey-rotate-proof:v2", YO = "avibe:vault:passkey-rotate-proof-key:v1", dx = 300 * 1e3, Sf = 30 * 1e3, Jn = 5, lx = "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945", XO = /* @__PURE__ */ new Set([
  "passkey_same_store_blocked",
  "passkey_same_store_apple",
  "passkey_same_store",
  "passkey_prf_unavailable",
  "passkey_legacy_apple_unconfirmed",
  "passkey_cancelled"
]);
function jo(e) {
  return XO.has(e);
}
class yi extends h {
  constructor() {
    super("rotation_session_invalid", "passkey creation is already in progress", !0), this.name = "PasskeyRotateConcurrentCreateError";
  }
}
class ux extends h {
  attemptId;
  constructor(t) {
    super(
      "passkey_legacy_apple_unconfirmed",
      "legacy passkey storage location is unknown; owner confirmation required before saving in Apple Passwords"
    ), this.name = "PasskeyRotateLegacyAppleUnconfirmedError", this.attemptId = t;
  }
}
const or = new TextEncoder(), Dt = 65536, JO = 4096, fx = 4 * 1024 * 1024, Jc = /^[0-9a-f]{64}$/, Xi = /^[A-Za-z0-9_-]{16,128}$/, mg = /^[A-Za-z0-9_-]{1,128}$/, QO = /^[A-Za-z_][A-Za-z0-9_]*$/, Os = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/, px = /^[a-z][a-z0-9_]{0,63}$/, Af = /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/;
function F(e) {
  throw new h("invalid_payload", e);
}
function Br(e) {
  try {
    return e();
  } catch (t) {
    if (t instanceof h) throw t;
    F("invalid passkey rotation payload");
  }
}
function de(e, t, n) {
  return (typeof e != "string" || !e.length || e.length > t || Af.test(e) || n && !n.test(e)) && F("invalid passkey rotation field"), e;
}
function Ji(e) {
  return (!e || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && F("expected a plain object"), e;
}
function at(e, t, n = []) {
  const r = Ji(e);
  return (t.some((i) => !Object.hasOwn(r, i)) || Object.keys(r).some((i) => !t.includes(i) && !n.includes(i))) && F("missing or unexpected rotation fields"), r;
}
function Ai(e, t = Dt) {
  let n = t;
  function r(o, a) {
    if ((a > 16 || --n < 0) && F("rotation JSON exceeds bounds"), typeof o == "string")
      n -= o.length, (n < 0 || Af.test(o)) && F("invalid rotation string");
    else if (o && typeof o == "object") {
      Array.isArray(o) ? (o.length > n || Object.keys(o).length !== o.length) && F("invalid rotation array") : Ji(o);
      for (const [s, c] of Object.entries(o))
        n -= s.length, (Af.test(s) || ["__proto__", "prototype", "constructor"].includes(s)) && F("unsafe rotation field"), r(c, a + 1);
    }
  }
  r(e, 0), hn(e);
  const i = JSON.stringify(e);
  return or.encode(i).length > t && F("rotation JSON exceeds byte limit"), JSON.parse(i);
}
function Qn(e) {
  (e.length > Dt || or.encode(e).length > Dt) && F("rotation JSON exceeds byte limit");
  const t = Ji(Ai(JSON.parse(e))), n = (r) => r.replace(/"(?:[^"\\]|\\.)*"/g, "").split(":").length;
  return n(e) !== n(JSON.stringify(t)) && F("duplicate rotation field"), t;
}
function qe(e, t, n = t) {
  const r = de(e, Math.ceil(n / 3) * 4), i = q(r);
  return (i.length < t || i.length > n || Q(i) !== r) && F("invalid base64 field"), i;
}
function bg(e) {
  return Q(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function ao(e, t) {
  try {
    const n = q(e), r = q(t);
    return n.length > 0 && oe(n, r);
  } catch {
    return !1;
  }
}
function yh(e) {
  const t = de(e, 88, /^[a-zA-Z0-9+/_-]+={0,2}$/);
  /[+/]/.test(t) && /[-_]/.test(t) && F("mixed user handle alphabets");
  const n = q(t), r = t.replace(/-/g, "+").replace(/_/g, "/"), i = Q(n);
  return (!n.length || n.length > 64 || r !== i && r !== i.replace(/=+$/, "")) && F("invalid user handle"), n;
}
function El(e) {
  return e == null || sx(e) || F("invalid existingProviderId"), e;
}
function vu(e) {
  if (e == null) return e;
  const t = at(e, [], ["providerId", "createdAt"]), n = El(t.providerId), r = t.createdAt !== void 0 ? de(t.createdAt, 64) : void 0;
  return r !== void 0 && !Number.isFinite(Date.parse(r)) && F("invalid uiContext createdAt"), {
    ...n !== void 0 ? { providerId: n } : {},
    ...r !== void 0 ? { createdAt: r } : {}
  };
}
function wh(e) {
  if (e === void 0) return;
  const t = at(e, [], ["firstKey", "targetKey", "otherKey", "newProviderId"]), n = t.firstKey !== void 0 ? vu(t.firstKey) : void 0;
  n === null && F("uiContext.firstKey cannot be null");
  const r = t.targetKey !== void 0 ? vu(t.targetKey) : void 0;
  r === null && F("uiContext.targetKey cannot be null");
  const i = vu(t.otherKey), o = El(t.newProviderId);
  return {
    ...n !== void 0 ? { firstKey: n } : {},
    ...r !== void 0 ? { targetKey: r } : {},
    ...i !== void 0 ? { otherKey: i } : {},
    ...o !== void 0 ? { newProviderId: o } : {}
  };
}
function eR(e) {
  if (e !== void 0) {
    if (e === "add" || e === "replace") return e;
    F("invalid rotation mode");
  }
}
function tR(e) {
  const t = at(Ai(e), ["daemon"]), { verificationKeys: n } = at(t.daemon, ["verificationKeys"]);
  (!Array.isArray(n) || !n.length || n.length > 32) && F("invalid daemon keys");
  const r = /* @__PURE__ */ new Set();
  for (const i of n) {
    const o = at(i, ["alg", "keyId", "publicKey"]), a = de(o.keyId, 256);
    (o.alg !== "ed25519" || r.has(a)) && F("invalid daemon key"), r.add(a);
    const s = de(o.publicKey, 66), c = /^(?:0x)?[a-fA-F0-9]{64}$/.test(s) ? Qe(s.replace(/^0x/, "")) : qe(s, 32), d = Kt.Point.fromBytes(c);
    (d.isSmallOrder() || !d.isTorsionFree()) && F("invalid daemon key point");
  }
  return t;
}
function gh(e) {
  const t = at(e, ["kind", "kdf", "credential_id", "nonce", "wrapped", "prf_salt"]);
  (t.kind !== "passkey" || t.kdf !== "webauthn-prf-hkdf-sha256") && F("unexpected VMK copy");
  const n = qe(t.credential_id, 1, 1023), r = qe(t.nonce, 12);
  qe(t.wrapped, 48);
  const i = qe(t.prf_salt, 32);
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
function mh(e) {
  try {
    return gh(e).copy;
  } catch {
    return null;
  }
}
function hx(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const t = e.credential_id;
  if (!(typeof t != "string" || !t.length))
    try {
      return qe(t, 1, 1023), t;
    } catch {
      return;
    }
}
function bh(e, t, n) {
  if (at(e, ["v", "copies"], ["rp_id", "vault_user_handle", "root_meta", ...t ? [] : ["scheme"]]), e.scheme !== void 0 && e.scheme !== ls && F("unexpected wrap scheme"), (e.copies.length < n.minCopies || e.copies.length > n.maxCopies) && F(
    `rotation requires ${n.minCopies === n.maxCopies ? n.minCopies : `${n.minCopies}-${n.maxCopies}`} VMK copies`
  ), e.rp_id !== void 0 && de(e.rp_id, 253), e.vault_user_handle !== void 0 && (n.requireEncodedHandle ?? t ? yh(e.vault_user_handle) : de(e.vault_user_handle, 256)), e.root_meta !== void 0) {
    const r = at(e.root_meta, ["v", "nonce", "ciphertext"]);
    r.v !== 1 && F("invalid root metadata box"), qe(r.nonce, 12), qe(r.ciphertext, 16, Dt);
  }
}
function ns(e, t, n = {}) {
  const r = Me(Qn(e)), i = n.minCopies ?? 1, o = n.maxCopies ?? 1;
  bh(r, t, {
    minCopies: i,
    maxCopies: o,
    ...n.requireEncodedHandle !== void 0 ? { requireEncodedHandle: n.requireEncodedHandle } : {}
  });
  let a;
  const s = [], c = [];
  for (const d of r.copies) {
    const { credBytes: l, nonceBytes: u, saltBytes: f } = gh(d);
    a ? oe(f, a) || F("mismatched passkey PRF salt across copies") : a = f, s.some((p) => oe(p, l)) && F("duplicate credential_id in rotation root"), c.some((p) => oe(p, u)) && F("duplicate nonce in rotation root"), s.push(l), c.push(u);
  }
  return r;
}
function yx(e, t) {
  const n = Me(Qn(e));
  bh(n, !1, { minCopies: 2, maxCopies: 2 });
  let r = -1, i = null;
  for (let c = 0; c < n.copies.length; c++) {
    const d = mh(n.copies[c]);
    if (d && d.credential_id === t) {
      r = c, i = d;
      break;
    }
  }
  (r < 0 || !i) && F("authorizing factor does not match a valid copy in 2-key root");
  const o = n.copies[1 - r], a = hx(o), s = a && !ao(a, t) ? a : void 0;
  return {
    meta: n,
    authorizingCopyIndex: r,
    authorizingCopy: i,
    ...s ? { discardedTargetCredentialId: s } : {}
  };
}
function qd(e, t) {
  if (t === null)
    return de(e, 321, Os);
  if (de(t, 64, px), e.includes(".")) {
    const r = de(e, 321, Os);
    return r.endsWith(`.${t}`) || F("record field does not match dotted record name"), r;
  }
  return `${de(e, 256, QO)}.${t}`;
}
function Il(e) {
  (!Array.isArray(e) || e.length > JO) && F("rotation records must be a bounded array");
  const t = /* @__PURE__ */ new Set(), n = [];
  for (const r of e) {
    const i = at(r, ["record_key", "name", "field", "dek_nonce", "wrapped_dek"], ["record_meta"]), o = de(i.record_key, 256);
    t.has(o) && F("duplicate record_key in rotation records"), t.add(o);
    const a = i.field === null ? null : de(i.field, 64, px), s = de(i.name, 321, Os), c = qd(s, a);
    qe(i.dek_nonce, 12), qe(i.wrapped_dek, 48);
    let d;
    if (i.record_meta === void 0 || i.record_meta === null)
      d = i.record_meta;
    else {
      const l = Ai(i.record_meta, Dt);
      Bn(c, l), d = l;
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
function wx(e) {
  return [...e].map((t) => ({
    record_key: t.record_key,
    name: t.name,
    field: t.field,
    dek_nonce: t.dek_nonce,
    wrapped_dek: t.wrapped_dek
  })).sort((t, n) => t.record_key < n.record_key ? -1 : t.record_key > n.record_key ? 1 : 0);
}
function nR(e) {
  const t = wx(e);
  return J(le(or.encode(se(t))));
}
function An(e) {
  return Br(() => {
    const t = Me(Qn(e));
    for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
    return J(le(or.encode(se(t))));
  });
}
function vh(e) {
  const { daemonSignature: t, ...n } = e;
  return se(n);
}
function gx(e) {
  return le(or.encode(VO + vh(e)));
}
function Ef(e) {
  return le(or.encode(WO + vh(e)));
}
async function Gd(e, {
  rotationId: t,
  serverNonce: n,
  newWrapMeta: r,
  mode: i,
  rewrappedDigest: o
}) {
  e.length !== 32 && F("invalid VMK length");
  const a = Br(() => {
    Qn(r);
    const l = wp(r), u = Me(l), f = i === void 0 ? 1 : 2, p = i === "add" ? 2 : 1, y = i === void 0 || i === "replace" && u.copies.length === 1;
    return ns(l, !0, { minCopies: p, maxCopies: f, requireEncodedHandle: y });
  });
  let s;
  i === "replace" ? (de(o, 64, Jc), s = se({
    domain: ZO,
    mode: i,
    rotationId: t,
    serverNonce: n,
    newWrapMeta: a,
    rewrappedDigest: o
  })) : (o !== void 0 && F("rewrappedDigest is only valid for replace mode"), s = se({
    domain: GO,
    rotationId: t,
    serverNonce: n,
    newWrapMeta: a
  }));
  const c = await crypto.subtle.importKey("raw", e, "HKDF", !1, ["deriveKey"]), d = await crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(0), info: or.encode(YO) },
    c,
    { name: "HMAC", hash: "SHA-256", length: 256 },
    !1,
    ["sign"]
  );
  return J(new Uint8Array(await crypto.subtle.sign("HMAC", d, or.encode(s))));
}
function kh(e, t = Date.now()) {
  if (!Number.isFinite(t) || !Number.isFinite(e) || e <= t)
    throw new h("context_expired", "passkey rotation expired", !0);
}
function Gt(e, t = Date.now(), n = dx) {
  const r = Date.parse(e);
  return kh(r, t), Math.min(n, r - t);
}
function mx(e, t, n, r) {
  const i = at(Ai(e), [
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
    ...n === Wd ? ["factors"] : ["serverNonce", "newRootSha256", "factor"]
  ], [
    "daemonSignature",
    "mode",
    ...n === cx ? ["rewrappedDigest"] : []
  ]), o = eR(i.mode);
  (i.v !== 1 || i.purpose !== n || de(i.rpId, 253) !== t.hostname || de(i.origin, 512) !== t.origin) && F("rotation purpose, version, origin or RP mismatch"), de(i.vaultHost, 256), de(i.rotationId, 128, Xi), de(i.challengeId, 128, mg), Xi.test(de(i.nonce, 128)) || qe(i.nonce, 32);
  const a = Date.parse(de(i.expiresAt, 32));
  (!Number.isFinite(a) || new Date(a).toISOString() !== i.expiresAt) && F("invalid rotation expiry"), kh(a, r);
  const s = o === void 0 ? 1 : 0;
  if ((typeof i.protectedCount != "number" || !Number.isSafeInteger(i.protectedCount) || i.protectedCount < s) && F("invalid rotation protectedCount"), de(i.oldRootSha256, 64, Jc), i.daemonSignature !== void 0) {
    const d = at(i.daemonSignature, ["alg", "keyId", "value"]);
    d.alg !== "ed25519" && F("invalid daemon signature algorithm"), de(d.keyId, 256), de(d.value, 130);
  }
  function c(d) {
    const l = at(d, ["factorId", "credentialId"]);
    return de(l.factorId, 128, mg), qe(l.credentialId, 1, 1023), l.credentialId;
  }
  return n === Wd ? ((!Array.isArray(i.factors) || !i.factors.length || i.factors.length > 32) && F("invalid factor set"), (new Set(i.factors.map(c)).size !== i.factors.length || new Set(i.factors.map((d) => d.factorId)).size !== i.factors.length) && F("duplicate rotation factor")) : (c(i.factor), de(i.serverNonce, 128, Xi), de(i.newRootSha256, 64, Jc) === i.oldRootSha256 && F("rotation requires a different root"), o === "replace" ? (de(i.rewrappedDigest, 64, Jc), i.protectedCount === 0 && i.rewrappedDigest !== lx && F("empty replace rotation must carry empty rewrappedDigest")) : i.rewrappedDigest !== void 0 && F("rewrappedDigest is only valid in replace mode")), i;
}
function rR(e) {
  const t = at(e, ["name", "ciphertext", "nonce", "wrap_meta"]), n = {
    name: de(t.name, 321, Os),
    ciphertext: de(t.ciphertext, 15e5),
    nonce: de(t.nonce, 16),
    wrap_meta: de(t.wrap_meta, Dt)
  };
  return qe(n.nonce, 12), qe(n.ciphertext, 16, 1024 * 1024 + 16), n;
}
function iR(e) {
  const t = at(e, ["name", "ciphertext", "nonce", "wrap_meta"], ["record_key"]), n = {
    name: de(t.name, 321, Os),
    ciphertext: de(t.ciphertext, 15e5),
    nonce: de(t.nonce, 16),
    wrap_meta: de(t.wrap_meta, Dt),
    ...t.record_key !== void 0 ? { record_key: de(t.record_key, 256) } : {}
  };
  return qe(n.nonce, 12), qe(n.ciphertext, 16, 1024 * 1024 + 16), n;
}
function xh(e, t, n = Date.now()) {
  return Br(() => {
    const r = at(e, ["context", "wrapMeta"], ["existingProviderId", "uiContext"]), i = mx(r.context, t, Wd, n);
    i.mode === void 0 && (Object.hasOwn(r, "existingProviderId") || Object.hasOwn(r, "uiContext")) && F("existingProviderId and uiContext are not valid on legacy rotation");
    const o = El(r.existingProviderId), a = wh(r.uiContext), s = de(r.wrapMeta, Dt), c = Me(Qn(s));
    let d;
    if (i.mode === "replace" && c.copies.length === 2) {
      i.factors.length !== 1 && F("2-key replace requires exactly one authorizing surviving factor");
      const l = i.factors[0].credentialId;
      d = yx(s, l).meta;
    } else {
      const l = i.mode === "replace" ? 2 : 1;
      d = ns(s, !1, { minCopies: 1, maxCopies: l }), i.factors.some((u) => u.credentialId === d.copies[0].credential_id) || F("old rotation root mismatch");
    }
    return (d.rp_id !== void 0 && d.rp_id !== t.hostname || An(s) !== i.oldRootSha256) && F("old rotation root mismatch"), {
      context: i,
      wrapMeta: s,
      ...o !== void 0 ? { existingProviderId: o } : {},
      ...a !== void 0 ? { uiContext: a } : {}
    };
  });
}
function bx(e) {
  return Br(() => {
    const t = at(
      e,
      ["rotationId", "serverNonce", "vaultUserHandle", "authzRegistrationOptions"],
      ["records", "existingProviderId", "uiContext"]
    ), n = de(t.rotationId, 128, Xi), r = de(t.serverNonce, 128, Xi), i = de(t.vaultUserHandle, 88);
    yh(i);
    const o = Ji(Ai(t.authzRegistrationOptions, Dt)), a = El(t.existingProviderId), s = wh(t.uiContext), c = t.records !== void 0 ? Il(Ai(t.records, fx)) : void 0;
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
function _h(e, t, n = Date.now()) {
  return Br(() => {
    const r = at(e, ["context", "stagedNewWrapMeta", "sampleRecord"], ["uiContext"]), i = mx(r.context, t, cx, n);
    i.mode === void 0 && Object.hasOwn(r, "uiContext") && F("uiContext is not valid on legacy rotation");
    const o = wh(r.uiContext), a = i.mode, s = de(r.stagedNewWrapMeta, Dt), c = a === "add" ? 2 : 1, d = a === void 0 ? 1 : 2, l = Me(Qn(s)), u = a === void 0 || a === "replace" && l.copies.length === 1, f = ns(s, !0, { minCopies: c, maxCopies: d, requireEncodedHandle: u });
    if ((f.rp_id !== t.hostname || An(s) !== i.newRootSha256) && F("staged rotation root mismatch"), a === "add" ? f.copies[1].credential_id !== i.factor.credentialId && F("staged add root second copy does not match verification factor") : a === "replace" ? f.copies.some((m) => m.credential_id === i.factor.credentialId) || F("staged replace root does not contain verification factor") : f.copies[0].credential_id !== i.factor.credentialId && F("staged rotation root mismatch"), i.protectedCount === 0)
      return r.sampleRecord !== null && F("sampleRecord must be null when protectedCount is 0"), { context: i, stagedNewWrapMeta: s, sampleRecord: null, ...o !== void 0 ? { uiContext: o } : {} };
    r.sampleRecord === null && F("sampleRecord is required when protectedCount > 0");
    const p = rR(r.sampleRecord), y = Qn(p.wrap_meta), g = Ut(p);
    qe(g.sealed.dek_nonce, 12), qe(g.sealed.wrapped_dek, 48);
    const w = An(g.vmkWrapMeta);
    if (a === "replace") {
      let m;
      w === i.newRootSha256 ? m = ns(g.vmkWrapMeta, !1, {
        minCopies: 1,
        maxCopies: 2,
        requireEncodedHandle: f.copies.length === 1
      }) : w === i.oldRootSha256 ? (m = Me(Qn(g.vmkWrapMeta)), bh(m, !1, { minCopies: 1, maxCopies: 2 }), m.copies.some((v) => {
        const x = mh(v);
        return x !== null && x.credential_id === i.factor.credentialId;
      }) && F("invalid replace rotation sample or root transition")) : F("invalid replace rotation sample or root transition"), (m.rp_id && m.rp_id !== t.hostname || m.root_meta && !f.root_meta || se(y.record_meta) !== se(g.recordMetadata)) && F("invalid replace rotation sample or root transition");
    } else {
      const m = ns(g.vmkWrapMeta, !1, { minCopies: 1, maxCopies: a === void 0 ? 1 : 2 });
      a === "add" ? (w !== i.oldRootSha256 || m.copies.length !== 1 || m.rp_id && m.rp_id !== t.hostname || m.root_meta && !f.root_meta || m.copies[0].credential_id !== f.copies[0].credential_id || m.copies[0].credential_id === i.factor.credentialId || se(y.record_meta) !== se(g.recordMetadata)) && F("invalid add rotation sample or root transition") : (w !== i.oldRootSha256 || m.rp_id && m.rp_id !== t.hostname || m.root_meta && !f.root_meta || m.copies[0].credential_id === i.factor.credentialId || se(y.record_meta) !== se(g.recordMetadata)) && F("invalid rotation sample or root transition");
    }
    return { context: i, stagedNewWrapMeta: s, sampleRecord: p, ...o !== void 0 ? { uiContext: o } : {} };
  });
}
function vx(e) {
  return Br(() => {
    const t = at(e, ["rotationId", "records"], ["sampleRecord", "vaultUserHandle"]), n = de(t.rotationId, 128, Xi), r = Il(Ai(t.records, fx)), i = t.sampleRecord === void 0 || t.sampleRecord === null ? t.sampleRecord : iR(t.sampleRecord), o = t.vaultUserHandle !== void 0 ? de(t.vaultUserHandle, 256) : void 0;
    return {
      rotationId: n,
      records: r,
      ...i !== void 0 ? { sampleRecord: i } : {},
      ...o !== void 0 ? { vaultUserHandle: o } : {}
    };
  });
}
function kx(e) {
  return globalThis.location ?? { hostname: e.rpId, origin: e.origin };
}
function xx(e, t, n) {
  try {
    const r = Ai(e, Dt * 4);
    at(r, ["type", "id", "rawId", "response"]);
    const i = at(r.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"]), o = Qn(new TextDecoder("utf-8", { fatal: !0 }).decode(qe(i.clientDataJSON, 1, Dt))), a = t.purpose === Wd ? gx(t) : Ef(t), s = qe(i.authenticatorData, 37, Dt);
    return (r.type !== "public-key" || r.rawId !== n || r.id !== bg(qe(n, 1, 1023)) || o.type !== "webauthn.get" || o.origin !== t.origin || o.challenge !== bg(a) || (s[32] & 5) !== 5 || !oe(s.subarray(0, 32), le(or.encode(t.rpId)))) && F("rotation assertion binding mismatch"), qe(i.signature, 1, Dt), i.userHandle !== null && qe(i.userHandle, 1, 64), r;
  } catch {
    throw new h("authorization_result_invalid", "invalid passkey rotation assertion");
  }
}
async function _x(e, t, n) {
  const r = e.daemonSignature;
  try {
    const i = await ir(t, n);
    if (!i && !r) return null;
    if (i && r && fv({
      rootMetadata: tR(i),
      keyId: r.keyId,
      signature: r.value,
      message: qO + vh(e)
    })) return i;
  } catch {
  }
  throw new h("context_signature_invalid", "rotation daemon signature is invalid");
}
let me = null, pa = 0;
function oR() {
  return pa;
}
function qs(e) {
  const t = e.pendingCandidate;
  t && (e.pendingCandidate = null, t.prfOutput.fill(0), t.prfSalt.fill(0));
}
function rs(e, t) {
  e.madePasskey = !0;
  try {
    const n = q(t);
    if (n.length === 0 || e.rejectedCredentialIds.some((r) => oe(r, n))) return;
    e.rejectedCredentialIds.push(n);
  } catch {
  }
}
function dn(e, t, n = "authorization_cancelled") {
  const r = e.madePasskey || e.rejectedCredentialIds.length > 0 || e.pendingCandidate !== null;
  me === e && (me = null), clearTimeout(e.timer), e.activeCreateAttemptId = null, qs(e), e.oldVmk?.fill(0), e.oldVmk = null, e.authorizingPrfOutput?.fill(0), e.authorizingPrfOutput = null, e.oldPrfSalt?.fill(0), e.oldPrfSalt = null;
  for (const i of e.rejectedCredentialIds) i.fill(0);
  e.rejectedCredentialIds = [], e.controller.abort(
    n === "passkey_rotate_expired" ? new h("passkey_rotate_expired", t, !0, void 0, { madePasskey: r }) : new h(n, t, !0)
  );
}
function Sh(e = "passkey rotation cancelled") {
  ++pa, me && dn(me, e);
}
yl(() => Sh("vault lifecycle reset"));
function Vo() {
  return me !== null;
}
function yt(e, t = Date.now()) {
  if (me !== e || e.controller.signal.aborted)
    throw new h("authorization_cancelled", "passkey rotation cancelled", !0);
  if (!Number.isFinite(t) || t >= e.expiresAtMs)
    throw dn(e, "passkey rotation expired", "passkey_rotate_expired"), new h("context_expired", "passkey rotation expired", !0);
}
function Ah(e, t, n = Date.now()) {
  if (yt(e, n), e.phase !== "creating" || e.activeCreateAttemptId !== t)
    throw new h("authorization_cancelled", "passkey creation attempt was superseded", !0);
}
function ho(e, t) {
  const n = me;
  if (!n || n.rotationId !== e || n.phase !== "authorized")
    throw new h("rotation_session_invalid", "no matching authorized rotation", !0);
  return yt(n, t), n;
}
function Eh(e) {
  return ho(e).controller.signal;
}
function ku(e, t = Date.now()) {
  if (me && me.rotationId === e && me.phase === "creating")
    throw new yi();
  const n = ho(e, t), r = (n.mode === "add" || n.mode === "replace" && n.oldCopyCount === 2) && n.oldPrfSalt ? Q(n.oldPrfSalt) : void 0;
  return {
    ...n.mode !== void 0 ? { mode: n.mode } : {},
    oldCopyCount: n.oldCopyCount,
    existingProviderId: n.existingProviderId,
    vaultHost: n.vaultHost,
    expiresAtMs: n.expiresAtMs,
    ...r !== void 0 ? { prfSalt: r } : {},
    retriesRemaining: Math.max(0, Jn - n.createAttemptCount),
    rejectedCredentialIds: n.rejectedCredentialIds.map((i) => new Uint8Array(i))
  };
}
function Kc(e) {
  return !me || me.rotationId !== e ? !1 : me.madePasskey || me.rejectedCredentialIds.length > 0 || me.pendingCandidate !== null;
}
function aR(e) {
  !me || me.rotationId !== e || (me.madePasskey = !0);
}
function Qi(e, t) {
  const n = Br(() => yh(t)), r = e.oldVaultUserHandle;
  let i;
  if (r)
    try {
      i = q(r);
    } catch {
    }
  if (r && (r === t || oe(or.encode(r), n)) || i && oe(i, n) || e.oldUserId && oe(q(e.oldUserId), n))
    throw new h("rotation_user_handle_reused", "replacement requires a distinct user handle");
}
function sR(e) {
  const t = de(e, 1368, /^[A-Za-z0-9+/_-]+={0,2}$/);
  /[+/]/.test(t) && /[-_]/.test(t) && F("mixed excludeCredentials id alphabets");
  const n = q(t), r = t.replace(/-/g, "+").replace(/_/g, "/"), i = Q(n);
  return (!n.length || n.length > 1023 || r !== i && r !== i.replace(/=+$/, "")) && F("invalid excludeCredentials id encoding"), n;
}
function Qc(e, t) {
  if (me && me.rotationId === e.rotationId && me.phase === "creating")
    throw new yi();
  const n = ho(e.rotationId, t);
  n.mode === void 0 && (e.records !== void 0 || e.existingProviderId !== void 0) && F("legacy rotation does not accept records or existingProviderId"), n.mode !== "replace" && e.records !== void 0 && F("records are only accepted in replace mode"), n.existingProviderId !== null && e.existingProviderId !== void 0 && e.existingProviderId !== n.existingProviderId && F("existingProviderId mismatch between authorize and create"), (n.mode === "add" || n.mode === "replace" && n.oldCopyCount === 2) && n.oldVaultUserHandle || Qi(n, e.vaultUserHandle);
  const i = e.authzRegistrationOptions, o = Object.hasOwn(i, "webauthn") ? Ji(i.webauthn) : i;
  if (Qi(n, de(Ji(o.user).id, 88)), n.mode === "add" || n.mode === "replace" && n.oldCopyCount === 2) {
    const a = o.excludeCredentials;
    (!Array.isArray(a) || a.length !== 1) && F("excludeCredentials must contain strictly the single surviving/existing credential");
    const s = Ji(a[0]);
    s.type !== "public-key" && F("excludeCredentials entry must have type public-key");
    const c = Br(() => sR(s.id)), d = q(n.oldCredentialId);
    oe(c, d) || F("excludeCredentials id must match the surviving/existing credential");
  } else if (n.mode === "replace" && n.oldCopyCount === 1) {
    const a = o.excludeCredentials;
    a !== void 0 && (!Array.isArray(a) || a.length !== 0) && F("1-key replace must not exclude existing credentials");
  }
}
function vg(e, t = Date.now()) {
  if (me && me.rotationId === e.rotationId && me.phase === "creating")
    throw new yi();
  const n = ho(e.rotationId, t);
  if (n.pendingCandidate && (rs(n, n.pendingCandidate.credentialId), qs(n)), Qc(e, t), n.createAttemptCount >= Jn)
    throw dn(n, "passkey rotation max retries reached", "passkey_rotate_expired"), new h("passkey_rotate_retries_exhausted", "maximum passkey creation attempts reached");
  return n.phase = "creating", n.createAttemptCount += 1, n.lastAttemptId += 1, n.activeCreateAttemptId = n.lastAttemptId, {
    attemptId: n.lastAttemptId,
    retriesRemaining: Jn - n.createAttemptCount,
    rejectedCredentialIds: n.rejectedCredentialIds.map((r) => new Uint8Array(r))
  };
}
function cR(e) {
  const t = e.now ?? Date.now(), n = me;
  if (!n || n.rotationId !== e.rotationId || n.phase !== "creating" || n.activeCreateAttemptId !== e.attemptId)
    throw new h("rotation_session_invalid", "no matching in-progress rotation create attempt", !0);
  yt(n, t), e.code !== "passkey_same_store_blocked" && e.rejectedCredentialId && rs(n, e.rejectedCredentialId);
  const r = n.madePasskey || n.rejectedCredentialIds.length > 0 || n.pendingCandidate !== null, i = Math.max(0, Jn - n.createAttemptCount);
  return jo(e.code) && i > 0 ? (n.phase = "authorized", n.activeCreateAttemptId = null, {
    keptAlive: !0,
    attemptId: e.attemptId,
    retriesRemaining: i,
    rejectedCredentialIds: n.rejectedCredentialIds.map((o) => new Uint8Array(o)),
    restartRequired: !1,
    madePasskey: r
  }) : (dn(
    n,
    jo(e.code) ? "passkey creation retry limit reached" : "passkey rotation create failed",
    jo(e.code) ? "passkey_rotate_expired" : "authorization_cancelled"
  ), {
    keptAlive: !1,
    attemptId: e.attemptId,
    retriesRemaining: 0,
    rejectedCredentialIds: [],
    restartRequired: !1,
    madePasskey: r
  });
}
function Sx(e, t = Date.now()) {
  const n = me;
  !n || n.rotationId !== e || (qs(n), n.lastAttemptId += 1, n.activeCreateAttemptId = null, n.phase === "creating" && (yt(n, t), n.phase = "authorized"));
}
async function dR(e) {
  if (e.expectedGeneration !== void 0 && e.expectedGeneration !== pa)
    throw new h("authorization_cancelled", "passkey rotation cancelled", !0);
  const t = e.now ?? Date.now(), { context: n, wrapMeta: r, existingProviderId: i } = xh(
    {
      context: e.context,
      wrapMeta: e.wrapMeta,
      ...e.existingProviderId !== void 0 ? { existingProviderId: e.existingProviderId } : {}
    },
    kx(e.context),
    t
  ), o = Me(Qn(r)), a = o.copies.length;
  let s, c = 0, d, l;
  if (n.mode === "replace" && a === 2) {
    const m = n.factors[0].credentialId, v = yx(r, m);
    s = v.meta, c = v.authorizingCopyIndex, d = v.authorizingCopy, l = v.discardedTargetCredentialId;
  } else
    s = o, d = gh(s.copies[0]).copy;
  const u = d.credential_id, f = xx(e.assertion, n, u), p = n.mode === "add" || n.mode === "replace" && a === 2, y = {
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
    oldPrfSalt: p ? q(d.prf_salt) : null,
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
    expiresAtMs: Math.min(t + dx, Date.parse(n.expiresAt))
  }, g = new Uint8Array(e.prfOutput), w = me;
  ++pa, me = y, w && dn(w, "rotation superseded");
  try {
    yt(y, e.now), y.timer = setTimeout(
      () => dn(y, "passkey rotation expired", "passkey_rotate_expired"),
      y.expiresAtMs - (e.now ?? Date.now())
    );
    let m;
    if (a === 2) {
      const v = await ws(r, {
        kind: "passkey",
        prfOutput: g,
        prfSalt: e.prfSalt,
        ...bi(f)
      }), x = mh(o.copies[v.copyIndex]);
      if ((!x || x.credential_id !== u) && (v.vmk.fill(0), F("authenticated passkey copy does not match authorizing factor")), y.authorizingCopyIndex = v.copyIndex, y.authorizingCopy = { ...x }, y.authorizingCopyNonce = x.nonce, p && (y.oldPrfSalt?.fill(0), y.oldPrfSalt = q(x.prf_salt)), n.mode === "replace") {
        const b = hx(o.copies[1 - v.copyIndex]);
        y.discardedTargetCredentialId = b && !ao(b, u) ? b : void 0;
      }
      m = v.vmk;
    } else
      m = await Vn(r, {
        kind: "passkey",
        prfOutput: g,
        prfSalt: e.prfSalt,
        ...bi(f)
      });
    return y.oldVmk = m, yt(y, e.now), y.existingRootMeta = await _x(n, r, m), yt(y, e.now), y.phase = "authorized", { rotationId: n.rotationId, challengeId: n.challengeId, assertion: f };
  } catch (m) {
    throw dn(y, "rotation authorization failed"), m;
  } finally {
    g.fill(0);
  }
}
async function Ax(e, t, n, r, i, o) {
  if (r.protectedCount === 0)
    return e.length !== 0 && F("records must be empty when protectedCount is 0"), { rewrappedRecords: [], rewrappedDigest: lx };
  e.length < r.protectedCount && F("rotation records count is smaller than protectedCount");
  const a = [];
  for (const d of e) {
    const l = qd(d.name, d.field), u = Bn(l, d.record_meta ?? void 0), f = await EE(
      { dek_nonce: d.dek_nonce, wrapped_dek: d.wrapped_dek },
      t,
      n,
      u
    );
    o ? o() : yt(r, i), a.push({
      record_key: d.record_key,
      name: d.name,
      field: d.field,
      dek_nonce: f.dek_nonce,
      wrapped_dek: f.wrapped_dek
    });
  }
  const s = wx(a), c = nR(s);
  return { rewrappedRecords: s, rewrappedDigest: c };
}
function lR(e, t) {
  const n = "credential" in e && e.credential ? e.credential : e;
  if (typeof n.rawId != "string" || !ao(n.rawId, t))
    throw new h("authorization_result_invalid", "registration rawId does not match created credentialId");
  return FO(e);
}
async function Ex(e) {
  const { session: t, attemptId: n, rotationId: r, serverNonce: i, vaultUserHandle: o, rpId: a, credentialId: s, prfOutput: c, prfSalt: d, provider: l, now: u } = e, f = () => Ah(t, n, u), p = t.oldVmk;
  let y, g, w;
  try {
    if (t.mode === "add") {
      if (e.records !== void 0 && F("add mode does not accept records"), (!t.oldPrfSalt || !t.authorizingPrfOutput || t.oldCopyCount !== 1) && F("add session state is incomplete"), (d.length !== 32 || !oe(d, t.oldPrfSalt)) && F("add passkey must use the existing shared prf_salt"), oe(c, t.authorizingPrfOutput))
        throw new h("passkey_same_store", "second passkey returned identical PRF output");
      const C = { ...t.authorizingCopy }, N = q(C.nonce), W = await Wa(
        p,
        { kind: "passkey", prfOutput: c, prfSalt: t.oldPrfSalt, credentialId: s },
        { forbiddenNonces: [N] }
      );
      f();
      const I = JSON.stringify({ v: 1, copies: [C, W] }), A = t.oldVaultUserHandle ?? o;
      t.oldVaultUserHandle || Qi(t, A);
      let _ = gs(I, { rpId: a, vaultUserHandle: A });
      if (t.existingRootMeta) {
        const O = await ea(p, t.existingRootMeta, _, {
          forbiddenNonces: t.oldRootMetaNonce ? [q(t.oldRootMetaNonce)] : void 0
        });
        f(), _ = ta(_, O);
        const z = await ir(_, p);
        f(), se(z) !== se(t.existingRootMeta) && F("add metadata did not authenticate");
      }
      y = await Vn(_, {
        kind: "passkey",
        prfOutput: t.authorizingPrfOutput,
        prfSalt: t.oldPrfSalt,
        credentialId: C.credential_id
      }), f(), oe(y, p) || F("existing copy VMK self-test failed"), y.fill(0), y = void 0, g = await Vn(_, {
        kind: "passkey",
        prfOutput: c,
        prfSalt: t.oldPrfSalt,
        credentialId: s
      }), f(), oe(g, p) || F("new copy VMK self-test failed"), g.fill(0), g = void 0, An(_) === An(t.oldWrapMeta) && F("add rotation did not produce a new root");
      const S = await Gd(p, { rotationId: r, serverNonce: i, newWrapMeta: _, mode: "add" });
      return f(), {
        rotationId: r,
        newWrapMeta: _,
        tag1: S,
        provider: l
      };
    }
    const m = e.records !== void 0 ? Il(e.records) : [];
    w = ys(), oe(w, p) && (w.fill(0), w = ys()), oe(w, p) && F("fresh VMK collided with old VMK");
    const v = t.oldCopyCount === 2;
    let x, b;
    if (v) {
      if ((!t.oldPrfSalt || !t.authorizingPrfOutput) && F("2-key replace session state is incomplete"), (d.length !== 32 || !oe(d, t.oldPrfSalt)) && F("2-key replace must keep the existing shared prf_salt"), oe(c, t.authorizingPrfOutput))
        throw new h("passkey_same_store", "replacement passkey returned identical PRF output to surviving passkey");
      const C = q(t.authorizingCopyNonce), N = await Wa(
        w,
        {
          kind: "passkey",
          prfOutput: t.authorizingPrfOutput,
          prfSalt: t.oldPrfSalt,
          credentialId: t.oldCredentialId
        },
        { forbiddenNonces: [C] }
      );
      f();
      const W = q(N.nonce);
      oe(W, C) && F("surviving copy nonce did not change during VMK renewal");
      const I = await Wa(
        w,
        { kind: "passkey", prfOutput: c, prfSalt: t.oldPrfSalt, credentialId: s },
        { forbiddenNonces: [C, W] }
      );
      f(), x = JSON.stringify({ v: 1, copies: [N, I] }), b = t.oldVaultUserHandle ?? o, t.oldVaultUserHandle || Qi(t, b);
    } else {
      Qi(t, o);
      const C = q(t.authorizingCopy.prf_salt);
      (d.length !== 32 || oe(d, C)) && F("1-key replace requires a fresh 32-byte prf_salt"), x = await hp(w, [{ kind: "passkey", prfOutput: c, prfSalt: d, credentialId: s }]), f(), b = o;
    }
    let k = gs(x, { rpId: a, vaultUserHandle: b });
    if (t.existingRootMeta) {
      const C = await ea(w, t.existingRootMeta, k, {
        forbiddenNonces: t.oldRootMetaNonce ? [q(t.oldRootMetaNonce)] : void 0
      });
      f(), k = ta(k, C);
      const N = await ir(k, w);
      f(), se(N) !== se(t.existingRootMeta) && F("replacement metadata did not authenticate");
    }
    v && (y = await Vn(k, {
      kind: "passkey",
      prfOutput: t.authorizingPrfOutput,
      prfSalt: t.oldPrfSalt,
      credentialId: t.oldCredentialId
    }), f(), oe(y, w) || F("surviving copy VMK_new self-test failed"), y.fill(0), y = void 0), g = await Vn(k, {
      kind: "passkey",
      prfOutput: c,
      prfSalt: v ? t.oldPrfSalt : d,
      credentialId: s
    }), f(), oe(g, w) || F("new copy VMK_new self-test failed"), g.fill(0), g = void 0, An(k) === An(t.oldWrapMeta) && F("replace rotation did not produce a new root");
    const { rewrappedRecords: R, rewrappedDigest: K } = await Ax(
      m,
      p,
      w,
      t,
      u,
      f
    ), H = await Gd(w, {
      rotationId: r,
      serverNonce: i,
      newWrapMeta: k,
      mode: "replace",
      rewrappedDigest: K
    });
    return f(), {
      rotationId: r,
      newWrapMeta: k,
      rewrappedRecords: R,
      rewrappedDigest: K,
      tag1: H,
      provider: l
    };
  } finally {
    w?.fill(0), y?.fill(0), g?.fill(0);
  }
}
async function kg(e) {
  const { rotationId: t, serverNonce: n, vaultUserHandle: r, rpId: i, prfOutput: o, prfSalt: a, now: s } = e, c = e.claimedAttemptId === void 0 && me?.phase === "authorized" ? me : null;
  let d = null, l = 0, u = !1, f = !1, p;
  try {
    if (e.claimedAttemptId !== void 0) {
      const k = me;
      if (!k || k.rotationId !== t || k.phase !== "creating" || k.activeCreateAttemptId !== e.claimedAttemptId)
        throw new h("rotation_session_invalid", "no matching in-progress rotation create attempt", !0);
      yt(k, s), d = k, l = e.claimedAttemptId;
    } else {
      if (me && me.rotationId === t && me.phase === "creating")
        throw new yi();
      const k = ho(t, s);
      if (k.pendingCandidate && (rs(k, k.pendingCandidate.credentialId), qs(k)), k.createAttemptCount >= Jn)
        throw dn(k, "passkey rotation max retries reached", "passkey_rotate_expired"), new h("passkey_rotate_retries_exhausted", "maximum passkey creation attempts reached");
      k.phase = "creating", k.createAttemptCount += 1, k.lastAttemptId += 1, k.activeCreateAttemptId = k.lastAttemptId, d = k, l = k.lastAttemptId;
    }
    const y = () => Ah(d, l, s), g = d.oldVmk;
    de(n, 128, Xi);
    const w = e.createdCredential.credentialId;
    Br(() => qe(w, 1, 1023)), i !== d.rpId && F("replacement RP mismatch"), (ao(d.oldCredentialId, w) || d.discardedTargetCredentialId !== void 0 && ao(d.discardedTargetCredentialId, w)) && F("replacement credential matches an existing credential"), d.existingProviderId !== null && e.existingProviderId !== void 0 && e.existingProviderId !== d.existingProviderId && F("existingProviderId mismatch between authorize and create");
    const m = e.existingProviderId ?? d.existingProviderId;
    if (d.mode === void 0) {
      (e.records !== void 0 || e.existingProviderId !== void 0) && F("legacy rotation does not accept records or existingProviderId"), Qi(d, r);
      const k = d.existingRootMeta, R = { kind: "passkey", prfOutput: o, prfSalt: a, credentialId: w }, K = await hp(g, [R]);
      y();
      let H = gs(K, { rpId: i, vaultUserHandle: r });
      if (k) {
        const N = await ea(g, k, H, {
          forbiddenNonces: d.oldRootMetaNonce ? [q(d.oldRootMetaNonce)] : void 0
        });
        y(), H = ta(H, N);
        const W = await ir(H, g);
        y(), se(W) !== se(k) && F("replacement metadata did not authenticate");
      }
      p = await Vn(H, R), y(), oe(p, g) || F("replacement VMK did not authenticate"), p.fill(0), p = void 0;
      const C = await Gd(g, { rotationId: t, serverNonce: n, newWrapMeta: H });
      return y(), { rotationId: t, newWrapMeta: H, tag1: C };
    }
    if (!e.createdRegistration)
      throw new h("authorization_result_invalid", "createdRegistration is required for explicit passkey rotation");
    const v = d.mode === "add" || d.mode === "replace" && d.oldCopyCount === 2;
    d.mode === "add" ? (e.records !== void 0 && F("add mode does not accept records"), (!d.oldPrfSalt || !d.authorizingPrfOutput || d.oldCopyCount !== 1) && F("add session state is incomplete"), (a.length !== 32 || !oe(a, d.oldPrfSalt)) && F("add passkey must use the existing shared prf_salt")) : v && ((!d.oldPrfSalt || !d.authorizingPrfOutput) && F("2-key replace session state is incomplete"), (a.length !== 32 || !oe(a, d.oldPrfSalt)) && F("2-key replace must keep the existing shared prf_salt"));
    const x = lR(e.createdRegistration, w);
    let b = x;
    if (v) {
      if (oe(o, d.authorizingPrfOutput))
        throw rs(d, w), d.createAttemptCount < Jn && (d.phase = "authorized", d.activeCreateAttemptId = null, u = !0), new h("passkey_same_store", "second passkey returned identical PRF output");
      try {
        b = jO(m, x, {
          allowLegacyAppleConfirm: !1
        });
      } catch (k) {
        throw k instanceof h && k.code === "passkey_legacy_apple_unconfirmed" ? (y(), d.madePasskey = !0, d.pendingCandidate = {
          attemptId: l,
          rotationId: t,
          serverNonce: n,
          vaultUserHandle: r,
          rpId: i,
          credentialId: w,
          registration: e.createdRegistration,
          prfOutput: o,
          prfSalt: new Uint8Array(a),
          ...e.records !== void 0 ? { records: Il(e.records) } : {},
          provider: x
        }, d.phase = "authorized", d.activeCreateAttemptId = null, u = !0, f = !0, new ux(l)) : (k instanceof h && (k.code === "passkey_same_store_apple" || k.code === "passkey_same_store") && (rs(d, w), d.createAttemptCount < Jn && (d.phase = "authorized", d.activeCreateAttemptId = null, u = !0)), k);
      }
    }
    return await Ex({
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
    d !== null && d.activeCreateAttemptId === l && !u ? dn(d, "rotation creation finished") : d === null && c && !u && dn(c, "rotation creation finished"), p?.fill(0), f || o.fill(0);
  }
}
async function uR(e) {
  const t = e.now ?? Date.now();
  if (me && me.rotationId === e.rotationId && me.phase === "creating")
    throw new yi();
  const n = ho(e.rotationId, t), r = n.pendingCandidate;
  if (!r || r.attemptId !== e.attemptId)
    return null;
  n.pendingCandidate = null, n.phase = "creating", n.lastAttemptId += 1;
  const i = n.lastAttemptId;
  n.activeCreateAttemptId = i;
  try {
    return Ah(n, i, t), (ao(n.oldCredentialId, r.credentialId) || n.discardedTargetCredentialId !== void 0 && ao(n.discardedTargetCredentialId, r.credentialId)) && F("replacement credential matches an existing credential"), {
      ...await Ex({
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
    r.prfOutput.fill(0), r.prfSalt.fill(0), n.activeCreateAttemptId === i && dn(n, "legacy apple confirmation finished");
  }
}
async function fR(e) {
  const t = me?.phase === "authorized" ? me : null;
  let n, r, i;
  try {
    const o = vx({
      rotationId: e.rotationId,
      records: e.records,
      ...e.sampleRecord !== void 0 ? { sampleRecord: e.sampleRecord } : {},
      ...e.vaultUserHandle !== void 0 ? { vaultUserHandle: e.vaultUserHandle } : {}
    }), a = ho(o.rotationId, e.now);
    if (qs(a), a.mode !== "replace" || a.oldCopyCount !== 2 || !a.authorizingPrfOutput || !a.oldPrfSalt)
      throw new h("rotation_session_invalid", "revoke requires an authorized 2-key replace session");
    a.phase = "revoking";
    const s = a.oldVmk;
    a.protectedCount === 0 ? o.sampleRecord !== void 0 && o.sampleRecord !== null && F("sampleRecord must be null when protectedCount is 0") : o.sampleRecord || F("sampleRecord is required for revoke self-test when protectedCount > 0"), n = ys(), oe(n, s) && (n.fill(0), n = ys()), oe(n, s) && F("fresh VMK collided with old VMK");
    const c = q(a.authorizingCopyNonce), d = await Wa(
      n,
      {
        kind: "passkey",
        prfOutput: a.authorizingPrfOutput,
        prfSalt: a.oldPrfSalt,
        credentialId: a.oldCredentialId
      },
      { forbiddenNonces: [c] }
    );
    yt(a, e.now), oe(q(d.nonce), c) && F("surviving copy nonce did not change during revoke VMK renewal");
    const l = JSON.stringify({ v: 1, copies: [d] }), u = a.oldVaultUserHandle ?? o.vaultUserHandle;
    let f = u ? gs(l, { rpId: a.rpId, vaultUserHandle: u }) : JSON.stringify({ ...Me(l), rp_id: a.rpId });
    const p = a.oldRootMetaNonce ? q(a.oldRootMetaNonce) : void 0;
    let y, g;
    if (a.existingRootMeta) {
      y = await ea(n, a.existingRootMeta, f, {
        forbiddenNonces: p ? [p] : void 0
      }), yt(a, e.now), f = ta(f, y);
      const x = await ir(f, n);
      yt(a, e.now), se(x) !== se(a.existingRootMeta) && F("revoke metadata did not authenticate");
      const b = {
        v: 1,
        copies: [{ ...a.authorizingCopy }],
        ...a.oldRpId !== void 0 ? { rp_id: a.oldRpId } : {},
        ...a.oldVaultUserHandle !== void 0 ? { vault_user_handle: a.oldVaultUserHandle } : {}
      }, k = [
        ...p ? [p] : [],
        q(y.nonce),
        ...o.records.map((H) => q(H.dek_nonce))
      ];
      g = await ea(s, a.existingRootMeta, b, {
        forbiddenNonces: k
      }), yt(a, e.now);
      const R = ta(JSON.stringify(b), g);
      r = await Vn(R, {
        kind: "passkey",
        prfOutput: a.authorizingPrfOutput,
        prfSalt: a.oldPrfSalt,
        credentialId: a.oldCredentialId
      }), yt(a, e.now), oe(r, s) || F("revoke rollback survivor copy did not unwrap old VMK");
      const K = await ir(R, r);
      r.fill(0), r = void 0, yt(a, e.now), se(K) !== se(a.existingRootMeta) && F("revoke rollback metadata did not authenticate");
    }
    r = await Vn(f, {
      kind: "passkey",
      prfOutput: a.authorizingPrfOutput,
      prfSalt: a.oldPrfSalt,
      credentialId: a.oldCredentialId
    }), yt(a, e.now), oe(r, n) || F("surviving copy revoke VMK_new self-test failed"), r.fill(0), r = void 0, An(f) === An(a.oldWrapMeta) && F("revoke did not produce a new root");
    const { rewrappedRecords: w, rewrappedDigest: m } = await Ax(
      o.records,
      s,
      n,
      a,
      e.now
    );
    if (a.protectedCount > 0 && o.sampleRecord) {
      const x = o.sampleRecord, b = Ut(x);
      An(b.vmkWrapMeta) !== An(a.oldWrapMeta) && F("revoke sampleRecord does not match old root");
      let k;
      x.record_key !== void 0 ? k = o.records.find((H) => H.record_key === x.record_key) : k = o.records.find(
        (H) => qd(H.name, H.field) === x.name && H.dek_nonce === b.sealed.dek_nonce && H.wrapped_dek === b.sealed.wrapped_dek
      ), k || F("revoke sampleRecord does not match any rewrapped record"), (k.dek_nonce !== b.sealed.dek_nonce || k.wrapped_dek !== b.sealed.wrapped_dek || qd(k.name, k.field) !== x.name) && F("revoke sampleRecord metadata mismatch");
      const R = w.find((H) => H.record_key === k.record_key);
      R || F("revoke rewrapped record missing for sampleRecord");
      const K = Bn(x.name, b.recordMetadata);
      i = await an(
        {
          ciphertext: x.ciphertext,
          nonce: x.nonce,
          dek_nonce: R.dek_nonce,
          wrapped_dek: R.wrapped_dek
        },
        n,
        K
      ), yt(a, e.now), i.fill(0), i = void 0;
    }
    const { rollbackClearCommitment: v } = await SE(n, f);
    return yt(a, e.now), {
      rotation_id: a.rotationId,
      new_wrap_meta: f,
      rewrapped_records: w,
      rewrapped_digest: m,
      rollback_clear_commitment: v,
      ...g ? { rollback_root_meta: g } : {}
    };
  } finally {
    t && dn(t, "rotation revoke finished"), i?.fill(0), r?.fill(0), n?.fill(0);
  }
}
async function pR(e) {
  if (Vo())
    throw new h("rotation_fresh_sandbox_required", "verify in a fresh sandbox");
  const t = pa, { context: n, stagedNewWrapMeta: r, sampleRecord: i } = _h({
    context: e.context,
    stagedNewWrapMeta: e.stagedNewWrapMeta,
    sampleRecord: e.sampleRecord
  }, kx(e.context), e.now), o = xx(e.assertion, n, n.factor.credentialId), a = () => {
    if (t !== pa) throw new h("authorization_cancelled", "rotation verification cancelled", !0);
    kh(Date.parse(n.expiresAt), e.now);
  }, s = new Uint8Array(e.prfOutput);
  let c, d;
  try {
    if (c = await Vn(r, { kind: "passkey", prfOutput: s, prfSalt: e.prfSalt, ...bi(o) }), a(), await _x(n, r, c), a(), i !== null) {
      const w = Ut(i), m = Bn(i.name, w.recordMetadata);
      if (n.mode === "replace") {
        d = await an(w.sealed, c, m);
        try {
          a();
        } finally {
          d.fill(0), d = void 0;
        }
      } else {
        const v = await mp(w.sealed, c, m);
        try {
          a();
        } finally {
          v.fill(0);
        }
      }
    }
    const { rotationId: l, challengeId: u, serverNonce: f, mode: p, rewrappedDigest: y } = n, g = await Gd(c, {
      rotationId: l,
      serverNonce: f,
      newWrapMeta: r,
      ...p !== void 0 ? { mode: p } : {},
      ...y !== void 0 ? { rewrappedDigest: y } : {}
    });
    return a(), { rotationId: l, challengeId: u, assertion: o, tag2: g };
  } finally {
    d?.fill(0), c?.fill(0), s.fill(0);
  }
}
function ed(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new h("invalid_payload", "reveal material must be an object");
  return e;
}
function $c(e) {
  if (typeof e != "string" || e.length === 0) throw new h("invalid_payload", "reveal material requires nonempty strings");
  return e;
}
function Zd(e) {
  return e && typeof e == "object" && (Object.values(e).forEach(Zd), Object.freeze(e)), e;
}
function hR(e) {
  const t = { ciphertext: e.ciphertext, nonce: e.nonce, wrap_meta: e.wrap_meta };
  return hn(t), J(le(new TextEncoder().encode(se(t))));
}
function Ix(e) {
  zp({ context: e.context, expectedPurpose: "reveal", secret: { name: e.material.name, kind: "static" } });
  const t = e.context.release, n = t?.envelopeHash;
  if (!t || t.name !== e.material.name || !n || typeof n != "object" || Array.isArray(n))
    throw new h("invalid_reveal_binding", "reveal approval does not bind this envelope");
  const r = n;
  if (Object.keys(r).length !== 2 || r.alg !== "sha256" || typeof r.digest != "string" || !/^[0-9a-f]{64}$/.test(r.digest) || r.digest !== hR(e.material.envelope))
    throw new h("invalid_reveal_binding", "reveal approval does not bind this envelope");
}
const yR = /* @__PURE__ */ new Set(["material", "context", "fieldType"]), wR = /* @__PURE__ */ new Set(["name", "envelope", "kind"]), gR = /* @__PURE__ */ new Set(["ciphertext", "nonce", "wrap_meta"]);
function xu(e, t, n) {
  for (const r of Object.keys(e))
    if (!t.has(r)) throw new h("invalid_payload", `${n} has unknown fields`);
}
function mR(e) {
  hn(e);
  const t = ed(structuredClone(e));
  xu(t, yR, "reveal request");
  const n = ed(t.material);
  if (xu(n, wR, "reveal material"), n.kind !== void 0 && n.kind !== null && n.kind !== "static")
    throw new h("invalid_payload", "reveal material kind must be static");
  const r = ed(n.envelope);
  xu(r, gR, "reveal envelope");
  let i;
  if (t.fieldType !== void 0) {
    if (t.fieldType !== "secret" && t.fieldType !== "totp")
      throw new h("invalid_payload", "reveal fieldType must be secret or totp");
    i = t.fieldType;
  }
  const o = Zd({
    material: { name: $c(n.name), envelope: {
      ciphertext: $c(r.ciphertext),
      nonce: $c(r.nonce),
      wrap_meta: $c(r.wrap_meta)
    } },
    context: Up(t.context),
    ...i !== void 0 ? { fieldType: i } : {}
  });
  return Ix(o), o;
}
const If = 128, bR = /^[A-Za-z_][A-Za-z0-9_]*$/, Px = /^[a-z][a-z0-9_]{0,63}$/;
function vR(e) {
  const t = e.indexOf("."), n = t < 0 ? e : e.slice(0, t), r = t < 0 ? null : e.slice(t + 1);
  if (!bR.test(n) || r !== null && !Px.test(r))
    throw new h("invalid_payload", "reveal record name is invalid");
  return { secret: n, field: r };
}
function kR(e) {
  hn(e);
  const t = ed(e), n = !Object.hasOwn(t, "items");
  if (!n) {
    for (const c of Object.keys(t))
      if (c !== "items" && c !== "defaultFieldLabel") throw new h("invalid_payload", "reveal request has unknown fields");
  }
  const r = n ? [t] : t.items;
  if (!Array.isArray(r) || r.length < 1 || r.length > If)
    throw new h("invalid_payload", `reveal items must hold 1 to ${If} fields`);
  const i = n ? void 0 : t.defaultFieldLabel;
  if (i !== void 0 && (typeof i != "string" || !Px.test(i)))
    throw new h("invalid_payload", "reveal defaultFieldLabel is invalid");
  const o = /* @__PURE__ */ new Set();
  let a;
  const s = r.map((c) => {
    const d = mR(c), l = vR(d.material.name);
    if (a !== void 0 && l.secret !== a) throw new h("invalid_payload", "reveal items must belong to one secret");
    if (o.has(d.material.name)) throw new h("invalid_payload", "reveal items must be distinct fields");
    return a = l.secret, o.add(d.material.name), Zd({ ...d, field: l.field });
  });
  return Zd({ secret: a, items: s, ...i !== void 0 ? { defaultFieldLabel: i } : {} });
}
const xg = 30, _g = 6, Sg = 300, xR = 512, _R = 4096;
function SR(e) {
  const t = e.trim().toUpperCase();
  if (t === "SHA1" || t === "SHA-1") return "SHA-1";
  if (t === "SHA256" || t === "SHA-256") return "SHA-256";
  if (t === "SHA512" || t === "SHA-512") return "SHA-512";
  throw new Error("unsupported TOTP algorithm");
}
function AR(e) {
  return e >= 65 && e <= 90 ? e - 65 : e >= 97 && e <= 122 ? e - 97 : e >= 50 && e <= 55 ? e - 50 + 26 : -1;
}
function Ag(e) {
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
      const u = AR(l);
      if (u < 0) throw new Error("invalid Base32 character in TOTP secret");
      t.push(u);
    }
    if (t.length === 0) throw new Error("TOTP Base32 secret is empty");
    const r = t.length % 8;
    if (r === 1 || r === 3 || r === 6) throw new Error("invalid Base32 length");
    const i = Math.floor(t.length * 5 / 8);
    if (i === 0) throw new Error("TOTP Base32 secret decoded to zero bytes");
    if (i > xR) throw new Error("TOTP secret exceeds maximum length");
    const o = new Uint8Array(i);
    let a = 0, s = 0, c = 0;
    for (let d = 0; d < t.length; d += 1)
      s = s << 5 | t[d], c += 5, c >= 8 && (c -= 8, o[a++] = s >>> c & 255);
    return o.subarray(0, a);
  } finally {
    t.fill(0);
  }
}
function ER(e) {
  if (e.length > _R) throw new Error("TOTP seed input exceeds maximum length");
  const t = e.trim();
  if (!t) throw new Error("TOTP seed input is empty");
  if (t.slice(0, 10).toLowerCase() === "otpauth://") {
    const n = t.slice(10), r = n.indexOf("?");
    if (r < 0) throw new Error("otpauth URI is missing query parameters");
    if (n.slice(0, r).split("/")[0]?.toLowerCase() !== "totp") throw new Error("only otpauth://totp URIs are supported");
    const o = n.indexOf("#", r + 1), a = o >= 0 ? n.slice(r + 1, o) : n.slice(r + 1), s = new URLSearchParams(a), c = s.get("secret");
    if (!c) throw new Error("otpauth URI is missing secret parameter");
    const d = s.get("algorithm"), l = d && d.trim() ? SR(d) : "SHA-1", u = s.get("digits");
    let f = _g;
    if (u !== null && u.trim() !== "") {
      const g = Number(u.trim());
      if (g !== 6 && g !== 8) throw new Error("TOTP digits must be 6 or 8");
      f = g;
    }
    const p = s.get("period");
    let y = xg;
    if (p !== null && p.trim() !== "") {
      const g = Number(p.trim());
      if (!Number.isInteger(g) || g < 1 || g > Sg)
        throw new Error(`TOTP period must be between 1 and ${Sg} seconds`);
      y = g;
    }
    return {
      secret: Ag(c),
      algorithm: l,
      digits: f,
      period: y
    };
  }
  return {
    secret: Ag(t),
    algorithm: "SHA-1",
    digits: _g,
    period: xg
  };
}
function IR(e) {
  e?.secret.fill(0);
}
function PR(e) {
  const t = Math.floor(e.length / 2);
  return t > 0 ? `${e.slice(0, t)} ${e.slice(t)}` : e;
}
async function _u(e, t) {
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
const CR = "••••••••";
function Uc(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function TR(e) {
  return Ct(async (t) => {
    const n = [], r = [], i = [];
    try {
      if (t.aborted) throw Uc(t);
      if (e.abortSignal?.aborted) throw Uc(e.abortSignal);
      const o = e.rows.length === 1, a = e.rows.length > 0 && e.rows.every((v) => v.fieldType === "totp"), s = mn(
        a ? "plaintext.totpTitle" : "plaintext.title",
        Oe(e.name),
        a ? "plaintext.totpBody" : "plaintext.body"
      ), c = document.createElement("div");
      c.className = "secret-rows";
      const d = zd();
      d.classList.add("secret-status"), d.setAttribute("role", "status");
      const l = (v) => {
        if (v === null) {
          d.textContent = "";
          return;
        }
        ae(d, v);
      }, u = e.clipboard ?? ((v) => navigator.clipboard.writeText(v)), f = [];
      let p = !1, y = !1;
      const g = /* @__PURE__ */ new Set(), w = (v) => new TextDecoder().decode(v.value);
      for (const v of e.rows) {
        const x = document.createElement("div");
        x.className = "secret-row";
        const b = v.label ?? ne("plaintext.valueLabel"), k = document.createElement("span");
        k.className = "secret-row-label", k.textContent = b;
        const R = document.createElement("div");
        if (R.className = "secret-row-actions", v.fieldType === "totp") {
          const I = document.createElement("div");
          I.className = "secret-row-totp";
          let A = null;
          try {
            A = ER(w(v)), n.push(A);
          } catch {
            A = null;
          } finally {
            v.value.fill(0);
          }
          const _ = It("plaintext.copy");
          if (_.classList.add("secondary", "secret-row-button"), _.setAttribute("aria-label", ne("plaintext.copyRow", { label: b })), A) {
            const S = A, O = document.createElement("span");
            O.className = "secret-row-totp-code";
            const z = document.createElement("span");
            z.className = "secret-row-totp-timer", I.append(O, z);
            let P = null, E = null, T = null, B = null, U = "", j = -1;
            i.push(() => {
              P = null, E = null, T = null, B = null;
            });
            const $ = (L) => {
              const Z = Math.floor(L / S.period);
              return P && P.counter === Z && L < P.expiresAtUnix ? P : E && E.counter === Z && L < E.expiresAtUnix ? (P = E, E = null, P) : null;
            }, M = (L, Z) => {
              if (p) return;
              L.code !== U && (U = L.code, O.textContent = PR(L.code));
              const G = Math.max(1, L.expiresAtUnix - Z);
              G !== j && (j = G, z.textContent = ne("plaintext.totpCountdown", { seconds: G }), G <= 5 ? z.classList.add("secret-row-totp-timer-urgent") : z.classList.remove("secret-row-totp-timer-urgent"));
              const X = L.counter + 1;
              !E && B !== X && (B = X, _u(S, L.expiresAtUnix).then(
                (Y) => {
                  p || (E = { counter: X, code: Y.code, expiresAtUnix: Y.expiresAtUnix });
                },
                () => {
                  B === X && (B = null);
                }
              ));
            }, D = () => {
              if (p) return;
              const L = Math.floor(Date.now() / 1e3), Z = $(L);
              if (Z) {
                M(Z, L);
                return;
              }
              const G = Math.floor(L / S.period);
              T !== G && (T = G, _u(S, L).then((X) => {
                p || (P = { counter: G, code: X.code, expiresAtUnix: X.expiresAtUnix }, E = null, B = null, M(P, Math.floor(Date.now() / 1e3)));
              }, () => {
                p || (T === G && (T = null), O.textContent = "", z.textContent = ne("plaintext.totpInvalid"));
              }));
            };
            D(), r.push(setInterval(D, 500));
            let V = !v.prepareCopy;
            f.push({ node: _, reset: () => {
              ae(_, "plaintext.copy"), _.setAttribute("aria-label", ne("plaintext.copyRow", { label: b }));
            } }), _.addEventListener("click", () => {
              if (p || y) return;
              y = !0, _.disabled = !0;
              const L = new AbortController();
              g.add(L);
              const Z = () => {
                if (!(L.signal.aborted || p)) {
                  v.prepareCopy && (V = !1);
                  for (const X of f) X.reset();
                  ae(_, "plaintext.copied"), _.setAttribute("aria-label", ne("plaintext.copiedRow", { label: b })), l(null);
                }
              };
              let G;
              if (v.prepareCopy && !V)
                G = v.prepareCopy(L.signal).then(() => {
                  L.signal.aborted || p || (V = !0, l(o ? "plaintext.copyReady" : Ve("plaintext.copyReadyRow", { label: b })));
                });
              else {
                const X = $(Math.floor(Date.now() / 1e3));
                X ? G = u(X.code).then(Z) : G = _u(S, Math.floor(Date.now() / 1e3)).then((Y) => {
                  if (!(L.signal.aborted || p))
                    return u(Y.code);
                }).then(Z);
              }
              G.then(
                () => {
                },
                () => {
                  !L.signal.aborted && !p && l("plaintext.copyFailed");
                }
              ).finally(() => {
                g.delete(L), y = !1, p || (_.disabled = !1);
              });
            });
          } else {
            const S = document.createElement("span");
            S.className = "secret-row-totp-invalid", S.textContent = ne("plaintext.totpInvalid"), I.append(S), _.disabled = !0;
          }
          R.append(_), x.append(k, I, R), c.append(x);
          continue;
        }
        const K = document.createElement("pre");
        K.className = "secret-row-value plaintext";
        let H = o;
        const C = () => {
          if (K.textContent = "", H) {
            K.textContent = w(v), K.classList.remove("secret-row-hidden");
            return;
          }
          const I = document.createElement("span");
          I.setAttribute("aria-hidden", "true"), I.textContent = CR;
          const A = document.createElement("span");
          A.className = "secret-row-spoken", A.textContent = ne("plaintext.hiddenValue"), K.append(I, A), K.classList.add("secret-row-hidden");
        };
        if (C(), !o) {
          const I = It("plaintext.show");
          I.classList.add("secondary", "secret-row-button"), I.setAttribute("aria-label", ne("plaintext.showRow", { label: b })), I.addEventListener("click", () => {
            p || (H = !H, C(), ae(I, H ? "plaintext.hide" : "plaintext.show"), I.setAttribute("aria-label", ne(H ? "plaintext.hideRow" : "plaintext.showRow", { label: b })));
          }), R.append(I);
        }
        const N = It("plaintext.copy");
        N.classList.add("secondary", "secret-row-button"), N.setAttribute("aria-label", ne("plaintext.copyRow", { label: b }));
        let W = !v.prepareCopy;
        f.push({ node: N, reset: () => {
          ae(N, "plaintext.copy"), N.setAttribute("aria-label", ne("plaintext.copyRow", { label: b }));
        } }), N.addEventListener("click", () => {
          if (p || y) return;
          y = !0, N.disabled = !0;
          const I = new AbortController();
          g.add(I), (v.prepareCopy && !W ? v.prepareCopy(I.signal).then(() => {
            I.signal.aborted || p || (W = !0, l(o ? "plaintext.copyReady" : Ve("plaintext.copyReadyRow", { label: b })));
          }) : u(w(v)).then(() => {
            if (!(I.signal.aborted || p)) {
              v.prepareCopy && (W = !1);
              for (const _ of f) _.reset();
              ae(N, "plaintext.copied"), N.setAttribute("aria-label", ne("plaintext.copiedRow", { label: b })), l(null);
            }
          })).then(
            () => {
            },
            () => {
              !I.signal.aborted && !p && l("plaintext.copyFailed");
            }
          ).finally(() => {
            g.delete(I), y = !1, p || (N.disabled = !1);
          });
        }), R.append(N), x.append(k, K, R), c.append(x);
      }
      const m = It("common.done");
      we(s.card, c), we(s.card, d), we(s.card, m), await new Promise((v, x) => {
        const b = (K) => {
          if (!p) {
            p = !0;
            for (const H of g) H.abort(new Error("operation-superseded"));
            t.removeEventListener("abort", k), e.abortSignal?.removeEventListener("abort", R), K();
          }
        }, k = () => b(() => x(Uc(t))), R = () => b(() => x(Uc(e.abortSignal)));
        t.addEventListener("abort", k, { once: !0 }), e.abortSignal?.addEventListener("abort", R, { once: !0 }), m.addEventListener("click", () => b(v), { once: !0 });
      });
    } finally {
      for (const o of r) clearInterval(o);
      for (const o of i) o();
      for (const o of n) IR(o);
      for (const o of e.rows) o.value.fill(0);
      vl();
    }
  });
}
function Cx(e) {
  const t = vd(e);
  if (t.v !== 1 || !Array.isArray(t.copies) || t.copies.length === 0 || ["record_meta", "dek_nonce", "wrapped_dek"].some((n) => Object.hasOwn(t, n)) || t.scheme !== void 0 && t.scheme !== "machine-aesgcm-v1") throw new Error("protected HD requires an existing base/root wrap");
  for (const n of t.copies) {
    const r = En(n);
    if (r.kind !== "passkey" || r.kdf !== "webauthn-prf-hkdf-sha256" || r.credential_id !== void 0 && (typeof r.credential_id != "string" || r.credential_id.length === 0)) throw new Error("invalid protected HD passkey copy");
    Mi(r.prf_salt, [32]), Mi(r.nonce, [12]), Mi(r.wrapped, [48]);
  }
  return e;
}
function Eg(e) {
  const t = vd(e);
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return se(t);
}
function Tx(e, t, n) {
  const r = En(e);
  Gn(r, ["envelope", "accounts", "expectedAccount0"]);
  const i = En(r.envelope);
  if (Gn(i, ["ciphertext", "nonce", "wrap_meta"]), typeof i.ciphertext != "string" || typeof i.nonce != "string" || typeof i.wrap_meta != "string") throw new Error("invalid protected HD envelope");
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(t)) throw new Error("invalid protected HD name");
  const o = i, a = Ut(o);
  if (a.recordMetadata?.kind !== "hd-seed" || Eg(o.wrap_meta) !== Eg(n)) throw new Error("protected HD result root mismatch");
  const s = lo({ kind: "hd-seed", profile: Jo, accounts: r.accounts });
  if (se(s) !== se(a.recordMetadata)) throw new Error("protected HD result table mismatch");
  const c = En(r.expectedAccount0);
  Gn(c, ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"]);
  const d = cl(s.accounts[0]);
  if (se(c) !== se(d)) throw new Error("protected HD result account0 mismatch");
  return { envelope: { ...o }, accounts: s.accounts, expectedAccount0: d };
}
async function OR(e) {
  e.assertCurrent(), Cx(e.wrapMeta);
  const t = Jb(e.words, e.passphrase);
  let n, r, i;
  try {
    const o = ds(t.seed);
    e.assertCurrent();
    const a = { kind: "hd-seed", profile: Jo, accounts: o }, s = Bn(e.name, a);
    n = JA(t);
    const c = await qi(n, e.vmk, s);
    e.assertCurrent();
    const l = { envelope: Gi(c, e.wrapMeta, s), accounts: o, expectedAccount0: cl(o[0]) };
    r = await an(c, e.vmk, s), e.assertCurrent(), i = Zb(r);
    const u = (p, y) => p.length === y.length && p.every((g, w) => g === y[w]);
    if (!u(i.entropy, t.entropy) || !u(i.seed, t.seed) || i.passphraseRequired !== t.passphraseRequired || se(ds(i.seed)) !== se(o)) throw new Error("protected HD creation reopen mismatch");
    const f = Tx(l, e.name, e.wrapMeta);
    return e.assertCurrent(), f;
  } finally {
    n?.fill(0), r?.fill(0), Fu(i), Fu(t);
  }
}
const Ox = 21e5;
function Rx(e) {
  try {
    const t = En(e);
    if (Gn(t, ["name", "mode", "wrapMeta"]), typeof t.name != "string" || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(t.name) || t.mode !== "create" && t.mode !== "import") throw new Error("invalid protected HD name/mode");
    return { name: t.name, mode: t.mode, wrapMeta: Cx(t.wrapMeta) };
  } catch {
    throw new h("invalid_payload", "sealHdWallet requires only name, create/import mode and an existing base root");
  }
}
function so(e) {
  const t = e.deadlineAt - Date.now();
  if (!Number.isSafeInteger(e.deadlineAt) || t <= 0 || t > Ox) throw new h("authorization_window_timeout", "protected HD window expired", !0);
  return t;
}
function RR(e) {
  const t = En(e);
  if (Gn(t, ["kind", "name", "mode", "wrapMeta", "deadlineAt"]), t.kind !== "protected-hd-wallet" || typeof t.deadlineAt != "number") throw new h("invalid_payload", "invalid protected HD window request");
  const r = { ...Rx({ name: t.name, mode: t.mode, wrapMeta: t.wrapMeta }), kind: "protected-hd-wallet", deadlineAt: t.deadlineAt };
  return so(r), Object.freeze(r);
}
function Yd(e, t) {
  try {
    const n = En(e);
    if (Gn(n, ["kind", "envelope", "accounts", "expectedAccount0"]), n.kind !== "sealed-hd-wallet") throw new Error("invalid result kind");
    return so(t), { kind: "sealed-hd-wallet", ...Tx({ envelope: n.envelope, accounts: n.accounts, expectedAccount0: n.expectedAccount0 }, t.name, t.wrapMeta) };
  } catch (n) {
    throw n instanceof h ? n : new h("authorization_result_invalid", "protected HD result is invalid");
  }
}
async function BR(e, t, n) {
  const r = new AbortController(), i = () => t.reason instanceof Error ? t.reason : new h("authorization_cancelled", "protected HD operation cancelled", !0), o = () => r.abort(i());
  t.addEventListener("abort", o, { once: !0 }), t.aborted && o();
  const a = () => {
    if (r.signal.aborted) throw r.signal.reason;
    so(e);
  };
  let s, c;
  const d = (l) => c ? Promise.reject(new h("authorization_result_invalid", "protected HD wallet is already being sealed")) : (c = (async () => {
    let u, f, p, y = [];
    try {
      a(), y = ci(e.wrapMeta);
      const g = await ia(y, Je(), r.signal);
      u = g.prfOutput, f = g.prfSalt, a(), p = await Vn(e.wrapMeta, {
        kind: "passkey",
        prfOutput: u,
        prfSalt: f,
        ...g.credentialId ? { credentialId: g.credentialId } : {},
        ...g.uv !== void 0 ? { uv: g.uv } : {},
        ...g.authFlags ? { authFlags: g.authFlags } : {}
      }), a();
      const w = await OR({ name: e.name, words: l.words, passphrase: l.passphrase, vmk: p, wrapMeta: e.wrapMeta, assertCurrent: a });
      if (a(), se(w.accounts) !== se(l.reviewedAccounts)) throw new h("authorization_result_invalid", "protected HD reviewed account table changed");
      s = Yd({ kind: "sealed-hd-wallet", ...w }, e);
    } finally {
      u?.fill(0), f?.fill(0), p?.fill(0), y.forEach((g) => g.prfSalt.fill(0)), l.words = "", l.passphrase = "", l.reviewedAccounts = [];
    }
  })(), c);
  try {
    if (a(), await n(e, r.signal, d), c && await c, a(), !s) throw new h("authorization_result_invalid", "protected HD wallet was not sealed");
    return Yd(s, e);
  } catch (l) {
    throw r.abort(l), c && await c.catch(() => {
    }), l;
  } finally {
    t.removeEventListener("abort", o);
  }
}
const KR = [12, 15, 18, 21, 24];
function Pf(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean);
}
const $R = new Set(ga);
function UR(e, t = 3) {
  for (let n = Math.min(4, e.length); n >= 1; n -= 1) {
    const r = e.slice(0, n), i = ga.filter((o) => o.startsWith(r));
    if (i.length > 0) return i.slice(0, t);
  }
  return [];
}
function Ig(e) {
  const t = Pf(e);
  if (t.length === 0) return { ok: !1, reason: "empty" };
  const n = t.findIndex((r) => !$R.has(r));
  return n >= 0 ? { ok: !1, reason: "unknown-word", position: n + 1, word: t[n], suggestions: UR(t[n]) } : KR.includes(t.length) ? GA(t.join(" "), ga) ? { ok: !0, words: t } : { ok: !1, reason: "checksum" } : { ok: !1, reason: "count", count: t.length };
}
function zR(e, t = Math.random) {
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
    for (; l.length < 2; ) l.push(a(s) ?? a(ga));
    const u = [d, ...l];
    for (let f = u.length - 1; f > 0; f -= 1) {
      const p = Math.floor(t() * (f + 1));
      [u[f], u[p]] = [u[p], u[f]];
    }
    return { position: c, options: u, answer: d };
  });
}
const Pg = (e, t) => e.every((n) => t[n.position] === n.answer);
async function HR(e, t) {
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
function LR() {
  const e = new Uint32Array(1);
  return crypto.getRandomValues(e), e[0] / 2 ** 32;
}
function NR(e, t = LR) {
  return zR(e, t);
}
function ce(e, t, n) {
  const r = document.createElement(e);
  return r.className = `${t} dynamic`, n !== void 0 && ae(r, n), r;
}
function Bx(e) {
  const t = document.createElement(e);
  return t.className = e === "textarea" ? "field textarea" : "field", t.setAttribute("autocomplete", "off"), t.setAttribute("autocapitalize", "off"), t.setAttribute("autocorrect", "off"), t.setAttribute("spellcheck", "false"), t instanceof HTMLInputElement && (t.type = "password"), t;
}
const Xd = "http://www.w3.org/2000/svg", MR = ["M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0", "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0"], DR = [
  "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
  "M14.084 14.158a3 3 0 0 1-4.242-4.242",
  "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
  "m2 2 20 20"
];
function FR(e) {
  const t = document.createElementNS(Xd, "svg"), n = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true"
  };
  for (const [r, i] of Object.entries(n)) t.setAttribute(r, i);
  for (const r of e ? DR : MR) {
    const i = document.createElementNS(Xd, "path");
    i.setAttribute("d", r), t.append(i);
  }
  return t;
}
function jR(e) {
  const t = document.createElementNS(Xd, "svg");
  for (const [r, i] of Object.entries({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })) t.setAttribute(r, i);
  const n = document.createElementNS(Xd, "path");
  return n.setAttribute("d", e ? "m6 9 6 6 6-6" : "m9 18 6-6-6-6"), t.append(n), t;
}
let VR = 0;
function Su(e) {
  const t = ce("div", "hd-field"), n = `hd-passphrase-${++VR}`, r = ce("label", "hd-field-label", e);
  r.htmlFor = n;
  const i = ce("div", "hd-secret-row"), o = Bx("input");
  o.id = n;
  const a = document.createElement("button");
  a.type = "button", a.className = "hd-reveal", a.setAttribute("aria-controls", n);
  const s = ce("span", "hd-reveal-label"), c = (d) => {
    o.type = d ? "text" : "password", a.setAttribute("aria-pressed", String(d)), ae(s, d ? "hd.hideValue" : "hd.showValue"), a.textContent = "", a.append(FR(d), s);
  };
  return a.addEventListener("click", () => c(o.type === "password")), c(!1), i.append(o, a), t.append(r, i), { wrap: t, input: o, toggle: a, hide: () => c(!1) };
}
function WR(e, t, n) {
  return t === "" || !n && t.length < e.length ? "hint" : e === t ? "match" : "mismatch";
}
function Co(e, ...t) {
  const n = ce("div", `hd-notice hd-notice-${e}`);
  return n.setAttribute("role", e === "error" ? "alert" : "note"), t.forEach((r, i) => n.append(ce("span", i === 0 && t.length > 1 ? "hd-notice-lead" : "hd-notice-text", r))), n;
}
function Au(e) {
  const t = ce("ol", "hd-stepper");
  return Kx(t, "hd.stepsLabel"), ["hd.stepSetup", "hd.stepBackup", "hd.stepCheck"].forEach((n, r) => {
    const i = r + 1, o = document.createElement("li");
    o.className = i < e ? "done" : i === e ? "current" : "", i === e && o.setAttribute("aria-current", "step");
    const a = document.createElement("span");
    a.className = "hd-step-dot", a.textContent = i < e ? "✓" : String(i);
    const s = document.createElement("span");
    s.className = "hd-step-name", ae(s, n), o.append(a, s), t.append(o);
  }), t;
}
function Kx(e, t) {
  const n = document.createElement("span");
  ae(n, t), e.setAttribute("aria-label", n.textContent ?? "");
}
function Cg(e, t, n) {
  const r = ce("div", "hd-fold"), i = document.createElement("button");
  i.type = "button", i.className = "hd-fold-header";
  const o = ce("span", "hd-fold-chevron");
  o.setAttribute("aria-hidden", "true");
  const a = ce("span", "hd-fold-title", e), s = ce("span", "hd-fold-hint");
  i.append(o, a, s);
  const c = ce("div", "hd-fold-body"), d = () => {
    i.setAttribute("aria-expanded", String(n)), o.textContent = "", o.append(jR(n)), c.hidden = !n, s.hidden = n, ae(s, n ? Oe("") : t());
  };
  return i.addEventListener("click", () => {
    n = !n, d();
  }), d(), r.append(i, c), { wrap: r, body: c, refresh: d };
}
function Tg(e, t = {}) {
  const n = ce("ol", "hd-words");
  return Kx(n, "hd.stepBackup"), t.hidden && (n.classList.add("hd-words-hidden"), n.setAttribute("aria-hidden", "true")), e.forEach((r, i) => {
    const o = document.createElement("li");
    t.bad === i && (o.className = "bad");
    const a = document.createElement("span");
    a.className = "hd-word-index", a.textContent = String(i + 1);
    const s = document.createElement("span");
    t.hidden ? ae(s, "hd.hiddenWord") : s.textContent = r, o.append(a, s), n.append(o);
  }), n;
}
function qR(e) {
  const t = cl(e), n = ce("div", "hd-addresses"), r = [
    ["hd.reviewEvm", t.eth],
    ["hd.reviewBitcoin", t.btc_taproot],
    ["hd.reviewSolana", t.solana]
  ];
  for (const [i, o] of r) {
    const a = document.createElement("div");
    a.className = "hd-address";
    const s = document.createElement("span");
    s.className = "hd-address-label", ae(s, i);
    const c = document.createElement("span");
    c.className = "hd-address-value", c.textContent = o, a.append(s, c), n.append(a);
  }
  return n;
}
function Og(e, t) {
  const n = Jb(e, t);
  try {
    return ds(n.seed);
  } finally {
    Fu(n);
  }
}
const GR = 250, ZR = (e, t, n) => new Promise((r, i) => {
  const o = [];
  let a = [], s = "", c = "", d = "", l = [], u = {}, f = [], p = !1, y = !1, g = 0;
  const w = () => {
    for (const P of o.splice(0)) P();
  }, m = (P, E) => (w(), g += 1, mn(P, E)), v = (P) => {
    if (!p) {
      p = !0, t.removeEventListener("abort", x), w(), a = [], s = "", c = "", d = "";
      for (const E of l)
        E.answer = "", E.options.fill("");
      l = [], u = {}, f = [], vl(), P();
    }
  }, x = () => v(() => i(t.reason instanceof Error ? t.reason : new Error("operation-cancelled")));
  if (t.aborted) {
    x();
    return;
  }
  t.addEventListener("abort", x, { once: !0 });
  const b = "hd.title", k = Oe(e.name), R = (P, E, T = !1, B = !1) => {
    const U = g;
    P.addEventListener("click", () => {
      if (!(p || U !== g || y && !B))
        try {
          E();
        } catch (j) {
          v(() => i(j));
        }
    }, { once: T });
  }, K = (P, E, T = "input") => {
    const B = g;
    P.addEventListener(T, (U) => {
      if (!(p || B !== g || y))
        try {
          E(U);
        } catch (j) {
          v(() => i(j));
        }
    });
  }, H = (P) => {
    const E = It(P);
    return E.classList.add("secondary"), E;
  }, C = () => {
    const P = H("common.cancel");
    return R(P, () => v(() => i(new Error("operation-cancelled"))), !0, !0), P;
  }, N = (P) => {
    o.push(() => {
      P.value = "";
    });
  }, W = (P) => {
    o.push(() => {
      P.textContent = "";
    });
  }, I = (P, E, T, B) => {
    if (y) return;
    y = !0;
    for (const j of ["input", "textarea", "button"])
      P.querySelectorAll(j).forEach(($) => {
        $ !== E && ($.disabled = !0);
      });
    ae(T, "hd.working"), n(B).then(() => v(r), (j) => v(() => i(j)));
  }, A = () => {
    const P = () => !!(s || c);
    let E = !1;
    const T = () => WR(s, c, E), B = () => {
      const L = T();
      return L === "mismatch" ? "hd.passphraseMismatch" : L === "match" ? "hd.passphraseMatch" : s !== c ? "hd.passphraseConfirmPending" : "hd.passphraseHint";
    }, U = Cg("hd.passphraseTitle", () => s !== c ? B() : P() ? "hd.passphraseSet" : "hd.passphraseFolded", P()), j = Su("hd.passphraseLabel"), $ = Su("hd.passphraseAgain");
    j.input.value = s, $.input.value = c;
    for (const L of [j, $])
      N(L.input), o.push(L.hide);
    const M = ce("p", "hd-hint"), D = () => {
      c === "" && (E = !1);
      const L = T() === "mismatch";
      M.className = `hd-hint dynamic${L ? " hd-error" : T() === "match" ? " hd-ok" : ""}`, M.setAttribute("role", L ? "alert" : "status"), $.input.setAttribute("aria-invalid", String(L)), ae(M, B());
    }, V = () => {
      E = !0, D();
    };
    return K($.input, V, "blur"), K($.input, (L) => {
      L.key === "Enter" && V();
    }, "keydown"), R($.toggle, V), K($.input, () => {
      E = !1, D();
    }, "focus"), U.body.append(ce("p", "hd-hint", "hd.passphraseBody"), j.wrap, $.wrap, M), { wrap: U.wrap, fields: [j, $], refresh: D };
  }, _ = () => {
    const P = m(b, k);
    we(P.card, Au(1)), we(P.card, ce("p", "hd-hint", "hd.generateHint"));
    const E = A(), T = It("hd.generateCta"), B = () => {
      s = E.fields[0].input.value, c = E.fields[1].input.value, E.refresh(), T.disabled = s !== c;
    };
    E.fields.forEach((U) => K(U.input, B)), E.refresh(), T.disabled = s !== c, R(T, () => {
      if (s === c) {
        if (a.length === 0) {
          const U = new Uint8Array(16);
          try {
            crypto.getRandomValues(U), a = eE(U).split(" ");
          } finally {
            U.fill(0);
          }
        }
        l.length === 0 && (l = NR(a)), S();
      }
    }), we(P.card, E.wrap), we(P.card, T), we(P.card, C());
  }, S = () => {
    const P = m(b, k);
    we(P.card, Au(2)), we(P.card, ce("p", "hd-step-title", Ve("hd.backupTitle", { count: a.length }))), we(P.card, ce("p", "hd-hint", "hd.backupBody"));
    const E = ce("div", "hd-backup");
    W(E);
    let T = !1;
    const B = ($) => {
      E.textContent = "";
      const M = ce("div", "hd-words-frame");
      if (M.append(Tg(a, { hidden: $ })), $) {
        const G = ce("div", "hd-reveal-overlay"), X = H(Ve("hd.backupShow", { count: a.length }));
        X.classList.add("hd-inline"), R(X, () => B(!1)), G.append(X, ce("span", "hd-reveal-note", "hd.backupScreen")), M.append(G), E.append(M);
        return;
      }
      const D = ce("div", "hd-word-tools"), V = H(T ? "hd.backupCopied" : "hd.backupCopy");
      V.classList.add("hd-inline");
      const L = g;
      R(V, () => {
        HR(a.join(" "), () => !p && L === g).then((G) => {
          !G || p || L !== g || (T = !0, ae(V, "hd.backupCopied"));
        }, () => {
        });
      });
      const Z = H("hd.backupHide");
      Z.classList.add("hd-inline"), R(Z, () => B(!0)), D.append(V, Z, ce("span", "hd-hint", "hd.backupClipboard")), E.append(M, D);
    };
    B(!0), we(P.card, E), s && we(P.card, Co("warning", "hd.passphraseBackupReminder")), we(P.card, Co("note", "hd.backupAgentNote"));
    const U = H("hd.back");
    R(U, () => {
      u = {}, _();
    }, !0);
    const j = It("hd.backupDone");
    R(j, () => O(), !0), we(P.card, j), we(P.card, U), we(P.card, C());
  }, O = () => {
    const P = m(b, k);
    f = Og(a.join(" "), s), we(P.card, Au(3)), we(P.card, ce("p", "hd-step-title", "hd.checkTitle")), we(P.card, ce("p", "hd-hint", "hd.checkBody"));
    const E = ce("div", "hd-problem"), T = It("hd.createCta");
    T.classList.add("hd-gated");
    const B = () => {
      const M = l.find((D) => u[D.position] && u[D.position] !== D.answer);
      E.textContent = "", M && E.append(Co("error", Ve("hd.checkWrong", { position: M.position }), Ve("hd.checkWrongHint", { position: M.position }))), T.disabled = y || !Pg(l, u);
    };
    for (const M of l) {
      const D = ce("div", "hd-quiz");
      D.setAttribute("role", "radiogroup");
      const V = ce("span", "hd-field-label", Ve("hd.checkWord", { position: M.position }));
      V.id = `hd-quiz-${M.position}`, D.setAttribute("aria-labelledby", V.id), D.append(V);
      const L = M.options.map((Z) => {
        const G = document.createElement("button");
        return G.type = "button", G.className = "hd-option", G.setAttribute("role", "radio"), G.setAttribute("aria-checked", "false"), G.textContent = Z, R(G, () => {
          u = { ...u, [M.position]: Z }, L.forEach((X) => {
            const Y = X === G;
            X.setAttribute("aria-checked", String(Y)), X.classList.remove("selected", "wrong"), Y && X.classList.add(Z === M.answer ? "selected" : "wrong");
          }), B();
        }), G;
      });
      D.append(...L), W(D), we(P.card, D);
    }
    B();
    const U = zd(), j = H("hd.checkAgain"), $ = C();
    R(j, () => {
      u = {}, f = [], S();
    }, !0), R(T, () => {
      T.disabled || !Pg(l, u) || I(P.card, $, U, { words: a.join(" "), passphrase: s, reviewedAccounts: f });
    }), we(P.card, E), we(P.card, ce("p", "hd-hint", "hd.passkeyNote")), we(P.card, U), we(P.card, T), we(P.card, j), we(P.card, $);
  }, z = () => {
    const P = m(b, k);
    we(P.card, ce("p", "hd-hint", "hd.importHint"));
    const E = ce("label", "hd-field"), T = ce("span", "hd-field-label", "hd.importLabel"), B = Bx("textarea");
    B.rows = 3;
    const U = document.createElement("span");
    ae(U, "hd.importPlaceholder"), B.placeholder = U.textContent ?? "", B.value = d, N(B), E.append(T, B);
    const j = ce("div", "hd-import-words"), $ = ce("div", "hd-import-verdict"), M = ce("div", "hd-import-passphrase"), D = ce("div", "hd-preview");
    for (const fe of [j, $, D]) W(fe);
    const V = Cg("hd.importPassphrase", () => "hd.importPassphraseFolded", !!s), L = Su("hd.passphraseLabel");
    L.input.value = s, N(L.input), o.push(L.hide), V.body.append(L.wrap, ce("p", "hd-hint", "hd.importPassphraseHint")), M.append(V.wrap);
    const Z = zd(), G = It("hd.importCta"), X = C();
    G.classList.add("hd-gated");
    let Y = Ig(d), ie = null, te, ze = 0;
    o.push(() => {
      te !== void 0 && clearTimeout(te), te = void 0, ze += 1, ie = null;
    });
    const st = () => Y.ok ? { words: Xb(Y.words.join(" ")), passphrase: s } : null, Zt = () => {
      $.textContent = "";
      const fe = Pf(d);
      if (j.textContent = "", fe.length > 0 ? j.append(Tg(fe, { bad: !Y.ok && Y.reason === "unknown-word" ? Y.position - 1 : void 0 })) : j.append(ce("p", "hd-hint", "hd.importLocal")), Y.ok)
        $.append(ce("p", "hd-hint hd-ok", Ve("hd.importOk", { count: Y.words.length })));
      else if (Y.reason === "unknown-word") {
        const nt = Co(
          "error",
          Ve("hd.importUnknown", { position: Y.position, word: Y.word }),
          ...Y.suggestions[0] ? [Ve("hd.importDidYouMean", { word: Y.suggestions[0] })] : []
        );
        if (Y.suggestions.length > 0) {
          const ct = ce("div", "hd-suggestions"), dt = Y.position;
          for (const Ei of Y.suggestions) {
            const Ye = H(Ve("hd.importUse", { word: Ei }));
            Ye.classList.add("hd-inline"), R(Ye, () => {
              d = Pf(d).map((Yt, zt) => zt === dt - 1 ? Ei : Yt).join(" "), B.value = d, He();
            }), ct.append(Ye);
          }
          nt.append(ct);
        }
        $.append(nt);
      } else Y.reason === "checksum" ? $.append(Co("error", Ve("hd.importChecksum", { count: fe.length }), "hd.importChecksumHint")) : Y.reason === "count" && $.append(Co("error", Ve("hd.importCount", { count: Y.count })));
      M.hidden = !Y.ok;
    }, sr = () => {
      D.textContent = "";
      const fe = st();
      if (G.disabled = y || !ie || !fe || ie.words !== fe.words || ie.passphrase !== fe.passphrase, !ie || G.disabled) return;
      const nt = ce("div", "hd-preview-box"), ct = ce("p", "hd-preview-title");
      ct.append(ce("span", "hd-account-index", Ve("hd.accountIndex", { account: 0 })), ce("span", "", "hd.importPreviewTitle")), nt.append(ct, qR(ie.accounts[0]), ce("p", "hd-hint", "hd.btcTaprootInfo"), ce("p", "hd-hint", "hd.importPreviewHint")), D.append(nt);
    }, xe = () => {
      te !== void 0 && clearTimeout(te), te = void 0, ie = null, ze += 1, sr();
      const fe = st();
      if (!fe) return;
      const nt = ze, ct = g;
      te = setTimeout(() => {
        if (te = void 0, !(p || ct !== g || nt !== ze))
          try {
            const dt = Og(fe.words, fe.passphrase);
            if (p || ct !== g || nt !== ze) return;
            ie = { ...fe, accounts: dt }, sr();
          } catch (dt) {
            v(() => i(dt));
          }
      }, GR);
    }, He = () => {
      Y = Ig(d), Zt(), xe();
    };
    K(B, () => {
      d = B.value, He();
    }), K(L.input, () => {
      s = L.input.value, xe();
    }), R(G, () => {
      const fe = st();
      G.disabled || !fe || !ie || ie.words !== fe.words || ie.passphrase !== fe.passphrase || I(P.card, X, Z, { words: fe.words, passphrase: fe.passphrase, reviewedAccounts: ie.accounts });
    }), He(), we(P.card, E), we(P.card, j), we(P.card, $), we(P.card, M), we(P.card, D), we(P.card, ce("p", "hd-hint", "hd.passkeyNote")), we(P.card, Z), we(P.card, G), we(P.card, X);
  };
  try {
    e.mode === "create" ? _() : z();
  } catch (P) {
    v(() => i(P));
  }
}), $x = `avibe-vault-setup:v1:${ue.buildHash}:`, YR = `avibe-vault-setup-result:${ue.buildHash}:`, XR = `avibe-vault-setup-error:${ue.buildHash}:`, JR = 300 * 1e3, Ln = 300 * 1e3, Rg = 30 * 1e3, QR = 8 * 1e3, e8 = 5 * 1e3, t8 = 1500, Ee = new f1();
let Bg = !1;
function n8(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return (t.locale === "en" || t.locale === "zh") && (t.theme === "light" || t.theme === "dark");
}
function Ux(e) {
  if (!n8(e))
    throw new h("invalid_payload", "appearance must include locale and theme");
  return e;
}
function r8(e) {
  return e == null ? null : Ux(e);
}
function Pl(e) {
  const t = RI(e.locale);
  document.documentElement.setAttribute("data-theme", e.theme), t && $I();
}
function zx() {
  const e = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  return { locale: ka(), theme: e };
}
function fn(e) {
  if (typeof e != "object" || e === null)
    throw new h("invalid_payload", "request payload must be an object");
  return e;
}
function Hx(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new h("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function Ae(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new h("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function Ih(e, t) {
  if (typeof e != "object" || e === null) throw new h("invalid_payload", `${t} must be an object`);
  return e;
}
function i8(e) {
  const t = Ih(e, "envelope");
  return {
    ciphertext: Ae(t.ciphertext, "envelope.ciphertext"),
    nonce: Ae(t.nonce, "envelope.nonce"),
    wrap_meta: Ae(t.wrap_meta, "envelope.wrap_meta")
  };
}
function o8(e) {
  const t = Ih(e, "material");
  return { name: Ae(t.name, "material.name"), envelope: i8(t.envelope) };
}
function a8(e) {
  const t = e == null ? {} : fn(e);
  return { wrapMeta: Hx(t.wrapMeta, "wrapMeta") };
}
function Lx(e) {
  const t = fn(e), n = !!t.existingProtectedVault;
  if (n && t.rootMetadata !== void 0)
    throw new h("invalid_payload", "vault root metadata cannot be replaced during setup");
  const r = t.registrationSurface;
  if (r !== void 0 && r !== "top-level")
    throw new h("invalid_payload", "invalid setup registration surface");
  return {
    vaultUserHandle: Ae(t.vaultUserHandle, "vaultUserHandle"),
    displayName: Ae(t.displayName, "displayName"),
    existingProtectedVault: n,
    ...r === "top-level" ? { registrationSurface: r } : {},
    authzCreationOptions: t.authzCreationOptions,
    ...t.rootMetadata !== void 0 ? { rootMetadata: t.rootMetadata } : {},
    ...t.policy !== void 0 ? { policy: Sp(t.policy) } : {}
  };
}
const Eu = /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/;
function Cl(e) {
  if (e === void 0) return;
  const t = Ae(e, "preferredCredentialId");
  let n;
  try {
    n = q(t);
  } catch {
    throw new h("invalid_payload", "preferredCredentialId is invalid");
  }
  if (n.byteLength === 0 || n.byteLength > 1023)
    throw new h("invalid_payload", "preferredCredentialId is invalid");
  return t;
}
function Ph(e) {
  if (e === void 0) return;
  const t = fn(e);
  if (!t || Array.isArray(e)) throw new h("invalid_payload", "uiContext must be an object");
  for (const i of Object.keys(t))
    if (i !== "subject" && i !== "keys")
      throw new h("invalid_payload", "uiContext has unknown fields");
  let n;
  if (t.subject !== void 0 && (n = Ae(t.subject, "uiContext.subject"), n.length > 256 || Eu.test(n)))
    throw new h("invalid_payload", "uiContext.subject is invalid");
  let r;
  if (t.keys !== void 0) {
    if (!Array.isArray(t.keys) || t.keys.length > 2)
      throw new h("invalid_payload", "uiContext.keys must have at most 2 entries");
    r = t.keys.map((i, o) => {
      const a = fn(i);
      if (!a || Array.isArray(i)) throw new h("invalid_payload", `uiContext.keys[${o}] must be an object`);
      for (const u of Object.keys(a))
        if (!["credentialId", "label", "providerId", "createdAt"].includes(u))
          throw new h("invalid_payload", `uiContext.keys[${o}] has unknown fields`);
      const s = a.credentialId !== void 0 ? Cl(a.credentialId) : void 0;
      let c;
      if (a.label !== void 0 && (c = Ae(a.label, `uiContext.keys[${o}].label`), c.length > 128 || Eu.test(c)))
        throw new h("invalid_payload", `uiContext.keys[${o}].label is invalid`);
      let d;
      if (a.providerId !== void 0) {
        if (a.providerId !== null && !sx(a.providerId))
          throw new h("invalid_payload", `uiContext.keys[${o}].providerId is invalid`);
        d = a.providerId;
      }
      let l;
      if (a.createdAt !== void 0 && (l = Ae(a.createdAt, `uiContext.keys[${o}].createdAt`), l.length > 64 || Eu.test(l) || !Number.isFinite(Date.parse(l))))
        throw new h("invalid_payload", `uiContext.keys[${o}].createdAt is invalid`);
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
function Ch(e) {
  if (!e || typeof e != "object" || Array.isArray(e))
    return { cleanPayload: e };
  const t = e;
  if (!Object.hasOwn(t, "preferredCredentialId") && !Object.hasOwn(t, "uiContext"))
    return { cleanPayload: e };
  const n = Cl(t.preferredCredentialId), r = Ph(t.uiContext), i = {};
  for (const [o, a] of Object.entries(t))
    o === "preferredCredentialId" || o === "uiContext" || (i[o] = a);
  return {
    cleanPayload: i,
    ...n !== void 0 ? { preferredCredentialId: n } : {},
    ...r !== void 0 ? { uiContext: r } : {}
  };
}
function s8(e) {
  const t = fn(e), n = Cl(t.preferredCredentialId), r = Ph(t.uiContext);
  return {
    wrapMeta: Ae(t.wrapMeta, "wrapMeta"),
    ...t.policy !== void 0 ? { policy: Sp(t.policy) } : {},
    ...n !== void 0 ? { preferredCredentialId: n } : {},
    ...r !== void 0 ? { uiContext: r } : {}
  };
}
function c8(e) {
  const t = fn(e);
  if (!Array.isArray(t.items) || t.items.length === 0)
    throw new h("invalid_payload", "approveRelease requires a non-empty items array");
  return { items: t.items.map((n) => j3(n, o8)) };
}
function d8(e) {
  const t = fn(e);
  if (t.operation !== "delete_secret") throw new h("invalid_payload", "deleteAuthzAssertion only supports delete_secret");
  return {
    challengeId: Ae(t.challengeId, "challengeId"),
    operation: "delete_secret",
    secretName: Ae(t.secretName, "secretName"),
    webauthn: t.webauthn
  };
}
function Nx() {
  if (typeof crypto.randomUUID == "function") return crypto.randomUUID();
  const e = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(e, (t) => t.toString(16).padStart(2, "0")).join("");
}
async function Kg(e) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(e)));
}
function l8(e) {
  return new Promise((t, n) => {
    const r = () => {
      n(Fe(e));
    };
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function u8(e) {
  for (const t of e)
    if (t.aborted) return Fe(t);
  return new Error("operation-superseded");
}
function On(e) {
  const t = new AbortController(), n = [], r = (i) => {
    t.signal.aborted || t.abort(Fe(i));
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
async function $g(e) {
  const t = On(e.abortSignals);
  try {
    await Promise.race([
      SI(ci(e.wrapMeta), Je(), e.challenge, t.signal).catch((n) => {
        throw t.signal.aborted ? u8(e.abortSignals) : n;
      }),
      ...e.abortSignals.map((n) => l8(n))
    ]);
  } finally {
    t.cleanup();
  }
}
async function Tl(e) {
  let t, n;
  return await Ct(async (r) => {
    const i = async (s, c) => {
      const d = On([r, ...e.abortSignal ? [e.abortSignal] : []]);
      try {
        const l = await pn(
          {
            prompt: Ug(e),
            wrapMeta: e.wrapMeta,
            passkey: e.passkey,
            ...e.preferredCredentialId !== void 0 ? { preferredCredentialId: e.preferredCredentialId } : {},
            ...e.uiContext !== void 0 ? { uiContext: e.uiContext } : {}
          },
          d.signal,
          s,
          { onKeepOpen: e.keepOpen, knownTarget: c }
        );
        if (e.passkey === "unlock") {
          if (l.kind !== "unlock") throw new Error("authorization unlock result is missing");
          await Ns({
            wrapMeta: e.wrapMeta,
            currentRpId: Je(),
            assertion: {
              prfOutput: q(l.prfOutput),
              prfSalt: q(l.prfSalt),
              ...l.credentialId ? { credentialId: l.credentialId } : {},
              ...l.uv !== void 0 ? { uv: l.uv } : {},
              ...l.authFlags ? { authFlags: l.authFlags } : {}
            },
            abortSignal: d.signal,
            ...e.policy ? { policy: e.policy } : {},
            ...e.onUnlocked ? { onCommitted: e.onUnlocked } : {}
          }), l.driftedCopyIndices && l.driftedCopyIndices.length > 0 && (t = l.driftedCopyIndices), l.driftedDiagnostics && l.driftedDiagnostics.length > 0 && (n = l.driftedDiagnostics);
        } else if (l.kind !== "confirmed")
          throw new Error("authorization result is invalid");
      } finally {
        d.cleanup();
      }
    }, o = e.keptWindow;
    if (o?.isOpen())
      try {
        await i(o.id, o.target);
        return;
      } catch (s) {
        if (!Rh(s)) throw s;
      }
    const a = e.authorizationWindow?.();
    if (a) {
      await i(a);
      return;
    }
    await Ge(mf(Ug(e), "common.continue"), r, void 0, i);
  }), {
    ...t && t.length > 0 ? { driftedCopyIndices: t } : {},
    ...n && n.length > 0 ? { driftedDiagnostics: n } : {}
  };
}
function Ug(e) {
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
function f8(e) {
  if ("kind" in e && e.kind === "protected-display")
    return {
      ...e,
      rows: e.rows.map(({ copyChallenge: n, ...r }) => ({ ...r, ...n ? { copyChallenge: Q(n) } : {} }))
    };
  if ("kind" in e) return e;
  const t = B3(e.prompt);
  return Sk(t), { ...e, prompt: t };
}
function p8(e) {
  const t = fn(e);
  if (!t) throw new h("invalid_payload", "authorization request must be an object");
  if (t.kind === "protected-hd-wallet") return RR(t);
  if (t.kind === "protected-display") {
    for (const o of Object.keys(t))
      if (!["kind", "name", "rows", "wrapMeta", "notAfter"].includes(o)) throw new h("invalid_payload", "display request has unknown fields");
    if (!Array.isArray(t.rows) || t.rows.length < 1 || t.rows.length > If)
      throw new h("invalid_payload", "display rows are invalid");
    if (t.notAfter !== void 0 && (typeof t.notAfter != "number" || !Number.isFinite(t.notAfter)))
      throw new h("invalid_payload", "display notAfter is invalid");
    return {
      kind: "protected-display",
      name: Ae(t.name, "name"),
      wrapMeta: Ae(t.wrapMeta, "wrapMeta"),
      ...t.notAfter !== void 0 ? { notAfter: t.notAfter } : {},
      rows: t.rows.map((o) => {
        const a = Ih(o, "row");
        for (const s of Object.keys(a))
          if (!["label", "value", "fieldType", "copyChallenge"].includes(s)) throw new h("invalid_payload", "display row has unknown fields");
        if (typeof a.value != "string") throw new h("invalid_payload", "display value must be a string");
        if (a.fieldType !== void 0 && a.fieldType !== "secret" && a.fieldType !== "totp")
          throw new h("invalid_payload", "display fieldType must be secret or totp");
        return {
          ...a.label !== void 0 ? { label: Ae(a.label, "row.label") } : {},
          value: a.value,
          ...a.fieldType !== void 0 ? { fieldType: a.fieldType } : {},
          ...a.copyChallenge !== void 0 ? { copyChallenge: q(Ae(a.copyChallenge, "row.copyChallenge")) } : {}
        };
      })
    };
  }
  if (t.kind === "signing-policy-downgrade") {
    const o = Object.hasOwn(t, "prfProbe") ? ["kind", "context", "prfProbe"] : ["kind", "context"];
    if (Object.keys(t).length !== o.length || !o.every((s) => Object.hasOwn(t, s)))
      throw new h("invalid_payload", "policy authorization request has unknown fields");
    const a = ex(t.context, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    return {
      kind: "signing-policy-downgrade",
      context: a,
      ...Object.hasOwn(t, "prfProbe") ? { prfProbe: Id(t.prfProbe, a.factors.map((s) => s.credentialId)) } : {}
    };
  }
  if (t.kind === "standard-reveal") {
    const o = Object.hasOwn(t, "prfProbe") ? ["kind", "context", "prfProbe"] : ["kind", "context"];
    if (Object.keys(t).length !== o.length || !o.every((s) => Object.hasOwn(t, s)))
      throw new h("invalid_payload", "standard reveal authorization request has unknown fields");
    const a = nx(t.context, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    return {
      kind: "standard-reveal",
      context: a,
      ...Object.hasOwn(t, "prfProbe") ? { prfProbe: Id(t.prfProbe, a.factors.map((s) => s.credentialId)) } : {}
    };
  }
  if (t.kind === "standard-upgrade") {
    const o = Object.hasOwn(t, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"];
    if (Object.keys(t).length !== o.length || !o.every((a) => Object.hasOwn(t, a)))
      throw new h("invalid_payload", "standard upgrade authorization request has unknown fields");
    return {
      kind: "standard-upgrade",
      context: ox(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: gg(t.prfUnlock) } : {}
    };
  }
  if (t.kind === "standard-upgrade-key") {
    const o = Object.hasOwn(t, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"];
    if (Object.keys(t).length !== o.length || !o.every((a) => Object.hasOwn(t, a)))
      throw new h("invalid_payload", "standard upgrade key authorization request has unknown fields");
    return {
      kind: "standard-upgrade-key",
      context: o0(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: gg(t.prfUnlock) } : {}
    };
  }
  if (t.kind === "standard-upgrade-key-verify") {
    if (Object.keys(t).length !== 3 || !Object.hasOwn(t, "context") || !Object.hasOwn(t, "stagedEnvelope"))
      throw new h("invalid_payload", "standard upgrade key verify request has unknown fields");
    const o = a0(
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
      throw new h("invalid_payload", "passkey rotate authorize request has unknown fields");
    if (t.keepOpen !== void 0 && t.keepOpen !== !0)
      throw new h("invalid_payload", "passkey rotate keepOpen is invalid");
    if (t.twoKey !== void 0 && t.twoKey !== !0)
      throw new h("invalid_payload", "passkey rotate twoKey is invalid");
    const s = xh(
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
      throw new h("invalid_payload", "passkey rotate create request has unknown fields");
    const s = Ae(t.vaultHost, "vaultHost");
    if (s.length > 256 || /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/.test(s))
      throw new h("invalid_payload", "vaultHost is invalid");
    if (typeof t.expiresAtMs != "number" || !Number.isFinite(t.expiresAtMs))
      throw new h("invalid_payload", "expiresAtMs is invalid");
    if (t.expiresAtMs <= Date.now())
      throw new h("context_expired", "passkey rotation expired", !0);
    if (t.mode !== void 0 && t.mode !== "add" && t.mode !== "replace")
      throw new h("invalid_payload", "passkey rotate mode is invalid");
    if (t.twoKey !== void 0 && t.twoKey !== !0)
      throw new h("invalid_payload", "passkey rotate twoKey is invalid");
    if (t.interactiveStep2 !== void 0 && t.interactiveStep2 !== !0)
      throw new h("invalid_payload", "passkey rotate interactiveStep2 is invalid");
    let c;
    if (Object.hasOwn(t, "retriesRemaining")) {
      if (typeof t.retriesRemaining != "number" || !Number.isInteger(t.retriesRemaining) || t.retriesRemaining < 0 || t.retriesRemaining > Jn)
        throw new h("invalid_payload", "retriesRemaining is invalid");
      c = t.retriesRemaining;
    }
    let d;
    if (Object.hasOwn(t, "prfSalt")) {
      d = Ae(t.prfSalt, "prfSalt");
      let f;
      try {
        f = q(d);
      } catch {
        throw new h("invalid_payload", "prfSalt is invalid");
      }
      if (f.byteLength !== 32 || Q(f) !== d)
        throw new h("invalid_payload", "prfSalt must be 32 canonical base64 bytes");
    }
    let l;
    if (Object.hasOwn(t, "rejectedCredentialIds")) {
      if (!Array.isArray(t.rejectedCredentialIds) || t.rejectedCredentialIds.length > 10)
        throw new h("invalid_payload", "rejectedCredentialIds is invalid");
      l = t.rejectedCredentialIds.map((f) => {
        const p = Ae(f, "rejectedCredentialId"), y = q(p);
        if (y.byteLength === 0 || y.byteLength > 1023 || Q(y) !== p)
          throw new h("invalid_payload", "rejectedCredentialId is invalid");
        return p;
      });
    }
    const u = bx({
      rotationId: t.rotationId,
      serverNonce: "0".repeat(32),
      vaultUserHandle: t.vaultUserHandle,
      authzRegistrationOptions: t.authzRegistrationOptions,
      ...Object.hasOwn(t, "existingProviderId") ? { existingProviderId: t.existingProviderId } : {},
      ...Object.hasOwn(t, "uiContext") ? { uiContext: t.uiContext } : {}
    });
    try {
      Cp({
        rpId: Je(),
        vaultUserHandle: u.vaultUserHandle,
        displayName: "Avibe Vault",
        authzCreationOptions: u.authzRegistrationOptions
      });
    } catch {
      throw new h("invalid_payload", "passkey rotation registration options are invalid");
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
      throw new h("invalid_payload", "passkey rotate verify request has unknown fields");
    const s = _h(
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
  if (t.kind !== void 0) throw new h("invalid_payload", "authorization request kind is invalid");
  for (const o of Object.keys(t))
    if (!["prompt", "wrapMeta", "passkey", "keepOpen", "preferredCredentialId", "uiContext"].includes(o))
      throw new h("invalid_payload", "authorization request has unknown fields");
  const n = t.passkey;
  if (n !== "none" && n !== "unlock" && n !== "uv")
    throw new h("invalid_payload", "authorization passkey requirement is invalid");
  if (t.keepOpen !== void 0 && t.keepOpen !== !0) throw new h("invalid_payload", "authorization keepOpen is invalid");
  const r = Cl(t.preferredCredentialId), i = Ph(t.uiContext);
  return Sk(t.prompt), {
    prompt: U3(t.prompt),
    wrapMeta: Ae(t.wrapMeta, "wrapMeta"),
    passkey: n,
    ...t.keepOpen === !0 ? { keepOpen: !0 } : {},
    ...r !== void 0 ? { preferredCredentialId: r } : {},
    ...i !== void 0 ? { uiContext: i } : {}
  };
}
function h8(e) {
  return Zg("authorize", e, zx());
}
function Th(e) {
  return Array.from(e.entries()).sort((t, n) => t[0] - n[0]).map(([, t]) => t);
}
function Oh(e) {
  return kr(e) ? !0 : e instanceof h ? [
    "authorization_cancelled",
    "authorization_window_closed",
    "authorization_window_timeout",
    "operation_cancelled"
  ].includes(e.code) : e instanceof Error && [
    "operation-cancelled",
    "operation-superseded",
    "passkey-cancelled",
    "vault-operation-aborted",
    "AbortError"
  ].includes(e.message);
}
function y8(e) {
  if (e === void 0) return;
  if (!Array.isArray(e) || e.length > 16)
    throw new h("authorization_result_invalid", "authorization result driftedDiagnostics is invalid");
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e) {
    const o = Go(i);
    if (!o)
      throw new h("authorization_result_invalid", "authorization result driftedDiagnostics is invalid");
    o.copy_index !== void 0 ? t.set(o.copy_index, o) : n.push(o);
  }
  const r = [...Th(t), ...n];
  return r.length > 0 ? r : void 0;
}
function zg(e) {
  if (e.kind !== "unlock" || !Object.hasOwn(e, "prfOutput") || !Object.hasOwn(e, "prfSalt") || Object.keys(e).some((i) => !["kind", "prfOutput", "prfSalt", "credentialId", "uv", "authFlags", "driftedCopyIndices", "driftedDiagnostics"].includes(i)))
    throw new h("authorization_result_invalid", "authorization result kind is invalid");
  if (e.uv !== void 0 && typeof e.uv != "boolean")
    throw new h("authorization_result_invalid", "authorization result uv is invalid");
  let t;
  if (e.driftedCopyIndices !== void 0) {
    if (!Array.isArray(e.driftedCopyIndices) || e.driftedCopyIndices.length > 16)
      throw new h("authorization_result_invalid", "authorization result driftedCopyIndices is invalid");
    const i = /* @__PURE__ */ new Set();
    for (const o of e.driftedCopyIndices) {
      if (typeof o != "number" || !Number.isInteger(o) || o < 0 || o >= 16)
        throw new h("authorization_result_invalid", "authorization result driftedCopyIndices is invalid");
      i.add(o);
    }
    t = Array.from(i).sort((o, a) => o - a);
  }
  const n = y8(e.driftedDiagnostics), r = Gg(e.authFlags);
  return {
    kind: "unlock",
    prfOutput: Ae(e.prfOutput, "result.prfOutput"),
    prfSalt: Ae(e.prfSalt, "result.prfSalt"),
    ...e.credentialId !== void 0 ? { credentialId: Ae(e.credentialId, "result.credentialId") } : {},
    ...e.uv !== void 0 ? { uv: e.uv } : {},
    ...r ? { authFlags: r } : {},
    ...t && t.length > 0 ? { driftedCopyIndices: t } : {},
    ...n && n.length > 0 ? { driftedDiagnostics: n } : {}
  };
}
function w8(e, t) {
  const n = fn(e);
  if (!n) throw new h("authorization_result_invalid", "authorization result is invalid");
  if ("kind" in t) {
    if (t.kind === "protected-hd-wallet") return Yd(n, t);
    if (t.kind === "protected-display") {
      if (n.kind !== "displayed" || Object.keys(n).length !== 1) throw new h("authorization_result_invalid", "display result is invalid");
      return { kind: "displayed" };
    }
    if (t.kind === "signing-policy-downgrade" || t.kind === "standard-reveal") {
      if (t.prfProbe) {
        if (n.kind !== "assertion" || !Object.hasOwn(n, "assertion") || !Object.hasOwn(n, "prfProbe") || Object.keys(n).length !== 3)
          throw new h("authorization_result_invalid", "authorization result kind is invalid");
        return {
          kind: "assertion",
          assertion: n.assertion,
          prfProbe: _I(n.prfProbe)
        };
      }
      if (n.kind !== "assertion" || !Object.hasOwn(n, "assertion") || Object.keys(n).length !== 2)
        throw new h("authorization_result_invalid", "authorization result kind is invalid");
      return { kind: "assertion", assertion: n.assertion };
    }
    if (t.kind === "standard-upgrade" || t.kind === "standard-upgrade-key") {
      if (t.prfUnlock) {
        if (n.kind !== "standard-upgrade-unlock" || !Object.hasOwn(n, "assertion") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 4)
          throw new h("authorization_result_invalid", "authorization result kind is invalid");
        return {
          kind: "standard-upgrade-unlock",
          assertion: n.assertion,
          prfOutput: Ae(n.prfOutput, "result.prfOutput"),
          prfSalt: Ae(n.prfSalt, "result.prfSalt")
        };
      }
      if (n.kind !== "assertion" || !Object.hasOwn(n, "assertion") || Object.keys(n).length !== 2)
        throw new h("authorization_result_invalid", "authorization result kind is invalid");
      return { kind: "assertion", assertion: n.assertion };
    }
    if (t.kind === "standard-upgrade-key-verify") return zg(n);
    if (t.kind === "passkey-rotate-authorize" || t.kind === "passkey-rotate-verify") {
      if (n.kind !== "passkey-rotate-unlock" || !Object.hasOwn(n, "assertion") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 4)
        throw new h("authorization_result_invalid", "authorization result kind is invalid");
      return {
        kind: "passkey-rotate-unlock",
        assertion: n.assertion,
        prfOutput: Ae(n.prfOutput, "result.prfOutput"),
        prfSalt: Ae(n.prfSalt, "result.prfSalt")
      };
    }
    if (t.kind === "passkey-rotate-create") {
      if (n.kind !== "passkey-rotate-created" || !Object.hasOwn(n, "credentialId") || !Object.hasOwn(n, "registration") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 5 || typeof n.registration != "object" || n.registration === null)
        throw new h("authorization_result_invalid", "authorization result kind is invalid");
      const r = n.prfOutput instanceof Uint8Array ? n.prfOutput : Ae(n.prfOutput, "result.prfOutput"), i = n.prfSalt instanceof Uint8Array ? n.prfSalt : Ae(n.prfSalt, "result.prfSalt");
      return {
        kind: "passkey-rotate-created",
        credentialId: Ae(n.credentialId, "result.credentialId"),
        registration: n.registration,
        prfOutput: r,
        prfSalt: i
      };
    }
    throw new h("authorization_result_invalid", "authorization request kind is invalid");
  }
  return n.kind === "confirmed" ? { kind: "confirmed" } : zg(n);
}
function pn(e, t, n, r = {}) {
  const { onKeepOpen: i, onExpiredWindow: o, knownTarget: a, onPosted: s, onStep2Message: c } = r;
  Ma(t);
  const d = !!i && (!("kind" in e) || e.kind === "passkey-rotate-authorize"), l = "kind" in e && e.kind === "protected-hd-wallet" ? e : void 0, u = "kind" in e && e.kind === "standard-reveal" ? e : void 0, f = "kind" in e && e.kind === "standard-upgrade" ? e : void 0, p = "kind" in e && e.kind === "standard-upgrade-key" ? e : void 0, y = "kind" in e && e.kind === "standard-upgrade-key-verify" ? e : void 0, g = "kind" in e && e.kind === "passkey-rotate-authorize" ? e : void 0, w = "kind" in e && e.kind === "passkey-rotate-create" ? e : void 0, m = "kind" in e && e.kind === "passkey-rotate-verify" ? e : void 0;
  if (l && so(l), u && Yn(u.context), f && Pn(f.context), p && wt(p.context.expiresAt), y && wt(y.context.expiresAt, Date.now(), 33e4), g && Gt(g.context.expiresAt), w && (!Number.isFinite(w.expiresAtMs) || w.expiresAtMs <= Date.now()))
    throw new h("context_expired", "passkey rotation expired", !0);
  m && Gt(m.context.expiresAt);
  const v = n ?? Nx(), x = `avibe-vault-authorization-${v}`;
  return new Promise((b, k) => {
    let R = null, K = !1, H = null, C = null, N = null, W = null, I;
    const A = (B) => {
      if (I && Oh(B)) {
        k(new h("passkey_prf_mismatch", void 0, !1, I.diagnostics));
        return;
      }
      k(B);
    }, _ = (B) => {
      const U = !!(w && w.interactiveStep2), j = !!(m && m.context.mode !== void 0);
      if (!((U || j) && R && !R.closed)) return !1;
      const $ = U ? w.mode ?? "replace" : m.context.mode, M = j ? !0 : B;
      try {
        R.postMessage(
          {
            type: "passkey-rotate-step2-expired",
            build: ue,
            id: v,
            outcome: "unknown",
            flow: $
          },
          window.location.origin
        );
      } catch {
      }
      const D = R, V = {
        id: v,
        target: D,
        isOpen: () => !D.closed,
        dismiss: () => {
          try {
            D.closed || D.postMessage(
              { type: "authorization-dismiss", build: ue, id: v },
              window.location.origin
            );
          } catch {
          }
        }
      };
      return T(() => {
        o?.(V), k(
          new h(
            "passkey_rotate_expired",
            "passkey rotation expired",
            !0,
            void 0,
            typeof M == "boolean" ? { madePasskey: M } : void 0
          )
        );
      }, !0), !0;
    }, S = () => {
      const B = Fe(t);
      B instanceof h && (B.code === "passkey_rotate_expired" || B.code === "context_expired") && _(B.madePasskey) || T(() => A(B));
    }, O = () => T(() => A(new h("authorization_cancelled", "requesting sandbox was unloaded", !0))), z = () => new h("authorization_window_closed", "authorization window was closed", !0), P = (B) => {
      R = B, C = setInterval(() => {
        !B.closed || N || (N = setTimeout(() => T(() => A(z())), 2500));
      }, 500);
    }, E = (B) => {
      if (B.origin !== window.location.origin) return;
      const U = B.data;
      if (!(!U || U.id !== v || !ai(U.build)) && (!R && n && U.type === "authorization-ready" && B.source && (W && clearTimeout(W), W = null, P(B.source)), B.source === R)) {
        if (U.type === "authorization-ready") {
          W && clearTimeout(W), W = null;
          try {
            const j = d && (!("kind" in e) || e.kind === "passkey-rotate-authorize") ? { ...e, keepOpen: !0 } : e;
            R?.postMessage(
              {
                type: "authorization-request",
                build: ue,
                id: v,
                request: f8(j)
              },
              window.location.origin
            ), s?.();
          } catch (j) {
            T(() => k(j));
          }
        } else if (U.type === "authorization-approved")
          try {
            const j = w8(U.result, e);
            if (d && i) {
              const $ = R, M = {
                id: v,
                target: $,
                isOpen: () => !$.closed,
                dismiss: () => {
                  try {
                    $.closed || $.postMessage({ type: "authorization-dismiss", build: ue, id: v }, window.location.origin);
                  } catch {
                  }
                }
              };
              T(() => {
                i(M), b(j);
              }, !0);
            } else T(() => b(j));
          } catch (j) {
            T(() => k(j));
          }
        else if (U.type === "authorization-unlock-mismatch")
          !("kind" in e) && e.passkey === "unlock" && (I = { diagnostics: Go(U.diagnostics) });
        else if (U.type === "authorization-error") {
          if (U.code === "passkey_rotate_expired" && R && !R.closed && (w && w.interactiveStep2 || m && m.context.mode !== void 0)) {
            const $ = R, M = {
              id: v,
              target: $,
              isOpen: () => !$.closed,
              dismiss: () => {
                try {
                  $.closed || $.postMessage(
                    { type: "authorization-dismiss", build: ue, id: v },
                    window.location.origin
                  );
                } catch {
                }
              }
            };
            T(() => {
              o?.(M), k(
                new h(
                  "passkey_rotate_expired",
                  U.message,
                  !!U.retryable,
                  U.diagnostics,
                  typeof U.madePasskey == "boolean" ? { madePasskey: U.madePasskey } : void 0
                )
              );
            }, !0);
            return;
          }
          T(
            () => A(
              new h(
                U.code,
                U.message,
                !!U.retryable,
                U.diagnostics,
                typeof U.madePasskey == "boolean" ? { madePasskey: U.madePasskey } : void 0
              )
            )
          );
        } else if (U.type === "passkey-rotate-step2-created-notice" || U.type === "passkey-rotate-step2-attempt" || U.type === "passkey-rotate-step2-error" || U.type === "passkey-rotate-step2-confirm-legacy-apple" || U.type === "passkey-rotate-step2-revoke") {
          if (!c) {
            U.type === "passkey-rotate-step2-attempt" && (U.prfOutput instanceof Uint8Array && U.prfOutput.fill(0), U.prfSalt instanceof Uint8Array && U.prfSalt.fill(0));
            return;
          }
          const j = () => {
            if (!R) return;
            const $ = R;
            return {
              id: v,
              target: $,
              isOpen: () => !$.closed,
              dismiss: () => {
                try {
                  $.closed || $.postMessage(
                    { type: "authorization-dismiss", build: ue, id: v },
                    window.location.origin
                  );
                } catch {
                }
              }
            };
          };
          c(U, {
            post: ($) => {
              try {
                R && !R.closed && R.postMessage({ ...$, build: ue }, window.location.origin);
              } catch {
              }
            },
            resolve: ($, M = !1) => {
              const D = M ? j() : void 0;
              T(() => {
                D && i && i(D), b($);
              }, M);
            },
            reject: ($, M = !1) => {
              const D = M ? j() : void 0;
              T(() => {
                D && o && o(D), k($);
              }, M);
            },
            getHandle: j
          });
        }
      }
    }, T = (B, U = !1) => {
      if (!K) {
        K = !0, H && clearTimeout(H), C && clearInterval(C), N && clearTimeout(N), W && clearTimeout(W), window.removeEventListener("message", E), window.removeEventListener("pagehide", O), t?.removeEventListener("abort", S);
        try {
          !U && R && !R.closed && R.close();
        } catch {
        }
        B();
      }
    };
    if (window.addEventListener("message", E), window.addEventListener("pagehide", O, { once: !0 }), n && a) {
      if (a.closed) {
        T(() => k(z()));
        return;
      }
      P(a), W = setTimeout(() => T(() => k(z())), Rg);
    } else if (n)
      W = setTimeout(() => T(() => k(z())), Rg);
    else {
      const B = window.open(h8(v), x, "popup,width=520,height=760");
      if (!B) {
        T(() => k(new h("authorization_popup_blocked", "authorization window was blocked", !0)));
        return;
      }
      B.focus(), P(B);
    }
    if (H = setTimeout(
      () => {
        _() || T(
          () => A(new h("authorization_window_timeout", "authorization window timed out", !0))
        );
      },
      l ? so(l) : u ? Math.min(Ln, Yn(u.context)) : f ? Math.min(Ln, Pn(f.context)) : p ? Math.min(Ln, wt(p.context.expiresAt)) : y ? Math.min(Ln, wt(y.context.expiresAt, Date.now(), 33e4)) : g ? Math.min(Ln, Gt(g.context.expiresAt)) : w ? Math.min(Ln, Math.max(1, w.expiresAtMs - Date.now())) : m ? Math.min(Ln, Gt(m.context.expiresAt)) : Ln
    ), t) {
      if (t.aborted) {
        S();
        return;
      }
      t.addEventListener("abort", S, { once: !0 });
    }
  });
}
function g8(e) {
  return e === 0 ? "context.oneTime" : e % 60 === 0 ? Ve("context.minutes", { count: e / 60 }) : Ve("context.seconds", { count: e });
}
function Rs(e, t, n = "access") {
  const r = [];
  e.sessionLabel && r.push({ label: "context.session", value: Oe(e.sessionLabel) }), e.command && r.push({ label: "context.command", value: Oe(e.command), variant: "command" }), e.egress && r.push({ label: n === "sign" ? "context.signReturns" : "context.egress", value: Oe(e.egress) });
  const i = [
    ...e.source?.env?.map((o) => Oe(`${ne(n === "sign" ? "context.sourceRequestedName" : "context.sourceEnv")}: ${o}`)) ?? [],
    ...e.source?.tags?.map((o) => Oe(`${ne("context.sourceTag")}: ${o}`)) ?? [],
    ...e.source?.skills?.map((o) => Oe(`${ne("context.sourceSkill")}: ${o}`)) ?? []
  ];
  return i.length > 0 && r.push({ label: "context.source", values: i, variant: "chips" }), t?.agentFingerprint && r.push({ label: "context.agent", value: Oe(t.agentFingerprint), variant: "mono" }), t?.grantId && r.push({ label: "context.grant", value: Oe(t.grantId), variant: "mono" }), e.grantTtlSeconds !== void 0 && r.push({ label: "context.agentAccess", value: g8(e.grantTtlSeconds) }), r.push({
    label: "context.secrets",
    values: e.secrets.map(
      (o) => Oe(`${o.name} · ${ne(o.kind === "static" ? "context.kindStatic" : "context.kindKeypair")}`)
    ),
    variant: "chips",
    tone: "warning"
  }), { rows: r };
}
function Rh(e) {
  return e instanceof h && e.code === "authorization_window_closed";
}
async function m8(e, t, n, r) {
  let i = !1;
  const o = () => {
    i = !0, r();
  }, a = (s) => i && (s instanceof h && (s.code === "authorization_window_closed" || s.code === "authorization_window_timeout") || s instanceof Error && s.message === "operation-superseded");
  if (!(t?.isOpen() && await Ct(async (c) => {
    const d = On([c, n]);
    try {
      return await pn(e, d.signal, t.id, { knownTarget: t.target, onPosted: o }), !0;
    } catch (l) {
      if (a(l)) return !0;
      if (i || !Rh(l)) throw l;
      return !1;
    } finally {
      d.cleanup();
    }
  })))
    try {
      await Ct(async (s) => {
        const c = On([s, n]);
        try {
          await Ge(
            { title: "reveal.openWindowTitle", subtitle: Oe(e.name), body: e.rows.length === 1 ? "reveal.openWindowBodyOne" : "reveal.openWindowBody", confirmLabel: "reveal.openWindow" },
            c.signal,
            void 0,
            async () => {
              try {
                await pn(e, c.signal, void 0, { onPosted: o });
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
function b8(e) {
  return e instanceof Error && e.message === "vault-locked";
}
function v8(e) {
  return e instanceof Error && e.message === "vault-operation-aborted";
}
function Mx(e, t) {
  return b8(e) ? !0 : v8(e) && un(t).state === "locked";
}
async function k8(e, t = xt(), n) {
  await sf({ wrapMeta: e, currentRpId: Je(), policy: t, abortSignal: n });
}
async function x8(e, t = xt()) {
  await Ct((n) => k8(e, t, n));
}
async function Bh(e) {
  let t;
  try {
    return await Tl({
      ...e,
      passkey: "unlock",
      ...e.abortSignal ? { onUnlocked: (n) => {
        t = n, e.onUnlocked?.(n);
      } } : {}
    });
  } catch (n) {
    throw e.abortSignal ? (t?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), t?.release()) : un(e.wrapMeta).state === "unlocked" && jt({ broadcast: !0, reason: "manual-lock" }), n;
  } finally {
    e.onUnlocked || t?.release();
  }
}
async function _8(e, t) {
  if (un(e).state !== "unlocked") {
    if (!e) throw new Error("vault-locked");
    await x8(e);
  }
  return await uo(t, { renewOnSuccess: !0, ...e ? { expectedWrapMeta: e } : {} });
}
async function Dx(e) {
  const t = un(e.bindRoot ? void 0 : e.wrapMeta).state, n = xt(), r = Xk({ tier: e.tier, vaultState: t, policy: n });
  let i = !1, o, a, s;
  const c = async () => {
    const u = e.bindRoot ? ba(e.wrapMeta) : void 0;
    try {
      const f = await Bh({
        ...e.lockedPrompt,
        wrapMeta: e.wrapMeta,
        policy: n,
        ...e.preferredCredentialId !== void 0 ? { preferredCredentialId: e.preferredCredentialId } : {},
        ...e.uiContext !== void 0 ? { uiContext: e.uiContext } : {},
        ...u ? { abortSignal: u.signal, onUnlocked: (p) => {
          o = p;
        } } : {},
        ...e.keepOpen ? { keepOpen: e.keepOpen } : {},
        parentSurface: e.parentSurface,
        authorizationWindow: e.authorizationWindow
      });
      f.driftedCopyIndices && f.driftedCopyIndices.length > 0 && (a = f.driftedCopyIndices), f.driftedDiagnostics && f.driftedDiagnostics.length > 0 && (s = f.driftedDiagnostics), i = !0;
    } finally {
      u?.release();
    }
  }, d = (u) => ({
    ...u,
    ...a && a.length > 0 ? { driftedCopyIndices: a } : {},
    ...s && s.length > 0 ? { driftedDiagnostics: s } : {}
  }), l = async (u, f = !1) => {
    let p = !1;
    try {
      o?.assertCurrent();
      const y = await uo(
        async (g, w, m) => {
          const v = await e.buildPrompt(g, w, m);
          return r.confirm && !f && (await Tl({
            ...v,
            wrapMeta: w,
            passkey: u,
            abortSignal: m.signal,
            ...e.keepOpen ? { keepOpen: e.keepOpen } : {},
            parentSurface: e.parentSurface,
            authorizationWindow: e.authorizationWindow
          }), m.assertCurrent()), e.operation(g, w, m);
        },
        {
          renewOnSuccess: r.renewOnSuccess,
          beforeSuccess: e.beforeSuccess,
          ...e.bindRoot ? { expectedWrapMeta: e.wrapMeta } : {}
        }
      );
      return p = !0, y;
    } catch (y) {
      throw !e.bindRoot && i && !p && un().state === "unlocked" && jt({ broadcast: !0, reason: "manual-lock" }), y;
    }
  };
  try {
    return r.passkey === "unlock" ? (await c(), d(await l("none", !0))) : d(await l(r.passkey === "uv" ? "uv" : "none"));
  } catch (u) {
    if (!e.bindRoot && r.passkey !== "unlock" && Mx(u, e.wrapMeta))
      return await c(), d(await l("none", !0));
    throw e.bindRoot && o?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), u;
  } finally {
    o?.release();
  }
}
function De(e, t) {
  if (e instanceof h) return e;
  if (kr(e)) return new h("passkey_cancelled", "passkey-cancelled", !0);
  const n = e instanceof Error ? e.message : t;
  switch (n) {
    case "passkey-cancelled":
      return new h("passkey_cancelled", n, !0);
    case "passkey-prf-unavailable":
      return new h("passkey_prf_unavailable", n);
    case "passkey-not-configured":
      return new h("passkey_not_configured", n);
    case "passkey-multiple-not-supported":
      return new h("passkey_multiple_not_supported", n);
    case "passkey-prf-salt-mismatch":
      return new h("passkey_prf_salt_mismatch", n);
    case "passkey-preferred-credential-not-found":
      return new h("passkey_preferred_credential_not_found", n);
    case "vault-operation-aborted":
      return new h("vault_operation_aborted", n, !0);
    default:
      return new h(t, n);
  }
}
function S8(e) {
  return Q(new TextEncoder().encode(JSON.stringify(e))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function A8(e) {
  return Lx(JSON.parse(new TextDecoder().decode(q(e))));
}
function E8(e, t) {
  return Zg("setup", e, zx(), { req: S8(t) });
}
function Iu(e) {
  const t = fn(e);
  return {
    credentialId: Ae(t.credentialId, "credentialId"),
    ...t.authzRegistration !== void 0 ? { authzRegistration: t.authzRegistration } : {}
  };
}
function Ol(e) {
  return `${YR}${e}`;
}
function Rl(e) {
  return `${XR}${e}`;
}
function Hg(e) {
  try {
    localStorage.removeItem(Ol(e)), localStorage.removeItem(Rl(e));
  } catch {
  }
}
function I8(e, t) {
  try {
    localStorage.setItem(Ol(e), JSON.stringify({ build: ue, result: t })), localStorage.removeItem(Rl(e));
  } catch {
  }
}
function P8(e, t) {
  try {
    localStorage.setItem(
      Rl(e),
      JSON.stringify({ build: ue, code: t.code, message: t.message, retryable: t.retryable })
    ), localStorage.removeItem(Ol(e));
  } catch {
  }
}
function Fx(e) {
  if (window.self === window.top)
    return Bp({
      rpId: Je(),
      vaultUserHandle: e.vaultUserHandle,
      displayName: e.displayName,
      authzCreationOptions: e.authzCreationOptions
    });
  const t = Nx(), n = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${$x}${t}`);
  let r = null;
  return Hg(t), new Promise((i, o) => {
    let a = !1, s = null, c = null, d = null;
    const l = () => u(() => o(new h("setup_window_closed", "requesting sandbox was unloaded", !0))), u = (g) => {
      if (!a) {
        a = !0, s && clearTimeout(s), c && clearInterval(c), d && clearTimeout(d), window.removeEventListener("visibilitychange", p), window.removeEventListener("focus", p), window.removeEventListener("storage", p), window.removeEventListener("message", y), window.removeEventListener("pagehide", l), n?.close(), Hg(t);
        try {
          r?.close();
        } catch {
        }
        g();
      }
    }, f = () => {
      let g = null, w = null;
      try {
        g = localStorage.getItem(Ol(t)), w = localStorage.getItem(Rl(t));
      } catch {
        return !1;
      }
      if (g) {
        try {
          const m = fn(JSON.parse(g));
          if (!ai(m.build)) throw new h("sandbox_build_mismatch");
          const v = Iu(m.result);
          u(() => i(v));
        } catch (m) {
          const v = m instanceof Error ? m.message : "stored setup result is invalid";
          u(() => o(new h("setup_storage_invalid", v)));
        }
        return !0;
      }
      if (w) {
        try {
          const m = fn(JSON.parse(w));
          if (!ai(m.build)) throw new h("sandbox_build_mismatch");
          u(
            () => o(new h(Ae(m.code, "code"), Hx(m.message, "message"), !!m.retryable))
          );
        } catch (m) {
          const v = m instanceof Error ? m.message : "stored setup error is invalid";
          u(() => o(new h("setup_storage_invalid", v)));
        }
        return !0;
      }
      return !1;
    }, p = () => {
      f();
    }, y = (g) => {
      if (g.origin !== window.location.origin || g.source !== r) return;
      const w = g.data;
      !w || w.id !== t || !ai(w.build) || (w.type === "setup-created" ? u(() => i(Iu(w.result))) : w.type === "setup-error" && u(() => o(new h(w.code, w.message, !!w.retryable))));
    };
    if (s = setTimeout(() => {
      f() || u(() => o(new h("setup_window_timeout", "setup window timed out", !0)));
    }, JR), c = setInterval(() => {
      !r?.closed || d || f() || (d = setTimeout(() => {
        f() || u(() => o(new h("setup_window_closed", "setup window was closed", !0)));
      }, 2500));
    }, 500), n && (n.onmessage = (g) => {
      const w = g.data;
      !w || w.id !== t || !ai(w.build) || (w.type === "setup-created" ? u(() => i(Iu(w.result))) : w.type === "setup-error" && u(() => o(new h(w.code, w.message, !!w.retryable))));
    }), window.addEventListener("visibilitychange", p), window.addEventListener("focus", p), window.addEventListener("storage", p), window.addEventListener("message", y), window.addEventListener("pagehide", l, { once: !0 }), r = window.open(E8(t, e), "avibe-vault-setup", "popup,width=440,height=620"), !r) {
      u(() => o(new h("setup_popup_blocked", "setup window was blocked", !0)));
      return;
    }
    r.focus();
  });
}
function Fe(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function Ma(e) {
  if (e?.aborted) throw Fe(e);
}
function Kh() {
  const e = window.navigator ?? globalThis.navigator;
  return e ? /iP(?:hone|ad|od)/.test(e.userAgent) || e.platform === "MacIntel" && e.maxTouchPoints > 1 : !1;
}
function Lg(e) {
  return Kh() && Mv(e);
}
async function jx(e, t, n, r, i = xt()) {
  const o = ju();
  let a, s;
  try {
    Ma(r), a = (await ia([{ credentialId: n.credentialId, prfSalt: o }], t, r)).prfOutput, Ma(r), s = ys();
    const d = await hp(s, [{ kind: "passkey", prfOutput: a, prfSalt: o, credentialId: n.credentialId }]);
    Ma(r);
    let l = gs(d, {
      rpId: t,
      vaultUserHandle: e.vaultUserHandle
    });
    e.rootMetadata && (l = ta(l, await ea(s, e.rootMetadata, l)), Ma(r));
    const u = Pv({
      vmk: s,
      wrapMeta: l,
      freshSetup: !e.existingProtectedVault,
      scopeId: dI(e.vaultUserHandle),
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
function C8(e, t, n) {
  return Ct((r) => {
    const i = mn(
      "setup.title",
      "setup.subtitle",
      "setup.iframeBody"
    ), o = It("setup.createPasskey"), a = zd("setup.ready");
    return we(i.card, o), we(i.card, a), new Promise((s, c) => {
      let d = !1, l = "create", u = null, f = e.registrationSurface === "top-level";
      const p = (k) => {
        d || (d = !0, r.removeEventListener("abort", w), vl(), k());
      }, y = (k) => {
        p(() => c(k));
      }, g = (k) => {
        d || (l = "create", u = null, ae(o, "setup.createPasskey"), o.disabled = !1, ae(a, k));
      }, w = () => {
        y(Fe(r));
      }, m = (k) => {
        if (k instanceof h && k.code === "setup_popup_blocked") {
          g("setup.popupBlocked");
          return;
        }
        y(k);
      }, v = () => {
        f = !0, o.disabled = !0, ae(a, "setup.popupPrompt");
        let k;
        try {
          k = Fx(e);
        } catch (R) {
          m(R);
          return;
        }
        k.then(
          (R) => {
            d || (u = R, l = "finish", ae(o, "setup.finish"), o.disabled = !1, ae(a, "setup.createdFinish"));
          },
          (R) => {
            m(R);
          }
        );
      }, x = (k) => {
        o.disabled = !0, ae(a, "setup.passkeyPrompt"), jx(e, t, k, r, n).then(
          (R) => p(() => s(R)),
          (R) => y(R)
        );
      }, b = () => {
        o.disabled = !0, ae(a, "setup.passkeyPrompt");
        let k;
        try {
          k = Bp({
            rpId: t,
            vaultUserHandle: e.vaultUserHandle,
            displayName: e.displayName,
            authzCreationOptions: e.authzCreationOptions
          });
        } catch (R) {
          if (Lg(R)) {
            v();
            return;
          }
          y(R);
          return;
        }
        k.then(
          (R) => x(R),
          (R) => {
            if (Lg(R)) {
              v();
              return;
            }
            y(R);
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
async function T8(e) {
  const t = Lx(e);
  try {
    const n = Je(), r = t.policy ?? xt(), i = window.self !== window.top ? await C8(t, n, r) : await jx(t, n, await Fx(t), void 0, r), o = t.policy ? Ap(r) : xt();
    return { ...i, policy: o };
  } catch (n) {
    throw De(n, "setup_failed");
  }
}
function Jd(e, t, n) {
  const r = e?.keys;
  if (!r || r.length === 0) return {};
  const i = t.find((o) => o.copyIndex === n)?.entry.credentialId;
  if (i) {
    let o;
    try {
      o = q(i);
    } catch {
    }
    if (o) {
      const a = r.find((s) => {
        if (!s.credentialId) return !1;
        try {
          return oe(q(s.credentialId), o);
        } catch {
          return !1;
        }
      });
      if (a) return a;
    }
  }
  return r[n] ?? {};
}
async function O8(e) {
  const t = s8(e);
  try {
    const n = Je(), r = t.policy ?? xt(), i = await Ct(async (a) => {
      if (!t.uiContext) {
        let x;
        if (await Ge(
          {
            title: "unlock.sessionTitle",
            subtitle: Ve("unlock.sessionSubtitle", {
              minutes: r.windowSeconds / 60
            }),
            body: "unlock.sessionBody",
            confirmLabel: "common.continue"
          },
          a,
          void 0,
          async () => {
            x = await sf({
              wrapMeta: t.wrapMeta,
              currentRpId: n,
              abortSignal: a,
              policy: r,
              ...t.preferredCredentialId ? { preferredCredentialId: t.preferredCredentialId } : {}
            });
          }
        ), !x) throw new Error("vault unlock did not complete");
        return x;
      }
      const s = Me(t.wrapMeta).copies.length, c = yp(t.wrapMeta), d = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Map();
      let u = !1, f, p = t.preferredCredentialId, y = { kind: "initial" };
      const g = t.uiContext.subject ?? ne("passkeyRotate.vault"), w = new AbortController(), m = setTimeout(
        () => w.abort(new h("authorization_window_timeout", "authorization window timed out", !0)),
        Ln
      ), v = On([a, w.signal]);
      try {
        for (; !v.signal.aborted; ) {
          let x, b;
          const k = y.kind === "initial" ? {
            title: "unlock.sessionTitle",
            subtitle: Ve("unlock.sessionSubtitle", { minutes: r.windowSeconds / 60 }),
            body: "unlock.sessionBody",
            confirmLabel: "common.continue"
          } : y.kind === "open-with-other" ? p0({
            subject: g,
            failedKey: Jd(t.uiContext, c, y.failedIndex),
            otherKey: Jd(t.uiContext, c, y.otherIndex)
          }) : h0({ subject: g, only: y.only });
          try {
            await Ge(k, v.signal, void 0, async () => {
              try {
                x = await sf({
                  wrapMeta: t.wrapMeta,
                  currentRpId: n,
                  abortSignal: v.signal,
                  policy: r,
                  ...p ? { preferredCredentialId: p } : {}
                });
              } catch (R) {
                if (kr(R) || R instanceof Error && R.message === "passkey-cancelled") {
                  if (y.kind !== "initial") {
                    b = y;
                    return;
                  }
                  throw R;
                }
                if (R instanceof h && R.code === "passkey_prf_mismatch") {
                  const K = R.diagnostics?.copy_index ?? (s === 1 ? 0 : void 0);
                  if (K === void 0) throw R;
                  const H = Go(R.diagnostics);
                  u = !0, f = H, H && l.set(K, H), d.add(K);
                  const C = c.find(
                    (N) => N.copyIndex !== K && !d.has(N.copyIndex)
                  );
                  C ? (p = C.entry.credentialId, b = { kind: "open-with-other", failedIndex: K, otherIndex: C.copyIndex }) : (p = void 0, b = { kind: "nothing-opens", only: s <= 1 });
                  return;
                }
                throw R;
              }
            });
          } catch (R) {
            throw u && Oh(R) ? new h("passkey_prf_mismatch", void 0, !1, f) : R;
          }
          if (x) {
            d.delete(x.copyIndex);
            const R = Array.from(d).sort((H, C) => H - C), K = Th(l);
            return {
              ...x,
              ...R.length > 0 ? { driftedCopyIndices: R } : {},
              ...K.length > 0 ? { driftedDiagnostics: K } : {}
            };
          }
          if (b) {
            y = b;
            continue;
          }
          throw new Error("vault unlock did not complete");
        }
        throw u ? new h("passkey_prf_mismatch", void 0, !1, f) : w.signal.aborted ? new h("authorization_window_timeout", "authorization window timed out", !0) : new Error("vault-operation-aborted");
      } finally {
        clearTimeout(m), v.cleanup();
      }
    }), o = t.policy ? Ap(r) : xt();
    return { ...i, policy: o };
  } catch (n) {
    throw De(n, "unlock_failed");
  }
}
async function R8(e) {
  const t = XP(e);
  t.wrapMeta && Pp(t.wrapMeta);
  try {
    if (t.kind === "static" && !xt().parentValueSealAllowed)
      throw new h("parent_value_seal_disabled", "parent-value sealing is disabled by policy");
    return await _8(t.wrapMeta, async (n, r) => ({ ...t.kind === "static" ? await D3({ name: t.name, value: t.value, vmk: n, wrapMeta: r }) : await F3({ name: t.name, curve: t.curve, vmk: n, wrapMeta: r }), establishingVmk: Zu() }));
  } catch (n) {
    throw De(n, "seal_failed");
  }
}
async function B8(e, t) {
  try {
    const n = Rx(e), r = t.takeAuthorizationWindow();
    if (!r) throw new h("invalid_payload", "sealHdWallet requires a parent-opened authorization window");
    const i = ba(n.wrapMeta, { surviveAutoLock: !0 });
    let o = !1;
    const a = { ...n, kind: "protected-hd-wallet", deadlineAt: Date.now() + Ox };
    try {
      const s = await Ct(async (c) => {
        const d = On([c, i.signal]);
        try {
          i.assertCurrent();
          const l = await pn(a, d.signal, r);
          i.assertCurrent();
          const u = Yd(l, a);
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
    throw De(n, "seal_hd_failed");
  }
}
async function K8(e, t) {
  const n = Ch(e), r = kR(n.cleanPayload);
  let i, o = !1;
  try {
    const a = r.items.map((f) => {
      const p = Ut(f.material.envelope);
      if (!fh(p.recordMetadata)) throw new Error("only static protected records can be revealed as plaintext");
      return zp({ context: f.context, expectedPurpose: "reveal", secret: { name: f.material.name, kind: "static" } }), { item: f, ...p };
    }), s = a[0].vmkWrapMeta;
    if (a.some((f) => f.vmkWrapMeta !== s)) throw new h("invalid_payload", "reveal items must share one VMK context");
    const c = r.items.map((f) => f.context), d = (f) => {
      const { secrets: p, ...y } = f.display;
      return se(y);
    };
    if (c.some((f) => d(f) !== d(c[0])))
      throw new h("invalid_payload", "reveal items must share one request display");
    const l = { ...c[0].display, secrets: c.flatMap((f) => f.display.secrets) }, u = (f) => {
      for (const p of r.items)
        Rd({ context: p.context, rootMetadata: f, expectedPurpose: "reveal" }), Ix(p);
    };
    return await Dx({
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
        subtitle: Oe(r.secret),
        body: r.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: Rs(l),
        label: "common.continue"
      },
      buildPrompt: async (f, p) => (u(await ir(p, f)), aa(c), {
        title: r.items.length > 1 ? "reveal.showSecretTitle" : "reveal.showConfirmTitle",
        subtitle: Oe(r.secret),
        body: r.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: Rs(l),
        challenge: await Kg(c.map((y) => ml(y)).join(`
`)),
        label: "common.continue"
      }),
      operation: async (f, p, y) => {
        const g = await ir(p, f);
        y.assertCurrent(), u(g), aa(c);
        const w = [];
        try {
          for (const k of a)
            w.push(await an(k.sealed, f, Bn(k.item.material.name, k.recordMetadata))), y.assertCurrent();
          u(g), await ks(c), y.assertCurrent(), u(g);
          const m = i;
          i = void 0;
          const v = xt().strictApprovals, x = [];
          for (const [k, R] of a.entries()) {
            const K = R.item.field ?? r.defaultFieldLabel;
            x.push({
              ...K !== void 0 ? { label: K } : {},
              value: new TextDecoder().decode(w[k]),
              ...R.item.fieldType !== void 0 ? { fieldType: R.item.fieldType } : {},
              ...v ? { copyChallenge: await Kg(`reveal-copy:${R.item.context.requestId}:${R.item.material.name}`) } : {}
            });
          }
          const b = un().expiresAt;
          await m8({ kind: "protected-display", name: r.secret, rows: x, wrapMeta: p, ...b !== void 0 ? { notAfter: b } : {} }, m, y.signal, () => {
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
    throw De(a, "reveal_failed");
  } finally {
    i?.dismiss();
  }
}
async function $8(e, t) {
  try {
    const n = Ch(e), r = R3(n.cleanPayload), { request: i, unpacked: { vmkWrapMeta: o } } = r, a = (s) => {
      const c = i.context.display.sessionLabel;
      if (!s.review && s.display === void 0) throw new h("invalid_payload", "signing request has no reviewable content");
      return {
        title: "sign.title",
        subtitle: Oe(i.material.name),
        ...s.review ? { review: s.review, ...c ? { reviewSession: c } : {} } : { body: Oe(s.display ?? "") },
        details: Rs(i.context.display, void 0, "sign"),
        label: "sign.confirm"
      };
    };
    if (r.hd || _i(i.signingContext)) {
      const s = !xt().strictApprovals;
      let c, d, l, u;
      try {
        if (un().state !== "unlocked") {
          const p = ba(o);
          try {
            const y = await Bh({
              title: r.hd ? "hd.unlockTitle" : "unlock.sessionTitle",
              subtitle: Oe(i.material.name),
              body: s ? r.hd ? "hd.unlockBody" : "sign.unlockBody" : r.hd ? "hd.unlockBodyStrict" : "unlock.sessionBody",
              label: "common.continue",
              wrapMeta: o,
              policy: xt(),
              abortSignal: p.signal,
              ...n.preferredCredentialId !== void 0 ? { preferredCredentialId: n.preferredCredentialId } : {},
              ...n.uiContext !== void 0 ? { uiContext: n.uiContext } : {},
              onUnlocked: (g) => {
                c = g;
              },
              ...s ? { keepOpen: (g) => {
                d = g;
              } } : {},
              parentSurface: t.latestSurface,
              authorizationWindow: t.takeAuthorizationWindow
            });
            y.driftedCopyIndices && y.driftedCopyIndices.length > 0 && (l = y.driftedCopyIndices), y.driftedDiagnostics && y.driftedDiagnostics.length > 0 && (u = y.driftedDiagnostics);
          } finally {
            p.release();
          }
        }
        return c?.assertCurrent(), {
          ...await uo(async (p, y, g) => {
            const w = await rg(r, p, y);
            g.assertCurrent();
            const m = s && c !== void 0 && d !== void 0, v = d;
            return d = void 0, await Tl({
              ...a(w),
              wrapMeta: y,
              ...m && v ? { passkey: "none", keptWindow: v } : { passkey: "uv", challenge: new Uint8Array(r.challenge), authorizationWindow: t.takeAuthorizationWindow },
              abortSignal: g.signal,
              parentSurface: t.latestSurface
            }), m && c.assertCurrent(), g.assertCurrent(), ig(r, p, y, g.assertCurrent);
          }, { renewOnSuccess: !1, expectedWrapMeta: o, beforeSuccess: () => ks([i.context]) }),
          ...l && l.length > 0 ? { driftedCopyIndices: l } : {},
          ...u && u.length > 0 ? { driftedDiagnostics: u } : {}
        };
      } catch (f) {
        throw c?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), f;
      } finally {
        d?.dismiss(), c?.release();
      }
    }
    return await Dx({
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
        ...a(await rg(r, s, c)),
        challenge: new Uint8Array(r.challenge)
      }),
      operation: (s, c) => ig(r, s, c),
      beforeSuccess: () => ks([i.context])
    });
  } catch (n) {
    throw De(n, "sign_failed");
  }
}
async function U8(e, t) {
  const n = Ch(e), r = c8(n.cleanPayload);
  try {
    const o = Ut(r.items[0].material.envelope).vmkWrapMeta;
    for (const w of r.items) {
      const m = Ut(w.material.envelope);
      if (m.vmkWrapMeta !== o) throw new h("invalid_payload", "approveRelease items must share one VMK context");
      if (!fh(m.recordMetadata)) throw new h("invalid_payload", "approveRelease only supports static protected records");
    }
    const a = Jk(r.items), s = un(o).state, c = xt(), d = Xk({ tier: "R2", vaultState: s, policy: c });
    let l = !1, u, f;
    const p = async () => {
      const w = await Bh({
        title: "release.title",
        subtitle: Ve("release.subtitle", { count: r.items.length }),
        details: Rs(a.display, a.recipient),
        label: "release.confirm",
        wrapMeta: o,
        policy: c,
        ...n.preferredCredentialId !== void 0 ? { preferredCredentialId: n.preferredCredentialId } : {},
        ...n.uiContext !== void 0 ? { uiContext: n.uiContext } : {},
        parentSurface: t.latestSurface,
        authorizationWindow: t.takeAuthorizationWindow
      });
      w.driftedCopyIndices && w.driftedCopyIndices.length > 0 && (u = w.driftedCopyIndices), w.driftedDiagnostics && w.driftedDiagnostics.length > 0 && (f = w.driftedDiagnostics), l = !0;
    }, y = (w) => ({
      ...w,
      ...u && u.length > 0 ? { driftedCopyIndices: u } : {},
      ...f && f.length > 0 ? { driftedDiagnostics: f } : {}
    }), g = async (w, m = !1) => {
      let v = !1, x;
      try {
        const b = await uo(
          async (k, R, K) => {
            const H = await V3({
              items: r.items,
              vmk: k,
              wrapMeta: R,
              consumeReplayIds: !1,
              onApprovalAccepted: (C) => {
                x = C;
              },
              confirm: (C) => !d.confirm || m ? Promise.resolve() : Tl({
                title: "release.title",
                subtitle: Ve("release.subtitle", { count: r.items.length }),
                details: Rs(C.display, C.recipient),
                challenge: C.challenge,
                label: "release.confirm",
                wrapMeta: R,
                passkey: w,
                abortSignal: K.signal,
                parentSurface: t.latestSurface,
                authorizationWindow: t.takeAuthorizationWindow
              }).then(() => {
              })
            });
            return K.assertCurrent(), H;
          },
          {
            renewOnSuccess: d.renewOnSuccess,
            beforeSuccess: () => ks(r.items.map((k) => k.context), x)
          }
        );
        return v = !0, b;
      } catch (b) {
        throw l && !v && un().state === "unlocked" && jt({ broadcast: !0, reason: "manual-lock" }), b;
      }
    };
    try {
      return d.passkey === "unlock" ? (await p(), y(await g("none", !0))) : y(await g(d.passkey === "uv" ? "uv" : "none"));
    } catch (w) {
      if (d.passkey !== "unlock" && Mx(w, o))
        return await p(), y(await g("none", !0));
      throw w;
    }
  } catch (i) {
    throw De(i, "approve_release_failed");
  }
}
async function z8(e, t, n) {
  let r, i;
  if (await Ct(async (o) => {
    hi(e);
    const a = {
      kind: "signing-policy-downgrade",
      context: e,
      ...n ? { prfProbe: n } : {}
    }, s = async (l) => {
      hi(e);
      const u = await pn(a, o, l);
      if (u.kind !== "assertion") throw new h("authorization_result_invalid", "policy assertion is missing");
      if (r = kf(u.assertion, e), n) {
        if (!u.prfProbe) throw new h("authorization_result_invalid", "policy prfProbe result is missing");
        i = u.prfProbe;
      }
    }, c = t.takeAuthorizationWindow();
    if (c) {
      await s(c);
      return;
    }
    hi(e);
    const d = jv(e);
    await Ge(
      d,
      o,
      (l) => kt({
        uiShowPending: vt,
        parentSurface: () => t.latestSurface(),
        visibilityTarget: l,
        requireParentSurface: !0
      }),
      () => s()
    );
  }), !r) throw new h("authorization_result_invalid", "policy assertion is missing");
  return { assertion: kf(r, e), ...i ? { prfProbe: i } : {} };
}
async function H8(e, t) {
  try {
    const { context: n, prfProbe: r } = J3(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), { assertion: i, prfProbe: o } = await z8(n, t, r);
    return { challengeId: n.challengeId, assertion: i, ...o ? { prfProbe: o } : {} };
  } catch (n) {
    throw De(n, "policy_authorization_failed");
  }
}
async function L8(e, t, n) {
  let r, i;
  if (await Ct(async (o) => {
    Yn(e);
    const a = {
      kind: "standard-reveal",
      context: e,
      ...n ? { prfProbe: n } : {}
    }, s = async (l) => {
      Yn(e);
      const u = await pn(a, o, l);
      if (u.kind !== "assertion") throw new h("authorization_result_invalid", "standard reveal assertion is missing");
      if (r = xf(u.assertion, e), n) {
        if (!u.prfProbe) throw new h("authorization_result_invalid", "standard reveal prfProbe result is missing");
        i = u.prfProbe;
      }
    }, c = t.takeAuthorizationWindow();
    if (c) {
      await s(c);
      return;
    }
    Yn(e);
    const d = Gv(e);
    await Ge(
      d,
      o,
      (l) => kt({
        uiShowPending: vt,
        parentSurface: () => t.latestSurface(),
        visibilityTarget: l,
        requireParentSurface: !0
      }),
      () => s()
    );
  }), !r) throw new h("authorization_result_invalid", "standard reveal assertion is missing");
  return { assertion: xf(r, e), ...i ? { prfProbe: i } : {} };
}
async function N8(e, t) {
  try {
    const { context: n, prfProbe: r } = sO(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), { assertion: i, prfProbe: o } = await L8(n, t, r);
    return { challengeId: n.challengeId, assertion: i, ...o ? { prfProbe: o } : {} };
  } catch (n) {
    throw De(n, "standard_reveal_authorization_failed");
  }
}
async function M8() {
  try {
    return await AO();
  } catch (e) {
    throw De(e, "standard_upgrade_begin_failed");
  }
}
function Vx(e, t) {
  const n = ci(e);
  if (n.length === 0) throw new Error("passkey-not-configured");
  const r = n.filter(
    (c) => typeof c.credentialId == "string" && t.some((d) => d.credentialId === c.credentialId)
  );
  if (r.length === 0)
    throw new h("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = r[0].prfSalt, o = r.filter((c) => oe(c.prfSalt, i)), a = [], s = [];
  for (const c of o) {
    const d = q(c.credentialId);
    if (!a.some((l) => oe(l, d)) && (a.push(d), s.push(c.credentialId), s.length === 2))
      break;
  }
  return {
    credentialId: s[0],
    ...s.length > 1 ? { credentialIds: s } : {},
    prfSalt: Q(i)
  };
}
async function D8(e, t, n, r) {
  Bc(e, t);
  const i = EO(e), o = No(n);
  let a;
  o || (a = Vx(n, t.factors));
  let s;
  const c = a ? void 0 : ba(n);
  let d;
  try {
    if (await Ct(async (u) => {
      const f = On([u, i, ...c ? [c.signal] : []]);
      try {
        Pn(t), Bc(e, t), c?.assertCurrent();
        const p = {
          kind: "standard-upgrade",
          context: t,
          ...a ? { prfUnlock: a } : {}
        }, y = async (m) => {
          Pn(t), Bc(e, t), c?.assertCurrent();
          const v = await pn(p, f.signal, m);
          if (f.signal.aborted) throw Fe(f.signal);
          if (Bc(e, t), c?.assertCurrent(), a) {
            if (v.kind !== "standard-upgrade-unlock")
              throw new h("authorization_result_invalid", "standard upgrade unlock assertion is missing");
            const x = ts(v.assertion, t);
            if (await IO(e, n, async () => {
              await Ns({
                wrapMeta: n,
                currentRpId: Je(),
                assertion: {
                  prfOutput: q(v.prfOutput),
                  prfSalt: q(v.prfSalt),
                  ...bi(x)
                },
                abortSignal: f.signal,
                onCommitted: (b) => {
                  d = b;
                }
              });
            }), f.signal.aborted) throw Fe(f.signal);
            d?.assertCurrent(), s = x;
            return;
          }
          if (v.kind !== "assertion")
            throw new h("authorization_result_invalid", "standard upgrade assertion is missing");
          if (!No(n)) throw new Error("vault-locked");
          s = ts(v.assertion, t);
        }, g = r.takeAuthorizationWindow();
        if (g) {
          await y(g);
          return;
        }
        Pn(t);
        const w = Zv(t);
        await Ge(
          w,
          f.signal,
          (m) => kt({
            uiShowPending: vt,
            parentSurface: () => r.latestSurface(),
            visibilityTarget: m,
            requireParentSurface: !0
          }),
          () => y()
        );
      } finally {
        f.cleanup();
      }
    }), !s) throw new h("authorization_result_invalid", "standard upgrade assertion is missing");
    const l = ts(s, t);
    if (a)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !No(n)) throw new Error("vault-locked");
    return PO(e, t, n), l;
  } catch (l) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    d?.release(), c?.release();
  }
}
async function F8(e, t) {
  try {
    const n = gO(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await D8(
      n.upgradeSessionId,
      n.context,
      n.wrapMeta,
      t
    );
    return { challengeId: n.context.challengeId, assertion: r };
  } catch (n) {
    throw De(n, "standard_upgrade_authorization_failed");
  }
}
async function j8(e) {
  const t = mO(e);
  try {
    return await uo(
      async (n, r) => CO({
        upgradeSessionId: t.upgradeSessionId,
        requestId: t.requestId,
        items: t.items,
        vmk: n,
        wrapMeta: r
      }),
      { expectedWrapMeta: t.wrapMeta, renewOnSuccess: !0 }
    );
  } catch (n) {
    throw ax(t.upgradeSessionId), De(n, "standard_upgrade_complete_failed");
  }
}
function V8(e) {
  const t = bO(e);
  return ax(t.upgradeSessionId), { cancelled: !0 };
}
async function W8() {
  try {
    return await AP();
  } catch (e) {
    throw De(e, "standard_upgrade_begin_failed");
  }
}
async function q8(e, t, n, r) {
  Sc(e, t);
  const i = EP(e), o = No(n);
  let a;
  o || (a = Vx(n, t.factors));
  let s;
  const c = a ? void 0 : ba(n);
  let d;
  try {
    if (await Ct(async (u) => {
      const f = On([u, i, ...c ? [c.signal] : []]);
      try {
        wt(t.expiresAt), Sc(e, t), c?.assertCurrent();
        const p = {
          kind: "standard-upgrade-key",
          context: t,
          ...a ? { prfUnlock: a } : {}
        }, y = async (m) => {
          wt(t.expiresAt), Sc(e, t), c?.assertCurrent();
          const v = await pn(p, f.signal, m);
          if (f.signal.aborted) throw Fe(f.signal);
          if (Sc(e, t), c?.assertCurrent(), a) {
            if (v.kind !== "standard-upgrade-unlock")
              throw new h("authorization_result_invalid", "standard upgrade key unlock assertion is missing");
            const x = Ja(v.assertion, t);
            if (await IP(e, n, async () => {
              await Ns({
                wrapMeta: n,
                currentRpId: Je(),
                assertion: {
                  prfOutput: q(v.prfOutput),
                  prfSalt: q(v.prfSalt),
                  ...bi(x)
                },
                abortSignal: f.signal,
                onCommitted: (b) => {
                  d = b;
                }
              });
            }), f.signal.aborted) throw Fe(f.signal);
            d?.assertCurrent(), s = x;
            return;
          }
          if (v.kind !== "assertion")
            throw new h("authorization_result_invalid", "standard upgrade key assertion is missing");
          if (!No(n)) throw new Error("vault-locked");
          s = Ja(v.assertion, t);
        }, g = r.takeAuthorizationWindow();
        if (g) {
          await y(g);
          return;
        }
        wt(t.expiresAt);
        const w = c0(t);
        await Ge(
          w,
          f.signal,
          (m) => kt({
            uiShowPending: vt,
            parentSurface: () => r.latestSurface(),
            visibilityTarget: m,
            requireParentSurface: !0
          }),
          () => y()
        );
      } finally {
        f.cleanup();
      }
    }), !s) throw new h("authorization_result_invalid", "standard upgrade key assertion is missing");
    const l = Ja(s, t);
    if (a)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !No(n)) throw new Error("vault-locked");
    return PP(e, t, n), l;
  } catch (l) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    d?.release(), c?.release();
  }
}
async function G8(e, t) {
  try {
    const n = bP(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await q8(
      n.upgradeSessionId,
      n.context,
      n.wrapMeta,
      t
    );
    return { challengeId: n.context.challengeId, assertion: r };
  } catch (n) {
    throw De(n, "standard_upgrade_authorization_failed");
  }
}
async function Z8(e) {
  const t = vP(e);
  try {
    return await uo(
      async (n, r) => CP({
        upgradeSessionId: t.upgradeSessionId,
        requestId: t.requestId,
        blindBox: t.blindBox,
        vmk: n,
        wrapMeta: r
      }),
      { expectedWrapMeta: t.wrapMeta, renewOnSuccess: !0 }
    );
  } catch (n) {
    throw s0(t.upgradeSessionId), De(n, "standard_upgrade_complete_failed");
  }
}
function Y8(e) {
  const t = kP(e);
  return s0(t.upgradeSessionId), { cancelled: !0 };
}
async function X8(e, t) {
  let n;
  try {
    const { context: r, stagedEnvelope: i } = a0(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), a = Ut(i).vmkWrapMeta;
    return Vs(), Hs(), jt({ broadcast: !1, reason: "manual-lock" }), await Ct(async (s) => {
      wt(r.expiresAt, Date.now(), 33e4);
      const c = {
        kind: "standard-upgrade-key-verify",
        context: r,
        stagedEnvelope: i
      }, d = async (f) => {
        wt(r.expiresAt, Date.now(), 33e4);
        const p = await pn(c, s, f);
        if (s.aborted) throw Fe(s);
        if (p.kind !== "unlock")
          throw new h("authorization_result_invalid", "standard upgrade key verification unlock is missing");
        await Ns({
          wrapMeta: a,
          currentRpId: Je(),
          assertion: {
            prfOutput: q(p.prfOutput),
            prfSalt: q(p.prfSalt),
            ...p.credentialId ? { credentialId: p.credentialId } : {},
            ...p.uv !== void 0 ? { uv: p.uv } : {},
            ...p.authFlags ? { authFlags: p.authFlags } : {}
          },
          abortSignal: s,
          onCommitted: (y) => {
            n = y;
          }
        });
      }, l = t.takeAuthorizationWindow();
      if (l) {
        await d(l);
        return;
      }
      const u = d0(r);
      await Ge(
        u,
        s,
        (f) => kt({
          uiShowPending: vt,
          parentSurface: () => t.latestSurface(),
          visibilityTarget: f,
          requireParentSurface: !0
        }),
        () => d()
      );
    }), n?.assertCurrent(), await uo(
      async (s, c) => OP({
        context: r,
        stagedEnvelope: i,
        vmk: s,
        activeWrapMeta: c
      }),
      { expectedWrapMeta: a, renewOnSuccess: !1 }
    );
  } catch (r) {
    throw n?.lockIfCurrent({ broadcast: !1, reason: "manual-lock" }), De(r, "standard_upgrade_verify_failed");
  } finally {
    n?.lockIfCurrent({ broadcast: !1, reason: "manual-lock" }), n?.release();
  }
}
let Bs = null, eo = null, Cn = null, Cf = null;
function Wx(e = !1) {
  const t = eo;
  if (eo = null, !(!t || !e)) {
    t.handle.dismiss();
    try {
      t.handle.target.closed || t.handle.target.close();
    } catch {
    }
  }
}
function Sa() {
  const e = Cf;
  Cf = null, e?.();
}
function J8(e) {
  Sa(), Cf = sI(e);
}
function $h() {
  Cn && Cn.abort(new h("authorization_cancelled", "passkey rotation superseded", !0));
  const e = new AbortController();
  return Cn = e, e;
}
function Uh(e) {
  Cn === e && (Cn = null);
}
function Q8(e) {
  const t = Cn;
  Cn = null, t?.abort(new h("authorization_cancelled", e, !0));
}
function to(e = !0) {
  const t = Bs;
  if (Bs = null, !!t && (clearTimeout(t.timer), t.cleanup(), e)) {
    t.handle.dismiss();
    try {
      t.handle.target.closed || t.handle.target.close();
    } catch {
    }
  }
}
const qx = "passkey-rotate-switched-to-revoke";
function eB(e) {
  return e instanceof Error && e.message === qx;
}
function tB() {
  const e = Cn;
  Cn = null, e?.abort(new Error(qx));
}
function ln(e = "passkey rotation cancelled") {
  Q8(e), to(!0), Sa(), Sh(e);
}
function Gx(e, t) {
  if (to(!0), !t.isOpen()) return;
  const n = Eh(e), r = () => to(!0);
  n.addEventListener("abort", r, { once: !0 });
  const i = setTimeout(() => {
    to(!0), Sa(), Sh("passkey rotation handoff timed out");
  }, Sf);
  Bs = {
    rotationId: e,
    handle: t,
    timer: i,
    cleanup: () => n.removeEventListener("abort", r)
  };
}
function nB(e) {
  const t = Bs;
  if (t) {
    if (t.rotationId !== e) {
      to(!0);
      return;
    }
    return Bs = null, clearTimeout(t.timer), t.cleanup(), t.handle;
  }
}
function Zx(e) {
  const t = Ee.getPinnedParentOrigin();
  if (!t)
    throw new h("invalid_payload", "legacy root requires a pinned parent origin");
  let n;
  try {
    n = new URL(t).hostname.toLowerCase();
  } catch {
    throw new h("invalid_payload", "pinned parent origin is invalid");
  }
  if (e.toLowerCase() !== n)
    throw new h("invalid_payload", "legacy root vaultHost does not match parent origin");
}
async function rB(e, t) {
  let n, r;
  try {
    const i = xh(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    Me(i.wrapMeta).root_meta === void 0 && Zx(i.context.vaultHost), ln("passkey rotation superseded"), Vs(), Hs(), jt({ broadcast: !0, reason: "manual-lock" });
    const o = oR();
    r = $h(), J8(Ip(i.wrapMeta));
    const a = !Kh();
    let s;
    if (await Ct(
      async (f) => {
        const p = On([f, r.signal]);
        try {
          Gt(i.context.expiresAt);
          const y = Me(i.wrapMeta).copies, g = i.context.mode === "replace" && y.length === 2, w = {
            kind: "passkey-rotate-authorize",
            context: i.context,
            wrapMeta: i.wrapMeta,
            ...i.existingProviderId !== void 0 ? { existingProviderId: i.existingProviderId } : {},
            ...i.uiContext ? { uiContext: i.uiContext } : {},
            ...g ? { twoKey: !0 } : {}
          }, m = async (b) => {
            Gt(i.context.expiresAt);
            const k = await pn(
              w,
              p.signal,
              b,
              a ? {
                onKeepOpen: (R) => {
                  n?.dismiss(), n = R;
                }
              } : {}
            );
            if (p.signal.aborted) throw Fe(p.signal);
            if (k.kind !== "passkey-rotate-unlock")
              throw new h("authorization_result_invalid", "passkey rotation unlock result is missing");
            s = k;
          }, v = t.takeAuthorizationWindow();
          if (v) {
            await m(v);
            return;
          }
          const x = f0(i.context, {
            ...i.existingProviderId !== void 0 ? { existingProviderId: i.existingProviderId } : {},
            ...i.uiContext ? { uiContext: i.uiContext } : {},
            ...g ? { twoKey: !0 } : {}
          });
          await Ge(
            x,
            p.signal,
            (b) => kt({
              uiShowPending: vt,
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
    ), r.signal.aborted) throw Fe(r.signal);
    if (!s)
      throw new h("authorization_result_invalid", "passkey rotation unlock result is missing");
    const c = q(s.prfOutput), d = q(s.prfSalt);
    let l;
    try {
      if (r.signal.aborted) throw Fe(r.signal);
      l = await dR({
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
    if (r.signal.aborted) throw Fe(r.signal);
    if (Eh(i.context.rotationId).addEventListener("abort", () => Sa(), { once: !0 }), n) {
      const f = n;
      n = void 0, Gx(i.context.rotationId, f);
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
    throw r && Cn === r && ln("passkey rotation authorize failed"), De(i, "passkey_rotate_authorize_failed");
  } finally {
    r && Uh(r);
  }
}
function Ng(e, t, n) {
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
async function iB(e, t) {
  let n, r, i, o, a, s, c = !1, d = !1, l = !1, u = !1, f = !1;
  Wx(!1);
  try {
    n = bx(e), Qc(n), r = ku(n.rotationId), f = Kc(n.rotationId), i = Eh(n.rotationId), o = nB(n.rotationId);
  } catch (K) {
    throw K instanceof yi || ln("passkey rotation create validation failed"), De(K, "passkey_rotate_create_failed");
  }
  const p = r.vaultHost, y = r.expiresAtMs, g = r.prfSalt, w = n.existingProviderId ?? r.existingProviderId, m = r.mode === "replace" && r.oldCopyCount === 2, v = r.mode !== void 0, x = $h();
  let b, k = 0, R = !1;
  try {
    if (await Ct(
      async (N) => {
        const W = new AbortController(), I = () => {
          const _ = Fe(i), S = _ instanceof h && (_.code === "passkey_rotate_expired" || _.code === "context_expired");
          (!R || S) && W.abort(_);
        };
        i.aborted ? I() : i.addEventListener("abort", I, { once: !0 });
        const A = On([N, W.signal, x.signal]);
        try {
          Qc(n);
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
            expiresAtMs: y,
            ...g !== void 0 ? { prfSalt: g } : {},
            ...r.rejectedCredentialIds.length > 0 ? { rejectedCredentialIds: r.rejectedCredentialIds.map((E) => Q(E)) } : {},
            ...v ? { retriesRemaining: r.retriesRemaining, interactiveStep2: !0 } : {}
          }, S = (E, T) => {
            if (!A.signal.aborted) {
              if (E.type === "passkey-rotate-step2-created-notice") {
                f = !0, aR(n.rotationId);
                return;
              }
              if (E.type === "passkey-rotate-step2-revoke") {
                if (!m) return;
                try {
                  Sx(n.rotationId);
                } catch (B) {
                  T.reject(B);
                  return;
                }
                d = !0, T.resolve({ kind: "passkey-rotate-revoke-chosen" }, !0);
                return;
              }
              if (E.type === "passkey-rotate-step2-confirm-legacy-apple") {
                (async () => {
                  R = !0;
                  try {
                    const B = await uR({
                      rotationId: n.rotationId,
                      attemptId: E.attemptId,
                      confirmedInTopLevelWindow: !0
                    });
                    if (!B) {
                      R = !1;
                      return;
                    }
                    T.post({ type: "passkey-rotate-step2-done", id: E.id }), T.resolve(
                      {
                        kind: "passkey-rotate-step2-completed",
                        result: B
                      },
                      !0
                    );
                  } catch (B) {
                    if (R = !1, B instanceof yi) return;
                    if (B instanceof h && (B.code === "context_expired" || B.code === "passkey_rotate_expired")) {
                      f = !0, T.post({
                        type: "passkey-rotate-step2-expired",
                        id: E.id,
                        outcome: "unknown",
                        flow: r.mode ?? "replace"
                      }), T.reject(
                        new h("passkey_rotate_expired", "passkey rotation expired", !0, void 0, { madePasskey: !0 }),
                        !0
                      );
                      return;
                    }
                    T.reject(B);
                  }
                })();
                return;
              }
              if (E.type === "passkey-rotate-step2-error") {
                if (typeof E.attemptId != "number" || E.attemptId <= k) return;
                k = E.attemptId;
                try {
                  const B = vg(n), U = cR({
                    rotationId: n.rotationId,
                    attemptId: B.attemptId,
                    code: E.code,
                    ...E.createdCredentialId ? { rejectedCredentialId: E.createdCredentialId } : {},
                    ...E.fromInvalidState ? { fromInvalidState: !0 } : {}
                  });
                  if (f = f || U.madePasskey || !!E.createdCredentialId, U.keptAlive) {
                    const j = E.code === "passkey_prf_unavailable" ? "unsupported" : E.code === "passkey_same_store_blocked" ? "held" : E.code === "passkey_same_store" || E.code === "passkey_same_store_apple" ? "same-place" : null;
                    T.post({
                      type: "passkey-rotate-step2-feedback",
                      id: E.id,
                      nextAttemptId: B.attemptId + 1,
                      refusal: j,
                      retriesRemaining: U.retriesRemaining,
                      rejectedCredentialIds: U.rejectedCredentialIds.map(($) => Q($))
                    });
                  } else
                    T.post({
                      type: "passkey-rotate-step2-expired",
                      id: E.id,
                      outcome: "unknown",
                      flow: r.mode ?? "replace"
                    }), T.reject(
                      new h("passkey_rotate_expired", "passkey creation retry limit reached", !0, void 0, {
                        madePasskey: f
                      }),
                      !0
                    );
                } catch (B) {
                  if (B instanceof h && B.code === "passkey_rotate_retries_exhausted") {
                    f = f || Kc(n.rotationId) || !!E.createdCredentialId, T.post({
                      type: "passkey-rotate-step2-expired",
                      id: E.id,
                      outcome: "unknown",
                      flow: r.mode ?? "replace"
                    }), T.reject(
                      new h("passkey_rotate_expired", "passkey creation retry limit reached", !0, void 0, {
                        madePasskey: f
                      }),
                      !0
                    );
                    return;
                  }
                  T.reject(B);
                }
                return;
              }
              if (E.type === "passkey-rotate-step2-attempt") {
                if (typeof E.attemptId != "number" || E.attemptId <= k) {
                  E.prfOutput instanceof Uint8Array && E.prfOutput.fill(0), E.prfSalt instanceof Uint8Array && E.prfSalt.fill(0);
                  return;
                }
                k = E.attemptId;
                const B = E.prfOutput instanceof Uint8Array ? E.prfOutput : q(E.prfOutput), U = E.prfSalt instanceof Uint8Array ? E.prfSalt : q(E.prfSalt);
                let j;
                try {
                  j = vg(n);
                } catch ($) {
                  if (B.fill(0), U.fill(0), $ instanceof h && $.code === "passkey_rotate_retries_exhausted") {
                    f = !0, T.post({
                      type: "passkey-rotate-step2-expired",
                      id: E.id,
                      outcome: "unknown",
                      flow: r.mode ?? "replace"
                    }), T.reject(
                      new h("passkey_rotate_expired", "passkey creation retry limit reached", !0, void 0, {
                        madePasskey: !0
                      }),
                      !0
                    );
                    return;
                  }
                  $ instanceof yi || T.reject($);
                  return;
                }
                (async () => {
                  R = !0;
                  try {
                    const $ = await kg({
                      rotationId: n.rotationId,
                      serverNonce: n.serverNonce,
                      vaultUserHandle: n.vaultUserHandle,
                      rpId: Je(),
                      createdCredential: { credentialId: E.credentialId },
                      createdRegistration: E.registration,
                      ...n.records !== void 0 ? { records: n.records } : {},
                      ...n.existingProviderId !== void 0 ? { existingProviderId: n.existingProviderId } : {},
                      prfOutput: B,
                      prfSalt: U,
                      claimedAttemptId: j.attemptId
                    });
                    T.post({ type: "passkey-rotate-step2-done", id: E.id }), T.resolve(
                      {
                        kind: "passkey-rotate-step2-completed",
                        result: { ...$, registration: E.registration }
                      },
                      !0
                    );
                  } catch ($) {
                    if (R = !1, $ instanceof ux && Vo()) {
                      f = !0;
                      const M = ku(n.rotationId);
                      T.post({
                        type: "passkey-rotate-step2-feedback",
                        id: E.id,
                        nextAttemptId: $.attemptId + 1,
                        refusal: "legacy-apple-unconfirmed",
                        confirmAttemptId: $.attemptId,
                        retriesRemaining: M.retriesRemaining,
                        rejectedCredentialIds: M.rejectedCredentialIds.map((D) => Q(D))
                      });
                      return;
                    }
                    if ($ instanceof h && jo($.code) && Vo()) {
                      f = !0;
                      const M = ku(n.rotationId);
                      T.post({
                        type: "passkey-rotate-step2-feedback",
                        id: E.id,
                        nextAttemptId: j.attemptId + 1,
                        refusal: $.code === "passkey_prf_unavailable" ? "unsupported" : "same-place",
                        retriesRemaining: M.retriesRemaining,
                        rejectedCredentialIds: M.rejectedCredentialIds.map((D) => Q(D))
                      });
                      return;
                    }
                    if ($ instanceof h && jo($.code)) {
                      f = !0, T.post({
                        type: "passkey-rotate-step2-expired",
                        id: E.id,
                        outcome: "unknown",
                        flow: r.mode ?? "replace"
                      }), T.reject(
                        new h("passkey_rotate_expired", "passkey creation retry limit reached", !0, void 0, {
                          madePasskey: !0
                        }),
                        !0
                      );
                      return;
                    }
                    if ($ instanceof h && ($.code === "context_expired" || $.code === "passkey_rotate_expired")) {
                      f = !0, T.post({
                        type: "passkey-rotate-step2-expired",
                        id: E.id,
                        outcome: "unknown",
                        flow: r.mode ?? "replace"
                      }), T.reject(
                        new h("passkey_rotate_expired", "passkey rotation expired", !0, void 0, { madePasskey: !0 }),
                        !0
                      );
                      return;
                    }
                    T.reject($);
                  } finally {
                    U.fill(0);
                  }
                })();
              }
            }
          }, O = async (E, T) => {
            Qc(n);
            let B = !1;
            try {
              const U = await pn(_, A.signal, E, {
                knownTarget: T,
                onPosted: () => {
                  B = !0;
                },
                onKeepOpen: (j) => {
                  a = j;
                },
                onExpiredWindow: (j) => {
                  f = f || Kc(n.rotationId), s = j;
                },
                ...v ? { onStep2Message: S } : {}
              });
              if (U.kind === "passkey-rotate-step2-completed") {
                if (N.aborted) throw Fe(N);
                if (x.signal.aborted) throw Fe(x.signal);
                b = U;
                return;
              }
              if (A.signal.aborted) throw Fe(A.signal);
              if (U.kind !== "passkey-rotate-created" && U.kind !== "passkey-rotate-revoke-chosen")
                throw new h("authorization_result_invalid", "passkey rotation creation result is missing");
              b = U;
            } catch (U) {
              throw T && !B && Rh(U) ? new Error("waiting-window-gone") : U;
            }
          };
          if (o?.isOpen())
            try {
              await O(o.id, o.target);
              return;
            } catch (E) {
              if (!(E instanceof Error && E.message === "waiting-window-gone")) throw E;
            }
          const z = t.takeAuthorizationWindow();
          if (z) {
            await O(z);
            return;
          }
          const P = rf(p, {
            ...r.mode !== void 0 ? { mode: r.mode } : {},
            ...m ? { twoKey: !0 } : {},
            existingProviderId: w,
            ...n.uiContext ? { uiContext: n.uiContext } : {}
          });
          await Ge(
            P,
            A.signal,
            (E) => kt({
              uiShowPending: vt,
              parentSurface: () => t.latestSurface(),
              visibilityTarget: E,
              requireParentSurface: !0
            }),
            () => O()
          );
        } finally {
          i.removeEventListener("abort", I), A.cleanup();
        }
      },
      { preservePasskeyRotateCustody: !0 }
    ), x.signal.aborted) throw Fe(x.signal);
    if (!b)
      throw new h("authorization_result_invalid", "passkey rotation creation result is missing");
    if (b.kind === "passkey-rotate-revoke-chosen") {
      if (d = !0, a) {
        const N = a;
        a = void 0, Gx(n.rotationId, N);
      }
      return { action: "revoke", rotationId: n.rotationId };
    }
    if (b.kind === "passkey-rotate-step2-completed")
      return c = !0, l = !0, Ng(
        b.result,
        b.result.registration,
        b.result.confirmLegacyNotApple
      );
    if (b.kind !== "passkey-rotate-created")
      throw new h("authorization_result_invalid", "passkey rotation creation result is missing");
    const K = b, H = K.prfOutput instanceof Uint8Array ? K.prfOutput : q(K.prfOutput), C = K.prfSalt instanceof Uint8Array ? K.prfSalt : q(K.prfSalt);
    try {
      if (x.signal.aborted) throw Fe(x.signal);
      const N = await kg({
        rotationId: n.rotationId,
        serverNonce: n.serverNonce,
        vaultUserHandle: n.vaultUserHandle,
        rpId: Je(),
        createdCredential: { credentialId: K.credentialId },
        createdRegistration: K.registration,
        ...n.records !== void 0 ? { records: n.records } : {},
        ...n.existingProviderId !== void 0 ? { existingProviderId: n.existingProviderId } : {},
        prfOutput: H,
        prfSalt: C
      });
      return c = !0, Ng(N, K.registration);
    } finally {
      C.fill(0);
    }
  } catch (K) {
    const H = K instanceof h && jo(K.code) && Vo();
    if (K instanceof h && K.code === "passkey_rotate_expired") {
      const C = !!(K.madePasskey || f || Kc(n.rotationId));
      throw ln("passkey rotation expired"), s?.isOpen() && (u = !0, eo = {
        handle: s,
        flow: r.mode ?? "replace"
      }, s = void 0), new h("passkey_rotate_expired", K.message, !0, void 0, { madePasskey: C });
    }
    throw eB(K) || H ? d = !0 : !c && Cn === x && ln("passkey rotation create failed"), De(K, "passkey_rotate_create_failed");
  } finally {
    if (Uh(x), o && !d && !u && !l) {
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
    c && (Sa(), to(!l));
  }
}
async function oB(e, t) {
  let n, r, i;
  try {
    if (Vo())
      throw new h("rotation_fresh_sandbox_required", "verify in a fresh sandbox");
    const o = _h(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    i = o.context.mode, Me(o.stagedNewWrapMeta).root_meta === void 0 && Zx(o.context.vaultHost), Vs(), Hs(), jt({ broadcast: !0, reason: "manual-lock" }), Wx(!1), n = $h();
    let a;
    if (await Ct(
      async (d) => {
        const l = On([d, n.signal]);
        try {
          Gt(o.context.expiresAt);
          const u = {
            kind: "passkey-rotate-verify",
            context: o.context,
            stagedNewWrapMeta: o.stagedNewWrapMeta,
            sampleRecord: o.sampleRecord,
            ...o.uiContext ? { uiContext: o.uiContext } : {}
          }, f = async (g) => {
            Gt(o.context.expiresAt);
            const w = await pn(u, l.signal, g, {
              onExpiredWindow: (m) => {
                r = m;
              }
            });
            if (l.signal.aborted) throw Fe(l.signal);
            if (w.kind !== "passkey-rotate-unlock")
              throw new h("authorization_result_invalid", "passkey rotation verification result is missing");
            a = w;
          }, p = t.takeAuthorizationWindow();
          if (p) {
            await f(p);
            return;
          }
          const y = of(o.context, {
            ...o.uiContext?.newProviderId !== void 0 ? { newProviderId: o.uiContext.newProviderId } : {}
          });
          await Ge(
            y,
            l.signal,
            (g) => kt({
              uiShowPending: vt,
              parentSurface: () => t.latestSurface(),
              visibilityTarget: g,
              requireParentSurface: !0
            }),
            () => f()
          );
        } finally {
          l.cleanup();
        }
      },
      { preservePasskeyRotateCustody: !0 }
    ), n.signal.aborted) throw Fe(n.signal);
    if (!a)
      throw new h("authorization_result_invalid", "passkey rotation verification result is missing");
    const s = q(a.prfOutput), c = q(a.prfSalt);
    try {
      if (n.signal.aborted) throw Fe(n.signal);
      return await pR({
        context: o.context,
        stagedNewWrapMeta: o.stagedNewWrapMeta,
        sampleRecord: o.sampleRecord,
        assertion: a.assertion,
        prfOutput: s,
        prfSalt: c
      });
    } finally {
      s.fill(0), c.fill(0);
    }
  } catch (o) {
    if (o instanceof h && o.code === "passkey_rotate_expired" && i !== void 0)
      throw r?.isOpen() && (eo = { handle: r, flow: i }, r = void 0), new h("passkey_rotate_expired", o.message, !0, void 0, { madePasskey: !0 });
    if (r) {
      r.dismiss();
      try {
        r.target.closed || r.target.close();
      } catch {
      }
    }
    throw De(o, "passkey_rotate_verify_failed");
  } finally {
    n && Uh(n);
  }
}
async function aB(e) {
  let t = !1;
  try {
    const n = vx(e);
    tB(), Sx(n.rotationId);
    const r = await fR(n);
    return t = !0, r;
  } catch (n) {
    throw ln("passkey rotation revoke failed"), De(n, "passkey_rotate_revoke_failed");
  } finally {
    t && (Sa(), to(!0));
  }
}
function sB() {
  return ln("passkey rotation cancelled"), { ok: !0 };
}
async function cB(e) {
  if (Vo())
    throw new h("rotation_session_invalid", "cannot resolve expired screen while rotation session is still active");
  if (typeof e != "object" || e === null || Array.isArray(e))
    throw new h("invalid_payload", "resolvePasskeyRotateExpired payload must be an object");
  const t = e;
  if (!Object.keys(t).every((a) => a === "outcome" || a === "flow") || !Object.hasOwn(t, "outcome") || !Object.hasOwn(t, "flow"))
    throw new h("invalid_payload", "resolvePasskeyRotateExpired requires exact keys outcome and flow");
  const r = t.outcome, i = t.flow;
  if (r !== "unknown" && r !== "unchanged" && r !== "unchanged-made")
    throw new h("invalid_payload", "invalid expired outcome");
  if (i !== "add" && i !== "replace")
    throw new h("invalid_payload", "invalid expired flow");
  const o = eo;
  if (!o || !o.handle.isOpen())
    return eo = null, { ok: !0, delivered: !1 };
  try {
    return o.handle.target.postMessage(
      {
        type: "passkey-rotate-step2-expired",
        build: ue,
        id: o.handle.id,
        outcome: r,
        flow: i
      },
      window.location.origin
    ), { ok: !0, delivered: !0 };
  } catch {
    return eo = null, { ok: !0, delivered: !1 };
  }
}
async function dB(e) {
  const t = d8(e);
  try {
    const n = await AI(t.webauthn);
    return { challengeId: t.challengeId, assertion: n };
  } catch (n) {
    throw De(n, "delete_authz_failed");
  }
}
function lB() {
  const e = Nf();
  if (e.get("mode") !== "setup") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && Pl({ locale: t, theme: n });
  const r = e.get("id"), i = document.getElementById("page"), o = i?.querySelector(".card"), a = i?.querySelector("h1"), s = i?.querySelector(".sub"), c = i?.querySelector(".body");
  if (!r || !o || !a || !s || !c) return;
  document.body.classList.add("setup-mode"), ae(a, "setup.title"), ae(s, "setup.subtitle"), ae(c, "setup.topLevelBody");
  const d = document.createElement("button");
  d.type = "button", d.className = "action", ae(d, "setup.createPasskey");
  const l = document.createElement("p");
  l.className = "setup-status", ae(l, "setup.readyOnOrigin"), o.append(d, l);
  const u = new URLSearchParams(window.location.hash.slice(1)).get("req");
  if (!u) {
    d.disabled = !0, ae(l, "setup.requestMissing");
    return;
  }
  let f;
  try {
    f = A8(u);
  } catch {
    d.disabled = !0, ae(l, "setup.requestInvalid");
    return;
  }
  const p = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${$x}${r}`), y = (g) => {
    const w = De(g, "setup_create_failed"), m = {
      type: "setup-error",
      build: ue,
      id: r,
      code: w.code,
      message: w.message,
      retryable: w.retryable
    };
    P8(r, w), p?.postMessage(m);
    try {
      window.opener?.postMessage(m, window.location.origin);
    } catch {
    }
    d.disabled = !1, ae(l, Oe(w.message));
  };
  d.addEventListener("click", () => {
    d.disabled = !0, ae(l, "setup.passkeyPrompt");
    let g;
    try {
      g = Bp({
        rpId: Je(),
        vaultUserHandle: f.vaultUserHandle,
        displayName: f.displayName,
        authzCreationOptions: f.authzCreationOptions
      });
    } catch (w) {
      y(w);
      return;
    }
    g.then((w) => {
      const m = { type: "setup-created", build: ue, id: r, result: w };
      I8(r, w), p?.postMessage(m);
      try {
        window.opener?.postMessage(m, window.location.origin);
      } catch {
      }
      ae(l, "setup.created"), setTimeout(() => window.close(), 250);
    }).catch(y);
  });
}
function uB() {
  const e = Nf();
  if (e.get("mode") !== "authorize") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && Pl({ locale: t, theme: n });
  const r = e.get("id"), o = document.getElementById("page")?.querySelector(".card"), a = o?.querySelector(".body");
  if (!r || !o || !a || (a.classList.add("waiting"), ae(a, window.opener ? "authorize.waiting" : "authorize.waitingLong"), !window.opener)) return;
  const s = () => {
    const b = window.opener;
    if (!b) return [];
    const k = [b];
    try {
      for (let R = 0; R < b.frames.length; R += 1) k.push(b.frames[R]);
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
  let l = !1, u = !1, f = "none", p = null, y = null, g = null;
  const w = setTimeout(() => ae(a, "authorize.waitingLong"), QR), m = () => {
    if (!l)
      for (const b of u ? c ? [c] : [] : s())
        try {
          b.postMessage({ type: "authorization-ready", build: ue, id: r }, window.location.origin);
        } catch {
        }
  }, v = (b) => {
    if (l) return;
    l = !0, g && clearInterval(g), y && clearTimeout(y), clearTimeout(w), a.classList.remove("waiting"), document.body.classList.add("setup-mode");
    const k = new AbortController(), R = u;
    if (!(!R || (f === "passkey-rotate" ? "kind" in b && b.kind === "passkey-rotate-create" && b.rotationId === p : "kind" in b ? b.kind === "protected-display" : b.passkey === "none" && !b.keepOpen))) {
      d({ type: "authorization-error", build: ue, id: r, code: "authorization_request_invalid", message: "authorization follow-up is not allowed", retryable: !1 }), setTimeout(() => window.close(), 250);
      return;
    }
    const H = !R && ("kind" in b && b.kind === "passkey-rotate-authorize" && b.keepOpen === !0 || !("kind" in b) && b.keepOpen === !0);
    H || window.removeEventListener("message", x);
    const C = ($) => {
      window.removeEventListener("message", x);
      const M = De($, $ instanceof Error && $.message === "operation-cancelled" ? "authorization_cancelled" : "authorization_failed");
      d({
        type: "authorization-error",
        build: ue,
        id: r,
        ...M.toPayload()
      }), setTimeout(() => window.close(), 250);
    }, N = ($, M) => {
      $.then(
        () => {
          try {
            d({ type: "authorization-approved", build: ue, id: r, result: M() }), H ? W() : setTimeout(() => window.close(), 250);
          } catch (D) {
            C(D);
          }
        },
        C
      );
    }, W = () => {
      const $ = "kind" in b && b.kind === "passkey-rotate-authorize";
      if (u = !0, f = $ ? "passkey-rotate" : "legacy", p = $ ? b.context.rotationId : null, l = !1, $) {
        const M = LP(b.context.mode, b.context.vaultHost), D = mn(M.title, M.subtitle);
        D.body.classList.add("waiting"), ae(D.body, M.status), y = setTimeout(() => {
          l = !0, g && clearInterval(g), window.removeEventListener("message", x), D.body.classList.remove("waiting"), window.close();
        }, Sf);
      } else {
        const M = mn("authorize.continuingTitle", "kind" in b ? Oe("") : b.prompt.subtitle);
        M.body.classList.add("waiting"), ae(M.body, "authorize.continuing"), y = setTimeout(() => {
          l = !0, g && clearInterval(g), window.removeEventListener("message", x), M.body.classList.remove("waiting"), ae(M.body, "authorize.continueInAvibe"), setTimeout(() => window.close(), t8);
        }, e8);
      }
      m(), g = setInterval(m, 500);
    };
    if ("kind" in b && b.kind === "protected-display") {
      const $ = Math.min(Date.now() + Ln, b.notAfter ?? Number.POSITIVE_INFINITY);
      if ($ <= Date.now()) {
        C(new h("authorization_window_timeout", "the unlocked session already ended", !0));
        return;
      }
      const M = () => k.abort(new h("authorization_window_timeout", "secure window display expired", !0)), D = () => {
        Date.now() >= $ && M();
      }, V = () => k.abort(new h("authorization_window_closed", "secure window was closed", !0)), L = setTimeout(M, Math.max(0, $ - Date.now()));
      window.addEventListener("pagehide", V, { once: !0 });
      for (const G of ["pageshow", "focus", "visibilitychange"]) window.addEventListener(G, D);
      const Z = TR({
        name: b.name,
        abortSignal: k.signal,
        rows: b.rows.map((G) => {
          const X = G.copyChallenge;
          return {
            label: G.label,
            value: new TextEncoder().encode(G.value),
            ...G.fieldType !== void 0 ? { fieldType: G.fieldType } : {},
            ...X ? {
              prepareCopy: async (Y) => {
                await $g({ wrapMeta: b.wrapMeta, challenge: X, abortSignals: [Y, k.signal] });
              }
            } : {}
          };
        })
      }).finally(() => {
        clearTimeout(L), window.removeEventListener("pagehide", V);
        for (const G of ["pageshow", "focus", "visibilitychange"]) window.removeEventListener(G, D);
      });
      N(Z, () => ({ kind: "displayed" }));
      return;
    }
    if ("kind" in b) {
      if (b.kind === "protected-hd-wallet") {
        let V;
        const L = () => k.abort(new h("authorization_cancelled", "protected HD window closed", !0)), Z = setTimeout(() => k.abort(new h("authorization_window_timeout", "protected HD window expired", !0)), so(b));
        window.addEventListener("pagehide", L, { once: !0 });
        const G = BR(b, k.signal, ZR).then((X) => {
          V = X;
        }).catch((X) => {
          throw kr(X) || X instanceof Error && ["operation-cancelled", "passkey-cancelled"].includes(X.message) ? new h("authorization_cancelled", "protected HD operation cancelled", !0) : X;
        }).finally(() => {
          clearTimeout(Z), window.removeEventListener("pagehide", L);
        });
        N(G, () => {
          if (k.signal.aborted) throw Fe(k.signal);
          if (so(b), !V) throw new h("authorization_result_invalid", "protected HD result is missing");
          return V;
        });
        return;
      }
      if (b.kind === "standard-reveal") {
        let V;
        try {
          V = Yn(b.context);
        } catch (ie) {
          C(ie);
          return;
        }
        let L, Z;
        const G = Gv(b.context, { hideCancel: window.self === window.top }), X = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), Y = setTimeout(
          () => k.abort(new h("standard_reveal_context_expired", "reveal authorization has expired", !0)),
          V
        );
        window.addEventListener("pagehide", X, { once: !0 }), N(
          Ge(
            G,
            k.signal,
            (ie) => kt({
              uiShowPending: vt,
              visibilityTarget: ie,
              requireParentSurface: !0
            }),
            async () => {
              Yn(b.context);
              const ie = await dO(b.context, k.signal, b.prfProbe);
              L = ie.assertion, Z = ie.prfProbe;
            }
          ).finally(() => {
            clearTimeout(Y), window.removeEventListener("pagehide", X);
          }),
          () => {
            if (!L) throw new h("authorization_result_invalid", "standard reveal assertion is missing");
            return { kind: "assertion", assertion: L, ...Z ? { prfProbe: Z } : {} };
          }
        );
        return;
      }
      if (b.kind === "standard-upgrade") {
        let V;
        try {
          V = Pn(b.context);
        } catch (Y) {
          C(Y);
          return;
        }
        let L;
        const Z = Zv(b.context, { hideCancel: window.self === window.top }), G = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), X = setTimeout(
          () => k.abort(new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0)),
          V
        );
        window.addEventListener("pagehide", G, { once: !0 }), N(
          Ge(
            Z,
            k.signal,
            (Y) => kt({
              uiShowPending: vt,
              visibilityTarget: Y,
              requireParentSurface: !0
            }),
            async () => {
              Pn(b.context), L = await kO(b.context, k.signal, b.prfUnlock);
            }
          ).finally(() => {
            clearTimeout(X), window.removeEventListener("pagehide", G);
          }),
          () => {
            if (!L) throw new h("authorization_result_invalid", "standard upgrade assertion is missing");
            return L;
          }
        );
        return;
      }
      if (b.kind === "standard-upgrade-key") {
        let V;
        try {
          V = wt(b.context.expiresAt);
        } catch (Y) {
          C(Y);
          return;
        }
        let L;
        const Z = c0(b.context, { hideCancel: window.self === window.top }), G = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), X = setTimeout(
          () => k.abort(new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0)),
          V
        );
        window.addEventListener("pagehide", G, { once: !0 }), N(
          Ge(
            Z,
            k.signal,
            (Y) => kt({
              uiShowPending: vt,
              visibilityTarget: Y,
              requireParentSurface: !0
            }),
            async () => {
              wt(b.context.expiresAt), L = await _P(b.context, k.signal, b.prfUnlock);
            }
          ).finally(() => {
            clearTimeout(X), window.removeEventListener("pagehide", G);
          }),
          () => {
            if (!L) throw new h("authorization_result_invalid", "standard upgrade key assertion is missing");
            return L;
          }
        );
        return;
      }
      if (b.kind === "standard-upgrade-key-verify") {
        let V, L;
        try {
          V = wt(b.context.expiresAt, Date.now(), 33e4), L = Ut(b.stagedEnvelope).vmkWrapMeta;
        } catch (ie) {
          C(ie);
          return;
        }
        let Z;
        const G = d0(b.context, { hideCancel: window.self === window.top }), X = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), Y = setTimeout(
          () => k.abort(new h("standard_upgrade_context_expired", "upgrade verification has expired", !0)),
          V
        );
        window.addEventListener("pagehide", X, { once: !0 }), N(
          Ge(
            G,
            k.signal,
            (ie) => kt({
              uiShowPending: vt,
              visibilityTarget: ie,
              requireParentSurface: !0
            }),
            async () => {
              wt(b.context.expiresAt, Date.now(), 33e4);
              const ie = ci(L), te = await ia(ie, Je(), k.signal);
              try {
                Z = {
                  kind: "unlock",
                  prfOutput: Q(te.prfOutput),
                  prfSalt: Q(te.prfSalt),
                  ...te.credentialId ? { credentialId: te.credentialId } : {},
                  ...te.uv !== void 0 ? { uv: te.uv } : {},
                  ...te.authFlags ? { authFlags: te.authFlags } : {}
                };
              } finally {
                te.prfOutput.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(Y), window.removeEventListener("pagehide", X);
          }),
          () => {
            if (!Z) throw new h("authorization_result_invalid", "standard upgrade key verification unlock is missing");
            return Z;
          }
        );
        return;
      }
      if (b.kind === "passkey-rotate-authorize") {
        let V;
        try {
          V = Gt(b.context.expiresAt);
        } catch (te) {
          C(te);
          return;
        }
        const L = b.context.mode !== void 0;
        let Z;
        const G = f0(b.context, {
          // Always show 「取消」 on two-passkey cards (desktop and phone); only legacy 1-for-1 omits it.
          ...L ? {} : { hideCancel: window.self === window.top },
          ...b.existingProviderId !== void 0 ? { existingProviderId: b.existingProviderId } : {},
          ...b.uiContext ? { uiContext: b.uiContext } : {},
          ...b.twoKey ? { twoKey: !0 } : {}
        }), X = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), Y = setTimeout(
          () => k.abort(new h("context_expired", "passkey rotation expired", !0)),
          V
        );
        window.addEventListener("pagehide", X, { once: !0 }), N(
          (async () => {
            for (; !k.signal.aborted; ) {
              let te = !1;
              if (await Ge(
                G,
                k.signal,
                (ze) => kt({
                  uiShowPending: vt,
                  visibilityTarget: ze,
                  requireParentSurface: !0
                }),
                async () => {
                  const ze = Gt(b.context.expiresAt), st = ci(b.wrapMeta), Zt = gx(b.context), sr = b.context.factors.length === 1 ? b.context.factors[0].credentialId : void 0;
                  try {
                    const xe = await Ga(
                      st,
                      Je(),
                      Zt,
                      k.signal,
                      ze,
                      sr
                    );
                    try {
                      Z = {
                        kind: "passkey-rotate-unlock",
                        assertion: xe.assertion,
                        prfOutput: Q(xe.prfOutput),
                        prfSalt: Q(xe.prfSalt)
                      };
                    } finally {
                      xe.prfOutput.fill(0);
                    }
                  } catch (xe) {
                    if (L && (kr(xe) || xe instanceof Error && xe.message === "passkey-cancelled")) {
                      if (Date.now() < Date.parse(b.context.expiresAt)) {
                        te = !0;
                        return;
                      }
                      throw new h("passkey_rotate_expired", "passkey rotation expired", !0, void 0, {
                        madePasskey: !1
                      });
                    }
                    throw xe;
                  }
                }
              ), Z) return;
              if (!te)
                throw new h("authorization_result_invalid", "passkey rotation unlock result is missing");
            }
            throw k.signal.reason ?? new h("authorization_cancelled", "passkey rotation cancelled", !0);
          })().finally(() => {
            clearTimeout(Y), window.removeEventListener("pagehide", X);
          }),
          () => {
            if (!Z) throw new h("authorization_result_invalid", "passkey rotation unlock result is missing");
            return Z;
          }
        );
        return;
      }
      if (b.kind === "passkey-rotate-create") {
        const V = b.expiresAtMs - Date.now();
        if ((!Number.isFinite(V) || V <= 0) && !(b.interactiveStep2 && window.self === window.top)) {
          C(new h("context_expired", "passkey rotation expired", !0));
          return;
        }
        if (b.interactiveStep2 && window.self === window.top) {
          let Y = !1, ie = !1, te = !1, ze = "step2", st = 1, Zt = b.retriesRemaining ?? Jn, sr, xe, He = (b.rejectedCredentialIds ?? []).map(($e) => q($e)), fe = null, nt;
          const ct = ($e, Ue) => {
            if (c) {
              try {
                if (Ue && Ue.length > 0) {
                  c.postMessage($e, window.location.origin, Ue);
                  return;
                }
              } catch {
              }
              try {
                c.postMessage($e, window.location.origin);
              } catch {
              }
            }
          }, dt = () => {
            clearTimeout(nt), window.removeEventListener("message", zt), window.removeEventListener("pagehide", Bl), fe?.abort(new h("authorization_cancelled", "step 2 cancelled", !0)), fe = null;
            for (const $e of He) $e.fill(0);
            He = [];
          }, Ei = ($e = "unknown", Ue = b.mode ?? "replace") => {
            if (te) return;
            Y = !0, ie = !1, clearTimeout(nt), fe?.abort(new h("passkey_rotate_expired", "passkey rotation expired", !0)), fe = null;
            for (const lt of He) lt.fill(0);
            He = [];
            const gt = fw({ vaultHost: b.vaultHost, outcome: $e, flow: Ue }), cr = mn(gt.title, gt.subtitle);
            document.body.classList.add("confirming", "compact-confirm"), cr.card.classList.add("confirm-card", "compact-card"), To(cr.body, gt.passkeyRotate);
            const Gs = It("passkeyTwoKeys.close");
            Gs.addEventListener("click", () => {
              te = !0, dt(), window.close();
            }), cr.footer.append(Gs);
          }, Ye = () => {
            Y || te || Ei("unknown", b.mode ?? "replace");
          }, Yt = () => {
            if (Y || te) return;
            if (Date.now() >= b.expiresAtMs) {
              Ye();
              return;
            }
            if (ze === "reencrypting") {
              const lt = mn("passkeyTwoKeys.replaceTitle", Oe(b.vaultHost));
              document.body.classList.add("confirming", "compact-confirm"), lt.card.classList.add("confirm-card", "compact-card"), To(lt.body, { stage: "two-keys-reencrypting", vaultHost: b.vaultHost });
              return;
            }
            const $e = ze === "revoke" ? HP(b.vaultHost, {
              ...b.uiContext?.targetKey ? { targetKey: b.uiContext.targetKey } : {},
              ...b.uiContext?.otherKey ? { otherKey: b.uiContext.otherKey } : {}
            }) : rf(b.vaultHost, {
              ...b.mode !== void 0 ? { mode: b.mode } : {},
              ...b.twoKey ? { twoKey: !0 } : {},
              phone: Kh(),
              ...b.existingProviderId !== void 0 ? { existingProviderId: b.existingProviderId } : {},
              ...b.uiContext ? { uiContext: b.uiContext } : {},
              ...sr ? { refusal: sr } : {},
              ...xe !== void 0 ? { confirmAttemptId: xe } : {}
            }), Ue = mn($e.title, $e.subtitle);
            document.body.classList.add("confirming", "compact-confirm"), Ue.card.classList.add("confirm-card", "compact-card"), To(Ue.body, $e.passkeyRotate);
            const gt = It($e.cancelLabel ?? "common.cancel");
            gt.classList.add("secondary"), gt.disabled = ie, gt.addEventListener("click", () => {
              if (!(Y || te || ie)) {
                if (Date.now() >= b.expiresAtMs) {
                  Ye();
                  return;
                }
                if (ze === "revoke") {
                  ze = "step2", Yt();
                  return;
                }
                te = !0, dt(), C(new h("authorization_cancelled", "passkey creation cancelled", !0));
              }
            });
            const cr = It($e.confirmLabel), Gs = ze === "step2" && Zt <= 0;
            if (cr.disabled = ie || Gs, cr.addEventListener("click", () => {
              if (Y || te || ie || ze === "step2" && Zt <= 0) return;
              if (Date.now() >= b.expiresAtMs) {
                Ye();
                return;
              }
              if (ze === "revoke") {
                ie = !0, ze = "reencrypting", Yt(), d({
                  type: "passkey-rotate-step2-revoke",
                  build: ue,
                  id: r,
                  attemptId: st
                });
                return;
              }
              const lt = st;
              ie = !0, cr.disabled = !0, gt.disabled = !0;
              const Vt = new AbortController();
              fe = Vt;
              const yo = b.prfSalt ? q(b.prfSalt) : ju(), Jx = He.map((mt) => new Uint8Array(mt));
              (async () => {
                try {
                  const mt = await ew({
                    rpId: Je(),
                    vaultUserHandle: b.vaultUserHandle,
                    displayName: "Avibe Vault",
                    authzCreationOptions: b.authzRegistrationOptions,
                    prfSalt: yo,
                    abortSignal: Vt.signal,
                    extraExcludeCredentialIds: Jx,
                    onCredentialCreated: (Qx) => {
                      d({
                        type: "passkey-rotate-step2-created-notice",
                        build: ue,
                        id: r,
                        attemptId: lt,
                        credentialId: Qx
                      });
                    }
                  });
                  if (Y || te || Vt.signal.aborted || Date.now() >= b.expiresAtMs) {
                    mt.prfOutput.fill(0), Date.now() >= b.expiresAtMs && Ye();
                    return;
                  }
                  const Ii = mt.prfOutput, Zs = new Uint8Array(mt.prfSalt);
                  try {
                    ct(
                      {
                        type: "passkey-rotate-step2-attempt",
                        build: ue,
                        id: r,
                        attemptId: lt,
                        credentialId: mt.credentialId,
                        registration: mt.authzRegistration,
                        prfOutput: Ii,
                        prfSalt: Zs
                      },
                      [Ii.buffer, Zs.buffer]
                    );
                  } finally {
                    Ii.byteLength > 0 && Ii.fill(0), Zs.byteLength > 0 && Zs.fill(0);
                  }
                } catch (mt) {
                  if (Y || te || Vt.signal.aborted) return;
                  if (Date.now() >= b.expiresAtMs) {
                    Ye();
                    return;
                  }
                  if (mt instanceof Vc) {
                    d({
                      type: "passkey-rotate-step2-error",
                      build: ue,
                      id: r,
                      attemptId: lt,
                      code: "passkey_prf_unavailable",
                      ...mt.createdCredentialId ? { createdCredentialId: mt.createdCredentialId } : {}
                    });
                    return;
                  }
                  if (CI(mt)) {
                    d({
                      type: "passkey-rotate-step2-error",
                      build: ue,
                      id: r,
                      attemptId: lt,
                      code: "passkey_same_store_blocked",
                      fromInvalidState: !0
                    });
                    return;
                  }
                  if (kr(mt) || mt instanceof Error && mt.message === "passkey-cancelled") {
                    const Ii = PI(mt);
                    d({
                      type: "passkey-rotate-step2-error",
                      build: ue,
                      id: r,
                      attemptId: lt,
                      code: "passkey_cancelled",
                      ...Ii ? { createdCredentialId: Ii } : {}
                    });
                    return;
                  }
                  te = !0, dt(), C(mt);
                } finally {
                  fe === Vt && (fe = null), yo.fill(0);
                }
              })();
            }), Ue.footer.append(gt, cr), $e.quietConfirmLabel && $e.quietConfirmAttemptId !== void 0) {
              if ($e.quietConfirmHint) {
                const yo = document.createElement("p");
                yo.className = "pk-two-aside dynamic", ae(yo, $e.quietConfirmHint), Ue.footer.append(yo);
              }
              const lt = $e.quietConfirmAttemptId, Vt = document.createElement("button");
              Vt.type = "button", Vt.className = "pk-two-quiet-btn dynamic", Vt.disabled = ie, ae(Vt, $e.quietConfirmLabel), Vt.addEventListener("click", () => {
                if (!(Y || te || ie)) {
                  if (Date.now() >= b.expiresAtMs) {
                    Ye();
                    return;
                  }
                  ie = !0, Vt.disabled = !0, cr.disabled = !0, gt.disabled = !0, d({
                    type: "passkey-rotate-step2-confirm-legacy-apple",
                    build: ue,
                    id: r,
                    attemptId: lt
                  });
                }
              }), Ue.footer.append(Vt);
            }
            if ($e.secondaryLinkLabel && ze === "step2") {
              const lt = document.createElement("button");
              lt.type = "button", lt.className = "pk-two-link dynamic", lt.disabled = ie, ae(lt, $e.secondaryLinkLabel), lt.addEventListener("click", () => {
                if (!(Y || te || ie)) {
                  if (Date.now() >= b.expiresAtMs) {
                    Ye();
                    return;
                  }
                  ze = "revoke", Yt();
                }
              }), Ue.footer.append(lt);
            }
          }, zt = ($e) => {
            if ($e.origin !== window.location.origin || c && $e.source !== c) return;
            const Ue = $e.data;
            if (!(!Ue || Ue.id !== r || !ai(Ue.build)))
              if (Ue.type === "passkey-rotate-step2-feedback") {
                if (Y || te) return;
                ie = !1, st = Math.max(st + 1, Ue.nextAttemptId), Zt = Ue.retriesRemaining, sr = Ue.refusal ?? void 0, xe = Ue.confirmAttemptId;
                for (const gt of He) gt.fill(0);
                He = Ue.rejectedCredentialIds.map((gt) => q(gt)), Yt();
              } else if (Ue.type === "passkey-rotate-step2-done") {
                te = !0, dt();
                const gt = mn("passkeyTwoKeys.preparingTitle", Oe(b.vaultHost));
                document.body.classList.add("confirming", "compact-confirm"), gt.card.classList.add("confirm-card", "compact-card"), To(gt.body, { stage: "two-keys-preparing", vaultHost: b.vaultHost }), setTimeout(() => window.close(), Sf);
              } else Ue.type === "passkey-rotate-step2-expired" ? Ei(Ue.outcome, Ue.flow) : Ue.type === "authorization-dismiss" && (te = !0, dt(), window.close());
          }, Bl = () => {
            te || (te = !0, dt(), Y || d({
              type: "authorization-error",
              build: ue,
              id: r,
              code: "authorization_window_closed",
              message: "authorization window closed",
              retryable: !0
            }));
          };
          if (window.addEventListener("message", zt), window.addEventListener("pagehide", Bl, { once: !0 }), !Number.isFinite(V) || V <= 0) {
            Ye(), d({
              type: "authorization-error",
              build: ue,
              id: r,
              code: "passkey_rotate_expired",
              message: "passkey rotation expired",
              retryable: !0
            });
            return;
          }
          nt = setTimeout(Ye, V), Yt();
          return;
        }
        let L;
        const Z = rf(b.vaultHost, {
          hideCancel: window.self === window.top,
          ...b.mode !== void 0 ? { mode: b.mode } : {},
          ...b.twoKey ? { twoKey: !0 } : {},
          ...b.existingProviderId !== void 0 ? { existingProviderId: b.existingProviderId } : {},
          ...b.uiContext ? { uiContext: b.uiContext } : {}
        }), G = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), X = setTimeout(
          () => k.abort(new h("context_expired", "passkey rotation expired", !0)),
          V
        );
        window.addEventListener("pagehide", G, { once: !0 }), N(
          Ge(
            Z,
            k.signal,
            (Y) => kt({
              uiShowPending: vt,
              visibilityTarget: Y,
              requireParentSurface: !0
            }),
            async () => {
              if (Date.now() >= b.expiresAtMs)
                throw new h("context_expired", "passkey rotation expired", !0);
              const Y = b.prfSalt ? q(b.prfSalt) : ju(), ie = (b.rejectedCredentialIds ?? []).map((te) => q(te));
              try {
                const te = await ew({
                  rpId: Je(),
                  vaultUserHandle: b.vaultUserHandle,
                  displayName: "Avibe Vault",
                  authzCreationOptions: b.authzRegistrationOptions,
                  prfSalt: Y,
                  abortSignal: k.signal,
                  extraExcludeCredentialIds: ie
                });
                try {
                  L = {
                    kind: "passkey-rotate-created",
                    credentialId: te.credentialId,
                    registration: te.authzRegistration,
                    prfOutput: Q(te.prfOutput),
                    prfSalt: Q(te.prfSalt)
                  };
                } finally {
                  te.prfOutput.fill(0);
                }
              } finally {
                Y.fill(0);
                for (const te of ie) te.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(X), window.removeEventListener("pagehide", G);
          }),
          () => {
            if (!L) throw new h("authorization_result_invalid", "passkey rotation creation result is missing");
            return L;
          }
        );
        return;
      }
      if (b.kind === "passkey-rotate-verify") {
        let V;
        try {
          V = Gt(b.context.expiresAt);
        } catch (xe) {
          C(xe);
          return;
        }
        const L = b.context.mode !== void 0, Z = b.context.mode ?? "replace", G = Date.parse(b.context.expiresAt);
        let X;
        const Y = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0));
        if (!L) {
          const xe = of(b.context, {
            hideCancel: window.self === window.top,
            ...b.uiContext?.newProviderId !== void 0 ? { newProviderId: b.uiContext.newProviderId } : {}
          }), He = setTimeout(
            () => k.abort(new h("context_expired", "passkey rotation expired", !0)),
            V
          );
          window.addEventListener("pagehide", Y, { once: !0 }), N(
            Ge(
              xe,
              k.signal,
              (fe) => kt({
                uiShowPending: vt,
                visibilityTarget: fe,
                requireParentSurface: !0
              }),
              async () => {
                const fe = Gt(b.context.expiresAt), nt = ci(b.stagedNewWrapMeta), ct = Ef(b.context), dt = await Ga(
                  nt,
                  Je(),
                  ct,
                  k.signal,
                  fe,
                  b.context.factor.credentialId
                );
                try {
                  X = {
                    kind: "passkey-rotate-unlock",
                    assertion: dt.assertion,
                    prfOutput: Q(dt.prfOutput),
                    prfSalt: Q(dt.prfSalt)
                  };
                } finally {
                  dt.prfOutput.fill(0);
                }
              }
            ).finally(() => {
              clearTimeout(He), window.removeEventListener("pagehide", Y);
            }),
            () => {
              if (!X) throw new h("authorization_result_invalid", "passkey rotation verification result is missing");
              return X;
            }
          );
          return;
        }
        let ie = !1, te = !1;
        const ze = (xe = "unknown", He = Z) => {
          if (te) return;
          ie = !0, clearTimeout(Zt);
          const fe = fw({ vaultHost: b.context.vaultHost, outcome: xe, flow: He }), nt = mn(fe.title, fe.subtitle);
          document.body.classList.add("confirming", "compact-confirm"), nt.card.classList.add("confirm-card", "compact-card"), To(nt.body, fe.passkeyRotate);
          const ct = It("passkeyTwoKeys.close");
          ct.addEventListener("click", () => {
            te = !0, window.removeEventListener("message", st), window.removeEventListener("pagehide", Y), window.close();
          }), nt.footer.append(ct);
        }, st = (xe) => {
          if (xe.origin !== window.location.origin || c && xe.source !== c) return;
          const He = xe.data;
          !He || He.id !== r || !ai(He.build) || (He.type === "passkey-rotate-step2-expired" ? ze(He.outcome, He.flow) : He.type === "authorization-dismiss" && (te = !0, clearTimeout(Zt), window.removeEventListener("message", st), window.removeEventListener("pagehide", Y), window.close()));
        };
        window.addEventListener("message", st), window.addEventListener("pagehide", Y, { once: !0 });
        const Zt = setTimeout(
          () => k.abort(new h("passkey_rotate_expired", "passkey rotation expired", !0, void 0, { madePasskey: !0 })),
          V
        );
        (async () => {
          let xe = 0, He = !1;
          for (; !k.signal.aborted && !ie; ) {
            let fe = !1;
            const nt = of(b.context, {
              ...b.uiContext?.newProviderId !== void 0 ? { newProviderId: b.uiContext.newProviderId } : {},
              ...He ? { failed: !0 } : {}
            });
            if (await Ge(
              nt,
              k.signal,
              (ct) => kt({
                uiShowPending: vt,
                visibilityTarget: ct,
                requireParentSurface: !0
              }),
              async () => {
                const ct = Gt(b.context.expiresAt), dt = ci(b.stagedNewWrapMeta), Ei = Ef(b.context);
                let Ye, Yt;
                try {
                  Ye = await Ga(
                    dt,
                    Je(),
                    Ei,
                    k.signal,
                    ct,
                    b.context.factor.credentialId
                  ), Yt = (await ws(b.stagedNewWrapMeta, {
                    kind: "passkey",
                    prfOutput: Ye.prfOutput,
                    prfSalt: Ye.prfSalt,
                    ...bi(Ye.assertion)
                  })).vmk, Yt.fill(0), Yt = void 0, X = {
                    kind: "passkey-rotate-unlock",
                    assertion: Ye.assertion,
                    prfOutput: Q(Ye.prfOutput),
                    prfSalt: Q(Ye.prfSalt)
                  };
                } catch (zt) {
                  if (kr(zt) || zt instanceof Error && zt.message === "passkey-cancelled") {
                    if (Date.now() < G) {
                      fe = !0;
                      return;
                    }
                    throw new h(
                      "passkey_rotate_expired",
                      "passkey rotation expired",
                      !0,
                      void 0,
                      { madePasskey: !0 }
                    );
                  }
                  if (zt instanceof Error && zt.message === "passkey-prf-unavailable" || zt instanceof h && [
                    "passkey_prf_unavailable",
                    "passkey_prf_mismatch",
                    "passkey_wrong_credential",
                    "passkey_uv_missing"
                  ].includes(zt.code)) {
                    if (xe += 1, xe < Jn && Date.now() < G) {
                      fe = !0;
                      return;
                    }
                    throw new h(
                      "passkey_rotate_expired",
                      "passkey verification retry limit reached",
                      !0,
                      void 0,
                      { madePasskey: !0 }
                    );
                  }
                  throw zt;
                } finally {
                  Yt?.fill(0), Ye?.prfOutput.fill(0);
                }
              }
            ), X) return;
            if (fe) {
              He = !0;
              continue;
            }
            throw new h("authorization_result_invalid", "passkey rotation verification result is missing");
          }
          throw k.signal.reason ?? new h("passkey_rotate_expired", "passkey rotation expired", !0, void 0, { madePasskey: !0 });
        })().then(
          () => {
            if (te = !0, clearTimeout(Zt), window.removeEventListener("message", st), window.removeEventListener("pagehide", Y), !X) {
              C(new h("authorization_result_invalid", "passkey rotation verification result is missing"));
              return;
            }
            d({ type: "authorization-approved", build: ue, id: r, result: X }), setTimeout(() => window.close(), 250);
          },
          (xe) => {
            if (clearTimeout(Zt), xe instanceof h && (xe.code === "passkey_rotate_expired" || xe.code === "context_expired")) {
              ze("unknown", Z), d({
                type: "authorization-error",
                build: ue,
                id: r,
                code: "passkey_rotate_expired",
                message: "passkey rotation expired",
                retryable: !0,
                madePasskey: !0
              });
              return;
            }
            te = !0, window.removeEventListener("message", st), window.removeEventListener("pagehide", Y), C(xe);
          }
        );
        return;
      }
      if (b.kind !== "signing-policy-downgrade") {
        C(new h("authorization_request_invalid", "authorization request kind is invalid"));
        return;
      }
      try {
        hi(b.context);
      } catch (V) {
        C(V);
        return;
      }
      let $, M;
      const D = jv(b.context);
      N(
        Ge(
          D,
          k.signal,
          (V) => kt({
            uiShowPending: vt,
            visibilityTarget: V,
            requireParentSurface: !0
          }),
          async () => {
            hi(b.context);
            const V = await eO(b.context, k.signal, b.prfProbe);
            $ = V.assertion, M = V.prfProbe;
          }
        ),
        () => {
          if (!$) throw new h("authorization_result_invalid", "policy assertion is missing");
          return { kind: "assertion", assertion: $, ...M ? { prfProbe: M } : {} };
        }
      );
      return;
    }
    if (b.passkey !== "unlock") {
      let $ = { kind: "confirmed" };
      const M = async () => {
        if (b.passkey !== "none") {
          if (!b.prompt.challenge) throw new h("invalid_payload", "authorization challenge is missing");
          await $g({
            wrapMeta: b.wrapMeta,
            challenge: b.prompt.challenge,
            abortSignals: [k.signal]
          });
        }
      };
      N(Ge(mf(b.prompt), k.signal, void 0, M), () => $);
      return;
    }
    let I;
    const A = Me(b.wrapMeta).copies.length, _ = yp(b.wrapMeta), S = _.map(($) => $.entry), O = /* @__PURE__ */ new Set(), z = /* @__PURE__ */ new Map();
    let P = !1, E, T = b.preferredCredentialId, B = { kind: "initial" };
    const U = b.uiContext?.subject ?? (typeof b.prompt.subtitle == "object" && "text" in b.prompt.subtitle ? b.prompt.subtitle.text : ne("passkeyRotate.vault"));
    N((async () => {
      for (; !k.signal.aborted; ) {
        let $;
        const M = B.kind === "initial" ? mf(b.prompt) : B.kind === "open-with-other" ? p0({
          subject: U,
          failedKey: Jd(b.uiContext, _, B.failedIndex),
          otherKey: Jd(b.uiContext, _, B.otherIndex)
        }) : h0({ subject: U, only: B.only });
        try {
          await Ge(M, k.signal, void 0, async () => {
            let D, V;
            try {
              D = await ia(S, Je(), k.signal, T);
              const L = await ws(b.wrapMeta, {
                kind: "passkey",
                prfOutput: D.prfOutput,
                prfSalt: D.prfSalt,
                ...D.credentialId ? { credentialId: D.credentialId } : {},
                ...D.uv !== void 0 ? { uv: D.uv } : {},
                ...D.authFlags ? { authFlags: D.authFlags } : {}
              });
              V = L.vmk, V.fill(0), V = void 0, O.delete(L.copyIndex);
              const Z = Array.from(O).sort((X, Y) => X - Y), G = Th(z);
              I = {
                kind: "unlock",
                prfOutput: Q(D.prfOutput),
                prfSalt: Q(D.prfSalt),
                ...D.credentialId ? { credentialId: D.credentialId } : {},
                ...D.uv !== void 0 ? { uv: D.uv } : {},
                ...D.authFlags ? { authFlags: D.authFlags } : {},
                ...Z.length > 0 ? { driftedCopyIndices: Z } : {},
                ...G.length > 0 ? { driftedDiagnostics: G } : {}
              };
            } catch (L) {
              if (kr(L) || L instanceof Error && L.message === "passkey-cancelled") {
                if (B.kind !== "initial") {
                  $ = B;
                  return;
                }
                throw L;
              }
              if (L instanceof h && L.code === "passkey_prf_mismatch") {
                const Z = L.diagnostics?.copy_index ?? (A === 1 ? 0 : void 0);
                if (Z === void 0) throw L;
                const G = Go(L.diagnostics);
                P = !0, E = G, G && z.set(Z, G), O.add(Z), d({
                  type: "authorization-unlock-mismatch",
                  build: ue,
                  id: r,
                  ...G ? { diagnostics: G } : {}
                });
                const X = _.find(
                  (Y) => Y.copyIndex !== Z && !O.has(Y.copyIndex)
                );
                X ? (T = X.entry.credentialId, $ = { kind: "open-with-other", failedIndex: Z, otherIndex: X.copyIndex }) : (T = void 0, $ = { kind: "nothing-opens", only: A <= 1 });
                return;
              }
              throw L;
            } finally {
              V?.fill(0), D?.prfOutput.fill(0);
            }
          });
        } catch (D) {
          throw P && Oh(D) ? new h("passkey_prf_mismatch", void 0, !1, E) : D;
        }
        if (I) return;
        if ($) {
          B = $;
          continue;
        }
        throw new h("authorization_failed", "vault unlock did not complete");
      }
      throw P ? new h("passkey_prf_mismatch", void 0, !1, E) : new h("authorization_cancelled", "authorization cancelled", !0);
    })(), () => {
      if (!I) throw new h("authorization_result_invalid", "authorization unlock result is missing");
      return I;
    });
  }, x = (b) => {
    if (b.origin !== window.location.origin) return;
    const k = b.data;
    if (!k || k.id !== r || !ai(k.build)) return;
    if (k.type === "authorization-dismiss") {
      u && !l && b.source === c && (l = !0, g && clearInterval(g), y && clearTimeout(y), window.removeEventListener("message", x), window.close());
      return;
    }
    if (k.type !== "authorization-request" || l) return;
    const R = u ? b.source === c ? c : void 0 : s().find((K) => K === b.source);
    if (R) {
      c = R;
      try {
        v(p8(k.request));
      } catch (K) {
        const H = De(K, "authorization_request_invalid");
        d({
          type: "authorization-error",
          build: ue,
          id: r,
          ...H.toPayload()
        });
      }
    }
  };
  window.addEventListener("message", x), m(), g = setInterval(m, 500);
}
function fB() {
  if (window.self !== window.top || Nf().has("mode")) return;
  const e = document.querySelector("#page .body");
  e && ae(e, "sandbox.intro");
}
Ee.register("handshake", (e) => {
  const t = e ?? {}, n = typeof t.expectedBuildHash == "string" ? t.expectedBuildHash : null;
  if (typeof t.parentOrigin != "string" || typeof t.nonce != "string" || t.nonce.length < 16)
    throw new h("invalid_handshake", "handshake must include parentOrigin and nonce");
  if (n !== null && n !== ue.buildHash)
    throw new h("build_hash_mismatch", "sandbox build hash does not match parent expectation");
  const r = r8(t.appearance);
  r && Pl(r);
  const i = Bg ? xt() : Ap(t.policy === void 0 ? void 0 : Sp(t.policy));
  return Bg = !0, {
    accepted: !0,
    channel: ei,
    version: ti,
    sandboxOrigin: window.location.origin,
    build: ue,
    policy: i
  };
});
Ee.register("set-appearance", (e) => (Pl(Ux(e)), { accepted: !0 }));
Ee.register("status", (e) => {
  const t = a8(e);
  try {
    t.wrapMeta && un(t.wrapMeta);
    const n = un(), r = xt();
    return {
      ...n,
      policy: r,
      session: {
        ...n.expiresAt !== void 0 ? { expiresAt: n.expiresAt } : {},
        strict: r.strictApprovals
      }
    };
  } catch (n) {
    throw De(n, "invalid_wrap_meta");
  }
});
Ee.register("setup", T8);
Ee.register("unlock", O8);
Ee.register("lock", () => (Vs(), Hs(), ln("vault locked"), { ...jt({ broadcast: !0, reason: "manual-lock" }), policy: xt() }));
Ee.register("seal", R8);
Ee.register("sealHdWallet", B8);
Ee.register("reveal", K8);
Ee.register("sign", $8);
Ee.register("approveRelease", U8);
Ee.register("deleteAuthzAssertion", dB);
Ee.register("authorizeSigningPolicyDowngrade", H8);
Ee.register("authorizeStandardReveal", N8);
Ee.register("beginStandardUpgrade", M8);
Ee.register("authorizeStandardUpgrade", F8);
Ee.register("completeStandardUpgrade", j8);
Ee.register("cancelStandardUpgrade", V8);
Ee.register("beginStandardUpgradeKey", W8);
Ee.register("authorizeStandardUpgradeKey", G8);
Ee.register("completeStandardUpgradeKey", Z8);
Ee.register("cancelStandardUpgradeKey", Y8);
Ee.register("verifyStandardUpgradeKey", X8);
Ee.register("authorizePasskeyRotate", rB);
Ee.register("createReplacementPasskey", iB);
Ee.register("verifyReplacementPasskey", oB);
Ee.register("revokePasskeyRotate", aB);
Ee.register("cancelPasskeyRotate", sB);
Ee.register("resolvePasskeyRotateExpired", cB);
yl(() => ln("vault lifecycle reset"));
WP((e) => {
  e.preservePasskeyRotateCustody || ln("superseded by another vault operation");
});
aI((e) => Ee.emit("vault.state", e));
NP((e) => Ee.emit(e));
await p1();
Ee.start();
window.addEventListener("pagehide", () => {
  Vs(), Hs(), ln("sandbox unloaded"), wI();
});
window.addEventListener("beforeunload", () => {
  ln("passkey rotation interrupted by unload");
});
lB();
uB();
fB();
window.self !== window.top && document.body.classList.add("embedded");
const Yx = globalThis.crypto, pB = { webcrypto: Yx }, Xx = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: pB,
  webcrypto: Yx
}, Symbol.toStringTag, { value: "Module" }));
export {
  p8 as decodeAuthorizationRequest,
  f8 as serializeAuthorizationRequest
};
