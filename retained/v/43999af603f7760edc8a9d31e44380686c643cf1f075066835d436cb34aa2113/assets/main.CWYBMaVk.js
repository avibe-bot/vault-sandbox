function Ug(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in e && e.BYTES_PER_ELEMENT === 1;
}
function Xn(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(`${n}expected number, got ${typeof e}`);
  }
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new RangeError(`${n}expected integer >= 0, got ${e}`);
  }
}
function Jn(e, t, n = "") {
  const r = Ug(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const a = n && `"${n}" `, s = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`, d = a + "expected Uint8Array" + s + ", got " + c;
    throw r ? new RangeError(d) : new TypeError(d);
  }
  return e;
}
function Hg(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new TypeError("Hash must wrapped by utils.createHasher");
  if (Xn(e.outputLen), Xn(e.blockLen), e.outputLen < 1)
    throw new Error('"outputLen" must be >= 1');
  if (e.blockLen < 1)
    throw new Error('"blockLen" must be >= 1');
}
function jo(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function Ef(e, t) {
  Jn(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new RangeError('"digestInto() output" expected to be of length >=' + n);
}
function Zx(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function Qn(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Cl(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Rn(e, t) {
  return e << 32 - t | e >>> t;
}
function qs(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const Yx = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function Xx(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function Jx(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = Xx(e[t]);
  return e;
}
const Oh = Yx ? (e) => e : Jx, Lg = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", Qx = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function If(e) {
  if (Jn(e), Lg)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += Qx[e[n]];
  return t;
}
const ar = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function Rh(e) {
  if (e >= ar._0 && e <= ar._9)
    return e - ar._0;
  if (e >= ar.A && e <= ar.F)
    return e - (ar.A - 10);
  if (e >= ar.a && e <= ar.f)
    return e - (ar.a - 10);
}
function Pf(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  if (Lg)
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
    const a = Rh(e.charCodeAt(o)), s = Rh(e.charCodeAt(o + 1));
    if (a === void 0 || s === void 0) {
      const c = e[o] + e[o + 1];
      throw new RangeError('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = a * 16 + s;
  }
  return r;
}
function e1(...e) {
  let t = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    Jn(i), t += i.length;
  }
  const n = new Uint8Array(t);
  for (let r = 0, i = 0; r < e.length; r++) {
    const o = e[r];
    n.set(o, i), i += o.length;
  }
  return n;
}
function Yd(e, t = {}) {
  const n = (i, o) => e(o).update(i).digest(), r = e(void 0);
  return n.outputLen = r.outputLen, n.blockLen = r.blockLen, n.canXOF = r.canXOF, n.create = (i) => e(i), Object.assign(n, t), Object.freeze(n);
}
function Tf(e = 32) {
  Xn(e, "bytesLength");
  const t = typeof globalThis == "object" ? globalThis.crypto : null;
  if (typeof t?.getRandomValues != "function")
    throw new Error("crypto.getRandomValues must be defined");
  if (e > 65536)
    throw new RangeError(`"bytesLength" expected <= 65536, got ${e}`);
  return t.getRandomValues(new Uint8Array(e));
}
const zg = (e) => ({
  // Current NIST hashAlgs suffixes used here fit in one DER subidentifier octet.
  // Larger suffix values would need base-128 OID encoding and a different length byte.
  oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, e])
});
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const xe = (e, t, n) => Jn(e, t, n), Ng = Xn, X = If, tn = (...e) => e1(...e), Qe = (e) => Pf(e), Cf = Ug, Of = (e) => Tf(e), Jc = /* @__PURE__ */ BigInt(0), Su = /* @__PURE__ */ BigInt(1);
function pi(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function Rf(e) {
  if (typeof e == "bigint") {
    if (!Kc(e))
      throw new RangeError("positive bigint expected, got " + e);
  } else
    Ng(e);
  return e;
}
function Qc(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected number, got type=" + typeof e);
  }
  if (!Number.isSafeInteger(e)) {
    const n = t && `"${t}" `;
    throw new RangeError(n + "expected safe integer, got " + e);
  }
}
function Gs(e) {
  const t = Rf(e).toString(16);
  return t.length & 1 ? "0" + t : t;
}
function Mg(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  return e === "" ? Jc : BigInt("0x" + e);
}
function Os(e) {
  return Mg(If(e));
}
function Vo(e) {
  return Mg(If(Au(Jn(e)).reverse()));
}
function Bf(e, t) {
  if (Xn(t), t === 0)
    throw new RangeError("zero length");
  e = Rf(e);
  const n = e.toString(16);
  if (n.length > t * 2)
    throw new RangeError("number too large");
  return Pf(n.padStart(t * 2, "0"));
}
function Dg(e, t) {
  return Bf(e, t).reverse();
}
function re(e, t) {
  if (e = xe(e), t = xe(t), e.length !== t.length)
    return !1;
  let n = 0;
  for (let r = 0; r < e.length; r++)
    n |= e[r] ^ t[r];
  return n === 0;
}
function Au(e) {
  return Uint8Array.from(xe(e));
}
function t1(e) {
  if (typeof e != "string")
    throw new TypeError("ascii string expected, got " + typeof e);
  return Uint8Array.from(e, (t, n) => {
    const r = t.charCodeAt(0);
    if (t.length !== 1 || r > 127)
      throw new RangeError(`string contains non-ASCII character "${e[n]}" with code ${r} at position ${n}`);
    return r;
  });
}
const Kc = (e) => typeof e == "bigint" && Jc <= e;
function n1(e, t, n) {
  return Kc(e) && Kc(t) && Kc(n) && t <= e && e < n;
}
function ed(e, t, n, r) {
  if (!n1(t, n, r))
    throw new RangeError("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function Kf(e) {
  if (e < Jc)
    throw new Error("expected non-negative bigint, got " + e);
  let t;
  for (t = 0; e > Jc; e >>= Su, t += 1)
    ;
  return t;
}
const $f = (e) => (Su << BigInt(e)) - Su;
function r1(e, t, n) {
  if (Xn(e, "hashLen"), Xn(t, "qByteLen"), typeof n != "function")
    throw new TypeError("hmacFn must be a function");
  const r = (w) => new Uint8Array(w), i = Uint8Array.of(), o = Uint8Array.of(0), a = Uint8Array.of(1), s = 1e3;
  let c = r(e), d = r(e), l = 0;
  const u = () => {
    c.fill(1), d.fill(0), l = 0;
  }, f = (...w) => n(d, tn(c, ...w)), p = (w = i) => {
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
    return tn(...m);
  };
  return (w, m) => {
    u(), p(w);
    let v;
    for (; (v = m(y())) === void 0; )
      p();
    return u(), v;
  };
}
function ua(e, t = {}, n = {}) {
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
const Bh = () => {
  throw new Error("not implemented");
}, Xr = "avibe.vault.crypto", Jr = 2, de = {
  sandboxVersion: "0.1.0",
  // Resource hashes are the authority; this source-input identity additionally
  // binds ready/handshake and same-release top-level ceremony pairing.
  buildHash: "43999af603f7760edc8a9d31e44380686c643cf1f075066835d436cb34aa2113"
};
function Fg(e) {
  if (!Xd(e)) return;
  const { up: t, uv: n, be: r, bs: i } = e;
  if (!(typeof t != "boolean" || typeof n != "boolean" || typeof r != "boolean" || typeof i != "boolean"))
    return { up: t, uv: n, be: r, bs: i };
}
function Kh(e) {
  if (!Xd(e)) return;
  const t = Fg(e.auth_flags), { factor_match: n, copy_index: r } = e, i = {};
  return t && (i.auth_flags = t), (n === "matched" || n === "unmatched" || n === "unknown") && (i.factor_match = n), n === "matched" && typeof r == "number" && Number.isInteger(r) && r >= 0 && r < 4294967295 && (i.copy_index = r), t || i.factor_match ? i : void 0;
}
function $h(e) {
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
    const a = $h(t);
    super(a ?? n ?? t), this.code = t, this.retryable = r, a && (this.diagnostics = Kh(i)), t === "passkey_rotate_expired" && typeof o?.madePasskey == "boolean" && (this.madePasskey = o.madePasskey);
  }
  toPayload() {
    const t = $h(this.code), n = t ? Kh(this.diagnostics) : void 0;
    return {
      code: this.code,
      message: t ?? this.message,
      retryable: this.retryable,
      ...n ? { diagnostics: n } : {},
      ...this.code === "passkey_rotate_expired" && typeof this.madePasskey == "boolean" ? { madePasskey: this.madePasskey } : {}
    };
  }
}
function Uh(e) {
  let t;
  try {
    t = new URL(e);
  } catch {
    return !1;
  }
  const n = t.hostname.toLowerCase();
  return n === "localhost" || n === "127.0.0.1" || n === "::1" || n === "[::1]" ? t.protocol === "http:" || t.protocol === "https:" : !!(t.protocol === "https:" && (n === "avibe.bot" || n.endsWith(".avibe.bot")));
}
function i1(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return t.channel === Xr && t.version === Jr && typeof t.id == "string" && t.id.length > 0 && typeof t.op == "string";
}
const o1 = /^[A-Za-z0-9_-]{16,128}$/;
function Xd(e) {
  return typeof e == "object" && e !== null;
}
function a1(e) {
  return Xd(e) ? e.channel === Xr && e.version === Jr && e.kind === "event" && e.event === "confirm.surface" : !1;
}
class s1 {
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
        channel: Xr,
        version: Jr,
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
      channel: Xr,
      version: Jr,
      build: de,
      capabilities: {
        operations: Array.from(this.handlers.keys())
      }
    });
  }
  async onMessage(t) {
    if (window.parent === window || t.source !== window.parent || !Uh(t.origin)) return;
    if (a1(t.data)) {
      if (t.origin === this.pinnedParentOrigin && t.source === this.pinnedSource) {
        const c = t.data.surface ?? t.data.payload;
        c !== void 0 && this.recordParentSurfaceEvent(t.data, c);
      }
      return;
    }
    if (!i1(t.data)) return;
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
    if (n.authorizationWindow !== void 0 && (typeof n.authorizationWindow != "string" || !o1.test(n.authorizationWindow))) {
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
        channel: Xr,
        version: Jr,
        id: n.id,
        ok: !0,
        result: c
      });
    } catch (c) {
      const d = c instanceof h ? c.toPayload() : { code: "internal_error", retryable: !1 };
      this.reply(t.source, { channel: Xr, version: Jr, id: n.id, ok: !1, error: d }), r && this.clearPin();
    } finally {
      this.activeSurfaceSlots.delete(n.id);
    }
  }
  validateInitialHandshake(t, n) {
    if (t.op !== "handshake" || !Xd(t.payload)) return null;
    const r = t.payload.parentOrigin, i = t.payload.nonce;
    return typeof r != "string" || r !== n || !Uh(r) || typeof i != "string" || i.length < 16 || i.length > 256 ? null : i;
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
    return { channel: Xr, version: Jr, id: t, ok: !1, error: { code: n, message: r, retryable: i } };
  }
  reply(t, n) {
    !t || this.pinnedParentOrigin === null || t.postMessage(n, this.pinnedParentOrigin);
  }
  postToParent(t, n) {
    t.postMessage(n, "*");
  }
}
function Uf() {
  return new URLSearchParams((window.location.hash ?? "").slice(1));
}
function jg(e, t, n, r = {}) {
  const i = new URL(window.location.href);
  return de.buildHash !== "dev" && (i.pathname = `/v/${de.buildHash}/index.html`), i.search = "", i.hash = new URLSearchParams({ mode: e, id: t, ...n, ...r }).toString(), i.toString();
}
function ii(e) {
  if (!e || typeof e != "object") return !1;
  const t = e;
  return t.buildHash === de.buildHash && t.sandboxVersion === de.sandboxVersion;
}
async function c1() {
  if (de.buildHash === "dev") return;
  const e = new URL(window.location.href);
  if (e.pathname !== `/v/${de.buildHash}/index.html` || e.search)
    throw new Error("Sandbox release document URL mismatch");
  const t = document.querySelectorAll('link[rel="stylesheet"]');
  if (t.length !== 1 || !t[0].integrity.startsWith("sha256-") || !t[0].href.startsWith(`${e.origin}/v/${de.buildHash}/assets/`))
    throw new Error("Sandbox release stylesheet is not pinned");
  const n = t[0];
  n.sheet || await new Promise((r, i) => {
    const o = () => s(new Error("Sandbox release stylesheet failed integrity or loading")), a = () => n.sheet ? s() : o(), s = (d) => {
      clearTimeout(c), n.removeEventListener("load", a), n.removeEventListener("error", o), window.removeEventListener("load", a), window.removeEventListener("pagehide", o), d ? i(d) : r();
    }, c = setTimeout(o, 1e4);
    n.addEventListener("load", a, { once: !0 }), n.addEventListener("error", o, { once: !0 }), window.addEventListener("load", a, { once: !0 }), window.addEventListener("pagehide", o, { once: !0 }), (n.sheet || document.readyState === "complete") && a();
  });
}
class Cn extends Error {
  constructor(t) {
    let n;
    t instanceof Error ? n = t.message : typeof t == "string" ? n = t : n = "", super(n), this.name = this.constructor.name;
  }
}
class Hn extends Cn {
}
class $c extends Cn {
}
class Zs extends Cn {
}
class d1 extends Cn {
}
class l1 extends Cn {
}
class u1 extends Cn {
}
class f1 extends Cn {
}
class p1 extends Cn {
}
class h1 extends Cn {
}
class y1 extends Cn {
}
class Hf extends Cn {
}
const w1 = {}, Vg = g1(globalThis, w1);
function g1(e, t) {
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
async function m1() {
  if (Vg !== void 0 && globalThis.crypto !== void 0)
    return globalThis.crypto.subtle;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Wx);
    return e.subtle;
  } catch (e) {
    throw new Hf(e);
  }
}
class Lf {
  constructor() {
    Object.defineProperty(this, "_api", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    });
  }
  async _setup() {
    this._api === void 0 && (this._api = await m1());
  }
}
const Or = {
  Base: 0,
  Psk: 1,
  Auth: 2,
  AuthPsk: 3
}, Hh = {
  DhkemX25519HkdfSha256: 32
}, Wg = {
  HkdfSha256: 1
}, zf = {
  Aes128Gcm: 1,
  Aes256Gcm: 2,
  ExportOnly: 65535
}, td = 8192, b1 = 268435456, Lh = 32, Ct = /* @__PURE__ */ new Uint8Array(0), Ln = 0n, po = 1n, Ys = 2n, v1 = /* @__PURE__ */ new Uint8Array([
  75,
  69,
  77,
  0,
  0
]), zh = /* @__PURE__ */ new Uint8Array([
  72,
  80,
  75,
  69,
  45,
  118,
  49
]);
function Uc(e) {
  return new Uint8Array(Ke(e));
}
function Ke(e) {
  return e instanceof ArrayBuffer ? e : ArrayBuffer.isView(e) ? new Uint8Array(e.buffer, e.byteOffset, e.byteLength).slice().buffer : new Uint8Array(e).slice().buffer;
}
class k1 extends Lf {
  constructor() {
    super(), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Wg.HkdfSha256
    }), Object.defineProperty(this, "hashSize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 0
    }), Object.defineProperty(this, "_suiteId", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Ct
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
    return r.set(zh, 0), r.set(this._suiteId, 7), r.set(t, 7 + this._suiteId.byteLength), r.set(n, 7 + this._suiteId.byteLength + t.byteLength), r;
  }
  buildLabeledInfo(t, n, r) {
    this._checkInit();
    const i = new Uint8Array(9 + this._suiteId.byteLength + t.byteLength + n.byteLength);
    return i.set(new Uint8Array([0, r]), 0), i.set(zh, 2), i.set(this._suiteId, 9), i.set(t, 9 + this._suiteId.byteLength), i.set(n, 9 + this._suiteId.byteLength + t.byteLength), i;
  }
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : Ke(t);
    if (r.byteLength !== this.hashSize)
      throw new Hn("The salt length must be the same as the hashSize");
    const i = Ke(n), o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
  async expand(t, n, r) {
    await this._setup();
    const i = Ke(t), o = await this._api.importKey("raw", i, this.algHash, !1, [
      "sign"
    ]), a = new ArrayBuffer(r), s = new Uint8Array(a);
    let c = Ct;
    const d = Uc(n), l = new Uint8Array(1);
    if (r > 255 * this.hashSize)
      throw new Error("Entropy limit reached");
    const u = new Uint8Array(this.hashSize + d.length + 1);
    for (let f = 1, p = 0; p < s.length; f++)
      l[0] = f, u.set(c, 0), u.set(d, c.length), u.set(l, c.length + d.length), c = new Uint8Array(await this._api.sign("HMAC", o, u.slice(0, c.length + d.length + 1))), s.length - p >= c.length ? (s.set(c, p), p += c.length) : (s.set(c.slice(0, s.length - p), p), p += s.length - p);
    return a;
  }
  async extractAndExpand(t, n, r, i) {
    await this._setup();
    const o = Ke(n), a = await this._api.importKey("raw", o, "HKDF", !1, ["deriveBits"]);
    return await this._api.deriveBits({
      name: "HKDF",
      hash: this.algHash.hash,
      salt: Ke(t),
      info: Ke(r)
    }, a, i * 8);
  }
  async labeledExtract(t, n, r) {
    return await this.extract(t, this.buildLabeledIkm(n, r));
  }
  async labeledExpand(t, n, r, i) {
    return await this.expand(t, this.buildLabeledInfo(n, r, i), i);
  }
  _checkInit() {
    if (this._suiteId === Ct)
      throw new Error("Not initialized. Call init()");
  }
}
class qg extends k1 {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Wg.HkdfSha256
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
const xa = (e) => typeof e == "object" && e !== null && typeof e.privateKey == "object" && typeof e.publicKey == "object";
function za(e, t) {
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
function Nh(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = atob(t), r = new Uint8Array(n.length);
  for (let i = 0; i < n.length; i++)
    r[i] = n.charCodeAt(i);
  return r;
}
async function x1() {
  if (typeof Vg < "u" && globalThis.crypto !== void 0)
    return globalThis.crypto;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Wx);
    return e;
  } catch {
    throw new Error("failed to load Crypto");
  }
}
function _1(e, t) {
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
]), A1 = /* @__PURE__ */ new Uint8Array([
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
function E1(e, t, n) {
  const r = new Uint8Array(e.length + t.length + n.length);
  return r.set(e, 0), r.set(t, e.length), r.set(n, e.length + t.length), r;
}
class I1 {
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
    const i = new Uint8Array(v1);
    i.set(za(this.id, 2), 3), this._kdf.init(i);
  }
  async serializePublicKey(t) {
    return await this._prim.serializePublicKey(t);
  }
  async deserializePublicKey(t) {
    return await this._prim.deserializePublicKey(Ke(t));
  }
  async serializePrivateKey(t) {
    return await this._prim.serializePrivateKey(t);
  }
  async deserializePrivateKey(t) {
    return await this._prim.deserializePrivateKey(Ke(t));
  }
  async importKey(t, n, r = !0) {
    return await this._prim.importKey(t, n, r);
  }
  async generateKeyPair() {
    return await this._prim.generateKeyPair();
  }
  async deriveKeyPair(t) {
    const n = Ke(t);
    if (n.byteLength > td)
      throw new Hn("Too long ikm");
    return await this._prim.deriveKeyPair(n);
  }
  async encap(t) {
    let n;
    t.ekm === void 0 ? n = await this.generateKeyPair() : xa(t.ekm) ? n = t.ekm : n = await this.deriveKeyPair(t.ekm);
    const r = await this._prim.serializePublicKey(n.publicKey), i = await this._prim.serializePublicKey(t.recipientPublicKey);
    try {
      let o;
      if (t.senderKey === void 0)
        o = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey));
      else {
        const c = xa(t.senderKey) ? t.senderKey.privateKey : t.senderKey, d = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey)), l = new Uint8Array(await this._prim.dh(c, t.recipientPublicKey));
        o = Xs(d, l);
      }
      let a;
      if (t.senderKey === void 0)
        a = Xs(new Uint8Array(r), new Uint8Array(i));
      else {
        const c = xa(t.senderKey) ? t.senderKey.publicKey : await this._prim.derivePublicKey(t.senderKey), d = await this._prim.serializePublicKey(c);
        a = E1(new Uint8Array(r), new Uint8Array(i), new Uint8Array(d));
      }
      const s = await this._generateSharedSecret(o, a);
      return {
        enc: r,
        sharedSecret: s
      };
    } catch (o) {
      throw new d1(o);
    }
  }
  async decap(t) {
    const n = Ke(t.enc), r = await this._prim.deserializePublicKey(n), i = xa(t.recipientKey) ? t.recipientKey.privateKey : t.recipientKey, o = xa(t.recipientKey) ? t.recipientKey.publicKey : await this._prim.derivePublicKey(t.recipientKey), a = await this._prim.serializePublicKey(o);
    try {
      let s;
      if (t.senderPublicKey === void 0)
        s = new Uint8Array(await this._prim.dh(i, r));
      else {
        const d = new Uint8Array(await this._prim.dh(i, r)), l = new Uint8Array(await this._prim.dh(i, t.senderPublicKey));
        s = Xs(d, l);
      }
      let c;
      if (t.senderPublicKey === void 0)
        c = Xs(new Uint8Array(n), new Uint8Array(a));
      else {
        const d = await this._prim.serializePublicKey(t.senderPublicKey);
        c = new Uint8Array(n.byteLength + a.byteLength + d.byteLength), c.set(new Uint8Array(n), 0), c.set(new Uint8Array(a), n.byteLength), c.set(new Uint8Array(d), n.byteLength + a.byteLength);
      }
      return await this._generateSharedSecret(s, c);
    } catch (s) {
      throw new l1(s);
    }
  }
  async _generateSharedSecret(t, n) {
    const r = this._kdf.buildLabeledIkm(S1, t), i = this._kdf.buildLabeledInfo(A1, n, this.secretSize);
    return await this._kdf.extractAndExpand(Ct, r, i, this.secretSize);
  }
}
const Js = ["deriveBits"], P1 = /* @__PURE__ */ new Uint8Array([
  100,
  107,
  112,
  95,
  112,
  114,
  107
]), T1 = /* @__PURE__ */ new Uint8Array([115, 107]);
class ho {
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
      return Promise.reject(new $c(n));
    }
  }
  async deserializePublicKey(t) {
    try {
      return await this._importRawKey(Ke(t), !0);
    } catch (n) {
      throw new Zs(n);
    }
  }
  serializePrivateKey(t) {
    try {
      return Promise.resolve(t.key.buffer);
    } catch (n) {
      return Promise.reject(new $c(n));
    }
  }
  async deserializePrivateKey(t) {
    try {
      return await this._importRawKey(Ke(t), !1);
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
      const t = await this._curve.utils.randomSecretKey(), n = new ho(this._algName, t, "private", Js);
      return { publicKey: await this.derivePublicKey(n), privateKey: n };
    } catch (t) {
      throw new Hf(t);
    }
  }
  async deriveKeyPair(t) {
    try {
      const n = Ke(t), r = await this._hkdf.labeledExtract(Ct.buffer, P1, new Uint8Array(n)), i = await this._hkdf.labeledExpand(r, T1, Ct, this._nSk), o = new ho(this._algName, new Uint8Array(i), "private", Js);
      return {
        privateKey: o,
        publicKey: await this.derivePublicKey(o)
      };
    } catch (n) {
      throw new y1(n);
    }
  }
  derivePublicKey(t) {
    try {
      const n = this._curve.getPublicKey(t.key);
      return Promise.resolve(new ho(this._algName, n, "public"));
    } catch (n) {
      return Promise.reject(new Zs(n));
    }
  }
  dh(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t.key, n.key).buffer);
    } catch (r) {
      return Promise.reject(new $c(r));
    }
  }
  _importRawKey(t, n) {
    return new Promise((r, i) => {
      n && t.byteLength !== this._nPk && i(new Error("Invalid length of the key")), !n && t.byteLength !== this._nSk && i(new Error("Invalid length of the key")), r(new ho(this._algName, new Uint8Array(t), n ? "public" : "private", n ? [] : Js));
    });
  }
  _importJWK(t, n) {
    return new Promise((r, i) => {
      t.kty !== "OKP" && i(new Error(`Invalid kty: ${t.kty}`)), t.crv !== this._algName && i(new Error(`Invalid crv: ${t.crv}`)), n ? (typeof t.d < "u" && i(new Error("Invalid key: `d` should not be set")), typeof t.x != "string" && i(new Error("Invalid key: `x` not found")), r(new ho(this._algName, Nh(t.x), "public"))) : (typeof t.d != "string" && i(new Error("Invalid key: `d` not found")), r(new ho(this._algName, Nh(t.d), "private", Js)));
    });
  }
}
const O1 = ["encrypt", "decrypt"];
function R1(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function ts(e, t = "") {
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new Error(`${n}expected integer >0, got ${e}`);
  }
}
function vr(e, t, n = "") {
  const r = R1(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const a = n && `"${n}" `, s = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(a + "expected Uint8Array" + s + ", got " + c);
  }
  return e;
}
function nd(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function B1(e, t) {
  vr(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new Error('"digestInto() output" expected to be of length >=' + n);
}
function K1(e) {
  if (typeof e == "bigint") {
    if (!Hc(e))
      throw new Error("positive bigint expected, got " + e);
  } else
    ts(e);
  return e;
}
function rd(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
const $1 = /* @__PURE__ */ new Uint32Array([287454020]), U1 = /* @__PURE__ */ new Uint8Array($1.buffer);
U1[0];
function Ol(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Bn(e, t) {
  return e << 32 - t | e >>> t;
}
const Gg = /* @ts-ignore: to use toHex */ typeof Uint8Array.from([]).toHex == "function" && // @ts-ignore: to use fromHex
typeof Uint8Array.fromHex == "function", H1 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0")), L1 = [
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
function z1(e) {
  if (vr(e), Gg)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += H1[e[n]];
  return t;
}
const sr = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function Eu(e) {
  if (e >= sr._0 && e <= sr._9)
    return e - sr._0;
  if (e >= sr.A && e <= sr.F)
    return e - (sr.A - 10);
  if (e >= sr.a && e <= sr.f)
    return e - (sr.a - 10);
}
function N1(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (Gg)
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
function M1(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  let t = Ln;
  for (let n = 0; n < e.length; n++) {
    const r = Eu(e.charCodeAt(n));
    if (r === void 0)
      throw new Error('hex string expected, got non-hex character "' + e[n] + '" at index ' + n);
    t = t << 4n | L1[r];
  }
  return t;
}
function D1(e) {
  ts(e, "numberToBigint");
  let t = e, n = Ln, r = 1n;
  for (; t > 0; )
    t % 2 === 1 && (n += r), t = Math.floor(t / 2), r <<= 1n;
  return n;
}
function Mh(e) {
  return M1(z1(Iu(vr(e)).reverse()));
}
function F1(e, t) {
  ts(t), e = K1(e);
  const n = N1(e.toString(16).padStart(t * 2, "0"));
  if (n.length !== t)
    throw new Error("number too large");
  return n;
}
function j1(e, t) {
  return F1(e, t).reverse();
}
function Iu(e) {
  return Uint8Array.from(e);
}
function Hc(e) {
  return typeof e == "bigint" && Ln <= e;
}
function V1(e, t, n) {
  return Hc(e) && Hc(t) && Hc(n) && t <= e && e < n;
}
function Dh(e, t, n, r) {
  if (!V1(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function W1(e, t = {}, n = {}) {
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
async function q1(e = 32) {
  const t = await x1(), n = new Uint8Array(e);
  return t.getRandomValues(n), n;
}
function G1(e) {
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
function Z1(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash must wrapped by utils.createHasher");
  ts(e.outputLen), ts(e.blockLen);
}
function Y1(e, t = {}) {
  const n = (o, a) => e(a).update(o).digest(), r = e(void 0), i = Object.assign(n, {
    outputLen: r.outputLen,
    blockLen: r.blockLen,
    create: (o) => e(o),
    ...t
  });
  return Object.freeze(i);
}
let Zg = class {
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
    }), Z1(t), vr(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), rd(i);
  }
  update(t) {
    return nd(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    nd(this), vr(t, this.outputLen, "output"), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const Yg = (e, t, n) => new Zg(e, t).update(n).digest();
Yg.create = (e, t) => new Zg(e, t);
function X1(e, t, n) {
  return e & t ^ ~e & n;
}
function J1(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Q1 = class {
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
    nd(this), vr(t);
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
    nd(this), B1(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, rd(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, D1(this.length * 8), o), this.process(r, 0);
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
const Rr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), e2 = /* @__PURE__ */ Uint32Array.from([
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
let t2 = class extends Q1 {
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
      Br[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Br[u - 15], p = Br[u - 2], y = Bn(f, 7) ^ Bn(f, 18) ^ f >>> 3, g = Bn(p, 17) ^ Bn(p, 19) ^ p >>> 10;
      Br[u] = g + Br[u - 7] + y + Br[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Bn(s, 6) ^ Bn(s, 11) ^ Bn(s, 25), p = l + f + X1(s, c, d) + e2[u] + Br[u] | 0, g = (Bn(r, 2) ^ Bn(r, 13) ^ Bn(r, 22)) + J1(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    rd(Br);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), rd(this.buffer);
  }
}, n2 = class extends t2 {
  constructor() {
    super(32), Object.defineProperty(this, "A", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Rr[0] | 0
    }), Object.defineProperty(this, "B", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Rr[1] | 0
    }), Object.defineProperty(this, "C", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Rr[2] | 0
    }), Object.defineProperty(this, "D", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Rr[3] | 0
    }), Object.defineProperty(this, "E", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Rr[4] | 0
    }), Object.defineProperty(this, "F", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Rr[5] | 0
    }), Object.defineProperty(this, "G", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Rr[6] | 0
    }), Object.defineProperty(this, "H", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Rr[7] | 0
    });
  }
};
const r2 = /* @__PURE__ */ Y1(
  () => new n2(),
  /* @__PURE__ */ G1(1)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function Xg(e, t) {
  const n = e % t;
  return n >= Ln ? n : t + n;
}
function yn(e, t, n) {
  let r = e;
  for (; t-- > Ln; )
    r *= r, r %= n;
  return r;
}
function i2(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function o2(e) {
  return W1(e, {
    adjustScalarBytes: "function",
    powPminus2: "function"
  }), Object.freeze({ ...e });
}
function a2(e) {
  const t = o2(e), { P: n, type: r, adjustScalarBytes: i, powPminus2: o, randomBytes: a } = t, s = r === "x25519";
  if (!s && r !== "x448")
    throw new Error("invalid type");
  const c = a || q1, d = s ? 255n : 448n, l = s ? 32 : 56, u = s ? 9n : 5n, f = s ? 121665n : 39081n, p = s ? Ys ** 254n : Ys ** 447n, y = s ? 8n * Ys ** 251n - po : 4n * Ys ** 445n - po, g = p + y + po, w = (_) => Xg(_, n), m = v(u);
  function v(_) {
    return j1(w(_), l);
  }
  function x(_) {
    const A = Iu(vr(_, l, "uCoordinate"));
    return s && (A[31] &= 127), w(Mh(A));
  }
  function b(_) {
    return Mh(i(Iu(vr(_, l, "scalar"))));
  }
  function k(_, A) {
    const O = D(x(A), b(_));
    if (O === Ln)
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
  function D(_, A) {
    Dh("u", _, Ln, n), Dh("scalar", A, p, g);
    const O = A, H = _;
    let P = po, S = Ln, T = _, C = po, $ = Ln;
    for (let K = d - 1n; K >= Ln; K--) {
      const N = O >> K & po;
      $ ^= N, { x_2: P, x_3: T } = R($, P, T), { x_2: S, x_3: C } = R($, S, C), $ = N;
      const j = P + S, G = w(j * j), M = P - S, q = w(M * M), Z = G - q, Y = T + C, ne = T - C, be = w(ne * j), Me = w(Y * M), It = be + Me, ye = be - Me;
      T = w(It * It), C = w(H * w(ye * ye)), P = w(G * q), S = w(Z * (G + w(f * Z)));
    }
    ({ x_2: P, x_3: T } = R($, P, T)), { x_2: S, x_3: C } = R($, S, C);
    const z = o(S);
    return w(P * z);
  }
  const V = {
    secretKey: l,
    publicKey: l,
    seed: l
  }, I = async (_) => (_ === void 0 && (_ = await c(l)), vr(_, V.seed, "seed"), _), E = { randomSecretKey: I };
  return Object.freeze({
    keygen: i2(I, U),
    getSharedSecret: L,
    getPublicKey: U,
    scalarMult: k,
    scalarMultBase: B,
    utils: E,
    GuBytes: m.slice(),
    lengths: V
  });
}
class s2 extends Lf {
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
    }), this._rawKey = Ke(t);
  }
  async seal(t, n, r) {
    await this._setupKey();
    const i = {
      name: "AES-GCM",
      iv: Ke(t),
      additionalData: Ke(r)
    };
    return await this._api.encrypt(i, this._key, Ke(n));
  }
  async open(t, n, r) {
    await this._setupKey();
    const i = {
      name: "AES-GCM",
      iv: Ke(t),
      additionalData: Ke(r)
    };
    return await this._api.decrypt(i, this._key, Ke(n));
  }
  async _setupKey() {
    if (this._key !== void 0)
      return;
    await this._setup();
    const t = await this._importKey(this._rawKey);
    new Uint8Array(this._rawKey).fill(0), this._key = t;
  }
  async _importKey(t) {
    return await this._api.importKey("raw", t, { name: "AES-GCM" }, !0, O1);
  }
}
class c2 {
  constructor() {
    Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: zf.Aes128Gcm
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
    return new s2(t);
  }
}
class d2 extends c2 {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: zf.Aes256Gcm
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
function Fh() {
  return new Promise((e, t) => {
    t(new Hf("Not supported"));
  });
}
const l2 = new Uint8Array([115, 101, 99]);
class Nf {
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
    return await Fh();
  }
  async open(t, n) {
    return await Fh();
  }
  async export(t, n) {
    const r = Ke(t);
    if (r.byteLength > td)
      throw new Hn("Too long exporter context");
    try {
      return await this._kdf.labeledExpand(this.exporterSecret, l2, new Uint8Array(r), n);
    } catch (i) {
      throw new u1(i);
    }
  }
}
class u2 extends Nf {
}
class f2 extends Nf {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), this.enc = i;
  }
}
class Jg extends Nf {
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
    const n = za(t.seq, t.baseNonce.byteLength);
    return _1(t.baseNonce, n).buffer;
  }
  incrementSeq(t) {
    if (t.seq > Number.MAX_SAFE_INTEGER)
      throw new h1("Message limit reached");
    t.seq += 1;
  }
}
var p2 = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, h2 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Lc;
class Qg {
  constructor() {
    Lc.set(this, Promise.resolve());
  }
  async lock() {
    let t;
    const n = new Promise((i) => {
      t = i;
    }), r = p2(this, Lc, "f");
    return h2(this, Lc, n, "f"), await r, t;
  }
}
Lc = /* @__PURE__ */ new WeakMap();
var jh = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, y2 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Oa;
class w2 extends Jg {
  constructor() {
    super(...arguments), Oa.set(this, void 0);
  }
  async open(t, n = Ct.buffer) {
    y2(this, Oa, jh(this, Oa, "f") ?? new Qg(), "f");
    const r = await jh(this, Oa, "f").lock();
    let i;
    try {
      i = await this._ctx.key.open(this.computeNonce(this._ctx), Ke(t), Ke(n));
    } catch (o) {
      throw new p1(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
Oa = /* @__PURE__ */ new WeakMap();
var Vh = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, g2 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Ra;
class m2 extends Jg {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Ra.set(this, void 0), this.enc = i;
  }
  async seal(t, n = Ct.buffer) {
    g2(this, Ra, Vh(this, Ra, "f") ?? new Qg(), "f");
    const r = await Vh(this, Ra, "f").lock();
    let i;
    try {
      i = await this._ctx.key.seal(this.computeNonce(this._ctx), Ke(t), Ke(n));
    } catch (o) {
      throw new f1(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
Ra = /* @__PURE__ */ new WeakMap();
const b2 = new Uint8Array([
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
]), v2 = new Uint8Array([101, 120, 112]), k2 = new Uint8Array([
  105,
  110,
  102,
  111,
  95,
  104,
  97,
  115,
  104
]), x2 = new Uint8Array([107, 101, 121]), _2 = new Uint8Array([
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
]), S2 = new Uint8Array([115, 101, 99, 114, 101, 116]), A2 = new Uint8Array([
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
class E2 extends Lf {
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
      throw new Hn("KemId cannot be used");
    if (this._kem = t.kem, typeof t.kdf == "number")
      throw new Hn("KdfId cannot be used");
    if (this._kdf = t.kdf, typeof t.aead == "number")
      throw new Hn("AeadId cannot be used");
    this._aead = t.aead, this._suiteId = new Uint8Array(A2), this._suiteId.set(za(this._kem.id, 2), 4), this._suiteId.set(za(this._kdf.id, 2), 6), this._suiteId.set(za(this._aead.id, 2), 8), this._kdf.init(this._suiteId);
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
    return t.psk !== void 0 ? r = t.senderKey !== void 0 ? Or.AuthPsk : Or.Psk : r = t.senderKey !== void 0 ? Or.Auth : Or.Base, await this._keyScheduleS(r, n.sharedSecret, n.enc, t);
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
    return t.psk !== void 0 ? r = t.senderPublicKey !== void 0 ? Or.AuthPsk : Or.Psk : r = t.senderPublicKey !== void 0 ? Or.Auth : Or.Base, await this._keyScheduleR(r, n, t);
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
  async seal(t, n, r = Ct.buffer) {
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
  async open(t, n, r = Ct.buffer) {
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
    const i = r.psk === void 0 ? Ct : Uc(r.psk.id), o = await this._kdf.labeledExtract(Ct, _2, i), a = r.info === void 0 ? Ct : Uc(r.info), s = await this._kdf.labeledExtract(Ct, k2, a), c = new Uint8Array(1 + o.byteLength + s.byteLength);
    c.set(new Uint8Array([t]), 0), c.set(new Uint8Array(o), 1), c.set(new Uint8Array(s), 1 + o.byteLength);
    const d = r.psk === void 0 ? Ct : Uc(r.psk.key), l = this._kdf.buildLabeledIkm(S2, d), u = this._kdf.buildLabeledInfo(v2, c, this._kdf.hashSize), f = await this._kdf.extractAndExpand(n, l, u, this._kdf.hashSize);
    if (this._aead.id === zf.ExportOnly)
      return { aead: this._aead, exporterSecret: f };
    const p = this._kdf.buildLabeledInfo(x2, c, this._aead.keySize), y = await this._kdf.extractAndExpand(n, l, p, this._aead.keySize), g = this._kdf.buildLabeledInfo(b2, c, this._aead.nonceSize), w = await this._kdf.extractAndExpand(n, l, g, this._aead.nonceSize);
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
    return o.key === void 0 ? new f2(this._api, this._kdf, o.exporterSecret, r) : new m2(this._api, this._kdf, o, r);
  }
  async _keyScheduleR(t, n, r) {
    const i = await this._keySchedule(t, n, r);
    return i.key === void 0 ? new u2(this._api, this._kdf, i.exporterSecret) : new w2(this._api, this._kdf, i);
  }
  _validateInputLength(t) {
    if (t.info !== void 0 && t.info.byteLength > b1)
      throw new Hn("Too long info");
    if (t.psk !== void 0) {
      if (t.psk.key.byteLength < Lh)
        throw new Hn(`PSK must have at least ${Lh} bytes`);
      if (t.psk.key.byteLength > td)
        throw new Hn("Too long psk.key");
      if (t.psk.id.byteLength > td)
        throw new Hn("Too long psk.id");
    }
  }
}
class I2 extends E2 {
}
let P2 = class extends qg {
};
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const T2 = 1n, Wh = 2n, C2 = 3n, O2 = 5n, em = 0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffedn;
function R2(e) {
  const t = 10n, n = 20n, r = 40n, i = 80n, o = em, s = e * e % o * e % o, c = yn(s, Wh, o) * s % o, d = yn(c, T2, o) * e % o, l = yn(d, O2, o) * d % o, u = yn(l, t, o) * l % o, f = yn(u, n, o) * u % o, p = yn(f, r, o) * f % o, y = yn(p, i, o) * p % o, g = yn(y, i, o) * p % o, w = yn(g, t, o) * l % o;
  return { pow_p_5_8: yn(w, Wh, o) * e % o, b2: s };
}
function B2(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const K2 = /* @__PURE__ */ (() => {
  const e = em;
  return a2({
    P: e,
    type: "x25519",
    powPminus2: (t) => {
      const { pow_p_5_8: n, b2: r } = R2(t);
      return Xg(yn(n, C2, e) * r, e);
    },
    adjustScalarBytes: B2
  });
})();
class $2 extends qg {
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : Ke(t), i = Ke(n);
    if (r.byteLength !== this.hashSize)
      return Yg(r2, new Uint8Array(r), new Uint8Array(i)).buffer;
    const o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
}
class U2 extends C1 {
  constructor(t) {
    super("X25519", 32, K2, t);
  }
  derive(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t, n));
    } catch (r) {
      return Promise.reject(new $c(r));
    }
  }
}
class H2 extends I1 {
  constructor() {
    const t = new $2();
    super(Hh.DhkemX25519HkdfSha256, new U2(t), t), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Hh.DhkemX25519HkdfSha256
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
function L2(e, t, n) {
  return e & t ^ ~e & n;
}
function z2(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Mf = class {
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
    this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Cl(this.buffer);
  }
  update(t) {
    jo(this), Jn(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = Cl(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    jo(this), Ef(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, Qn(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const s = Cl(t), c = this.outputLen;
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
const Kr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), vt = /* @__PURE__ */ Uint32Array.from([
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
]), Qs = /* @__PURE__ */ BigInt(2 ** 32 - 1), qh = /* @__PURE__ */ BigInt(32);
function N2(e, t = !1) {
  return t ? { h: Number(e & Qs), l: Number(e >> qh & Qs) } : { h: Number(e >> qh & Qs) | 0, l: Number(e & Qs) | 0 };
}
function tm(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: a, l: s } = N2(e[o], t);
    [r[o], i[o]] = [a, s];
  }
  return [r, i];
}
const Gh = (e, t, n) => e >>> n, Zh = (e, t, n) => e << 32 - n | t >>> n, yo = (e, t, n) => e >>> n | t << 32 - n, wo = (e, t, n) => e << 32 - n | t >>> n, ec = (e, t, n) => e << 64 - n | t >>> n - 32, tc = (e, t, n) => e >>> n - 32 | t << 64 - n, M2 = (e, t, n) => e << n | t >>> 32 - n, D2 = (e, t, n) => t << n | e >>> 32 - n, F2 = (e, t, n) => t << n - 32 | e >>> 64 - n, j2 = (e, t, n) => e << n - 32 | t >>> 64 - n;
function cr(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const V2 = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), W2 = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, q2 = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), G2 = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, Z2 = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), Y2 = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, X2 = /* @__PURE__ */ Uint32Array.from([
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
]), $r = /* @__PURE__ */ new Uint32Array(64);
class J2 extends Mf {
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
      $r[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = $r[u - 15], p = $r[u - 2], y = Rn(f, 7) ^ Rn(f, 18) ^ f >>> 3, g = Rn(p, 17) ^ Rn(p, 19) ^ p >>> 10;
      $r[u] = g + $r[u - 7] + y + $r[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Rn(s, 6) ^ Rn(s, 11) ^ Rn(s, 25), p = l + f + L2(s, c, d) + X2[u] + $r[u] | 0, g = (Rn(r, 2) ^ Rn(r, 13) ^ Rn(r, 22)) + z2(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    Qn($r);
  }
  destroy() {
    this.destroyed = !0, this.set(0, 0, 0, 0, 0, 0, 0, 0), Qn(this.buffer);
  }
}
class Q2 extends J2 {
  // We cannot use array here since array allows indexing by variable
  // which means optimizer/compiler cannot use registers.
  A = Kr[0] | 0;
  B = Kr[1] | 0;
  C = Kr[2] | 0;
  D = Kr[3] | 0;
  E = Kr[4] | 0;
  F = Kr[5] | 0;
  G = Kr[6] | 0;
  H = Kr[7] | 0;
  constructor() {
    super(32);
  }
}
const nm = tm([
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
].map((e) => BigInt(e))), e_ = nm[0], t_ = nm[1], Ur = /* @__PURE__ */ new Uint32Array(80), Hr = /* @__PURE__ */ new Uint32Array(80);
class n_ extends Mf {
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
      Ur[x] = t.getUint32(n), Hr[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const b = Ur[x - 15] | 0, k = Hr[x - 15] | 0, B = yo(b, k, 1) ^ yo(b, k, 8) ^ Gh(b, k, 7), U = wo(b, k, 1) ^ wo(b, k, 8) ^ Zh(b, k, 7), L = Ur[x - 2] | 0, R = Hr[x - 2] | 0, D = yo(L, R, 19) ^ ec(L, R, 61) ^ Gh(L, R, 6), V = wo(L, R, 19) ^ tc(L, R, 61) ^ Zh(L, R, 6), I = q2(U, V, Hr[x - 7], Hr[x - 16]), E = G2(I, B, D, Ur[x - 7], Ur[x - 16]);
      Ur[x] = E | 0, Hr[x] = I | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: a, Ch: s, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: y, Gh: g, Gl: w, Hh: m, Hl: v } = this;
    for (let x = 0; x < 80; x++) {
      const b = yo(u, f, 14) ^ yo(u, f, 18) ^ ec(u, f, 41), k = wo(u, f, 14) ^ wo(u, f, 18) ^ tc(u, f, 41), B = u & p ^ ~u & g, U = f & y ^ ~f & w, L = Z2(v, k, U, t_[x], Hr[x]), R = Y2(L, m, b, B, e_[x], Ur[x]), D = L | 0, V = yo(r, i, 28) ^ ec(r, i, 34) ^ ec(r, i, 39), I = wo(r, i, 28) ^ tc(r, i, 34) ^ tc(r, i, 39), E = r & o ^ r & s ^ o & s, _ = i & a ^ i & c ^ a & c;
      m = g | 0, v = w | 0, g = p | 0, w = y | 0, p = u | 0, y = f | 0, { h: u, l: f } = cr(d | 0, l | 0, R | 0, D | 0), d = s | 0, l = c | 0, s = o | 0, c = a | 0, o = r | 0, a = i | 0;
      const A = V2(D, I, _);
      r = W2(A, R, V, E), i = A | 0;
    }
    ({ h: r, l: i } = cr(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: a } = cr(this.Bh | 0, this.Bl | 0, o | 0, a | 0), { h: s, l: c } = cr(this.Ch | 0, this.Cl | 0, s | 0, c | 0), { h: d, l } = cr(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = cr(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: y } = cr(this.Fh | 0, this.Fl | 0, p | 0, y | 0), { h: g, l: w } = cr(this.Gh | 0, this.Gl | 0, g | 0, w | 0), { h: m, l: v } = cr(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, a, s, c, d, l, u, f, p, y, g, w, m, v);
  }
  roundClean() {
    Qn(Ur, Hr);
  }
  destroy() {
    this.destroyed = !0, Qn(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
class r_ extends n_ {
  Ah = vt[0] | 0;
  Al = vt[1] | 0;
  Bh = vt[2] | 0;
  Bl = vt[3] | 0;
  Ch = vt[4] | 0;
  Cl = vt[5] | 0;
  Dh = vt[6] | 0;
  Dl = vt[7] | 0;
  Eh = vt[8] | 0;
  El = vt[9] | 0;
  Fh = vt[10] | 0;
  Fl = vt[11] | 0;
  Gh = vt[12] | 0;
  Gl = vt[13] | 0;
  Hh = vt[14] | 0;
  Hl = vt[15] | 0;
  constructor() {
    super(64);
  }
}
const ce = /* @__PURE__ */ Yd(
  () => new Q2(),
  /* @__PURE__ */ zg(1)
), Pu = /* @__PURE__ */ Yd(
  () => new r_(),
  /* @__PURE__ */ zg(3)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const At = /* @__PURE__ */ BigInt(0), tt = /* @__PURE__ */ BigInt(1), Oi = /* @__PURE__ */ BigInt(2), rm = /* @__PURE__ */ BigInt(3), im = /* @__PURE__ */ BigInt(4), om = /* @__PURE__ */ BigInt(5), i_ = /* @__PURE__ */ BigInt(7), am = /* @__PURE__ */ BigInt(8), o_ = /* @__PURE__ */ BigInt(9), sm = /* @__PURE__ */ BigInt(16);
function nt(e, t) {
  if (t <= At)
    throw new Error("mod: expected positive modulus, got " + t);
  const n = e % t;
  return n >= At ? n : t + n;
}
function Xe(e, t, n) {
  if (t < At)
    throw new Error("pow2: expected non-negative exponent, got " + t);
  let r = e;
  for (; t-- > At; )
    r *= r, r %= n;
  return r;
}
function Yh(e, t) {
  if (e === At)
    throw new Error("invert: expected non-zero number");
  if (t <= At)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = nt(e, t), r = t, i = At, o = tt;
  for (; n !== At; ) {
    const s = r / n, c = r - n * s, d = i - o * s;
    r = n, n = c, i = o, o = d;
  }
  if (r !== tt)
    throw new Error("invert: does not exist");
  return nt(i, t);
}
function Df(e, t, n) {
  const r = e;
  if (!r.eql(r.sqr(t), n))
    throw new Error("Cannot find square root");
}
function cm(e, t) {
  const n = e, r = (n.ORDER + tt) / im, i = n.pow(t, r);
  return Df(n, i, t), i;
}
function a_(e, t) {
  const n = e, r = (n.ORDER - om) / am, i = n.mul(t, Oi), o = n.pow(i, r), a = n.mul(t, o), s = n.mul(n.mul(a, Oi), o), c = n.mul(a, n.sub(s, n.ONE));
  return Df(n, c, t), c;
}
function s_(e) {
  const t = Jd(e), n = dm(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), a = (e + i_) / sm;
  return ((s, c) => {
    const d = s;
    let l = d.pow(c, a), u = d.mul(l, r);
    const f = d.mul(l, i), p = d.mul(l, o), y = d.eql(d.sqr(u), c), g = d.eql(d.sqr(f), c);
    l = d.cmov(l, u, y), u = d.cmov(p, f, g);
    const w = d.eql(d.sqr(u), c), m = d.cmov(l, u, w);
    return Df(d, m, c), m;
  });
}
function dm(e) {
  if (e < rm)
    throw new Error("sqrt is not defined for small field");
  let t = e - tt, n = 0;
  for (; t % Oi === At; )
    t /= Oi, n++;
  let r = Oi;
  const i = Jd(e);
  for (; Xh(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return cm;
  let o = i.pow(r, t);
  const a = (t + tt) / Oi;
  return function(c, d) {
    const l = c;
    if (l.is0(d))
      return d;
    if (Xh(l, d) !== 1)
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
function c_(e) {
  return e % im === rm ? cm : e % am === om ? a_ : e % sm === o_ ? s_(e) : dm(e);
}
const Ei = (e, t) => (nt(e, t) & tt) === tt, d_ = [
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
function l_(e) {
  const t = {
    ORDER: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = d_.reduce((r, i) => (r[i] = "function", r), t);
  if (ua(e, n), Qc(e.BYTES, "BYTES"), Qc(e.BITS, "BITS"), e.BYTES < 1 || e.BITS < 1)
    throw new Error("invalid field: expected BYTES/BITS > 0");
  if (e.ORDER <= tt)
    throw new Error("invalid field: expected ORDER > 1, got " + e.ORDER);
  return e;
}
function u_(e, t, n) {
  const r = e;
  if (n < At)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === At)
    return r.ONE;
  if (n === tt)
    return t;
  let i = r.ONE, o = t;
  for (; n > At; )
    n & tt && (i = r.mul(i, o)), o = r.sqr(o), n >>= tt;
  return i;
}
function lm(e, t, n = !1) {
  const r = e, i = new Array(t.length).fill(n ? r.ZERO : void 0), o = t.reduce((s, c, d) => r.is0(c) ? s : (i[d] = s, r.mul(s, c)), r.ONE), a = r.inv(o);
  return t.reduceRight((s, c, d) => r.is0(c) ? s : (i[d] = r.mul(s, i[d]), r.mul(s, c)), a), i;
}
function Xh(e, t) {
  const n = e, r = (n.ORDER - tt) / Oi, i = n.pow(t, r), o = n.eql(i, n.ONE), a = n.eql(i, n.ZERO), s = n.eql(i, n.neg(n.ONE));
  if (!o && !a && !s)
    throw new Error("invalid Legendre symbol result");
  return o ? 1 : a ? 0 : -1;
}
function f_(e, t) {
  if (t !== void 0 && Ng(t), e <= At)
    throw new Error("invalid n length: expected positive n, got " + e);
  if (t !== void 0 && t < 1)
    throw new Error("invalid n length: expected positive bit length, got " + t);
  const n = Kf(e);
  if (t !== void 0 && t < n)
    throw new Error(`invalid n length: expected bit length (${n}) >= n.length (${t})`);
  const r = t !== void 0 ? t : n, i = Math.ceil(r / 8);
  return { nBitLength: r, nByteLength: i };
}
const Jh = /* @__PURE__ */ new WeakMap();
class um {
  ORDER;
  BITS;
  BYTES;
  isLE;
  ZERO = At;
  ONE = tt;
  _lengths;
  _mod;
  constructor(t, n = {}) {
    if (t <= tt)
      throw new Error("invalid field: expected ORDER > 1, got " + t);
    let r;
    this.isLE = !1, n != null && typeof n == "object" && (typeof n.BITS == "number" && (r = n.BITS), typeof n.sqrt == "function" && Object.defineProperty(this, "sqrt", { value: n.sqrt, enumerable: !0 }), typeof n.isLE == "boolean" && (this.isLE = n.isLE), n.allowedLengths && (this._lengths = Object.freeze(n.allowedLengths.slice())), typeof n.modFromBytes == "boolean" && (this._mod = n.modFromBytes));
    const { nBitLength: i, nByteLength: o } = f_(t, r);
    if (o > 2048)
      throw new Error("invalid field: expected ORDER of <= 2048 bytes");
    this.ORDER = t, this.BITS = i, this.BYTES = o, Object.freeze(this);
  }
  create(t) {
    return nt(t, this.ORDER);
  }
  isValid(t) {
    if (typeof t != "bigint")
      throw new TypeError("invalid field element: expected bigint, got " + typeof t);
    return At <= t && t < this.ORDER;
  }
  is0(t) {
    return t === At;
  }
  // is valid and invertible
  isValidNot0(t) {
    return !this.is0(t) && this.isValid(t);
  }
  isOdd(t) {
    return (t & tt) === tt;
  }
  neg(t) {
    return nt(-t, this.ORDER);
  }
  eql(t, n) {
    return t === n;
  }
  sqr(t) {
    return nt(t * t, this.ORDER);
  }
  add(t, n) {
    return nt(t + n, this.ORDER);
  }
  sub(t, n) {
    return nt(t - n, this.ORDER);
  }
  mul(t, n) {
    return nt(t * n, this.ORDER);
  }
  pow(t, n) {
    return u_(this, t, n);
  }
  div(t, n) {
    return nt(t * Yh(n, this.ORDER), this.ORDER);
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
    return Yh(t, this.ORDER);
  }
  sqrt(t) {
    let n = Jh.get(this);
    return n || Jh.set(this, n = c_(this.ORDER)), n(this, t);
  }
  toBytes(t) {
    return this.isLE ? Dg(t, this.BYTES) : Bf(t, this.BYTES);
  }
  fromBytes(t, n = !1) {
    xe(t);
    const { _lengths: r, BYTES: i, isLE: o, ORDER: a, _mod: s } = this;
    if (r) {
      if (t.length < 1 || !r.includes(t.length) || t.length > i)
        throw new Error("Field.fromBytes: expected " + r + " bytes, got " + t.length);
      const d = new Uint8Array(i);
      d.set(t, o ? 0 : d.length - t.length), t = d;
    }
    if (t.length !== i)
      throw new Error("Field.fromBytes: expected " + i + " bytes, got " + t.length);
    let c = o ? Vo(t) : Os(t);
    if (s && (c = nt(c, a)), !n && !this.isValid(c))
      throw new Error("invalid field element: outside of range 0..ORDER");
    return c;
  }
  // TODO: we don't need it here, move out to separate fn
  invertBatch(t) {
    return lm(this, t);
  }
  // We can't move this out because Fp6, Fp12 implement it
  // and it's unclear what to return in there.
  cmov(t, n, r) {
    return pi(r, "condition"), r ? n : t;
  }
}
Object.freeze(um.prototype);
function Jd(e, t = {}) {
  return new um(e, t);
}
function fm(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  if (e <= tt)
    throw new Error("field order must be greater than 1");
  const t = Kf(e - tt);
  return Math.ceil(t / 8);
}
function pm(e) {
  const t = fm(e);
  return t + Math.ceil(t / 2);
}
function hm(e, t, n = !1) {
  xe(e);
  const r = e.length, i = fm(t), o = Math.max(pm(t), 16);
  if (r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const a = n ? Vo(e) : Os(e), s = nt(a, t - tt) + tt;
  return n ? Dg(s, i) : Bf(s, i);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Wo = /* @__PURE__ */ BigInt(0), Ri = /* @__PURE__ */ BigInt(1);
function id(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function Na(e, t) {
  const n = lm(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function ym(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function Rl(e, t) {
  ym(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = $f(e), a = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: a };
}
function Qh(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: a } = n;
  let s = Number(e & i), c = e >> a;
  s > r && (s -= o, c += Ri);
  const d = t * r, l = d + Math.abs(s) - 1, u = s === 0, f = s < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
const Bl = /* @__PURE__ */ new WeakMap(), wm = /* @__PURE__ */ new WeakMap();
function Kl(e) {
  return wm.get(e) || 1;
}
function ey(e) {
  if (e !== Wo)
    throw new Error("invalid wNAF");
}
let gm = class {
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
    for (; n > Wo; )
      n & Ri && (r = r.add(i)), i = i.double(), n >>= Ri;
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
      const { nextN: c, offset: d, isZero: l, isNeg: u, isNegF: f, offsetF: p } = Qh(r, s, a);
      r = c, l ? o = o.add(id(f, n[p])) : i = i.add(id(u, n[d]));
    }
    return ey(r), { p: i, f: o };
  }
  /**
   * Implements unsafe EC multiplication using precomputed tables
   * and w-ary non-adjacent form.
   * @param acc - accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = Rl(t, this.bits);
    for (let a = 0; a < o.windows && r !== Wo; a++) {
      const { nextN: s, offset: c, isZero: d, isNeg: l } = Qh(r, a, o);
      if (r = s, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return ey(r), i;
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
    ym(n, this.bits), wm.set(t, n), Bl.delete(t);
  }
  hasCache(t) {
    return Kl(t) !== 1;
  }
};
function p_(e, t, n, r) {
  let i = t, o = e.ZERO, a = e.ZERO;
  for (; n > Wo || r > Wo; )
    n & Ri && (o = o.add(i)), r & Ri && (a = a.add(i)), i = i.double(), n >>= Ri, r >>= Ri;
  return { p1: o, p2: a };
}
function ty(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return l_(t), t;
  } else
    return Jd(e, { isLE: n });
}
function mm(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > Wo))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = ty(t.p, n.Fp, r), o = ty(t.n, n.Fn, r), s = ["Gx", "Gy", "a", e === "weierstrass" ? "b" : "d"];
  for (const c of s)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
function Ff(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Lr = /* @__PURE__ */ BigInt(0), lt = /* @__PURE__ */ BigInt(1), $l = /* @__PURE__ */ BigInt(2), h_ = /* @__PURE__ */ BigInt(8);
function y_(e, t, n, r) {
  const i = e.sqr(n), o = e.sqr(r), a = e.add(e.mul(t.a, i), o), s = e.add(e.ONE, e.mul(t.d, e.mul(i, o)));
  return e.eql(a, s);
}
function w_(e, t = {}) {
  const n = t, r = mm("edwards", e, n, n.FpFnLE), { Fp: i, Fn: o } = r;
  let a = r.CURVE;
  const { h: s } = a;
  ua(n, {}, { uvRatio: "function" });
  const c = $l << BigInt(o.BYTES * 8) - lt, d = (g) => i.create(g), l = n.uvRatio === void 0 ? (g, w) => {
    try {
      return { isValid: !0, value: i.sqrt(i.div(g, w)) };
    } catch {
      return { isValid: !1, value: Lr };
    }
  } : n.uvRatio;
  if (!y_(i, a, a.Gx, a.Gy))
    throw new Error("bad curve params: generator point");
  function u(g, w, m = !1) {
    const v = m ? lt : Lr;
    return ed("coordinate " + g, w, v, c), w;
  }
  function f(g) {
    if (!(g instanceof p))
      throw new Error("EdwardsPoint expected");
  }
  class p {
    // base / generator point
    static BASE = new p(a.Gx, a.Gy, lt, d(a.Gx * a.Gy));
    // zero / infinity / identity point
    static ZERO = new p(Lr, lt, lt, Lr);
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
      return u("x", m), u("y", v), new p(m, v, lt, d(m * v));
    }
    // Uses algo from RFC8032 5.1.3.
    static fromBytes(w, m = !1) {
      const v = i.BYTES, { a: x, d: b } = a;
      w = Au(xe(w, v, "point")), pi(m, "zip215");
      const k = Au(w), B = w[v - 1];
      k[v - 1] = B & -129;
      const U = Vo(k), L = m ? c : i.ORDER;
      ed("point.y", U, Lr, L);
      const R = d(U * U), D = d(R - lt), V = d(b * R - x);
      let { isValid: I, value: E } = l(D, V);
      if (!I)
        throw new Error("bad point: invalid y coordinate");
      const _ = (E & lt) === lt, A = (B & 128) !== 0;
      if (!m && E === Lr && A)
        throw new Error("bad point: x=0 and x_0=1");
      return A !== _ && (E = d(-E)), p.fromAffine({ x: E, y: U });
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
      return y.createCache(this, w), m || this.multiply($l), this;
    }
    // Useful in fromAffine() - not for fromBytes(), which always created valid points.
    assertValidity() {
      const w = this, { a: m, d: v } = a;
      if (w.is0())
        throw new Error("bad point: ZERO");
      const { X: x, Y: b, Z: k, T: B } = w, U = d(x * x), L = d(b * b), R = d(k * k), D = d(R * R), V = d(U * m), I = d(R * d(V + L)), E = d(D + d(v * d(U * L)));
      if (I !== E)
        throw new Error("bad point: equation left != right (1)");
      const _ = d(x * b), A = d(k * B);
      if (_ !== A)
        throw new Error("bad point: equation left != right (2)");
    }
    // Compare one point to another.
    equals(w) {
      f(w);
      const { X: m, Y: v, Z: x } = this, { X: b, Y: k, Z: B } = w, U = d(m * B), L = d(b * x), R = d(v * B), D = d(k * x);
      return U === L && R === D;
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
      const { a: w } = a, { X: m, Y: v, Z: x } = this, b = d(m * m), k = d(v * v), B = d($l * d(x * x)), U = d(w * b), L = m + v, R = d(d(L * L) - b - k), D = U + k, V = D - B, I = U - k, E = d(R * V), _ = d(D * I), A = d(R * I), O = d(V * D);
      return new p(E, _, O, A);
    }
    // Fast algo for adding 2 Extended Points.
    // https://hyperelliptic.org/EFD/g1p/auto-twisted-extended.html#addition-add-2008-hwcd
    // Cost: 9M + 1*a + 1*d + 7add.
    add(w) {
      f(w);
      const { a: m, d: v } = a, { X: x, Y: b, Z: k, T: B } = this, { X: U, Y: L, Z: R, T: D } = w, V = d(x * U), I = d(b * L), E = d(B * v * D), _ = d(k * R), A = d((x + b) * (U + L) - V - I), O = _ - E, H = _ + E, P = d(I - m * V), S = d(A * O), T = d(H * P), C = d(A * P), $ = d(O * H);
      return new p(S, T, $, C);
    }
    subtract(w) {
      return f(w), this.add(w.negate());
    }
    // Constant-time multiplication.
    multiply(w) {
      if (!o.isValidNot0(w))
        throw new RangeError("invalid scalar: expected 1 <= sc < curve.n");
      const { p: m, f: v } = y.cached(this, w, (x) => Na(p, x));
      return Na(p, [m, v])[0];
    }
    // Non-constant-time multiplication. Uses double-and-add algorithm.
    // It's faster, but should only be used when you don't care about
    // an exposed private key e.g. sig verification.
    // Keeps the same subgroup-scalar contract: 0 is allowed for public-scalar callers, but
    // n and larger values are rejected instead of being reduced mod n to the identity point.
    multiplyUnsafe(w) {
      if (!o.isValid(w))
        throw new RangeError("invalid scalar: expected 0 <= sc < curve.n");
      return w === Lr ? p.ZERO : this.is0() || w === lt ? this : y.unsafe(this, w, (m) => Na(p, m));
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
      const { X: x, Y: b, Z: k } = m, B = m.is0();
      v == null && (v = B ? h_ : i.inv(k));
      const U = d(x * v), L = d(b * v), R = i.mul(k, v);
      if (B)
        return { x: Lr, y: lt };
      if (R !== lt)
        throw new Error("invZ was invalid");
      return { x: U, y: L };
    }
    clearCofactor() {
      return s === lt ? this : this.multiplyUnsafe(s);
    }
    toBytes() {
      const { x: w, y: m } = this.toAffine(), v = i.toBytes(m);
      return v[v.length - 1] |= w & lt ? 128 : 0, v;
    }
    toHex() {
      return X(this.toBytes());
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const y = new gm(p, o.BITS);
  return o.BITS >= 8 && p.BASE.precompute(8), Object.freeze(p.prototype), Object.freeze(p), p;
}
class g_ {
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
    Bh();
  }
  static fromHex(t) {
    Bh();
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
function m_(e, t, n = {}) {
  if (typeof t != "function")
    throw new Error('"hash" function param is required');
  const r = t, i = n;
  ua(i, {}, {
    adjustScalarBytes: "function",
    randomBytes: "function",
    domain: "function",
    prehash: "function",
    zip215: "boolean",
    mapToCurve: "function"
  });
  const { prehash: o } = i, { BASE: a, Fp: s, Fn: c } = e, d = r.outputLen, l = 2 * s.BYTES;
  if (d !== void 0 && (Qc(d, "hash.outputLen"), d !== l))
    throw new Error(`hash.outputLen must be ${l}, got ${d}`);
  const u = i.randomBytes === void 0 ? Of : i.randomBytes, f = i.adjustScalarBytes === void 0 ? (I) => I : i.adjustScalarBytes, p = i.domain === void 0 ? (I, E, _) => {
    if (pi(_, "phflag"), E.length || _)
      throw new Error("Contexts/pre-hash are not supported");
    return I;
  } : i.domain;
  function y(I) {
    return c.create(Vo(I));
  }
  function g(I) {
    const E = U.secretKey;
    xe(I, U.secretKey, "secretKey");
    const _ = xe(r(I), 2 * E, "hashedSecretKey"), A = f(_.slice(0, E)), O = _.slice(E, 2 * E), H = y(A);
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
    const _ = tn(...E);
    return y(r(p(_, xe(I, void 0, "context"), !!o)));
  }
  function x(I, E, _ = {}) {
    I = xe(I, void 0, "message"), o && (I = o(I));
    const { prefix: A, scalar: O, pointBytes: H } = w(E), P = v(_.context, A, I), S = a.multiply(P).toBytes(), T = v(_.context, S, H, I), C = c.create(P + T * O);
    if (!c.isValid(C))
      throw new Error("sign failed: invalid s");
    const $ = tn(S, c.toBytes(C));
    return xe($, U.signature, "result");
  }
  const b = {
    zip215: i.zip215
  };
  function k(I, E, _, A = b) {
    const { context: O } = A, H = A.zip215 === void 0 ? !!b.zip215 : A.zip215, P = U.signature;
    I = xe(I, P, "signature"), E = xe(E, void 0, "message"), _ = xe(_, U.publicKey, "publicKey"), H !== void 0 && pi(H, "zip215"), o && (E = o(E));
    const S = P / 2, T = I.subarray(0, S), C = Vo(I.subarray(S, P));
    let $, z, K;
    try {
      $ = e.fromBytes(_, H), z = e.fromBytes(T, H), K = a.multiplyUnsafe(C);
    } catch {
      return !1;
    }
    if (!H && $.isSmallOrder())
      return !1;
    const N = v(O, T, _, E);
    return z.add($.multiplyUnsafe(N)).subtract(K).clearCofactor().is0();
  }
  const B = s.BYTES, U = {
    secretKey: B,
    publicKey: B,
    signature: 2 * B,
    seed: B
  };
  function L(I) {
    return I = I === void 0 ? u(U.seed) : I, xe(I, U.seed, "seed");
  }
  function R(I) {
    return Cf(I) && I.length === U.secretKey;
  }
  function D(I, E) {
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
    toMontgomery(I) {
      const { y: E } = e.fromBytes(I), _ = U.publicKey, A = _ === 32;
      if (!A && _ !== 57)
        throw new Error("only defined for 25519 and 448");
      const O = A ? s.div(lt + E, lt - E) : s.div(E - lt, E + lt);
      return s.toBytes(O);
    },
    toMontgomerySecret(I) {
      const E = U.secretKey;
      xe(I, E);
      const _ = r(I.subarray(0, E));
      return f(_).subarray(0, E);
    }
  };
  return Object.freeze(U), Object.freeze(V), Object.freeze({
    keygen: Ff(L, m),
    getPublicKey: m,
    sign: x,
    verify: k,
    utils: V,
    Point: e,
    lengths: U
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const b_ = /* @__PURE__ */ BigInt(0), Ma = /* @__PURE__ */ BigInt(1), ny = /* @__PURE__ */ BigInt(2), v_ = /* @__PURE__ */ BigInt(5), k_ = /* @__PURE__ */ BigInt(8), ns = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffed"), bm = {
  p: ns,
  n: BigInt("0x1000000000000000000000000000000014def9dea2f79cd65812631a5cf5d3ed"),
  h: k_,
  a: BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec"),
  d: BigInt("0x52036cee2b6ffe738cc740797779e89800700a4d4141d8ab75eb4dca135978a3"),
  Gx: BigInt("0x216936d3cd6e53fec0a4e231fdd6dc5c692cc7609525a7b2c9562d608f25d51a"),
  Gy: BigInt("0x6666666666666666666666666666666666666666666666666666666666666658")
};
function x_(e) {
  const t = BigInt(10), n = BigInt(20), r = BigInt(40), i = BigInt(80), o = ns, s = e * e % o * e % o, c = Xe(s, ny, o) * s % o, d = Xe(c, Ma, o) * e % o, l = Xe(d, v_, o) * d % o, u = Xe(l, t, o) * l % o, f = Xe(u, n, o) * u % o, p = Xe(f, r, o) * f % o, y = Xe(p, i, o) * p % o, g = Xe(y, i, o) * p % o, w = Xe(g, t, o) * l % o;
  return { pow_p_5_8: Xe(w, ny, o) * e % o, b2: s };
}
function __(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const Tu = /* @__PURE__ */ BigInt("19681161376707505956807079304988542015446066515923890162744021073123829784752");
function vm(e, t) {
  const n = ns, r = nt(t * t * t, n), i = nt(r * r * t, n), o = x_(e * i).pow_p_5_8;
  let a = nt(e * r * o, n);
  const s = nt(t * a * a, n), c = a, d = nt(a * Tu, n), l = s === e, u = s === nt(-e, n), f = s === nt(-e * Tu, n);
  return l && (a = c), (u || f) && (a = d), Ei(a, n) && (a = nt(-a, n)), { isValid: l || u, value: a };
}
const Bi = /* @__PURE__ */ w_(bm, { uvRatio: vm }), Ii = Bi.Fp, S_ = Bi.Fn;
function A_(e) {
  return m_(Bi, Pu, Object.assign({ adjustScalarBytes: __, zip215: !0 }, e));
}
const Bt = /* @__PURE__ */ A_({}), ry = Tu, E_ = /* @__PURE__ */ BigInt("54469307008909316920995813868745141605393597292927456921205312896311721017578"), iy = (e) => vm(Ma, e), I_ = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"), P_ = (e) => Ii.create(Vo(e) & I_);
class qt extends g_ {
  // Do NOT change syntax: the following gymnastics is done,
  // because typescript strips comments, which makes bundlers disable tree-shaking.
  // prettier-ignore
  static BASE = new qt(Bi.BASE);
  // prettier-ignore
  static ZERO = new qt(Bi.ZERO);
  // prettier-ignore
  static Fp = Ii;
  // prettier-ignore
  static Fn = S_;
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
    return new qt(Bi.fromAffine(t));
  }
  assertSame(t) {
    if (!(t instanceof qt))
      throw new Error("RistrettoPoint expected");
  }
  init(t) {
    return new qt(t);
  }
  static fromBytes(t) {
    Jn(t, 32);
    const { a: n, d: r } = bm, i = ns, o = (b) => Ii.create(b), a = P_(t);
    if (!re(Ii.toBytes(a), t) || Ei(a, i))
      throw new Error("invalid ristretto255 encoding 1");
    const s = o(a * a), c = o(Ma + n * s), d = o(Ma - n * s), l = o(c * c), u = o(d * d), f = o(n * r * l - u), { isValid: p, value: y } = iy(o(f * u)), g = o(y * d), w = o(y * g * f);
    let m = o((a + a) * g);
    Ei(m, i) && (m = o(-m));
    const v = o(c * w), x = o(m * v);
    if (!p || Ei(x, i) || v === b_)
      throw new Error("invalid ristretto255 encoding 2");
    return new qt(new Bi(m, v, Ma, x));
  }
  /**
   * Converts ristretto-encoded string to ristretto point.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-decode).
   * @param hex - Ristretto-encoded 32 bytes. Not every 32-byte string is valid ristretto encoding
   */
  static fromHex(t) {
    return qt.fromBytes(Pf(t));
  }
  /**
   * Encodes ristretto point to Uint8Array.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-encode).
   */
  toBytes() {
    let { X: t, Y: n, Z: r, T: i } = this.ep;
    const o = ns, a = (w) => Ii.create(w), s = a(a(r + n) * a(r - n)), c = a(t * n), d = a(c * c), { value: l } = iy(a(s * d)), u = a(l * s), f = a(l * c), p = a(u * f * i);
    let y;
    if (Ei(i * p, o)) {
      let w = a(n * ry), m = a(t * ry);
      t = w, n = m, y = a(u * E_);
    } else
      y = f;
    Ei(t * p, o) && (n = a(-n));
    let g = a((r - n) * y);
    return Ei(g, o) && (g = a(-g)), Ii.toBytes(g);
  }
  /**
   * Compares two Ristretto points.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-equals).
   */
  equals(t) {
    this.assertSame(t);
    const { X: n, Y: r } = this.ep, { X: i, Y: o } = t.ep, a = (d) => Ii.create(d), s = a(n * o) === a(r * i), c = a(r * o) === a(n * i);
    return s || c;
  }
  is0() {
    return this.equals(qt.ZERO);
  }
}
Object.freeze(qt.BASE);
Object.freeze(qt.ZERO);
Object.freeze(qt.prototype);
Object.freeze(qt);
class oy {
  oHash;
  iHash;
  blockLen;
  outputLen;
  canXOF = !1;
  finished = !1;
  destroyed = !1;
  constructor(t, n) {
    if (Hg(t), Jn(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), Qn(i);
  }
  update(t) {
    return jo(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    jo(this), Ef(t, this), this.finished = !0;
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
const Cu = /* @__PURE__ */ (() => {
  const e = ((t, n, r) => new oy(t, n).update(r).digest());
  return e.create = (t, n) => new oy(t, n), e;
})();
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const ay = (e, t) => (e + (e >= 0 ? t : -t) / km) / t;
function T_(e, t, n) {
  ed("scalar", e, zn, n);
  const [[r, i], [o, a]] = t, s = ay(a * e, n), c = ay(-i * e, n);
  let d = e - s * r - c * o, l = -s * i - c * a;
  const u = d < zn, f = l < zn;
  u && (d = -d), f && (l = -l);
  const p = $f(Math.ceil(Kf(n) / 2)) + oi;
  if (d < zn || d >= p || l < zn || l >= p)
    throw new Error("splitScalar (endomorphism): failed for k");
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function Ou(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function Ul(e, t) {
  ua(e);
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return pi(n.lowS, "lowS"), pi(n.prehash, "prehash"), n.format !== void 0 && Ou(n.format), n;
}
let C_ = class extends Error {
  constructor(t = "") {
    super(t);
  }
};
const mn = {
  // asn.1 DER encoding utils
  Err: C_,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = mn;
      if (Qc(e, "tag"), e < 0 || e > 255)
        throw new n("tlv.encode: wrong tag");
      if (typeof t != "string")
        throw new TypeError('"data" expected string, got type=' + typeof t);
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = Gs(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? Gs(i.length / 2 | 128) : "";
      return Gs(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = mn;
      t = xe(t, void 0, "DER data");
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
      const { Err: t } = mn;
      if (Rf(e), e < zn)
        throw new t("integer: negative integers are not allowed");
      let n = Gs(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = mn;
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
    const { Err: t, _int: n, _tlv: r } = mn, i = xe(e, void 0, "signature"), { v: o, l: a } = r.decode(48, i);
    if (a.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: s, l: c } = r.decode(2, o), { v: d, l } = r.decode(2, c);
    if (l.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(s), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = mn, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
};
Object.freeze(mn._tlv);
Object.freeze(mn._int);
Object.freeze(mn);
const zn = /* @__PURE__ */ BigInt(0), oi = /* @__PURE__ */ BigInt(1), km = /* @__PURE__ */ BigInt(2), nc = /* @__PURE__ */ BigInt(3), O_ = /* @__PURE__ */ BigInt(4);
function R_(e, t = {}) {
  const n = mm("weierstrass", e, t), r = n.Fp, i = n.Fn;
  let o = n.CURVE;
  const { h: a, n: s } = o;
  ua(t, {}, {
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
  const l = _m(r, i);
  function u() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function f(V, I, E) {
    if (d && I.is0())
      return Uint8Array.of(0);
    const { x: _, y: A } = I.toAffine(), O = r.toBytes(_);
    if (pi(E, "isCompressed"), E) {
      u();
      const H = !r.isOdd(A);
      return tn(xm(H), O);
    } else
      return tn(Uint8Array.of(4), O, r.toBytes(A));
  }
  function p(V) {
    xe(V, void 0, "Point");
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
      } catch ($) {
        const z = $ instanceof Error ? ": " + $.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + z);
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
  const y = t.toBytes === void 0 ? f : t.toBytes, g = t.fromBytes === void 0 ? p : t.fromBytes;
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
  const v = r.mul(r.pow(o.a, nc), O_), x = r.mul(r.sqr(o.b), BigInt(27));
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
    return T_(V, c.basises, i.ORDER);
  }
  function U(V, I, E, _, A) {
    return E = new L(r.mul(E.X, V), E.Y, E.Z), I = id(_, I), E = id(A, E), I.add(E);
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
      const E = L.fromAffine(g(xe(I, void 0, "point")));
      return E.assertValidity(), E;
    }
    static fromHex(I) {
      return L.fromBytes(Qe(I));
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
      return D.createCache(this, I), E || this.multiply(nc), this;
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
      const { a: I, b: E } = o, _ = r.mul(E, nc), { X: A, Y: O, Z: H } = this;
      let P = r.ZERO, S = r.ZERO, T = r.ZERO, C = r.mul(A, A), $ = r.mul(O, O), z = r.mul(H, H), K = r.mul(A, O);
      return K = r.add(K, K), T = r.mul(A, H), T = r.add(T, T), P = r.mul(I, T), S = r.mul(_, z), S = r.add(P, S), P = r.sub($, S), S = r.add($, S), S = r.mul(P, S), P = r.mul(K, P), T = r.mul(_, T), z = r.mul(I, z), K = r.sub(C, z), K = r.mul(I, K), K = r.add(K, T), T = r.add(C, C), C = r.add(T, C), C = r.add(C, z), C = r.mul(C, K), S = r.add(S, C), z = r.mul(O, H), z = r.add(z, z), C = r.mul(z, K), P = r.sub(P, C), T = r.mul(z, $), T = r.add(T, T), T = r.add(T, T), new L(P, S, T);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(I) {
      k(I);
      const { X: E, Y: _, Z: A } = this, { X: O, Y: H, Z: P } = I;
      let S = r.ZERO, T = r.ZERO, C = r.ZERO;
      const $ = o.a, z = r.mul(o.b, nc);
      let K = r.mul(E, O), N = r.mul(_, H), j = r.mul(A, P), G = r.add(E, _), M = r.add(O, H);
      G = r.mul(G, M), M = r.add(K, N), G = r.sub(G, M), M = r.add(E, A);
      let q = r.add(O, P);
      return M = r.mul(M, q), q = r.add(K, j), M = r.sub(M, q), q = r.add(_, A), S = r.add(H, P), q = r.mul(q, S), S = r.add(N, j), q = r.sub(q, S), C = r.mul($, M), S = r.mul(z, j), C = r.add(S, C), S = r.sub(N, C), C = r.add(N, C), T = r.mul(S, C), N = r.add(K, K), N = r.add(N, K), j = r.mul($, j), M = r.mul(z, M), N = r.add(N, j), j = r.sub(K, j), j = r.mul($, j), M = r.add(M, j), K = r.mul(N, M), T = r.add(T, K), K = r.mul(q, M), S = r.mul(G, S), S = r.sub(S, K), K = r.mul(G, N), C = r.mul(q, C), C = r.add(C, K), new L(S, T, C);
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
      const O = (H) => D.cached(this, H, (P) => Na(L, P));
      if (E) {
        const { k1neg: H, k1: P, k2neg: S, k2: T } = B(I), { p: C, f: $ } = O(P), { p: z, f: K } = O(T);
        A = $.add(K), _ = U(E.beta, C, z, H, S);
      } else {
        const { p: H, f: P } = O(I);
        _ = H, A = P;
      }
      return Na(L, [_, A])[0];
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
      if (A === zn || _.is0())
        return L.ZERO;
      if (A === oi)
        return _;
      if (D.hasCache(this))
        return this.multiply(A);
      if (E) {
        const { k1neg: O, k1: H, k2neg: P, k2: S } = B(A), { p1: T, p2: C } = p_(L, _, H, S);
        return U(E.beta, T, C, O, P);
      } else
        return D.unsafe(_, A);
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
      return a === oi ? !0 : I ? I(L, this) : D.unsafe(this, s).is0();
    }
    clearCofactor() {
      const { clearCofactor: I } = t;
      return a === oi ? this : I ? I(L, this) : this.multiplyUnsafe(a);
    }
    isSmallOrder() {
      return a === oi ? this.is0() : this.clearCofactor().is0();
    }
    toBytes(I = !0) {
      return pi(I, "isCompressed"), this.assertValidity(), y(L, this, I);
    }
    toHex(I = !0) {
      return X(this.toBytes(I));
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const R = i.BITS, D = new gm(L, t.endo ? Math.ceil(R / 2) : R);
  return R >= 8 && L.BASE.precompute(8), Object.freeze(L.prototype), Object.freeze(L), L;
}
function xm(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function _m(e, t) {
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
function B_(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes === void 0 ? Of : t.randomBytes, i = Object.assign(_m(e.Fp, n), {
    seed: Math.max(pm(n.ORDER), 16)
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
    return p = p === void 0 ? r(i.seed) : p, hm(xe(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, y = !0) {
    return e.BASE.multiply(n.fromBytes(p)).toBytes(y);
  }
  function d(p) {
    const { secretKey: y, publicKey: g, publicKeyUncompressed: w } = i, m = n._lengths;
    if (!Cf(p))
      return;
    const v = xe(p, void 0, "key").length, x = v === g || v === w, b = v === y || !!m?.includes(v);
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
  }, f = Ff(s, c);
  return Object.freeze(u), Object.freeze(i), Object.freeze({ getPublicKey: c, getSharedSecret: l, keygen: f, Point: e, utils: u, lengths: i });
}
function K_(e, t, n = {}) {
  const r = t;
  Hg(r), ua(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  }), n = Object.assign({}, n);
  const i = n.randomBytes === void 0 ? Of : n.randomBytes, o = n.hmac === void 0 ? (A, O) => Cu(r, A, O) : n.hmac, { Fp: a, Fn: s } = e, { ORDER: c, BITS: d } = s, { keygen: l, getPublicKey: u, getSharedSecret: f, utils: p, lengths: y } = B_(e, n), g = {
    prehash: !0,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !0,
    format: "compact",
    extraEntropy: !1
  }, w = c * km + oi < a.ORDER;
  function m(A) {
    const O = c >> oi;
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
    const H = y.signature, P = O === "compact" ? H : O === "recovered" ? H + 1 : void 0;
    return xe(A, P);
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
        const { r: $, s: z } = mn.toSig(xe(O));
        return new k($, z);
      }
      H === "recovered" && (P = O[0], H = "compact", O = O.subarray(1));
      const S = y.signature / 2, T = O.subarray(0, S), C = O.subarray(S, S * 2);
      return new k(s.fromBytes(T), s.fromBytes(C), P);
    }
    static fromHex(O, H) {
      return this.fromBytes(Qe(O), H);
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
      const C = a.toBytes(T), $ = e.fromBytes(tn(xm((S & 1) === 0), C)), z = s.inv(T), K = U(xe(O, void 0, "msgHash")), N = s.create(-K * z), j = s.create(P * z), G = e.BASE.multiplyUnsafe(N).add($.multiplyUnsafe(j));
      if (G.is0())
        throw new Error("invalid recovery: point at infinify");
      return G.assertValidity(), G;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return m(this.s);
    }
    toBytes(O = g.format) {
      if (Ou(O), O === "der")
        return Qe(mn.hexFromSig(this));
      const { r: H, s: P } = this, S = s.toBytes(H), T = s.toBytes(P);
      return O === "recovered" ? (x(), tn(Uint8Array.of(this.assertRecovery()), S, T)) : tn(S, T);
    }
    toHex(O) {
      return X(this.toBytes(O));
    }
  }
  Object.freeze(k.prototype), Object.freeze(k);
  const B = n.bits2int === void 0 ? function(O) {
    if (O.length > 8192)
      throw new Error("input is too large");
    const H = Os(O), P = O.length * 8 - d;
    return P > 0 ? H >> BigInt(P) : H;
  } : n.bits2int, U = n.bits2int_modN === void 0 ? function(O) {
    return s.create(B(O));
  } : n.bits2int_modN, L = $f(d);
  function R(A) {
    return ed("num < 2^" + d, A, zn, L), s.toBytes(A);
  }
  function D(A, O) {
    return xe(A, void 0, "message"), O ? xe(r(A), void 0, "prehashed message") : A;
  }
  function V(A, O, H) {
    const { lowS: P, prehash: S, extraEntropy: T } = Ul(H, g);
    A = D(A, S);
    const C = U(A), $ = s.fromBytes(O);
    if (!s.isValidNot0($))
      throw new Error("invalid private key");
    const z = [R($), R(C)];
    if (T != null && T !== !1) {
      const G = T === !0 ? i(y.secretKey) : T;
      z.push(xe(G, void 0, "extraEntropy"));
    }
    const K = tn(...z), N = C;
    function j(G) {
      const M = B(G);
      if (!s.isValidNot0(M))
        return;
      const q = s.inv(M), Z = e.BASE.multiply(M).toAffine(), Y = s.create(Z.x);
      if (Y === zn)
        return;
      const ne = s.create(q * s.create(N + Y * $));
      if (ne === zn)
        return;
      let be = (Z.x === Y ? 0 : 2) | Number(Z.y & oi), Me = ne;
      return P && m(ne) && (Me = s.neg(ne), be ^= 1), new k(Y, Me, w ? void 0 : be);
    }
    return { seed: K, k2sig: j };
  }
  function I(A, O, H = {}) {
    const { seed: P, k2sig: S } = V(A, O, H);
    return r1(r.outputLen, s.BYTES, o)(P, S).toBytes(H.format);
  }
  function E(A, O, H, P = {}) {
    const { lowS: S, prehash: T, format: C } = Ul(P, g);
    if (H = xe(H, void 0, "publicKey"), O = D(O, T), !Cf(A)) {
      const $ = A instanceof k ? ", use sig.toBytes()" : "";
      throw new Error("verify expects Uint8Array signature" + $);
    }
    b(A, C);
    try {
      const $ = k.fromBytes(A, C), z = e.fromBytes(H);
      if (S && $.hasHighS())
        return !1;
      const { r: K, s: N } = $, j = U(O), G = s.inv(N), M = s.create(j * G), q = s.create(K * G), Z = e.BASE.multiplyUnsafe(M).add(z.multiplyUnsafe(q));
      return Z.is0() ? !1 : s.create(Z.x) === K;
    } catch {
      return !1;
    }
  }
  function _(A, O, H = {}) {
    const { prehash: P } = Ul(H, g);
    return O = D(O, P), k.fromBytes(A, "recovered").recoverPublicKey(O).toBytes();
  }
  return Object.freeze({
    keygen: l,
    getPublicKey: u,
    getSharedSecret: f,
    utils: p,
    lengths: y,
    Point: e,
    sign: I,
    verify: E,
    recoverPublicKey: _,
    Signature: k,
    hash: r
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Qd = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, $_ = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, U_ = /* @__PURE__ */ BigInt(0), Ru = /* @__PURE__ */ BigInt(2);
function H_(e) {
  const t = Qd.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), a = BigInt(23), s = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = Xe(l, n, t) * l % t, f = Xe(u, n, t) * l % t, p = Xe(f, Ru, t) * d % t, y = Xe(p, i, t) * p % t, g = Xe(y, o, t) * y % t, w = Xe(g, s, t) * g % t, m = Xe(w, c, t) * w % t, v = Xe(m, s, t) * g % t, x = Xe(v, n, t) * l % t, b = Xe(x, a, t) * y % t, k = Xe(b, r, t) * d % t, B = Xe(k, Ru, t);
  if (!od.eql(od.sqr(B), e))
    throw new Error("Cannot find square root");
  return B;
}
const od = Jd(Qd.p, { sqrt: H_ }), oo = /* @__PURE__ */ R_(Qd, {
  Fp: od,
  endo: $_
}), Ee = /* @__PURE__ */ K_(oo, ce), sy = {};
function ad(e, ...t) {
  let n = sy[e];
  if (n === void 0) {
    const r = ce(t1(e));
    n = tn(r, r), sy[e] = n;
  }
  return ce(tn(n, ...t));
}
const el = (e) => e.toBytes(!0).slice(1), tl = (e) => e % Ru === U_;
function Sm(e) {
  const { Fn: t, BASE: n } = oo, r = t.fromBytes(e), i = n.multiply(r);
  return { scalar: tl(i.y) ? r : t.neg(r), bytes: el(i) };
}
function Am(e) {
  const t = od;
  if (!t.isValidNot0(e))
    throw new Error("invalid x: Fail if x ≥ p");
  const n = t.create(e * e), r = t.create(n * e + BigInt(7));
  let i = t.sqrt(r);
  tl(i) || (i = t.neg(i));
  const o = oo.fromAffine({ x: e, y: i });
  return o.assertValidity(), o;
}
const Ko = Os;
function Em(...e) {
  return oo.Fn.create(Ko(ad("BIP0340/challenge", ...e)));
}
function cy(e) {
  return Sm(e).bytes;
}
function L_(e, t, n = Tf(32)) {
  const { Fn: r, BASE: i } = oo, o = xe(e, void 0, "message"), { bytes: a, scalar: s } = Sm(t), c = xe(n, 32, "auxRand"), d = r.toBytes(s ^ Ko(ad("BIP0340/aux", c))), l = ad("BIP0340/nonce", d, a, o), u = r.create(Ko(l));
  if (u === 0n)
    throw new Error("sign failed: k is zero");
  const f = i.multiply(u), p = tl(f.y) ? u : r.neg(u), y = el(f), g = Em(y, a, o), w = new Uint8Array(64);
  if (w.set(y, 0), w.set(r.toBytes(r.create(p + g * s)), 32), !Im(w, o, a))
    throw new Error("sign: Invalid signature produced");
  return w;
}
function Im(e, t, n) {
  const { Fp: r, Fn: i, BASE: o } = oo, a = xe(e, 64, "signature"), s = xe(t, void 0, "message"), c = xe(n, 32, "publicKey");
  try {
    const d = Am(Ko(c)), l = Ko(a.subarray(0, 32));
    if (!r.isValidNot0(l))
      return !1;
    const u = Ko(a.subarray(32, 64));
    if (!i.isValidNot0(u))
      return !1;
    const f = Em(i.toBytes(l), el(d), s), p = o.multiplyUnsafe(u).add(d.multiplyUnsafe(i.neg(f))), { x: y, y: g } = p.toAffine();
    return !(p.is0() || !tl(g) || y !== l);
  } catch {
    return !1;
  }
}
const Zr = /* @__PURE__ */ (() => {
  const n = (r) => (r = r === void 0 ? Tf(48) : r, hm(r, Qd.n));
  return Object.freeze({
    keygen: Ff(n, cy),
    getPublicKey: cy,
    sign: L_,
    verify: Im,
    Point: oo,
    utils: Object.freeze({
      randomSecretKey: n,
      taggedHash: ad,
      lift_x: Am,
      pointToBytes: el
    }),
    lengths: Object.freeze({
      secretKey: 32,
      publicKey: 32,
      publicKeyHasPrefix: !1,
      signature: 64,
      seed: 48
    })
  });
})(), z_ = /* @__PURE__ */ Uint8Array.from([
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
]), Pm = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), N_ = Pm.map((e) => (9 * e + 5) % 16), Tm = /* @__PURE__ */ (() => {
  const n = [[Pm], [N_]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => z_[o]));
  return n;
})(), Cm = Tm[0], Om = Tm[1], Rm = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), M_ = /* @__PURE__ */ Cm.map((e, t) => e.map((n) => Rm[t][n])), D_ = /* @__PURE__ */ Om.map((e, t) => e.map((n) => Rm[t][n])), F_ = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), j_ = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function dy(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const rc = /* @__PURE__ */ new Uint32Array(16);
class V_ extends Mf {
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
      rc[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, a = o, s = this.h2 | 0, c = s, d = this.h3 | 0, l = d, u = this.h4 | 0, f = u;
    for (let p = 0; p < 5; p++) {
      const y = 4 - p, g = F_[p], w = j_[p], m = Cm[p], v = Om[p], x = M_[p], b = D_[p];
      for (let k = 0; k < 16; k++) {
        const B = qs(r + dy(p, o, s, d) + rc[m[k]] + g, x[k]) + u | 0;
        r = u, u = d, d = qs(s, 10) | 0, s = o, o = B;
      }
      for (let k = 0; k < 16; k++) {
        const B = qs(i + dy(y, a, c, l) + rc[v[k]] + w, b[k]) + f | 0;
        i = f, f = l, l = qs(c, 10) | 0, c = a, a = B;
      }
    }
    this.set(this.h1 + s + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + a | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    Qn(rc);
  }
  destroy() {
    this.destroyed = !0, Qn(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const jf = /* @__PURE__ */ Yd(() => new V_()), W_ = BigInt(0), _a = BigInt(1), q_ = BigInt(2), G_ = BigInt(7), Z_ = BigInt(256), Y_ = BigInt(113), Bm = [], Km = [], $m = [];
for (let e = 0, t = _a, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], Bm.push(2 * (5 * r + n)), Km.push((e + 1) * (e + 2) / 2 % 64);
  let i = W_;
  for (let o = 0; o < 7; o++)
    t = (t << _a ^ (t >> G_) * Y_) % Z_, t & q_ && (i ^= _a << (_a << BigInt(o)) - _a);
  $m.push(i);
}
const Um = tm($m, !0), X_ = Um[0], J_ = Um[1], ly = (e, t, n) => n > 32 ? F2(e, t, n) : M2(e, t, n), uy = (e, t, n) => n > 32 ? j2(e, t, n) : D2(e, t, n);
function Q_(e, t = 24) {
  if (Xn(t, "rounds"), t < 1 || t > 24)
    throw new Error('"rounds" expected integer 1..24');
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let a = 0; a < 10; a++)
      n[a] = e[a] ^ e[a + 10] ^ e[a + 20] ^ e[a + 30] ^ e[a + 40];
    for (let a = 0; a < 10; a += 2) {
      const s = (a + 8) % 10, c = (a + 2) % 10, d = n[c], l = n[c + 1], u = ly(d, l, 1) ^ n[s], f = uy(d, l, 1) ^ n[s + 1];
      for (let p = 0; p < 50; p += 10)
        e[a + p] ^= u, e[a + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let a = 0; a < 24; a++) {
      const s = Km[a], c = ly(i, o, s), d = uy(i, o, s), l = Bm[a];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let a = 0; a < 50; a += 10) {
      const s = e[a], c = e[a + 1], d = e[a + 2], l = e[a + 3];
      e[a] ^= ~e[a + 2] & e[a + 4], e[a + 1] ^= ~e[a + 3] & e[a + 5], e[a + 2] ^= ~e[a + 4] & e[a + 6], e[a + 3] ^= ~e[a + 5] & e[a + 7], e[a + 4] ^= ~e[a + 6] & e[a + 8], e[a + 5] ^= ~e[a + 7] & e[a + 9], e[a + 6] ^= ~e[a + 8] & s, e[a + 7] ^= ~e[a + 9] & c, e[a + 8] ^= ~s & d, e[a + 9] ^= ~c & l;
    }
    e[0] ^= X_[r], e[1] ^= J_[r];
  }
  Qn(n);
}
let eS = class Hm {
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
    if (this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.canXOF = i, this.rounds = o, Xn(r, "outputLen"), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = Zx(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    Oh(this.state32), Q_(this.state32, this.rounds), Oh(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    jo(this), Jn(t);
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
    jo(this, !1), Jn(t), this.finish();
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
    return Xn(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (Ef(t, this), this.finished)
      throw new Error("digest() was already called");
    this.writeInto(t.subarray(0, this.outputLen)), this.destroy();
  }
  digest() {
    const t = new Uint8Array(this.outputLen);
    return this.digestInto(t), t;
  }
  destroy() {
    this.destroyed = !0, Qn(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: a } = this;
    return t ||= new Hm(n, r, i, a, o), t.blockLen = n, t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = a, t.canXOF = this.canXOF, t.destroyed = this.destroyed, t;
  }
};
const tS = (e, t, n, r = {}) => Yd(() => new eS(t, e, n), r), sd = /* @__PURE__ */ tS(1, 136, 32), nS = 1024 * 1024, Lm = Object.getPrototypeOf(Uint8Array.prototype), rS = Object.getOwnPropertyDescriptor(Lm, Symbol.toStringTag).get, iS = Object.getOwnPropertyDescriptor(Lm, "byteLength").get, oS = Uint8Array.prototype.set;
function zm(e) {
  if (!Number.isSafeInteger(e) || e < 0) throw new Error("exact message byte length is invalid");
  if (e > nS) throw new Error("exact message exceeds the 1 MiB decoded limit");
}
function Nm(e) {
  const t = e.startsWith("0x") ? 2 : 0;
  zm(Math.ceil((e.length - t) / 2));
}
function Vf(e) {
  if (typeof e == "string")
    return Nm(e), Qe(e.startsWith("0x") ? e.slice(2) : e);
  if (rS.call(e) !== "Uint8Array") throw new TypeError("exact message must be hex or Uint8Array");
  const t = iS.call(e);
  zm(t);
  const n = new Uint8Array(t);
  return oS.call(n, e), n;
}
const go = typeof globalThis == "object" && "crypto" in globalThis ? globalThis.crypto : void 0;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function nl(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Bu(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function Gt(e, ...t) {
  if (!nl(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Mm(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  Bu(e.outputLen), Bu(e.blockLen);
}
function cd(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function aS(e, t) {
  Gt(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function hi(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function $o(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Kn(e, t) {
  return e << 32 - t | e >>> t;
}
function ic(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const Dm = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", sS = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function Fi(e) {
  if (Gt(e), Dm)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += sS[e[n]];
  return t;
}
const dr = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function fy(e) {
  if (e >= dr._0 && e <= dr._9)
    return e - dr._0;
  if (e >= dr.A && e <= dr.F)
    return e - (dr.A - 10);
  if (e >= dr.a && e <= dr.f)
    return e - (dr.a - 10);
}
function rs(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (Dm)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const a = fy(e.charCodeAt(o)), s = fy(e.charCodeAt(o + 1));
    if (a === void 0 || s === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = a * 16 + s;
  }
  return r;
}
function Fm(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Wf(e) {
  return typeof e == "string" && (e = Fm(e)), Gt(e), e;
}
function en(...e) {
  let t = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    Gt(i), t += i.length;
  }
  const n = new Uint8Array(t);
  for (let r = 0, i = 0; r < e.length; r++) {
    const o = e[r];
    n.set(o, i), i += o.length;
  }
  return n;
}
let jm = class {
};
function qf(e) {
  const t = (r) => e().update(Wf(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
function Vm(e = 32) {
  if (go && typeof go.getRandomValues == "function")
    return go.getRandomValues(new Uint8Array(e));
  if (go && typeof go.randomBytes == "function")
    return Uint8Array.from(go.randomBytes(e));
  throw new Error("crypto.getRandomValues must be defined");
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Gf = /* @__PURE__ */ BigInt(0), Ku = /* @__PURE__ */ BigInt(1);
function dd(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}"`;
    throw new Error(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function Ki(e, t, n = "") {
  const r = nl(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const a = n && `"${n}" `, s = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(a + "expected Uint8Array" + s + ", got " + c);
  }
  return e;
}
function oc(e) {
  const t = e.toString(16);
  return t.length & 1 ? "0" + t : t;
}
function Wm(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  return e === "" ? Gf : BigInt("0x" + e);
}
function rl(e) {
  return Wm(Fi(e));
}
function qm(e) {
  return Gt(e), Wm(Fi(Uint8Array.from(e).reverse()));
}
function Zf(e, t) {
  return rs(e.toString(16).padStart(t * 2, "0"));
}
function Gm(e, t) {
  return Zf(e, t).reverse();
}
function Lt(e, t, n) {
  let r;
  if (typeof t == "string")
    try {
      r = rs(t);
    } catch (i) {
      throw new Error(e + " must be hex string or Uint8Array, cause: " + i);
    }
  else if (nl(t))
    r = Uint8Array.from(t);
  else
    throw new Error(e + " must be hex string or Uint8Array");
  return r.length, r;
}
const Hl = (e) => typeof e == "bigint" && Gf <= e;
function cS(e, t, n) {
  return Hl(e) && Hl(t) && Hl(n) && t <= e && e < n;
}
function dS(e, t, n, r) {
  if (!cS(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function Zm(e) {
  let t;
  for (t = 0; e > Gf; e >>= Ku, t += 1)
    ;
  return t;
}
const Rs = (e) => (Ku << BigInt(e)) - Ku;
function lS(e, t, n) {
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
    return en(...y);
  };
  return (p, y) => {
    c(), l(p);
    let g;
    for (; !(g = y(u())); )
      l();
    return c(), g;
  };
}
function Yf(e, t, n = {}) {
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
function py(e) {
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
const Mt = BigInt(0), Kt = BigInt(1), $i = /* @__PURE__ */ BigInt(2), Ym = /* @__PURE__ */ BigInt(3), Xm = /* @__PURE__ */ BigInt(4), Jm = /* @__PURE__ */ BigInt(5), uS = /* @__PURE__ */ BigInt(7), Qm = /* @__PURE__ */ BigInt(8), fS = /* @__PURE__ */ BigInt(9), eb = /* @__PURE__ */ BigInt(16);
function Qt(e, t) {
  const n = e % t;
  return n >= Mt ? n : t + n;
}
function Yt(e, t, n) {
  let r = e;
  for (; t-- > Mt; )
    r *= r, r %= n;
  return r;
}
function hy(e, t) {
  if (e === Mt)
    throw new Error("invert: expected non-zero number");
  if (t <= Mt)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = Qt(e, t), r = t, i = Mt, o = Kt;
  for (; n !== Mt; ) {
    const s = r / n, c = r % n, d = i - o * s;
    r = n, n = c, i = o, o = d;
  }
  if (r !== Kt)
    throw new Error("invert: does not exist");
  return Qt(i, t);
}
function Xf(e, t, n) {
  if (!e.eql(e.sqr(t), n))
    throw new Error("Cannot find square root");
}
function tb(e, t) {
  const n = (e.ORDER + Kt) / Xm, r = e.pow(t, n);
  return Xf(e, r, t), r;
}
function pS(e, t) {
  const n = (e.ORDER - Jm) / Qm, r = e.mul(t, $i), i = e.pow(r, n), o = e.mul(t, i), a = e.mul(e.mul(o, $i), i), s = e.mul(o, e.sub(a, e.ONE));
  return Xf(e, s, t), s;
}
function hS(e) {
  const t = Bs(e), n = nb(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), a = (e + uS) / eb;
  return (s, c) => {
    let d = s.pow(c, a), l = s.mul(d, r);
    const u = s.mul(d, i), f = s.mul(d, o), p = s.eql(s.sqr(l), c), y = s.eql(s.sqr(u), c);
    d = s.cmov(d, l, p), l = s.cmov(f, u, y);
    const g = s.eql(s.sqr(l), c), w = s.cmov(d, l, g);
    return Xf(s, w, c), w;
  };
}
function nb(e) {
  if (e < Ym)
    throw new Error("sqrt is not defined for small field");
  let t = e - Kt, n = 0;
  for (; t % $i === Mt; )
    t /= $i, n++;
  let r = $i;
  const i = Bs(e);
  for (; yy(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return tb;
  let o = i.pow(r, t);
  const a = (t + Kt) / $i;
  return function(c, d) {
    if (c.is0(d))
      return d;
    if (yy(c, d) !== 1)
      throw new Error("Cannot find square root");
    let l = n, u = c.mul(c.ONE, o), f = c.pow(d, t), p = c.pow(d, a);
    for (; !c.eql(f, c.ONE); ) {
      if (c.is0(f))
        return c.ZERO;
      let y = 1, g = c.sqr(f);
      for (; !c.eql(g, c.ONE); )
        if (y++, g = c.sqr(g), y === l)
          throw new Error("Cannot find square root");
      const w = Kt << BigInt(l - y - 1), m = c.pow(u, w);
      l = y, u = c.sqr(m), f = c.mul(f, u), p = c.mul(p, m);
    }
    return p;
  };
}
function yS(e) {
  return e % Xm === Ym ? tb : e % Qm === Jm ? pS : e % eb === fS ? hS(e) : nb(e);
}
const wS = [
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
function gS(e) {
  const t = {
    ORDER: "bigint",
    MASK: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = wS.reduce((r, i) => (r[i] = "function", r), t);
  return Yf(e, n), e;
}
function mS(e, t, n) {
  if (n < Mt)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === Mt)
    return e.ONE;
  if (n === Kt)
    return t;
  let r = e.ONE, i = t;
  for (; n > Mt; )
    n & Kt && (r = e.mul(r, i)), i = e.sqr(i), n >>= Kt;
  return r;
}
function rb(e, t, n = !1) {
  const r = new Array(t.length).fill(n ? e.ZERO : void 0), i = t.reduce((a, s, c) => e.is0(s) ? a : (r[c] = a, e.mul(a, s)), e.ONE), o = e.inv(i);
  return t.reduceRight((a, s, c) => e.is0(s) ? a : (r[c] = e.mul(a, r[c]), e.mul(a, s)), o), r;
}
function yy(e, t) {
  const n = (e.ORDER - Kt) / $i, r = e.pow(t, n), i = e.eql(r, e.ONE), o = e.eql(r, e.ZERO), a = e.eql(r, e.neg(e.ONE));
  if (!i && !o && !a)
    throw new Error("invalid Legendre symbol result");
  return i ? 1 : o ? 0 : -1;
}
function ib(e, t) {
  t !== void 0 && Bu(t);
  const n = t !== void 0 ? t : e.toString(2).length, r = Math.ceil(n / 8);
  return { nBitLength: n, nByteLength: r };
}
function Bs(e, t, n = !1, r = {}) {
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
  const { nBitLength: c, nByteLength: d } = ib(e, i);
  if (d > 2048)
    throw new Error("invalid field: expected ORDER of <= 2048 bytes");
  let l;
  const u = Object.freeze({
    ORDER: e,
    isLE: n,
    BITS: c,
    BYTES: d,
    MASK: Rs(c),
    ZERO: Mt,
    ONE: Kt,
    allowedLengths: s,
    create: (f) => Qt(f, e),
    isValid: (f) => {
      if (typeof f != "bigint")
        throw new Error("invalid field element: expected bigint, got " + typeof f);
      return Mt <= f && f < e;
    },
    is0: (f) => f === Mt,
    // is valid and invertible
    isValidNot0: (f) => !u.is0(f) && u.isValid(f),
    isOdd: (f) => (f & Kt) === Kt,
    neg: (f) => Qt(-f, e),
    eql: (f, p) => f === p,
    sqr: (f) => Qt(f * f, e),
    add: (f, p) => Qt(f + p, e),
    sub: (f, p) => Qt(f - p, e),
    mul: (f, p) => Qt(f * p, e),
    pow: (f, p) => mS(u, f, p),
    div: (f, p) => Qt(f * hy(p, e), e),
    // Same as above, but doesn't normalize
    sqrN: (f) => f * f,
    addN: (f, p) => f + p,
    subN: (f, p) => f - p,
    mulN: (f, p) => f * p,
    inv: (f) => hy(f, e),
    sqrt: o || ((f) => (l || (l = yS(e)), l(u, f))),
    toBytes: (f) => n ? Gm(f, d) : Zf(f, d),
    fromBytes: (f, p = !0) => {
      if (s) {
        if (!s.includes(f.length) || f.length > d)
          throw new Error("Field.fromBytes: expected " + s + " bytes, got " + f.length);
        const g = new Uint8Array(d);
        g.set(f, n ? 0 : g.length - f.length), f = g;
      }
      if (f.length !== d)
        throw new Error("Field.fromBytes: expected " + d + " bytes, got " + f.length);
      let y = n ? qm(f) : rl(f);
      if (a && (y = Qt(y, e)), !p && !u.isValid(y))
        throw new Error("invalid field element: outside of range 0..ORDER");
      return y;
    },
    // TODO: we don't need it here, move out to separate fn
    invertBatch: (f) => rb(u, f),
    // We can't move this out because Fp6, Fp12 implement it
    // and it's unclear what to return in there.
    cmov: (f, p, y) => y ? p : f
  });
  return Object.freeze(u);
}
function ob(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  const t = e.toString(2).length;
  return Math.ceil(t / 8);
}
function ab(e) {
  const t = ob(e);
  return t + Math.ceil(t / 2);
}
function bS(e, t, n = !1) {
  const r = e.length, i = ob(t), o = ab(t);
  if (r < 16 || r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const a = n ? qm(e) : rl(e), s = Qt(a, t - Kt) + Kt;
  return n ? Gm(s, i) : Zf(s, i);
}
function vS(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), a = Number(n >> i & o), s = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, a, r), e.setUint32(t + d, s, r);
}
function kS(e, t, n) {
  return e & t ^ ~e & n;
}
function xS(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Jf = class extends jm {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = $o(this.buffer);
  }
  update(t) {
    cd(this), t = Wf(t), Gt(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = $o(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    cd(this), aS(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, hi(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    vS(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const s = $o(t), c = this.outputLen;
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
const zr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), kt = /* @__PURE__ */ Uint32Array.from([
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
]), ac = /* @__PURE__ */ BigInt(2 ** 32 - 1), wy = /* @__PURE__ */ BigInt(32);
function _S(e, t = !1) {
  return t ? { h: Number(e & ac), l: Number(e >> wy & ac) } : { h: Number(e >> wy & ac) | 0, l: Number(e & ac) | 0 };
}
function SS(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: a, l: s } = _S(e[o], t);
    [r[o], i[o]] = [a, s];
  }
  return [r, i];
}
const gy = (e, t, n) => e >>> n, my = (e, t, n) => e << 32 - n | t >>> n, mo = (e, t, n) => e >>> n | t << 32 - n, bo = (e, t, n) => e << 32 - n | t >>> n, sc = (e, t, n) => e << 64 - n | t >>> n - 32, cc = (e, t, n) => e >>> n - 32 | t << 64 - n;
function lr(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const AS = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), ES = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, IS = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), PS = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, TS = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), CS = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, OS = /* @__PURE__ */ Uint32Array.from([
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
]), Nr = /* @__PURE__ */ new Uint32Array(64);
let RS = class extends Jf {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = zr[0] | 0, this.B = zr[1] | 0, this.C = zr[2] | 0, this.D = zr[3] | 0, this.E = zr[4] | 0, this.F = zr[5] | 0, this.G = zr[6] | 0, this.H = zr[7] | 0;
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
      Nr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Nr[u - 15], p = Nr[u - 2], y = Kn(f, 7) ^ Kn(f, 18) ^ f >>> 3, g = Kn(p, 17) ^ Kn(p, 19) ^ p >>> 10;
      Nr[u] = g + Nr[u - 7] + y + Nr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Kn(s, 6) ^ Kn(s, 11) ^ Kn(s, 25), p = l + f + kS(s, c, d) + OS[u] + Nr[u] | 0, g = (Kn(r, 2) ^ Kn(r, 13) ^ Kn(r, 22)) + xS(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    hi(Nr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), hi(this.buffer);
  }
};
const sb = SS([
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
].map((e) => BigInt(e))), BS = sb[0], KS = sb[1], Mr = /* @__PURE__ */ new Uint32Array(80), Dr = /* @__PURE__ */ new Uint32Array(80);
let $S = class extends Jf {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = kt[0] | 0, this.Al = kt[1] | 0, this.Bh = kt[2] | 0, this.Bl = kt[3] | 0, this.Ch = kt[4] | 0, this.Cl = kt[5] | 0, this.Dh = kt[6] | 0, this.Dl = kt[7] | 0, this.Eh = kt[8] | 0, this.El = kt[9] | 0, this.Fh = kt[10] | 0, this.Fl = kt[11] | 0, this.Gh = kt[12] | 0, this.Gl = kt[13] | 0, this.Hh = kt[14] | 0, this.Hl = kt[15] | 0;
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
      Mr[x] = t.getUint32(n), Dr[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const b = Mr[x - 15] | 0, k = Dr[x - 15] | 0, B = mo(b, k, 1) ^ mo(b, k, 8) ^ gy(b, k, 7), U = bo(b, k, 1) ^ bo(b, k, 8) ^ my(b, k, 7), L = Mr[x - 2] | 0, R = Dr[x - 2] | 0, D = mo(L, R, 19) ^ sc(L, R, 61) ^ gy(L, R, 6), V = bo(L, R, 19) ^ cc(L, R, 61) ^ my(L, R, 6), I = IS(U, V, Dr[x - 7], Dr[x - 16]), E = PS(I, B, D, Mr[x - 7], Mr[x - 16]);
      Mr[x] = E | 0, Dr[x] = I | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: a, Ch: s, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: y, Gh: g, Gl: w, Hh: m, Hl: v } = this;
    for (let x = 0; x < 80; x++) {
      const b = mo(u, f, 14) ^ mo(u, f, 18) ^ sc(u, f, 41), k = bo(u, f, 14) ^ bo(u, f, 18) ^ cc(u, f, 41), B = u & p ^ ~u & g, U = f & y ^ ~f & w, L = TS(v, k, U, KS[x], Dr[x]), R = CS(L, m, b, B, BS[x], Mr[x]), D = L | 0, V = mo(r, i, 28) ^ sc(r, i, 34) ^ sc(r, i, 39), I = bo(r, i, 28) ^ cc(r, i, 34) ^ cc(r, i, 39), E = r & o ^ r & s ^ o & s, _ = i & a ^ i & c ^ a & c;
      m = g | 0, v = w | 0, g = p | 0, w = y | 0, p = u | 0, y = f | 0, { h: u, l: f } = lr(d | 0, l | 0, R | 0, D | 0), d = s | 0, l = c | 0, s = o | 0, c = a | 0, o = r | 0, a = i | 0;
      const A = AS(D, I, _);
      r = ES(A, R, V, E), i = A | 0;
    }
    ({ h: r, l: i } = lr(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: a } = lr(this.Bh | 0, this.Bl | 0, o | 0, a | 0), { h: s, l: c } = lr(this.Ch | 0, this.Cl | 0, s | 0, c | 0), { h: d, l } = lr(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = lr(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: y } = lr(this.Fh | 0, this.Fl | 0, p | 0, y | 0), { h: g, l: w } = lr(this.Gh | 0, this.Gl | 0, g | 0, w | 0), { h: m, l: v } = lr(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, a, s, c, d, l, u, f, p, y, g, w, m, v);
  }
  roundClean() {
    hi(Mr, Dr);
  }
  destroy() {
    hi(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
};
const Qf = /* @__PURE__ */ qf(() => new RS()), by = /* @__PURE__ */ qf(() => new $S());
let cb = class extends jm {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, Mm(t);
    const r = Wf(n);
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
    this.oHash.update(o), hi(o);
  }
  update(t) {
    return cd(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    cd(this), Gt(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const ld = (e, t, n) => new cb(e, t).update(n).digest();
ld.create = (e, t) => new cb(e, t);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const qo = BigInt(0), Ui = BigInt(1);
function ud(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function Ll(e, t) {
  const n = rb(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function db(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function zl(e, t) {
  db(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = Rs(e), a = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: a };
}
function vy(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: a } = n;
  let s = Number(e & i), c = e >> a;
  s > r && (s -= o, c += Ui);
  const d = t * r, l = d + Math.abs(s) - 1, u = s === 0, f = s < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
function US(e, t) {
  if (!Array.isArray(e))
    throw new Error("array expected");
  e.forEach((n, r) => {
    if (!(n instanceof t))
      throw new Error("invalid point at index " + r);
  });
}
function HS(e, t) {
  if (!Array.isArray(e))
    throw new Error("array of scalars expected");
  e.forEach((n, r) => {
    if (!t.isValid(n))
      throw new Error("invalid scalar at index " + r);
  });
}
const Nl = /* @__PURE__ */ new WeakMap(), lb = /* @__PURE__ */ new WeakMap();
function Ml(e) {
  return lb.get(e) || 1;
}
function ky(e) {
  if (e !== qo)
    throw new Error("invalid wNAF");
}
class LS {
  // Parametrized with a given Point class (not individual point)
  constructor(t, n) {
    this.BASE = t.BASE, this.ZERO = t.ZERO, this.Fn = t.Fn, this.bits = n;
  }
  // non-const time multiplication ladder
  _unsafeLadder(t, n, r = this.ZERO) {
    let i = t;
    for (; n > qo; )
      n & Ui && (r = r.add(i)), i = i.double(), n >>= Ui;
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
      const { nextN: c, offset: d, isZero: l, isNeg: u, isNegF: f, offsetF: p } = vy(r, s, a);
      r = c, l ? o = o.add(ud(f, n[p])) : i = i.add(ud(u, n[d]));
    }
    return ky(r), { p: i, f: o };
  }
  /**
   * Implements ec unsafe (non const-time) multiplication using precomputed tables and w-ary non-adjacent form.
   * @param acc accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = zl(t, this.bits);
    for (let a = 0; a < o.windows && r !== qo; a++) {
      const { nextN: s, offset: c, isZero: d, isNeg: l } = vy(r, a, o);
      if (r = s, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return ky(r), i;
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
    db(n, this.bits), lb.set(t, n), Nl.delete(t);
  }
  hasCache(t) {
    return Ml(t) !== 1;
  }
}
function zS(e, t, n, r) {
  let i = t, o = e.ZERO, a = e.ZERO;
  for (; n > qo || r > qo; )
    n & Ui && (o = o.add(i)), r & Ui && (a = a.add(i)), i = i.double(), n >>= Ui, r >>= Ui;
  return { p1: o, p2: a };
}
function NS(e, t, n, r) {
  US(n, e), HS(r, t);
  const i = n.length, o = r.length;
  if (i !== o)
    throw new Error("arrays of points and scalars must have equal length");
  const a = e.ZERO, s = Zm(BigInt(i));
  let c = 1;
  s > 12 ? c = s - 3 : s > 4 ? c = s - 2 : s > 0 && (c = 2);
  const d = Rs(c), l = new Array(Number(d) + 1).fill(a), u = Math.floor((t.BITS - 1) / c) * c;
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
function xy(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return gS(t), t;
  } else
    return Bs(e, { isLE: n });
}
function MS(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > qo))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = xy(t.p, n.Fp, r), o = xy(t.n, n.Fn, r), s = ["Gx", "Gy", "a", "b"];
  for (const c of s)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const _y = (e, t) => (e + (e >= 0 ? t : -t) / ub) / t;
function DS(e, t, n) {
  const [[r, i], [o, a]] = t, s = _y(a * e, n), c = _y(-i * e, n);
  let d = e - s * r - c * o, l = -s * i - c * a;
  const u = d < br, f = l < br;
  u && (d = -d), f && (l = -l);
  const p = Rs(Math.ceil(Zm(n) / 2)) + Uo;
  if (d < br || d >= p || l < br || l >= p)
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
  return dd(n.lowS, "lowS"), dd(n.prehash, "prehash"), n.format !== void 0 && $u(n.format), n;
}
class FS extends Error {
  constructor(t = "") {
    super(t);
  }
}
const wr = {
  // asn.1 DER encoding utils
  Err: FS,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = wr;
      if (e < 0 || e > 256)
        throw new n("tlv.encode: wrong tag");
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = oc(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? oc(i.length / 2 | 128) : "";
      return oc(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = wr;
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
      const { Err: t } = wr;
      if (e < br)
        throw new t("integer: negative integers are not allowed");
      let n = oc(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = wr;
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return rl(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = wr, i = Lt("signature", e), { v: o, l: a } = r.decode(48, i);
    if (a.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: s, l: c } = r.decode(2, o), { v: d, l } = r.decode(2, c);
    if (l.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(s), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = wr, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
}, br = BigInt(0), Uo = BigInt(1), ub = BigInt(2), dc = BigInt(3), jS = BigInt(4);
function Po(e, t) {
  const { BYTES: n } = e;
  let r;
  if (typeof t == "bigint")
    r = t;
  else {
    let i = Lt("private key", t);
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
function VS(e, t = {}) {
  const n = MS("weierstrass", e, t), { Fp: r, Fn: i } = n;
  let o = n.CURVE;
  const { h: a, n: s } = o;
  Yf(t, {}, {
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
  const d = pb(r, i);
  function l() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function u(I, E, _) {
    const { x: A, y: O } = E.toAffine(), H = r.toBytes(A);
    if (dd(_, "isCompressed"), _) {
      l();
      const P = !r.isOdd(O);
      return en(fb(P), H);
    } else
      return en(Uint8Array.of(4), H, r.toBytes(O));
  }
  function f(I) {
    Ki(I, void 0, "Point");
    const { publicKey: E, publicKeyUncompressed: _ } = d, A = I.length, O = I[0], H = I.subarray(1);
    if (A === E && (O === 2 || O === 3)) {
      const P = r.fromBytes(H);
      if (!r.isValid(P))
        throw new Error("bad point: is not on curve, wrong x");
      const S = g(P);
      let T;
      try {
        T = r.sqrt(S);
      } catch (z) {
        const K = z instanceof Error ? ": " + z.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + K);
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
  const p = t.toBytes || u, y = t.fromBytes || f;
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
  const m = r.mul(r.pow(o.a, dc), jS), v = r.mul(r.sqr(o.b), BigInt(27));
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
    return DS(I, c.basises, i.ORDER);
  }
  const B = py((I, E) => {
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
  }), U = py((I) => {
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
    return _ = new R(r.mul(_.X, I), _.Y, _.Z), E = ud(A, E), _ = ud(O, _), E.add(_);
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
      const _ = R.fromAffine(y(Ki(E, void 0, "point")));
      return _.assertValidity(), _;
    }
    static fromHex(E) {
      return R.fromBytes(Lt("pointHex", E));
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
      return V.createCache(this, E), _ || this.multiply(dc), this;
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
      const { a: E, b: _ } = o, A = r.mul(_, dc), { X: O, Y: H, Z: P } = this;
      let S = r.ZERO, T = r.ZERO, C = r.ZERO, $ = r.mul(O, O), z = r.mul(H, H), K = r.mul(P, P), N = r.mul(O, H);
      return N = r.add(N, N), C = r.mul(O, P), C = r.add(C, C), S = r.mul(E, C), T = r.mul(A, K), T = r.add(S, T), S = r.sub(z, T), T = r.add(z, T), T = r.mul(S, T), S = r.mul(N, S), C = r.mul(A, C), K = r.mul(E, K), N = r.sub($, K), N = r.mul(E, N), N = r.add(N, C), C = r.add($, $), $ = r.add(C, $), $ = r.add($, K), $ = r.mul($, N), T = r.add(T, $), K = r.mul(H, P), K = r.add(K, K), $ = r.mul(K, N), S = r.sub(S, $), C = r.mul(K, z), C = r.add(C, C), C = r.add(C, C), new R(S, T, C);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(E) {
      b(E);
      const { X: _, Y: A, Z: O } = this, { X: H, Y: P, Z: S } = E;
      let T = r.ZERO, C = r.ZERO, $ = r.ZERO;
      const z = o.a, K = r.mul(o.b, dc);
      let N = r.mul(_, H), j = r.mul(A, P), G = r.mul(O, S), M = r.add(_, A), q = r.add(H, P);
      M = r.mul(M, q), q = r.add(N, j), M = r.sub(M, q), q = r.add(_, O);
      let Z = r.add(H, S);
      return q = r.mul(q, Z), Z = r.add(N, G), q = r.sub(q, Z), Z = r.add(A, O), T = r.add(P, S), Z = r.mul(Z, T), T = r.add(j, G), Z = r.sub(Z, T), $ = r.mul(z, q), T = r.mul(K, G), $ = r.add(T, $), T = r.sub(j, $), $ = r.add(j, $), C = r.mul(T, $), j = r.add(N, N), j = r.add(j, N), G = r.mul(z, G), q = r.mul(K, q), j = r.add(j, G), G = r.sub(N, G), G = r.mul(z, G), q = r.add(q, G), N = r.mul(j, q), C = r.add(C, N), N = r.mul(Z, q), T = r.mul(M, T), T = r.sub(T, N), N = r.mul(M, j), $ = r.mul(Z, $), $ = r.add($, N), new R(T, C, $);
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
        const { k1neg: P, k1: S, k2neg: T, k2: C } = k(E), { p: $, f: z } = H(S), { p: K, f: N } = H(C);
        O = z.add(N), A = L(_.beta, $, K, P, T);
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
      if (E === br || A.is0())
        return R.ZERO;
      if (E === Uo)
        return A;
      if (V.hasCache(this))
        return this.multiply(E);
      if (_) {
        const { k1neg: O, k1: H, k2neg: P, k2: S } = k(E), { p1: T, p2: C } = zS(R, A, H, S);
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
      return a === Uo ? !0 : E ? E(R, this) : V.unsafe(this, s).is0();
    }
    clearCofactor() {
      const { clearCofactor: E } = t;
      return a === Uo ? this : E ? E(R, this) : this.multiplyUnsafe(a);
    }
    isSmallOrder() {
      return this.multiplyUnsafe(a).is0();
    }
    toBytes(E = !0) {
      return dd(E, "isCompressed"), this.assertValidity(), p(R, this, E);
    }
    toHex(E = !0) {
      return Fi(this.toBytes(E));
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
      return NS(R, i, E, _);
    }
    static fromPrivateKey(E) {
      return R.BASE.multiply(Po(i, E));
    }
  }
  R.BASE = new R(o.Gx, o.Gy, r.ONE), R.ZERO = new R(r.ZERO, r.ONE, r.ZERO), R.Fp = r, R.Fn = i;
  const D = i.BITS, V = new LS(R, t.endo ? Math.ceil(D / 2) : D);
  return R.BASE.precompute(8), R;
}
function fb(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function pb(e, t) {
  return {
    secretKey: t.BYTES,
    publicKey: 1 + e.BYTES,
    publicKeyUncompressed: 1 + 2 * e.BYTES,
    publicKeyHasPrefix: !0,
    signature: 2 * t.BYTES
  };
}
function WS(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes || Vm, i = Object.assign(pb(e.Fp, n), { seed: ab(n.ORDER) });
  function o(p) {
    try {
      return !!Po(n, p);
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
    return bS(Ki(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, y = !0) {
    return e.BASE.multiply(Po(n, p)).toBytes(y);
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
    const m = Lt("key", p).length;
    return m === g || m === w;
  }
  function u(p, y, g = !0) {
    if (l(p) === !0)
      throw new Error("first arg must be private key");
    if (l(y) === !1)
      throw new Error("second arg must be public key");
    const w = Po(n, p);
    return e.fromHex(y).multiply(w).toBytes(g);
  }
  return Object.freeze({ getPublicKey: c, getSharedSecret: u, keygen: d, Point: e, utils: {
    isValidSecretKey: o,
    isValidPublicKey: a,
    randomSecretKey: s,
    // TODO: remove
    isValidPrivateKey: o,
    randomPrivateKey: s,
    normPrivateKeyToScalar: (p) => Po(n, p),
    precompute(p = 8, y = e.BASE) {
      return y.precompute(p, !1);
    }
  }, lengths: i });
}
function qS(e, t, n = {}) {
  Mm(t), Yf(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  });
  const r = n.randomBytes || Vm, i = n.hmac || ((_, ...A) => ld(t, _, en(...A))), { Fp: o, Fn: a } = e, { ORDER: s, BITS: c } = a, { keygen: d, getPublicKey: l, getSharedSecret: u, utils: f, lengths: p } = WS(e, n), y = {
    prehash: !1,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !1,
    format: void 0,
    //'compact' as ECDSASigFormat,
    extraEntropy: !1
  }, g = "compact";
  function w(_) {
    const A = s >> Uo;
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
    return Ki(_, H, `${A} signature`);
  }
  class x {
    constructor(A, O, H) {
      this.r = m("r", A), this.s = m("s", O), H != null && (this.recovery = H), Object.freeze(this);
    }
    static fromBytes(A, O = g) {
      v(A, O);
      let H;
      if (O === "der") {
        const { r: C, s: $ } = wr.toSig(Ki(A));
        return new x(C, $);
      }
      O === "recovered" && (H = A[0], O = "compact", A = A.subarray(1));
      const P = a.BYTES, S = A.subarray(0, P), T = A.subarray(P, P * 2);
      return new x(a.fromBytes(S), a.fromBytes(T), H);
    }
    static fromHex(A, O) {
      return this.fromBytes(rs(A), O);
    }
    addRecoveryBit(A) {
      return new x(this.r, this.s, A);
    }
    recoverPublicKey(A) {
      const O = o.ORDER, { r: H, s: P, recovery: S } = this;
      if (S == null || ![0, 1, 2, 3].includes(S))
        throw new Error("recovery id invalid");
      if (s * ub < O && S > 1)
        throw new Error("recovery id is ambiguous for h>1 curve");
      const C = S === 2 || S === 3 ? H + s : H;
      if (!o.isValid(C))
        throw new Error("recovery id 2 or 3 invalid");
      const $ = o.toBytes(C), z = e.fromBytes(en(fb((S & 1) === 0), $)), K = a.inv(C), N = k(Lt("msgHash", A)), j = a.create(-N * K), G = a.create(P * K), M = e.BASE.multiplyUnsafe(j).add(z.multiplyUnsafe(G));
      if (M.is0())
        throw new Error("point at infinify");
      return M.assertValidity(), M;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return w(this.s);
    }
    toBytes(A = g) {
      if ($u(A), A === "der")
        return rs(wr.hexFromSig(this));
      const O = a.toBytes(this.r), H = a.toBytes(this.s);
      if (A === "recovered") {
        if (this.recovery == null)
          throw new Error("recovery bit must be present");
        return en(Uint8Array.of(this.recovery), O, H);
      }
      return en(O, H);
    }
    toHex(A) {
      return Fi(this.toBytes(A));
    }
    // TODO: remove
    assertValidity() {
    }
    static fromCompact(A) {
      return x.fromBytes(Lt("sig", A), "compact");
    }
    static fromDER(A) {
      return x.fromBytes(Lt("sig", A), "der");
    }
    normalizeS() {
      return this.hasHighS() ? new x(this.r, a.neg(this.s), this.recovery) : this;
    }
    toDERRawBytes() {
      return this.toBytes("der");
    }
    toDERHex() {
      return Fi(this.toBytes("der"));
    }
    toCompactRawBytes() {
      return this.toBytes("compact");
    }
    toCompactHex() {
      return Fi(this.toBytes("compact"));
    }
  }
  const b = n.bits2int || function(A) {
    if (A.length > 8192)
      throw new Error("input is too large");
    const O = rl(A), H = A.length * 8 - c;
    return H > 0 ? O >> BigInt(H) : O;
  }, k = n.bits2int_modN || function(A) {
    return a.create(b(A));
  }, B = Rs(c);
  function U(_) {
    return dS("num < 2^" + c, _, br, B), a.toBytes(_);
  }
  function L(_, A) {
    return Ki(_, void 0, "message"), A ? Ki(t(_), void 0, "prehashed message") : _;
  }
  function R(_, A, O) {
    if (["recovered", "canonical"].some((j) => j in O))
      throw new Error("sign() legacy options not supported");
    const { lowS: H, prehash: P, extraEntropy: S } = Dl(O, y);
    _ = L(_, P);
    const T = k(_), C = Po(a, A), $ = [U(C), U(T)];
    if (S != null && S !== !1) {
      const j = S === !0 ? r(p.secretKey) : S;
      $.push(Lt("extraEntropy", j));
    }
    const z = en(...$), K = T;
    function N(j) {
      const G = b(j);
      if (!a.isValidNot0(G))
        return;
      const M = a.inv(G), q = e.BASE.multiply(G).toAffine(), Z = a.create(q.x);
      if (Z === br)
        return;
      const Y = a.create(M * a.create(K + Z * C));
      if (Y === br)
        return;
      let ne = (q.x === Z ? 0 : 2) | Number(q.y & Uo), be = Y;
      return H && w(Y) && (be = a.neg(Y), ne ^= 1), new x(Z, be, ne);
    }
    return { seed: z, k2sig: N };
  }
  function D(_, A, O = {}) {
    _ = Lt("message", _);
    const { seed: H, k2sig: P } = R(_, A, O);
    return lS(t.outputLen, a.BYTES, i)(H, P);
  }
  function V(_) {
    let A;
    const O = typeof _ == "string" || nl(_), H = !O && _ !== null && typeof _ == "object" && typeof _.r == "bigint" && typeof _.s == "bigint";
    if (!O && !H)
      throw new Error("invalid signature, expected Uint8Array, hex string or Signature instance");
    if (H)
      A = new x(_.r, _.s);
    else if (O) {
      try {
        A = x.fromBytes(Lt("sig", _), "der");
      } catch (P) {
        if (!(P instanceof wr.Err))
          throw P;
      }
      if (!A)
        try {
          A = x.fromBytes(Lt("sig", _), "compact");
        } catch {
          return !1;
        }
    }
    return A || !1;
  }
  function I(_, A, O, H = {}) {
    const { lowS: P, prehash: S, format: T } = Dl(H, y);
    if (O = Lt("publicKey", O), A = L(Lt("message", A), S), "strict" in H)
      throw new Error("options.strict was renamed to lowS");
    const C = T === void 0 ? V(_) : x.fromBytes(Lt("sig", _), T);
    if (C === !1)
      return !1;
    try {
      const $ = e.fromBytes(O);
      if (P && C.hasHighS())
        return !1;
      const { r: z, s: K } = C, N = k(A), j = a.inv(K), G = a.create(N * j), M = a.create(z * j), q = e.BASE.multiplyUnsafe(G).add($.multiplyUnsafe(M));
      return q.is0() ? !1 : a.create(q.x) === z;
    } catch {
      return !1;
    }
  }
  function E(_, A, O = {}) {
    const { prehash: H } = Dl(O, y);
    return A = L(A, H), x.fromBytes(_, "recovered").recoverPublicKey(A).toBytes();
  }
  return Object.freeze({
    keygen: d,
    getPublicKey: l,
    getSharedSecret: u,
    utils: f,
    lengths: p,
    Point: e,
    sign: D,
    verify: I,
    recoverPublicKey: E,
    Signature: x,
    hash: t
  });
}
function GS(e) {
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
  const i = Bs(t.n, {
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
function ZS(e) {
  const { CURVE: t, curveOpts: n } = GS(e), r = {
    hmac: e.hmac,
    randomBytes: e.randomBytes,
    lowS: e.lowS,
    bits2int: e.bits2int,
    bits2int_modN: e.bits2int_modN
  };
  return { CURVE: t, curveOpts: n, hash: e.hash, ecdsaOpts: r };
}
function YS(e, t) {
  const n = t.Point;
  return Object.assign({}, t, {
    ProjectivePoint: n,
    CURVE: Object.assign({}, e, ib(n.Fn.ORDER, n.Fn.BITS))
  });
}
function XS(e) {
  const { CURVE: t, curveOpts: n, hash: r, ecdsaOpts: i } = ZS(e), o = VS(t, n), a = qS(o, r, i);
  return YS(e, a);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function JS(e, t) {
  const n = (r) => XS({ ...e, hash: r });
  return { ...n(t), create: n };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const ep = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, QS = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, Sy = /* @__PURE__ */ BigInt(2);
function eA(e) {
  const t = ep.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), a = BigInt(23), s = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = Yt(l, n, t) * l % t, f = Yt(u, n, t) * l % t, p = Yt(f, Sy, t) * d % t, y = Yt(p, i, t) * p % t, g = Yt(y, o, t) * y % t, w = Yt(g, s, t) * g % t, m = Yt(w, c, t) * w % t, v = Yt(m, s, t) * g % t, x = Yt(v, n, t) * l % t, b = Yt(x, a, t) * y % t, k = Yt(b, r, t) * d % t, B = Yt(k, Sy, t);
  if (!Uu.eql(Uu.sqr(B), e))
    throw new Error("Cannot find square root");
  return B;
}
const Uu = Bs(ep.p, { sqrt: eA }), pr = JS({ ...ep, Fp: Uu, lowS: !0, endo: QS }, Qf), tA = /* @__PURE__ */ Uint8Array.from([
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
]), hb = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), nA = hb.map((e) => (9 * e + 5) % 16), yb = /* @__PURE__ */ (() => {
  const n = [[hb], [nA]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => tA[o]));
  return n;
})(), wb = yb[0], gb = yb[1], mb = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), rA = /* @__PURE__ */ wb.map((e, t) => e.map((n) => mb[t][n])), iA = /* @__PURE__ */ gb.map((e, t) => e.map((n) => mb[t][n])), oA = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), aA = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function Ay(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const lc = /* @__PURE__ */ new Uint32Array(16);
class sA extends Jf {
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
      lc[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, a = o, s = this.h2 | 0, c = s, d = this.h3 | 0, l = d, u = this.h4 | 0, f = u;
    for (let p = 0; p < 5; p++) {
      const y = 4 - p, g = oA[p], w = aA[p], m = wb[p], v = gb[p], x = rA[p], b = iA[p];
      for (let k = 0; k < 16; k++) {
        const B = ic(r + Ay(p, o, s, d) + lc[m[k]] + g, x[k]) + u | 0;
        r = u, u = d, d = ic(s, 10) | 0, s = o, o = B;
      }
      for (let k = 0; k < 16; k++) {
        const B = ic(i + Ay(y, a, c, l) + lc[v[k]] + w, b[k]) + f | 0;
        i = f, f = l, l = ic(c, 10) | 0, c = a, a = B;
      }
    }
    this.set(this.h1 + s + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + a | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    hi(lc);
  }
  destroy() {
    this.destroyed = !0, hi(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const cA = /* @__PURE__ */ qf(() => new sA());
/*! scure-base - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function is(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function bb(e, t) {
  return Array.isArray(t) ? t.length === 0 ? !0 : e ? t.every((n) => typeof n == "string") : t.every((n) => Number.isSafeInteger(n)) : !1;
}
function vb(e) {
  if (typeof e != "function")
    throw new Error("function expected");
  return !0;
}
function Go(e, t) {
  if (typeof t != "string")
    throw new Error(`${e}: string expected`);
  return !0;
}
function fa(e) {
  if (!Number.isSafeInteger(e))
    throw new Error(`invalid integer: ${e}`);
}
function fd(e) {
  if (!Array.isArray(e))
    throw new Error("array expected");
}
function pd(e, t) {
  if (!bb(!0, t))
    throw new Error(`${e}: array of strings expected`);
}
function tp(e, t) {
  if (!bb(!1, t))
    throw new Error(`${e}: array of numbers expected`);
}
// @__NO_SIDE_EFFECTS__
function il(...e) {
  const t = (o) => o, n = (o, a) => (s) => o(a(s)), r = e.map((o) => o.encode).reduceRight(n, t), i = e.map((o) => o.decode).reduce(n, t);
  return { encode: r, decode: i };
}
// @__NO_SIDE_EFFECTS__
function np(e) {
  const t = typeof e == "string" ? e.split("") : e, n = t.length;
  pd("alphabet", t);
  const r = new Map(t.map((i, o) => [i, o]));
  return {
    encode: (i) => (fd(i), i.map((o) => {
      if (!Number.isSafeInteger(o) || o < 0 || o >= n)
        throw new Error(`alphabet.encode: digit index outside alphabet "${o}". Allowed: ${e}`);
      return t[o];
    })),
    decode: (i) => (fd(i), i.map((o) => {
      Go("alphabet.decode", o);
      const a = r.get(o);
      if (a === void 0)
        throw new Error(`Unknown letter: "${o}". Allowed: ${e}`);
      return a;
    }))
  };
}
// @__NO_SIDE_EFFECTS__
function rp(e = "") {
  return Go("join", e), {
    encode: (t) => (pd("join.decode", t), t.join(e)),
    decode: (t) => (Go("join.decode", t), t.split(e))
  };
}
// @__NO_SIDE_EFFECTS__
function dA(e, t = "=") {
  return fa(e), Go("padding", t), {
    encode(n) {
      for (pd("padding.encode", n); n.length * e % 8; )
        n.push(t);
      return n;
    },
    decode(n) {
      pd("padding.decode", n);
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
  if (fd(e), !e.length)
    return [];
  let r = 0;
  const i = [], o = Array.from(e, (s) => {
    if (fa(s), s < 0 || s >= t)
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
const kb = (e, t) => t === 0 ? e : kb(t, e % t), hd = /* @__NO_SIDE_EFFECTS__ */ (e, t) => e + (t - kb(e, t)), zc = /* @__PURE__ */ (() => {
  let e = [];
  for (let t = 0; t < 40; t++)
    e.push(2 ** t);
  return e;
})();
function yd(e, t, n, r) {
  if (fd(e), t <= 0 || t > 32)
    throw new Error(`convertRadix2: wrong from=${t}`);
  if (n <= 0 || n > 32)
    throw new Error(`convertRadix2: wrong to=${n}`);
  if (/* @__PURE__ */ hd(t, n) > 32)
    throw new Error(`convertRadix2: carry overflow from=${t} to=${n} carryBits=${/* @__PURE__ */ hd(t, n)}`);
  let i = 0, o = 0;
  const a = zc[t], s = zc[n] - 1, c = [];
  for (const d of e) {
    if (fa(d), d >= a)
      throw new Error(`convertRadix2: invalid data word=${d} from=${t}`);
    if (i = i << t | d, o + t > 32)
      throw new Error(`convertRadix2: carry overflow pos=${o} from=${t}`);
    for (o += t; o >= n; o -= n)
      c.push((i >> o - n & s) >>> 0);
    const l = zc[o];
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
function xb(e) {
  fa(e);
  const t = 2 ** 8;
  return {
    encode: (n) => {
      if (!is(n))
        throw new Error("radix.encode input should be Uint8Array");
      return Hu(Array.from(n), t, e);
    },
    decode: (n) => (tp("radix.decode", n), Uint8Array.from(Hu(n, e, t)))
  };
}
// @__NO_SIDE_EFFECTS__
function _b(e, t = !1) {
  if (fa(e), e <= 0 || e > 32)
    throw new Error("radix2: bits should be in (0..32]");
  if (/* @__PURE__ */ hd(8, e) > 32 || /* @__PURE__ */ hd(e, 8) > 32)
    throw new Error("radix2: carry overflow");
  return {
    encode: (n) => {
      if (!is(n))
        throw new Error("radix2.encode input should be Uint8Array");
      return yd(Array.from(n), 8, e, !t);
    },
    decode: (n) => (tp("radix2.decode", n), Uint8Array.from(yd(n, e, 8, t)))
  };
}
function Ey(e) {
  return vb(e), function(...t) {
    try {
      return e.apply(null, t);
    } catch {
    }
  };
}
function Sb(e, t) {
  return fa(e), vb(t), {
    encode(n) {
      if (!is(n))
        throw new Error("checksum.encode: input should be Uint8Array");
      const r = t(n).slice(0, e), i = new Uint8Array(n.length + e);
      return i.set(n), i.set(r, n.length), i;
    },
    decode(n) {
      if (!is(n))
        throw new Error("checksum.decode: input should be Uint8Array");
      const r = n.slice(0, -e), i = n.slice(-e), o = t(r).slice(0, e);
      for (let a = 0; a < e; a++)
        if (o[a] !== i[a])
          throw new Error("Invalid checksum");
      return r;
    }
  };
}
const uc = {
  alphabet: np,
  chain: il,
  checksum: Sb,
  convertRadix: Hu,
  convertRadix2: yd,
  radix: xb,
  radix2: _b,
  join: rp,
  padding: dA
}, lA = /* @__NO_SIDE_EFFECTS__ */ (e) => /* @__PURE__ */ il(/* @__PURE__ */ xb(58), /* @__PURE__ */ np(e), /* @__PURE__ */ rp("")), Ab = /* @__PURE__ */ lA("123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"), Eb = (e) => /* @__PURE__ */ il(Sb(4, (t) => e(e(t))), Ab), uA = Eb, Lu = /* @__PURE__ */ il(/* @__PURE__ */ np("qpzry9x8gf2tvdw0s3jn54khce6mua7l"), /* @__PURE__ */ rp("")), Iy = [996825010, 642813549, 513874426, 1027748829, 705979059];
function Sa(e) {
  const t = e >> 25;
  let n = (e & 33554431) << 5;
  for (let r = 0; r < Iy.length; r++)
    (t >> r & 1) === 1 && (n ^= Iy[r]);
  return n;
}
function Py(e, t, n = 1) {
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
  return i ^= n, Lu.encode(yd([i % zc[30]], 30, 5, !1));
}
// @__NO_SIDE_EFFECTS__
function Ib(e) {
  const t = e === "bech32" ? 1 : 734539939, n = /* @__PURE__ */ _b(5), r = n.decode, i = n.encode, o = Ey(r);
  function a(u, f, p = 90) {
    Go("bech32.encode prefix", u), is(f) && (f = Array.from(f)), tp("bech32.encode", f);
    const y = u.length;
    if (y === 0)
      throw new TypeError(`Invalid prefix length ${y}`);
    const g = y + 7 + f.length;
    if (p !== !1 && g > p)
      throw new TypeError(`Length ${g} exceeds limit ${p}`);
    const w = u.toLowerCase(), m = Py(w, f, t);
    return `${w}1${Lu.encode(f)}${m}`;
  }
  function s(u, f = 90) {
    Go("bech32.decode input", u);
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
    const v = Lu.decode(m).slice(0, -6), x = Py(w, v, t);
    if (!m.endsWith(x))
      throw new Error(`Invalid checksum in ${u}: expected "${x}"`);
    return { prefix: w, words: v };
  }
  const c = Ey(s);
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
const Ty = /* @__PURE__ */ Ib("bech32"), Cy = /* @__PURE__ */ Ib("bech32m");
/*! scure-bip32 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const fc = pr.ProjectivePoint, Fl = Eb(Qf);
function Oy(e) {
  Gt(e);
  const t = e.length === 0 ? "0" : Fi(e);
  return BigInt("0x" + t);
}
function fA(e) {
  if (typeof e != "bigint")
    throw new Error("bigint expected");
  return rs(e.toString(16).padStart(64, "0"));
}
const pA = Fm("Bitcoin seed"), jl = { private: 76066276, public: 76067358 }, Vl = 2147483648, hA = (e) => cA(Qf(e)), yA = (e) => $o(e).getUint32(0, !1), pc = (e) => {
  if (!Number.isSafeInteger(e) || e < 0 || e > 2 ** 32 - 1)
    throw new Error("invalid number, should be from 0 to 2**32-1, got " + e);
  const t = new Uint8Array(4);
  return $o(t).setUint32(0, e, !1), t;
};
class Qr {
  get fingerprint() {
    if (!this.pubHash)
      throw new Error("No publicKey set!");
    return yA(this.pubHash);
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
    return Fl.encode(this.serialize(this.versions.private, en(new Uint8Array([0]), t)));
  }
  get publicExtendedKey() {
    if (!this.pubKey)
      throw new Error("No public key");
    return Fl.encode(this.serialize(this.versions.public, this.pubKey));
  }
  static fromMasterSeed(t, n = jl) {
    if (Gt(t), 8 * t.length < 128 || 8 * t.length > 512)
      throw new Error("HDKey: seed length must be between 128 and 512 bits; 256 bits is advised, got " + t.length);
    const r = ld(by, pA, t);
    return new Qr({
      versions: n,
      chainCode: r.slice(32),
      privateKey: r.slice(0, 32)
    });
  }
  static fromExtendedKey(t, n = jl) {
    const r = Fl.decode(t), i = $o(r), o = i.getUint32(0, !1), a = {
      versions: n,
      depth: r[4],
      parentFingerprint: i.getUint32(5, !1),
      index: i.getUint32(9, !1),
      chainCode: r.slice(13, 45)
    }, s = r.slice(45), c = s[0] === 0;
    if (o !== n[c ? "private" : "public"])
      throw new Error("Version mismatch");
    return c ? new Qr({ ...a, privateKey: s.slice(1) }) : new Qr({ ...a, publicKey: s });
  }
  static fromJSON(t) {
    return Qr.fromExtendedKey(t.xpriv);
  }
  constructor(t) {
    if (this.depth = 0, this.index = 0, this.chainCode = null, this.parentFingerprint = 0, !t || typeof t != "object")
      throw new Error("HDKey.constructor must not be called directly");
    if (this.versions = t.versions || jl, this.depth = t.depth || 0, this.chainCode = t.chainCode || null, this.index = t.index || 0, this.parentFingerprint = t.parentFingerprint || 0, !this.depth && (this.parentFingerprint || this.index))
      throw new Error("HDKey: zero depth with non-zero index/parent fingerprint");
    if (t.publicKey && t.privateKey)
      throw new Error("HDKey: publicKey and privateKey at same time.");
    if (t.privateKey) {
      if (!pr.utils.isValidPrivateKey(t.privateKey))
        throw new Error("Invalid private key");
      this.privKey = typeof t.privateKey == "bigint" ? t.privateKey : Oy(t.privateKey), this.privKeyBytes = fA(this.privKey), this.pubKey = pr.getPublicKey(t.privateKey, !0);
    } else if (t.publicKey)
      this.pubKey = fc.fromHex(t.publicKey).toRawBytes(!0);
    else
      throw new Error("HDKey: no public or private key provided");
    this.pubHash = hA(this.pubKey);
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
    let n = pc(t);
    if (t >= Vl) {
      const s = this.privateKey;
      if (!s)
        throw new Error("Could not derive hardened child key");
      n = en(new Uint8Array([0]), s, n);
    } else
      n = en(this.pubKey, n);
    const r = ld(by, this.chainCode, n), i = Oy(r.slice(0, 32)), o = r.slice(32);
    if (!pr.utils.isValidPrivateKey(i))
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
        const s = Qt(this.privKey + i, pr.CURVE.n);
        if (!pr.utils.isValidPrivateKey(s))
          throw new Error("The tweak was out of range or the resulted private key is invalid");
        a.privateKey = s;
      } else {
        const s = fc.fromHex(this.pubKey).add(fc.fromPrivateKey(i));
        if (s.equals(fc.ZERO))
          throw new Error("The tweak was equal to negative P, which made the result key invalid");
        a.publicKey = s.toRawBytes(!0);
      }
      return new Qr(a);
    } catch {
      return this.deriveChild(t + 1);
    }
  }
  sign(t) {
    if (!this.privateKey)
      throw new Error("No privateKey set!");
    return Gt(t, 32), pr.sign(t, this.privKey).toCompactRawBytes();
  }
  verify(t, n) {
    if (Gt(t, 32), Gt(n, 64), !this.publicKey)
      throw new Error("No publicKey set!");
    let r;
    try {
      r = pr.Signature.fromCompact(n);
    } catch {
      return !1;
    }
    return pr.verify(r, t, this.publicKey);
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
    return Gt(n, 33), en(pc(t), new Uint8Array([this.depth]), pc(this.parentFingerprint), pc(this.index), this.chainCode, n);
  }
}
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function wA(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Da(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function pa(e, ...t) {
  if (!wA(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Pb(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  Da(e.outputLen), Da(e.blockLen);
}
function wd(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function gA(e, t) {
  pa(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function Qi(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Nc(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function $n(e, t) {
  return e << 32 - t | e >>> t;
}
function Tb(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function ip(e) {
  return typeof e == "string" && (e = Tb(e)), pa(e), e;
}
function Ry(e) {
  return typeof e == "string" && (e = Tb(e)), pa(e), e;
}
function mA(e, t) {
  if (t !== void 0 && {}.toString.call(t) !== "[object Object]")
    throw new Error("options should be object or undefined");
  return Object.assign(e, t);
}
let Cb = class {
};
function Ob(e) {
  const t = (r) => e().update(ip(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
class Rb extends Cb {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, Pb(t);
    const r = ip(n);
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
    this.oHash.update(o), Qi(o);
  }
  update(t) {
    return wd(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    wd(this), pa(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const Bb = (e, t, n) => new Rb(e, t).update(n).digest();
Bb.create = (e, t) => new Rb(e, t);
function bA(e, t, n, r) {
  Pb(e);
  const i = mA({ dkLen: 32, asyncTick: 10 }, r), { c: o, dkLen: a, asyncTick: s } = i;
  if (Da(o), Da(a), Da(s), o < 1)
    throw new Error("iterations (c) should be >= 1");
  const c = Ry(t), d = Ry(n), l = new Uint8Array(a), u = Bb.create(e, c), f = u._cloneInto().update(d);
  return { c: o, dkLen: a, asyncTick: s, DK: l, PRF: u, PRFSalt: f };
}
function vA(e, t, n, r, i) {
  return e.destroy(), t.destroy(), r && r.destroy(), Qi(i), n;
}
function kA(e, t, n, r) {
  const { c: i, dkLen: o, DK: a, PRF: s, PRFSalt: c } = bA(e, t, n, r);
  let d;
  const l = new Uint8Array(4), u = Nc(l), f = new Uint8Array(s.outputLen);
  for (let p = 1, y = 0; y < o; p++, y += s.outputLen) {
    const g = a.subarray(y, y + s.outputLen);
    u.setInt32(0, p, !1), (d = c._cloneInto(d)).update(l).digestInto(f), g.set(f.subarray(0, g.length));
    for (let w = 1; w < i; w++) {
      s._cloneInto(d).update(f).digestInto(f);
      for (let m = 0; m < g.length; m++)
        g[m] ^= f[m];
    }
  }
  return vA(s, c, a, d, f);
}
function xA(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), a = Number(n >> i & o), s = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, a, r), e.setUint32(t + d, s, r);
}
function _A(e, t, n) {
  return e & t ^ ~e & n;
}
function SA(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Kb = class extends Cb {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Nc(this.buffer);
  }
  update(t) {
    wd(this), t = ip(t), pa(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = Nc(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    wd(this), gA(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, Qi(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    xA(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const s = Nc(t), c = this.outputLen;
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
const Fr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), xt = /* @__PURE__ */ Uint32Array.from([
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
]), hc = /* @__PURE__ */ BigInt(2 ** 32 - 1), By = /* @__PURE__ */ BigInt(32);
function AA(e, t = !1) {
  return t ? { h: Number(e & hc), l: Number(e >> By & hc) } : { h: Number(e >> By & hc) | 0, l: Number(e & hc) | 0 };
}
function EA(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: a, l: s } = AA(e[o], t);
    [r[o], i[o]] = [a, s];
  }
  return [r, i];
}
const Ky = (e, t, n) => e >>> n, $y = (e, t, n) => e << 32 - n | t >>> n, vo = (e, t, n) => e >>> n | t << 32 - n, ko = (e, t, n) => e << 32 - n | t >>> n, yc = (e, t, n) => e << 64 - n | t >>> n - 32, wc = (e, t, n) => e >>> n - 32 | t << 64 - n;
function ur(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const IA = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), PA = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, TA = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), CA = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, OA = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), RA = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, BA = /* @__PURE__ */ Uint32Array.from([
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
]), jr = /* @__PURE__ */ new Uint32Array(64);
let KA = class extends Kb {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = Fr[0] | 0, this.B = Fr[1] | 0, this.C = Fr[2] | 0, this.D = Fr[3] | 0, this.E = Fr[4] | 0, this.F = Fr[5] | 0, this.G = Fr[6] | 0, this.H = Fr[7] | 0;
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
      jr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = jr[u - 15], p = jr[u - 2], y = $n(f, 7) ^ $n(f, 18) ^ f >>> 3, g = $n(p, 17) ^ $n(p, 19) ^ p >>> 10;
      jr[u] = g + jr[u - 7] + y + jr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = $n(s, 6) ^ $n(s, 11) ^ $n(s, 25), p = l + f + _A(s, c, d) + BA[u] + jr[u] | 0, g = ($n(r, 2) ^ $n(r, 13) ^ $n(r, 22)) + SA(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    Qi(jr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Qi(this.buffer);
  }
};
const $b = EA([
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
].map((e) => BigInt(e))), $A = $b[0], UA = $b[1], Vr = /* @__PURE__ */ new Uint32Array(80), Wr = /* @__PURE__ */ new Uint32Array(80);
class HA extends Kb {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = xt[0] | 0, this.Al = xt[1] | 0, this.Bh = xt[2] | 0, this.Bl = xt[3] | 0, this.Ch = xt[4] | 0, this.Cl = xt[5] | 0, this.Dh = xt[6] | 0, this.Dl = xt[7] | 0, this.Eh = xt[8] | 0, this.El = xt[9] | 0, this.Fh = xt[10] | 0, this.Fl = xt[11] | 0, this.Gh = xt[12] | 0, this.Gl = xt[13] | 0, this.Hh = xt[14] | 0, this.Hl = xt[15] | 0;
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
      Vr[x] = t.getUint32(n), Wr[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const b = Vr[x - 15] | 0, k = Wr[x - 15] | 0, B = vo(b, k, 1) ^ vo(b, k, 8) ^ Ky(b, k, 7), U = ko(b, k, 1) ^ ko(b, k, 8) ^ $y(b, k, 7), L = Vr[x - 2] | 0, R = Wr[x - 2] | 0, D = vo(L, R, 19) ^ yc(L, R, 61) ^ Ky(L, R, 6), V = ko(L, R, 19) ^ wc(L, R, 61) ^ $y(L, R, 6), I = TA(U, V, Wr[x - 7], Wr[x - 16]), E = CA(I, B, D, Vr[x - 7], Vr[x - 16]);
      Vr[x] = E | 0, Wr[x] = I | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: a, Ch: s, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: y, Gh: g, Gl: w, Hh: m, Hl: v } = this;
    for (let x = 0; x < 80; x++) {
      const b = vo(u, f, 14) ^ vo(u, f, 18) ^ yc(u, f, 41), k = ko(u, f, 14) ^ ko(u, f, 18) ^ wc(u, f, 41), B = u & p ^ ~u & g, U = f & y ^ ~f & w, L = OA(v, k, U, UA[x], Wr[x]), R = RA(L, m, b, B, $A[x], Vr[x]), D = L | 0, V = vo(r, i, 28) ^ yc(r, i, 34) ^ yc(r, i, 39), I = ko(r, i, 28) ^ wc(r, i, 34) ^ wc(r, i, 39), E = r & o ^ r & s ^ o & s, _ = i & a ^ i & c ^ a & c;
      m = g | 0, v = w | 0, g = p | 0, w = y | 0, p = u | 0, y = f | 0, { h: u, l: f } = ur(d | 0, l | 0, R | 0, D | 0), d = s | 0, l = c | 0, s = o | 0, c = a | 0, o = r | 0, a = i | 0;
      const A = IA(D, I, _);
      r = PA(A, R, V, E), i = A | 0;
    }
    ({ h: r, l: i } = ur(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: a } = ur(this.Bh | 0, this.Bl | 0, o | 0, a | 0), { h: s, l: c } = ur(this.Ch | 0, this.Cl | 0, s | 0, c | 0), { h: d, l } = ur(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = ur(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: y } = ur(this.Fh | 0, this.Fl | 0, p | 0, y | 0), { h: g, l: w } = ur(this.Gh | 0, this.Gl | 0, g | 0, w | 0), { h: m, l: v } = ur(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, a, s, c, d, l, u, f, p, y, g, w, m, v);
  }
  roundClean() {
    Qi(Vr, Wr);
  }
  destroy() {
    Qi(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
const LA = /* @__PURE__ */ Ob(() => new KA()), zA = /* @__PURE__ */ Ob(() => new HA());
/*! scure-bip39 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const NA = (e) => e[0] === "あいこくしん";
function Ub(e) {
  if (typeof e != "string")
    throw new TypeError("invalid mnemonic type: " + typeof e);
  return e.normalize("NFKD");
}
function Hb(e) {
  const t = Ub(e), n = t.split(" ");
  if (![12, 15, 18, 21, 24].includes(n.length))
    throw new Error("Invalid mnemonic");
  return { nfkd: t, words: n };
}
function Lb(e) {
  pa(e, 16, 20, 24, 28, 32);
}
const MA = (e) => {
  const t = 8 - e.length / 4;
  return new Uint8Array([LA(e)[0] >> t << t]);
};
function zb(e) {
  if (!Array.isArray(e) || e.length !== 2048 || typeof e[0] != "string")
    throw new Error("Wordlist: expected array of 2048 strings");
  return e.forEach((t) => {
    if (typeof t != "string")
      throw new Error("wordlist: non-string element: " + t);
  }), uc.chain(uc.checksum(1, MA), uc.radix2(11, !0), uc.alphabet(e));
}
function Nb(e, t) {
  const { words: n } = Hb(e), r = zb(t).decode(n);
  return Lb(r), r;
}
function DA(e, t) {
  return Lb(e), zb(t).encode(e).join(NA(t) ? "　" : " ");
}
function FA(e, t) {
  try {
    Nb(e, t);
  } catch {
    return !1;
  }
  return !0;
}
const jA = (e) => Ub("mnemonic" + e);
function VA(e, t = "") {
  return kA(zA, Hb(e).nfkd, jA(t), { c: 2048, dkLen: 64 });
}
const ha = `abandon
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
`), Zo = "bitcoin-address-types-v1", Ir = 20, Mb = new TextEncoder().encode(`avibe:protected-hd-wallet:v1
`), Hi = new TextEncoder().encode(`avibe:protected-hd-seed-only:v1
`), Db = [16, 20, 24, 28, 32], WA = ["account", "evm", "bitcoin", "bitcoin_p2pkh", "bitcoin_p2wpkh", "solana"];
function An(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new Error("invalid protected HD object");
  return e;
}
function Vn(e, t) {
  if (Object.keys(e).length !== t.length || t.some((n) => !Object.hasOwn(e, n))) throw new Error("invalid protected HD fields");
}
function op(e) {
  if (typeof e != "number" || !Number.isInteger(e) || e < 0 || e >= Ir) throw new Error("invalid protected HD account");
  return e;
}
function Fb(e) {
  const t = An(e), n = op(t.account);
  if (t.chain === "bitcoin") {
    if (Vn(t, ["chain", "account", "address_type"]), t.address_type !== "p2pkh" && t.address_type !== "p2wpkh" && t.address_type !== "p2tr") throw new Error("invalid protected HD Bitcoin address type");
    return { chain: "bitcoin", account: n, address_type: t.address_type };
  }
  if (Vn(t, ["chain", "account"]), t.chain !== "evm" && t.chain !== "solana") throw new Error("invalid protected HD chain");
  return { chain: t.chain, account: n };
}
function os(e, t, n = "p2tr") {
  if (op(t), e === "evm") return `m/44'/60'/0'/0/${t}`;
  if (e === "bitcoin") {
    const r = n === "p2pkh" ? 44 : n === "p2wpkh" ? 84 : n === "p2tr" ? 86 : void 0;
    if (r === void 0) throw new Error("invalid protected HD Bitcoin address type");
    return `m/${r}'/0'/0'/0/${t}`;
  }
  if (e === "solana") return `m/44'/501'/${t}'/0'`;
  throw new Error("invalid protected HD chain");
}
function mr(e, t = !1) {
  if (typeof e != "string" || !(t ? /^[0-9a-f]{64}$/ : /^(02|03)[0-9a-f]{64}$/).test(e)) throw new Error("invalid protected HD public key");
  const n = Qe(e);
  if (t ? !Bt.utils.isValidPublicKey(n, !1) : !Ee.utils.isValidPublicKey(n)) throw new Error("invalid protected HD public key");
  return e;
}
function ao(e) {
  const t = An(e);
  if (Vn(t, ["kind", "profile", "accounts"]), t.kind !== "hd-seed" || t.profile !== Zo || !Array.isArray(t.accounts) || t.accounts.length !== Ir) throw new Error("invalid protected HD profile/table");
  return { kind: "hd-seed", profile: Zo, accounts: t.accounts.map((n, r) => {
    const i = An(n);
    if (Vn(i, WA), op(i.account) !== r) throw new Error("protected HD accounts must be ordered 0..19");
    return { account: r, evm: mr(i.evm), bitcoin: mr(i.bitcoin), solana: mr(i.solana, !0), bitcoin_p2pkh: mr(i.bitcoin_p2pkh), bitcoin_p2wpkh: mr(i.bitcoin_p2wpkh) };
  }) };
}
function qA(e) {
  if (!Db.includes(e.entropy.length) || e.seed.length !== 64 || typeof e.passphraseRequired != "boolean") throw new Error("invalid protected HD payload");
  const t = new Uint8Array(95 + e.entropy.length);
  return t.set(Mb), t[29] = e.entropy.length, t.set(e.entropy, 30), t.set(e.seed, 30 + e.entropy.length), t[t.length - 1] = Number(e.passphraseRequired), t;
}
function jb(e) {
  const t = e[29];
  if (!Db.includes(t) || e.length !== 95 + t || Mb.some((n, r) => n !== e[r]) || ![0, 1].includes(e[e.length - 1])) throw new Error("invalid protected HD payload");
  return { entropy: e.slice(30, 30 + t), seed: e.slice(30 + t, 94 + t), passphraseRequired: e[e.length - 1] === 1 };
}
function GA(e) {
  if (e.length !== 64) throw new Error("invalid protected HD seed-only payload");
  const t = new Uint8Array(Hi.length + 64);
  return t.set(Hi), t.set(e, Hi.length), t;
}
function Vb(e) {
  if (e.length === Hi.length + 64 && Hi.every((n, r) => n === e[r]))
    return e.slice(Hi.length, Hi.length + 64);
  const t = jb(e);
  return t.entropy.fill(0), t.seed;
}
function zu(e) {
  e?.entropy.fill(0), e?.seed.fill(0);
}
function Wb(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean).join(" ");
}
function ZA(e) {
  return DA(e, ha);
}
function qb(e, t) {
  const n = Wb(e), r = Nb(n, ha);
  try {
    return { entropy: r, seed: VA(n, t), passphraseRequired: t.normalize("NFKD").length > 0 };
  } catch (i) {
    throw r.fill(0), i;
  }
}
function Gb(e, t) {
  let n = Cu(Pu, new TextEncoder().encode("ed25519 seed"), e);
  try {
    for (const r of [44, 501, t, 0]) {
      const i = new Uint8Array(37);
      i.set(n.subarray(0, 32), 1), new DataView(i.buffer).setUint32(33, 2147483648 + r, !1);
      let o;
      try {
        o = Cu(Pu, n.subarray(32), i);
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
function YA(e, t, n) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const r = Qr.fromMasterSeed(e);
  let i, o;
  try {
    if (i = r.derive(t), !i.privateKey) throw new Error("protected HD derivation failed");
    return o = new Uint8Array(i.privateKey), n(o);
  } finally {
    o?.fill(0), i?.wipePrivateData(), r.wipePrivateData();
  }
}
function Uy(e, t, n) {
  const r = Fb(t);
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  if (r.chain !== "solana") return YA(e, os(r.chain, r.account, r.chain === "bitcoin" ? r.address_type : void 0), n);
  const i = Gb(e, r.account);
  try {
    return n(i);
  } finally {
    i.fill(0);
  }
}
function as(e) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const t = Qr.fromMasterSeed(e);
  try {
    return Array.from({ length: Ir }, (n, r) => {
      const i = (a) => {
        const s = t.derive(a);
        try {
          if (!s.publicKey) throw new Error("protected HD derivation failed");
          return X(s.publicKey);
        } finally {
          s.wipePrivateData();
        }
      }, o = Gb(e, r);
      try {
        return { account: r, evm: i(os("evm", r)), bitcoin: i(os("bitcoin", r)), solana: X(Bt.getPublicKey(o)), bitcoin_p2pkh: i(`m/44'/0'/0'/0/${r}`), bitcoin_p2wpkh: i(`m/84'/0'/0'/0/${r}`) };
      } finally {
        o.fill(0);
      }
    });
  } finally {
    t.wipePrivateData();
  }
}
function ol(e) {
  const t = Qe(mr(e.evm)), n = X(sd(Ee.Point.fromBytes(t).toBytes(!1).slice(1)).slice(-20)), r = X(sd(new TextEncoder().encode(n))), i = (d) => jf(ce(Qe(mr(d)))), o = Qe(mr(e.bitcoin)).slice(1), a = BigInt(`0x${X(Zr.utils.taggedHash("TapTweak", o))}`);
  if (a >= Ee.Point.Fn.ORDER) throw new Error("invalid protected HD Taproot tweak");
  const s = Ee.Point.fromBytes(new Uint8Array([2, ...o])), c = a === 0n ? s : s.add(Ee.Point.BASE.multiply(a));
  if (c.equals(Ee.Point.ZERO)) throw new Error("invalid protected HD Taproot output");
  return {
    eth: "0x" + [...n].map((d, l) => parseInt(r[l], 16) >= 8 ? d.toUpperCase() : d).join(""),
    btc_legacy: uA(ce).encode(new Uint8Array([0, ...i(e.bitcoin_p2pkh)])),
    btc_segwit: Ty.encode("bc", [0, ...Ty.toWords(i(e.bitcoin_p2wpkh))]),
    btc_taproot: Cy.encode("bc", [1, ...Cy.toWords(c.toBytes(!0).slice(1))]),
    solana: Ab.encode(Qe(mr(e.solana, !0)))
  };
}
function ap(e) {
  const t = JSON.stringify([e.ciphertext, e.nonce, e.wrap_meta]).replace(/[\u007f-\uffff]/g, (n) => "\\u" + n.charCodeAt(0).toString(16).padStart(4, "0"));
  return X(ce(new TextEncoder().encode(t)));
}
function gd(e) {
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
  return r(t, 1), An(t);
}
function Li(e, t) {
  if (typeof e != "string" || e.length > Math.ceil(Math.max(...t) / 3) * 4 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) throw new Error("invalid protected HD base64");
  const n = Uint8Array.from(atob(e), (r) => r.charCodeAt(0));
  if (!t.includes(n.length) || btoa(String.fromCharCode(...n)) !== e) throw new Error("invalid protected HD field length/encoding");
  return n;
}
function XA(e, t) {
  if (t.v !== 1 || t.scheme !== "machine-aesgcm-v1") throw new Error("invalid protected HD envelope version/scheme");
  Li(e.nonce, [12]), Li(e.ciphertext, [112, 127, 131, 135, 139, 143]), Li(t.dek_nonce, [12]), Li(t.wrapped_dek, [48]);
}
const Hy = { '"': 34, "\\": 92, "/": 47, b: 8, f: 12, n: 10, r: 13, t: 9 };
function JA(e) {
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
          if (!Object.hasOwn(Hy, u)) return !1;
          l = Hy[u];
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
const Yo = "hpke-x25519-hkdfsha256-aes256gcm-v1", Zb = "avault:blind-box:v1", QA = "avault:blind-box:aad:v1", ss = "machine-aesgcm-v1", al = 1, eE = 2, tE = "avault:passkey-probe-salt:v1\0", nE = "avault:passkey-probe-fp:v1\0", sl = "ecdsa-secp256k1-recoverable", cs = "ed25519", md = "ecdsa-secp256k1-der", sp = "schnorr-secp256k1-bip340", ds = "schnorr-secp256k1-bip341-keypath", Ie = 32, Wn = 12, er = 32, rE = "avault:protected-vmk:kek-passkey:v1", iE = "avibe:vault:root-unlock-proof-key:v1", oE = `avibe:vault:root-unlock-proof:v1
`, aE = /^[A-Za-z_][A-Za-z0-9_]*$/, sE = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/, cE = "avault:protected-root-meta:v1", dE = new TextEncoder(), lE = new TextDecoder();
function cp(e) {
  switch (e) {
    case cs:
    case sl:
    case md:
    case sp:
    case ds:
      return e;
    default:
      throw new Error("unsupported signing scheme");
  }
}
function Pr(e) {
  if (e === void 0 || e === "secp256k1") return "secp256k1";
  if (e === "ed25519") return e;
  throw new Error("unsupported signing curve");
}
function dp(e) {
  if (cp(e), e === cs) throw new Error("Ed25519 requires exact-message signing, not a digest");
}
function ge(e, t = "bytes") {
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
function dt(e) {
  const t = ge(e), n = new ArrayBuffer(t.byteLength);
  return new Uint8Array(n).set(t), t.fill(0), n;
}
function We(e) {
  return dE.encode(e);
}
function ls(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(ls).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${ls(t[n])}`).join(",")}}`;
}
function En(e) {
  const t = new Uint8Array(e);
  return crypto.getRandomValues(t), t;
}
function J(e) {
  const t = ge(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return t.fill(0), btoa(n);
}
function W(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = t.padEnd(Math.ceil(t.length / 4) * 4, "=");
  return Uint8Array.from(atob(n), (r) => r.charCodeAt(0));
}
function nn(e) {
  return Qe(e.startsWith("0x") ? e.slice(2) : e);
}
function Ly(e) {
  return /^(0x)?[0-9a-fA-F]+$/.test(e) && (e.startsWith("0x"), e.length % 2 === 0) ? nn(e) : W(e);
}
function uE(e) {
  return X(ge(e));
}
function ya(e, t = "bytes") {
  return ge(e, t);
}
function we(e, t, n) {
  if (e.length !== t)
    throw new Error(`${n} must be ${t} bytes`);
}
function rn(e) {
  e && new Uint8Array(e).fill(0);
}
async function us(e, t, n, r) {
  let i, o, a, s;
  try {
    i = dt(e), o = dt(t), a = dt(n), s = r ? dt(r) : void 0;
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
    rn(i), rn(o), rn(a), rn(s);
  }
}
async function Ks(e, t, n, r) {
  let i, o, a, s;
  try {
    i = dt(e), o = dt(t), a = dt(n), s = r ? dt(r) : void 0;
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
    rn(i), rn(o), rn(a), rn(s);
  }
}
async function fE(e, t, n, r) {
  let i, o, a;
  try {
    i = dt(e), o = dt(t), a = dt(n);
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
    rn(i), rn(o), rn(a);
  }
}
async function Yb(e, t) {
  const n = ge(e, "passkey PRF output");
  try {
    const r = ge(t, "passkey PRF salt");
    try {
      if (n.length === 0)
        throw new Error("passkey PRF output is empty");
      return we(r, er, "passkey PRF salt"), await fE(n, r, We(rE), Ie);
    } finally {
      r.fill(0);
    }
  } finally {
    n.fill(0);
  }
}
function fs() {
  return En(Ie);
}
function Nu() {
  return En(er);
}
function cl(e) {
  const t = ge(e, "passkey PRF salt");
  try {
    return we(t, er, "passkey PRF salt"), { prf: { eval: { first: dt(t) } } };
  } finally {
    t.fill(0);
  }
}
function ze(e) {
  const t = typeof e == "string" ? JSON.parse(e) : e;
  if (t?.v !== al || !Array.isArray(t.copies))
    throw new Error("invalid protected wrap_meta");
  return t;
}
async function Fa(e, t, n) {
  let r, i, o;
  try {
    r = ge(e, "VMK"), we(r, Ie, "VMK");
    const a = (n?.forbiddenNonces ?? []).map((d) => ge(d, "forbidden nonce"));
    let s = En(Wn);
    if (a.some((d) => re(d, s)) && (s = En(Wn)), a.some((d) => re(d, s)))
      throw new Error("fresh passkey copy nonce collided with forbidden nonce");
    o = ge(t.prfSalt, "passkey PRF salt"), we(o, er, "passkey PRF salt"), i = await Yb(t.prfOutput, o);
    const c = await us(i, s, r);
    return {
      kind: "passkey",
      kdf: "webauthn-prf-hkdf-sha256",
      prf_salt: J(o),
      nonce: J(s),
      wrapped: J(c),
      ...t.credentialId ? { credential_id: t.credentialId } : {}
    };
  } finally {
    i?.fill(0), o?.fill(0), r?.fill(0);
  }
}
async function lp(e, t) {
  const n = ge(e, "VMK");
  try {
    if (we(n, Ie, "VMK"), t.length === 0)
      throw new Error("at least one protected unlock factor is required");
    if (t.length > eE)
      throw new Error("too many protected unlock factors");
    if (t.length > 1) {
      const o = ge(t[0].prfSalt, "passkey PRF salt");
      we(o, er, "passkey PRF salt");
      const a = [];
      for (const s of t) {
        const c = ge(s.prfSalt, "passkey PRF salt");
        if (we(c, er, "passkey PRF salt"), !re(c, o))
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
      const a = await Fa(n, o, { forbiddenNonces: i });
      i.push(W(a.nonce)), r.push(a);
    }
    return JSON.stringify({ v: al, copies: r });
  } finally {
    n.fill(0);
  }
}
class Xb extends Error {
  constructor() {
    super("passkey copy authentication failed"), this.name = "CopyDecryptAuthError";
  }
}
async function pE(e, t) {
  const n = W(e.prf_salt);
  if (t.prfSalt && J(t.prfSalt) !== e.prf_salt)
    throw n.fill(0), new Error("passkey PRF salt does not match copy");
  const r = W(e.nonce), i = W(e.wrapped), o = await Yb(t.prfOutput, n);
  try {
    return await Ks(o, r, i);
  } catch (a) {
    throw typeof a == "object" && a !== null && a.name === "OperationError" ? new Xb() : a;
  } finally {
    o.fill(0), n.fill(0);
  }
}
function dl(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  if (t.kind !== "passkey" || typeof t.prf_salt != "string" || typeof t.nonce != "string" || typeof t.wrapped != "string")
    return !1;
  try {
    return !(W(t.prf_salt).length !== er || W(t.nonce).length !== Wn || W(t.wrapped).length !== Ie + 16 || t.credential_id !== void 0 && t.credential_id !== null && t.credential_id !== "" && (typeof t.credential_id != "string" || W(t.credential_id).length === 0));
  } catch {
    return !1;
  }
}
function hE(e) {
  if (!dl(e)) return !1;
  const t = e;
  return !(t.credential_id !== void 0 && (typeof t.credential_id != "string" || t.credential_id.length === 0));
}
function yE(e, t) {
  if (e.length <= 1) return !1;
  const n = e[t];
  if (!dl(n)) return !0;
  const r = W(n.prf_salt), i = [W(n.nonce)], o = typeof n.credential_id == "string" && n.credential_id.length > 0, a = o ? [W(n.credential_id)] : [];
  for (let s = 0; s < e.length; s++) {
    if (s === t) continue;
    const c = e[s];
    if (!hE(c)) return !0;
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
function zy(e, t) {
  if (!(typeof e.credential_id != "string" || e.credential_id.length === 0 || !t.credentialId && t.credentialIdBytes === void 0))
    try {
      const n = W(e.credential_id), r = t.credentialIdBytes !== void 0 ? ge(t.credentialIdBytes, "credentialId") : W(t.credentialId);
      return n.length === 0 || r.length === 0 ? void 0 : re(r, n);
    } catch {
      return;
    }
}
async function ps(e, t) {
  const n = ze(e), r = [], i = [], o = [];
  for (const [d, l] of n.copies.entries())
    typeof l != "object" || l === null || l.kind !== "passkey" || (zy(l, t) === !0 ? r.push(d) : l.credential_id ? o.push(d) : i.push(d));
  let a = !1, s = null, c = !1;
  for (const d of [...r, ...i, ...o]) {
    const l = n.copies[d];
    try {
      const u = await pE(l, t);
      try {
        return we(u, Ie, "VMK"), {
          vmk: u,
          copyIndex: d,
          ...typeof l.credential_id == "string" && l.credential_id.length > 0 ? { credentialId: l.credential_id } : {},
          otherCopyCorrupt: yE(n.copies, d)
        };
      } catch (f) {
        throw u.fill(0), f;
      }
    } catch (u) {
      if (u instanceof Xb && dl(l)) {
        a = !0;
        const f = zy(l, t);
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
async function Dn(e, t) {
  return (await ps(e, t)).vmk;
}
function Jb(e, t) {
  const n = ge(e, "passkey probe salt");
  let r;
  try {
    we(n, er, "passkey probe salt");
    const i = We(tE), o = new Uint8Array(i.length + n.length);
    let a;
    try {
      o.set(i, 0), o.set(n, i.length), a = ce(o);
    } finally {
      o.fill(0);
    }
    if (t !== void 0 && (r = ge(t, "VMK PRF salt"), we(r, er, "VMK PRF salt"), re(n, r) || re(a, r)))
      throw a.fill(0), new Error("passkey probe salt collides with VMK PRF salt");
    return a;
  } finally {
    n.fill(0), r?.fill(0);
  }
}
function wE(e, t, n) {
  const r = typeof e == "string" ? W(e) : ge(e, "credentialId"), i = ge(t, "evalProbe"), o = ge(n, "prfProbeOut"), a = We(nE);
  let s;
  try {
    if (r.length === 0 || r.length > 4294967295)
      throw new Error("credentialId must be non-empty");
    if (we(i, er, "evalProbe"), o.length === 0)
      throw new Error("prfProbeOut must be non-empty");
    s = new Uint8Array(a.length + 4 + r.length + i.length + o.length);
    let c = 0;
    return s.set(a, c), c += a.length, new DataView(s.buffer, s.byteOffset + c, 4).setUint32(0, r.length, !1), c += 4, s.set(r, c), c += r.length, s.set(i, c), c += i.length, s.set(o, c), X(ce(s));
  } finally {
    s?.fill(0), o.fill(0), i.fill(0);
  }
}
function gE(e, t, n, r) {
  try {
    if (typeof e != "string" || !/^[0-9a-f]{64}$/.test(e))
      return !1;
    const i = wE(t, n, r);
    return re(Qe(i), Qe(e));
  } finally {
    r instanceof Uint8Array && r.fill(0);
  }
}
function up(e) {
  const t = [], n = ze(e).copies;
  for (let r = 0; r < n.length; r++) {
    const i = n[r];
    dl(i) && t.push({
      copyIndex: r,
      entry: {
        prfSalt: W(i.prf_salt),
        ...typeof i.credential_id == "string" && i.credential_id.length > 0 ? { credentialId: i.credential_id } : {}
      }
    });
  }
  return t;
}
function ai(e) {
  return up(e).map((t) => t.entry);
}
function Qb(e) {
  const t = { ...ze(e) };
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return X(ce(We(ls(t))));
}
async function ev(e, t) {
  if (typeof t != "string" || !/^[0-9a-f]{64}$/.test(t))
    throw new Error("rootSha256 must be 64 lowercase hex characters");
  const n = ge(e, "VMK");
  let r;
  try {
    we(n, Ie, "VMK"), r = dt(n);
    const i = await crypto.subtle.importKey("raw", r, "HKDF", !1, ["deriveKey"]), o = await crypto.subtle.deriveKey(
      {
        name: "HKDF",
        hash: "SHA-256",
        salt: new Uint8Array(0),
        info: We(iE)
      },
      i,
      { name: "HMAC", hash: "SHA-256", length: 256 },
      !1,
      ["sign"]
    ), a = await crypto.subtle.sign("HMAC", o, dt(We(oE + t)));
    return new Uint8Array(a);
  } finally {
    n.fill(0), rn(r);
  }
}
async function mE(e, t) {
  const n = Qb(t);
  let r;
  try {
    return r = await ev(e, n), { rootSha256: n, rootUnlockProof: X(r) };
  } finally {
    r?.fill(0);
  }
}
async function bE(e, t) {
  const n = Qb(t);
  let r;
  try {
    return r = await ev(e, n), { rootSha256: n, rollbackClearCommitment: X(ce(r)) };
  } finally {
    r?.fill(0);
  }
}
function hs(e, t) {
  const n = ze(e);
  return JSON.stringify({
    ...n,
    rp_id: t.rpId,
    vault_user_handle: t.vaultUserHandle
  });
}
function fp(e) {
  const t = ze(e);
  return delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, JSON.stringify(t);
}
function pp(e) {
  if (e.kind === "hd-seed") {
    if (e.publicKey !== void 0 || e.curve !== void 0 || !e.hd) throw new Error("invalid protected HD context");
    return ao(e.hd);
  }
  if (e.hd !== void 0) throw new Error("protected HD table requires HD metadata");
  if (!e.kind) {
    if (e.curve !== void 0) throw new Error("protected record curve requires keypair metadata");
    return;
  }
  const t = Pr(e.curve);
  if (e.kind === "static") {
    if (e.curve !== void 0) throw new Error("static protected records cannot carry a curve");
    return { kind: "static" };
  }
  if (e.kind === "keypair") {
    if (typeof e.publicKey != "string" || e.publicKey.length === 0)
      throw new Error("keypair protected record requires a public key");
    return t === "ed25519" && gp(e.publicKey), {
      kind: "keypair",
      public_key: e.publicKey.toLowerCase(),
      ...t === "ed25519" ? { curve: t } : {}
    };
  }
  throw new Error("unsupported protected record kind");
}
function vE(e) {
  if (e === void 0) return;
  if (typeof e != "object" || e === null)
    throw new Error("protected record metadata is invalid");
  const t = e;
  if (t.kind === "hd-seed") return ao(t);
  if (t.curve !== void 0 && t.curve !== "ed25519")
    throw new Error("protected record metadata curve is invalid");
  if (t.kind === "static") {
    if (t.curve !== void 0) throw new Error("static protected records cannot carry a curve");
    return { kind: "static" };
  }
  if (t.kind === "keypair")
    return pp({ kind: "keypair", publicKey: t.public_key, curve: t.curve });
  throw new Error("protected record metadata kind is invalid");
}
function On(e, t) {
  return t?.kind === "hd-seed" ? { name: e, kind: "hd-seed", hd: ao(t) } : {
    name: e,
    ...t ? { kind: t.kind } : {},
    ...t?.public_key ? { publicKey: t.public_key } : {},
    ...t?.curve ? { curve: t.curve } : {}
  };
}
function ll(e) {
  return We(
    ls({
      domain: "avault:protected-record:aad:v2",
      name: e.kind === "keypair" || e.kind === "hd-seed" ? si(e.name) : Ar(e.name),
      scheme: e.scheme ?? ss,
      version: e.version ?? al,
      record: pp(e) ?? null
    })
  );
}
async function ji(e, t, n) {
  const r = ge(t, "VMK"), i = En(Ie);
  let o;
  try {
    we(r, Ie, "VMK"), o = ge(e, "value");
    const a = ll(n), s = En(Wn), c = await us(i, s, o, a), d = En(Wn), l = await us(r, d, i, a);
    return {
      ciphertext: J(c),
      nonce: J(s),
      dek_nonce: J(d),
      wrapped_dek: J(l)
    };
  } finally {
    i.fill(0), r.fill(0), o?.fill(0);
  }
}
async function hp(e, t, n) {
  const r = ge(t, "VMK");
  try {
    we(r, Ie, "VMK");
    const i = await Ks(
      r,
      W(e.dek_nonce),
      W(e.wrapped_dek),
      ll(n)
    );
    try {
      return we(i, Ie, "DEK"), i;
    } catch (o) {
      throw i.fill(0), o;
    }
  } finally {
    r.fill(0);
  }
}
async function kE(e, t, n, r) {
  let i, o, a;
  try {
    i = ge(t, "old VMK"), o = ge(n, "new VMK"), we(i, Ie, "old VMK"), we(o, Ie, "new VMK");
    const s = W(e.dek_nonce);
    we(s, Wn, "DEK nonce");
    const c = W(e.wrapped_dek);
    we(c, Ie + 16, "wrapped DEK");
    const d = ll(r);
    a = await Ks(i, s, c, d), we(a, Ie, "DEK");
    let l = En(Wn);
    if (re(l, s) && (l = En(Wn)), re(l, s))
      throw new Error("fresh DEK nonce collided with previous nonce");
    const u = await us(o, l, a, d);
    return {
      dek_nonce: J(l),
      wrapped_dek: J(u)
    };
  } finally {
    a?.fill(0), i?.fill(0), o?.fill(0);
  }
}
async function on(e, t, n) {
  const r = await hp(e, t, n);
  try {
    return await Ks(
      r,
      W(e.nonce),
      W(e.ciphertext),
      ll(n)
    );
  } finally {
    r.fill(0);
  }
}
function Vi(e, t, n) {
  const r = ze(t);
  if ("dek_nonce" in r || "wrapped_dek" in r)
    throw new Error("vmk wrap_meta must not already carry a wrapped DEK");
  if ("scheme" in r && r.scheme !== ss)
    throw new Error("protected wrap_meta has unsupported scheme");
  const i = n ? pp(n) : void 0;
  return {
    ciphertext: e.ciphertext,
    nonce: e.nonce,
    wrap_meta: JSON.stringify({
      ...r,
      scheme: ss,
      ...i ? { record_meta: i } : {},
      dek_nonce: e.dek_nonce,
      wrapped_dek: e.wrapped_dek
    })
  };
}
function $t(e) {
  const t = JA(e.wrap_meta), n = ze(t ? gd(e.wrap_meta) : e.wrap_meta);
  if (n.record_meta?.kind === "hd-seed") {
    const c = t ? n : gd(e.wrap_meta);
    XA(e, c);
  }
  const { dek_nonce: r, wrapped_dek: i, record_meta: o, ...a } = n;
  if (typeof r != "string" || typeof i != "string")
    throw new Error("protected record wrap_meta is missing the wrapped DEK");
  const s = vE(o);
  return {
    sealed: { ciphertext: e.ciphertext, nonce: e.nonce, dek_nonce: r, wrapped_dek: i },
    vmkWrapMeta: JSON.stringify(a),
    ...s ? { recordMetadata: s } : {}
  };
}
function tv(e) {
  const t = { ...ze(e) };
  return delete t.root_meta, delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, delete t.scheme, We(ls({ domain: cE, vault: t }));
}
async function Xo(e, t, n, r) {
  const i = (r?.forbiddenNonces ?? []).map((s) => ge(s, "forbidden root_meta nonce"));
  let o = En(Wn);
  for (let s = 0; s < 8 && i.some((c) => re(c, o)); s++)
    o = En(Wn);
  if (i.some((s) => re(s, o)))
    throw new Error("fresh root_meta nonce collided with forbidden nonce");
  const a = We(JSON.stringify(t));
  try {
    const s = await us(e, o, a, tv(n));
    return { v: 1, nonce: J(o), ciphertext: J(s) };
  } finally {
    a.fill(0);
  }
}
async function tr(e, t) {
  const n = ze(e).root_meta;
  if (!n) return null;
  if (n.v !== 1 || typeof n.nonce != "string" || typeof n.ciphertext != "string")
    throw new Error("invalid protected root metadata");
  const r = await Ks(t, W(n.nonce), W(n.ciphertext), tv(e));
  try {
    const i = JSON.parse(lE.decode(r));
    if (typeof i != "object" || i === null) throw new Error("invalid protected root metadata");
    return i;
  } finally {
    r.fill(0);
  }
}
function Jo(e, t) {
  const n = ze(e);
  return JSON.stringify({ ...n, root_meta: t });
}
function nv() {
  return new I2({
    kem: new H2(),
    kdf: new P2(),
    aead: new d2()
  });
}
function yp(e) {
  return W(typeof e == "string" ? e : e.public_key);
}
async function rv(e) {
  const t = await crypto.subtle.digest("SHA-256", dt(e));
  return X(new Uint8Array(t));
}
async function xE(e) {
  return rv(yp(e));
}
function _E(e) {
  if (!e.fingerprint)
    throw new Error("protected DEK release requires a pinned avault public key fingerprint");
  return e;
}
async function SE(e) {
  const t = _E(e), n = yp(t);
  if (we(n, Ie, "avault public key"), await rv(n) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  return t;
}
async function AE(e, t, n) {
  const r = nv(), i = yp(t);
  if (we(i, Ie, "avault public key"), typeof t != "string" && t.fingerprint && await xE(t) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  const o = await r.kem.deserializePublicKey(i), a = typeof e == "string" ? We(e) : ge(e, "plaintext");
  try {
    const s = await r.seal(
      { recipientPublicKey: o, info: We(Zb) },
      a,
      av(n)
    );
    return {
      scheme: Yo,
      enc: J(new Uint8Array(s.enc)),
      ct: J(new Uint8Array(s.ct))
    };
  } finally {
    a.fill(0);
  }
}
async function iv() {
  const e = nv(), t = await e.kem.generateKeyPair();
  let n = t.privateKey;
  const r = new Uint8Array(await e.kem.serializePublicKey(t.publicKey));
  we(r, Ie, "standard upgrade public key");
  const i = J(r), o = X(new Uint8Array(await crypto.subtle.digest("SHA-256", dt(r)))), a = async (s, c) => {
    if (!n)
      throw new Error("standard upgrade keypair has been destroyed");
    if (s.scheme !== Yo)
      throw new Error("unsupported blind-box scheme");
    const d = W(s.enc), l = W(s.ct), u = await e.open(
      {
        recipientKey: n,
        enc: dt(d),
        info: We(Zb)
      },
      dt(l),
      dt(av(c))
    );
    return new Uint8Array(u);
  };
  return {
    publicKeyB64: i,
    publicKeySha256: o,
    async openRaw(s, c, d) {
      const l = await BE(c, d, r);
      return a(s, l);
    },
    async openKeypairRaw(s, c, d, l, u) {
      const f = await $E(
        c,
        d,
        l,
        u,
        r
      );
      return a(s, f);
    },
    async openHdSeedRaw(s, c, d, l) {
      const u = await HE(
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
function si(e) {
  if (typeof e != "string" || !aE.test(e))
    throw new Error("vault secret name must match ^[A-Za-z_][A-Za-z0-9_]*$");
  return e;
}
function Ar(e) {
  if (typeof e != "string" || !sE.test(e))
    throw new Error("vault record name must match ^[A-Za-z_][A-Za-z0-9_]*(\\.[a-z][a-z0-9_]{0,63})?$");
  return e;
}
function bn(e, t) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error(`${t} is required`);
  return e;
}
function wp(e) {
  const t = typeof e == "string" ? nn(e) : ge(e, "digest");
  return we(t, Ie, "digest"), t;
}
function EE(e) {
  const t = typeof e == "string" ? nn(e) : ge(e, "private key");
  try {
    if (we(t, Ie, "private key"), !Ee.utils.isValidSecretKey(t))
      throw new Error("invalid secp256k1 private key");
    return t;
  } catch (n) {
    throw t.fill(0), n;
  }
}
function ci(e, t) {
  return typeof e == "string" ? nn(e) : ge(e, t);
}
function ei(e) {
  const t = ci(e, "operation hash");
  return we(t, Ie, "operation hash"), t;
}
function bd(e, t) {
  if (typeof e == "number" && (!Number.isSafeInteger(e) || e < 0))
    throw new Error(`${t} out of bounds`);
  const n = typeof e == "bigint" ? e : BigInt(e);
  if (n < 0n || n > 0xffffffffffffffffn)
    throw new Error(`${t} out of bounds`);
  return n;
}
function ov(e, t) {
  const n = bd(e, t), r = new Uint8Array(8);
  return new DataView(r.buffer).setBigUint64(0, n, !1), r;
}
function IE(e) {
  return ov(e, "approval expiry");
}
function Ny(e) {
  const t = ge(e.nonce, "approval nonce");
  if (t.length < 16 || t.length > 128)
    throw new Error("approval nonce must be 16..128 bytes");
  return { approvalNonce: t, approvalExpiresAtUnix: bd(e.expiresAtUnix, "approval expiry") };
}
function Jt(e, t) {
  const n = ge(t);
  if (n.length > 4294967295)
    throw new Error("blind-box AAD field is too large");
  e.push(n.length >>> 24 & 255, n.length >>> 16 & 255, n.length >>> 8 & 255, n.length & 255), e.push(...n);
}
function PE(e) {
  switch (e.purpose) {
    case "seal":
      return TE(e.name);
    case "standard-reveal":
      return {
        purpose: "standard-reveal",
        name: Ar(e.name),
        requestId: bn(e.requestId, "request id"),
        operationHash: ei(e.operationHash)
      };
    case "standard-upgrade-keypair":
      return {
        purpose: "standard-upgrade-keypair",
        name: si(e.name),
        requestId: bn(e.requestId, "request id"),
        curve: Pr(e.curve),
        operationHash: ei(e.operationHash)
      };
    case "standard-upgrade-hd-seed":
      return {
        purpose: "standard-upgrade-hd-seed",
        name: si(e.name),
        requestId: bn(e.requestId, "request id"),
        operationHash: ei(e.operationHash)
      };
    case "agent-deliver": {
      const t = Ny({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-deliver",
        name: Ar(e.name),
        grantId: bn(e.grantId, "grant id"),
        ttlSecs: bd(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: ei(e.operationHash)
      };
    }
    case "agent-sign": {
      dp(e.signScheme);
      const t = Ny({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-sign",
        name: si(e.name),
        grantId: bn(e.grantId, "grant id"),
        signScheme: e.signScheme,
        digest: wp(e.digest),
        ttlSecs: bd(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: ei(e.operationHash)
      };
    }
    default:
      throw new Error("unsupported blind-box context purpose");
  }
}
function TE(e) {
  return { purpose: "seal", name: Ar(e) };
}
async function CE(e) {
  const t = ei(e.operationHash), n = await OE(e.name, e.ttlSecs);
  if (X(t) !== X(n))
    throw new Error("operation hash does not match release operation fields");
}
async function ul(e) {
  const t = [];
  for (const n of e)
    Jt(t, typeof n == "string" ? We(n) : ge(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new Uint8Array(t)));
}
async function OE(e, t) {
  return ul(["agent-deliver", Ar(e), ov(t, "ttl seconds")]);
}
async function RE(e, t, n) {
  const r = typeof n == "string" ? W(n) : ge(n, "recipient public key");
  return we(r, Ie, "recipient public key"), ul([
    "standard-reveal",
    bn(e, "request id"),
    Ar(t),
    r
  ]);
}
async function BE(e, t, n) {
  const r = Ar(t), i = bn(e, "request id");
  return {
    purpose: "standard-reveal",
    name: r,
    requestId: i,
    operationHash: await RE(
      i,
      r,
      n
    )
  };
}
async function KE(e, t, n, r, i) {
  const o = Pr(n), a = ci(r, "expected public key");
  we(a, o === "ed25519" ? 32 : 33, "expected public key");
  const s = typeof i == "string" ? W(i) : ge(i, "recipient public key");
  return we(s, Ie, "recipient public key"), ul([
    "standard-upgrade-keypair",
    bn(e, "request id"),
    si(t),
    o,
    a,
    s
  ]);
}
async function $E(e, t, n, r, i) {
  const o = si(t), a = bn(e, "request id"), s = Pr(n);
  return {
    purpose: "standard-upgrade-keypair",
    name: o,
    requestId: a,
    curve: s,
    operationHash: await KE(
      a,
      o,
      s,
      r,
      i
    )
  };
}
async function UE(e, t, n, r) {
  const i = ci(n.evm, "expected account0 evm public key"), o = ci(n.bitcoin, "expected account0 bitcoin public key"), a = ci(n.solana, "expected account0 solana public key");
  we(i, 33, "expected account0 evm public key"), we(o, 33, "expected account0 bitcoin public key"), we(a, 32, "expected account0 solana public key");
  const s = typeof r == "string" ? W(r) : ge(r, "recipient public key");
  return we(s, Ie, "recipient public key"), ul([
    "standard-upgrade-hd-seed",
    bn(e, "request id"),
    si(t),
    "hd-seed",
    i,
    o,
    a,
    s
  ]);
}
async function HE(e, t, n, r) {
  const i = si(t), o = bn(e, "request id");
  return {
    purpose: "standard-upgrade-hd-seed",
    name: i,
    requestId: o,
    operationHash: await UE(
      o,
      i,
      n,
      r
    )
  };
}
function av(e) {
  const t = PE(e), n = t.purpose === "agent-deliver" || t.purpose === "agent-sign" ? t : null, r = t.purpose === "standard-reveal" || t.purpose === "standard-upgrade-keypair" || t.purpose === "standard-upgrade-hd-seed" ? t : null, i = new Uint8Array(), o = [...We(QA)];
  return Jt(o, We(t.purpose)), Jt(o, We(t.name)), Jt(o, We(ss)), Jt(o, new Uint8Array([al])), Jt(o, n ? We(n.grantId) : r ? We(r.requestId) : i), Jt(o, i), Jt(
    o,
    t.purpose === "agent-sign" ? We(t.signScheme) : t.purpose === "standard-upgrade-keypair" ? We(t.curve) : t.purpose === "standard-upgrade-hd-seed" ? We("hd-seed") : i
  ), Jt(o, t.purpose === "agent-sign" ? wp(t.digest) : i), Jt(o, n ? ge(n.approvalNonce, "approval nonce") : i), Jt(o, n ? IE(n.approvalExpiresAtUnix) : i), Jt(
    o,
    n ? ei(n.operationHash) : r ? ei(r.operationHash) : i
  ), new Uint8Array(o);
}
async function LE(e, t, n, r, i) {
  if (r.kind !== void 0 && r.kind !== "static")
    throw new Error("protected DEK release requires a static protected record");
  if (Ar(r.name) !== Ar(i.name))
    throw new Error("protected DEK release context name does not match record name");
  await CE(i);
  const o = await SE(n), a = await hp(e, t, r);
  try {
    return await AE(a, o, i);
  } finally {
    a.fill(0);
  }
}
function zE(e = "secp256k1") {
  if (Pr(e) === "ed25519") {
    const n = Bt.utils.randomSecretKey();
    try {
      return { privateKey: n, publicKey: X(Bt.getPublicKey(n)) };
    } catch (r) {
      throw n.fill(0), r;
    }
  }
  const t = Ee.utils.randomSecretKey();
  return { privateKey: t, publicKey: X(Ee.getPublicKey(t, !0)) };
}
function My(e) {
  return nn(e.toString(16).padStart(Ie * 2, "0"));
}
function ys(e, t, n, r = {}) {
  if (dp(n), !r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((a) => a !== "schnorrAuxRand"))
    throw new Error("unsupported signing option; script trees are not supported");
  const i = EE(e);
  let o;
  try {
    const a = wp(t);
    if (n === sl) {
      const s = Ee.sign(a, i, { prehash: !1, lowS: !0, format: "recovered" });
      return {
        scheme: n,
        signature: X(s.slice(1)),
        recovery_id: s[0] ?? null
      };
    }
    if (n === md)
      return {
        scheme: n,
        signature: X(Ee.sign(a, i, { prehash: !1, lowS: !0, format: "der" })),
        recovery_id: null
      };
    if (n === sp) {
      o = r.schnorrAuxRand !== void 0 ? ci(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(Ie)), we(o, Ie, "schnorr aux randomness");
      const s = Zr.sign(a, i, o);
      if (!Zr.verify(s, a, Zr.getPublicKey(i))) throw new Error("signing self-verification failed");
      return { scheme: n, signature: X(s), recovery_id: null };
    }
    if (n === ds) {
      const s = Ee.getPublicKey(i, !0), c = mp(s.slice(1));
      let d = BigInt(`0x${X(i)}`);
      s[0] === 3 && (d = Ba - d);
      const l = BigInt(`0x${X(Zr.utils.taggedHash("TapTweak", s.slice(1)))}`);
      if (l >= Ba) throw new Error("invalid taproot tweak");
      let u = (d + l) % Ba;
      if (u === 0n) throw new Error("invalid taproot signing key");
      let f = My(u);
      try {
        c.toBytes(!0)[0] === 3 && (u = Ba - u, f.fill(0), f = My(u)), o = r.schnorrAuxRand !== void 0 ? ci(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(Ie)), we(o, Ie, "schnorr aux randomness");
        const p = Zr.sign(a, f, o);
        if (!Zr.verify(p, a, c.toBytes(!0).slice(1))) throw new Error("Taproot signing self-verification failed");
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
async function NE(e, t, n, r, i, o = {}) {
  if (n.kind !== "keypair" || !n.publicKey)
    throw new Error("protected signing requires a keypair protected record");
  if (dp(i), Pr(n.curve) !== "secp256k1") throw new Error("digest signing requires a secp256k1 protected record");
  const a = await on(e, t, n);
  try {
    if (X(Ee.getPublicKey(a, !0)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return ys(a, r, i, o);
  } finally {
    a.fill(0);
  }
}
function vd(e, t) {
  const n = Vf(t), r = ci(e, "Ed25519 seed");
  try {
    we(r, Ie, "Ed25519 seed");
    const i = Bt.sign(n, r);
    if (!Bt.verify(i, n, Bt.getPublicKey(r), { zip215: !1 }))
      throw new Error("Ed25519 signing self-verification failed");
    return { scheme: cs, signature: X(i), recovery_id: null };
  } finally {
    r.fill(0);
  }
}
function gp(e) {
  if (!/^[0-9a-fA-F]{64}$/.test(e)) throw new Error("expected a 32-byte Ed25519 public key");
  const t = nn(e);
  if (!Bt.utils.isValidPublicKey(t, !1)) throw new Error("invalid Ed25519 public key");
  return t;
}
async function ME(e, t, n, r) {
  if (n.kind !== "keypair" || n.curve !== "ed25519" || !n.publicKey)
    throw new Error("exact-message signing requires an Ed25519 keypair protected record");
  const i = Vf(r);
  if (i.length === 0) throw new Error("protected Ed25519 message must not be empty");
  gp(n.publicKey);
  const o = await on(e, t, n);
  try {
    if (we(o, Ie, "Ed25519 seed"), X(Bt.getPublicKey(o)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return vd(o, i);
  } finally {
    o.fill(0);
  }
}
function kd(e) {
  return lv(gp(e));
}
function sv(e) {
  const t = e.rootMetadata?.daemon?.verificationKeys?.find(
    (n) => n.alg === "ed25519" && n.keyId === e.keyId
  );
  if (!t)
    throw new Error("daemon verification key is not pinned");
  return Bt.verify(Ly(e.signature), We(e.message), Ly(t.publicKey));
}
function cv(e) {
  const t = nn(e.trim());
  if (t.length === 33 && (t[0] === 2 || t[0] === 3) && Ee.utils.isValidPublicKey(t))
    return t;
  if (t.length === 65 && t[0] === 4 && Ee.utils.isValidPublicKey(t))
    return Ee.Point.fromBytes(t).toBytes(!0);
  throw new Error("expected a valid secp256k1 public key");
}
const DE = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", FE = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", jE = 1, VE = 734539939, Ba = BigInt("0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141");
function WE(e) {
  return jf(ce(e));
}
function dv(e) {
  const t = ce(ce(e)).slice(0, 4), n = new Uint8Array(e.length + t.length);
  return n.set(e), n.set(t, e.length), lv(n);
}
function lv(e) {
  let t = BigInt(`0x${X(e)}`), n = "";
  for (; t > 0n; ) {
    const i = Number(t % 58n);
    t /= 58n, n = DE[i] + n;
  }
  let r = 0;
  for (const i of e) {
    if (i !== 0) break;
    r += 1;
  }
  return "1".repeat(r) + n;
}
function qE(e) {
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
function GE(e) {
  return [...e].map((t) => t.charCodeAt(0) >>> 5).concat([0], [...e].map((t) => t.charCodeAt(0) & 31));
}
function ZE(e, t, n) {
  const r = GE(e).concat(t), i = qE(r.concat([0, 0, 0, 0, 0, 0])) ^ n;
  return [0, 1, 2, 3, 4, 5].map((o) => i >>> 5 * (5 - o) & 31);
}
function YE(e, t, n) {
  let r = 0, i = 0;
  const o = [], a = (1 << n) - 1;
  for (const s of e)
    for (r = r << t | s, i += t; i >= n; )
      i -= n, o.push(r >>> i & a);
  return i && o.push(r << n - i & a), o;
}
function Mu(e, t, n) {
  const r = t === 0 ? jE : VE, i = [t].concat(YE(n, 8, 5));
  return `${e}1${i.concat(ZE(e, i, r)).map((o) => FE[o]).join("")}`;
}
function uv(e) {
  const t = e.toLowerCase(), n = X(sd(We(t)));
  return [...t].map((r, i) => /[a-f]/.test(r) && Number.parseInt(n[i], 16) >= 8 ? r.toUpperCase() : r).join("");
}
function mp(e) {
  const t = BigInt(`0x${X(Zr.utils.taggedHash("TapTweak", e))}`);
  if (t >= Ba) throw new Error("invalid taproot tweak");
  const n = Ee.Point.fromBytes(new Uint8Array([2, ...e])), r = t === 0n ? n : n.add(Ee.Point.BASE.multiply(t));
  if (r.equals(Ee.Point.ZERO)) throw new Error("invalid taproot output key");
  return r;
}
function fv(e) {
  return mp(cv(e).slice(1)).toBytes(!0).slice(1);
}
function di(e) {
  const t = cv(e), n = Ee.Point.fromBytes(t), r = n.toBytes(!1).slice(1), i = sd(r), o = WE(t), a = new Uint8Array(21);
  a[0] = 0, a.set(o, 1);
  const s = n.toBytes(!1).slice(1, 33), c = mp(s);
  return {
    eth: `0x${uv(X(i.slice(-20)))}`,
    btc_legacy: dv(a),
    btc_segwit: Mu("bc", 0, o),
    btc_taproot: Mu("bc", 1, c.toBytes(!1).slice(1, 33))
  };
}
const bp = {
  windowSeconds: 600,
  strictApprovals: !1,
  parentValueSealAllowed: !0
};
let Du = { ...bp };
function XE(e) {
  return e === 300 || e === 600 || e === 1800 ? e : bp.windowSeconds;
}
function JE(e, t) {
  if (e === 300 || e === 600 || e === 1800) return e;
  throw new h("invalid_payload", `${t}.windowSeconds must be 300, 600, or 1800`);
}
function vp(e, t = "policy") {
  if (typeof e != "object" || e === null) throw new h("invalid_payload", `${t} must be an object`);
  const n = e;
  if (typeof n.strictApprovals != "boolean") throw new h("invalid_payload", `${t}.strictApprovals must be a boolean`);
  if (typeof n.parentValueSealAllowed != "boolean")
    throw new h("invalid_payload", `${t}.parentValueSealAllowed must be a boolean`);
  return {
    windowSeconds: JE(n.windowSeconds, t),
    strictApprovals: n.strictApprovals,
    parentValueSealAllowed: n.parentValueSealAllowed
  };
}
function QE(e) {
  if (typeof e != "object" || e === null) return { ...bp };
  const t = e;
  return {
    windowSeconds: XE(t.windowSeconds),
    strictApprovals: t.strictApprovals === !0,
    parentValueSealAllowed: t.parentValueSealAllowed !== !1
  };
}
function kp(e) {
  return Du = QE(e), Du;
}
function mt() {
  return { ...Du };
}
const eI = "avibe-vault-lock:v1:", Q = {
  vmk: null,
  wrapMeta: null,
  freshSetup: !1,
  scopeId: null
};
let kr = null, Qo = null, Wi = null, ws = null, Fu = null, Er = 0;
const xd = /* @__PURE__ */ new Set(), ja = /* @__PURE__ */ new Set();
let To = 0, pv = null;
const ju = /* @__PURE__ */ new Set();
function fl(e) {
  return ju.add(e), () => {
    ju.delete(e);
  };
}
function hv(e) {
  for (const t of ju)
    try {
      t(e);
    } catch {
    }
}
function tI(e) {
  pv = e;
}
function Dy() {
  return Q.vmk ? "unlocked" : Q.wrapMeta ? "locked" : "needs-setup";
}
function yv(e) {
  pv?.({
    state: Dy(),
    ...kr !== null && Dy() === "unlocked" ? { expiresAt: kr } : {},
    reason: e
  });
}
function xp() {
  Wi !== null && (clearTimeout(Wi), Wi = null);
}
function ea() {
  ws?.close(), ws = null, Fu = null;
}
function nI(e) {
  const t = { scopeId: e };
  ja.add(t), pl(e);
  let n = !1;
  return () => {
    n || (n = !0, ja.delete(t), !Q.vmk && zt.size === 0 && ja.size === 0 && ea());
  };
}
function wv(e) {
  const t = new TextEncoder().encode(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return btoa(n).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function rI(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619) >>> 0;
  return t.toString(16).padStart(8, "0");
}
function _p(e) {
  const t = ze(e);
  return typeof t.vault_user_handle == "string" && t.vault_user_handle.length > 0 ? wv(t.vault_user_handle) : `wrap-${rI(e)}`;
}
function iI(e) {
  return wv(e);
}
function pl(e) {
  if (typeof window > "u" || typeof BroadcastChannel > "u" || !e) {
    ea();
    return;
  }
  const t = `${eI}${e}`;
  Fu !== t && (ea(), Fu = t, ws = new BroadcastChannel(t), ws.onmessage = (n) => {
    const r = n.data;
    r?.type === "lock" && r.scopeId === e && jt({ broadcast: !1, reason: "manual-lock" });
  });
}
function oI() {
  Q.scopeId && (pl(Q.scopeId), ws?.postMessage({ type: "lock", scopeId: Q.scopeId }));
}
function Nn() {
  return new Error("vault-operation-aborted");
}
function gv(e = {}) {
  Er += 1;
  for (const t of xd)
    t.abort(Nn());
  xd.clear();
  for (const [t, n] of zt)
    e.preserveAutoLockOperations && n.surviveAutoLock || (t.abort(Nn()), zt.delete(t));
}
function Ot(e) {
  const t = { ...ze(e) };
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return t;
}
function Fn(e, t) {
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
function yi(e, t) {
  return Fn(Ot(e), Ot(t));
}
function Ho(e) {
  return gs(), !Q.vmk || !Q.wrapMeta ? !1 : yi(Q.wrapMeta, e);
}
const zt = /* @__PURE__ */ new Map();
function mv(e) {
  if (zt.size === 0) return;
  const t = Ot(e);
  for (const [n, r] of zt)
    Fn(r.root, t) || n.abort(Nn());
}
function wa(e, t = {}) {
  gs();
  const n = Ot(e);
  if (Q.wrapMeta && !Fn(Ot(Q.wrapMeta), n) || (ln(e), !Q.wrapMeta || !Fn(Ot(Q.wrapMeta), n))) throw Nn();
  for (const d of zt.keys()) d.abort(Nn());
  zt.clear();
  const r = ++To, i = Er, o = t.surviveAutoLock === !0, a = o ? Fy() : Vu(), s = Fy(), c = new AbortController();
  return zt.set(c, { root: n, surviveAutoLock: o }), pl(Q.scopeId), {
    freshSetup: a,
    signal: c.signal,
    assertCurrent: () => {
      if (gs(), c.signal.aborted || r !== To || !o && i !== Er || !o && a !== Vu() || !Q.wrapMeta || !Fn(Ot(Q.wrapMeta), n)) throw Nn();
    },
    lockIfCurrent: (d = {}) => c.signal.aborted || r !== To ? !1 : bv(i, n, d),
    release: (d = {}) => {
      const l = !d.completed && !c.signal.aborted && r === To && s && !Q.vmk && Q.freshSetup && Q.wrapMeta !== null && Fn(Ot(Q.wrapMeta), n);
      zt.delete(c), c.abort(Nn()), l && vv(), !Q.vmk && zt.size === 0 && ja.size === 0 && ea();
    }
  };
}
function bv(e, t, n = {}) {
  return e !== Er || !Q.vmk || !Q.wrapMeta || !Fn(Ot(Q.wrapMeta), t) ? !1 : (jt(n), !0);
}
function vv() {
  Q.wrapMeta = null, Q.freshSetup = !1, Q.scopeId = null;
}
function aI(e = {}) {
  Q.vmk?.fill(0), Q.vmk = null, kr = null, Qo = null, xp(), !e.preserveLockChannel && ja.size === 0 && ea(), Q.freshSetup && !e.preserveFreshSetupRoot && vv();
}
function sI() {
  return kr !== null && Date.now() >= kr;
}
function gs() {
  return Q.vmk && sI() ? (jt({ broadcast: !1, reason: "auto-lock" }), !1) : Q.vmk !== null;
}
function kv(e) {
  const t = setTimeout(() => {
    Wi !== t || Qo !== e || e.epoch !== Er || !Q.vmk || (Wi = null, jt({ broadcast: !1, reason: "auto-lock" }));
  }, Math.max(0, e.expiresAt - Date.now()));
  Wi = t;
}
function xv(e, t = mt()) {
  if (!Q.vmk)
    throw new Error("vault VMK is not loaded");
  const n = t.windowSeconds * 1e3;
  return kr = Date.now() + n, Qo = { epoch: Er, expiresAt: kr, pendingCommits: 0 }, xp(), kv(Qo), yv(e), kr;
}
function cI() {
  const e = Qo;
  if (!Q.vmk || !e) return () => {
  };
  e.pendingCommits += 1, xp();
  let t = !1;
  return () => {
    if (!t && (t = !0, e.pendingCommits -= 1, !(Qo !== e || e.epoch !== Er || !Q.vmk || e.pendingCommits !== 0 || Wi !== null))) {
      if (e.expiresAt <= Date.now()) {
        jt({ broadcast: !1, reason: "auto-lock" });
        return;
      }
      kv(e);
    }
  };
}
function dI(e) {
  if (e instanceof h && e.retryable) return !0;
  const t = e instanceof Error ? e.message : String(e);
  return t === "operation-cancelled" || t === "operation-superseded" || t === "passkey-cancelled" || t === "vault-operation-aborted";
}
function lI(e) {
  if (e.signal.aborted || e.epoch !== Er || !Q.vmk)
    throw Nn();
}
async function so(e, t = {}) {
  if (!gs() || !Q.vmk || !Q.wrapMeta)
    throw new Error("vault-locked");
  const n = Q.wrapMeta, r = t.expectedWrapMeta === void 0 ? void 0 : Ot(t.expectedWrapMeta);
  if (r !== void 0 && !Fn(Ot(n), r)) throw Nn();
  const i = new Uint8Array(Q.vmk), o = Er, a = To, s = new AbortController();
  xd.add(s), r !== void 0 && zt.set(s, { root: r, surviveAutoLock: !1 });
  const c = {
    epoch: o,
    signal: s.signal,
    assertCurrent: () => lI(c)
  };
  let d = null;
  try {
    c.assertCurrent();
    const l = await e(i, n, c);
    return c.assertCurrent(), t.renewOnSuccess !== !1 && xv("renew"), c.assertCurrent(), t.beforeSuccess && (d = cI(), await t.beforeSuccess(), c.assertCurrent(), d(), d = null), l;
  } catch (l) {
    throw dI(l) || (r !== void 0 ? !s.signal.aborted && a === To && bv(o, r, { broadcast: !0, reason: "manual-lock" }) : jt({ broadcast: !0, reason: "manual-lock" })), l;
  } finally {
    d?.(), xd.delete(s), zt.delete(s), i.fill(0);
  }
}
function Vu() {
  return Q.vmk !== null && Q.freshSetup;
}
function Fy() {
  return Q.freshSetup && Q.wrapMeta !== null;
}
function _v(e) {
  gv(), hv({ kind: "commit", wrapMeta: e.wrapMeta }), Q.vmk?.fill(0), Q.vmk = e.vmk, Q.wrapMeta = e.wrapMeta, Q.freshSetup = e.freshSetup, Q.scopeId = e.scopeId, pl(e.scopeId);
  const t = { state: "unlocked", expiresAt: xv("unlock", e.policy) };
  if (e.onCommitted) {
    const n = wa(e.wrapMeta);
    try {
      e.onCommitted(n);
    } catch (r) {
      throw n.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), n.release(), r;
    }
  }
  return t;
}
function Sv(e, t) {
  e.broadcast && oI();
  const n = e.reason === "auto-lock", r = n && Q.freshSetup && [...zt.values()].some((i) => i.surviveAutoLock);
  return gv({ preserveAutoLockOperations: n }), hv(t), aI({
    preserveFreshSetupRoot: r,
    preserveLockChannel: n && zt.size > 0
  }), yv(e.reason ?? "manual-lock"), { state: "locked" };
}
function jt(e = {}) {
  return Sv(e, { kind: e.reason === "unload" ? "unload" : "lock" });
}
function ln(e) {
  gs();
  const t = e ? fp(e) : void 0;
  if (t && mv(t), Q.vmk)
    return {
      state: "unlocked",
      expiresAt: kr ?? void 0,
      ...Q.freshSetup ? { freshSetup: !0 } : {}
    };
  if (t) {
    const n = Q.wrapMeta !== null && Fn(Ot(Q.wrapMeta), Ot(t));
    Q.freshSetup && !n && (Q.freshSetup = !1), Q.wrapMeta = t, Q.scopeId = _p(t);
  }
  return Q.wrapMeta ? { state: "locked" } : { state: "needs-setup" };
}
function Sp(e) {
  const t = fp(e), n = _p(t), r = Q.wrapMeta !== null && Fn(Ot(Q.wrapMeta), Ot(t));
  return mv(t), Q.freshSetup && !r && (Q.freshSetup = !1), Q.vmk && !r && Sv({ broadcast: !1, reason: "manual-lock" }, { kind: "root-switch", wrapMeta: t }), Q.wrapMeta = t, Q.scopeId = n, { wrapMeta: t, scopeId: n };
}
function uI() {
  jt({ broadcast: !1, reason: "unload" }), ea();
}
const gc = "Avibe Vault", jy = "avibe-vault";
function eo(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function an(e) {
  const t = new ArrayBuffer(e.byteLength);
  return new Uint8Array(t).set(e), t;
}
function Av() {
  return an(crypto.getRandomValues(new Uint8Array(32)));
}
function Ev(e) {
  try {
    return W(e);
  } catch {
    return null;
  }
}
function hl(e, t) {
  if (e instanceof ArrayBuffer || ArrayBuffer.isView(e))
    return an(ya(e));
  if (typeof e == "string") {
    const n = Ev(e);
    return an(n ?? new TextEncoder().encode(e));
  }
  if (Array.isArray(e))
    return an(Uint8Array.from(e));
  throw new Error("webauthn bytes are missing");
}
function Wl(e) {
  if (typeof e != "object" || e === null || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null)
    throw new Error("invalid webauthn creation options object");
  return e;
}
function fI(e) {
  if (typeof e != "string" || e.length === 0 || e.length > 88 || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(e) || /[+/]/.test(e) && /[-_]/.test(e))
    throw new Error("invalid webauthn user.id encoding");
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = Ev(t);
  if (!n || n.byteLength === 0 || n.byteLength > 64)
    throw new Error("webauthn user.id must be 1-64 bytes");
  const r = J(n);
  if (t !== r && t !== r.replace(/=+$/, ""))
    throw new Error("invalid webauthn user.id encoding");
  return an(n);
}
function pI(e) {
  const t = hl(e);
  if (t.byteLength === 0 || t.byteLength > 64)
    throw new Error("vault user handle must be 1-64 bytes");
  return t;
}
function _d(e) {
  if (Array.isArray(e))
    return e.map((t) => {
      const n = eo(t);
      if (!n || n.type !== "public-key")
        throw new Error("invalid WebAuthn credential descriptor");
      return {
        type: "public-key",
        id: hl(n.id),
        ...Array.isArray(n.transports) ? { transports: n.transports } : {}
      };
    });
}
function Vy(e) {
  return !Array.isArray(e) || e.length === 0 ? [
    { type: "public-key", alg: -7 },
    { type: "public-key", alg: -257 }
  ] : e.map((t) => {
    const n = eo(t);
    if (!n || n.type !== "public-key" || typeof n.alg != "number")
      throw new Error("invalid WebAuthn pubKeyCredParams");
    return { type: "public-key", alg: n.alg };
  });
}
function Wy(e) {
  return {
    ...eo(e) ?? {},
    residentKey: "required",
    userVerification: "required"
  };
}
function qy(e) {
  if (e === "none" || e === "indirect" || e === "direct" || e === "enterprise") return e;
}
function Gy(e, t) {
  const n = eo(e) ?? {}, r = eo(n.prf) ?? {};
  return {
    ...n,
    prf: t ? { ...r, eval: { first: an(t) } } : r
  };
}
function Je() {
  return window.location.hostname;
}
function Ap(e) {
  const t = e.authzCreationOptions === void 0 ? void 0 : Wl(e.authzCreationOptions), n = t && Object.prototype.hasOwnProperty.call(t, "webauthn") ? Wl(t.webauthn) : t, r = typeof t?.challenge_id == "string" ? t.challenge_id : void 0, i = eo(n?.rp), o = typeof i?.id == "string" ? i.id : void 0;
  if (o && o !== e.rpId)
    throw new Error("webauthn rp_id does not match sandbox host");
  if (!n)
    return {
      options: {
        rp: { name: gc, id: e.rpId },
        user: {
          id: pI(e.vaultUserHandle),
          name: e.vaultUserHandle || jy,
          displayName: e.displayName || gc
        },
        challenge: Av(),
        pubKeyCredParams: Vy(void 0),
        authenticatorSelection: Wy(void 0),
        extensions: Gy(void 0, e.prfSalt)
      }
    };
  const a = Wl(n.user);
  return {
    options: {
      rp: {
        name: typeof i?.name == "string" ? i.name : gc,
        id: e.rpId
      },
      user: {
        id: fI(a.id),
        name: typeof a.name == "string" ? a.name : e.vaultUserHandle || jy,
        displayName: typeof a.displayName == "string" ? a.displayName : e.displayName || gc
      },
      challenge: hl(n.challenge),
      pubKeyCredParams: Vy(n.pubKeyCredParams),
      authenticatorSelection: Wy(n.authenticatorSelection),
      extensions: Gy(n.extensions, e.prfSalt),
      ..._d(n.excludeCredentials) ? { excludeCredentials: _d(n.excludeCredentials) } : {},
      ...typeof n.timeout == "number" ? { timeout: n.timeout } : {},
      ...qy(n.attestation) ? { attestation: qy(n.attestation) } : {}
    },
    ...r ? { challengeId: r } : {}
  };
}
function Ep(e, t) {
  try {
    const n = W(e), r = W(t);
    return n.byteLength > 0 && re(n, r);
  } catch {
    return !1;
  }
}
function hI(e) {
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
function Iv(e, t) {
  const n = e.filter(hI);
  if (n.length === 0) throw new Error("passkey-not-configured");
  if (t !== void 0) {
    const a = n.find(
      (s) => s.credentialId !== void 0 && Ep(s.credentialId, t)
    );
    if (!a)
      throw new Error("passkey-preferred-credential-not-found");
    return {
      prfSalt: a.prfSalt,
      allowCredentials: [
        {
          type: "public-key",
          id: an(W(a.credentialId))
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
      id: an(s)
    }));
  }
  return {
    prfSalt: r,
    ...o.length > 0 ? { allowCredentials: o } : {}
  };
}
function yI(e, t, n) {
  const r = {
    challenge: an(n),
    rpId: t,
    userVerification: "required"
  }, i = e.filter((o) => o.credentialId).map((o) => ({ type: "public-key", id: an(W(o.credentialId)) }));
  return i.length > 0 && (r.allowCredentials = i), r;
}
function wI(e, t = Je()) {
  const n = eo(e);
  if (!n) throw new Error("webauthn assertion options are missing");
  const r = typeof n.rpId == "string" ? n.rpId : typeof n.rp_id == "string" ? n.rp_id : void 0;
  if (r && r !== t)
    throw new Error("webauthn rpId does not match sandbox host");
  return {
    challenge: hl(n.challenge),
    rpId: t,
    userVerification: "required",
    ..._d(n.allowCredentials) ? { allowCredentials: _d(n.allowCredentials) } : {},
    ...typeof n.timeout == "number" ? { timeout: n.timeout } : {}
  };
}
function Ip(e, t) {
  return {
    publicKey: e,
    ...t ? { signal: t } : {}
  };
}
function Pv(e) {
  return {
    id: e.id,
    rawId: J(e.rawId),
    type: e.type
  };
}
function Tv(e) {
  const t = e.response, n = typeof t.getTransports == "function" ? t.getTransports() : [];
  return {
    ...Pv(e),
    response: {
      clientDataJSON: J(t.clientDataJSON),
      attestationObject: J(t.attestationObject),
      transports: n
    }
  };
}
function ga(e) {
  const t = e.response;
  return {
    ...Pv(e),
    response: {
      clientDataJSON: J(t.clientDataJSON),
      authenticatorData: J(t.authenticatorData),
      signature: J(t.signature),
      userHandle: t.userHandle ? J(t.userHandle) : null
    }
  };
}
function Cv(e) {
  const n = (typeof e?.getClientExtensionResults == "function" ? e.getClientExtensionResults() : void 0)?.prf?.results?.first;
  if (!n) return null;
  const r = ya(n, "passkey PRF output");
  return r.byteLength === 0 ? null : r;
}
function Ov(e) {
  const t = Cv(e);
  if (!t) throw new Error("passkey-prf-unavailable");
  return t;
}
const gI = /^[0-9a-f]{64}$/;
function Mc(e, t, n, r) {
  if (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e))
    throw new h("invalid_payload", `${r} must be canonical base64`);
  const i = W(e);
  if (i.byteLength < t || i.byteLength > n || J(i) !== e)
    throw new h("invalid_payload", `${r} length or padding is invalid`);
  return i;
}
function Wu(e, t) {
  if (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null)
    throw new h("invalid_payload", `${t} must be a plain object`);
  return e;
}
function Sd(e, t) {
  const n = Wu(e, "prfProbe"), r = Object.keys(n), i = ["probeSalt", "expectedByCredential"], o = ["probeSalt", "expectedByCredential", "vmkPrfSalt"];
  if (i.some((f) => !Object.hasOwn(n, f)) || r.some((f) => !o.includes(f)))
    throw new h("invalid_payload", "prfProbe has missing or unexpected fields");
  const a = Mc(n.probeSalt, 32, 32, "prfProbe.probeSalt");
  let s;
  n.vmkPrfSalt !== void 0 && (s = Mc(n.vmkPrfSalt, 32, 32, "prfProbe.vmkPrfSalt"));
  let c;
  try {
    c = Jb(a, s);
  } catch {
    throw new h("invalid_payload", "prfProbe salt collides with VMK PRF salt");
  } finally {
    a.fill(0), s?.fill(0), c?.fill(0);
  }
  const d = Wu(n.expectedByCredential, "prfProbe.expectedByCredential"), l = Object.entries(d);
  if (l.length > 32)
    throw new h("invalid_payload", "prfProbe.expectedByCredential exceeds bound");
  const u = {};
  for (const [f, p] of l) {
    if (Mc(f, 1, 1023, "prfProbe credentialId"), !t.some((y) => Ep(y, f)))
      throw new h("invalid_payload", "prfProbe credentialId is not in authorized factors");
    if (typeof p != "string" || !gI.test(p))
      throw new h("invalid_payload", "prfProbe fingerprint must be 64 lowercase hex characters");
    u[f] = p;
  }
  return {
    probeSalt: n.probeSalt,
    expectedByCredential: u,
    ...n.vmkPrfSalt !== void 0 ? { vmkPrfSalt: n.vmkPrfSalt } : {}
  };
}
function Rv(e) {
  return Jb(
    W(e.probeSalt),
    e.vmkPrfSalt ? W(e.vmkPrfSalt) : void 0
  );
}
function Bv(e, t, n, r) {
  const i = $v(e) ?? wi(t).authFlags;
  if (i?.uv === !1)
    throw new h("passkey_uv_missing", void 0, !1, {
      auth_flags: i,
      factor_match: "matched"
    });
  const o = Object.entries(n.expectedByCredential).find(
    ([c]) => Ep(c, t.rawId)
  );
  if (!o)
    return { status: "skipped", credentialId: t.rawId };
  const a = Cv(e);
  return a ? { status: gE(o[1], t.rawId, r, a) ? "matched" : "drifted", credentialId: t.rawId } : { status: "unavailable", credentialId: t.rawId };
}
function mI(e) {
  const t = Wu(e, "prfProbeResult");
  if (Object.keys(t).length !== 2 || !Object.hasOwn(t, "status") || !Object.hasOwn(t, "credentialId"))
    throw new h("authorization_result_invalid", "prfProbe result shape is invalid");
  const { status: n, credentialId: r } = t;
  if (n !== "matched" && n !== "drifted" && n !== "unavailable" && n !== "skipped")
    throw new h("authorization_result_invalid", "prfProbe status is invalid");
  return Mc(r, 1, 1023, "prfProbeResult.credentialId"), { status: n, credentialId: r };
}
function Kv(e) {
  if (e.byteLength < 33) return;
  const t = e[32];
  return { up: (t & 1) !== 0, uv: (t & 4) !== 0, be: (t & 8) !== 0, bs: (t & 16) !== 0 };
}
function $v(e) {
  try {
    const t = e.response.authenticatorData;
    return !(t instanceof ArrayBuffer) && !ArrayBuffer.isView(t) ? void 0 : Kv(ya(t));
  } catch {
    return;
  }
}
function wi(e) {
  const t = e.rawId;
  try {
    const n = e.response.authenticatorData, r = typeof n == "string" ? Kv(W(n)) : void 0;
    return { credentialId: t, ...r ? { authFlags: r, uv: r.uv } : {} };
  } catch {
    return { credentialId: t };
  }
}
async function ta(e, t, n, r) {
  const i = Iv(e, r), o = {
    challenge: Av(),
    rpId: t,
    userVerification: "required",
    extensions: cl(i.prfSalt),
    ...i.allowCredentials ? { allowCredentials: i.allowCredentials } : {}
  }, a = await navigator.credentials.get(
    Ip(o, n)
  );
  if (!a) throw new Error("passkey-cancelled");
  const s = Ov(a);
  try {
    const c = J(a.rawId), d = $v(a);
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
async function Va(e, t, n, r, i, o) {
  const a = Iv(e, o), s = {
    challenge: an(n),
    rpId: t,
    userVerification: "required",
    extensions: cl(a.prfSalt),
    ...a.allowCredentials ? { allowCredentials: a.allowCredentials } : {}
  };
  i !== void 0 && (s.timeout = i);
  const c = await navigator.credentials.get(
    Ip(s, r)
  );
  if (!c) throw new Error("passkey-cancelled");
  const d = ga(c);
  return {
    prfOutput: Ov(c),
    prfSalt: a.prfSalt,
    ...wi(d),
    assertion: d
  };
}
async function bI(e, t, n, r) {
  const i = Ip(yI(e, t, n), r);
  let o;
  try {
    o = await navigator.credentials.get(i);
  } catch (a) {
    throw new Error(ti(a) ? "passkey-cancelled" : "passkey-verification-failed");
  }
  if (!o) throw new Error("passkey-cancelled");
}
async function vI(e) {
  const t = await navigator.credentials.get({
    publicKey: wI(e)
  });
  if (!t) throw new Error("passkey-cancelled");
  return ga(t);
}
const kI = /ancestor|not the same as its|cross-?origin|different origin/i;
function Pp(e) {
  return typeof e?.name == "string" ? e.name : "";
}
function xI(e) {
  return e instanceof Error || typeof e?.message == "string" ? e.message : typeof e == "string" ? e : "";
}
function Uv(e) {
  const t = Pp(e);
  return t === "SecurityError" || t === "NotSupportedError" || kI.test(xI(e));
}
function ti(e) {
  return Pp(e) === "NotAllowedError" && !Uv(e);
}
function Hv(e) {
  return Pp(e) === "InvalidStateError";
}
function Tp(e) {
  const { options: t, challengeId: n } = Ap(e);
  return navigator.credentials.create({
    publicKey: t
  }).then((i) => {
    if (!i) throw new Error("passkey-cancelled");
    const o = J(i.rawId), a = Tv(i), s = e.authzCreationOptions !== void 0;
    return {
      credentialId: o,
      ...s ? { authzRegistration: n ? { challenge_id: n, credential: a } : a } : {}
    };
  });
}
class Dc extends h {
  createdCredentialId;
  constructor(t) {
    super("passkey_prf_unavailable", "passkey-prf-unavailable"), this.name = "PasskeyPrfUnavailableError", t && (this.createdCredentialId = t);
  }
}
class Lv extends h {
  fromInvalidState = !0;
  constructor() {
    super("passkey_same_store_blocked", "a passkey for this vault already exists in this authenticator"), this.name = "PasskeyInvalidStateError";
  }
}
function _I(e) {
  if (typeof e != "object" || e === null) return;
  const t = e.createdCredentialId;
  return typeof t == "string" && t.length > 0 ? t : void 0;
}
function SI(e) {
  return e instanceof Lv || typeof e == "object" && e !== null && e.fromInvalidState === !0 || Hv(e);
}
function AI(e, t) {
  if (!t || t.length === 0) return;
  const n = [...e.excludeCredentials ?? []], r = n.map((i) => ya(i.id, "excludeCredentials.id"));
  for (const i of t)
    !(i instanceof Uint8Array) || i.byteLength === 0 || r.some((o) => re(o, i)) || (r.push(new Uint8Array(i)), n.push({ type: "public-key", id: an(i) }));
  n.length > 0 && (e.excludeCredentials = n);
}
async function Zy(e) {
  const { options: t, challengeId: n } = Ap({
    rpId: e.rpId,
    vaultUserHandle: e.vaultUserHandle,
    displayName: e.displayName,
    authzCreationOptions: e.authzCreationOptions,
    prfSalt: e.prfSalt
  });
  AI(t, e.extraExcludeCredentialIds);
  let r;
  try {
    r = await navigator.credentials.create({
      publicKey: t,
      ...e.abortSignal ? { signal: e.abortSignal } : {}
    });
  } catch (d) {
    throw Hv(d) ? new Lv() : d;
  }
  if (!r) throw new Error("passkey-cancelled");
  const i = J(r.rawId);
  e.onCredentialCreated?.(i);
  const o = Tv(r), a = n ? { challenge_id: n, credential: o } : o, s = typeof r.getClientExtensionResults == "function" ? r.getClientExtensionResults() : void 0, c = s?.prf?.results?.first;
  if (c) {
    const d = ya(c, "passkey PRF output");
    if (d.byteLength === 0) throw new Dc(i);
    return { credentialId: i, authzRegistration: a, prfOutput: d, prfSalt: e.prfSalt };
  }
  if (s?.prf?.enabled === !1)
    throw new Dc(i);
  try {
    const d = await ta([{ credentialId: i, prfSalt: e.prfSalt }], e.rpId, e.abortSignal);
    return { credentialId: i, authzRegistration: a, prfOutput: d.prfOutput, prfSalt: d.prfSalt };
  } catch (d) {
    throw d instanceof Error && d.message === "passkey-prf-unavailable" ? new Dc(i) : (d instanceof Error && (d.createdCredentialId = i), d);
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
let Ad = "en";
function EI(e) {
  return e === "zh" ? "zh" : "en";
}
function II(e) {
  const t = EI(e);
  return t === Ad ? !1 : (Ad = t, !0);
}
function ma() {
  return Ad;
}
function PI(e) {
  return typeof e == "string" && Object.hasOwn(qu.en, e);
}
function ee(e, t = {}) {
  const n = qu[Ad], r = qu.en;
  return (n[e] ?? r[e] ?? e).replace(/\{\{(\w+)\}\}/g, (o, a) => String(t[a] ?? ""));
}
function TI(e) {
  return JSON.stringify(e ?? {});
}
function Yy(e) {
  if (!e) return {};
  try {
    const t = JSON.parse(e);
    return typeof t == "object" && t !== null ? t : {};
  } catch {
    return {};
  }
}
function ue(e, t, n) {
  e.dataset.i18nKey = t, e.dataset.i18nParams = TI(n), e.textContent = ee(t, n);
}
function $e(e, t) {
  delete e.dataset.i18nKey, delete e.dataset.i18nParams, e.textContent = t;
}
function CI(e = document) {
  e.querySelectorAll("[data-i18n-key]").forEach((t) => {
    const n = t.dataset.i18nKey;
    n && (t.textContent = ee(n, Yy(t.dataset.i18nParams)));
  }), e.querySelectorAll("[data-i18n-placeholder-key]").forEach((t) => {
    const n = t.dataset.i18nPlaceholderKey;
    n && (t.placeholder = ee(n, Yy(t.dataset.i18nPlaceholderParams)));
  });
}
function zv(e) {
  return {
    title: "policyDowngrade.title",
    subtitle: { text: e.target.name },
    confirmLabel: "policyDowngrade.confirm",
    policyDowngrade: e
  };
}
function Mn(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
function Xt(e, t, n = "mono") {
  const r = Mn("div", "review-field"), i = Mn("span", "review-label");
  ue(i, e);
  const o = Mn("div", "review-value"), a = Mn("span", n === "word" ? "review-word" : "review-mono");
  return typeof t == "string" ? $e(a, t) : ue(a, t.key, t.params), o.append(a), r.append(i, o), r;
}
function mc(e, t) {
  const n = Mn("p", t);
  return ue(n, e), n;
}
function OI(e, t) {
  $e(e, "");
  const { target: n } = t, r = Mn("div", "review policy-downgrade-review");
  r.append(n.protection === "standard" ? mc("policyDowngrade.standardWarning", "review-warning") : mc("policyDowngrade.protectedNotice", "review-info"));
  const i = Mn("div", "review-summary");
  i.append(
    Xt("policyDowngrade.setting", { key: "policyDowngrade.settingValue" }, "word"),
    Xt("policyDowngrade.key", n.name),
    Xt("policyDowngrade.tier", { key: n.protection === "standard" ? "policyDowngrade.standard" : "policyDowngrade.protected" }, "word")
  ), n.account !== null && i.append(
    Xt("policyDowngrade.account", n.accountName !== null ? { key: "policyDowngrade.accountNamed", params: { index: n.account, name: n.accountName } } : { key: "policyDowngrade.accountUnnamed", params: { index: n.account } }, "word"),
    Xt("policyDowngrade.appliesTo", { key: "policyDowngrade.appliesToValue" }, "word")
  ), r.append(i, mc("policyDowngrade.onlyPolicy", "confirmation-note"));
  const o = Mn("details", "review-details"), a = Mn("summary", "review-details-toggle");
  ue(a, "policyDowngrade.details");
  const s = Mn("div", "review-details-body"), c = [
    ["eth", "policyDowngrade.eth"],
    ["btc_legacy", "policyDowngrade.btcLegacy"],
    ["btc_segwit", "policyDowngrade.btcSegwit"],
    ["btc_taproot", "policyDowngrade.btcTaproot"],
    ["solana", "policyDowngrade.solana"]
  ];
  s.append(mc("policyDowngrade.serverFacts", "confirmation-note"));
  for (const [d, l] of c) {
    const u = n.addresses[d];
    u !== null ? s.append(Xt(l, u)) : n.signerKind === "hd-seed" && s.append(Xt(l, { key: "policyDowngrade.notUsed" }));
  }
  s.append(
    Xt("policyDowngrade.recordId", n.secretId),
    Xt("policyDowngrade.identity", n.identitySha256),
    Xt("policyDowngrade.revision", t.change.revision),
    Xt("policyDowngrade.expires", t.expiresAt),
    Xt("policyDowngrade.challengeId", t.challengeId)
  ), o.append(a, s), r.append(o), e.append(r);
}
const Nv = {
  sol: { symbol: "SOL", baseUnit: "lamports", decimals: 9 },
  eth: { symbol: "ETH", baseUnit: "wei", decimals: 18 },
  btc: { symbol: "BTC", baseUnit: "sats", decimals: 8 }
}, Cp = /^(?:0|[1-9][0-9]*)$/;
function Mv(e, t) {
  if (t === 0) return e;
  const n = e.padStart(t + 1, "0"), r = n.slice(-t).replace(/0+$/, "");
  return `${n.slice(0, -t)}${r ? `.${r}` : ""}`;
}
function Xy(e, t, n) {
  const { symbol: r, baseUnit: i, decimals: o } = Nv[t];
  if (!Cp.test(e) || n === "base") return `${e} ${i}`;
  const a = `${Mv(e, o)} ${r}`;
  return n === "symbol" ? a : `${a} (${e} ${i})`;
}
const RI = 253402300799n;
function BI(e) {
  if (!Cp.test(e) || e.length > 12 || BigInt(e) > RI) return null;
  const t = new Date(Number(e) * 1e3).toISOString(), n = t.slice(17, 19);
  return `${t.slice(0, 10)} ${t.slice(11, 16)}${n === "00" ? "" : `:${n}`} UTC`;
}
const Ed = 8, Id = 6, Jy = 28;
function Qy(e, t) {
  if (!t || e.length <= Ed + Id + 2) {
    const r = ke("span", "review-mono");
    return $e(r, e), r;
  }
  const n = ke("button", "review-mono review-elided");
  return n.type = "button", n.setAttribute("aria-expanded", "false"), n.title = e, $e(n, `${e.slice(0, Ed)}…${e.slice(-Id)}`), n.addEventListener("click", () => {
    n.getAttribute("aria-expanded") !== "true" && (n.setAttribute("aria-expanded", "true"), $e(n, e));
  }), n;
}
function ke(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
const KI = "http://www.w3.org/2000/svg";
function bc(e, t) {
  const n = document.createElementNS(KI, e);
  for (const [r, i] of Object.entries(t)) n.setAttribute(r, i);
  return n;
}
function ew() {
  const e = bc("svg", {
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
    bc("path", { d: "M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" }),
    bc("path", { d: "M12 9v4.5" }),
    bc("path", { d: "M12 17h.01" })
  ), e;
}
function $I(e) {
  if (!e.notes?.length) return null;
  const t = ke("span", "review-notes");
  for (const n of e.notes) {
    const r = ke("span", "review-note");
    typeof n == "string" ? ue(r, n) : ue(r, n.key, { count: n.count }), t.append(r);
  }
  return t;
}
function ql(e, t = "review-label") {
  const n = ke(e.heading ? "p" : "span", t), r = {
    ...e.index === void 0 ? {} : { index: e.index },
    ...e.name === void 0 ? {} : { name: e.name }
  };
  return ue(n, e.label, Object.keys(r).length > 0 ? r : void 0), n;
}
function UI(e, t) {
  const n = ke("button", "review-copy");
  return n.type = "button", ue(n, "review.copy"), n.addEventListener("click", () => {
    const r = () => {
      window.getSelection()?.selectAllChildren(e), ue(n, "review.copySelected");
    };
    let i;
    try {
      i = navigator.clipboard.writeText(t);
    } catch {
      r();
      return;
    }
    i.then(() => ue(n, "review.copied"), r);
  }), n;
}
function vc(e, t = !1) {
  if (e.heading) return ql(e, "review-subheading");
  const n = ke("div", e.raw ? "review-field review-field-raw" : "review-field"), r = $I(e);
  if (e.raw) {
    const c = ke("div", "review-raw-head"), d = ke("pre", "review-raw");
    return $e(d, e.value), c.append(ql(e)), r && c.append(r), c.append(UI(d, e.value)), n.append(c, d), n;
  }
  const i = ke("div", "review-value"), o = e.decimals !== void 0 && Cp.test(e.value) ? Mv(e.value, e.decimals) : null, a = e.time ? BI(e.value) : null, s = t && e.shownAs ? 0 : e.native ? Xy(e.value, e.native, e.unit).length : o !== null || e.time ? Jy + 1 : t && e.elide && e.value.length > Ed + Id + 2 ? Ed + Id + 1 : e.value.length;
  if (t && e.to === void 0 && s + (e.secondary?.length ?? 0) <= Jy && n.classList.add("review-field-inline"), t && e.shownAs) {
    const c = ke("span", "review-word");
    ue(c, e.shownAs), i.append(c);
  } else if (e.native) {
    const c = ke("span", "review-mono");
    $e(c, Xy(e.value, e.native, e.unit)), i.append(c);
  } else if (o !== null) {
    const c = ke("span", "review-mono");
    $e(c, o);
    const d = ke("span", "review-exact");
    ue(d, "review.amount.baseUnitsDecimals", { value: e.value, count: e.decimals }), i.append(c, d);
  } else if (e.time) {
    const c = ke("span", "review-mono");
    $e(c, a ?? e.value);
    const d = ke("span", "review-exact");
    a === null ? ue(d, "review.time.noDate") : ue(d, "review.time.raw", { value: e.value }), i.append(c, d);
  } else
    i.append(Qy(e.value, t && e.elide === !0));
  if (e.secondary !== void 0) {
    const c = ke("span", "review-mono review-secondary");
    $e(c, e.secondary), i.append(c);
  }
  if (e.to !== void 0) {
    const c = ke("span", "review-arrow");
    $e(c, "→"), i.append(c, Qy(e.to, t));
  }
  return r && i.append(r), n.append(ql(e), i), n;
}
function tw(e, t, n) {
  const r = ke("section", "review-group"), i = ke("h2", "review-group-title");
  return ue(i, e, t === void 0 ? void 0 : { index: t }), r.append(i, ...n), r;
}
function HI(e, t, n = {}) {
  $e(e, "");
  const r = ke("div", "review"), i = ke("div", "review-heading"), o = ke("p", "review-kind");
  if (ue(o, t.kind), i.append(o), n.session) {
    const l = ke("p", "review-session"), u = ke("span", "review-session-label");
    ue(u, "context.session");
    const f = ke("span", "review-session-value");
    $e(f, n.session), l.append(u, f), i.append(l);
  }
  r.append(i);
  for (const l of t.warnings ?? []) {
    const u = ke("p", "review-warning"), f = ke("span", "review-warning-text");
    ue(f, l), u.append(ew(), f), r.append(u);
  }
  if (t.undecoded) {
    const l = ke("p", "review-notice"), u = ke("span", "review-notice-text");
    ue(u, "sign.blindNotice"), l.append(ew(), u), r.append(l);
  }
  const a = ke("div", "review-summary");
  a.append(...t.summary.map((l) => vc(l, !0)), vc(t.signer, !0)), r.append(a);
  const s = ke("details", "review-details"), c = ke("summary", "review-details-toggle");
  ue(c, "review.details");
  const d = ke("div", "review-details-body");
  t.details.forEach((l, u) => {
    const f = l.fields.map((p) => vc(p));
    d.append(tw(l.title, l.index, u === 0 ? [vc(t.signer), ...f] : f));
  }), n.rows && d.append(tw("review.group.request", void 0, [n.rows])), s.append(c, d), r.append(s), e.append(r);
}
function st(e) {
  throw new Error(`signing review is malformed: ${e}`);
}
function Pd(e, t, n) {
  (typeof e != "object" || e === null || Array.isArray(e)) && st(`${n} must be an object`);
  const r = e;
  for (const i of Object.keys(r)) t.includes(i) || st(`${n}.${i} is not a review field`);
  return r;
}
function zi(e, t, n) {
  return (!PI(e) || !e.startsWith(`${t}.`)) && st(`${n} must be a ${t} translation key`), e;
}
function Gu(e, t) {
  if (e !== void 0)
    return (typeof e != "number" || !Number.isSafeInteger(e) || e < 0) && st(`${t} must be a non-negative integer`), e;
}
function Ka(e, t) {
  return Array.isArray(e) || st(`${t} must be a list`), e;
}
const LI = 4096, zI = /^[A-Za-z_][A-Za-z0-9_]{0,63} \([a-z][a-z0-9[\]]{0,31}\)$/;
function Gl(e, t) {
  const n = Pd(e, ["label", "index", "name", "value", "native", "unit", "decimals", "time", "to", "secondary", "elide", "shownAs", "notes", "raw", "heading"], t), r = Gu(n.index, `${t}.index`);
  n.name !== void 0 && (typeof n.name != "string" || (n.label === "review.field.typedField" ? n.name.length > LI : !zI.test(n.name))) && st(`${t}.name is not a valid field name`), typeof n.value != "string" && st(`${t}.value must be a string`), n.native !== void 0 && !Object.hasOwn(Nv, n.native) && st(`${t}.native is not a native currency`), n.unit !== void 0 && (n.native === void 0 || n.unit !== "symbol" && n.unit !== "base") && st(`${t}.unit is not a unit of its currency`), n.decimals !== void 0 && (typeof n.decimals != "number" || !Number.isInteger(n.decimals) || n.decimals < 0 || n.decimals > 255 || n.native !== void 0) && st(`${t}.decimals must be an encoded decimal count`), n.time !== void 0 && (n.time !== "unix-seconds" || n.native !== void 0 || n.decimals !== void 0) && st(`${t}.time is not a time form`), n.to !== void 0 && typeof n.to != "string" && st(`${t}.to must be a string`), n.secondary !== void 0 && typeof n.secondary != "string" && st(`${t}.secondary must be a string`), n.elide !== void 0 && typeof n.elide != "boolean" && st(`${t}.elide must be a boolean`);
  const i = n.shownAs === void 0 ? void 0 : zi(n.shownAs, "review.value", `${t}.shownAs`);
  n.raw !== void 0 && typeof n.raw != "boolean" && st(`${t}.raw must be a boolean`), n.heading !== void 0 && typeof n.heading != "boolean" && st(`${t}.heading must be a boolean`), n.heading && (n.value !== "" || n.native !== void 0 || n.decimals !== void 0 || n.time !== void 0 || n.notes !== void 0 || n.raw !== void 0 || n.to !== void 0 || n.secondary !== void 0 || n.elide !== void 0 || i !== void 0) && st(`${t} is a heading and cannot carry a value`);
  const o = n.notes === void 0 ? void 0 : Ka(n.notes, `${t}.notes`).map((a, s) => {
    const c = `${t}.notes[${s}]`;
    if (typeof a == "string") return zi(a, "review.note", c);
    const d = Pd(a, ["key", "count"], c), l = Gu(d.count, `${c}.count`);
    return l === void 0 && st(`${c}.count is required`), { key: zi(d.key, "review.note", `${c}.key`), count: l };
  });
  return {
    label: zi(n.label, "review.field", `${t}.label`),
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
function Dv(e) {
  const t = Pd(e, ["kind", "signer", "summary", "undecoded", "warnings", "details"], "review");
  typeof t.undecoded != "boolean" && st("review.undecoded must be a boolean");
  const n = t.warnings === void 0 ? void 0 : Ka(t.warnings, "review.warnings").map((r, i) => zi(r, "review.warning", `review.warnings[${i}]`));
  return {
    kind: zi(t.kind, "review.kind", "review.kind"),
    signer: Gl(t.signer, "review.signer"),
    summary: Ka(t.summary, "review.summary").map((r, i) => Gl(r, `review.summary[${i}]`)),
    undecoded: t.undecoded,
    ...n === void 0 ? {} : { warnings: n },
    details: Ka(t.details, "review.details").map((r, i) => {
      const o = `review.details[${i}]`, a = Pd(r, ["title", "index", "fields"], o), s = Gu(a.index, `${o}.index`);
      return {
        title: zi(a.title, "review.group", `${o}.title`),
        ...s === void 0 ? {} : { index: s },
        fields: Ka(a.fields, `${o}.fields`).map((c, d) => Gl(c, `${o}.fields[${d}]`))
      };
    })
  };
}
function Fv(e, t = {}) {
  return {
    title: "standardReveal.title",
    subtitle: { text: "" },
    confirmLabel: "standardReveal.confirm",
    standardReveal: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function NI(e, t) {
  $e(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  if (r.className = "compact-secret-name", $e(r, t.target.name), n.append(r), t.target.fields.length > 1 || t.target.fields.length === 1 && t.target.fields[0] !== "value") {
    const o = document.createElement("div");
    o.className = "compact-fields";
    for (const a of t.target.fields) {
      const s = document.createElement("span");
      s.className = "compact-field-chip", $e(s, a), o.append(s);
    }
    n.append(o);
  }
  e.append(n);
}
function jv(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgrade: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function MI(e, t) {
  $e(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  r.className = "compact-secret-name", $e(r, t.target.name), n.append(r);
  const i = t.target.fields.length, o = document.createElement("div");
  o.className = "compact-fields";
  const a = document.createElement("span");
  a.className = "compact-field-chip", ue(a, i === 1 ? "standardUpgrade.fieldCountOne" : "standardUpgrade.fieldCountMany", { count: i }), o.append(a), n.append(o), e.append(n);
}
function pn(e) {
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
const DI = 512, Vv = "avibe-vault-signed-context-replay:v2", FI = "avibe-vault-signed-context-replay:v2", jI = "avibe-vault-signed-context-replay:v2", _n = /* @__PURE__ */ new Map();
let nw = !1, $a = null;
function wn(e) {
  return typeof e == "object" && e !== null;
}
function yr(e, t) {
  if (typeof e != "string" || e.length === 0) throw new h("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function Aa(e, t) {
  if (e !== void 0) {
    if (typeof e != "string") throw new h("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function Zl(e, t) {
  if (e !== void 0) {
    if (!Array.isArray(e) || !e.every((n) => typeof n == "string"))
      throw new h("invalid_payload", `${t} must be a string array`);
    return e;
  }
}
function VI(e, t) {
  if (e !== "static" && e !== "keypair") throw new h("invalid_payload", `${t} must be static or keypair`);
  return e;
}
function WI(e) {
  if (e !== "agent-deliver" && e !== "sign" && e !== "reveal")
    throw new h("invalid_payload", "context purpose is invalid");
  return e;
}
function Zu(e, t) {
  if (typeof e != "number" || !Number.isSafeInteger(e) || e < 0)
    throw new h("invalid_payload", `${t} must be a non-negative integer`);
  return e;
}
function qI(e, t) {
  if (!Array.isArray(e) || e.length < 16 || e.length > 128 || !e.every((n) => Number.isInteger(n) && n >= 0 && n <= 255))
    throw new h("invalid_payload", `${t} must contain 16..128 byte integers`);
  return e;
}
function Op(e, t) {
  if (!wn(e)) throw new h(t, "agent delivery context.release must be an object");
  return {
    name: yr(e.name, "context.release.name"),
    ttlSecs: Zu(e.ttlSecs, "context.release.ttlSecs"),
    approvalNonce: qI(e.approvalNonce, "context.release.approvalNonce"),
    approvalExpiresAtUnix: Zu(e.approvalExpiresAtUnix, "context.release.approvalExpiresAtUnix"),
    operationHash: yr(e.operationHash, "context.release.operationHash")
  };
}
function oe(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(oe).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${oe(t[n])}`).join(",")}}`;
}
function Rp(e) {
  const t = wn(e) ? e : null;
  if (!t) throw new h("invalid_payload", "context must be an object");
  if (t.v !== 2) throw new h("invalid_payload", "context version must be 2");
  const n = WI(t.purpose);
  yr(t.requestId, "context.requestId"), t.grantId !== void 0 && Aa(t.grantId, "context.grantId");
  const r = wn(t.display) ? t.display : null;
  if (!r) throw new h("invalid_payload", "context.display must be an object");
  if (!Array.isArray(r.secrets) || r.secrets.length === 0)
    throw new h("invalid_payload", "context.display.secrets must be a non-empty array");
  r.secrets.forEach((c, d) => {
    if (!wn(c)) throw new h("invalid_payload", `context.display.secrets[${d}] must be an object`);
    yr(c.name, `context.display.secrets[${d}].name`), VI(c.kind, `context.display.secrets[${d}].kind`);
  }), r.sessionLabel !== void 0 && Aa(r.sessionLabel, "context.display.sessionLabel"), r.command !== void 0 && Aa(r.command, "context.display.command"), r.egress !== void 0 && Aa(r.egress, "context.display.egress");
  const i = r.source;
  if (i !== void 0) {
    if (!wn(i)) throw new h("invalid_payload", "context.display.source must be an object");
    i.env !== void 0 && Zl(i.env, "context.display.source.env"), i.tags !== void 0 && Zl(i.tags, "context.display.source.tags"), i.skills !== void 0 && Zl(i.skills, "context.display.source.skills");
  }
  r.grantTtlSeconds !== void 0 && Zu(r.grantTtlSeconds, "context.display.grantTtlSeconds");
  const o = wn(t.signature) ? t.signature : null;
  if (!o) throw new h("invalid_payload", "context.signature must be an object");
  if (o.alg !== "ed25519") throw new h("invalid_payload", "context signature alg must be ed25519");
  yr(o.keyId, "context.signature.keyId"), yr(o.value, "context.signature.value");
  const a = t.agent;
  if (a !== void 0) {
    if (!wn(a)) throw new h("invalid_payload", "context.agent must be an object");
    const c = wn(a.publicKey) ? a.publicKey : null;
    if (!c) throw new h("invalid_payload", "context.agent.publicKey must be an object");
    yr(c.public_key, "context.agent.publicKey.public_key"), c.fingerprint !== void 0 && Aa(c.fingerprint, "context.agent.publicKey.fingerprint"), yr(a.fingerprint, "context.agent.fingerprint");
  }
  const s = t.release;
  if (n === "agent-deliver") {
    const c = Op(s, "invalid_payload");
    if (r.grantTtlSeconds === void 0)
      throw new h("invalid_payload", "agent delivery context must display its release TTL");
    if (r.grantTtlSeconds !== c.ttlSecs)
      throw new h("invalid_payload", "signed release TTL does not match display TTL");
  } else if (s !== void 0 && !wn(s))
    throw new h("invalid_payload", "context.release must be an object");
  return yr(t.expiresAt, "context.expiresAt"), t;
}
function yl(e) {
  const { signature: t, ...n } = e;
  return oe(n);
}
function Bp(e) {
  if (e.context.purpose !== e.expectedPurpose)
    throw new h("invalid_context", `${e.expectedPurpose} context has the wrong purpose`);
  if (!e.context.display.secrets.some(
    (n) => n.name === e.secret.name && n.kind === e.secret.kind
  )) {
    const n = e.secret.kind === "keypair" ? "key" : "secret";
    throw new h("invalid_context", `${e.expectedPurpose} context does not cover the requested ${n}`);
  }
}
function Td(e) {
  if (e.expectedPurpose && e.context.purpose !== e.expectedPurpose)
    throw new h("invalid_context", "signed context purpose does not match operation");
  const t = e.now ?? Date.now(), n = Date.parse(e.context.expiresAt);
  if (!Number.isFinite(n) || n <= t)
    throw new h("context_expired", "signed context is expired", !0);
  if (!sv({
    rootMetadata: e.rootMetadata,
    keyId: e.context.signature.keyId,
    signature: e.context.signature.value,
    message: yl(e.context)
  })) throw new h("invalid_context_signature", "signed context signature is invalid");
  if (e.context.purpose === "agent-deliver" && Op(e.context.release, "invalid_context").approvalExpiresAtUnix * 1e3 <= t)
    throw new h("context_expired", "signed release approval is expired", !0);
}
function Kp(e) {
  for (const [t, n] of _n)
    n <= e && _n.delete(t);
}
function GI() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function na() {
  return typeof window < "u";
}
function $p() {
  return new h("context_replay_state_unavailable", "signed context replay state is unavailable", !0);
}
function Wv(e) {
  const t = GI();
  if (!t && e && na()) throw $p();
  return t;
}
function qv(e, t) {
  const n = /* @__PURE__ */ new Map();
  if (!wn(e) || e.version !== 2 || !Array.isArray(e.entries)) return n;
  for (const r of e.entries) {
    if (!Array.isArray(r) || r.length !== 2) continue;
    const [i, o] = r;
    typeof i != "string" || i.length === 0 || typeof o != "number" || !Number.isFinite(o) || o > t && n.set(i, Math.max(n.get(i) ?? 0, o));
  }
  return n;
}
function Up(e = Date.now(), t = !1) {
  Kp(e);
  const n = Wv(t);
  if (n)
    try {
      n.setItem(Vv, JSON.stringify({ version: 2, entries: [..._n] }));
    } catch {
      if (t && na()) throw $p();
    }
}
function Gv(e, t = Date.now(), n = !0) {
  for (const [r, i] of e)
    i > t && _n.set(r, Math.max(_n.get(r) ?? 0, i));
  n && Up(t);
}
function Hp() {
  if (!($a || typeof BroadcastChannel > "u"))
    try {
      $a = new BroadcastChannel(FI), $a.addEventListener("message", (e) => {
        const t = wn(e.data) ? e.data : null;
        !t || t.type !== "signed-context-consumed" || Gv(qv({ version: 2, entries: t.entries }, Date.now()));
      });
    } catch {
      $a = null;
    }
}
function ZI(e = Date.now()) {
  nw || (Hp(), Zv(e, na()), nw = !0);
}
function Zv(e = Date.now(), t = !1) {
  Hp();
  const n = Wv(t);
  if (n)
    try {
      Gv(qv(JSON.parse(n.getItem(Vv) ?? "null"), e), e, !1), Kp(e);
    } catch {
      if (t && na()) throw $p();
      Up(e);
    }
}
function YI(e) {
  Hp();
  try {
    $a?.postMessage({ type: "signed-context-consumed", entries: e });
  } catch {
  }
}
function XI() {
  const t = globalThis.navigator?.locks;
  return !t || typeof t != "object" || typeof t.request != "function" ? null : t;
}
async function JI(e) {
  const t = XI();
  if (t) return await t.request(jI, { mode: "exclusive" }, e);
  if (typeof window < "u")
    throw new h("context_replay_lock_unavailable", "signed context replay lock is unavailable", !0);
  return await e();
}
function Yv(e, t) {
  ZI(t);
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const i = Date.parse(r.expiresAt);
    if (!Number.isFinite(i) || i <= t)
      throw new h("context_expired", "signed context is expired", !0);
    n.set(r.requestId, Math.max(n.get(r.requestId) ?? 0, i));
  }
  Kp(t);
  for (const r of n.keys())
    if (_n.has(r))
      throw new h("context_replayed", "signed context requestId was already used", !0);
  if (_n.size + n.size > DI)
    throw new h("context_replay_cache_full", "signed context replay cache is full", !0);
  return n;
}
function ra(e, t = Date.now()) {
  Yv(e, t);
}
async function ms(e, t = Date.now()) {
  const n = [...e];
  await JI(() => {
    Zv(t, na());
    const r = Yv(n, t), i = /* @__PURE__ */ new Map();
    for (const o of r.keys()) i.set(o, _n.get(o));
    for (const [o, a] of r) _n.set(o, a);
    try {
      Up(t, na());
    } catch (o) {
      for (const [a, s] of i)
        s === void 0 ? _n.delete(a) : _n.set(a, s);
      throw o;
    }
    YI([...r]);
  });
}
async function QI(e, t) {
  if (e.purpose !== "agent-deliver") throw new h("invalid_context", "context is not an agent delivery");
  if (!e.grantId) throw new h("invalid_context", "agent delivery context is missing grantId");
  const n = Op(e.release, "invalid_context");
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
function eP(e) {
  if (!e.agent) throw new h("invalid_context", "agent delivery context is missing agent key");
  if (e.agent.publicKey.fingerprint && e.agent.publicKey.fingerprint !== e.agent.fingerprint)
    throw new h("invalid_context", "agent public key fingerprint mismatch");
  return { ...e.agent.publicKey, fingerprint: e.agent.fingerprint };
}
async function tP(e) {
  const t = e.map((n) => yl(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(oe(t))));
}
function rw(e) {
  return oe(e.display);
}
function Lp(e, t) {
  try {
    const n = Fb(e.context.release?.derivation), r = t.accounts[n.account], i = n.chain === "bitcoin" ? n.address_type : void 0, o = i === "p2pkh" ? r.bitcoin_p2pkh : i === "p2wpkh" ? r.bitcoin_p2wpkh : r[n.chain], a = e.signingContext.kind, s = i === "p2tr" ? e.scheme === "schnorr-secp256k1-bip341-keypath" && a === "bitcoin-taproot-keypath-v1" : e.scheme === "ecdsa-secp256k1-der" && a === (i === "p2pkh" ? "bitcoin-p2pkh-v1" : "bitcoin-p2wpkh-v1");
    if (n.chain === "bitcoin" ? !s : n.chain === "solana" ? e.scheme !== "ed25519" || a !== "solana-transaction-v1" : e.scheme !== "ecdsa-secp256k1-recoverable" || a !== "evm-transaction" && a !== "eip-712-typed-data") throw new Error("protected HD chain/scheme/context mismatch");
    const c = e.context.release?.signingKey;
    if (!c || typeof c != "object" || Array.isArray(c)) throw new Error("missing protected HD signing key binding");
    const d = c;
    if (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || d.public_key !== o || e.context.release?.publicKey !== o || typeof d.envelope_sha256 != "string" || !/^[0-9a-f]{64}$/.test(d.envelope_sha256) || d.envelope_sha256 !== ap(e.material.envelope)) throw new Error("protected HD signing identity mismatch");
    return {
      selection: n,
      publicKey: o,
      path: os(n.chain, n.account, i),
      ...i && i !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: r.bitcoin_p2pkh, p2wpkh: r.bitcoin_p2wpkh, p2tr: r.bitcoin } } : {}
    };
  } catch {
    throw new h("invalid_sign_binding", "protected HD signing requires the exact signed selection/key/envelope binding");
  }
}
async function wl(e, t) {
  if (e.context.kind !== "hd-seed") throw new Error("protected HD custody requires HD metadata");
  const n = await on(e.sealed, e.vmk, e.context);
  let r;
  try {
    return r = Vb(n), Uy(r, e.identity.selection, (i) => {
      const o = X(e.identity.selection.chain === "solana" ? Bt.getPublicKey(i) : Ee.getPublicKey(i, !0));
      if (o !== e.identity.publicKey) throw new h("invalid_sign_binding", "protected HD seed does not match the selected authenticated public key");
      const a = e.identity.selection, s = e.identity.bitcoinReturnKeys;
      if (a.chain === "bitcoin" && a.address_type !== "p2tr") {
        if (!s || s[a.address_type] !== o) throw new h("invalid_sign_binding", "protected HD Bitcoin return identity is missing");
        for (const c of ["p2pkh", "p2wpkh", "p2tr"])
          c !== a.address_type && Uy(r, { chain: "bitcoin", account: a.account, address_type: c }, (d) => {
            if (X(Ee.getPublicKey(d, !0)) !== s[c]) throw new h("invalid_sign_binding", "protected HD seed does not match an authenticated Bitcoin sibling point");
          });
      }
      return t(i);
    });
  } finally {
    n.fill(0), r?.fill(0);
  }
}
async function nP(e) {
  return wl(e, (t) => e.payload.kind === "message" ? vd(t, e.payload.messageHex) : ys(t, e.payload.digest, e.request.scheme));
}
const iw = "vault-standard-upgrade-key", rP = `avibe:vault:standard-upgrade-key:v1
`, ow = "vault-standard-upgrade-key-verify", iP = "avibe:vault-standard-upgrade:key-proof:v1\0", Ni = 131072, oP = 300 * 1e3, Yu = /^[A-Za-z0-9_-]{1,80}$/, bs = /^[0-9a-f]{64}$/, aP = /^(02|03)[0-9a-f]{64}$/, sP = /^[0-9a-f]{64}$/, cP = /[\u0000-\u001f\u007f]/, Wa = /^[A-Za-z_][A-Za-z0-9_]*$/, dP = /^hd:([0-9]|1[0-9]):(evm|btc:p2pkh|btc:p2wpkh|btc:p2tr|solana)$/;
let Le = null;
const ia = /* @__PURE__ */ new Map();
let gi = 0;
function Ai(e) {
  if (!e.controller.signal.aborted) return;
  const t = e.controller.signal.reason;
  throw t instanceof h ? t : new h("authorization_cancelled", "upgrade key session cancelled", !0);
}
function sn(e, t = "upgrade key session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new h("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    Le === e && (Le = null), ia.get(e.id) === e && ia.delete(e.id);
  }
}
function zp(e = "upgrade key session cancelled") {
  for (const t of [...ia.values()])
    sn(t, e);
}
fl((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    let n = !1;
    Le && (Le.unlockingWrapMeta === null || !yi(Le.unlockingWrapMeta, e.wrapMeta)) && (n = !0, sn(Le, "vault root changed"));
    for (const r of [...ia.values()])
      (!r.authorized || !yi(r.authorized.wrapMeta, e.wrapMeta)) && (n = !0, sn(r, "vault root changed"));
    n && (gi += 1);
    return;
  }
  gi += 1;
  const t = e.kind === "unload" ? "sandbox unloaded" : "vault locked";
  Le && sn(Le, t), zp(t);
});
function te(e) {
  throw new h("standard_upgrade_context_invalid", e);
}
function yt(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && te(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && te(`${n} has missing or unknown fields`), r;
}
function qa(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || cP.test(e)) && te(`${t} must be a valid nonempty label`), e;
}
function vn(e, t) {
  return (typeof e != "string" || !Yu.test(e)) && te(`${t} is not a valid ID`), e;
}
function kn(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && te("noncanonical base64");
  const r = W(e);
  return (r.length < t || r.length > n || J(r) !== e) && te("base64 length or padding is invalid"), r;
}
function Xu(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function Ga(e, t) {
  return (typeof e != "string" || !aP.test(e)) && te(`${t} must be 66 lowercase hex compressed secp256k1`), Ee.utils.isValidPublicKey(Qe(e)) || te(`${t} is not a valid secp256k1 point`), e;
}
function Cd(e, t) {
  return (typeof e != "string" || !sP.test(e)) && te(`${t} must be 64 lowercase hex ed25519`), Bt.utils.isValidPublicKey(Qe(e), !1) || te(`${t} is not a valid ed25519 point`), e;
}
function Xv(e) {
  const t = qa(e, "expiresAt", 32), n = Date.parse(t);
  return (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(t) || !Number.isFinite(n) || new Date(n).toISOString() !== t) && te("upgrade expiry must be an exact UTC millisecond date"), t;
}
function gr(e, t) {
  const n = t.length;
  e.push(n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255);
  for (let r = 0; r < n; r += 1) e.push(t[r]);
}
function Jv(e) {
  const t = new TextEncoder(), n = [];
  return gr(n, t.encode(e.ciphertext)), gr(n, t.encode(e.nonce)), gr(n, t.encode(e.wrap_meta)), X(ce(new Uint8Array(n)));
}
function lP(e) {
  return e === "local:secp256k1:ecdsa" || e === "local:secp256k1:taproot" || e === "local:ed25519" || e === "hd:0:evm" || e === "hd:0:btc:p2pkh" || e === "hd:0:btc:p2wpkh" || e === "hd:0:btc:p2tr" || e === "hd:0:solana" ? !0 : !!/^hd:([1-9]|1[0-9]):(evm|btc:p2tr|solana)$/.exec(e);
}
function uP(e) {
  if (e.mode === "keypair-secp256k1") {
    const n = di(Ga(e.expectedPublicKey, "context.expectedPublicKey"));
    return { eth: n.eth, btc_taproot: n.btc_taproot };
  }
  if (e.mode === "keypair-ed25519")
    return { solana: kd(Cd(e.expectedPublicKey, "context.expectedPublicKey")) };
  (!e.expectedAccounts || e.expectedAccounts.length !== Ir) && te("context.expectedAccounts must have 20 accounts");
  const t = ol(e.expectedAccounts[0]);
  return { eth: t.eth, btc_taproot: t.btc_taproot, solana: t.solana };
}
function Qv(e, t) {
  const n = $t(e);
  if (W(e.nonce).length !== 12)
    throw new h("upgrade_self_verify_failed", "staged envelope nonce must be 12 bytes");
  const i = W(e.ciphertext);
  if (i.length < 16)
    throw new h("upgrade_self_verify_failed", "staged envelope ciphertext is too short");
  const o = On(t.name, n.recordMetadata);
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
  const a = ao(n.recordMetadata);
  for (let s = 0; s < Ir; s += 1) {
    const c = a.accounts[s], d = t.expectedAccounts[s];
    if (c.evm !== d.evm || c.bitcoin !== d.bitcoin || c.bitcoin_p2pkh !== d.bitcoin_p2pkh || c.bitcoin_p2wpkh !== d.bitcoin_p2wpkh || c.solana !== d.solana)
      throw new h("upgrade_self_verify_failed", `staged envelope HD metadata disagrees at account ${s}`);
  }
  return n;
}
function Yl(e) {
  Yu.test(e.verifyChallengeId) || te("invalid verifyChallengeId for proof message"), Yu.test(e.secretId) || te("invalid secretId for proof message"), Wa.test(e.name) || te("invalid secret name for proof message"), bs.test(e.proofNonceHex) || te("invalid proofNonce for proof message"), bs.test(e.actualEnvelopeSha256Hex) || te("invalid envelope digest for proof message"), lP(e.slot) || te("invalid slot for proof message");
  const t = new TextEncoder(), n = t.encode(iP), r = Array.from(n);
  return gr(r, t.encode(e.verifyChallengeId)), gr(r, t.encode(e.secretId)), gr(r, t.encode(e.name)), gr(r, Qe(e.proofNonceHex)), gr(r, Qe(e.actualEnvelopeSha256Hex)), gr(r, t.encode(e.slot)), new Uint8Array(r);
}
function fP(e, t) {
  if (e === "keypair-secp256k1") return ["local:secp256k1:ecdsa", "local:secp256k1:taproot"];
  if (e === "keypair-ed25519") return ["local:ed25519"];
  const n = t ?? 1;
  (!Number.isInteger(n) || n < 1 || n > Ir) && te("enabledAccountCount must be an integer between 1 and 20");
  const r = ["hd:0:evm", "hd:0:btc:p2pkh", "hd:0:btc:p2wpkh", "hd:0:btc:p2tr", "hd:0:solana"];
  if (n > 1) {
    const i = n - 1;
    r.push(`hd:${i}:evm`, `hd:${i}:btc:p2tr`, `hd:${i}:solana`);
  }
  return r;
}
function pP(e) {
  return rP + oe(e);
}
function Np(e) {
  return ce(new TextEncoder().encode(pP(e)));
}
function ft(e, t = Date.now(), n = 15e4) {
  const r = Date.parse(e) - t;
  if (Number.isFinite(r) || te("invalid upgrade expiry"), r <= 0) throw new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (r > n) throw new h("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return r;
}
function e0(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > Ni) && te("upgrade key context exceeds its size bound"), pn(e);
    const i = yt(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== iw) && te("unsupported upgrade key context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && te("upgrade origin or RP does not match this sandbox");
    const o = Xv(i.expiresAt);
    kn(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !bs.test(i.recipientPublicKeySha256)) && te("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const a = i.target;
    (!a || typeof a != "object" || Array.isArray(a)) && te("target must be an object");
    const s = a.mode;
    let c;
    if (s === "keypair-secp256k1") {
      const p = yt(a, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target"), y = vn(p.secretId, "target.secretId"), g = qa(p.name, "target.name", 256);
      Wa.test(g) || te("target.name must be a valid vault secret name");
      const w = Ga(p.expectedPublicKey, "target.expectedPublicKey"), m = di(w);
      (!m.eth || !m.btc_legacy || !m.btc_segwit || !m.btc_taproot) && te("derived secp256k1 addresses are incomplete");
      const v = yt(p.addresses, ["eth", "btc_legacy", "btc_segwit", "btc_taproot"], "target.addresses");
      (v.eth !== m.eth || v.btc_legacy !== m.btc_legacy || v.btc_segwit !== m.btc_segwit || v.btc_taproot !== m.btc_taproot) && te("target.addresses disagree with derived secp256k1 addresses"), c = {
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
      const p = yt(a, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target"), y = vn(p.secretId, "target.secretId"), g = qa(p.name, "target.name", 256);
      Wa.test(g) || te("target.name must be a valid vault secret name");
      const w = Cd(p.expectedPublicKey, "target.expectedPublicKey"), m = kd(w);
      yt(p.addresses, ["solana"], "target.addresses").solana !== m && te("target.addresses.solana disagrees with derived ed25519 address"), c = { secretId: y, name: g, mode: s, expectedPublicKey: w, addresses: { solana: m } };
    } else if (s === "hd-seed") {
      const p = yt(
        a,
        ["secretId", "name", "mode", "enabledAccountCount", "expectedAccount0", "account0Addresses"],
        "target"
      ), y = vn(p.secretId, "target.secretId"), g = qa(p.name, "target.name", 256);
      Wa.test(g) || te("target.name must be a valid vault secret name"), (typeof p.enabledAccountCount != "number" || !Number.isInteger(p.enabledAccountCount) || p.enabledAccountCount < 1 || p.enabledAccountCount > Ir) && te("target.enabledAccountCount must be an integer 1..20");
      const w = yt(p.expectedAccount0, ["evm", "bitcoin", "solana"], "target.expectedAccount0"), m = Ga(w.evm, "target.expectedAccount0.evm"), v = Ga(w.bitcoin, "target.expectedAccount0.bitcoin"), x = Cd(w.solana, "target.expectedAccount0.solana"), b = di(m).eth, k = di(v).btc_taproot;
      (!b || !k) && te("derived account-0 addresses are incomplete");
      const B = kd(x), U = yt(p.account0Addresses, ["eth", "btc_taproot", "solana"], "target.account0Addresses");
      (U.eth !== b || U.btc_taproot !== k || U.solana !== B) && te("target.account0Addresses disagree with derived account-0 addresses"), c = {
        secretId: y,
        name: g,
        mode: s,
        enabledAccountCount: p.enabledAccountCount,
        expectedAccount0: { evm: m, bitcoin: v, solana: x },
        account0Addresses: { eth: b, btc_taproot: k, solana: B }
      };
    } else
      te("unsupported upgrade key mode");
    (!Array.isArray(i.factors) || i.factors.length === 0) && te("upgrade factors must be nonempty");
    const d = /* @__PURE__ */ new Set();
    let l = "";
    const u = i.factors.map((p) => {
      const y = yt(p, ["factorId", "credentialId"], "factor"), g = vn(y.factorId, "factorId");
      kn(y.credentialId, 1, 1023);
      const w = y.credentialId;
      return (g <= l || d.has(w)) && te("upgrade factors must have unique credentials and sorted unique IDs"), l = g, d.add(w), { factorId: g, credentialId: w };
    }), f = {
      v: 1,
      purpose: iw,
      challengeId: vn(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: c,
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: u
    };
    return new TextEncoder().encode(oe(f)).length > Ni && te("upgrade key context exceeds its UTF-8 size bound"), ft(f.expiresAt, n), f;
  } catch (r) {
    if (r instanceof h) throw r;
    te("upgrade key context is not canonical JSON");
  }
}
function hP(e, t, n = Date.now()) {
  const r = yt(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = vn(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new h("invalid_payload", "wrapMeta must be a non-empty string");
  const o = e0(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function yP(e) {
  const t = yt(e, ["upgradeSessionId", "requestId", "wrapMeta", "blindBox"], "payload"), n = vn(t.upgradeSessionId, "upgradeSessionId"), r = vn(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new h("invalid_payload", "wrapMeta must be a non-empty string");
  const i = yt(t.blindBox, ["scheme", "enc", "ct"], "blindBox");
  if (i.scheme !== Yo)
    throw new h("invalid_payload", "blindBox has unsupported scheme");
  return kn(i.enc, 32, 32), kn(i.ct, 16, 1024), {
    upgradeSessionId: n,
    requestId: r,
    wrapMeta: t.wrapMeta,
    blindBox: { scheme: Yo, enc: i.enc, ct: i.ct }
  };
}
function wP(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new h("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new h("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: vn(t.upgradeSessionId, "upgradeSessionId") };
}
function t0(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > Ni) && te("verify payload exceeds size bound"), pn(e);
    const i = yt(e, ["context", "stagedEnvelope"], "payload"), o = yt(i.stagedEnvelope, ["ciphertext", "nonce", "wrap_meta"], "stagedEnvelope");
    (typeof o.ciphertext != "string" || o.ciphertext.length === 0 || typeof o.nonce != "string" || o.nonce.length === 0 || typeof o.wrap_meta != "string" || o.wrap_meta.length === 0) && te("stagedEnvelope fields must be non-empty strings");
    const a = {
      ciphertext: o.ciphertext,
      nonce: o.nonce,
      wrap_meta: o.wrap_meta
    }, s = i.context;
    (!s || typeof s != "object" || Array.isArray(s)) && te("context must be an object");
    const c = s.mode;
    c !== "keypair-secp256k1" && c !== "keypair-ed25519" && c !== "hd-seed" && te("unsupported verify key mode");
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
    ], l = c === "hd-seed" ? ["expectedAccounts", "enabledAccountCount"] : ["expectedPublicKey"], u = yt(s, [...d, ...l], "context");
    (u.v !== 1 || u.purpose !== ow) && te("unsupported verify context version or purpose"), (u.origin !== t.origin || u.rpId !== t.hostname) && te("verify origin or RP does not match this sandbox");
    const f = vn(u.verifyChallengeId, "context.verifyChallengeId"), p = vn(u.secretId, "context.secretId"), y = qa(u.name, "context.name", 256);
    Wa.test(y) || te("context.name must be a valid vault secret name"), (typeof u.proofNonce != "string" || !bs.test(u.proofNonce)) && te("context.proofNonce must be 64 lowercase hex characters"), (typeof u.stagedEnvelopeSha256 != "string" || !bs.test(u.stagedEnvelopeSha256)) && te("context.stagedEnvelopeSha256 must be 64 lowercase hex characters");
    const g = Xv(u.expiresAt);
    if (ft(g, n, 33e4), Jv(a) !== u.stagedEnvelopeSha256)
      throw new h("upgrade_self_verify_failed", "staged envelope digest does not match context");
    let m, v, x;
    c === "keypair-secp256k1" ? m = Ga(u.expectedPublicKey, "context.expectedPublicKey") : c === "keypair-ed25519" ? m = Cd(u.expectedPublicKey, "context.expectedPublicKey") : ((typeof u.enabledAccountCount != "number" || !Number.isInteger(u.enabledAccountCount) || u.enabledAccountCount < 1 || u.enabledAccountCount > Ir) && te("context.enabledAccountCount must be an integer 1..20"), x = u.enabledAccountCount, v = ao({ kind: "hd-seed", profile: Zo, accounts: u.expectedAccounts }).accounts);
    const b = fP(c, x), k = u.slots;
    (!Array.isArray(k) || k.length !== b.length || !b.every((U, L) => k[L] === U)) && te("context.slots do not match the closed verification slot allowlist for this key");
    const B = {
      v: 1,
      purpose: ow,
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
    return Qv(a, B), {
      context: B,
      stagedEnvelope: a
    };
  } catch (r) {
    if (r instanceof h) throw r;
    te("verify payload is not canonical JSON");
  }
}
function gP(e) {
  const t = ft(e.expiresAt), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  return {
    challenge: new Uint8Array(Np(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(kn(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function Za(e, t) {
  try {
    const n = yt(e, ["id", "rawId", "type", "response"], "assertion"), r = kn(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== Xu(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && te("assertion does not identify a frozen factor");
    const i = yt(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = kn(i.clientDataJSON, 1, Ni), a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (a.type !== "webauthn.get" || a.challenge !== Xu(Np(t)) || a.origin !== t.origin || a.crossOrigin !== void 0 && a.crossOrigin !== !1) && te("assertion client data does not bind this upgrade key context");
    const s = kn(i.authenticatorData, 37, Ni), c = ce(new TextEncoder().encode(t.rpId));
    return ((s[32] & 5) !== 5 || !s.slice(0, 32).every((d, l) => d === c[l])) && te("assertion RP or UP/UV flags are invalid"), kn(i.signature, 1, Ni), i.userHandle !== null && kn(i.userHandle, 0, Ni), ft(t.expiresAt), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof h && n.code !== "standard_upgrade_context_invalid" ? n : new h("authorization_result_invalid", "invalid standard upgrade key assertion");
  }
}
async function mP(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const c = await navigator.credentials.get({
      publicKey: gP(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!c) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: Za(ga(c), e) };
  }
  const r = n.credentialIds ?? [n.credentialId];
  if (r.some((c) => !e.factors.some((d) => d.credentialId === c)))
    throw new h("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = ft(e.expiresAt), o = Math.min(12e4, Math.floor(i));
  if (o <= 0) throw new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const a = kn(n.prfSalt, 16, 128), s = await Va(
    r.map((c) => ({ credentialId: c, prfSalt: a })),
    e.rpId,
    Np(e),
    t,
    o
  );
  try {
    if (t.aborted) throw t.reason;
    return {
      kind: "standard-upgrade-unlock",
      assertion: Za(s.assertion, e),
      prfOutput: J(s.prfOutput),
      prfSalt: J(s.prfSalt)
    };
  } finally {
    s.prfOutput.fill(0), a.fill(0);
  }
}
function bP() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upgk_${Xu(e)}`;
}
function $s() {
  gi += 1, Le && sn(Le, "vault locked"), zp("vault locked");
}
async function vP(e = Date.now()) {
  const t = ++gi;
  Le && sn(Le, "upgrade key session superseded");
  const n = await iv();
  if (gi !== t)
    throw n.destroy(), new h("upgrade_session_invalid", "sandbox upgrade key session was invalidated during initialization", !0);
  Le && sn(Le, "upgrade key session superseded");
  const r = bP();
  return Le = {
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
function Us(e, t = Date.now()) {
  if (!Le || Le.id !== e)
    throw new h("upgrade_session_invalid", "no active sandbox upgrade key session matches this id");
  if (t - Le.createdAt > oP)
    throw gi += 1, sn(Le, "upgrade key session expired"), new h("upgrade_session_expired", "sandbox upgrade key session expired", !0);
  return Le;
}
function kP(e, t = Date.now()) {
  return Us(e, t).controller.signal;
}
async function xP(e, t, n, r = Date.now()) {
  const i = Us(e, r);
  i.unlockingWrapMeta = t;
  try {
    return await n();
  } finally {
    i.unlockingWrapMeta = null;
  }
}
function kc(e, t, n = Date.now()) {
  const r = Us(e, n);
  if (r.authorized !== null)
    throw new h("upgrade_session_used", "this sandbox upgrade key session was already authorized");
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new h(
      "upgrade_recipient_key_mismatch",
      "upgrade key context recipientPublicKeySha256 does not match this sandbox session key"
    );
}
function _P(e, t, n, r = Date.now()) {
  const i = Us(e, r);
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
async function SP(e) {
  const t = Us(e.upgradeSessionId, e.now);
  Le = null, ia.set(t.id, t);
  try {
    Ai(t);
    const n = t.authorized;
    if (!n)
      throw new h("upgrade_session_unauthorized", "sandbox upgrade key session has not been authorized");
    if (!yi(e.wrapMeta, n.wrapMeta))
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
        ), Ai(t), i.length !== 32 || !Ee.utils.isValidSecretKey(i))
          throw new h("upgrade_self_verify_failed", "reboxed secp256k1 key material is invalid");
        const l = X(Ee.getPublicKey(i, !0));
        if (l !== r.expectedPublicKey)
          throw new h("upgrade_self_verify_failed", "reboxed secp256k1 public key mismatch");
        const u = { name: r.name, kind: "keypair", publicKey: l }, f = await ji(i, e.vmk, u);
        Ai(t);
        const p = Vi(f, e.wrapMeta, u);
        return { name: r.name, mode: r.mode, envelope: p };
      }
      if (r.mode === "keypair-ed25519") {
        if (i = await t.keypair.openKeypairRaw(
          e.blindBox,
          e.requestId,
          r.name,
          "ed25519",
          r.expectedPublicKey
        ), Ai(t), i.length !== 32)
          throw new h("upgrade_self_verify_failed", "reboxed ed25519 key material has invalid length");
        const l = X(Bt.getPublicKey(i));
        if (l !== r.expectedPublicKey)
          throw new h("upgrade_self_verify_failed", "reboxed ed25519 public key mismatch");
        const u = { name: r.name, kind: "keypair", publicKey: l, curve: "ed25519" }, f = await ji(i, e.vmk, u);
        Ai(t);
        const p = Vi(f, e.wrapMeta, u);
        return { name: r.name, mode: r.mode, envelope: p };
      }
      if (i = await t.keypair.openHdSeedRaw(
        e.blindBox,
        e.requestId,
        r.name,
        r.expectedAccount0
      ), Ai(t), i.length !== 64)
        throw new h("upgrade_self_verify_failed", "reboxed HD seed has invalid length");
      const a = as(i);
      if (a[0].evm !== r.expectedAccount0.evm || a[0].bitcoin !== r.expectedAccount0.bitcoin || a[0].solana !== r.expectedAccount0.solana)
        throw new h("upgrade_self_verify_failed", "reboxed HD seed account-0 public keys mismatch");
      o = GA(i);
      const s = {
        name: r.name,
        kind: "hd-seed",
        hd: { kind: "hd-seed", profile: Zo, accounts: a }
      }, c = await ji(o, e.vmk, s);
      Ai(t);
      const d = Vi(c, e.wrapMeta, s);
      return { name: r.name, mode: r.mode, envelope: d };
    } finally {
      i?.fill(0), o?.fill(0);
    }
  } finally {
    sn(t, "upgrade key session completed");
  }
}
function n0(e) {
  if (e === void 0) {
    gi += 1, Le && sn(Le, "upgrade key session cancelled"), zp("upgrade key session cancelled");
    return;
  }
  const t = Le && Le.id === e ? Le : null, n = ia.get(e) ?? null;
  !t && !n || (gi += 1, t && sn(t, "upgrade key session cancelled"), n && n !== t && sn(n, "upgrade key session cancelled"));
}
function AP(e) {
  const t = dP.exec(e);
  t || te(`invalid HD verification slot: ${e}`);
  const n = Number(t[1]), r = t[2];
  return r === "evm" ? { derivation: { chain: "evm", account: n }, scheme: "ecdsa-secp256k1-recoverable" } : r === "solana" ? { derivation: { chain: "solana", account: n }, scheme: "ed25519" } : r === "btc:p2pkh" ? { derivation: { chain: "bitcoin", account: n, address_type: "p2pkh" }, scheme: "ecdsa-secp256k1-der" } : r === "btc:p2wpkh" ? { derivation: { chain: "bitcoin", account: n, address_type: "p2wpkh" }, scheme: "ecdsa-secp256k1-der" } : { derivation: { chain: "bitcoin", account: n, address_type: "p2tr" }, scheme: "schnorr-secp256k1-bip341-keypath" };
}
async function EP(e) {
  const { context: t, stagedEnvelope: n, vmk: r, activeWrapMeta: i } = e, o = Jv(n);
  if (o !== t.stagedEnvelopeSha256)
    throw new h("upgrade_self_verify_failed", "staged envelope digest mismatch");
  const a = Qv(n, t);
  if (!yi(a.vmkWrapMeta, i))
    throw new h("upgrade_root_mismatch", "staged envelope root disagrees with freshly unlocked Passkey root");
  const s = On(t.name, a.recordMetadata);
  if (t.mode === "keypair-secp256k1") {
    const p = await on(a.sealed, r, s);
    try {
      if (p.length !== 32 || !Ee.utils.isValidSecretKey(p))
        throw new h("upgrade_self_verify_failed", "reopened secp256k1 scalar is invalid");
      if (X(Ee.getPublicKey(p, !0)) !== t.expectedPublicKey)
        throw new h("upgrade_self_verify_failed", "reopened secp256k1 public key disagrees with stored key");
      const g = {};
      for (const w of t.slots) {
        w !== "local:secp256k1:ecdsa" && w !== "local:secp256k1:taproot" && te(`unsupported secp256k1 verification slot ${w}`);
        const m = Yl({
          verifyChallengeId: t.verifyChallengeId,
          secretId: t.secretId,
          name: t.name,
          proofNonceHex: t.proofNonce,
          actualEnvelopeSha256Hex: o,
          slot: w
        }), v = X(ce(m)), x = w === "local:secp256k1:ecdsa" ? "ecdsa-secp256k1-recoverable" : "schnorr-secp256k1-bip341-keypath";
        g[w] = ys(p, v, x);
      }
      return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: g };
    } finally {
      p.fill(0);
    }
  }
  if (t.mode === "keypair-ed25519") {
    const p = await on(a.sealed, r, s);
    try {
      if (p.length !== 32)
        throw new h("upgrade_self_verify_failed", "reopened ed25519 seed has invalid length");
      if (X(Bt.getPublicKey(p)) !== t.expectedPublicKey)
        throw new h("upgrade_self_verify_failed", "reopened ed25519 public key disagrees with stored key");
      const g = {};
      for (const w of t.slots) {
        w !== "local:ed25519" && te(`unsupported ed25519 verification slot ${w}`);
        const m = Yl({
          verifyChallengeId: t.verifyChallengeId,
          secretId: t.secretId,
          name: t.name,
          proofNonceHex: t.proofNonce,
          actualEnvelopeSha256Hex: o,
          slot: w
        });
        g[w] = vd(p, X(m));
      }
      return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: g };
    } finally {
      p.fill(0);
    }
  }
  const c = t.expectedAccounts;
  if (!c)
    throw new h("upgrade_self_verify_failed", "staged envelope metadata is not an HD wallet");
  const d = ao(a.recordMetadata), l = await on(a.sealed, r, s);
  let u;
  try {
    u = Vb(l);
    const p = as(u);
    for (let y = 0; y < Ir; y += 1) {
      const g = p[y], w = d.accounts[y], m = c[y];
      if (g.evm !== w.evm || g.bitcoin !== w.bitcoin || g.bitcoin_p2pkh !== w.bitcoin_p2pkh || g.bitcoin_p2wpkh !== w.bitcoin_p2wpkh || g.solana !== w.solana || g.evm !== m.evm || g.bitcoin !== m.bitcoin || g.bitcoin_p2pkh !== m.bitcoin_p2pkh || g.bitcoin_p2wpkh !== m.bitcoin_p2wpkh || g.solana !== m.solana)
        throw new h("upgrade_self_verify_failed", `reopened HD seed disagrees at account ${y}`);
    }
  } finally {
    l.fill(0), u?.fill(0);
  }
  ap(n);
  const f = {};
  for (const p of t.slots) {
    const { derivation: y, scheme: g } = AP(p), w = d.accounts[y.account], m = y.chain === "bitcoin" ? y.address_type : void 0, v = m === "p2pkh" ? w.bitcoin_p2pkh : m === "p2wpkh" ? w.bitcoin_p2wpkh : w[y.chain], x = {
      selection: y,
      publicKey: v,
      path: os(y.chain, y.account, m),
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
      (k) => g === "ed25519" ? vd(k, X(b)) : ys(k, X(ce(b)), g)
    );
  }
  return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: f };
}
function IP(e) {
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
function PP(e) {
  return {
    name: e.name,
    mode: e.mode,
    ...e.enabledAccountCount !== void 0 ? { enabledAccountCount: e.enabledAccountCount } : {},
    addresses: uP(e)
  };
}
function r0(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgradeKey: IP(e),
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function i0(e, t = {}) {
  return {
    title: "standardUpgradeKey.verifyTitle",
    subtitle: "standardUpgradeKey.verifySubtitle",
    confirmLabel: "standardUpgradeKey.verifyConfirm",
    standardUpgradeKey: PP(e),
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function Xl(e, t, n) {
  const r = document.createElement("div");
  r.className = "compact-address-row";
  const i = document.createElement("span");
  i.className = "compact-address-label", $e(i, t);
  const o = document.createElement("span");
  o.className = "compact-address-value", $e(o, n), r.append(i, o), e.append(r);
}
function TP(e, t) {
  $e(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  r.className = "compact-secret-name", $e(r, t.name), n.append(r);
  const i = document.createElement("div");
  i.className = "compact-fields";
  const o = document.createElement("span");
  if (o.className = "compact-field-chip", ue(o, t.mode === "hd-seed" ? "standardUpgradeKey.kindWallet" : "standardUpgradeKey.kindSigningKey"), i.append(o), t.mode === "hd-seed" && t.enabledAccountCount !== void 0) {
    const s = document.createElement("span");
    s.className = "compact-field-chip", ue(
      s,
      t.enabledAccountCount === 1 ? "standardUpgradeKey.accountCountOne" : "standardUpgradeKey.accountCountMany",
      { count: t.enabledAccountCount }
    ), i.append(s);
  }
  n.append(i);
  const a = document.createElement("div");
  a.className = "compact-address-list", t.addresses.eth && Xl(a, "ETH", t.addresses.eth), t.addresses.btc_taproot && Xl(a, "BTC", t.addresses.btc_taproot), t.addresses.solana && Xl(a, "SOL", t.addresses.solana), n.append(a), e.append(n);
}
const vs = "苹果「密码」", ks = "Apple Passwords";
function mi(e, t) {
  if (e !== void 0) {
    if (e === null || e === "unknown") return null;
    switch (e) {
      case "apple_passwords":
        return t === "zh" ? vs : ks;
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
function oa(e) {
  return typeof e != "string" || e.length === 0 ? !1 : Number.isFinite(Date.parse(e));
}
function CP(e, t) {
  return !oa(e) || !oa(t) ? !1 : new Date(e).toDateString() === new Date(t).toDateString();
}
function Ju(e, t, n = Date.now()) {
  const r = new Date(e), i = n - r.getTime() > 365 * 864e5, o = t === "zh" ? "zh-CN" : "en-US", a = new Intl.DateTimeFormat(o, {
    month: "long",
    day: "numeric",
    ...i ? { year: "numeric" } : {}
  }).format(r);
  return t === "zh" ? a.replace(/\d+/g, " $& ").trim() : a;
}
function Od(e, t) {
  const n = t === "zh" ? "zh-CN" : "en-US";
  return new Intl.DateTimeFormat(n, { hour: "numeric", minute: "2-digit" }).format(new Date(e));
}
function Rd(e, t, n) {
  if (!t) return !1;
  const r = mi(e.providerId, n), i = mi(t.providerId, n);
  return r || i || !oa(e.createdAt) || !oa(t.createdAt) ? !1 : CP(e.createdAt, t.createdAt);
}
const OP = /^(?=[A-Za-z0-9])/, RP = /(?<=[A-Za-z0-9])$/;
function aa(e) {
  return e.replace(OP, " ").replace(RP, " ");
}
function Bd(e, t) {
  if (!e || e.providerId === void 0)
    return t === "zh" ? vs : ks;
  const n = mi(e.providerId, t);
  return n ? t === "zh" ? aa(n) : n : null;
}
function Fc(e) {
  return !e || e.providerId === void 0 || e.providerId === "apple_passwords";
}
function o0(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "现有通行密钥" : "your existing passkey";
  const i = mi(e.providerId, t);
  if (i) return i;
  if (!oa(e.createdAt))
    return t === "zh" ? "现有通行密钥" : "your existing passkey";
  const o = Ju(e.createdAt, t, r);
  return t === "zh" ? `${Rd(e, n, t) ? `${o} ${Od(e.createdAt, t)} ` : o}建的通行密钥` : Rd(e, n, t) ? `passkey created ${o} at ${Od(e.createdAt, t)}` : `passkey created ${o}`;
}
function a0(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "另一把通行密钥" : "the other passkey";
  const i = mi(e.providerId, t);
  if (i) return t === "zh" ? aa(i) : i;
  const o = o0(e, t, n, r);
  return t === "zh" ? `「${o}」` : `the ${o}`;
}
function aw(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "旧通行密钥" : "the old passkey";
  const i = mi(e.providerId, t);
  return i ? t === "zh" ? `存在${aa(i)}里的那把` : `the passkey in ${i}` : a0(e, t, n, r);
}
function Mp(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "另一把" : "the other passkey";
  const i = mi(e.providerId, t);
  return i ? t === "zh" ? aa(i) : i : oa(e.createdAt) ? t === "zh" ? Rd(e, n, t) ? ` ${Od(e.createdAt, t)} 那把` : aa(`${Ju(e.createdAt, t, r)}那把`) : Rd(e, n, t) ? `the ${Od(e.createdAt, t)} passkey` : `the ${Ju(e.createdAt, t, r)} passkey` : t === "zh" ? "另一把" : "the other passkey";
}
function to(e, t) {
  return Re(`${ee("passkeyTwoKeys.step", { step: e })} · ${t}`);
}
function s0(e, t = {}) {
  if (e.mode === "add") {
    const n = t.uiContext?.firstKey ?? (t.existingProviderId !== void 0 ? { providerId: t.existingProviderId === null ? void 0 : t.existingProviderId } : void 0);
    return {
      title: "passkeyTwoKeys.addTitle",
      subtitle: to(1, e.vaultHost),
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
    const n = ma(), r = t.twoKey ?? !!t.uiContext?.otherKey, i = t.uiContext?.targetKey, o = r ? t.uiContext?.otherKey ?? (t.existingProviderId !== void 0 ? { providerId: t.existingProviderId === null ? void 0 : t.existingProviderId } : void 0) : null, a = r ? Ve("passkeyTwoKeys.replaceStep1ConfirmTwo", {
      otherShort: Mp(o ?? void 0, n, i)
    }) : "passkeyTwoKeys.replaceStep1ConfirmOne";
    return {
      title: "passkeyTwoKeys.replaceTitle",
      subtitle: to(1, e.vaultHost),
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
      subtitle: to(2, e),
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
      subtitle: to(2, e),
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
function BP(e, t = {}) {
  return {
    title: "passkeyTwoKeys.revokeTitle",
    subtitle: Re(e),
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
function ef(e, t = {}) {
  return e.mode === "add" ? {
    title: "passkeyTwoKeys.addStep3Title",
    subtitle: to(3, e.vaultHost),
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
    subtitle: to(3, e.vaultHost),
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
function sw(e) {
  return {
    title: e.outcome === "unknown" ? "passkeyTwoKeys.expiredUnknownTitle" : "passkeyTwoKeys.expiredTitle",
    subtitle: Re(e.vaultHost),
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
function c0(e) {
  const t = ma(), n = e.failedKey.label && e.failedKey.label.length > 0 ? e.failedKey.label : o0(e.failedKey, t, e.otherKey), r = t === "en" && n.length > 0 ? n.charAt(0).toUpperCase() + n.slice(1) : n, i = e.otherKey.label && e.otherKey.label.length > 0 ? t === "zh" ? aa(e.otherKey.label) : e.otherKey.label : Mp(e.otherKey, t, e.failedKey);
  return {
    title: Ve("passkeyTwoKeys.otherKeyTitle", { failedName: r }),
    subtitle: Re(e.subject),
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
function d0(e) {
  return {
    title: e.only ? "passkeyTwoKeys.noneOpenOnlyTitle" : "passkeyTwoKeys.noneOpenTitle",
    subtitle: Re(e.subject),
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
function KP(e, t) {
  return e === "add" || e === "replace" ? {
    title: e === "add" ? "passkeyTwoKeys.addStep2Title" : "passkeyTwoKeys.replaceStep2Title",
    subtitle: t ? to(2, t) : Ve("passkeyTwoKeys.step", { step: 2 }),
    status: "passkeyRotate.tap2Waiting"
  } : {
    title: "passkeyRotate.tap2Title",
    subtitle: "passkeyRotate.tap2Step",
    status: "passkeyRotate.tap2Waiting"
  };
}
function xc(e, t, n) {
  const r = document.createElement("div");
  r.className = "compact-fact-row";
  const i = document.createElement("dt");
  i.className = "compact-fact-label", ue(i, t);
  const o = document.createElement("dd");
  o.className = "raw" in n && n.mono ? "compact-fact-value compact-fact-mono" : "compact-fact-value", "raw" in n ? $e(o, n.raw) : ue(o, n.key, n.params), r.append(i, o), e.append(r);
}
function He(e, t) {
  const n = document.createElement("p");
  return t && (n.className = t), "raw" in e ? $e(n, e.raw) : ue(n, e.key, e.params), n;
}
function cw(e, t) {
  const n = document.createElement("details");
  n.className = "pk-two-details", t && (n.open = !0);
  const r = document.createElement("summary");
  ue(r, "passkeyTwoKeys.otherPlacesSummary");
  const i = document.createElement("ul"), o = document.createElement("li"), a = document.createElement("span");
  a.className = "pk-two-details-lead", ue(a, "passkeyTwoKeys.otherPlacesHardwareLead");
  const s = document.createElement("span");
  ue(s, "passkeyTwoKeys.otherPlacesHardwareNote"), o.append(a, s);
  const c = document.createElement("li"), d = document.createElement("span");
  d.className = "pk-two-details-lead", ue(d, "passkeyTwoKeys.otherPlacesOtherLead");
  const l = document.createElement("span");
  ue(l, "passkeyTwoKeys.otherPlacesOtherNote"), c.append(d, l), i.append(o, c), n.append(r, i), e.append(n);
}
function dw(e, t, n) {
  const r = ma(), i = Bd(t, r);
  if (Fc(t)) {
    e.append(
      He({
        key: n ? "passkeyTwoKeys.putElsewhereApplePhone" : "passkeyTwoKeys.putElsewhereAppleDesktop"
      })
    );
    return;
  }
  if (i) {
    e.append(He({ key: "passkeyTwoKeys.putElsewhereOther", params: { taken: i.trimEnd() } }));
    return;
  }
  e.append(He({ key: "passkeyTwoKeys.putElsewhereUnknown" }));
}
function lw(e, t, n) {
  const r = ma(), i = Bd(n.stays, r), o = document.createElement("p");
  if (o.className = "pk-two-alert", o.setAttribute("role", "alert"), t === "held") {
    ue(o, "passkeyTwoKeys.refusedHeld"), e.append(o);
    return;
  }
  if (t === "unsupported") {
    ue(o, "passkeyTwoKeys.refusedUnsupported"), e.append(o), e.append(He({ key: "passkeyTwoKeys.refusedUnsupportedAside" }, "pk-two-aside"));
    return;
  }
  if (t === "legacy-apple-unconfirmed") {
    const s = r === "zh" ? vs : ks;
    ue(
      o,
      n.mode === "add" ? "passkeyTwoKeys.legacyAppleErrorAdd" : "passkeyTwoKeys.legacyAppleErrorReplace"
    ), e.append(o), e.append(He({ key: "passkeyTwoKeys.refusedLeftBehind", params: { place: s } }, "pk-two-aside"));
    return;
  }
  const a = i ?? (r === "zh" ? vs : ks);
  ue(
    o,
    n.mode === "add" ? "passkeyTwoKeys.refusedSamePlaceAdd" : "passkeyTwoKeys.refusedSamePlaceReplace",
    { taken: a }
  ), e.append(o), e.append(
    He({ key: "passkeyTwoKeys.refusedLeftBehind", params: { place: a.trimStart() } }, "pk-two-aside")
  );
}
function uw(e, t) {
  const n = document.createElement("div");
  n.className = "pk-two-busy", n.setAttribute("role", "status");
  const r = document.createElement("span");
  r.className = "pk-two-spinner", r.setAttribute("aria-hidden", "true");
  const i = document.createElement("span");
  ue(i, t), n.append(r, i), e.append(n);
}
function Io(e, t) {
  if ($e(e, ""), t.stage === "authorize" || t.stage === "create" || t.stage === "verify") {
    const i = document.createElement("dl");
    i.className = "compact-facts", xc(i, "passkeyRotate.vault", { raw: t.vaultHost, mono: !0 }), t.stage === "authorize" ? xc(i, "passkeyRotate.tap1ProtectedItems", {
      key: t.protectedCount === 1 ? "passkeyRotate.tap1ProtectedCountOne" : "passkeyRotate.tap1ProtectedCountMany",
      params: { count: t.protectedCount }
    }) : t.stage === "create" ? xc(i, "passkeyRotate.tap2OldPasskey", {
      key: "passkeyRotate.tap2OldPasskeyValue"
    }) : xc(i, "passkeyRotate.tap3AfterVerify", {
      key: "passkeyRotate.tap3AfterVerifyValue"
    }), e.append(i);
    return;
  }
  const n = document.createElement("div");
  n.className = "pk-two-body";
  const r = ma();
  if (t.stage === "two-keys-add-step1") {
    n.append(He({ key: "passkeyTwoKeys.addStep1Body" }));
    const i = Bd(t.firstKey, r), o = Fc(t.firstKey);
    if (i) {
      const a = o ? r === "zh" ? " 1Password " : "1Password" : r === "zh" ? vs : ks;
      n.append(He({ key: "passkeyTwoKeys.addStep1Separate", params: { suggested: a, taken: i } }));
    } else
      n.append(He({ key: "passkeyTwoKeys.addStep1SeparateUnknown" }));
    o && cw(n, t.placesOpen), e.append(n);
    return;
  }
  if (t.stage === "two-keys-add-step2") {
    dw(n, t.firstKey, t.phone), Fc(t.firstKey) && cw(n, t.placesOpen), t.refusal && lw(n, t.refusal, { mode: "add", stays: t.firstKey }), e.append(n);
    return;
  }
  if (t.stage === "two-keys-add-step3") {
    const i = mi(t.newProviderId, r);
    if (n.append(
      He(i ? { key: "passkeyTwoKeys.addStep3BodyPlace", params: { place: i } } : { key: "passkeyTwoKeys.addStep3Body" })
    ), t.failed) {
      const o = document.createElement("p");
      o.className = "pk-two-alert", o.setAttribute("role", "alert"), ue(o, "passkeyTwoKeys.addStep3Failed"), n.append(o);
    }
    e.append(n);
    return;
  }
  if (t.stage === "two-keys-replace-step1") {
    const i = aw(t.targetKey, r, t.otherKey);
    if (n.append(He({ key: "passkeyTwoKeys.replaceStep1Lead", params: { oldKey: i } }, "pk-two-lead")), t.twoKey) {
      const o = Mp(t.otherKey ?? void 0, r, t.targetKey).trim();
      n.append(He({ key: "passkeyTwoKeys.replaceStep1BodyTwo", params: { otherShort: o } }));
    } else
      n.append(He({ key: "passkeyTwoKeys.replaceStep1BodyOne" }));
    n.append(He({ key: "passkeyTwoKeys.replaceStep1BackupNote" })), e.append(n);
    return;
  }
  if (t.stage === "two-keys-replace-step2") {
    if (!t.twoKey)
      n.append(He({ key: "passkeyTwoKeys.replaceStep2OnlyWhere" }));
    else {
      const i = Bd(t.otherKey ?? void 0, r);
      i && !Fc(t.otherKey ?? void 0) ? n.append(He({ key: "passkeyTwoKeys.replaceStep2OtherWhere", params: { taken: i } })) : dw(n, t.otherKey ?? void 0, t.phone);
    }
    t.refusal && lw(n, t.refusal, { mode: "replace", stays: t.otherKey ?? void 0 }), e.append(n);
    return;
  }
  if (t.stage === "two-keys-revoke") {
    const i = aw(t.targetKey, r, t.otherKey), o = a0(t.otherKey, r, t.targetKey);
    n.append(He({ key: "passkeyTwoKeys.revokeLead", params: { oldKey: i } }, "pk-two-lead")), n.append(He({ key: "passkeyTwoKeys.revokeBody", params: { otherKey: o } })), e.append(n);
    return;
  }
  if (t.stage === "two-keys-replace-step3") {
    if (n.append(He({ key: "passkeyTwoKeys.replaceStep3Body" })), t.failed) {
      const i = document.createElement("p");
      i.className = "pk-two-alert", i.setAttribute("role", "alert"), ue(i, "passkeyTwoKeys.addStep3Failed"), n.append(i);
    }
    e.append(n);
    return;
  }
  if (t.stage === "two-keys-preparing") {
    uw(n, "passkeyTwoKeys.preparingBusy"), e.append(n);
    return;
  }
  if (t.stage === "two-keys-reencrypting") {
    uw(n, "passkeyTwoKeys.reencryptingBusy"), e.append(n);
    return;
  }
  if (t.stage === "two-keys-expired") {
    t.outcome === "unknown" ? n.append(
      He({
        key: t.flow === "add" ? "passkeyTwoKeys.expiredUnknownBodyAdd" : "passkeyTwoKeys.expiredUnknownBodyReplace"
      })
    ) : (n.append(He({ key: "passkeyTwoKeys.expiredBody" })), t.outcome === "unchanged-made" && n.append(He({ key: "passkeyTwoKeys.expiredMadeAside" }))), e.append(n);
    return;
  }
  if (t.stage === "two-keys-open-with-other") {
    n.append(He({ key: "passkeyTwoKeys.otherKeyBody" })), e.append(n);
    return;
  }
  n.append(He({ key: "passkeyTwoKeys.noneOpenBody" })), n.append(He({ key: "passkeyTwoKeys.noneOpenKeep" }, "pk-two-lead")), e.append(n);
}
let Dp = null, Fp = 0;
function $P(e) {
  Dp = e;
}
function wt() {
  return Date.now() < Fp;
}
function UP() {
  Fp = Date.now() + 150, Dp?.("ui.show");
}
function HP() {
  Fp = 0, Dp?.("ui.hide");
}
function LP() {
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
function l0(e) {
  e.querySelectorAll(".dynamic").forEach((t) => t.remove());
}
function Re(e) {
  return { text: e };
}
function Ve(e, t) {
  return { key: e, params: t };
}
function ie(e, t) {
  if (typeof t == "string") {
    ue(e, t);
    return;
  }
  if ("text" in t) {
    $e(e, t.text);
    return;
  }
  ue(e, t.key, t.params);
}
function gn(e, t, n) {
  const r = LP();
  return document.body.classList.add("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm"), UP(), r.card.classList.remove("confirm-card"), r.card.classList.remove("compact-card"), ie(r.title, e), ie(r.subtitle, t), n ? ie(r.body, n) : $e(r.body, ""), l0(r.card), r;
}
function gl() {
  document.body.classList.remove("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm");
  const e = document.getElementById("page")?.querySelector(".card");
  e && (e.classList.remove("confirm-card"), e.classList.remove("compact-card"), l0(e)), HP();
}
function pe(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic"), (e.querySelector(".card-scroll") ?? e).append(t);
}
function fw(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic");
  const n = e.querySelector(".card-footer");
  if (!n) throw new Error("sandbox confirmation footer is unavailable");
  n.append(t);
}
function zP(e) {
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
function u0(e) {
  const t = document.createElement("div");
  t.className = "confirmation-details";
  for (const n of e.rows) {
    const r = document.createElement("div");
    r.className = "detail-row";
    const i = document.createElement("span");
    i.className = "detail-label", ie(i, n.label), r.append(i, zP(n)), t.append(r);
  }
  return t;
}
function NP(e, t, n) {
  if ($e(e, ""), e.append(u0(t)), n) {
    const r = document.createElement("p");
    r.className = "confirmation-note", ie(r, n), e.append(r);
  }
}
function St(e) {
  const t = document.createElement("button");
  return t.type = "button", t.className = "action dynamic", ie(t, e), t;
}
function Kd(e = Re("")) {
  const t = document.createElement("p");
  return t.className = "setup-status dynamic", ie(t, e), t;
}
let _c = null;
const tf = /* @__PURE__ */ new Set();
function MP(e) {
  return tf.add(e), () => tf.delete(e);
}
function f0() {
  return new Error("operation-superseded");
}
function DP(e) {
  const t = e.reason;
  return t instanceof Error ? t : f0();
}
function Et(e, t = {}) {
  for (const r of tf) r(t);
  _c?.abort(f0());
  const n = new AbortController();
  return _c = n, Promise.resolve().then(() => e(n.signal)).finally(() => {
    _c === n && (_c = null);
  });
}
function Ge(e, t, n, r) {
  const i = gn(e.title, e.subtitle, e.review ? void 0 : e.body);
  document.body.classList.add("confirming"), i.card.classList.add("confirm-card"), e.compact && (document.body.classList.add("compact-confirm"), i.card.classList.add("compact-card")), e.standardReveal ? NI(i.body, e.standardReveal) : e.standardUpgrade ? MI(i.body, e.standardUpgrade) : e.standardUpgradeKey ? TP(i.body, e.standardUpgradeKey) : e.passkeyRotate ? Io(i.body, e.passkeyRotate) : e.policyDowngrade ? OI(i.body, e.policyDowngrade) : e.review ? HI(i.body, e.review, {
    session: e.reviewSession,
    rows: e.details && u0(e.details)
  }) : e.details && NP(i.body, e.details, e.body);
  const o = St(e.confirmLabel), a = e.hideCancel ? null : St("common.cancel");
  return a && (a.classList.add("secondary"), fw(i.card, a)), fw(i.card, o), o.disabled = !0, new Promise((s, c) => {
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
      y(() => c(DP(t)));
    }, p = (g) => {
      g.key === "Escape" && y(() => c(new Error("operation-cancelled")));
    }, y = (g) => {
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
function $d(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function FP(e) {
  return new Promise((t, n) => {
    const r = () => n($d(e));
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function Jl(e) {
  if (e?.aborted) throw $d(e);
}
async function nf(e) {
  const t = Sp(e.wrapMeta), n = ai(t.wrapMeta);
  let r;
  try {
    const i = await Promise.race([
      ta(n, e.currentRpId, e.abortSignal, e.preferredCredentialId).then(
        (o) => {
          if (e.abortSignal?.aborted)
            throw o.prfOutput.fill(0), $d(e.abortSignal);
          return o;
        },
        (o) => {
          throw e.abortSignal?.aborted ? $d(e.abortSignal) : o;
        }
      ),
      ...e.abortSignal ? [FP(e.abortSignal)] : []
    ]);
    return r = i.prfOutput, await Hs({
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
async function Hs(e) {
  const t = Sp(e.wrapMeta);
  let n;
  try {
    Jl(e.abortSignal);
    const r = await ps(t.wrapMeta, {
      kind: "passkey",
      prfOutput: e.assertion.prfOutput,
      prfSalt: e.assertion.prfSalt,
      ...e.assertion.credentialId ? { credentialId: e.assertion.credentialId } : {},
      ...e.assertion.uv !== void 0 ? { uv: e.assertion.uv } : {},
      ...e.assertion.authFlags ? { authFlags: e.assertion.authFlags } : {}
    });
    n = r.vmk, Jl(e.abortSignal);
    const { rootSha256: i, rootUnlockProof: o } = await mE(n, t.wrapMeta);
    Jl(e.abortSignal);
    const a = _v({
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
function jP(e) {
  if (typeof e != "object" || e === null)
    throw new h("invalid_payload", "request payload must be an object");
  return e;
}
function VP(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new h("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function pw(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new h("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function WP(e) {
  const t = jP(e), n = t.kind === "keypair" ? "keypair" : t.kind === "static" ? "static" : null;
  if (!n) throw new h("invalid_payload", "kind must be static or keypair");
  const r = pw(t.name, "name");
  if (t.rootMetadata !== void 0) throw new h("invalid_payload", "seal cannot set vault root metadata");
  const i = VP(t.wrapMeta, "wrapMeta");
  if (n === "static") {
    if (t.curve !== void 0) throw new h("invalid_payload", "static seal cannot carry a curve");
    if (t.inputMode !== "parent-value")
      throw new h("invalid_payload", "static seal inputMode must be parent-value");
    return {
      name: r,
      kind: "static",
      inputMode: "parent-value",
      value: pw(t.value, "value"),
      wrapMeta: i
    };
  }
  if (t.inputMode !== void 0)
    throw new h("invalid_payload", "keypair seal is generate-only and does not accept inputMode");
  if (t.value !== void 0)
    throw new h("invalid_payload", "keypair seal cannot accept parent-provided private key material");
  let o;
  try {
    o = Pr(t.curve);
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
const qP = "1.2.3";
let hn = class rf extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof rf ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof rf && n.cause.docsPath || n.docsPath, o = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...i ? [`Docs: https://abitype.dev${i}`] : [],
      ...r ? [`Details: ${r}`] : [],
      `Version: abitype@${qP}`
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
function Tr(e, t) {
  return e.exec(t)?.groups;
}
const p0 = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, h0 = /^u?int(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/, y0 = /^\(.+?\).*?$/, hw = /^tuple(?<array>(\[(\d*)\])*)$/;
function of(e) {
  let t = e.type;
  if (hw.test(e.type) && "components" in e) {
    t = "(";
    const n = e.components.length;
    for (let i = 0; i < n; i++) {
      const o = e.components[i];
      t += of(o), i < n - 1 && (t += ", ");
    }
    const r = Tr(hw, e.type);
    return t += `)${r?.array || ""}`, of({
      ...e,
      type: t
    });
  }
  return "indexed" in e && e.indexed && (t = `${t} indexed`), e.name ? `${t} ${e.name}` : t;
}
function Ea(e) {
  let t = "";
  const n = e.length;
  for (let r = 0; r < n; r++) {
    const i = e[r];
    t += of(i), r !== n - 1 && (t += ", ");
  }
  return t;
}
function GP(e) {
  return e.type === "function" ? `function ${e.name}(${Ea(e.inputs)})${e.stateMutability && e.stateMutability !== "nonpayable" ? ` ${e.stateMutability}` : ""}${e.outputs?.length ? ` returns (${Ea(e.outputs)})` : ""}` : e.type === "event" ? `event ${e.name}(${Ea(e.inputs)})` : e.type === "error" ? `error ${e.name}(${Ea(e.inputs)})` : e.type === "constructor" ? `constructor(${Ea(e.inputs)})${e.stateMutability === "payable" ? " payable" : ""}` : e.type === "fallback" ? `fallback() external${e.stateMutability === "payable" ? " payable" : ""}` : "receive() external payable";
}
const w0 = /^error (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function ZP(e) {
  return w0.test(e);
}
function YP(e) {
  return Tr(w0, e);
}
const g0 = /^event (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function XP(e) {
  return g0.test(e);
}
function JP(e) {
  return Tr(g0, e);
}
const m0 = /^function (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)(?: (?<scope>external|public{1}))?(?: (?<stateMutability>pure|view|nonpayable|payable{1}))?(?: returns\s?\((?<returns>.*?)\))?$/;
function QP(e) {
  return m0.test(e);
}
function eT(e) {
  return Tr(m0, e);
}
const b0 = /^struct (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*) \{(?<properties>.*?)\}$/;
function v0(e) {
  return b0.test(e);
}
function tT(e) {
  return Tr(b0, e);
}
const k0 = /^constructor\((?<parameters>.*?)\)(?:\s(?<stateMutability>payable{1}))?$/;
function nT(e) {
  return k0.test(e);
}
function rT(e) {
  return Tr(k0, e);
}
const x0 = /^fallback\(\) external(?:\s(?<stateMutability>payable{1}))?$/;
function iT(e) {
  return x0.test(e);
}
function oT(e) {
  return Tr(x0, e);
}
const aT = /^receive\(\) external payable$/;
function sT(e) {
  return aT.test(e);
}
const cT = /* @__PURE__ */ new Set(["indexed"]), af = /* @__PURE__ */ new Set([
  "calldata",
  "memory",
  "storage"
]);
class dT extends hn {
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
class lT extends hn {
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
class uT extends hn {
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
class fT extends hn {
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
class pT extends hn {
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
class hT extends hn {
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
class yT extends hn {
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
class ba extends hn {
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
class wT extends hn {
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
class gT extends hn {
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
class mT extends hn {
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
class bT extends hn {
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
function vT(e, t, n) {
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
function kT(e, t = {}) {
  if (QP(e))
    return xT(e, t);
  if (XP(e))
    return _T(e, t);
  if (ZP(e))
    return ST(e, t);
  if (nT(e))
    return AT(e, t);
  if (iT(e))
    return ET(e);
  if (sT(e))
    return {
      type: "receive",
      stateMutability: "payable"
    };
  throw new wT({ signature: e });
}
function xT(e, t = {}) {
  const n = eT(e);
  if (!n)
    throw new ba({ signature: e, type: "function" });
  const r = xn(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(no(r[s], {
      modifiers: af,
      structs: t,
      type: "function"
    }));
  const a = [];
  if (n.returns) {
    const s = xn(n.returns), c = s.length;
    for (let d = 0; d < c; d++)
      a.push(no(s[d], {
        modifiers: af,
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
function _T(e, t = {}) {
  const n = JP(e);
  if (!n)
    throw new ba({ signature: e, type: "event" });
  const r = xn(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(no(r[a], {
      modifiers: cT,
      structs: t,
      type: "event"
    }));
  return { name: n.name, type: "event", inputs: i };
}
function ST(e, t = {}) {
  const n = YP(e);
  if (!n)
    throw new ba({ signature: e, type: "error" });
  const r = xn(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(no(r[a], { structs: t, type: "error" }));
  return { name: n.name, type: "error", inputs: i };
}
function AT(e, t = {}) {
  const n = rT(e);
  if (!n)
    throw new ba({ signature: e, type: "constructor" });
  const r = xn(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(no(r[a], { structs: t, type: "constructor" }));
  return {
    type: "constructor",
    stateMutability: n.stateMutability ?? "nonpayable",
    inputs: i
  };
}
function ET(e) {
  const t = oT(e);
  if (!t)
    throw new ba({ signature: e, type: "fallback" });
  return {
    type: "fallback",
    stateMutability: t.stateMutability ?? "nonpayable"
  };
}
const IT = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*(?:\spayable)?)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, PT = /^\((?<type>.+?)\)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, TT = /^u?int$/;
function no(e, t) {
  const n = vT(e, t?.type, t?.structs);
  if (Ql.has(n))
    return Ql.get(n);
  const r = y0.test(e), i = Tr(r ? PT : IT, e);
  if (!i)
    throw new uT({ param: e });
  if (i.name && OT(i.name))
    throw new fT({ param: e, name: i.name });
  const o = i.name ? { name: i.name } : {}, a = i.modifier === "indexed" ? { indexed: !0 } : {}, s = t?.structs ?? {};
  let c, d = {};
  if (r) {
    c = "tuple";
    const u = xn(i.type), f = [], p = u.length;
    for (let y = 0; y < p; y++)
      f.push(no(u[y], { structs: s }));
    d = { components: f };
  } else if (i.type in s)
    c = "tuple", d = { components: s[i.type] };
  else if (TT.test(i.type))
    c = `${i.type}256`;
  else if (i.type === "address payable")
    c = "address";
  else if (c = i.type, t?.type !== "struct" && !_0(c))
    throw new lT({ type: c });
  if (i.modifier) {
    if (!t?.modifiers?.has?.(i.modifier))
      throw new pT({
        param: e,
        type: t?.type,
        modifier: i.modifier
      });
    if (af.has(i.modifier) && !RT(c, !!i.array))
      throw new hT({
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
function xn(e, t = [], n = "", r = 0) {
  const i = e.trim().length;
  for (let o = 0; o < i; o++) {
    const a = e[o], s = e.slice(o + 1);
    switch (a) {
      case ",":
        return r === 0 ? xn(s, [...t, n.trim()]) : xn(s, t, `${n}${a}`, r);
      case "(":
        return xn(s, t, `${n}${a}`, r + 1);
      case ")":
        return xn(s, t, `${n}${a}`, r - 1);
      default:
        return xn(s, t, `${n}${a}`, r);
    }
  }
  if (n === "")
    return t;
  if (r !== 0)
    throw new bT({ current: n, depth: r });
  return t.push(n.trim()), t;
}
function _0(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || p0.test(e) || h0.test(e);
}
const CT = /^(?:after|alias|anonymous|apply|auto|byte|calldata|case|catch|constant|copyof|default|defined|error|event|external|false|final|function|immutable|implements|in|indexed|inline|internal|let|mapping|match|memory|mutable|null|of|override|partial|private|promise|public|pure|reference|relocatable|return|returns|sizeof|static|storage|struct|super|supports|switch|this|true|try|typedef|typeof|var|view|virtual)$/;
function OT(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || e === "tuple" || p0.test(e) || h0.test(e) || CT.test(e);
}
function RT(e, t) {
  return t || e === "bytes" || e === "string" || e === "tuple";
}
function BT(e) {
  const t = {}, n = e.length;
  for (let a = 0; a < n; a++) {
    const s = e[a];
    if (!v0(s))
      continue;
    const c = tT(s);
    if (!c)
      throw new ba({ signature: s, type: "struct" });
    const d = c.properties.split(";"), l = [], u = d.length;
    for (let f = 0; f < u; f++) {
      const y = d[f].trim();
      if (!y)
        continue;
      const g = no(y, {
        type: "struct"
      });
      l.push(g);
    }
    if (!l.length)
      throw new gT({ signature: s });
    t[c.name] = l;
  }
  const r = {}, i = Object.entries(t), o = i.length;
  for (let a = 0; a < o; a++) {
    const [s, c] = i[a];
    r[s] = S0(c, t);
  }
  return r;
}
const KT = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*)(?<array>(?:\[\d*?\])+?)?$/;
function S0(e = [], t = {}, n = /* @__PURE__ */ new Set()) {
  const r = [], i = e.length;
  for (let o = 0; o < i; o++) {
    const a = e[o];
    if (y0.test(a.type))
      r.push(a);
    else {
      const c = Tr(KT, a.type);
      if (!c?.type)
        throw new yT({ abiParameter: a });
      const { array: d, type: l } = c;
      if (l in t) {
        if (n.has(l))
          throw new mT({ type: l });
        r.push({
          ...a,
          type: `tuple${d ?? ""}`,
          components: S0(t[l], t, /* @__PURE__ */ new Set([...n, l]))
        });
      } else if (_0(l))
        r.push(a);
      else
        throw new dT({ type: l });
    }
  }
  return r;
}
function $T(e) {
  const t = BT(e), n = [], r = e.length;
  for (let i = 0; i < r; i++) {
    const o = e[i];
    v0(o) || n.push(kT(o, t));
  }
  return n;
}
function A0(e, { includeName: t = !1 } = {}) {
  return e ? e.map((n) => UT(n, { includeName: t })).join(t ? ", " : ",") : "";
}
function UT(e, { includeName: t }) {
  return e.type.startsWith("tuple") ? `(${A0(e.components, { includeName: t })})${e.type.slice(5)}` : e.type + (t && e.name ? ` ${e.name}` : "");
}
function Ls(e, { strict: t = !0 } = {}) {
  return !e || typeof e != "string" ? !1 : t ? /^0x[0-9a-fA-F]*$/.test(e) : e.startsWith("0x");
}
function it(e) {
  return Ls(e, { strict: !1 }) ? Math.ceil((e.length - 2) / 2) : e.length;
}
const E0 = "2.54.6";
let eu = {
  getDocsUrl: ({ docsBaseUrl: e, docsPath: t = "", docsSlug: n }) => t ? `${e ?? "https://viem.sh"}${t}${n ? `#${n}` : ""}` : void 0,
  version: `viem@${E0}`
};
class fe extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof fe ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof fe && n.cause.docsPath || n.docsPath, o = eu.getDocsUrl?.({ ...n, docsPath: i }), a = [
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
    }), this.details = r, this.docsPath = i, this.metaMessages = n.metaMessages, this.name = n.name ?? this.name, this.shortMessage = t, this.version = E0;
  }
  walk(t) {
    return I0(this, t);
  }
}
function I0(e, t) {
  return t?.(e) ? e : e && typeof e == "object" && "cause" in e && e.cause !== void 0 ? I0(e.cause, t) : t ? null : e;
}
class HT extends fe {
  constructor({ data: t, params: n, size: r }) {
    super([`Data size of ${r} bytes is too small for given parameters.`].join(`
`), {
      metaMessages: [
        `Params: (${A0(n, { includeName: !0 })})`,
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
class LT extends fe {
  constructor({ cause: t } = {}) {
    super('Cannot decode zero data ("0x") with ABI parameters.', {
      name: "AbiDecodingZeroDataError",
      cause: t
    });
  }
}
class zT extends fe {
  constructor({ expectedLength: t, givenLength: n, type: r }) {
    super([
      `ABI encoding array length mismatch for type ${r}.`,
      `Expected length: ${t}`,
      `Given length: ${n}`
    ].join(`
`), { name: "AbiEncodingArrayLengthMismatchError" });
  }
}
class NT extends fe {
  constructor({ expectedSize: t, value: n }) {
    super(`Size of bytes "${n}" (bytes${it(n)}) does not match expected size (bytes${t}).`, { name: "AbiEncodingBytesSizeMismatchError" });
  }
}
class MT extends fe {
  constructor({ expectedLength: t, givenLength: n }) {
    super([
      "ABI encoding params/values length mismatch.",
      `Expected length (params): ${t}`,
      `Given length (values): ${n}`
    ].join(`
`), { name: "AbiEncodingLengthMismatchError" });
  }
}
class DT extends fe {
  constructor({ expectedSize: t, givenSize: n }) {
    super(`Expected bytes${t}, got bytes${n}.`, {
      name: "BytesSizeMismatchError"
    });
  }
}
class FT extends fe {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid encoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiEncodingType" });
  }
}
class jT extends fe {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid decoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiDecodingType" });
  }
}
class VT extends fe {
  constructor(t) {
    super([`Value "${t}" is not a valid array.`].join(`
`), {
      name: "InvalidArrayError"
    });
  }
}
class P0 extends fe {
  constructor({ offset: t, position: n, size: r }) {
    super(`Slice ${n === "start" ? "starting" : "ending"} at offset "${t}" is out-of-bounds (size: ${r}).`, { name: "SliceOffsetOutOfBoundsError" });
  }
}
class T0 extends fe {
  constructor({ size: t, targetSize: n, type: r }) {
    super(`${r.charAt(0).toUpperCase()}${r.slice(1).toLowerCase()} size (${t}) exceeds padding size (${n}).`, { name: "SizeExceedsPaddingSizeError" });
  }
}
function va(e, { dir: t, size: n = 32 } = {}) {
  return typeof e == "string" ? li(e, { dir: t, size: n }) : WT(e, { dir: t, size: n });
}
function li(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  const r = e.replace("0x", "");
  if (r.length > n * 2)
    throw new T0({
      size: Math.ceil(r.length / 2),
      targetSize: n,
      type: "hex"
    });
  return `0x${r[t === "right" ? "padEnd" : "padStart"](n * 2, "0")}`;
}
function WT(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  if (e.length > n)
    throw new T0({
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
class jp extends fe {
  constructor({ max: t, min: n, signed: r, size: i, value: o }) {
    super(`Number "${o}" is not in safe ${i ? `${i * 8}-bit ${r ? "signed" : "unsigned"} ` : ""}integer range ${t ? `(${n} to ${t})` : `(above ${n})`}`, { name: "IntegerOutOfRangeError" });
  }
}
class qT extends fe {
  constructor(t) {
    super(`Bytes value "${t}" is not a valid boolean. The bytes array must contain a single byte of either a 0 or 1 value.`, {
      name: "InvalidBytesBooleanError"
    });
  }
}
class GT extends fe {
  constructor({ givenSize: t, maxSize: n }) {
    super(`Size cannot exceed ${n} bytes. Given size: ${t} bytes.`, { name: "SizeOverflowError" });
  }
}
function xs(e, { dir: t = "left" } = {}) {
  let n = typeof e == "string" ? e.replace("0x", "") : e, r = 0;
  for (let i = 0; i < n.length - 1 && n[t === "left" ? i : n.length - i - 1].toString() === "0"; i++)
    r++;
  return n = t === "left" ? n.slice(r) : n.slice(0, n.length - r), typeof e == "string" ? (n.length === 1 && t === "right" && (n = `${n}0`), `0x${n.length % 2 === 1 ? `0${n}` : n}`) : n;
}
function ir(e, { size: t }) {
  if (it(e) > t)
    throw new GT({
      givenSize: it(e),
      maxSize: t
    });
}
function C0(e, t = {}) {
  const { signed: n } = t;
  t.size && ir(e, { size: t.size });
  const r = BigInt(e);
  if (!n)
    return r;
  const i = (e.length - 2) / 2, o = (1n << BigInt(i) * 8n - 1n) - 1n;
  return r <= o ? r : r - BigInt(`0x${"f".padStart(i * 2, "f")}`) - 1n;
}
function Vp(e, t = {}) {
  const n = C0(e, t), r = Number(n);
  if (!Number.isSafeInteger(r))
    throw new jp({
      max: `${Number.MAX_SAFE_INTEGER}`,
      min: `${Number.MIN_SAFE_INTEGER}`,
      signed: t.signed,
      size: t.size,
      value: `${n}n`
    });
  return r;
}
const ZT = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function _s(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? le(e, t) : typeof e == "string" ? R0(e, t) : typeof e == "boolean" ? O0(e, t) : Ft(e, t);
}
function O0(e, t = {}) {
  const n = `0x${Number(e)}`;
  return typeof t.size == "number" ? (ir(n, { size: t.size }), va(n, { size: t.size })) : n;
}
function Ft(e, t = {}) {
  let n = "";
  for (let i = 0; i < e.length; i++)
    n += ZT[e[i]];
  const r = `0x${n}`;
  return typeof t.size == "number" ? (ir(r, { size: t.size }), va(r, { dir: "right", size: t.size })) : r;
}
function le(e, t = {}) {
  const { signed: n, size: r } = t, i = BigInt(e);
  let o;
  r ? n ? o = (1n << BigInt(r) * 8n - 1n) - 1n : o = 2n ** (BigInt(r) * 8n) - 1n : typeof e == "number" && (o = BigInt(Number.MAX_SAFE_INTEGER));
  const a = typeof o == "bigint" && n ? -o - 1n : 0;
  if (o && i > o || i < a) {
    const c = typeof e == "bigint" ? "n" : "";
    throw new jp({
      max: o ? `${o}${c}` : void 0,
      min: `${a}${c}`,
      signed: n,
      size: r,
      value: `${e}${c}`
    });
  }
  const s = `0x${(n && i < 0 ? (1n << BigInt(r * 8)) + BigInt(i) : i).toString(16)}`;
  return r ? va(s, { size: r }) : s;
}
const YT = /* @__PURE__ */ new TextEncoder();
function R0(e, t = {}) {
  const n = YT.encode(e);
  return Ft(n, t);
}
const XT = /* @__PURE__ */ new TextEncoder();
function Wp(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? QT(e, t) : typeof e == "boolean" ? JT(e, t) : Ls(e) ? bi(e, t) : B0(e, t);
}
function JT(e, t = {}) {
  const n = new Uint8Array(1);
  return n[0] = Number(e), typeof t.size == "number" ? (ir(n, { size: t.size }), va(n, { size: t.size })) : n;
}
const fr = {
  zero: 48,
  nine: 57,
  A: 65,
  F: 70,
  a: 97,
  f: 102
};
function yw(e) {
  if (e >= fr.zero && e <= fr.nine)
    return e - fr.zero;
  if (e >= fr.A && e <= fr.F)
    return e - (fr.A - 10);
  if (e >= fr.a && e <= fr.f)
    return e - (fr.a - 10);
}
function bi(e, t = {}) {
  let n = e;
  t.size && (ir(n, { size: t.size }), n = va(n, { dir: "right", size: t.size }));
  let r = n.slice(2);
  r.length % 2 && (r = `0${r}`);
  const i = r.length / 2, o = new Uint8Array(i);
  for (let a = 0, s = 0; a < i; a++) {
    const c = yw(r.charCodeAt(s++)), d = yw(r.charCodeAt(s++));
    if (c === void 0 || d === void 0)
      throw new fe(`Invalid byte sequence ("${r[s - 2]}${r[s - 1]}" in "${r}").`);
    o[a] = c * 16 + d;
  }
  return o;
}
function QT(e, t) {
  const n = le(e, t);
  return bi(n);
}
function B0(e, t = {}) {
  const n = XT.encode(e);
  return typeof t.size == "number" ? (ir(n, { size: t.size }), va(n, { dir: "right", size: t.size })) : n;
}
const Sc = /* @__PURE__ */ BigInt(2 ** 32 - 1), ww = /* @__PURE__ */ BigInt(32);
function eC(e, t = !1) {
  return t ? { h: Number(e & Sc), l: Number(e >> ww & Sc) } : { h: Number(e >> ww & Sc) | 0, l: Number(e & Sc) | 0 };
}
function tC(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: a, l: s } = eC(e[o], t);
    [r[o], i[o]] = [a, s];
  }
  return [r, i];
}
const nC = (e, t, n) => e << n | t >>> 32 - n, rC = (e, t, n) => t << n | e >>> 32 - n, iC = (e, t, n) => t << n - 32 | e >>> 64 - n, oC = (e, t, n) => e << n - 32 | t >>> 64 - n;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function aC(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function gw(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function Ss(e, ...t) {
  if (!aC(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Ud(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function K0(e, t) {
  Ss(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function sC(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function As(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function tu(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Un(e, t) {
  return e << 32 - t | e >>> t;
}
const cC = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function dC(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function lC(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = dC(e[t]);
  return e;
}
const mw = cC ? (e) => e : lC;
function uC(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function qp(e) {
  return typeof e == "string" && (e = uC(e)), Ss(e), e;
}
class $0 {
}
function U0(e) {
  const t = (r) => e().update(qp(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
const fC = BigInt(0), Ia = BigInt(1), pC = BigInt(2), hC = BigInt(7), yC = BigInt(256), wC = BigInt(113), H0 = [], L0 = [], z0 = [];
for (let e = 0, t = Ia, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], H0.push(2 * (5 * r + n)), L0.push((e + 1) * (e + 2) / 2 % 64);
  let i = fC;
  for (let o = 0; o < 7; o++)
    t = (t << Ia ^ (t >> hC) * wC) % yC, t & pC && (i ^= Ia << (Ia << /* @__PURE__ */ BigInt(o)) - Ia);
  z0.push(i);
}
const N0 = tC(z0, !0), gC = N0[0], mC = N0[1], bw = (e, t, n) => n > 32 ? iC(e, t, n) : nC(e, t, n), vw = (e, t, n) => n > 32 ? oC(e, t, n) : rC(e, t, n);
function bC(e, t = 24) {
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let a = 0; a < 10; a++)
      n[a] = e[a] ^ e[a + 10] ^ e[a + 20] ^ e[a + 30] ^ e[a + 40];
    for (let a = 0; a < 10; a += 2) {
      const s = (a + 8) % 10, c = (a + 2) % 10, d = n[c], l = n[c + 1], u = bw(d, l, 1) ^ n[s], f = vw(d, l, 1) ^ n[s + 1];
      for (let p = 0; p < 50; p += 10)
        e[a + p] ^= u, e[a + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let a = 0; a < 24; a++) {
      const s = L0[a], c = bw(i, o, s), d = vw(i, o, s), l = H0[a];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let a = 0; a < 50; a += 10) {
      for (let s = 0; s < 10; s++)
        n[s] = e[a + s];
      for (let s = 0; s < 10; s++)
        e[a + s] ^= ~n[(s + 2) % 10] & n[(s + 4) % 10];
    }
    e[0] ^= gC[r], e[1] ^= mC[r];
  }
  As(n);
}
class Gp extends $0 {
  // NOTE: we accept arguments in bytes instead of bits here.
  constructor(t, n, r, i = !1, o = 24) {
    if (super(), this.pos = 0, this.posOut = 0, this.finished = !1, this.destroyed = !1, this.enableXOF = !1, this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.rounds = o, gw(r), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = sC(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    mw(this.state32), bC(this.state32, this.rounds), mw(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    Ud(this), t = qp(t), Ss(t);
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
    Ud(this, !1), Ss(t), this.finish();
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
    return gw(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (K0(t, this), this.finished)
      throw new Error("digest() was already called");
    return this.writeInto(t), this.destroy(), t;
  }
  digest() {
    return this.digestInto(new Uint8Array(this.outputLen));
  }
  destroy() {
    this.destroyed = !0, As(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: a } = this;
    return t || (t = new Gp(n, r, i, a, o)), t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = a, t.destroyed = this.destroyed, t;
  }
}
const vC = (e, t, n) => U0(() => new Gp(t, e, n)), kC = vC(1, 136, 256 / 8);
function jn(e, t) {
  const n = t || "hex", r = kC(Ls(e, { strict: !1 }) ? Wp(e) : e);
  return n === "bytes" ? r : _s(r);
}
const xC = (e) => jn(Wp(e));
function _C(e) {
  return xC(e);
}
function SC(e) {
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
    throw new fe("Unable to normalize signature.");
  return i;
}
const AC = (e) => {
  const t = typeof e == "string" ? e : GP(e);
  return SC(t);
};
function EC(e) {
  return _C(AC(e));
}
class co extends fe {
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
class M0 extends Map {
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
const nu = /* @__PURE__ */ new M0(8192);
function D0(e, t) {
  if (nu.has(`${e}.${t}`))
    return nu.get(`${e}.${t}`);
  const n = e.substring(2).toLowerCase(), r = jn(B0(n), "bytes"), i = n.split("");
  for (let a = 0; a < 40; a += 2)
    r[a >> 1] >> 4 >= 8 && i[a] && (i[a] = i[a].toUpperCase()), (r[a >> 1] & 15) >= 8 && i[a + 1] && (i[a + 1] = i[a + 1].toUpperCase());
  const o = `0x${i.join("")}`;
  return nu.set(`${e}.${t}`, o), o;
}
const IC = /^0x[a-fA-F0-9]{40}$/, ru = /* @__PURE__ */ new M0(8192);
function lo(e, t) {
  const { strict: n = !0 } = t ?? {}, r = `${e}.${n}`;
  if (ru.has(r))
    return ru.get(r);
  const i = IC.test(e) ? e.toLowerCase() === e ? !0 : n ? D0(e) === e : !0 : !1;
  return ru.set(r, i), i;
}
function PC(e) {
  return typeof e[0] == "string" ? Tn(e) : TC(e);
}
function TC(e) {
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
function Zp(e, t, n, { strict: r } = {}) {
  return Ls(e, { strict: !1 }) ? W0(e, t, n, {
    strict: r
  }) : V0(e, t, n, {
    strict: r
  });
}
function F0(e, t) {
  if (typeof t == "number" && t > 0 && t > it(e) - 1)
    throw new P0({
      offset: t,
      position: "start",
      size: it(e)
    });
}
function j0(e, t, n) {
  if (typeof t == "number" && typeof n == "number" && it(e) !== n - t)
    throw new P0({
      offset: n,
      position: "end",
      size: it(e)
    });
}
function V0(e, t, n, { strict: r } = {}) {
  F0(e, t);
  const i = e.slice(t, n);
  return r && j0(i, t, n), i;
}
function W0(e, t, n, { strict: r } = {}) {
  F0(e, t);
  const i = `0x${e.replace("0x", "").slice((t ?? 0) * 2, (n ?? e.length) * 2)}`;
  return r && j0(i, t, n), i;
}
const CC = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, q0 = /^(u?int)(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/;
function Yp(e, t) {
  if (e.length !== t.length)
    throw new MT({
      expectedLength: e.length,
      givenLength: t.length
    });
  const n = OC({
    params: e,
    values: t
  });
  return Jp(n);
}
function OC({ params: e, values: t }) {
  const n = [];
  for (let r = 0; r < e.length; r++)
    n.push(Xp({ param: e[r], value: t[r] }));
  return n;
}
function Xp({ param: e, value: t }) {
  const n = ml(e.type);
  if (n) {
    const [r, i] = n;
    return BC(t, { length: r, param: { ...e, type: i } });
  }
  if (e.type === "tuple")
    return LC(t, {
      param: e
    });
  if (e.type === "address")
    return RC(t);
  if (e.type === "bool")
    return $C(t);
  if (e.type.startsWith("uint") || e.type.startsWith("int")) {
    const r = e.type.startsWith("int"), [, , i = "256"] = q0.exec(e.type) ?? [];
    return UC(t, {
      signed: r,
      size: Number(i)
    });
  }
  if (e.type.startsWith("bytes"))
    return KC(t, { param: e });
  if (e.type === "string")
    return HC(t);
  throw new FT(e.type, {
    docsPath: "/docs/contract/encodeAbiParameters"
  });
}
function Jp(e) {
  let t = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: a, encoded: s } = e[o];
    a ? t += 32 : t += it(s);
  }
  const n = [], r = [];
  let i = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: a, encoded: s } = e[o];
    a ? (n.push(le(t + i, { size: 32 })), r.push(s), i += it(s)) : n.push(s);
  }
  return Tn([...n, ...r]);
}
function RC(e) {
  if (!lo(e))
    throw new co({ address: e });
  return { dynamic: !1, encoded: li(e.toLowerCase()) };
}
function BC(e, { length: t, param: n }) {
  const r = t === null;
  if (!Array.isArray(e))
    throw new VT(e);
  if (!r && e.length !== t)
    throw new zT({
      expectedLength: t,
      givenLength: e.length,
      type: `${n.type}[${t}]`
    });
  let i = e.length === 0 && sf(n);
  const o = [];
  for (let a = 0; a < e.length; a++) {
    const s = Xp({ param: n, value: e[a] });
    s.dynamic && (i = !0), o.push(s);
  }
  if (r || i) {
    const a = Jp(o);
    if (r) {
      const s = le(o.length, { size: 32 });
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
function KC(e, { param: t }) {
  const [, n] = t.type.split("bytes"), r = it(e);
  if (!n) {
    let i = e;
    return r % 32 !== 0 && (i = li(i, {
      dir: "right",
      size: Math.ceil((e.length - 2) / 2 / 32) * 32
    })), {
      dynamic: !0,
      encoded: Tn([
        li(le(r, { size: 32 })),
        i
      ])
    };
  }
  if (r !== Number.parseInt(n, 10))
    throw new NT({
      expectedSize: Number.parseInt(n, 10),
      value: e
    });
  return { dynamic: !1, encoded: li(e, { dir: "right" }) };
}
function $C(e) {
  if (typeof e != "boolean")
    throw new fe(`Invalid boolean value: "${e}" (type: ${typeof e}). Expected: \`true\` or \`false\`.`);
  return { dynamic: !1, encoded: li(O0(e)) };
}
function UC(e, { signed: t, size: n = 256 }) {
  if (typeof n == "number") {
    const r = 2n ** (BigInt(n) - (t ? 1n : 0n)) - 1n, i = t ? -r - 1n : 0n;
    if (e > r || e < i)
      throw new jp({
        max: r.toString(),
        min: i.toString(),
        signed: t,
        size: n / 8,
        value: e.toString()
      });
  }
  return {
    dynamic: !1,
    encoded: le(e, {
      size: 32,
      signed: t
    })
  };
}
function HC(e) {
  const t = R0(e), n = Math.ceil(it(t) / 32), r = [];
  for (let i = 0; i < n; i++)
    r.push(li(Zp(t, i * 32, (i + 1) * 32), {
      dir: "right"
    }));
  return {
    dynamic: !0,
    encoded: Tn([
      li(le(it(t), { size: 32 })),
      ...r
    ])
  };
}
function LC(e, { param: t }) {
  let n = !1;
  const r = [];
  for (let i = 0; i < t.components.length; i++) {
    const o = t.components[i], a = Array.isArray(e) ? i : o.name, s = Xp({
      param: o,
      value: e[a]
    });
    r.push(s), s.dynamic && (n = !0);
  }
  return {
    dynamic: n,
    encoded: n ? Jp(r) : Tn(r.map(({ encoded: i }) => i))
  };
}
function ml(e) {
  const t = e.match(/^(.*)\[(\d+)?\]$/);
  return t ? (
    // Return `null` if the array is dynamic.
    [t[2] ? Number(t[2]) : null, t[1]]
  ) : void 0;
}
function sf(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components.some(sf);
  const n = ml(t);
  return n ? sf({ ...e, type: n[1] }) : !1;
}
const zC = (e) => Zp(EC(e), 0, 4);
class kw extends fe {
  constructor({ offset: t }) {
    super(`Offset \`${t}\` cannot be negative.`, {
      name: "NegativeOffsetError"
    });
  }
}
class NC extends fe {
  constructor({ length: t, position: n }) {
    super(`Position \`${n}\` is out of bounds (\`0 < position < ${t}\`).`, { name: "PositionOutOfBoundsError" });
  }
}
class MC extends fe {
  constructor({ count: t, limit: n }) {
    super(`Recursive read limit of \`${n}\` exceeded (recursive read count: \`${t}\`).`, { name: "RecursiveReadLimitExceededError" });
  }
}
const DC = {
  bytes: new Uint8Array(),
  dataView: new DataView(new ArrayBuffer(0)),
  position: 0,
  positionReadCount: /* @__PURE__ */ new Map(),
  recursiveReadCount: 0,
  recursiveReadLimit: Number.POSITIVE_INFINITY,
  assertReadLimit() {
    if (this.recursiveReadCount >= this.recursiveReadLimit)
      throw new MC({
        count: this.recursiveReadCount + 1,
        limit: this.recursiveReadLimit
      });
  },
  assertPosition(e) {
    if (e < 0 || e > this.bytes.length - 1)
      throw new NC({
        length: this.bytes.length,
        position: e
      });
  },
  decrementPosition(e) {
    if (e < 0)
      throw new kw({ offset: e });
    const t = this.position - e;
    this.assertPosition(t), this.position = t;
  },
  getReadCount(e) {
    return this.positionReadCount.get(e || this.position) || 0;
  },
  incrementPosition(e) {
    if (e < 0)
      throw new kw({ offset: e });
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
function Qp(e, { recursiveReadLimit: t = 8192 } = {}) {
  const n = Object.create(DC);
  return n.bytes = e, n.dataView = new DataView(e.buffer ?? e, e.byteOffset, e.byteLength), n.positionReadCount = /* @__PURE__ */ new Map(), n.recursiveReadLimit = t, n;
}
function FC(e, t = {}) {
  typeof t.size < "u" && ir(e, { size: t.size });
  const n = Ft(e, t);
  return C0(n, t);
}
function jC(e, t = {}) {
  let n = e;
  if (typeof t.size < "u" && (ir(n, { size: t.size }), n = xs(n)), n.length > 1 || n[0] > 1)
    throw new qT(n);
  return !!n[0];
}
function xr(e, t = {}) {
  typeof t.size < "u" && ir(e, { size: t.size });
  const n = Ft(e, t);
  return Vp(n, t);
}
function VC(e, t = {}) {
  let n = e;
  return typeof t.size < "u" && (ir(n, { size: t.size }), n = xs(n, { dir: "right" })), new TextDecoder().decode(n);
}
function WC(e, t) {
  const n = typeof t == "string" ? bi(t) : t, r = Qp(n);
  if (it(n) === 0 && e.length > 0)
    throw new LT();
  if (it(t) && it(t) < 32)
    throw new HT({
      data: typeof t == "string" ? t : Ft(t),
      params: e,
      size: it(t)
    });
  let i = 0;
  const o = [];
  for (let a = 0; a < e.length; ++a) {
    const s = e[a];
    i < n.length && r.setPosition(i);
    const [c, d] = Lo(r, s, {
      staticPosition: 0
    });
    i += d, o.push(c);
  }
  return o;
}
function Lo(e, t, { staticPosition: n }) {
  const r = ml(t.type);
  if (r) {
    const [i, o] = r;
    return GC(e, { ...t, type: o }, { length: i, staticPosition: n });
  }
  if (t.type === "tuple")
    return JC(e, t, { staticPosition: n });
  if (t.type === "address")
    return qC(e);
  if (t.type === "bool")
    return ZC(e);
  if (t.type.startsWith("bytes"))
    return YC(e, t, { staticPosition: n });
  if (t.type.startsWith("uint") || t.type.startsWith("int"))
    return XC(e, t);
  if (t.type === "string")
    return QC(e, { staticPosition: n });
  throw new jT(t.type, {
    docsPath: "/docs/contract/decodeAbiParameters"
  });
}
const xw = 32, cf = 32;
function qC(e) {
  const t = e.readBytes(32);
  return [D0(Ft(V0(t, -20))), 32];
}
function GC(e, t, { length: n, staticPosition: r }) {
  if (n === null) {
    const a = xr(e.readBytes(cf)), s = r + a, c = s + xw;
    e.setPosition(s);
    const d = xr(e.readBytes(xw)), l = Es(t);
    let u = 0;
    const f = [];
    for (let p = 0; p < d; ++p) {
      e.setPosition(c + (l ? p * 32 : u));
      const [y, g] = Lo(e, t, {
        staticPosition: c
      });
      u += g, f.push(y), g === 0 && (e.assertReadLimit(), e._touch());
    }
    return e.setPosition(r + 32), [f, 32];
  }
  if (Es(t)) {
    const a = xr(e.readBytes(cf)), s = r + a, c = [];
    for (let d = 0; d < n; ++d) {
      e.setPosition(s + d * 32);
      const [l] = Lo(e, t, {
        staticPosition: s
      });
      c.push(l);
    }
    return e.setPosition(r + 32), [c, 32];
  }
  let i = 0;
  const o = [];
  for (let a = 0; a < n; ++a) {
    const [s, c] = Lo(e, t, {
      staticPosition: r + i
    });
    i += c, o.push(s), c === 0 && (e.assertReadLimit(), e._touch());
  }
  return [o, i];
}
function ZC(e) {
  return [jC(e.readBytes(32), { size: 32 }), 32];
}
function YC(e, t, { staticPosition: n }) {
  const [r, i] = t.type.split("bytes");
  if (!i) {
    const a = xr(e.readBytes(32));
    e.setPosition(n + a);
    const s = xr(e.readBytes(32));
    if (s === 0)
      return e.setPosition(n + 32), ["0x", 32];
    const c = e.readBytes(s);
    return e.setPosition(n + 32), [Ft(c), 32];
  }
  return [Ft(e.readBytes(Number.parseInt(i, 10), 32)), 32];
}
function XC(e, t) {
  const n = t.type.startsWith("int"), r = Number.parseInt(t.type.split("int")[1] || "256", 10), i = e.readBytes(32);
  return [
    r > 48 ? FC(i, { signed: n }) : xr(i, { signed: n }),
    32
  ];
}
function JC(e, t, { staticPosition: n }) {
  const r = t.components.length === 0 || t.components.some(({ name: a }) => !a), i = r ? [] : {};
  let o = 0;
  if (Es(t)) {
    const a = xr(e.readBytes(cf)), s = n + a;
    for (let c = 0; c < t.components.length; ++c) {
      const d = t.components[c];
      e.setPosition(s + o);
      const [l, u] = Lo(e, d, {
        staticPosition: s
      });
      o += u, i[r ? c : d?.name] = l;
    }
    return e.setPosition(n + 32), [i, 32];
  }
  for (let a = 0; a < t.components.length; ++a) {
    const s = t.components[a], [c, d] = Lo(e, s, {
      staticPosition: n
    });
    i[r ? a : s?.name] = c, o += d;
  }
  return [i, o];
}
function QC(e, { staticPosition: t }) {
  const n = xr(e.readBytes(32)), r = t + n;
  e.setPosition(r);
  const i = xr(e.readBytes(32));
  if (i === 0)
    return e.setPosition(t + 32), ["", 32];
  const o = e.readBytes(i, 32), a = VC(xs(o));
  return e.setPosition(t + 32), [a, 32];
}
function Es(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components?.some(Es);
  const n = ml(e.type);
  return !!(n && Es({ ...e, type: n[1] }));
}
const e5 = (e, t, n) => JSON.stringify(e, (r, i) => typeof i == "bigint" ? i.toString() : i, n), t5 = {
  ether: -9,
  wei: 9
};
function n5(e, t) {
  let n = e.toString();
  const r = n.startsWith("-");
  r && (n = n.slice(1)), n = n.padStart(t, "0");
  let [i, o] = [
    n.slice(0, n.length - t),
    n.slice(n.length - t)
  ];
  return o = o.replace(/(0+)$/, ""), `${r ? "-" : ""}${i || "0"}${o ? `.${o}` : ""}`;
}
function df(e, t = "wei") {
  return n5(e, t5[t]);
}
function r5(e) {
  const t = Object.entries(e).map(([r, i]) => i === void 0 || i === !1 ? null : [r, i]).filter(Boolean), n = t.reduce((r, [i]) => Math.max(r, i.length), 0);
  return t.map(([r, i]) => `  ${`${r}:`.padEnd(n + 1)}  ${i}`).join(`
`);
}
class i5 extends fe {
  constructor({ transaction: t }) {
    super("Cannot infer a transaction type from provided transaction.", {
      metaMessages: [
        "Provided Transaction:",
        "{",
        r5(t),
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
class o5 extends fe {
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
class a5 extends fe {
  constructor({ storageKey: t }) {
    super(`Size for storage key "${t}" is invalid. Expected 32 bytes. Got ${Math.floor((t.length - 2) / 2)} bytes.`, { name: "InvalidStorageKeySizeError" });
  }
}
function sa(e, t = "hex") {
  const n = G0(e), r = Qp(new Uint8Array(n.length));
  return n.encode(r), t === "hex" ? Ft(r.bytes) : r.bytes;
}
function G0(e) {
  return Array.isArray(e) ? s5(e.map((t) => G0(t))) : c5(e);
}
function s5(e) {
  const t = e.reduce((i, o) => i + o.length, 0), n = Z0(t);
  return {
    length: t <= 55 ? 1 + t : 1 + n + t,
    encode(i) {
      t <= 55 ? i.pushByte(192 + t) : (i.pushByte(247 + n), n === 1 ? i.pushUint8(t) : n === 2 ? i.pushUint16(t) : n === 3 ? i.pushUint24(t) : i.pushUint32(t));
      for (const { encode: o } of e)
        o(i);
    }
  };
}
function c5(e) {
  const t = typeof e == "string" ? bi(e) : e, n = Z0(t.length);
  return {
    length: t.length === 1 && t[0] < 128 ? 1 : t.length <= 55 ? 1 + t.length : 1 + n + t.length,
    encode(i) {
      t.length === 1 && t[0] < 128 ? i.pushBytes(t) : t.length <= 55 ? (i.pushByte(128 + t.length), i.pushBytes(t)) : (i.pushByte(183 + n), n === 1 ? i.pushUint8(t.length) : n === 2 ? i.pushUint16(t.length) : n === 3 ? i.pushUint24(t.length) : i.pushUint32(t.length), i.pushBytes(t));
    }
  };
}
function Z0(e) {
  if (e < 2 ** 8)
    return 1;
  if (e < 2 ** 16)
    return 2;
  if (e < 2 ** 24)
    return 3;
  if (e < 2 ** 32)
    return 4;
  throw new fe("Length is too large.");
}
class bl extends fe {
  constructor({ cause: t, maxFeePerGas: n } = {}) {
    super(`The fee cap (\`maxFeePerGas\`${n ? ` = ${df(n)} gwei` : ""}) cannot be higher than the maximum allowed value (2^256-1).`, {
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
class Y0 extends fe {
  constructor({ cause: t, maxPriorityFeePerGas: n, maxFeePerGas: r } = {}) {
    super([
      `The provided tip (\`maxPriorityFeePerGas\`${n ? ` = ${df(n)} gwei` : ""}) cannot be higher than the fee cap (\`maxFeePerGas\`${r ? ` = ${df(r)} gwei` : ""}).`
    ].join(`
`), {
      cause: t,
      name: "TipAboveFeeCapError"
    });
  }
}
Object.defineProperty(Y0, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max priority fee per gas higher than max fee per gas|tip higher than fee cap/
});
const eh = 2n ** 256n - 1n;
function X0(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((o) => bi(o)) : e.blobs, i = [];
  for (const o of r)
    i.push(Uint8Array.from(t.blobToKzgCommitment(o)));
  return n === "bytes" ? i : i.map((o) => Ft(o));
}
function J0(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((a) => bi(a)) : e.blobs, i = typeof e.commitments[0] == "string" ? e.commitments.map((a) => bi(a)) : e.commitments, o = [];
  for (let a = 0; a < r.length; a++) {
    const s = r[a], c = i[a];
    o.push(Uint8Array.from(t.computeBlobKzgProof(s, c)));
  }
  return n === "bytes" ? o : o.map((a) => Ft(a));
}
function d5(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), a = Number(n >> i & o), s = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, a, r), e.setUint32(t + d, s, r);
}
function l5(e, t, n) {
  return e & t ^ ~e & n;
}
function u5(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
class f5 extends $0 {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = tu(this.buffer);
  }
  update(t) {
    Ud(this), t = qp(t), Ss(t);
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
    Ud(this), K0(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, As(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    d5(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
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
const qr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), p5 = /* @__PURE__ */ Uint32Array.from([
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
]), Gr = /* @__PURE__ */ new Uint32Array(64);
class h5 extends f5 {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = qr[0] | 0, this.B = qr[1] | 0, this.C = qr[2] | 0, this.D = qr[3] | 0, this.E = qr[4] | 0, this.F = qr[5] | 0, this.G = qr[6] | 0, this.H = qr[7] | 0;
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
      Gr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Gr[u - 15], p = Gr[u - 2], y = Un(f, 7) ^ Un(f, 18) ^ f >>> 3, g = Un(p, 17) ^ Un(p, 19) ^ p >>> 10;
      Gr[u] = g + Gr[u - 7] + y + Gr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Un(s, 6) ^ Un(s, 11) ^ Un(s, 25), p = l + f + l5(s, c, d) + p5[u] + Gr[u] | 0, g = (Un(r, 2) ^ Un(r, 13) ^ Un(r, 22)) + u5(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    As(Gr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), As(this.buffer);
  }
}
const y5 = /* @__PURE__ */ U0(() => new h5()), w5 = y5;
function g5(e, t) {
  return w5(Ls(e, { strict: !1 }) ? Wp(e) : e);
}
function m5(e) {
  const { commitment: t, version: n = 1 } = e, r = e.to ?? (typeof t == "string" ? "hex" : "bytes"), i = g5(t);
  return i.set([n], 0), r === "bytes" ? i : Ft(i);
}
function b5(e) {
  const { commitments: t, version: n } = e, r = e.to ?? (typeof t[0] == "string" ? "hex" : "bytes"), i = [];
  for (const o of t)
    i.push(m5({
      commitment: o,
      to: r,
      version: n
    }));
  return i;
}
const _w = 6, Q0 = 32, th = 4096, ek = Q0 * th, Sw = ek * _w - // terminator byte (0x80).
1 - // zero byte (0x00) appended to each field element.
1 * th * _w, tk = 1;
class v5 extends fe {
  constructor({ maxSize: t, size: n }) {
    super("Blob size is too large.", {
      metaMessages: [`Max: ${t} bytes`, `Given: ${n} bytes`],
      name: "BlobSizeTooLargeError"
    });
  }
}
class nk extends fe {
  constructor() {
    super("Blob data must not be empty.", { name: "EmptyBlobError" });
  }
}
class k5 extends fe {
  constructor({ hash: t, size: n }) {
    super(`Versioned hash "${t}" size is invalid.`, {
      metaMessages: ["Expected: 32", `Received: ${n}`],
      name: "InvalidVersionedHashSizeError"
    });
  }
}
class x5 extends fe {
  constructor({ hash: t, version: n }) {
    super(`Versioned hash "${t}" version is invalid.`, {
      metaMessages: [
        `Expected: ${tk}`,
        `Received: ${n}`
      ],
      name: "InvalidVersionedHashVersionError"
    });
  }
}
function _5(e) {
  const t = e.to ?? (typeof e.data == "string" ? "hex" : "bytes"), n = typeof e.data == "string" ? bi(e.data) : e.data, r = it(n);
  if (!r)
    throw new nk();
  if (r > Sw)
    throw new v5({
      maxSize: Sw,
      size: r
    });
  const i = [];
  let o = !0, a = 0;
  for (; o; ) {
    const s = Qp(new Uint8Array(ek));
    let c = 0;
    for (; c < th; ) {
      const d = n.slice(a, a + (Q0 - 1));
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
function S5(e) {
  const { data: t, kzg: n, to: r } = e, i = e.blobs ?? _5({ data: t, to: r }), o = e.commitments ?? X0({ blobs: i, kzg: n, to: r }), a = e.proofs ?? J0({ blobs: i, commitments: o, kzg: n, to: r }), s = [];
  for (let c = 0; c < i.length; c++)
    s.push({
      blob: i[c],
      commitment: o[c],
      proof: a[c]
    });
  return s;
}
function A5(e) {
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
  throw new i5({ transaction: e });
}
class vl extends fe {
  constructor({ chainId: t }) {
    super(typeof t == "number" ? `Chain ID "${t}" is invalid.` : "Chain ID is invalid.", { name: "InvalidChainIdError" });
  }
}
function E5(e) {
  const { authorizationList: t } = e;
  if (t)
    for (const n of t) {
      const { chainId: r } = n, i = n.address;
      if (!lo(i))
        throw new co({ address: i });
      if (r < 0)
        throw new vl({ chainId: r });
    }
  nh(e);
}
function I5(e) {
  const { blobVersionedHashes: t } = e;
  if (t) {
    if (t.length === 0)
      throw new nk();
    for (const n of t) {
      const r = it(n), i = Vp(Zp(n, 0, 1));
      if (r !== 32)
        throw new k5({ hash: n, size: r });
      if (i !== tk)
        throw new x5({
          hash: n,
          version: i
        });
    }
  }
  nh(e);
}
function nh(e) {
  const { chainId: t, maxPriorityFeePerGas: n, maxFeePerGas: r, to: i } = e;
  if (t <= 0)
    throw new vl({ chainId: t });
  if (i && !lo(i))
    throw new co({ address: i });
  if (r && r > eh)
    throw new bl({ maxFeePerGas: r });
  if (n && r && n > r)
    throw new Y0({ maxFeePerGas: r, maxPriorityFeePerGas: n });
}
function P5(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (t <= 0)
    throw new vl({ chainId: t });
  if (o && !lo(o))
    throw new co({ address: o });
  if (n || i)
    throw new fe("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid EIP-2930 Transaction attribute.");
  if (r && r > eh)
    throw new bl({ maxFeePerGas: r });
}
function T5(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (o && !lo(o))
    throw new co({ address: o });
  if (typeof t < "u" && t <= 0)
    throw new vl({ chainId: t });
  if (n || i)
    throw new fe("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid Legacy Transaction attribute.");
  if (r && r > eh)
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
        throw new a5({ storageKey: i[o] });
    if (!lo(r, { strict: !1 }))
      throw new co({ address: r });
    t.push([r, i]);
  }
  return t;
}
function C5(e, t) {
  const n = A5(e);
  return n === "eip1559" ? B5(e, t) : n === "eip2930" ? K5(e, t) : n === "eip4844" ? R5(e, t) : n === "eip7702" ? O5(e, t) : $5(e);
}
function O5(e, t) {
  const { authorizationList: n, chainId: r, gas: i, nonce: o, to: a, value: s, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  E5(e);
  const f = kl(l), p = U5(n);
  return Tn([
    "0x04",
    sa([
      le(r),
      o ? le(o) : "0x",
      d ? le(d) : "0x",
      c ? le(c) : "0x",
      i ? le(i) : "0x",
      a ?? "0x",
      s ? le(s) : "0x",
      u ?? "0x",
      f,
      p,
      ...zs(e, t)
    ])
  ]);
}
function R5(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: a, maxFeePerBlobGas: s, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  I5(e);
  let f = e.blobVersionedHashes, p = e.sidecars;
  if (e.blobs && (typeof f > "u" || typeof p > "u")) {
    const x = typeof e.blobs[0] == "string" ? e.blobs : e.blobs.map((B) => Ft(B)), b = e.kzg, k = X0({
      blobs: x,
      kzg: b
    });
    if (typeof f > "u" && (f = b5({
      commitments: k
    })), typeof p > "u") {
      const B = J0({ blobs: x, commitments: k, kzg: b });
      p = S5({ blobs: x, commitments: k, proofs: B });
    }
  }
  const y = kl(l), g = [
    le(n),
    i ? le(i) : "0x",
    d ? le(d) : "0x",
    c ? le(c) : "0x",
    r ? le(r) : "0x",
    o ?? "0x",
    a ? le(a) : "0x",
    u ?? "0x",
    y,
    s ? le(s) : "0x",
    f ?? [],
    ...zs(e, t)
  ], w = [], m = [], v = [];
  if (p)
    for (let x = 0; x < p.length; x++) {
      const { blob: b, commitment: k, proof: B } = p[x];
      w.push(b), m.push(k), v.push(B);
    }
  return Tn([
    "0x03",
    // If sidecars are enabled, envelope turns into a "wrapper":
    sa(p ? [g, w, m, v] : g)
  ]);
}
function B5(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: a, maxFeePerGas: s, maxPriorityFeePerGas: c, accessList: d, data: l } = e;
  nh(e);
  const u = kl(d), f = [
    le(n),
    i ? le(i) : "0x",
    c ? le(c) : "0x",
    s ? le(s) : "0x",
    r ? le(r) : "0x",
    o ?? "0x",
    a ? le(a) : "0x",
    l ?? "0x",
    u,
    ...zs(e, t)
  ];
  return Tn([
    "0x02",
    sa(f)
  ]);
}
function K5(e, t) {
  const { chainId: n, gas: r, data: i, nonce: o, to: a, value: s, accessList: c, gasPrice: d } = e;
  P5(e);
  const l = kl(c), u = [
    le(n),
    o ? le(o) : "0x",
    d ? le(d) : "0x",
    r ? le(r) : "0x",
    a ?? "0x",
    s ? le(s) : "0x",
    i ?? "0x",
    l,
    ...zs(e, t)
  ];
  return Tn([
    "0x01",
    sa(u)
  ]);
}
function $5(e, t) {
  const { chainId: n = 0, gas: r, data: i, nonce: o, to: a, value: s, gasPrice: c } = e;
  T5(e);
  let d = [
    o ? le(o) : "0x",
    c ? le(c) : "0x",
    r ? le(r) : "0x",
    a ?? "0x",
    s ? le(s) : "0x",
    i ?? "0x"
  ];
  return n > 0 && (d = [
    ...d,
    le(n),
    "0x",
    "0x"
  ]), sa(d);
}
function zs(e, t) {
  const n = t ?? e, { v: r, yParity: i } = n;
  if (typeof n.r > "u")
    return [];
  if (typeof n.s > "u")
    return [];
  if (typeof r > "u" && typeof i > "u")
    return [];
  const o = xs(n.r), a = xs(n.s);
  return [typeof i == "number" ? i ? le(1) : "0x" : r === 0n ? "0x" : r === 1n ? le(1) : r === 27n ? "0x" : le(1), o === "0x00" ? "0x" : o, a === "0x00" ? "0x" : a];
}
function U5(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (const n of e) {
    const { chainId: r, nonce: i, ...o } = n, a = n.address;
    t.push([
      r ? _s(r) : "0x",
      a,
      i ? _s(i) : "0x",
      ...zs({}, o)
    ]);
  }
  return t;
}
class H5 extends fe {
  constructor({ domain: t }) {
    super(`Invalid domain "${e5(t)}".`, {
      metaMessages: ["Must be a valid EIP-712 domain."]
    });
  }
}
class L5 extends fe {
  constructor({ primaryType: t, types: n }) {
    super(`Invalid primary type \`${t}\` must be one of \`${JSON.stringify(Object.keys(n))}\`.`, {
      docsPath: "/api/glossary/Errors#typeddatainvalidprimarytypeerror",
      metaMessages: ["Check that the primary type is a key in `types`."]
    });
  }
}
class z5 extends fe {
  constructor({ type: t }) {
    super(`Struct type "${t}" is invalid.`, {
      metaMessages: ["Struct type must not be a Solidity type."],
      name: "InvalidStructTypeError"
    });
  }
}
function N5(e) {
  const { domain: t, message: n, primaryType: r, types: i } = e, o = (a, s) => {
    for (const c of a) {
      const { name: d, type: l } = c, u = s[d], f = l.match(q0);
      if (f && (typeof u == "number" || typeof u == "bigint")) {
        const [g, w, m] = f;
        le(u, {
          signed: w === "int",
          size: Number.parseInt(m, 10) / 8
        });
      }
      if (l === "address" && typeof u == "string" && !lo(u))
        throw new co({ address: u });
      const p = l.match(CC);
      if (p) {
        const [g, w] = p;
        if (w && it(u) !== Number.parseInt(w, 10))
          throw new DT({
            expectedSize: Number.parseInt(w, 10),
            givenSize: it(u)
          });
      }
      const y = i[l];
      y && (M5(l), o(y, u));
    }
  };
  if (i.EIP712Domain && t) {
    if (typeof t != "object")
      throw new H5({ domain: t });
    o(i.EIP712Domain, t);
  }
  if (r !== "EIP712Domain")
    if (i[r])
      o(i[r], n);
    else
      throw new L5({ primaryType: r, types: i });
}
function rk({ domain: e }) {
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
function M5(e) {
  if (e === "address" || e === "bool" || e === "string" || e.startsWith("bytes") || e.startsWith("uint") || e.startsWith("int"))
    throw new z5({ type: e });
}
function D5(e) {
  const { domain: t = {}, message: n, primaryType: r } = e, i = {
    EIP712Domain: rk({ domain: t }),
    ...e.types
  };
  N5({
    domain: t,
    message: n,
    primaryType: r,
    types: i
  });
  const o = ["0x1901"];
  return t && o.push(F5({
    domain: t,
    types: i
  })), r !== "EIP712Domain" && o.push(ik({
    data: n,
    primaryType: r,
    types: i
  })), jn(PC(o));
}
function F5({ domain: e, types: t }) {
  return ik({
    data: e,
    primaryType: "EIP712Domain",
    types: t
  });
}
function ik({ data: e, primaryType: t, types: n }) {
  const r = ok({
    data: e,
    primaryType: t,
    types: n
  });
  return jn(r);
}
function ok({ data: e, primaryType: t, types: n }) {
  const r = [{ type: "bytes32" }], i = [j5({ primaryType: t, types: n })];
  for (const o of n[t]) {
    const [a, s] = sk({
      types: n,
      name: o.name,
      type: o.type,
      value: e[o.name]
    });
    r.push(a), i.push(s);
  }
  return Yp(r, i);
}
function j5({ primaryType: e, types: t }) {
  const n = _s(V5({ primaryType: e, types: t }));
  return jn(n);
}
function V5({ primaryType: e, types: t }) {
  let n = "";
  const r = ak({ primaryType: e, types: t });
  r.delete(e);
  const i = [e, ...Array.from(r).sort()];
  for (const o of i)
    n += `${o}(${t[o].map(({ name: a, type: s }) => `${s} ${a}`).join(",")})`;
  return n;
}
function ak({ primaryType: e, types: t }, n = /* @__PURE__ */ new Set()) {
  const i = e.match(/^\w*/u)?.[0];
  if (n.has(i) || t[i] === void 0)
    return n;
  n.add(i);
  for (const o of t[i])
    ak({ primaryType: o.type, types: t }, n);
  return n;
}
function sk({ types: e, name: t, type: n, value: r }) {
  if (e[n] !== void 0)
    return [
      { type: "bytes32" },
      jn(ok({ data: r, primaryType: n, types: e }))
    ];
  if (n === "bytes")
    return [{ type: "bytes32" }, jn(r)];
  if (n === "string")
    return [{ type: "bytes32" }, jn(_s(r))];
  if (n.lastIndexOf("]") === n.length - 1) {
    const i = n.slice(0, n.lastIndexOf("[")), o = r.map((a) => sk({
      name: t,
      type: i,
      types: e,
      value: a
    }));
    return [
      { type: "bytes32" },
      jn(Yp(o.map(([a]) => a), o.map(([, a]) => a)))
    ];
  }
  return [{ type: n }, r];
}
function W5(e) {
  const t = W0(e, 0, 1);
  if (t === "0x04")
    return "eip7702";
  if (t === "0x03")
    return "eip4844";
  if (t === "0x02")
    return "eip1559";
  if (t === "0x01")
    return "eip2930";
  if (t !== "0x" && Vp(t) >= 192)
    return "legacy";
  throw new o5({ serializedType: t });
}
const Aw = "bitcoin-taproot-keypath-v1", Ew = "bip341-sighash-default-keypath", ck = ["bitcoin", "testnet", "signet", "regtest"], ca = 21000000n * 100000000n, dk = 137, lk = /^[0-9a-f]+$/, q5 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", G5 = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", Z5 = 734539939, Y5 = 1;
function me(e) {
  throw new h("invalid_payload", e);
}
function Iw(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && me(`${t} must be an object`), e;
}
function Pw(e, t, n) {
  const r = Object.keys(e).filter((o) => !t.includes(o));
  r.length > 0 && me(`${n} carries unsupported fields: ${r.sort().join(", ")}`);
  const i = t.filter((o) => !(o in e));
  i.length > 0 && me(`${n} is missing required fields: ${i.join(", ")}`);
}
function jc(e, t, n) {
  return (typeof e != "string" || n !== void 0 && e.length !== n || e.length === 0 || !lk.test(e)) && me(`${t} must be lowercase hexadecimal${n === void 0 ? "" : ` of length ${n}`}`), e;
}
function X5(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < n || e > r) && me(`${t} must be an integer in ${n}..${r}`), e;
}
function Fe(...e) {
  const t = new Uint8Array(e.reduce((r, i) => r + i.length, 0));
  let n = 0;
  for (const r of e)
    t.set(r, n), n += r.length;
  return t;
}
function xo(e, t, n, r) {
  return t + n > e.length && me(`transaction is truncated while reading ${r}`), [e.slice(t, t + n), t + n];
}
function Ac(e, t, n) {
  t >= e.length && me(`transaction is truncated before ${n}`);
  const r = e[t];
  return r >= 253 && me(`${n} must use a single-byte CompactSize`), [r, t + 1];
}
function iu(e) {
  return ((e[0] ?? 0) | (e[1] ?? 0) << 8 | (e[2] ?? 0) << 16 | (e[3] ?? 0) << 24) >>> 0;
}
function J5(e) {
  let t = 0n;
  for (let n = 0; n < 8; n += 1) t |= BigInt(e[n] ?? 0) << BigInt(n * 8);
  return t;
}
function Tt(e) {
  return new Uint8Array([e & 255, e >>> 8 & 255, e >>> 16 & 255, e >>> 24 & 255]);
}
function Hd(e) {
  const t = new Uint8Array(8);
  let n = e;
  for (let r = 0; r < 8; r += 1)
    t[r] = Number(n & 0xffn), n >>= 8n;
  return t;
}
function uk(e) {
  if (e.length === 25 && e[0] === 118 && e[1] === 169 && e[2] === 20 && e[23] === 136 && e[24] === 172) return "p2pkh";
  if (e.length === 23 && e[0] === 169 && e[1] === 20 && e[22] === 135) return "p2sh";
  if (e.length === 22 && e[0] === 0 && e[1] === 20) return "p2wpkh";
  if (e.length === 34 && e[0] === 0 && e[1] === 32) return "p2wsh";
  if (e.length === 34 && e[0] === 81 && e[1] === 32) return "p2tr";
  me("transaction output uses an unsupported script template");
}
function fk(e) {
  (e.length === 0 || e.length % 2 || e.length > dk * 2 || !lk.test(e)) && me("unsignedTransaction must be lowercase hex, without 0x or whitespace, and at most 137 bytes");
  const t = Uint8Array.from(e.match(/../g), (U) => Number.parseInt(U, 16));
  (t.length < 4 || t[0] !== 2 || t[1] !== 0 || t[2] !== 0 || t[3] !== 0) && me("transaction version must be exactly 2");
  let n = 4;
  const [r, i] = Ac(t, n, "input count");
  n = i, r !== 1 && me("transaction must contain exactly one input");
  const [o, a] = xo(t, n, 32, "outpoint hash");
  n = a, o.every((U) => U === 0) && me("outpoint hash must not be null");
  const [s, c] = xo(t, n, 4, "outpoint index");
  n = c;
  const d = iu(s), [l, u] = Ac(t, n, "scriptSig length");
  n = u, l !== 0 && me("scriptSig must be empty");
  const [f, p] = xo(t, n, 4, "sequence");
  n = p;
  const y = iu(f);
  y !== 4294967293 && y !== 4294967294 && y !== 4294967295 && me("sequence must be 0xfffffffd, 0xfffffffe, or 0xffffffff");
  const [g, w] = Ac(t, n, "output count");
  n = w, g !== 1 && g !== 2 && me("transaction must contain one or two outputs");
  const m = [], v = { p2pkh: 546n, p2sh: 540n, p2wpkh: 294n, p2wsh: 330n, p2tr: 330n };
  for (let U = 0; U < g; U += 1) {
    const [L, R] = xo(t, n, 8, `output ${U} amount`);
    n = R;
    const D = J5(L);
    (D < 1n || D > ca) && me(`output ${U} amount is outside the Bitcoin money range`);
    const [V, I] = Ac(t, n, `output ${U} script length`);
    n = I;
    const [E, _] = xo(t, n, V, `output ${U} script`);
    n = _;
    const A = uk(E);
    V !== { p2pkh: 25, p2sh: 23, p2wpkh: 22, p2wsh: 34, p2tr: 34 }[A] && me(`output ${U} script length is not canonical for ${A}`), D < v[A] && me(`output ${U} is below the V1 ${A} dust floor`), m.push({ amountSats: D, scriptPubKey: E, kind: A });
  }
  const [x, b] = xo(t, n, 4, "locktime");
  n = b;
  const k = iu(x);
  k !== 0 && me("locktime must be exactly zero"), n !== t.length && me("transaction has trailing bytes");
  const B = m.reduce((U, L) => U + L.amountSats, 0n);
  return (B < 1n || B > ca) && me("output total is outside the Bitcoin money range"), { raw: t, prevoutHashLe: o, prevoutIndex: d, sequence: y, outputs: m, locktime: k };
}
function Q5(e, t) {
  const n = ce(new TextEncoder().encode(e));
  return ce(Fe(n, n, t));
}
function e6(e, t, n) {
  const r = Fe(e.prevoutHashLe, Tt(e.prevoutIndex)), i = Fe(new Uint8Array([n.length]), n), o = e.outputs.map((s) => Fe(Hd(s.amountSats), new Uint8Array([s.scriptPubKey.length]), s.scriptPubKey)), a = Fe(
    new Uint8Array([0, 0]),
    Tt(2),
    Tt(e.locktime),
    ce(r),
    ce(Hd(t)),
    ce(i),
    ce(Tt(e.sequence)),
    ce(Fe(...o)),
    new Uint8Array([0]),
    Tt(0)
  );
  return Q5("TapSighash", a);
}
function t6(e) {
  return BigInt(`0x${X(e)}`);
}
function lf(e) {
  return jf(ce(e));
}
function Tw(e, t) {
  const n = Fe(new Uint8Array([e]), t), r = ce(ce(n)).slice(0, 4), i = Fe(n, r);
  let o = t6(i), a = "";
  for (; o > 0n; ) {
    const s = Number(o % 58n);
    a = q5[s] + a, o /= 58n;
  }
  for (const s of i) {
    if (s !== 0) break;
    a = `1${a}`;
  }
  return a;
}
function n6(e, t, n) {
  let r = 0, i = 0;
  const o = [], a = (1 << n) - 1;
  for (const s of e)
    for (r = r << t | s, i += t; i >= n; )
      i -= n, o.push(r >> i & a);
  return i > 0 && o.push(r << n - i & a), o;
}
function r6(e) {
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
  const r = e === "bitcoin" ? "bc" : e === "regtest" ? "bcrt" : "tb", i = [t, ...n6(n, 8, 5)], o = [...r].map((d) => d.charCodeAt(0) >> 5).concat([0], [...r].map((d) => d.charCodeAt(0) & 31)), a = t === 0 ? Y5 : Z5, s = r6(o.concat(i, [0, 0, 0, 0, 0, 0])) ^ a, c = Array.from({ length: 6 }, (d, l) => s >>> 5 * (5 - l) & 31);
  return `${r}1${i.concat(c).map((d) => G5[d]).join("")}`;
}
function Is(e, t) {
  const n = uk(t), r = e === "bitcoin";
  return n === "p2pkh" ? Tw(r ? 0 : 111, t.slice(3, 23)) : n === "p2sh" ? Tw(r ? 5 : 196, t.slice(2, 22)) : n === "p2wpkh" || n === "p2wsh" ? ou(e, 0, t.slice(2)) : ou(e, 1, t.slice(2));
}
function i6(e) {
  const t = lf(e), n = Fe(new Uint8Array([0, 20]), t);
  return [
    Fe(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    n,
    Fe(new Uint8Array([169, 20]), lf(n), new Uint8Array([135]))
  ];
}
function zo(e, t) {
  return e.length === t.length && e.every((n, r) => n === t[r]);
}
function Ec(e) {
  const t = e / 100000000n, n = e % 100000000n;
  return n === 0n ? `${t}.00000000` : `${t}.${n.toString().padStart(8, "0")}`;
}
function pk(e, t) {
  const n = e / BigInt(t), r = e % BigInt(t);
  if (r === 0n) return `${n.toString()} sat/vB`;
  const i = (r * 10000n / BigInt(t)).toString().padStart(4, "0").replace(/0+$/, "");
  return `${n.toString()}.${i} sat/vB`;
}
function hk(e) {
  return X(ce(ce(e.raw)).slice().reverse());
}
function o6(e, t) {
  const n = t.transaction, r = ee("bitcoin.network", { network: e.network }), i = [
    ee("bitcoin.title"),
    ...t.highFeeWarning ? [ee("bitcoin.highFeeWarning"), ""] : [],
    r,
    ee("bitcoin.networkWarning"),
    ee("bitcoin.input", { txid: X(n.prevoutHashLe.slice().reverse()), vout: n.prevoutIndex }),
    ee("bitcoin.inputAmount", { sats: e.prevout.amountSats, btc: Ec(BigInt(e.prevout.amountSats)) }),
    ee("bitcoin.outputs")
  ];
  return n.outputs.forEach((o, a) => {
    const s = t.sameKeyOutputIndexes.includes(a);
    i.push(ee("bitcoin.output", {
      index: a + 1,
      address: Is(e.network, o.scriptPubKey),
      sats: o.amountSats.toString(),
      btc: Ec(o.amountSats),
      role: ee(s ? "bitcoin.sameKeyReturn" : "bitcoin.recipient")
    }));
  }), i.push(
    ee("bitcoin.fee", { sats: t.feeSats.toString(), btc: Ec(t.feeSats), rate: pk(t.feeSats, t.signedVsize) }),
    ee("bitcoin.vsize", { vsize: t.signedVsize }),
    ee(n.sequence === 4294967293 ? "bitcoin.rbfSignals" : "bitcoin.rbfDoesNotSignal"),
    ee("bitcoin.netLeaving", { sats: t.netLeavingSats.toString(), btc: Ec(t.netLeavingSats) }),
    ee("bitcoin.unsignedTxid", { txid: hk(n) }),
    ee("bitcoin.outputKey", { key: X(t.outputKeyXOnly) })
  ), i.join(`
`);
}
function a6(e, t) {
  const n = Iw(e, "signingContext");
  Pw(n, ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"], "bitcoin signingContext"), n.kind !== Aw && me("unsupported Bitcoin signing_context kind"), (typeof n.network != "string" || !ck.includes(n.network)) && me("bitcoin signing_context network is invalid");
  const r = jc(n.unsignedTransaction, "unsignedTransaction");
  r.length > dk * 2 && me("unsignedTransaction exceeds the 137-byte V1 limit");
  const i = Iw(n.prevout, "signingContext.prevout");
  Pw(i, ["amountSats", "scriptPubKey"], "signingContext.prevout");
  const o = X5(i.amountSats, "prevout.amountSats", 1, Number(ca)), a = jc(i.scriptPubKey, "prevout.scriptPubKey", 68);
  a.startsWith("5120") || me("prevout.scriptPubKey must be a lowercase P2TR output key script"), n.digestAlgorithm !== Ew && me("unsupported Bitcoin digest algorithm");
  const s = jc(n.digest, "signingContext.digest", 64);
  return s !== t && me("Bitcoin signing_context digest must match the sign request digest exactly"), {
    kind: Aw,
    network: n.network,
    unsignedTransaction: r,
    prevout: { amountSats: o, scriptPubKey: a },
    digestAlgorithm: Ew,
    digest: s
  };
}
function yk(e, t, n) {
  const r = a6(e, t), i = fk(r.unsignedTransaction), o = Uint8Array.from(r.prevout.scriptPubKey.match(/../g), (m) => Number.parseInt(m, 16)), a = o.slice(2);
  let s;
  if (n !== void 0) {
    const m = jc(n, "signing public key", 66);
    s = Uint8Array.from(m.match(/../g), (x) => Number.parseInt(x, 16)), s[0] !== 2 && s[0] !== 3 && me("signing public key must be compressed secp256k1");
    const v = fv(m);
    zo(a, v) || me("prevout.scriptPubKey does not bind to the signing key's BIP86 output key");
  }
  if (s)
    for (const m of i.outputs)
      i6(s).some((v) => zo(v, m.scriptPubKey)) && me("transaction sends to a same-key legacy or SegWit-v0 address this workflow cannot spend");
  const c = i.outputs.flatMap((m, v) => zo(m.scriptPubKey, o) ? [v] : []);
  c.length > 1 && me("transaction may contain at most one same-key P2TR return output");
  const d = i.outputs.reduce((m, v) => m + v.amountSats, 0n), l = BigInt(r.prevout.amountSats) - d;
  l <= 0n && me("transaction fee must be positive");
  const u = i.raw.length * 4 + 68, f = Math.ceil(u / 4);
  l > 10000n * BigInt(f) && me("transaction fee rate exceeds the 10,000 sat/vB V1 safety ceiling");
  const p = X(e6(i, BigInt(r.prevout.amountSats), o));
  p !== r.digest && me("Bitcoin signing_context digest does not match the independently computed BIP341 digest");
  const y = c.reduce((m, v) => m + i.outputs[v].amountSats, 0n), g = l > 100n * BigInt(f) || l * 100n > BigInt(r.prevout.amountSats) * 2n, w = BigInt(r.prevout.amountSats) - y;
  return {
    digest: p,
    display: o6(r, {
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
      spendingAddress: Is(r.network, o),
      inputTxid: X(i.prevoutHashLe.slice().reverse()),
      inputVout: i.prevoutIndex,
      inputAmountSats: BigInt(r.prevout.amountSats),
      outputs: i.outputs.map((m, v) => ({
        address: Is(r.network, m.scriptPubKey),
        amountSats: m.amountSats,
        sameKey: c.includes(v)
      })),
      feeSats: l,
      feeRate: pk(l, f),
      signedVsize: f,
      netLeavingSats: w,
      highFeeWarning: g,
      sequence: i.sequence,
      signalsRbf: i.sequence === 4294967293,
      locktime: i.locktime,
      unsignedTxid: hk(i),
      ...n !== void 0 ? { internalKeyXOnly: n.slice(2).toLowerCase() } : {},
      outputKeyXOnly: X(a),
      unsignedTransaction: r.unsignedTransaction,
      prevoutScriptPubKey: r.prevout.scriptPubKey
    },
    transaction: i,
    outputKeyXOnly: a
  };
}
const Cw = `avault-agent-operation:v1
`;
function _o(e) {
  if (typeof e != "object" || e === null || Array.isArray(e)) throw new Error("signing context is malformed");
  return e;
}
function Ow(e) {
  return e.startsWith("0x") ? e.toLowerCase() : `0x${e.toLowerCase()}`;
}
function au(e, t) {
  const n = Ow(e), r = Ow(t);
  if (n !== r)
    throw new Error("signing digest does not match verified context");
  return r.slice(2);
}
function Vc(e) {
  return typeof e == "bigint" ? e.toString() : typeof e == "string" || typeof e == "number" || typeof e == "boolean" ? String(e) : e == null ? "" : No(e);
}
function No(e) {
  if (typeof e == "bigint") return JSON.stringify(e.toString());
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(No).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${No(t[n])}`).join(",")}}`;
}
const s6 = $T([
  "function approve(address spender,uint256 amount)",
  // A common extension, not an EIP-20 method: the amount is added to the current allowance.
  "function increaseAllowance(address spender,uint256 addedValue)",
  "function transfer(address to,uint256 amount)",
  "function transferFrom(address from,address to,uint256 amount)",
  "function permit(address owner,address spender,uint256 value,uint256 deadline,uint8 v,bytes32 r,bytes32 s)",
  "function setApprovalForAll(address operator,bool approved)",
  "function safeTransferFrom(address from,address to,uint256 tokenId)",
  "function safeTransferFrom(address from,address to,uint256 tokenId,bytes data)"
]), c6 = {
  approve: "ERC-20/ERC-721 approve",
  increaseAllowance: "ERC-20 increaseAllowance (extension)",
  transfer: "ERC-20 transfer",
  transferFrom: "ERC-20/ERC-721 transferFrom",
  permit: "ERC-20 permit",
  setApprovalForAll: "ERC-721 setApprovalForAll",
  safeTransferFrom: "ERC-721 safeTransferFrom",
  safeTransferFromWithData: "ERC-721 safeTransferFrom"
}, d6 = new Map(
  s6.map((e) => {
    const t = e.name === "safeTransferFrom" && e.inputs.length === 4 ? "safeTransferFromWithData" : e.name;
    return [zC(e), { call: t, item: e }];
  })
);
function l6(e) {
  return `${e.name}(${e.inputs.map((t) => t.type).join(",")})`;
}
function u6(e) {
  if (e == null || e === "" || e === "0x") return "0x";
  if (typeof e != "string" || !/^0x[0-9a-fA-F]*$/.test(e) || e.length % 2 !== 0)
    throw new Error("EVM transaction calldata is malformed");
  return e.toLowerCase();
}
const f6 = /* @__PURE__ */ new Set([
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
]), p6 = /* @__PURE__ */ new Set(["domain", "types", "primaryType", "message"]);
function su(e, t, n) {
  const r = Object.keys(e).filter((i) => !t.has(i));
  if (r.length > 0)
    throw new Error(`${n} carries unsupported field: ${r.sort().join(", ")}`);
}
function wk(e) {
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
function h6(e, t) {
  if (t.chainId === void 0 || t.chainId === null || t.chainId === "")
    throw new Error("EVM transaction chain id is required");
  if (String(t.chainId) !== String(e.chainId))
    throw new Error("EVM transaction chain id mismatch");
}
function y6(e) {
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
function w6(e) {
  if (e.length < 10) return null;
  const t = d6.get(e.slice(0, 10));
  if (!t) return null;
  let n;
  try {
    if (n = WC(t.item.inputs, `0x${e.slice(10)}`), Yp(t.item.inputs, n).toLowerCase() !== `0x${e.slice(10)}`) return null;
  } catch {
    return null;
  }
  return {
    call: t.call,
    signature: l6(t.item),
    arguments: t.item.inputs.map((r, i) => ({
      name: r.name ?? `arg${i}`,
      type: r.type,
      value: Vc(n[i])
    }))
  };
}
function g6(e, t, n) {
  const r = wk(e), i = u6(e.data), o = (c) => (t[c] === void 0 ? 0n : t[c]).toString(), a = e.to === void 0 || e.to === null || e.to === "" ? null : String(e.to), s = a === null ? null : w6(i);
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
function m6(e) {
  const t = [ee("evm.title", { chainId: e.chainId })];
  if (e.blindSigning && t.push(ee("sign.blindNotice")), t.push(
    ee("evm.type", { type: e.type }),
    e.to === null ? ee("evm.contractCreation") : ee("evm.to", { to: e.to }),
    ee("evm.value", { value: e.value }),
    ee("evm.nonce", { value: e.nonce }),
    ee("evm.gas", { value: e.gas })
  ), e.gasPrice !== void 0 && t.push(ee("evm.gasPrice", { value: e.gasPrice })), e.maxFeePerGas !== void 0 && t.push(ee("evm.maxFeePerGas", { value: e.maxFeePerGas })), e.maxPriorityFeePerGas !== void 0 && t.push(ee("evm.maxPriorityFeePerGas", { value: e.maxPriorityFeePerGas })), e.decoded) {
    t.push(ee("evm.call", { call: `${c6[e.decoded.call]} ${e.decoded.signature}` }));
    for (const n of e.decoded.arguments) t.push(`  ${n.name} (${n.type}): ${n.value}`);
  }
  return t.push(
    e.selector === null ? ee("evm.selectorNone") : ee("evm.selector", { selector: e.selector }),
    e.calldata === "0x" ? ee("evm.calldataNone") : ee("evm.calldata", { bytes: e.calldataBytes, calldata: e.calldata })
  ), t.join(`
`);
}
function b6(e) {
  pn(e);
  const t = _o(e), n = {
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
      const i = _o(e.unsignedTransaction);
      su(i, f6, "EVM transaction"), h6(e, i), wk(i);
      const o = y6(i), a = C5(o), s = au(e.digest, jn(a)), c = g6(i, o, a);
      if (W5(a) !== c.type) throw new Error("EVM transaction type does not match its serialization");
      return {
        digest: s,
        challenge: nn(s),
        display: m6(c),
        evm: c
      };
    }
    case "eip-712-typed-data": {
      if (e.digestAlgorithm !== "eip712") throw new Error("unsupported EIP-712 digest algorithm");
      const i = _o(e.typedData);
      su(i, p6, "EIP-712 typed data");
      const o = _o(i.domain);
      if (o.chainId === void 0 || o.verifyingContract === void 0)
        throw new Error("EIP-712 domain must include chainId and verifyingContract");
      const a = au(e.digest, D5(i));
      return {
        digest: a,
        challenge: nn(a),
        display: [
          "EIP-712 typed data",
          `domain.chainId: ${Vc(o.chainId)}`,
          `domain.verifyingContract: ${Vc(o.verifyingContract)}`,
          `domain: ${No(o)}`,
          `types: ${No(_o(i.types))}`,
          `primaryType: ${Vc(i.primaryType)}`,
          `message: ${No(_o(i.message))}`
        ].join(`
`),
        typedData: i
      };
    }
    case "avault-agent-operation": {
      if (e.digestAlgorithm !== "avault-operation-hash-v1") throw new Error("unsupported avault digest algorithm");
      if (typeof e.canonicalPreimage != "string" || !e.canonicalPreimage.startsWith(Cw) || e.canonicalPreimage.slice(Cw.length).trim().length === 0)
        throw new Error("canonical preimage must start with avault-agent-operation:v1\\n followed by operation text; recreate the request");
      const i = au(e.digest, uE(ce(new TextEncoder().encode(e.canonicalPreimage))));
      return {
        digest: i,
        challenge: nn(i),
        display: ["Avault agent operation", e.canonicalPreimage].join(`
`)
      };
    }
    case "bitcoin-taproot-keypath-v1": {
      const i = yk(e, e.digest);
      return {
        digest: i.digest,
        challenge: nn(i.digest),
        display: i.display
      };
    }
    default:
      throw new Error("unsupported signing context");
  }
}
function Wc(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const t = e.messageHex;
  if (typeof t == "string")
    try {
      Nm(t);
    } catch {
      throw new h("invalid_payload", "signing messageHex exceeds the 1 MiB decoded limit");
    }
}
function xl(e) {
  if (Wc(e), pn(e), !e || typeof e != "object" || Array.isArray(e)) throw new h("invalid_payload", "Solana signing context must be an object");
  const t = e;
  if (t.kind !== "solana-transaction-v1" || Object.keys(t).some((n) => n !== "kind" && n !== "messageHex") || typeof t.messageHex != "string" || t.messageHex.length === 0 || t.messageHex.length % 2 !== 0 || !/^[0-9a-f]+$/.test(t.messageHex))
    throw new h("invalid_payload", "Solana context requires only kind and nonempty lowercase even messageHex; no digest alias");
  return { kind: "solana-transaction-v1", messageHex: t.messageHex };
}
function v6(e, t, n) {
  if (n.kind !== "keypair" || !n.publicKey) throw new Error("protected signing requires a keypair protected record");
  const r = Pr(n.curve);
  if (e === cs || t.kind === "solana-transaction-v1" || r === "ed25519") {
    if (e !== cs || t.kind !== "solana-transaction-v1" || r !== "ed25519")
      throw new h("invalid_payload", "Ed25519 signing requires an Ed25519 record, ed25519 scheme and Solana context together");
    xl(t);
  }
}
const Ns = 1048576, k6 = ["bitcoin-p2pkh-v1", "bitcoin-p2wpkh-v1"];
function Rt(e, t, n, r) {
  if (typeof e != "string" || e.length === 0 || e.length > t * 2 || e.length % 2 || r !== void 0 && e.length !== r * 2) throw new h("invalid_payload", `${n} has an invalid hexadecimal size`);
  for (let i = 0; i < e.length; i++) {
    const o = e.charCodeAt(i);
    if (!(o >= 48 && o <= 57) && !(o >= 97 && o <= 102)) throw new h("invalid_payload", `${n} must be lowercase hexadecimal`);
  }
  return e;
}
const Rw = 524288, x6 = 4718592, _6 = 2162688;
function et(e) {
  throw new h("invalid_payload", `Bitcoin resource limit: ${e}`);
}
function Oe(e, t) {
  if (!(!e || typeof e != "object"))
    return Object.getOwnPropertyDescriptor(e, t)?.value;
}
function Ld(e, t) {
  return !!e && typeof e == "object" && Object.hasOwn(e, t);
}
function S6(e) {
  return k6.includes(Oe(e, "kind")) || Ld(Oe(e, "prevout"), "parentTransaction");
}
function gk(e, t) {
  if (!e || typeof e != "object") return;
  const n = Oe(e, "prevout");
  Ld(n, "parentTransaction") && (Rt(Oe(n, "parentTransaction"), Ns, "parentTransaction"), t.set(n, "parentTransaction"));
  const r = Oe(e, "unsignedTransaction");
  r !== void 0 && Rt(r, 137, "unsignedTransaction");
  const i = Oe(e, "digest");
  i !== void 0 && Rt(i, 32, "digest", 32);
  const o = Oe(n, "txid");
  o !== void 0 && Rt(o, 32, "parent txid", 32);
  const a = Oe(n, "scriptPubKey");
  a !== void 0 && Rt(a, 25, "prevout script");
}
function rh(e, t, n, r = 2) {
  let i = 0, o = 0, a = 0, s = 0, c = 0;
  const d = /* @__PURE__ */ new Set();
  function l(p, y = !1) {
    i += p, y || (o += p), (i > n || o > Rw) && et("canonical byte budget exceeded");
  }
  function u(p, y = !1) {
    p.length > (y ? Ns * 2 : Rw) && et("string size exceeded"), l(2);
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
function mk(e) {
  const t = /* @__PURE__ */ new Map();
  gk(e, t), rh(e, t, Oe(e, "kind") === "bitcoin-p2wpkh-v1" ? 4096 : _6);
}
function A6(e) {
  const t = Oe(Oe(e, "context"), "release"), n = Oe(e, "delivery"), r = Oe(Oe(n, "operation_context"), "release"), i = [Oe(e, "signingContext"), Oe(e, "signing_context"), Oe(t, "signingContext"), Oe(n, "signing_context"), Oe(r, "signingContext")];
  if (!i.some(S6)) return;
  Ld(e, "signingContext") && Ld(e, "signing_context") && et("multiple direct context aliases");
  const o = /* @__PURE__ */ new Map();
  for (const s of i) gk(s, o);
  const a = Oe(Oe(e, "material"), "envelope");
  if (a && typeof a == "object") {
    const s = Reflect.ownKeys(a);
    s.length > 128 && et("material envelope field budget exceeded");
    for (const c of s) {
      const d = Object.getOwnPropertyDescriptor(a, c)?.value;
      typeof d == "string" && d.length > 262144 && et("material envelope string exceeded");
    }
  }
  rh(e, o, x6);
  for (const s of i) s !== void 0 && mk(s);
}
const E6 = ["review.kind.bitcoinLegacyTransfer", "review.kind.bitcoinNativeTransfer"], I6 = 2621440;
function bk(e) {
  const t = Oe(e, "review");
  if (!E6.includes(Oe(t, "kind"))) return;
  const n = Oe(t, "details"), r = /* @__PURE__ */ new Map();
  if (Array.isArray(n) && n.length <= 16)
    for (let i = 0; i < n.length; i++) {
      const o = Oe(Oe(n, String(i)), "fields");
      if (!(!Array.isArray(o) || o.length > 512))
        for (let a = 0; a < o.length; a++) {
          const s = Oe(o, String(a));
          Oe(s, "label") === "review.field.parentTransaction" && (Rt(Oe(s, "value"), Ns, "parentTransaction"), r.set(s, "value"));
        }
    }
  rh(e, r, I6, 1);
}
function vi(e) {
  if (!e || typeof e != "object") return !1;
  const t = e.kind;
  return t === "bitcoin-p2pkh-v1" || t === "bitcoin-p2wpkh-v1";
}
function Pe(e) {
  throw new h("invalid_payload", e);
}
function Bw(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && Pe(`${t} must be an object`), e;
}
function Kw(e, t, n) {
  (Object.keys(e).length !== t.length || t.some((r) => !Object.hasOwn(e, r))) && Pe(`${n} has unsupported or missing fields`);
}
function $w(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < t || e > n) && Pe(`${r} is outside its integer range`), e;
}
function Co(e) {
  return ce(ce(e));
}
function uf(e) {
  return X(Co(e).reverse());
}
function ih(e) {
  Rt(e, 33, "selected public key", 33), /^(02|03)/.test(e) || Pe("selected public key must be compressed secp256k1");
  const t = Qe(e);
  try {
    Ee.Point.fromBytes(t).assertValidity();
  } catch {
    Pe("selected public key is not a secp256k1 point");
  }
  return t;
}
function Ic(e) {
  const t = lf(ih(e));
  return {
    p2pkh: Fe(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    p2wpkh: Fe(new Uint8Array([0, 20]), t),
    p2tr: Fe(new Uint8Array([81, 32]), fv(e))
  };
}
function P6(e) {
  const t = Rt(e, Ns, "parentTransaction"), n = Qe(t);
  let r = 0;
  function i(f) {
    (!Number.isSafeInteger(f) || f < 0 || f > n.length - r) && Pe("funding transaction is truncated");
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
    return (y === 253 && g < 253n || y === 254 && g < 65536n || y === 255 && g < 4294967296n) && Pe(`funding ${p} has a nonminimal CompactSize`), (g > BigInt(Number.MAX_SAFE_INTEGER) || g > BigInt(f)) && Pe(`funding ${p} exceeds its bound`), Number(g);
  }
  i(4);
  const s = a(128, "input count");
  s === 0 && Pe("funding transaction must have 1..128 inputs, without witness serialization");
  for (let f = 0; f < s; f++)
    i(36), i(a(1e4, "input script length")), i(4);
  const c = a(128, "output count");
  c === 0 && Pe("funding transaction must have 1..128 outputs");
  const d = [];
  let l = 0n;
  for (let f = 0; f < c; f++) {
    const p = o(8);
    l += p, (p > ca || l > ca) && Pe("funding output amount/total exceeds the Bitcoin money range");
    const y = i(a(1e4, "output script length"));
    d.push({ amountSats: p, scriptPubKey: y });
  }
  i(4), r !== n.length && Pe("funding transaction has trailing bytes or witnesses");
  const u = Co(n);
  return { raw: n, outputs: d, hash: u, txid: X(u.slice().reverse()) };
}
function T6(e, t) {
  mk(e);
  const n = Bw(e, "Bitcoin signingContext"), r = Bw(n.prevout, "Bitcoin prevout");
  Object.hasOwn(r, "parentTransaction") && Rt(r.parentTransaction, Ns, "parentTransaction"), Kw(n, ["kind", "addressType", "network", "unsignedTransaction", "prevout", "sighashType", "digestAlgorithm", "digest"], "Bitcoin signingContext");
  const i = n.kind === "bitcoin-p2pkh-v1";
  return (!i && n.kind !== "bitcoin-p2wpkh-v1" || n.addressType !== (i ? "p2pkh" : "p2wpkh") || n.digestAlgorithm !== (i ? "bitcoin-legacy-sighash-all" : "bitcoin-bip143-sighash-all") || n.sighashType !== 1) && Pe("Bitcoin context kind/type/algorithm/SIGHASH_ALL mismatch"), ck.includes(n.network) || Pe("Bitcoin network is invalid"), Rt(n.unsignedTransaction, 137, "unsignedTransaction"), Rt(n.digest, 32, "digest", 32), n.digest !== t && Pe("Bitcoin context digest differs from request digest"), Kw(r, i ? ["parentTransaction", "txid", "vout", "amountSats", "scriptPubKey"] : ["amountSats", "scriptPubKey"], "Bitcoin prevout"), $w(r.amountSats, 1, Number(ca), "prevout amount"), Rt(r.scriptPubKey, i ? 25 : 22, "prevout script", i ? 25 : 22), i && (Rt(r.txid, 32, "parent txid", 32), $w(r.vout, 0, 4294967295, "prevout vout")), n;
}
function C6(e) {
  return Fe(...e.outputs.map((t) => Fe(Hd(t.amountSats), new Uint8Array([t.scriptPubKey.length]), t.scriptPubKey)));
}
function O6(e, t, n, r) {
  t !== "p2pkh" && t !== "p2wpkh" && Pe("unsupported ECDSA Bitcoin type");
  const i = Fe(e.prevoutHashLe, Tt(e.prevoutIndex)), o = Fe(new Uint8Array([r.length]), r), a = C6(e), s = t === "p2pkh" ? Fe(Tt(2), new Uint8Array([1]), i, o, Tt(e.sequence), new Uint8Array([e.outputs.length]), a, Tt(e.locktime), Tt(1)) : Fe(Tt(2), Co(i), Co(Tt(e.sequence)), i, o, Hd(n), Tt(e.sequence), Co(a), Tt(e.locktime), Tt(1));
  return X(Co(s));
}
function R6(e, t) {
  return e === "p2pkh" ? { min: t + 44, max: t + 107 } : { min: Math.ceil((4 * t + 47) / 4), max: Math.ceil((4 * t + 110) / 4) };
}
function vk(e, t, n) {
  const r = 100n * e / BigInt(n), i = (100n * e + BigInt(t) - 1n) / BigInt(t), o = (a) => `${a / 100n}.${(a % 100n).toString().padStart(2, "0")}`;
  return { lo100: r, hi100: i, lower: o(r), upper: o(i) };
}
function kk(e, t, n) {
  return e <= 0n && Pe("transaction fee must be positive"), e > 10000n * BigInt(n) && Pe("transaction fee exceeds the conservative 10,000 sat/vB ceiling"), e > 100n * BigInt(n) || 100n * e > 2n * t;
}
function xk(e, t, n, r) {
  const i = T6(e, t), o = fk(i.unsignedTransaction), a = Ic(n), s = a[i.addressType];
  let c;
  if (i.kind === "bitcoin-p2pkh-v1") {
    const v = i.prevout;
    c = P6(v.parentTransaction), (!zo(o.prevoutHashLe, c.hash) || v.txid !== c.txid || v.vout !== o.prevoutIndex || v.vout >= c.outputs.length) && Pe("Legacy parent txid/outpoint/vout mismatch");
    const x = c.outputs[v.vout];
    (x.amountSats <= 0n || x.amountSats !== BigInt(v.amountSats) || X(x.scriptPubKey) !== v.scriptPubKey) && Pe("Legacy selected parent amount/script mismatch");
  }
  i.prevout.scriptPubKey !== X(s) && Pe("prevout script does not match the selected key/type");
  const d = O6(o, i.addressType, BigInt(i.prevout.amountSats), a.p2pkh);
  d !== i.digest && Pe("Bitcoin digest differs from independently computed SIGHASH_ALL");
  const l = r ?? { p2pkh: n, p2wpkh: n, p2tr: n };
  l[i.addressType] !== n && Pe("selected BTC purpose point differs from selected key");
  const u = r ? [Ic(l.p2pkh).p2pkh, Ic(l.p2wpkh).p2wpkh, Ic(l.p2tr).p2tr] : Object.values(a), f = o.outputs.flatMap((v, x) => u.some((b) => zo(b, v.scriptPubKey)) ? [x] : []);
  f.length > 1 && Pe("transaction must not have more than one same-key/account return OUTPUT");
  const p = BigInt(i.prevout.amountSats), y = p - o.outputs.reduce((v, x) => v + x.amountSats, 0n), g = R6(i.addressType, o.raw.length), w = kk(y, p, g.min), m = f.length ? o.outputs[f[0]].amountSats : 0n;
  return {
    context: i,
    transaction: o,
    digest: d,
    publicKey: n,
    facts: {
      network: i.network,
      addressType: i.addressType,
      spendingAddress: Is(i.network, s),
      inputTxid: X(o.prevoutHashLe.slice().reverse()),
      inputVout: o.prevoutIndex,
      inputAmountSats: p,
      prevoutScriptPubKey: i.prevout.scriptPubKey,
      scriptCode: X(a.p2pkh),
      serializedScriptCode: `19${X(a.p2pkh)}`,
      outputs: o.outputs.map((v, x) => ({ index: x, address: Is(i.network, v.scriptPubKey), kind: v.kind, amountSats: v.amountSats, scriptPubKey: X(v.scriptPubKey), returned: f.includes(x) })),
      feeSats: y,
      vsize: g,
      rate: vk(y, g.min, g.max),
      highFeeWarning: w,
      returnedSats: m,
      netLeavingSats: p - m,
      sequence: o.sequence,
      signalsRbf: o.sequence === 4294967293,
      locktime: o.locktime,
      unsignedTransaction: i.unsignedTransaction,
      unsignedTemplateHash: uf(o.raw),
      ...c ? { parent: { transaction: i.kind === "bitcoin-p2pkh-v1" ? i.prevout.parentTransaction : "", txid: c.txid, byteLength: c.raw.length } } : {}
    }
  };
}
function B6(e, t, n) {
  const r = Rt(e, 71, "DER signature");
  r.length < 16 && Pe("DER signature must be 8..71 bytes"), Rt(t, 32, "digest", 32);
  const i = ih(n), o = Qe(r);
  try {
    const a = Ee.Signature.fromBytes(o, "der");
    (a.r <= 0n || a.s <= 0n || a.hasHighS() || !zo(a.toBytes("der"), o) || !Ee.verify(o, Qe(t), i, { prehash: !1, lowS: !0, format: "der" })) && Pe("invalid strict low-S DER signature for selected point/digest");
  } catch {
    Pe("invalid strict low-S DER signature for selected point/digest");
  }
  return o;
}
function K6(e, t, n, r, i) {
  const o = xk(e, t, n, i), a = B6(r, o.digest, n), s = o.transaction, c = ih(n), d = Fe(a, new Uint8Array([1]));
  let l, u;
  if (o.context.addressType === "p2pkh") {
    const y = Fe(new Uint8Array([d.length]), d, new Uint8Array([33]), c);
    l = Fe(s.raw.subarray(0, 41), new Uint8Array([y.length]), y, s.raw.subarray(42)), u = 4 * l.length, l.length !== s.raw.length + a.length + 36 && Pe("Legacy signed size closure failed");
  } else {
    const y = Fe(new Uint8Array([2, d.length]), d, new Uint8Array([33]), c);
    l = Fe(s.raw.subarray(0, 4), new Uint8Array([0, 1]), s.raw.subarray(4, s.raw.length - 4), y, s.raw.subarray(s.raw.length - 4)), u = 3 * s.raw.length + l.length, u !== 4 * s.raw.length + a.length + 39 && Pe("Native signed weight closure failed");
  }
  const f = Math.ceil(u / 4);
  (f < o.facts.vsize.min || f > o.facts.vsize.max) && Pe("signed vsize is outside its conservative range");
  const p = kk(o.facts.feeSats, o.facts.inputAmountSats, f);
  return {
    signature: X(a),
    signedTransaction: X(l),
    weight: u,
    vsize: f,
    txid: uf(o.context.addressType === "p2wpkh" ? s.raw : l),
    wtxid: uf(l),
    feeSats: o.facts.feeSats,
    rate: vk(o.facts.feeSats, f, f),
    highFeeWarning: p || o.facts.highFeeWarning
  };
}
const qc = Object.freeze({
  // The source now includes authenticated fresh-UV/key proof and one-sign local
  // closure for BOTH new kinds. Release/pin registry enablement remains separate.
  ordinaryInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  hdInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  ecdsaReturnTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"])
});
function $6(e = qc) {
  return ["p2pkh", "p2wpkh", "p2tr"].every((t) => e.ordinaryInputTypes.includes(t));
}
const _k = "11111111111111111111111111111111", Sk = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", U6 = "SysvarRecentB1ockHashes11111111111111111111", H6 = 2, L6 = 4, z6 = 3, N6 = 12;
function _r(e) {
  return { decoded: null, undecodedReason: e };
}
function Ak(e, t) {
  let n = 0n;
  for (let r = 7; r >= 0; r -= 1) n = n << 8n | BigInt(e[t + r]);
  return n.toString();
}
function oh(e) {
  const t = [];
  for (const n of e) {
    if (n.source !== "static") return null;
    t.push(n.address);
  }
  return t;
}
function M6(e, t) {
  const n = t.length >= 4 ? (t[0] | t[1] << 8 | t[2] << 16 | t[3] << 24) >>> 0 : -1;
  return n === H6 && t.length === 12 ? D6(e, t) : n === L6 && t.length === 4 ? F6(e) : _r("unsupported_instruction");
}
function D6(e, t) {
  if (e.length !== 2) return _r("unsupported_instruction");
  const n = oh(e);
  if (!n) return _r("unresolved_account");
  const [r, i] = n;
  return { decoded: { kind: "system-transfer", source: r, destination: i, lamports: Ak(t, 4) }, undecodedReason: null };
}
function F6(e) {
  if (e.length !== 3) return _r("unsupported_instruction");
  const t = oh(e);
  if (!t) return _r("unresolved_account");
  const [n, r, i] = t;
  return r !== U6 ? _r("unsupported_instruction") : { decoded: { kind: "system-advance-nonce", nonceAccount: n, recentBlockhashesSysvar: r, nonceAuthority: i }, undecodedReason: null };
}
function j6(e, t) {
  const n = t.length === 9 && t[0] === z6 && e.length === 3, r = t.length === 10 && t[0] === N6 && e.length === 4;
  if (!n && !r) return _r("unsupported_instruction");
  const i = oh(e);
  if (!i) return _r("unresolved_account");
  const o = Ak(t, 1);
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
function V6(e, t, n) {
  return e === _k ? M6(t, n) : e === Sk ? j6(t, n) : _r("unsupported_program");
}
const W6 = 32, cu = 512, Pa = 256, Uw = 8, Ek = 3, Ik = /* @__PURE__ */ new Map([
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
]), Pk = /* @__PURE__ */ new Set(["1", "10", "8453", "42161", "11155111", "11155420", "84532", "421614"]);
function Tk(e) {
  return Ik.has(e) ? [] : ["review.note.unknownChain"];
}
function Ck(e) {
  const t = Ik.get(e);
  return t === void 0 ? e : `${e} · ${t}`;
}
function zd(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Ok(e) {
  if (typeof e == "bigint") return e;
  if (typeof e != "string" && typeof e != "number" && typeof e != "boolean" && !Array.isArray(e)) return null;
  try {
    return BigInt(e);
  } catch {
    return null;
  }
}
function ui(e, t) {
  if (/^u?int\d*$/.test(e)) {
    const n = Ok(t);
    return n === null ? JSON.stringify(t) ?? String(t) : n.toString();
  }
  return typeof t == "string" ? t : JSON.stringify(t) ?? String(t);
}
class Hw extends Error {
}
function Nd(e, t, n, r, i, o) {
  if (i > W6) {
    o.omitted += 1;
    return;
  }
  const a = e[t];
  if (a !== void 0) {
    if (!Object.hasOwn(e, t) || !Array.isArray(a) || n === null || n === void 0) throw new Hw(r);
    const s = Object(n), c = new Set(a.map((d) => d.name));
    for (const d of a) Nd(e, d.type, s[d.name], r ? `${r}.${d.name}` : d.name, i + 1, o);
    if (typeof n == "object")
      for (const d of Object.keys(n)) c.has(d) || o.uncovered.push(r ? `${r}.${d}` : d);
    return;
  }
  if (t !== "bytes" && t !== "string" && t.endsWith("]")) {
    if (!Array.isArray(n)) throw new Hw(r);
    const s = t.slice(0, t.lastIndexOf("["));
    n.length === 0 && o.covered.push({ path: r, type: t, value: "[]" }), n.forEach((c, d) => Nd(e, s, c, `${r}[${d}]`, i + 1, o));
    return;
  }
  o.covered.push({ path: r, type: t, value: ui(t, n) });
}
function q6(e, t) {
  const n = /* @__PURE__ */ new Set(), r = (i) => {
    const o = /^\w*/.exec(i)[0];
    if (!(n.has(o) || !e[o])) {
      n.add(o);
      for (const a of e[o]) r(a.type);
    }
  };
  return r(t), n;
}
const Rk = [["token", "address"], ["amount", "uint160"], ["expiration", "uint48"], ["nonce", "uint48"]], Bk = [["token", "address"], ["amount", "uint256"]], G6 = { primaryType: "Permit", types: { Permit: [["owner", "address"], ["spender", "address"], ["value", "uint256"], ["nonce", "uint256"], ["deadline", "uint256"]] } }, Z6 = { primaryType: "PermitSingle", types: { PermitSingle: [["details", "PermitDetails"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: Rk } }, Y6 = { primaryType: "PermitBatch", types: { PermitBatch: [["details", "PermitDetails[]"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: Rk } }, X6 = {
  primaryType: "PermitTransferFrom",
  types: { PermitTransferFrom: [["permitted", "TokenPermissions"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: Bk }
}, J6 = {
  primaryType: "PermitBatchTransferFrom",
  types: { PermitBatchTransferFrom: [["permitted", "TokenPermissions[]"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: Bk }
};
function Ta(e, t, n) {
  if (t !== n.primaryType) return !1;
  const r = q6(e, t), i = Object.keys(n.types);
  return r.size !== i.length || !i.every((o) => r.has(o)) ? !1 : i.every((o) => {
    const a = e[o], s = n.types[o];
    return Array.isArray(a) && a.length === s.length && a.every((c, d) => c.name === s[d][0] && c.type === s[d][1]);
  });
}
const Lw = (1n << 256n) - 1n, Q6 = (1n << 160n) - 1n;
function du(e, t, n, r, i) {
  const o = Ok(t), a = o === n;
  return {
    field: {
      label: e,
      ...i === void 0 ? {} : { index: i },
      value: o === null ? ui("string", t) : o.toString(),
      ...a ? { shownAs: r, notes: ["review.note.exactInDetails"] } : { notes: ["review.note.rawTokenUnits"] }
    },
    isMax: a
  };
}
function Pi(e) {
  return typeof e == "string" ? e : ui("string", e);
}
function lu(e, t, n) {
  return { label: e, value: ui("uint256", t), time: "unix-seconds", notes: [n] };
}
function zw(e) {
  const t = e.filter((o) => o.isMax), n = e.filter((o) => !o.isMax), r = n.slice(0, Math.max(0, Ek - t.length)), i = n.length - r.length;
  return {
    rows: [
      ...[...t, ...r].flatMap((o) => o.rows()),
      ...i > 0 ? [{ label: "review.field.moreTokens", value: "", notes: [{ key: "review.note.moreEntriesInDetails", count: i }] }] : []
    ],
    maxima: t.length
  };
}
function Nw(e, t, n, r) {
  return t.maxima <= Ek ? [e, ...t.rows, r] : [
    e,
    { label: "review.field.maxEntries", value: String(t.maxima), notes: [{ key: "review.note.ofEntries", count: n }] },
    r,
    ...t.rows
  ];
}
function e3(e, t, n) {
  const r = ["review.warning.tokenAuthorization"];
  if (Ta(e, t, G6)) {
    const a = du("review.field.permitAmount", n.value, Lw, "review.value.unlimited");
    return {
      kind: "review.kind.erc2612Permit",
      warnings: a.isMax ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: [
        { label: "review.field.spender", value: Pi(n.spender), elide: !0 },
        a.field,
        lu("review.field.permitDeadline", n.deadline, "review.note.permitDeadline")
      ],
      identity: [
        { label: "review.field.permitOwner", value: Pi(n.owner), elide: !0 },
        { label: "review.field.permitNonce", value: ui("uint256", n.nonce) }
      ]
    };
  }
  const i = Ta(e, t, Z6);
  if (i || Ta(e, t, Y6)) {
    const a = i ? [n.details] : Array.isArray(n.details) ? n.details : [], s = zw(a.map((c, d) => {
      const l = zd(c) ? c : {}, u = du("review.field.permitTokenAmount", l.amount, Q6, "review.value.unlimited", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [
          u.field,
          { label: "review.field.permitToken", index: d + 1, value: Pi(l.token), elide: !0 },
          { label: "review.field.permitExpiration", index: d + 1, value: ui("uint48", l.expiration), notes: ["review.note.permit2Expiration"] }
        ]
      };
    }));
    return {
      kind: "review.kind.permit2Allowance",
      warnings: s.maxima > 0 ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: Nw(
        { label: "review.field.spender", value: Pi(n.spender), elide: !0 },
        s,
        a.length,
        lu("review.field.signatureDeadline", n.sigDeadline, "review.note.signatureDeadline")
      ),
      identity: []
    };
  }
  const o = Ta(e, t, X6);
  if (o || Ta(e, t, J6)) {
    const a = o ? [n.permitted] : Array.isArray(n.permitted) ? n.permitted : [], s = zw(a.map((c, d) => {
      const l = zd(c) ? c : {}, u = du("review.field.permitTokenAmount", l.amount, Lw, "review.value.maximumOneTime", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [u.field, { label: "review.field.permitToken", index: d + 1, value: Pi(l.token), elide: !0 }]
      };
    }));
    return {
      kind: "review.kind.permit2Transfer",
      warnings: s.maxima > 0 ? ["review.warning.oneTimeTransfer", "review.warning.maximumOneTimeTransfer"] : ["review.warning.oneTimeTransfer"],
      summary: Nw(
        // The Permit2 contract signs msg.sender as the spender; this is the value in the message.
        { label: "review.field.spender", value: Pi(n.spender), elide: !0 },
        s,
        a.length,
        lu("review.field.permitDeadline", n.deadline, "review.note.signatureDeadline")
      ),
      identity: [{ label: "review.field.permitNonce", value: ui("uint256", n.nonce) }]
    };
  }
  return null;
}
function Kk(e) {
  return e.length <= cu ? { name: e } : { name: `${e.slice(0, cu / 2)} … ${e.slice(-cu / 4)}`, notes: ["review.note.pathShortened"] };
}
function uu(e) {
  const { name: t, notes: n } = Kk(`${e.path} (${e.type})`);
  return { label: "review.field.typedField", name: t, value: e.value, ...n ? { notes: n } : {} };
}
function t3(e, t) {
  const n = e, r = zd(n.domain) ? n.domain : {}, i = n.types, o = {
    EIP712Domain: rk({ domain: r }),
    ...i
  }, a = di(t.publicKey).eth;
  if (!a) throw new Error("EIP-712 review requires a secp256k1 signing key");
  const s = { covered: [], uncovered: [], omitted: 0 };
  Nd(o, "EIP712Domain", r, "domain", 0, s);
  const c = s.covered, d = s.uncovered, l = new Set(o.EIP712Domain.map((U) => U.name)), u = (U, L) => {
    if (!Object.hasOwn(r, U)) return [];
    const R = l.has(U), D = o.EIP712Domain.find((I) => I.name === U), V = R && D ? ui(D.type, r[U]) : Pi(r[U]);
    return [{
      label: L,
      value: U === "chainId" ? Ck(V) : V,
      notes: [...U === "chainId" ? Tk(V) : [], ...R ? [] : ["review.note.notInTypedHash"]]
    }];
  }, f = n.primaryType !== "EIP712Domain", p = zd(n.message) ? n.message : {}, y = { covered: [], uncovered: d, omitted: 0 };
  f ? Nd(o, n.primaryType, n.message, "", 0, y) : n.message !== void 0 && d.push("message");
  const g = y.covered, w = s.omitted + y.omitted;
  let m = null;
  try {
    m = f ? e3(o, n.primaryType, p) : null;
  } catch {
    m = null;
  }
  const v = g.slice(0, Uw).map((U) => U.type === "address" ? { ...uu(U), elide: !0 } : uu(U)), x = Math.max(0, g.length - Uw) + w;
  x > 0 && v.push({ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInstructionsInDetails", count: x }] });
  const b = (U, L = 0) => {
    const R = Math.max(0, U.length - Pa) + L;
    return [
      ...U.slice(0, Pa).map(uu),
      ...R > 0 ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: R }] }] : []
    ];
  }, k = JSON.stringify(n, null, 2), B = [
    { title: "review.group.typedDomain", fields: b(c, s.omitted) },
    ...f ? [{ title: "review.group.typedMessage", fields: b(g, y.omitted) }] : [],
    ...d.length > 0 ? [{
      title: "review.group.notInTypedHash",
      fields: [
        ...d.slice(0, Pa).map((U) => {
          const L = Kk(U);
          return { label: "review.field.typedField", name: L.name, value: "", notes: ["review.note.notInTypedHash", ...L.notes ?? []] };
        }),
        ...d.length > Pa ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: d.length - Pa }] }] : []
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
const Mw = 3, Dw = 3, n3 = 3;
function $k(e) {
  return e === _k ? ["review.note.systemProgram"] : e === Sk ? ["review.note.tokenProgram"] : [];
}
function Ms(e) {
  return e.length / 2;
}
function Uk(e) {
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
function r3(e) {
  return e.kind === "spl-transfer-checked" ? "TransferChecked" : "Transfer";
}
function Fw(e) {
  return {
    label: "review.field.undecodedInstruction",
    value: e.programId,
    notes: [{ key: "review.note.dataBytes", count: Ms(e.dataHex) }, "review.note.notDecoded"]
  };
}
function i3(e, t) {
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
function jw(e) {
  return e === 0 ? [] : [{ label: "review.field.durableNonce", value: "", ...e > 1 ? { notes: [{ key: "review.note.nonceAdvances", count: e }] } : {} }];
}
function o3(e) {
  const t = Uk(e).map((r) => r.label === "review.field.amount" ? r : { ...r, elide: !0 }), n = ["review.field.amount", "review.field.to", "review.field.toTokenAccount", "review.field.mint", "review.field.from", "review.field.fromTokenAccount"];
  return [...t].sort((r, i) => n.indexOf(r.label) - n.indexOf(i.label));
}
const Md = (e) => e.kind !== "system-advance-nonce";
function a3(e) {
  if (e.instructions.length === 1) {
    const [a] = e.instructions;
    return a.decoded ? Md(a.decoded) ? o3(a.decoded) : jw(1) : [{ ...Fw(a), elide: !0 }];
  }
  let t = 0, n = 0, r = 0;
  const i = e.instructions.flatMap((a) => {
    const s = a.decoded;
    return s && Md(s) ? (t += 1, t <= Mw ? i3(s, t) : []) : s ? (n += 1, []) : (r += 1, r <= Dw ? [{ ...Fw(a), elide: !0 }] : []);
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
    ...o("review.field.moreTransfers", "review.note.moreInDetails", t, Mw),
    ...o("review.field.moreUndecoded", "review.note.moreInstructionsInDetails", r, Dw),
    ...jw(n)
  ];
}
function s3(e) {
  return Md(e) ? [
    { label: "review.field.instruction", value: r3(e) },
    ...Uk(e),
    ...e.kind === "system-transfer" ? [] : [{ label: "review.field.authority", value: e.authority }]
  ] : [
    { label: "review.field.instruction", value: "AdvanceNonceAccount" },
    { label: "review.field.nonceAccount", value: e.nonceAccount },
    { label: "review.field.recentBlockhashesSysvar", value: e.recentBlockhashesSysvar },
    { label: "review.field.nonceAuthority", value: e.nonceAuthority }
  ];
}
function c3(e) {
  return e.map((t) => t.index).join(", ");
}
function d3(e) {
  const t = e.decoded, n = {
    label: "review.field.data",
    value: e.dataHex,
    notes: [{ key: "review.note.bytes", count: Ms(e.dataHex) }, ...t ? [] : ["review.note.notDecoded"]]
  };
  return {
    title: "review.group.instruction",
    index: e.index + 1,
    fields: [
      { label: "review.field.program", value: e.programId, notes: $k(e.programId) },
      ...t ? s3(t) : [],
      { label: "review.field.accountIndexes", value: c3(e.accounts) },
      n
    ]
  };
}
function l3(e) {
  const t = e.instructions.length === 1 ? e.instructions[0].decoded : null;
  return {
    kind: !t || !Md(t) ? "review.kind.solanaTransaction" : t.kind === "system-transfer" ? "review.kind.solanaSystemTransfer" : "review.kind.solanaTokenTransfer",
    signer: { label: "review.field.signingKey", value: e.expectedSigner.address, elide: !0 },
    summary: a3(e),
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
            ...$k(n.address)
          ]
        }))
      },
      ...e.instructions.map(d3),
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
function ff(e) {
  return Pk.has(e.chainId) ? { label: "review.field.value", value: e.value, native: "eth" } : { label: "review.field.value", value: e.value, notes: ["review.note.wei"] };
}
function Hk(e) {
  return e.to === null ? { label: "review.field.contract", value: "", notes: ["review.note.contractCreation"] } : { label: "review.field.contract", value: e.to };
}
function Lk(e) {
  return (e.decoded?.arguments ?? []).map((t, n) => ({
    label: "review.field.argument",
    index: n + 1,
    name: `${t.name} (${t.type})`,
    value: t.value
  }));
}
function u3(e) {
  if (e.decoded) {
    const n = { label: "review.field.call", value: e.decoded.signature }, r = Lk(e).map((i) => i.name?.endsWith(" (address)") ? { ...i, elide: !0 } : i);
    return r.length <= n3 ? [n, ...r] : [{ ...n, notes: [{ key: "review.note.argumentsInDetails", count: r.length }] }];
  }
  if (e.calldata === "0x") return [];
  const t = [{ key: "review.note.dataBytes", count: e.calldataBytes }, "review.note.notDecoded"];
  return e.to === null || e.selector === null ? [{ label: "review.field.initCode", value: "", notes: t }] : [{ label: "review.field.selector", value: e.selector, notes: t }];
}
const Vw = ((1n << 256n) - 1n).toString();
function f3(e) {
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
    const i = r.value === Vw;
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
    const i = r.value === Vw;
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
function p3(e) {
  const t = { label: "review.field.chainId", value: Ck(e.chainId), notes: Tk(e.chainId) };
  if (e.to !== null && e.calldata === "0x")
    return { kind: "review.kind.evmTransaction", summary: [Pk.has(e.chainId) ? { label: "review.field.nativeTransfer", value: e.value, native: "eth", unit: "symbol", to: e.to } : { label: "review.field.nativeTransfer", value: e.value, notes: ["review.note.wei"], to: e.to }, t] };
  const n = f3(e);
  return n ? {
    kind: n.kind,
    ...n.warnings ? { warnings: n.warnings } : {},
    // The native value the transaction carries, as encoded, never assumed to be zero.
    summary: [...n.lead, { label: "review.field.tokenContract", value: e.to, elide: !0 }, ff(e), t]
  } : { kind: "review.kind.evmTransaction", summary: [{ ...Hk(e), elide: !0 }, ff(e), ...u3(e), t] };
}
function h3(e, t) {
  const n = di(t.publicKey).eth;
  if (!n) throw new Error("EVM review requires a secp256k1 signing key");
  const r = (s, c) => c === void 0 ? [] : [{ label: s, value: c, notes: ["review.note.wei"] }], { kind: i, summary: o, warnings: a } = p3(e);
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
          Hk(e),
          ff(e),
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
          ...Lk(e)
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
            notes: [{ key: "review.note.bytes", count: Ms(e.unsignedTransactionHex) - 1 }],
            raw: !0
          },
          { label: "review.field.digest", value: `0x${t.digest}` }
        ]
      }
    ]
  };
}
function zk(e, t) {
  return [...e.filter((n) => !t(n)), ...e.filter(t)];
}
function y3(e, t) {
  const n = (a) => a.toString(), r = { label: "review.field.network", value: e.network, notes: ["review.note.requesterNetwork"] }, i = zk(e.outputs, (a) => a.sameKey).map((a) => a.sameKey ? { label: "review.field.returnToKey", value: n(a.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(a.amountSats), native: "btc", unit: "symbol", to: a.address }), o = e.outputs.filter((a) => !a.sameKey).map((a) => ({ label: "review.field.recipientAddress", value: a.address }));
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
            notes: [{ key: "review.note.bytes", count: Ms(e.unsignedTransaction) }],
            raw: !0
          },
          { label: "review.field.prevoutScript", value: e.prevoutScriptPubKey }
        ]
      }
    ]
  };
}
const Ww = {
  p2pkh: "review.note.scriptP2pkh",
  p2sh: "review.note.scriptP2sh",
  p2wpkh: "review.note.scriptP2wpkh",
  p2wsh: "review.note.scriptP2wsh",
  p2tr: "review.note.scriptP2tr"
};
function w3(e, t) {
  const n = (f) => f.toString(), r = t.boundary.kind === "account", i = e.addressType === "p2pkh", o = `${e.rate.lower} – ${e.rate.upper} sat/vB`, a = r ? "review.field.returnToAccount" : "review.field.returnToKey", s = r ? "review.field.netLeavingAccount" : "review.field.netLeaving", c = r ? "review.note.sameAccountReturn" : "review.note.sameKeyReturn", d = zk(e.outputs, (f) => f.returned).map((f) => f.returned ? { label: a, value: n(f.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(f.amountSats), native: "btc", unit: "symbol", to: f.address }), l = e.outputs.filter((f) => !f.returned).map((f) => ({ label: "review.field.recipientAddress", value: f.address })), u = i ? ["review.note.legacyAmountFromParent", "review.note.legacyNoAmountField"] : ["review.note.nativeAmountSupplied", "review.note.nativeFormOnly"];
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
          { label: "review.field.addressType", value: e.addressType, notes: [Ww[e.addressType]] },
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
              notes: [Ww[f.kind], f.returned ? c : "review.note.recipient"]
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
            notes: [{ key: "review.note.bytes", count: Ms(e.unsignedTransaction) }],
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
const g3 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function Ua(e) {
  let t = 0;
  for (; t < e.length && e[t] === 0; ) t += 1;
  let n = 0n;
  for (const i of e) n = n << 8n | BigInt(i);
  let r = "";
  for (; n > 0n; )
    r = g3[Number(n % 58n)] + r, n /= 58n;
  return "1".repeat(t) + r;
}
class Nk extends Error {
  code;
  constructor(t, n) {
    super(n), this.name = "SolanaMessageError", this.code = t;
  }
}
const Pc = 1232, qw = 64, Ca = 32, m3 = 32, Gw = 128, Zw = 256;
function ct(e, t) {
  throw new Nk(e, t);
}
function Yw(e) {
  let t = "";
  for (const n of e) t += n.toString(16).padStart(2, "0");
  return t;
}
function b3(e) {
  return e < 128 ? 1 : e < 16384 ? 2 : 3;
}
function v3(e, t, n = "compact-u16") {
  let r = 0;
  for (let i = 0; ; i += 1) {
    t + i >= e.length && ct("truncated", `message ends inside ${n}`);
    const o = e[t + i];
    o === 0 && i !== 0 && ct("invalid_compact_u16", `${n} is not minimally encoded`);
    const a = (o & 128) === 0;
    if (i === 2 && !a && ct("invalid_compact_u16", `${n} is longer than three bytes`), r |= (o & 127) << 7 * i, r > 65535 && ct("invalid_compact_u16", `${n} exceeds 65535`), a) return { value: r, length: i + 1 };
  }
}
class k3 {
  bytes;
  offset = 0;
  constructor(t) {
    this.bytes = t;
  }
  get remaining() {
    return this.bytes.length - this.offset;
  }
  u8(t) {
    return this.remaining < 1 && ct("truncated", `message ends before ${t}`), this.bytes[this.offset++];
  }
  take(t, n) {
    this.remaining < t && ct("truncated", `message ends inside ${n}`);
    const r = this.bytes.subarray(this.offset, this.offset + t);
    return this.offset += t, r;
  }
  compactU16(t) {
    const { value: n, length: r } = v3(this.bytes, this.offset, t);
    return this.offset += r, n;
  }
}
function Mk(e) {
  if (typeof e == "object" && e !== null) {
    for (const t of Object.values(e)) Mk(t);
    Object.freeze(e);
  }
  return e;
}
function x3(e, t) {
  e instanceof Uint8Array || ct("invalid_input", "message must be a byte array"), (!(t instanceof Uint8Array) || t.length !== Ca) && ct("invalid_input", "expected public key must be 32 bytes"), e.length > Pc - 1 - qw && ct("packet_too_large", `message of ${e.length} bytes cannot fit a ${Pc}-byte transaction`);
  const n = new Uint8Array(e), r = Ua(new Uint8Array(t)), i = new k3(n), o = i.u8("message prefix");
  let a = "legacy", s = o;
  if ((o & Gw) !== 0) {
    const R = o & ~Gw;
    R !== 0 && ct("unsupported_version", `Solana message version ${R} is not supported`), a = "v0", s = i.u8("required signature count");
  }
  const c = i.u8("read-only signed account count"), d = i.u8("read-only unsigned account count"), l = i.compactU16("account key count"), u = i.take(l * Ca, "account keys"), f = Array.from({ length: l }, (R, D) => Ua(u.subarray(D * Ca, (D + 1) * Ca))), p = Ua(i.take(m3, "recent blockhash")), y = [];
  for (let R = i.compactU16("instruction count"); R > 0; R -= 1) {
    const D = i.u8("instruction program id index"), V = i.take(i.compactU16("instruction account count"), "instruction account indexes"), I = i.take(i.compactU16("instruction data length"), "instruction data");
    y.push({ programIdIndex: D, accountIndexes: V, data: I });
  }
  const g = [];
  if (a === "v0")
    for (let R = i.compactU16("address table lookup count"); R > 0; R -= 1) {
      const D = i.take(Ca, "address table key"), V = i.take(i.compactU16("writable lookup index count"), "writable lookup indexes"), I = i.take(i.compactU16("read-only lookup index count"), "read-only lookup indexes");
      g.push({ accountKey: D, writableIndexes: V, readonlyIndexes: I });
    }
  i.remaining !== 0 && ct("trailing_bytes", `${i.remaining} bytes follow the message`), s + d > l && ct("invalid_header", "header counts more signed and read-only unsigned accounts than the message carries"), c >= s && ct("invalid_header", "header leaves no writable signer to pay the fee");
  let w = 0, m = 0;
  for (const R of g)
    R.writableIndexes.length + R.readonlyIndexes.length === 0 && ct("invalid_address_table_lookup", "an address table lookup loads no account"), w += R.writableIndexes.length, m += R.readonlyIndexes.length;
  const v = l + w + m;
  v > Zw && ct("invalid_address_table_lookup", `message addresses ${v} accounts; the limit is ${Zw}`);
  for (const R of y) {
    (R.programIdIndex === 0 || R.programIdIndex >= l) && ct("invalid_program_id_index", `instruction program id index ${R.programIdIndex} is not a static non-payer key`);
    for (const D of R.accountIndexes)
      D >= v && ct("invalid_account_index", `instruction account index ${D} is outside the message's ${v} accounts`);
  }
  const x = b3(s) + s * qw + n.length;
  x > Pc && ct("packet_too_large", `signed transaction would be ${x} bytes; the limit is ${Pc}`);
  const b = f.indexOf(r);
  (b === -1 || b >= s) && ct("signer_not_required", "the expected key is not a required signer of this message");
  const k = f.map((R, D) => ({
    index: D,
    address: R,
    signer: D < s,
    writable: D < s ? D < s - c : D < l - d
  })), B = g.map((R) => ({
    accountKey: Ua(R.accountKey),
    writableIndexes: Array.from(R.writableIndexes),
    readonlyIndexes: Array.from(R.readonlyIndexes)
  })), U = (R) => {
    if (R < l) return { source: "static", ...k[R] };
    const D = R - l < w;
    let V = R - l - (D ? 0 : w);
    for (const [I, E] of B.entries()) {
      const _ = D ? E.writableIndexes : E.readonlyIndexes;
      if (V < _.length)
        return { source: "lookup", index: R, lookupIndex: I, accountKey: E.accountKey, tableIndex: _[V], writable: D };
      V -= _.length;
    }
    throw new Error("account index was validated against the lookup tables");
  }, L = y.map((R, D) => {
    const V = f[R.programIdIndex], I = Array.from(R.accountIndexes, U);
    return {
      index: D,
      programIdIndex: R.programIdIndex,
      programId: V,
      accounts: I,
      dataHex: Yw(R.data),
      ...V6(V, I, R.data)
    };
  });
  return Mk({
    version: a,
    messageHex: Yw(n),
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
function Yr(e, t) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new h("invalid_payload", `${t} must be an object`);
  return e;
}
function Tc(e, t) {
  if (typeof e != "string" || e.length === 0) throw new h("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function Mi(e, t, n) {
  if (Object.keys(e).some((r) => !t.includes(r)))
    throw new h("invalid_payload", `${n} carries unsupported fields; script trees are not supported`);
}
function ah(e) {
  if (e && typeof e == "object") {
    for (const t of Object.values(e)) ah(t);
    Object.freeze(e);
  }
  return e;
}
function sh(e, t) {
  if (Wc(e), t && typeof t == "object") {
    const n = t.release;
    Wc(n), n && typeof n == "object" && Wc(n.signingContext);
  }
}
function Dk(e) {
  const t = Yr(e, "sign request");
  A6(t), sh(t.signingContext, t.context), pn(t);
  const n = Yr(structuredClone(t), "sign request");
  Mi(n, ["material", "scheme", "signingContext", "context"], "sign request");
  const r = Yr(n.material, "material");
  Mi(r, ["name", "envelope"], "material");
  const i = Yr(r.envelope, "envelope");
  Mi(i, ["ciphertext", "nonce", "wrap_meta"], "envelope");
  const o = Rp(n.context);
  Mi(Yr(o, "context"), ["v", "purpose", "requestId", "grantId", "display", "release", "agent", "expiresAt", "signature"], "sign context");
  let a;
  try {
    a = cp(n.scheme);
  } catch {
    throw new h("invalid_payload", "unsupported signing scheme");
  }
  const s = Yr(n.signingContext, "signingContext");
  return s.kind === "solana-transaction-v1" && xl(s), ah({
    material: {
      name: Tc(r.name, "material.name"),
      envelope: {
        ciphertext: Tc(i.ciphertext, "envelope.ciphertext"),
        nonce: Tc(i.nonce, "envelope.nonce"),
        wrap_meta: Tc(i.wrap_meta, "envelope.wrap_meta")
      }
    },
    scheme: a,
    signingContext: s,
    context: o
  });
}
function _t() {
  throw new h("invalid_sign_binding", "signing approval is missing or does not match its signed binding; update Avibe and recreate the request");
}
function pf(e, t, n) {
  sh(e.signingContext, e.context), Bp({ context: e.context, expectedPurpose: "sign", secret: { name: e.material.name, kind: "keypair" } });
  const r = e.context.release;
  (!r || Array.isArray(r)) && _t();
  const i = t.kind === "message";
  !i && (t.kind !== "digest" || !/^[0-9a-f]{64}$/.test(t.digest)) && _t();
  const o = $t(e.material.envelope).recordMetadata, a = o?.kind === "hd-seed" ? Lp(e, o) : void 0;
  a && a.publicKey !== n && _t();
  const s = vi(e.signingContext);
  if (Mi(r, ["name", "scheme", i ? "messageHex" : "digest", "publicKey", "signingContext", ...a || s ? ["signingKey"] : [], ...a ? ["derivation"] : [], ...s ? ["sandboxCohort"] : []], "sign context.release"), s && vi(e.signingContext)) {
    const c = a ? qc.hdInputTypes : qc.ordinaryInputTypes;
    ["p2pkh", "p2wpkh", "p2tr"].every((f) => c.includes(f) && qc.ecdsaReturnTypes.includes(f)) || _t();
    const d = Yr(r.signingKey, "sign context.release.signingKey");
    Mi(d, ["secret_id", "public_key", "envelope_sha256"], "sign context.release.signingKey");
    const l = Yr(r.sandboxCohort, "sign context.release.sandboxCohort");
    Mi(l, ["buildHash", "manifestHash"], "sign context.release.sandboxCohort"), (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || !/^(02|03)[0-9a-f]{64}$/.test(n) || d.public_key !== n || r.publicKey !== n || d.envelope_sha256 !== ap(e.material.envelope) || Object.keys(l).length !== 2 || l.buildHash !== de.buildHash || typeof l.manifestHash != "string" || !/^sha256-[A-Za-z0-9+/]{43}=$/.test(l.manifestHash)) && _t();
    const u = l.manifestHash.slice(7);
    J(W(u)) !== u && _t(), a && (a.selection.chain !== "bitcoin" || a.selection.address_type !== e.signingContext.addressType) && _t();
  }
  if (i) {
    const c = xl(e.signingContext);
    (t.messageHex !== c.messageHex || r.messageHex !== t.messageHex || e.scheme !== "ed25519" || !/^[0-9a-f]{64}$/.test(n) || r.publicKey !== n) && _t();
  } else (e.scheme === "ed25519" || e.signingContext.kind === "solana-transaction-v1" || r.digest !== t.digest) && _t();
  (r.name !== e.material.name || r.scheme !== e.scheme || typeof r.publicKey != "string" || r.publicKey.toLowerCase() !== n.toLowerCase() || !r.signingContext || oe(r.signingContext) !== oe(e.signingContext)) && _t();
}
function _3(e) {
  return sh(e.signingContext, e.context), ce(new TextEncoder().encode(yl(e.context)));
}
function Xw(e, t) {
  if (cp(e), e === "ed25519") throw new Error("Ed25519 exact-message signing is reviewed structurally and has no prose description");
  if (!/^(02|03)[0-9a-fA-F]{64}$/.test(t)) throw new Error("signing public key must be compressed secp256k1");
  return e === sp ? `BIP340 raw Schnorr (untweaked internal key)
internal key: ${t.slice(2).toLowerCase()}` : e === ds ? ee("bitcoin.signingIdentity", { key: t.slice(2).toLowerCase() }) : `${e === sl ? "ECDSA secp256k1 recoverable" : "ECDSA secp256k1 DER"}
public key: ${t.toLowerCase()}`;
}
function S3(e, t) {
  const n = xl(e.signingContext);
  pf(e, { kind: "message", messageHex: n.messageHex }, t);
  let r;
  try {
    r = x3(Vf(n.messageHex), nn(t));
  } catch (i) {
    throw i instanceof Nk ? new h("invalid_payload", `Solana message cannot be signed (${i.code}): ${i.message}`) : i;
  }
  return r.messageHex !== n.messageHex && _t(), { payload: { kind: "message", messageHex: r.messageHex }, review: l3(r) };
}
function A3(e, t, n) {
  const r = e.signingContext;
  if (r.kind === "solana-transaction-v1" && _t(), vi(r)) {
    if (e.scheme !== md) throw new h("invalid_payload", "Legacy/Native Bitcoin contexts require the DER ECDSA scheme");
    const a = xk(r, r.digest, t, n?.bitcoinReturnKeys);
    return pf(e, { kind: "digest", digest: a.digest }, t), {
      payload: { kind: "digest", digest: a.digest },
      display: Xw(e.scheme, t),
      review: w3(a.facts, {
        scheme: e.scheme,
        digest: a.digest,
        publicKey: t,
        boundary: n ? { kind: "account", index: n.selection.account, path: n.path } : { kind: "key" }
      })
    };
  }
  let i = b6(r);
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    if (e.scheme !== ds)
      throw new h("invalid_payload", "Bitcoin Taproot contexts require the BIP341 key-path signing scheme");
  } else {
    if (e.scheme === ds)
      throw new h("invalid_payload", "the BIP341 key-path signing scheme requires a Bitcoin Taproot context");
    if (r.kind !== "avault-agent-operation" && e.scheme !== sl && e.scheme !== md)
      throw new h("invalid_payload", "EVM signing contexts require an ECDSA scheme");
  }
  let o;
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    const a = yk(r, i.digest, t);
    i = { digest: a.digest, challenge: i.challenge, display: a.display }, o = a.facts;
  }
  return pf(e, { kind: "digest", digest: i.digest }, t), {
    payload: { kind: "digest", digest: i.digest },
    display: `${Xw(e.scheme, t)}
scheme: ${e.scheme}
${i.display}`,
    ...i.evm ? { review: h3(i.evm, { publicKey: t, scheme: e.scheme, digest: i.digest }) } : {},
    ...o ? { review: y3(o, { scheme: e.scheme, digest: i.digest }) } : {},
    ...E3(i.typedData, { publicKey: t, scheme: e.scheme, digest: i.digest })
  };
}
function E3(e, t) {
  if (e === void 0) return {};
  try {
    const n = t3(e, t);
    return Dv(JSON.parse(JSON.stringify(n))), { review: n };
  } catch {
    return {};
  }
}
function Fk(e) {
  const t = $t(e.material.envelope), n = On(e.material.name, t.recordMetadata), r = t.recordMetadata?.kind === "hd-seed" ? Lp(e, t.recordMetadata) : void 0, i = r ? {
    name: e.material.name,
    kind: "keypair",
    publicKey: r.publicKey,
    ...r.selection.chain === "solana" ? { curve: "ed25519" } : {}
  } : n;
  v6(e.scheme, e.signingContext, i);
  const o = i.publicKey, a = e.signingContext.kind === "solana-transaction-v1" ? S3(e, o) : A3(e, o, r);
  if (r && !vi(e.signingContext)) {
    const s = `#${r.selection.account} · ${r.path}${r.selection.chain === "bitcoin" ? " · Taproot" : ""}`;
    if (a.review) {
      const c = [{ label: "review.field.walletAccount", value: s }];
      a.review = { ...a.review, summary: [...a.review.summary, ...c], details: [{ title: "review.group.hdAccount", fields: c }, ...a.review.details] };
    } else if (typeof a.display == "string") {
      const c = di(r.publicKey).eth;
      (!c || r.selection.chain !== "evm") && _t(), a.display = `${ee("review.field.walletAccount")}: ${s}
${ee("review.field.signingAddress")}: ${c}

${a.display}`;
    }
  }
  return { unpacked: t, recordContext: n, content: a, ...r ? { hd: r } : {} };
}
function I3(e) {
  const t = Dk(e), { unpacked: n, recordContext: r, content: i } = Fk(t), o = _3(t);
  return ah({ request: t, verified: i, unpacked: n, recordContext: r, challenge: [...o], ...n.recordMetadata?.kind === "hd-seed" ? { hd: Lp(t, n.recordMetadata) } : {} });
}
async function jk(e, t, n, r = !0) {
  const i = Dk(e.request), o = Fk(i);
  (!e.verified || oe(e.verified.payload) !== oe(o.content.payload)) && _t();
  const a = await tr(n, t);
  return Td({ context: i.context, rootMetadata: a, expectedPurpose: "sign" }), ra([i.context]), r && (o.hd ? await wl({ sealed: o.unpacked.sealed, vmk: t, context: o.recordContext, identity: o.hd }, () => {
  }) : vi(i.signingContext) && await Vk(o, t, () => {
  })), { request: i, ...o };
}
async function Jw(e, t, n) {
  return (await jk(e, t, n)).content;
}
async function Vk(e, t, n) {
  const { recordContext: r } = e;
  (r.kind !== "keypair" || !r.publicKey || r.curve === "ed25519") && _t();
  const i = await on(e.unpacked.sealed, t, r);
  try {
    return X(Ee.getPublicKey(i, !0)) !== r.publicKey && _t(), n(i);
  } finally {
    i.fill(0);
  }
}
async function Qw(e, t, n, r) {
  const i = await jk(e, t, n, !vi(e.request.signingContext)), { request: o, content: a, unpacked: s, recordContext: c, hd: d } = i;
  if (vi(o.signingContext)) {
    if (!r || a.payload.kind !== "digest") throw new h("invalid_sign_binding", "new Bitcoin signing requires the current scoped authorization lease");
    const l = d?.publicKey ?? c.publicKey, u = a.payload.digest, f = (p) => {
      r(), ra([o.context]);
      const y = ys(p, u, o.scheme);
      return K6(o.signingContext, u, l, y.signature, d?.bitcoinReturnKeys), r(), y;
    };
    return d ? wl({ sealed: s.sealed, vmk: t, context: c, identity: d }, f) : Vk(i, t, f);
  }
  return d ? nP({ request: o, sealed: s.sealed, vmk: t, context: c, identity: d, payload: a.payload }) : a.payload.kind === "message" ? ME(s.sealed, t, c, a.payload.messageHex) : NE(s.sealed, t, c, a.payload.digest, o.scheme);
}
function hf(e, t = e.label) {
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
function P3(e) {
  const { challenge: t, ...n } = e;
  return {
    ...n,
    ...t ? { challenge: J(t) } : {}
  };
}
function yf(e, t) {
  if (typeof e != "object" || e === null) throw new h("invalid_payload", `${t} must be an object`);
  return e;
}
function Di(e, t) {
  if (typeof e == "string" && e.length > 0) return e;
  if (typeof e != "object" || e === null) throw new h("invalid_payload", `${t} must be a text spec`);
  const n = e;
  if (typeof n.text == "string") return Re(n.text);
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
function T3(e) {
  const t = yf(e, "details");
  if (!Array.isArray(t.rows)) throw new h("invalid_payload", "details must contain rows");
  const n = [];
  for (const [r, i] of t.rows.entries()) {
    const o = yf(i, `details.rows[${r}]`), a = o.variant;
    if (a !== void 0 && a !== "text" && a !== "command" && a !== "mono" && a !== "chips")
      throw new h("invalid_payload", `details.rows[${r}].variant is invalid`);
    const s = Di(o.label, `details.rows[${r}].label`);
    if (a === "chips") {
      if (!Array.isArray(o.values)) throw new h("invalid_payload", `details.rows[${r}].values must be an array`);
      const c = o.tone;
      if (c !== void 0 && c !== "default" && c !== "warning")
        throw new h("invalid_payload", `details.rows[${r}].tone is invalid`);
      const d = c === "default" || c === "warning" ? c : void 0;
      n.push({
        label: s,
        values: o.values.map((l, u) => Di(l, `details.rows[${r}].values[${u}]`)),
        variant: "chips",
        ...d !== void 0 ? { tone: d } : {}
      });
      continue;
    }
    n.push({
      label: s,
      value: Di(o.value, `details.rows[${r}].value`),
      ...a !== void 0 ? { variant: a } : {}
    });
  }
  return { rows: n };
}
function C3(e) {
  try {
    return Dv(e);
  } catch (t) {
    throw new h("invalid_payload", t instanceof Error ? t.message : "signing review is malformed");
  }
}
function O3(e) {
  const t = yf(e, "authorization prompt");
  if (t.challenge !== void 0 && (typeof t.challenge != "string" || t.challenge.length === 0))
    throw new h("invalid_payload", "prompt.challenge must be a non-empty string");
  if (t.reviewSession !== void 0 && typeof t.reviewSession != "string")
    throw new h("invalid_payload", "prompt.reviewSession must be a string");
  const n = t.challenge === void 0 ? void 0 : W(t.challenge);
  return {
    title: Di(t.title, "prompt.title"),
    subtitle: Di(t.subtitle, "prompt.subtitle"),
    ...t.body !== void 0 ? { body: Di(t.body, "prompt.body") } : {},
    ...t.details !== void 0 ? { details: T3(t.details) } : {},
    ...t.review !== void 0 ? { review: C3(t.review) } : {},
    ...t.reviewSession !== void 0 ? { reviewSession: t.reviewSession } : {},
    ...n ? { challenge: n } : {},
    label: Di(t.label, "prompt.label")
  };
}
const eg = 320, tg = 220, R3 = 6e4, B3 = 1e3;
function K3(e, t = {}) {
  if (e.uiShowPending) return { ok: !1, code: "sandbox_not_visible", detail: "ui show is still pending" };
  if (!e.documentVisible) return { ok: !1, code: "sandbox_not_visible", detail: "document is not visible" };
  if ((t.requireFocus ?? !0) && !e.documentFocused)
    return { ok: !1, code: "sandbox_not_visible", detail: "document is not focused" };
  if (e.frameWidth < eg || e.frameHeight < tg)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is too small" };
  if (!e.visibleByIntersectionObserver || e.intersectionRatio < 0.99)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is not fully visible" };
  const n = [];
  if (e.embedded) {
    const r = e.parent;
    r ? (r.ageMs > R3 && n.push("parent frame visibility is stale"), (r.frameWidth < eg || r.frameHeight < tg) && n.push("parent frame is too small"), (!r.visibleByIntersectionObserver || r.intersectionRatio < 0.99) && n.push("parent frame is not fully visible"), (r.opacity < 0.99 || !r.pointerEvents) && n.push("parent frame is visually occluded")) : n.push("parent frame visibility is not attested");
  }
  return n.length > 0 ? { ok: !0, warnings: n } : { ok: !0 };
}
function ng(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function Ti(e) {
  if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
  if (typeof e != "string" || e.trim() === "") return;
  const t = Number(e);
  return Number.isFinite(t) ? t : void 0;
}
function So(e) {
  const t = Ti(e);
  if (t !== void 0) return t;
  if (typeof e != "string" || e.trim() === "") return;
  const n = Date.parse(e);
  return Number.isFinite(n) ? n : void 0;
}
function fu(e) {
  return typeof e == "boolean" ? e : void 0;
}
function $3(e) {
  if (typeof e == "boolean") return e;
  if (typeof e == "string")
    return e.toLowerCase() !== "none";
}
function U3(e) {
  if (!e) return;
  const t = ng(e.value);
  if (!t) return;
  const n = ng(t.frame) ?? t, r = Ti(n.frameWidth) ?? Ti(n.width), i = Ti(n.frameHeight) ?? Ti(n.height), o = Ti(n.intersectionRatio), a = fu(n.visibleByIntersectionObserver) ?? fu(n.isVisible) ?? fu(n.visible), s = Ti(n.opacity), c = $3(n.pointerEvents), d = So(t.sampledAt) ?? So(t.measuredAt) ?? So(t.timestamp) ?? So(n.sampledAt) ?? So(n.measuredAt) ?? So(n.timestamp);
  if (r === void 0 || i === void 0 || o === void 0 || a === void 0 || s === void 0 || c === void 0 || d === void 0)
    return;
  const l = Date.now();
  if (!(d > l + B3))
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
function gt(e) {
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
    parent: U3(e.parentSurface?.())
  }), c = (y) => {
    const g = s(), w = K3(g, { requireFocus: y });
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
function Wk(e) {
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
async function H3(e) {
  let t = new TextEncoder().encode(e.value);
  try {
    const n = { name: e.name, kind: "static" }, r = await ji(t, e.vmk, n);
    return { envelope: Vi(r, e.wrapMeta, n) };
  } finally {
    t?.fill(0), t = void 0;
  }
}
async function L3(e) {
  const t = Pr(e.curve), n = zE(t);
  let r = n.privateKey;
  try {
    const i = {
      name: e.name,
      kind: "keypair",
      publicKey: n.publicKey,
      ...t === "ed25519" ? { curve: t } : {}
    }, o = await ji(r, e.vmk, i);
    return {
      envelope: Vi(o, e.wrapMeta, i),
      publicKey: n.publicKey,
      addresses: t === "ed25519" ? { solana: kd(n.publicKey) } : di(n.publicKey)
    };
  } finally {
    r?.fill(0), r = void 0;
  }
}
function ch(e) {
  return (e?.kind ?? "static") === "static";
}
function z3(e, t) {
  if (typeof e != "object" || e === null) throw new h("invalid_payload", "approveRelease item must be an object");
  const n = e;
  return {
    material: t(n.material),
    context: Rp(n.context)
  };
}
function qk(e) {
  const t = e[0]?.context.display;
  if (!t) throw new h("invalid_payload", "approveRelease requires at least one item");
  if (e[0].context.purpose !== "agent-deliver") throw new h("invalid_context", "approveRelease only accepts agent-deliver contexts");
  const n = rw(e[0].context), r = rg(e[0].context);
  for (const a of e) {
    if (a.context.purpose !== "agent-deliver") throw new h("invalid_context", "approveRelease only accepts agent-deliver contexts");
    if (rw(a.context) !== n)
      throw new h("invalid_context", "approveRelease batch contexts must share one signed display block");
    if (rg(a.context) !== r)
      throw new h("invalid_context", "approveRelease batch contexts must share one signed recipient");
  }
  const i = new Set(t.secrets.map((a) => `${a.name}:${a.kind}`));
  for (const a of e) {
    const { recordMetadata: s } = $t(a.material.envelope), c = s?.kind ?? "static";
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
function rg(e) {
  if (!e.grantId) throw new h("invalid_context", "agent delivery context is missing grantId");
  if (!e.agent) throw new h("invalid_context", "agent delivery context is missing agent key");
  return oe({ agent: e.agent, grantId: e.grantId });
}
async function N3(e) {
  if (e.items.length === 0) throw new h("invalid_payload", "approveRelease requires at least one item");
  const t = qk(e.items), n = await tr(e.wrapMeta, e.vmk), r = e.items.map((s) => s.context);
  for (const s of e.items)
    Td({
      context: s.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: e.now
    });
  ra(r, e.now);
  const i = await tP(r);
  await e.confirm({
    ...t,
    challenge: i
  });
  const o = e.now ?? Date.now();
  for (const s of e.items)
    Td({
      context: s.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: o
    });
  e.onApprovalAccepted?.(o), ra(r, o);
  const a = [];
  for (const s of e.items) {
    const { sealed: c, recordMetadata: d } = $t(s.material.envelope);
    if (!ch(d)) throw new h("invalid_payload", "approveRelease requires static protected records");
    a.push(
      await LE(
        c,
        e.vmk,
        eP(s.context),
        On(s.material.name, d),
        await QI(s.context, s.material.name)
      )
    );
  }
  return e.consumeReplayIds !== !1 && await ms(r, o), { blindBoxes: a };
}
const ig = "vault-signing-policy-downgrade", M3 = `avibe:vault:signing-policy-downgrade:v1
`, Oo = 65536, D3 = /^[A-Za-z0-9_-]{1,80}$/, og = ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"];
function he(e) {
  throw new h("policy_context_invalid", e);
}
function Ci(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && he(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && he(`${n} has missing or unknown fields`), r;
}
function wf(e, t) {
  return (typeof e != "string" || e.length === 0) && he(`${t} must be a nonempty string`), e;
}
function pu(e, t) {
  return (typeof e != "string" || !D3.test(e)) && he(`${t} is not a valid ID`), e;
}
function ni(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && he("noncanonical policy base64");
  const r = W(e);
  return (r.length < t || r.length > n || J(r) !== e) && he("policy base64 length or padding is invalid"), r;
}
const F3 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function j3(e) {
  let t = 0n;
  for (const i of e) {
    const o = F3.indexOf(i);
    o < 0 && he("invalid Base58 address"), t = t * 58n + BigInt(o);
  }
  const n = [];
  for (; t > 0n; )
    n.push(Number(t & 255n)), t >>= 8n;
  const r = /^1*/.exec(e)[0].length;
  return Uint8Array.from([...new Array(r).fill(0), ...n.reverse()]);
}
const ag = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
function sg(e, t, n) {
  (!e.startsWith(`bc1${ag[t]}`) || e.length !== (n === 20 ? 42 : 62)) && he("invalid mainnet witness address");
  const r = [...e.slice(4, -6)].map((c) => {
    const d = ag.indexOf(c);
    return d < 0 && he("invalid Bech32 address character"), d;
  });
  let i = 0, o = 0;
  const a = [];
  for (const c of r)
    i = (i << 5 | c) & 65535, o += 5, o >= 8 && (o -= 8, a.push(i >>> o & 255));
  (o >= 5 || (i & (1 << o) - 1) !== 0 || a.length !== n) && he("noncanonical witness address padding");
  const s = Uint8Array.from(a);
  return Mu("bc", t, s) !== e && he("invalid witness address checksum"), s;
}
function V3(e, t) {
  if (e === null) return null;
  const n = wf(e, `addresses.${t}`);
  if (n.length > 128 && he("policy address is too long"), t === "eth")
    (!/^0x[0-9a-fA-F]{40}$/.test(n) || `0x${uv(n.slice(2))}` !== n) && he("noncanonical EIP-55 address");
  else if (t === "btc_segwit") sg(n, 0, 20);
  else if (t === "btc_taproot") sg(n, 1, 32);
  else {
    const r = j3(n);
    t === "solana" ? (r.length !== 32 || Ua(r) !== n) && he("noncanonical Solana address") : (r.length !== 25 || r[0] !== 0 || dv(r.slice(0, 21)) !== n) && he("invalid mainnet P2PKH address");
  }
  return n;
}
function W3(e) {
  return M3 + oe(e);
}
function Gk(e) {
  return ce(new TextEncoder().encode(W3(e)));
}
function fi(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || he("invalid policy expiry"), n <= 0) throw new h("policy_context_expired", "policy context has expired", !0);
  if (n > 15e4) throw new h("policy_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function Zk(e, t, n = Date.now(), r) {
  try {
    const i = JSON.stringify(e);
    (i === void 0 || i.length > Oo) && he("policy context exceeds its size bound"), pn(e);
    const o = Ci(e, ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "change", "factors"], "context");
    (o.v !== 1 || o.purpose !== ig) && he("unsupported policy context version or purpose"), (o.origin !== t.origin || o.rpId !== t.hostname) && he("policy origin or RP does not match this sandbox");
    const a = wf(o.expiresAt, "expiresAt"), s = Date.parse(a);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(a) || !Number.isFinite(s) || new Date(s).toISOString() !== a) && he("policy expiry must be an exact UTC millisecond date"), ni(o.nonce, 32, 32);
    const c = Ci(o.target, ["secretId", "name", "protection", "signerKind", "account", "accountName", "addresses", "identitySha256"], "target");
    c.protection !== "standard" && c.protection !== "protected" && he("invalid protection tier"), c.signerKind !== "local" && c.signerKind !== "hd-seed" && he("unsupported signer kind"), (typeof c.identitySha256 != "string" || !/^[0-9a-f]{64}$/.test(c.identitySha256)) && he("invalid identity digest");
    const d = Ci(c.addresses, og, "addresses"), l = Object.fromEntries(og.map((w) => [w, V3(d[w], w)]));
    if (c.signerKind === "hd-seed")
      (c.protection !== "standard" || typeof c.account != "number" || !Number.isSafeInteger(c.account) || c.account < 0 || c.account > 19) && he("invalid shared HD account"), c.accountName !== null && (typeof c.accountName != "string" || [...c.accountName].length < 1 || [...c.accountName].length > 80) && he("invalid HD account name"), (l.eth === null || l.btc_taproot === null || l.solana === null || l.btc_legacy !== null || l.btc_segwit !== null) && he("invalid shared HD address set");
    else {
      (c.account !== null || c.accountName !== null) && he("ordinary keys cannot carry an HD account");
      const w = l.eth !== null && l.btc_legacy !== null && l.btc_segwit !== null && l.btc_taproot !== null && l.solana === null, m = l.solana !== null && l.eth === null && l.btc_legacy === null && l.btc_segwit === null && l.btc_taproot === null;
      !w && !m && he("invalid ordinary key address set"), w && c.protection === "protected" && !$6(r) && he("this sandbox build does not support every protected Bitcoin address type");
    }
    const u = Ci(o.change, ["field", "from", "to", "revision"], "change");
    (u.field !== "always_ask" || u.from !== !0 || u.to !== !1 || typeof u.revision != "string" || !/^(?:legacy|[0-9a-f]{32})$/.test(u.revision)) && he("only true-to-false always_ask changes are supported"), (!Array.isArray(o.factors) || o.factors.length === 0) && he("policy factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const y = o.factors.map((w) => {
      const m = Ci(w, ["factorId", "credentialId"], "factor"), v = pu(m.factorId, "factorId");
      ni(m.credentialId, 1, 1023);
      const x = m.credentialId;
      return (v <= p || f.has(x)) && he("policy factors must have unique credentials and sorted unique IDs"), p = v, f.add(x), { factorId: v, credentialId: x };
    }), g = {
      v: 1,
      purpose: ig,
      challengeId: pu(o.challengeId, "challengeId"),
      nonce: o.nonce,
      expiresAt: a,
      rpId: o.rpId,
      origin: o.origin,
      target: {
        secretId: pu(c.secretId, "secretId"),
        name: wf(c.name, "name"),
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
    return new TextEncoder().encode(oe(g)).length > Oo && he("policy context exceeds its UTF-8 size bound"), fi(g, n), g;
  } catch (i) {
    if (i instanceof h) throw i;
    he("policy context is not canonical JSON");
  }
}
function q3(e, t) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && he("payload must be an object");
  const n = e, r = Object.keys(n), i = Object.hasOwn(n, "prfProbe"), o = i ? ["context", "prfProbe"] : ["context"];
  (r.length !== o.length || !o.every((c) => Object.hasOwn(n, c))) && he("payload has missing or unknown fields");
  const a = Zk(n.context, t);
  if (!i) return { context: a };
  const s = Sd(
    n.prfProbe,
    a.factors.map((c) => c.credentialId)
  );
  return { context: a, prfProbe: s };
}
function G3(e, t) {
  const n = fi(e), r = Math.min(12e4, Math.floor(n));
  if (r <= 0) throw new h("policy_context_expired", "policy context has expired", !0);
  return {
    challenge: new Uint8Array(Gk(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: r,
    allowCredentials: e.factors.map((o) => ({ type: "public-key", id: new Uint8Array(ni(o.credentialId, 1, 1023)).buffer }))
  };
}
function cg(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function gf(e, t) {
  try {
    const n = Ci(e, ["id", "rawId", "type", "response"], "assertion"), r = ni(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== cg(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && he("assertion does not identify a frozen factor");
    const i = Ci(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = ni(i.clientDataJSON, 1, Oo), a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (a.type !== "webauthn.get" || a.challenge !== cg(Gk(t)) || a.origin !== t.origin || a.crossOrigin !== void 0 && a.crossOrigin !== !1) && he("assertion client data does not bind this policy context");
    const s = ni(i.authenticatorData, 37, Oo), c = ce(new TextEncoder().encode(t.rpId));
    return ((s[32] & 5) !== 5 || !s.slice(0, 32).every((d, l) => d === c[l])) && he("assertion RP or UP/UV flags are invalid"), ni(i.signature, 1, Oo), i.userHandle !== null && ni(i.userHandle, 0, Oo), fi(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof h && n.code !== "policy_context_invalid" ? n : new h("authorization_result_invalid", "invalid policy assertion");
  }
}
async function Z3(e, t, n) {
  if (t.aborted) throw t.reason;
  const r = n ? Rv(n) : void 0;
  try {
    const i = G3(e);
    r && (i.extensions = cl(r));
    const o = await navigator.credentials.get({ publicKey: i, signal: t });
    if (t.aborted) throw t.reason;
    if (!o) throw new Error("passkey-cancelled");
    const a = ga(o);
    let s;
    return n && r && (s = Bv(o, a, n, r)), { assertion: gf(a, e), ...s ? { prfProbe: s } : {} };
  } finally {
    r?.fill(0);
  }
}
const dg = "vault-standard-reveal", Y3 = `avibe:vault:standard-reveal:v1
`, Ro = 65536, X3 = 128, J3 = /^[A-Za-z0-9_-]{1,80}$/, Q3 = /^[0-9a-f]{64}$/, eO = /[\u0000-\u001f\u007f]/;
function Ze(e) {
  throw new h("standard_reveal_context_invalid", e);
}
function Ya(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Ze(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Ze(`${n} has missing or unknown fields`), r;
}
function hu(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || eO.test(e)) && Ze(`${t} must be a valid nonempty label`), e;
}
function yu(e, t) {
  return (typeof e != "string" || !J3.test(e)) && Ze(`${t} is not a valid ID`), e;
}
function ri(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Ze("noncanonical base64");
  const r = W(e);
  return (r.length < t || r.length > n || J(r) !== e) && Ze("base64 length or padding is invalid"), r;
}
function tO(e) {
  return Y3 + oe(e);
}
function Yk(e) {
  return ce(new TextEncoder().encode(tO(e)));
}
function qn(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || Ze("invalid reveal expiry"), n <= 0) throw new h("standard_reveal_context_expired", "reveal authorization has expired", !0);
  if (n > 15e4) throw new h("standard_reveal_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function Xk(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > Ro) && Ze("reveal context exceeds its size bound"), pn(e);
    const i = Ya(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== dg) && Ze("unsupported reveal context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Ze("reveal origin or RP does not match this sandbox");
    const o = hu(i.expiresAt, "expiresAt", 32), a = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(a) || new Date(a).toISOString() !== o) && Ze("reveal expiry must be an exact UTC millisecond date"), ri(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !Q3.test(i.recipientPublicKeySha256)) && Ze("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const s = Ya(i.target, ["secretId", "name", "fields"], "target"), c = yu(s.secretId, "target.secretId"), d = hu(s.name, "target.name", 256);
    (!Array.isArray(s.fields) || s.fields.length === 0 || s.fields.length > X3) && Ze("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = s.fields.map((w, m) => {
      const v = hu(w, `target.fields[${m}]`, 128);
      return v <= l && Ze("target.fields must be strictly sorted and unique"), l = v, v;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && Ze("reveal factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const y = i.factors.map((w) => {
      const m = Ya(w, ["factorId", "credentialId"], "factor"), v = yu(m.factorId, "factorId");
      ri(m.credentialId, 1, 1023);
      const x = m.credentialId;
      return (v <= p || f.has(x)) && Ze("reveal factors must have unique credentials and sorted unique IDs"), p = v, f.add(x), { factorId: v, credentialId: x };
    }), g = {
      v: 1,
      purpose: dg,
      challengeId: yu(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: y
    };
    return new TextEncoder().encode(oe(g)).length > Ro && Ze("reveal context exceeds its UTF-8 size bound"), qn(g, n), g;
  } catch (r) {
    if (r instanceof h) throw r;
    Ze("reveal context is not canonical JSON");
  }
}
function nO(e, t) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Ze("payload must be an object");
  const n = e, r = Object.keys(n), i = Object.hasOwn(n, "prfProbe"), o = i ? ["context", "prfProbe"] : ["context"];
  (r.length !== o.length || !o.every((c) => Object.hasOwn(n, c))) && Ze("payload has missing or unknown fields");
  const a = Xk(n.context, t);
  if (!i) return { context: a };
  const s = Sd(
    n.prfProbe,
    a.factors.map((c) => c.credentialId)
  );
  return { context: a, prfProbe: s };
}
function rO(e, t) {
  const n = qn(e), r = Math.min(12e4, Math.floor(n));
  if (r <= 0) throw new h("standard_reveal_context_expired", "reveal authorization has expired", !0);
  return {
    challenge: new Uint8Array(Yk(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: r,
    allowCredentials: e.factors.map((o) => ({
      type: "public-key",
      id: new Uint8Array(ri(o.credentialId, 1, 1023)).buffer
    }))
  };
}
function lg(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function mf(e, t) {
  try {
    const n = Ya(e, ["id", "rawId", "type", "response"], "assertion"), r = ri(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== lg(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Ze("assertion does not identify a frozen factor");
    const i = Ya(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = ri(i.clientDataJSON, 1, Ro), a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (a.type !== "webauthn.get" || a.challenge !== lg(Yk(t)) || a.origin !== t.origin || a.crossOrigin !== void 0 && a.crossOrigin !== !1) && Ze("assertion client data does not bind this reveal context");
    const s = ri(i.authenticatorData, 37, Ro), c = ce(new TextEncoder().encode(t.rpId));
    return ((s[32] & 5) !== 5 || !s.slice(0, 32).every((d, l) => d === c[l])) && Ze("assertion RP or UP/UV flags are invalid"), ri(i.signature, 1, Ro), i.userHandle !== null && ri(i.userHandle, 0, Ro), qn(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof h && n.code !== "standard_reveal_context_invalid" ? n : new h("authorization_result_invalid", "invalid standard reveal assertion");
  }
}
async function iO(e, t, n) {
  if (t.aborted) throw t.reason;
  const r = n ? Rv(n) : void 0;
  try {
    const i = rO(e);
    r && (i.extensions = cl(r));
    const o = await navigator.credentials.get({ publicKey: i, signal: t });
    if (t.aborted) throw t.reason;
    if (!o) throw new Error("passkey-cancelled");
    const a = ga(o);
    let s;
    return n && r && (s = Bv(o, a, n, r)), { assertion: mf(a, e), ...s ? { prfProbe: s } : {} };
  } finally {
    r?.fill(0);
  }
}
const ug = "vault-standard-upgrade", oO = `avibe:vault:standard-upgrade:v1
`, Bo = 65536, Jk = 128, aO = 300 * 1e3, sO = /^[A-Za-z0-9_-]{1,80}$/, cO = /^[0-9a-f]{64}$/, dO = /[\u0000-\u001f\u007f]/, lO = /^[A-Za-z_][A-Za-z0-9_]*$/, Qk = /^[a-z][a-z0-9_]{0,63}$/;
let rt = null;
const da = /* @__PURE__ */ new Map();
let ki = 0;
function Ao(e) {
  if (!e.controller.signal.aborted) return;
  const t = e.controller.signal.reason;
  throw t instanceof h ? t : new h("authorization_cancelled", "upgrade session cancelled", !0);
}
function Sr(e, t = "upgrade session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new h("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    rt === e && (rt = null), da.get(e.id) === e && da.delete(e.id);
  }
}
function dh(e = "upgrade session cancelled") {
  for (const t of [...da.values()])
    Sr(t, e);
}
fl((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    let n = !1;
    rt && (rt.unlockingWrapMeta === null || !yi(rt.unlockingWrapMeta, e.wrapMeta)) && (n = !0, Sr(rt, "vault root changed"));
    for (const r of [...da.values()])
      (!r.authorized || !yi(r.authorized.wrapMeta, e.wrapMeta)) && (n = !0, Sr(r, "vault root changed"));
    n && (ki += 1);
    return;
  }
  ki += 1;
  const t = e.kind === "unload" ? "sandbox unloaded" : "vault locked";
  rt && Sr(rt, t), dh(t);
});
function Be(e) {
  throw new h("standard_upgrade_context_invalid", e);
}
function Gn(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Be(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Be(`${n} has missing or unknown fields`), r;
}
function Xa(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || dO.test(e)) && Be(`${t} must be a valid nonempty label`), e;
}
function qi(e, t) {
  return (typeof e != "string" || !sO.test(e)) && Be(`${t} is not a valid ID`), e;
}
function Nt(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Be("noncanonical base64");
  const r = W(e);
  return (r.length < t || r.length > n || J(r) !== e) && Be("base64 length or padding is invalid"), r;
}
function uO(e) {
  return oO + oe(e);
}
function lh(e) {
  return ce(new TextEncoder().encode(uO(e)));
}
function In(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || Be("invalid upgrade expiry"), n <= 0) throw new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (n > 15e4) throw new h("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function ex(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > Bo) && Be("upgrade context exceeds its size bound"), pn(e);
    const i = Gn(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== ug) && Be("unsupported upgrade context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Be("upgrade origin or RP does not match this sandbox");
    const o = Xa(i.expiresAt, "expiresAt", 32), a = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(a) || new Date(a).toISOString() !== o) && Be("upgrade expiry must be an exact UTC millisecond date"), Nt(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !cO.test(i.recipientPublicKeySha256)) && Be("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const s = Gn(i.target, ["secretId", "name", "fields"], "target"), c = qi(s.secretId, "target.secretId"), d = Xa(s.name, "target.name", 256);
    lO.test(d) || Be("target.name must be a valid vault secret name"), (!Array.isArray(s.fields) || s.fields.length === 0 || s.fields.length > Jk) && Be("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = s.fields.map((w, m) => {
      const v = Xa(w, `target.fields[${m}]`, 64);
      return Qk.test(v) || Be(`target.fields[${m}] is not a valid field name`), v <= l && Be("target.fields must be strictly sorted and unique"), l = v, v;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && Be("upgrade factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const y = i.factors.map((w) => {
      const m = Gn(w, ["factorId", "credentialId"], "factor"), v = qi(m.factorId, "factorId");
      Nt(m.credentialId, 1, 1023);
      const x = m.credentialId;
      return (v <= p || f.has(x)) && Be("upgrade factors must have unique credentials and sorted unique IDs"), p = v, f.add(x), { factorId: v, credentialId: x };
    }), g = {
      v: 1,
      purpose: ug,
      challengeId: qi(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: y
    };
    return new TextEncoder().encode(oe(g)).length > Bo && Be("upgrade context exceeds its UTF-8 size bound"), In(g, n), g;
  } catch (r) {
    if (r instanceof h) throw r;
    Be("upgrade context is not canonical JSON");
  }
}
function fO(e, t, n = Date.now()) {
  const r = Gn(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = qi(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new h("invalid_payload", "wrapMeta must be a non-empty string");
  const o = ex(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function pO(e) {
  const t = Gn(e, ["upgradeSessionId", "requestId", "wrapMeta", "items"], "payload"), n = qi(t.upgradeSessionId, "upgradeSessionId"), r = qi(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new h("invalid_payload", "wrapMeta must be a non-empty string");
  if (!Array.isArray(t.items) || t.items.length === 0 || t.items.length > Jk)
    throw new h("invalid_payload", "items must contain 1 to 128 blind-box entries");
  const i = t.items.map((o, a) => {
    const s = Gn(o, ["field", "name", "blindBox"], `items[${a}]`), c = Xa(s.field, `items[${a}].field`, 64);
    Qk.test(c) || Be(`items[${a}].field is invalid`);
    const d = Xa(s.name, `items[${a}].name`, 320), l = Gn(s.blindBox, ["scheme", "enc", "ct"], `items[${a}].blindBox`);
    if (l.scheme !== Yo)
      throw new h("invalid_payload", `items[${a}].blindBox has unsupported scheme`);
    return Nt(l.enc, 32, 32), Nt(l.ct, 16, 1024 * 1024), {
      field: c,
      name: d,
      blindBox: {
        scheme: Yo,
        enc: l.enc,
        ct: l.ct
      }
    };
  });
  return { upgradeSessionId: n, requestId: r, wrapMeta: t.wrapMeta, items: i };
}
function hO(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new h("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new h("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: qi(t.upgradeSessionId, "upgradeSessionId") };
}
function fg(e) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Be("prfUnlock must be an object");
  const t = e, n = Object.hasOwn(t, "credentialIds"), r = Gn(e, n ? ["credentialId", "credentialIds", "prfSalt"] : ["credentialId", "prfSalt"], "prfUnlock");
  Nt(r.credentialId, 1, 1023), Nt(r.prfSalt, 16, 128);
  let i;
  if (n) {
    (!Array.isArray(r.credentialIds) || r.credentialIds.length === 0 || r.credentialIds.length > 2) && Be("prfUnlock.credentialIds must contain 1 or 2 credentials");
    const o = /* @__PURE__ */ new Set();
    i = r.credentialIds.map((a) => {
      Nt(a, 1, 1023);
      const s = a;
      return o.has(s) && Be("duplicate credentialId in prfUnlock.credentialIds"), o.add(s), s;
    }), o.has(r.credentialId) || Be("prfUnlock.credentialId must appear in credentialIds");
  }
  return {
    credentialId: r.credentialId,
    ...i ? { credentialIds: i } : {},
    prfSalt: r.prfSalt
  };
}
function bf(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function yO(e) {
  const t = In(e), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  return {
    challenge: new Uint8Array(lh(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(Nt(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function Ja(e, t) {
  try {
    const n = Gn(e, ["id", "rawId", "type", "response"], "assertion"), r = Nt(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== bf(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Be("assertion does not identify a frozen factor");
    const i = Gn(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Nt(i.clientDataJSON, 1, Bo), a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (a.type !== "webauthn.get" || a.challenge !== bf(lh(t)) || a.origin !== t.origin || a.crossOrigin !== void 0 && a.crossOrigin !== !1) && Be("assertion client data does not bind this upgrade context");
    const s = Nt(i.authenticatorData, 37, Bo), c = ce(new TextEncoder().encode(t.rpId));
    return ((s[32] & 5) !== 5 || !s.slice(0, 32).every((d, l) => d === c[l])) && Be("assertion RP or UP/UV flags are invalid"), Nt(i.signature, 1, Bo), i.userHandle !== null && Nt(i.userHandle, 0, Bo), In(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof h && n.code !== "standard_upgrade_context_invalid" ? n : new h("authorization_result_invalid", "invalid standard upgrade assertion");
  }
}
async function wO(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const c = await navigator.credentials.get({
      publicKey: yO(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!c) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: Ja(ga(c), e) };
  }
  const r = n.credentialIds ?? [n.credentialId];
  if (r.some((c) => !e.factors.some((d) => d.credentialId === c)))
    throw new h("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = In(e), o = Math.min(12e4, Math.floor(i));
  if (o <= 0) throw new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const a = Nt(n.prfSalt, 16, 128), s = await Va(
    r.map((c) => ({ credentialId: c, prfSalt: a })),
    e.rpId,
    lh(e),
    t,
    o
  );
  try {
    if (t.aborted) throw t.reason;
    return {
      kind: "standard-upgrade-unlock",
      assertion: Ja(s.assertion, e),
      prfOutput: J(s.prfOutput),
      prfSalt: J(s.prfSalt)
    };
  } finally {
    s.prfOutput.fill(0), a.fill(0);
  }
}
function gO(e, t) {
  if (e.length !== t.length) return !1;
  let n = 0;
  for (let r = 0; r < e.length; r += 1) n |= e[r] ^ t[r];
  return n === 0;
}
async function mO(e) {
  const t = { name: e.name, kind: "static" }, n = await ji(e.plaintext, e.vmk, t), r = Vi(n, e.wrapMeta, t), i = e.transformEnvelopeForTest ? e.transformEnvelopeForTest(r) : r;
  let o;
  try {
    const a = $t(i);
    if (o = await on(
      a.sealed,
      e.vmk,
      On(e.name, a.recordMetadata)
    ), !gO(o, e.plaintext))
      throw new h("upgrade_self_verify_failed", "sealed envelope failed byte-for-byte self-verification");
    return i;
  } catch (a) {
    throw a instanceof h && a.code === "upgrade_self_verify_failed" ? a : new h("upgrade_self_verify_failed", "sealed envelope could not be reopened for self-verification");
  } finally {
    o?.fill(0);
  }
}
function bO() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upg_${bf(e)}`;
}
function Dd(e = "upgrade session cancelled") {
  rt && Sr(rt, e);
}
function Ds() {
  ki += 1, Dd("vault locked"), dh("vault locked");
}
async function vO(e = Date.now()) {
  const t = ++ki;
  Dd("upgrade session superseded");
  const n = await iv();
  if (ki !== t)
    throw n.destroy(), new h("upgrade_session_invalid", "sandbox upgrade session was invalidated during initialization", !0);
  Dd("upgrade session superseded");
  const r = bO();
  return rt = {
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
function Fs(e, t = Date.now()) {
  if (!rt || rt.id !== e)
    throw new h("upgrade_session_invalid", "no active sandbox upgrade session matches this id");
  if (t - rt.createdAt > aO)
    throw ki += 1, Sr(rt, "upgrade session expired"), new h("upgrade_session_expired", "sandbox upgrade session expired", !0);
  return rt;
}
function kO(e, t = Date.now()) {
  return Fs(e, t).controller.signal;
}
async function xO(e, t, n, r = Date.now()) {
  const i = Fs(e, r);
  i.unlockingWrapMeta = t;
  try {
    return await n();
  } finally {
    i.unlockingWrapMeta = null;
  }
}
function Cc(e, t, n = Date.now()) {
  const r = Fs(e, n);
  if (r.authorized !== null)
    throw new h("upgrade_session_used", "this sandbox upgrade session was already authorized");
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new h(
      "upgrade_recipient_key_mismatch",
      "upgrade context recipientPublicKeySha256 does not match this sandbox session key"
    );
}
function _O(e, t, n, r = Date.now()) {
  const i = Fs(e, r);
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
async function SO(e) {
  const t = Fs(e.upgradeSessionId, e.now);
  rt = null, da.set(t.id, t);
  try {
    Ao(t);
    const n = t.authorized;
    if (!n)
      throw new h("upgrade_session_unauthorized", "sandbox upgrade session has not been authorized");
    if (!yi(e.wrapMeta, n.wrapMeta))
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
      Ao(t);
      let d;
      try {
        try {
          d = await t.keypair.openRaw(c.blindBox, e.requestId, c.name);
        } catch (u) {
          throw Ao(t), u;
        }
        Ao(t);
        const l = await mO({
          name: c.name,
          plaintext: d,
          vmk: e.vmk,
          wrapMeta: e.wrapMeta,
          ...e.transformEnvelopeForTest ? { transformEnvelopeForTest: (u) => e.transformEnvelopeForTest(u, c) } : {}
        });
        Ao(t), s.push({ field: c.field, name: c.name, envelope: l });
      } finally {
        d?.fill(0);
      }
    }
    return Ao(t), { envelopes: s };
  } finally {
    Sr(t, "upgrade session completed");
  }
}
function tx(e) {
  if (e === void 0) {
    ki += 1, Dd("upgrade session cancelled"), dh("upgrade session cancelled");
    return;
  }
  const t = rt && rt.id === e ? rt : null, n = da.get(e) ?? null;
  !t && !n || (ki += 1, t && Sr(t, "upgrade session cancelled"), n && n !== t && Sr(n, "upgrade session cancelled"));
}
const AO = /* @__PURE__ */ new Set([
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
function nx(e) {
  return typeof e == "string" && AO.has(e);
}
const EO = {
  "fbfc3007-154e-4ecc-8c0b-6e020557d7bd": { providerId: "apple_passwords", synced: !0 },
  "dd4ec289-e01d-41c9-bb89-70fa845d4bf2": { providerId: "apple_passwords", synced: !0 },
  "bada5566-a7aa-401f-bd96-45619a55120d": { providerId: "1password", synced: !0 },
  "d548826e-79b4-db40-a3d8-11116f7e8349": { providerId: "bitwarden", synced: !0 },
  "531126d6-e717-415c-9320-3d9aa6981239": { providerId: "dashlane", synced: !0 },
  "50726f74-6f6e-5061-7373-50726f746f6e": { providerId: "proton_pass", synced: !0 },
  "fdb141b2-5d84-443e-8a35-4698c205a502": { providerId: "keepassxc", synced: !1 },
  "ea9b8d66-4d01-1d21-3ce4-b6b48cb575d4": { providerId: "google_password_manager", synced: !0 },
  "adce0002-35bc-c60a-648b-0b25f1f05503": { providerId: "chrome_mac", synced: !1 }
}, IO = /* @__PURE__ */ new Set([
  "apple_passwords",
  "1password",
  "bitwarden",
  "dashlane",
  "proton_pass",
  "google_password_manager"
]), PO = /* @__PURE__ */ new Set(["usb", "nfc", "ble"]), TO = 16, CO = 128 * 1024, OO = new TextDecoder("utf-8", { fatal: !0 });
function Gc(e, t) {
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
function Ha(e, t, n) {
  if (n > TO) throw new Error("CBOR nesting exceeds bound");
  const { major: r, arg: i, next: o } = Gc(e, t);
  if (r === 0 || r === 1 || r === 7)
    return o;
  if (r === 2 || r === 3) {
    if (o + i > e.length) throw new Error("truncated CBOR string");
    return o + i;
  }
  if (r === 4) {
    let a = o;
    for (let s = 0; s < i; s++) a = Ha(e, a, n + 1);
    return a;
  }
  if (r === 5) {
    let a = o;
    for (let s = 0; s < i; s++)
      a = Ha(e, a, n + 1), a = Ha(e, a, n + 1);
    return a;
  }
  if (r === 6)
    return Ha(e, o, n + 1);
  throw new Error("invalid CBOR major type");
}
function RO(e) {
  const t = typeof e == "string" ? W(e) : ya(e, "attestationObject");
  if (t.byteLength === 0 || t.byteLength > CO)
    throw new Error("attestationObject length out of bounds");
  const n = Gc(t, 0);
  if (n.major !== 5) throw new Error("attestationObject must be a definite-length CBOR map");
  let r = n.next, i;
  const o = /* @__PURE__ */ new Set();
  for (let a = 0; a < n.arg; a++) {
    const s = Gc(t, r);
    if (s.major !== 3)
      throw new Error("attestationObject map key must be a UTF-8 text string");
    if (s.next + s.arg > t.length) throw new Error("truncated CBOR map key");
    const c = OO.decode(t.subarray(s.next, s.next + s.arg));
    if (o.has(c)) throw new Error(`duplicate key in attestationObject: ${c}`);
    if (o.add(c), r = s.next + s.arg, c === "authData") {
      const d = Gc(t, r);
      if (d.major !== 2 || d.next + d.arg > t.length)
        throw new Error("attestationObject authData must be a definite byte string");
      i = t.slice(d.next, d.next + d.arg), r = d.next + d.arg;
    } else
      r = Ha(t, r, 1);
  }
  if (r !== t.length) throw new Error("trailing bytes in attestationObject");
  if (!i) throw new Error("attestationObject missing authData");
  return i;
}
function BO(e) {
  if (e.byteLength !== 16) throw new Error("AAGUID must be 16 bytes");
  const t = Array.from(e, (n) => n.toString(16).padStart(2, "0")).join("");
  return `${t.slice(0, 8)}-${t.slice(8, 12)}-${t.slice(12, 16)}-${t.slice(16, 20)}-${t.slice(20, 32)}`;
}
function KO(e) {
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
  return { aaguid: BO(e.subarray(37, 53)), authFlags: n };
}
function $O(e) {
  const t = RO(e);
  return KO(t);
}
function UO(e) {
  const t = e.aaguid.toLowerCase(), n = EO[t];
  if (n)
    return {
      aaguid: t,
      providerId: n.providerId,
      independence: "verified",
      synced: n.synced
    };
  const r = (e.transports ?? []).map((a) => String(a).toLowerCase()), i = r.some((a) => PO.has(a)), o = r.includes("internal");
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
function HO(e) {
  const t = e.response, n = t?.attestationObject;
  if (typeof n != "string" || n.length === 0)
    throw new h("authorization_result_invalid", "registration attestationObject is missing");
  const r = Array.isArray(t.transports) ? t.transports.filter((a) => typeof a == "string") : [];
  let i;
  try {
    i = $O(n);
  } catch {
    throw new h("authorization_result_invalid", "registration attestationObject is malformed");
  }
  return {
    ...UO({
      aaguid: i.aaguid,
      be: i.authFlags.be,
      transports: r
    }),
    authFlags: i.authFlags
  };
}
function LO(e) {
  const t = "credential" in e && e.credential ? e.credential : e;
  return HO(t);
}
function zO(e, t, n) {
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
  if (e && IO.has(e) && e === t.providerId)
    throw new h(
      "passkey_same_store",
      "second passkey cannot be stored in the same synced password manager"
    );
  return t;
}
const Fd = "vault-passkey-rotate-authorize", NO = `avibe:vault:passkey-rotate:v1
`, rx = "vault-passkey-rotate-verify", MO = `avibe:vault:passkey-rotate-verify:v1
`, DO = `avibe:vault:passkey-rotate-context:v1
`, FO = "avibe:vault:passkey-rotate-proof:v1", jO = "avibe:vault:passkey-rotate-proof:v2", VO = "avibe:vault:passkey-rotate-proof-key:v1", ix = 300 * 1e3, vf = 30 * 1e3, Zn = 5, ox = "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945", WO = /* @__PURE__ */ new Set([
  "passkey_same_store_blocked",
  "passkey_same_store_apple",
  "passkey_same_store",
  "passkey_prf_unavailable",
  "passkey_legacy_apple_unconfirmed",
  "passkey_cancelled"
]);
function Mo(e) {
  return WO.has(e);
}
class Do extends h {
  constructor() {
    super("rotation_session_invalid", "passkey creation is already in progress", !0), this.name = "PasskeyRotateConcurrentCreateError";
  }
}
class ax extends h {
  attemptId;
  constructor(t) {
    super(
      "passkey_legacy_apple_unconfirmed",
      "legacy passkey storage location is unknown; owner confirmation required before saving in Apple Passwords"
    ), this.name = "PasskeyRotateLegacyAppleUnconfirmedError", this.attemptId = t;
  }
}
const nr = new TextEncoder(), Dt = 65536, qO = 4096, sx = 4 * 1024 * 1024, Zc = /^[0-9a-f]{64}$/, Gi = /^[A-Za-z0-9_-]{16,128}$/, pg = /^[A-Za-z0-9_-]{1,128}$/, GO = /^[A-Za-z_][A-Za-z0-9_]*$/, Ps = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/, cx = /^[a-z][a-z0-9_]{0,63}$/, kf = /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/;
function F(e) {
  throw new h("invalid_payload", e);
}
function Cr(e) {
  try {
    return e();
  } catch (t) {
    if (t instanceof h) throw t;
    F("invalid passkey rotation payload");
  }
}
function se(e, t, n) {
  return (typeof e != "string" || !e.length || e.length > t || kf.test(e) || n && !n.test(e)) && F("invalid passkey rotation field"), e;
}
function Zi(e) {
  return (!e || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && F("expected a plain object"), e;
}
function ot(e, t, n = []) {
  const r = Zi(e);
  return (t.some((i) => !Object.hasOwn(r, i)) || Object.keys(r).some((i) => !t.includes(i) && !n.includes(i))) && F("missing or unexpected rotation fields"), r;
}
function xi(e, t = Dt) {
  let n = t;
  function r(o, a) {
    if ((a > 16 || --n < 0) && F("rotation JSON exceeds bounds"), typeof o == "string")
      n -= o.length, (n < 0 || kf.test(o)) && F("invalid rotation string");
    else if (o && typeof o == "object") {
      Array.isArray(o) ? (o.length > n || Object.keys(o).length !== o.length) && F("invalid rotation array") : Zi(o);
      for (const [s, c] of Object.entries(o))
        n -= s.length, (kf.test(s) || ["__proto__", "prototype", "constructor"].includes(s)) && F("unsafe rotation field"), r(c, a + 1);
    }
  }
  r(e, 0), pn(e);
  const i = JSON.stringify(e);
  return nr.encode(i).length > t && F("rotation JSON exceeds byte limit"), JSON.parse(i);
}
function Yn(e) {
  (e.length > Dt || nr.encode(e).length > Dt) && F("rotation JSON exceeds byte limit");
  const t = Zi(xi(JSON.parse(e))), n = (r) => r.replace(/"(?:[^"\\]|\\.)*"/g, "").split(":").length;
  return n(e) !== n(JSON.stringify(t)) && F("duplicate rotation field"), t;
}
function qe(e, t, n = t) {
  const r = se(e, Math.ceil(n / 3) * 4), i = W(r);
  return (i.length < t || i.length > n || J(i) !== r) && F("invalid base64 field"), i;
}
function hg(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function ro(e, t) {
  try {
    const n = W(e), r = W(t);
    return n.length > 0 && re(n, r);
  } catch {
    return !1;
  }
}
function uh(e) {
  const t = se(e, 88, /^[a-zA-Z0-9+/_-]+={0,2}$/);
  /[+/]/.test(t) && /[-_]/.test(t) && F("mixed user handle alphabets");
  const n = W(t), r = t.replace(/-/g, "+").replace(/_/g, "/"), i = J(n);
  return (!n.length || n.length > 64 || r !== i && r !== i.replace(/=+$/, "")) && F("invalid user handle"), n;
}
function _l(e) {
  return e == null || nx(e) || F("invalid existingProviderId"), e;
}
function wu(e) {
  if (e == null) return e;
  const t = ot(e, [], ["providerId", "createdAt"]), n = _l(t.providerId), r = t.createdAt !== void 0 ? se(t.createdAt, 64) : void 0;
  return r !== void 0 && !Number.isFinite(Date.parse(r)) && F("invalid uiContext createdAt"), {
    ...n !== void 0 ? { providerId: n } : {},
    ...r !== void 0 ? { createdAt: r } : {}
  };
}
function fh(e) {
  if (e === void 0) return;
  const t = ot(e, [], ["firstKey", "targetKey", "otherKey", "newProviderId"]), n = t.firstKey !== void 0 ? wu(t.firstKey) : void 0;
  n === null && F("uiContext.firstKey cannot be null");
  const r = t.targetKey !== void 0 ? wu(t.targetKey) : void 0;
  r === null && F("uiContext.targetKey cannot be null");
  const i = wu(t.otherKey), o = _l(t.newProviderId);
  return {
    ...n !== void 0 ? { firstKey: n } : {},
    ...r !== void 0 ? { targetKey: r } : {},
    ...i !== void 0 ? { otherKey: i } : {},
    ...o !== void 0 ? { newProviderId: o } : {}
  };
}
function ZO(e) {
  if (e !== void 0) {
    if (e === "add" || e === "replace") return e;
    F("invalid rotation mode");
  }
}
function YO(e) {
  const t = ot(xi(e), ["daemon"]), { verificationKeys: n } = ot(t.daemon, ["verificationKeys"]);
  (!Array.isArray(n) || !n.length || n.length > 32) && F("invalid daemon keys");
  const r = /* @__PURE__ */ new Set();
  for (const i of n) {
    const o = ot(i, ["alg", "keyId", "publicKey"]), a = se(o.keyId, 256);
    (o.alg !== "ed25519" || r.has(a)) && F("invalid daemon key"), r.add(a);
    const s = se(o.publicKey, 66), c = /^(?:0x)?[a-fA-F0-9]{64}$/.test(s) ? Qe(s.replace(/^0x/, "")) : qe(s, 32), d = Bt.Point.fromBytes(c);
    (d.isSmallOrder() || !d.isTorsionFree()) && F("invalid daemon key point");
  }
  return t;
}
function ph(e) {
  const t = ot(e, ["kind", "kdf", "credential_id", "nonce", "wrapped", "prf_salt"]);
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
function hh(e) {
  try {
    return ph(e).copy;
  } catch {
    return null;
  }
}
function dx(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const t = e.credential_id;
  if (!(typeof t != "string" || !t.length))
    try {
      return qe(t, 1, 1023), t;
    } catch {
      return;
    }
}
function yh(e, t, n) {
  if (ot(e, ["v", "copies"], ["rp_id", "vault_user_handle", "root_meta", ...t ? [] : ["scheme"]]), e.scheme !== void 0 && e.scheme !== ss && F("unexpected wrap scheme"), (e.copies.length < n.minCopies || e.copies.length > n.maxCopies) && F(
    `rotation requires ${n.minCopies === n.maxCopies ? n.minCopies : `${n.minCopies}-${n.maxCopies}`} VMK copies`
  ), e.rp_id !== void 0 && se(e.rp_id, 253), e.vault_user_handle !== void 0 && (n.requireEncodedHandle ?? t ? uh(e.vault_user_handle) : se(e.vault_user_handle, 256)), e.root_meta !== void 0) {
    const r = ot(e.root_meta, ["v", "nonce", "ciphertext"]);
    r.v !== 1 && F("invalid root metadata box"), qe(r.nonce, 12), qe(r.ciphertext, 16, Dt);
  }
}
function Qa(e, t, n = {}) {
  const r = ze(Yn(e)), i = n.minCopies ?? 1, o = n.maxCopies ?? 1;
  yh(r, t, {
    minCopies: i,
    maxCopies: o,
    ...n.requireEncodedHandle !== void 0 ? { requireEncodedHandle: n.requireEncodedHandle } : {}
  });
  let a;
  const s = [], c = [];
  for (const d of r.copies) {
    const { credBytes: l, nonceBytes: u, saltBytes: f } = ph(d);
    a ? re(f, a) || F("mismatched passkey PRF salt across copies") : a = f, s.some((p) => re(p, l)) && F("duplicate credential_id in rotation root"), c.some((p) => re(p, u)) && F("duplicate nonce in rotation root"), s.push(l), c.push(u);
  }
  return r;
}
function lx(e, t) {
  const n = ze(Yn(e));
  yh(n, !1, { minCopies: 2, maxCopies: 2 });
  let r = -1, i = null;
  for (let c = 0; c < n.copies.length; c++) {
    const d = hh(n.copies[c]);
    if (d && d.credential_id === t) {
      r = c, i = d;
      break;
    }
  }
  (r < 0 || !i) && F("authorizing factor does not match a valid copy in 2-key root");
  const o = n.copies[1 - r], a = dx(o), s = a && !ro(a, t) ? a : void 0;
  return {
    meta: n,
    authorizingCopyIndex: r,
    authorizingCopy: i,
    ...s ? { discardedTargetCredentialId: s } : {}
  };
}
function jd(e, t) {
  if (t === null)
    return se(e, 321, Ps);
  if (se(t, 64, cx), e.includes(".")) {
    const r = se(e, 321, Ps);
    return r.endsWith(`.${t}`) || F("record field does not match dotted record name"), r;
  }
  return `${se(e, 256, GO)}.${t}`;
}
function Sl(e) {
  (!Array.isArray(e) || e.length > qO) && F("rotation records must be a bounded array");
  const t = /* @__PURE__ */ new Set(), n = [];
  for (const r of e) {
    const i = ot(r, ["record_key", "name", "field", "dek_nonce", "wrapped_dek"], ["record_meta"]), o = se(i.record_key, 256);
    t.has(o) && F("duplicate record_key in rotation records"), t.add(o);
    const a = i.field === null ? null : se(i.field, 64, cx), s = se(i.name, 321, Ps), c = jd(s, a);
    qe(i.dek_nonce, 12), qe(i.wrapped_dek, 48);
    let d;
    if (i.record_meta === void 0 || i.record_meta === null)
      d = i.record_meta;
    else {
      const l = xi(i.record_meta, Dt);
      On(c, l), d = l;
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
function ux(e) {
  return [...e].map((t) => ({
    record_key: t.record_key,
    name: t.name,
    field: t.field,
    dek_nonce: t.dek_nonce,
    wrapped_dek: t.wrapped_dek
  })).sort((t, n) => t.record_key < n.record_key ? -1 : t.record_key > n.record_key ? 1 : 0);
}
function XO(e) {
  const t = ux(e);
  return X(ce(nr.encode(oe(t))));
}
function Sn(e) {
  return Cr(() => {
    const t = ze(Yn(e));
    for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
    return X(ce(nr.encode(oe(t))));
  });
}
function wh(e) {
  const { daemonSignature: t, ...n } = e;
  return oe(n);
}
function fx(e) {
  return ce(nr.encode(NO + wh(e)));
}
function xf(e) {
  return ce(nr.encode(MO + wh(e)));
}
async function Vd(e, {
  rotationId: t,
  serverNonce: n,
  newWrapMeta: r,
  mode: i,
  rewrappedDigest: o
}) {
  e.length !== 32 && F("invalid VMK length");
  const a = Cr(() => {
    Yn(r);
    const l = fp(r), u = ze(l), f = i === void 0 ? 1 : 2, p = i === "add" ? 2 : 1, y = i === void 0 || i === "replace" && u.copies.length === 1;
    return Qa(l, !0, { minCopies: p, maxCopies: f, requireEncodedHandle: y });
  });
  let s;
  i === "replace" ? (se(o, 64, Zc), s = oe({
    domain: jO,
    mode: i,
    rotationId: t,
    serverNonce: n,
    newWrapMeta: a,
    rewrappedDigest: o
  })) : (o !== void 0 && F("rewrappedDigest is only valid for replace mode"), s = oe({
    domain: FO,
    rotationId: t,
    serverNonce: n,
    newWrapMeta: a
  }));
  const c = await crypto.subtle.importKey("raw", e, "HKDF", !1, ["deriveKey"]), d = await crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(0), info: nr.encode(VO) },
    c,
    { name: "HMAC", hash: "SHA-256", length: 256 },
    !1,
    ["sign"]
  );
  return X(new Uint8Array(await crypto.subtle.sign("HMAC", d, nr.encode(s))));
}
function gh(e, t = Date.now()) {
  if (!Number.isFinite(t) || !Number.isFinite(e) || e <= t)
    throw new h("context_expired", "passkey rotation expired", !0);
}
function Zt(e, t = Date.now(), n = ix) {
  const r = Date.parse(e);
  return gh(r, t), Math.min(n, r - t);
}
function px(e, t, n, r) {
  const i = ot(xi(e), [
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
    ...n === Fd ? ["factors"] : ["serverNonce", "newRootSha256", "factor"]
  ], [
    "daemonSignature",
    "mode",
    ...n === rx ? ["rewrappedDigest"] : []
  ]), o = ZO(i.mode);
  (i.v !== 1 || i.purpose !== n || se(i.rpId, 253) !== t.hostname || se(i.origin, 512) !== t.origin) && F("rotation purpose, version, origin or RP mismatch"), se(i.vaultHost, 256), se(i.rotationId, 128, Gi), se(i.challengeId, 128, pg), Gi.test(se(i.nonce, 128)) || qe(i.nonce, 32);
  const a = Date.parse(se(i.expiresAt, 32));
  (!Number.isFinite(a) || new Date(a).toISOString() !== i.expiresAt) && F("invalid rotation expiry"), gh(a, r);
  const s = o === void 0 ? 1 : 0;
  if ((typeof i.protectedCount != "number" || !Number.isSafeInteger(i.protectedCount) || i.protectedCount < s) && F("invalid rotation protectedCount"), se(i.oldRootSha256, 64, Zc), i.daemonSignature !== void 0) {
    const d = ot(i.daemonSignature, ["alg", "keyId", "value"]);
    d.alg !== "ed25519" && F("invalid daemon signature algorithm"), se(d.keyId, 256), se(d.value, 130);
  }
  function c(d) {
    const l = ot(d, ["factorId", "credentialId"]);
    return se(l.factorId, 128, pg), qe(l.credentialId, 1, 1023), l.credentialId;
  }
  return n === Fd ? ((!Array.isArray(i.factors) || !i.factors.length || i.factors.length > 32) && F("invalid factor set"), (new Set(i.factors.map(c)).size !== i.factors.length || new Set(i.factors.map((d) => d.factorId)).size !== i.factors.length) && F("duplicate rotation factor")) : (c(i.factor), se(i.serverNonce, 128, Gi), se(i.newRootSha256, 64, Zc) === i.oldRootSha256 && F("rotation requires a different root"), o === "replace" ? (se(i.rewrappedDigest, 64, Zc), i.protectedCount === 0 && i.rewrappedDigest !== ox && F("empty replace rotation must carry empty rewrappedDigest")) : i.rewrappedDigest !== void 0 && F("rewrappedDigest is only valid in replace mode")), i;
}
function JO(e) {
  const t = ot(e, ["name", "ciphertext", "nonce", "wrap_meta"]), n = {
    name: se(t.name, 321, Ps),
    ciphertext: se(t.ciphertext, 15e5),
    nonce: se(t.nonce, 16),
    wrap_meta: se(t.wrap_meta, Dt)
  };
  return qe(n.nonce, 12), qe(n.ciphertext, 16, 1024 * 1024 + 16), n;
}
function QO(e) {
  const t = ot(e, ["name", "ciphertext", "nonce", "wrap_meta"], ["record_key"]), n = {
    name: se(t.name, 321, Ps),
    ciphertext: se(t.ciphertext, 15e5),
    nonce: se(t.nonce, 16),
    wrap_meta: se(t.wrap_meta, Dt),
    ...t.record_key !== void 0 ? { record_key: se(t.record_key, 256) } : {}
  };
  return qe(n.nonce, 12), qe(n.ciphertext, 16, 1024 * 1024 + 16), n;
}
function mh(e, t, n = Date.now()) {
  return Cr(() => {
    const r = ot(e, ["context", "wrapMeta"], ["existingProviderId", "uiContext"]), i = px(r.context, t, Fd, n);
    i.mode === void 0 && (Object.hasOwn(r, "existingProviderId") || Object.hasOwn(r, "uiContext")) && F("existingProviderId and uiContext are not valid on legacy rotation");
    const o = _l(r.existingProviderId), a = fh(r.uiContext), s = se(r.wrapMeta, Dt), c = ze(Yn(s));
    let d;
    if (i.mode === "replace" && c.copies.length === 2) {
      i.factors.length !== 1 && F("2-key replace requires exactly one authorizing surviving factor");
      const l = i.factors[0].credentialId;
      d = lx(s, l).meta;
    } else {
      const l = i.mode === "replace" ? 2 : 1;
      d = Qa(s, !1, { minCopies: 1, maxCopies: l }), i.factors.some((u) => u.credentialId === d.copies[0].credential_id) || F("old rotation root mismatch");
    }
    return (d.rp_id !== void 0 && d.rp_id !== t.hostname || Sn(s) !== i.oldRootSha256) && F("old rotation root mismatch"), {
      context: i,
      wrapMeta: s,
      ...o !== void 0 ? { existingProviderId: o } : {},
      ...a !== void 0 ? { uiContext: a } : {}
    };
  });
}
function hx(e) {
  return Cr(() => {
    const t = ot(
      e,
      ["rotationId", "serverNonce", "vaultUserHandle", "authzRegistrationOptions"],
      ["records", "existingProviderId", "uiContext"]
    ), n = se(t.rotationId, 128, Gi), r = se(t.serverNonce, 128, Gi), i = se(t.vaultUserHandle, 88);
    uh(i);
    const o = Zi(xi(t.authzRegistrationOptions, Dt)), a = _l(t.existingProviderId), s = fh(t.uiContext), c = t.records !== void 0 ? Sl(xi(t.records, sx)) : void 0;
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
function bh(e, t, n = Date.now()) {
  return Cr(() => {
    const r = ot(e, ["context", "stagedNewWrapMeta", "sampleRecord"], ["uiContext"]), i = px(r.context, t, rx, n);
    i.mode === void 0 && Object.hasOwn(r, "uiContext") && F("uiContext is not valid on legacy rotation");
    const o = fh(r.uiContext), a = i.mode, s = se(r.stagedNewWrapMeta, Dt), c = a === "add" ? 2 : 1, d = a === void 0 ? 1 : 2, l = ze(Yn(s)), u = a === void 0 || a === "replace" && l.copies.length === 1, f = Qa(s, !0, { minCopies: c, maxCopies: d, requireEncodedHandle: u });
    if ((f.rp_id !== t.hostname || Sn(s) !== i.newRootSha256) && F("staged rotation root mismatch"), a === "add" ? f.copies[1].credential_id !== i.factor.credentialId && F("staged add root second copy does not match verification factor") : a === "replace" ? f.copies.some((m) => m.credential_id === i.factor.credentialId) || F("staged replace root does not contain verification factor") : f.copies[0].credential_id !== i.factor.credentialId && F("staged rotation root mismatch"), i.protectedCount === 0)
      return r.sampleRecord !== null && F("sampleRecord must be null when protectedCount is 0"), { context: i, stagedNewWrapMeta: s, sampleRecord: null, ...o !== void 0 ? { uiContext: o } : {} };
    r.sampleRecord === null && F("sampleRecord is required when protectedCount > 0");
    const p = JO(r.sampleRecord), y = Yn(p.wrap_meta), g = $t(p);
    qe(g.sealed.dek_nonce, 12), qe(g.sealed.wrapped_dek, 48);
    const w = Sn(g.vmkWrapMeta);
    if (a === "replace") {
      let m;
      w === i.newRootSha256 ? m = Qa(g.vmkWrapMeta, !1, {
        minCopies: 1,
        maxCopies: 2,
        requireEncodedHandle: f.copies.length === 1
      }) : w === i.oldRootSha256 ? (m = ze(Yn(g.vmkWrapMeta)), yh(m, !1, { minCopies: 1, maxCopies: 2 }), m.copies.some((v) => {
        const x = hh(v);
        return x !== null && x.credential_id === i.factor.credentialId;
      }) && F("invalid replace rotation sample or root transition")) : F("invalid replace rotation sample or root transition"), (m.rp_id && m.rp_id !== t.hostname || m.root_meta && !f.root_meta || oe(y.record_meta) !== oe(g.recordMetadata)) && F("invalid replace rotation sample or root transition");
    } else {
      const m = Qa(g.vmkWrapMeta, !1, { minCopies: 1, maxCopies: a === void 0 ? 1 : 2 });
      a === "add" ? (w !== i.oldRootSha256 || m.copies.length !== 1 || m.rp_id && m.rp_id !== t.hostname || m.root_meta && !f.root_meta || m.copies[0].credential_id !== f.copies[0].credential_id || m.copies[0].credential_id === i.factor.credentialId || oe(y.record_meta) !== oe(g.recordMetadata)) && F("invalid add rotation sample or root transition") : (w !== i.oldRootSha256 || m.rp_id && m.rp_id !== t.hostname || m.root_meta && !f.root_meta || m.copies[0].credential_id === i.factor.credentialId || oe(y.record_meta) !== oe(g.recordMetadata)) && F("invalid rotation sample or root transition");
    }
    return { context: i, stagedNewWrapMeta: s, sampleRecord: p, ...o !== void 0 ? { uiContext: o } : {} };
  });
}
function yx(e) {
  return Cr(() => {
    const t = ot(e, ["rotationId", "records"], ["sampleRecord", "vaultUserHandle"]), n = se(t.rotationId, 128, Gi), r = Sl(xi(t.records, sx)), i = t.sampleRecord === void 0 || t.sampleRecord === null ? t.sampleRecord : QO(t.sampleRecord), o = t.vaultUserHandle !== void 0 ? se(t.vaultUserHandle, 256) : void 0;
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
    const r = xi(e, Dt * 4);
    ot(r, ["type", "id", "rawId", "response"]);
    const i = ot(r.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"]), o = Yn(new TextDecoder("utf-8", { fatal: !0 }).decode(qe(i.clientDataJSON, 1, Dt))), a = t.purpose === Fd ? fx(t) : xf(t), s = qe(i.authenticatorData, 37, Dt);
    return (r.type !== "public-key" || r.rawId !== n || r.id !== hg(qe(n, 1, 1023)) || o.type !== "webauthn.get" || o.origin !== t.origin || o.challenge !== hg(a) || (s[32] & 5) !== 5 || !re(s.subarray(0, 32), ce(nr.encode(t.rpId)))) && F("rotation assertion binding mismatch"), qe(i.signature, 1, Dt), i.userHandle !== null && qe(i.userHandle, 1, 64), r;
  } catch {
    throw new h("authorization_result_invalid", "invalid passkey rotation assertion");
  }
}
async function mx(e, t, n) {
  const r = e.daemonSignature;
  try {
    const i = await tr(t, n);
    if (!i && !r) return null;
    if (i && r && sv({
      rootMetadata: YO(i),
      keyId: r.keyId,
      signature: r.value,
      message: DO + wh(e)
    })) return i;
  } catch {
  }
  throw new h("context_signature_invalid", "rotation daemon signature is invalid");
}
let Se = null, la = 0;
function eR() {
  return la;
}
function js(e) {
  const t = e.pendingCandidate;
  t && (e.pendingCandidate = null, t.prfOutput.fill(0), t.prfSalt.fill(0));
}
function es(e, t) {
  e.madePasskey = !0;
  try {
    const n = W(t);
    if (n.length === 0 || e.rejectedCredentialIds.some((r) => re(r, n))) return;
    e.rejectedCredentialIds.push(n);
  } catch {
  }
}
function cn(e, t, n = "authorization_cancelled") {
  const r = e.madePasskey || e.rejectedCredentialIds.length > 0 || e.pendingCandidate !== null;
  Se === e && (Se = null), clearTimeout(e.timer), e.activeCreateAttemptId = null, js(e), e.oldVmk?.fill(0), e.oldVmk = null, e.authorizingPrfOutput?.fill(0), e.authorizingPrfOutput = null, e.oldPrfSalt?.fill(0), e.oldPrfSalt = null;
  for (const i of e.rejectedCredentialIds) i.fill(0);
  e.rejectedCredentialIds = [], e.controller.abort(
    n === "passkey_rotate_expired" ? new h("passkey_rotate_expired", t, !0, void 0, { madePasskey: r }) : new h(n, t, !0)
  );
}
function vh(e = "passkey rotation cancelled") {
  ++la, Se && cn(Se, e);
}
fl(() => vh("vault lifecycle reset"));
function Fo() {
  return Se !== null;
}
function ut(e, t = Date.now()) {
  if (Se !== e || e.controller.signal.aborted)
    throw new h("authorization_cancelled", "passkey rotation cancelled", !0);
  if (!Number.isFinite(t) || t >= e.expiresAtMs)
    throw cn(e, "passkey rotation expired", "passkey_rotate_expired"), new h("context_expired", "passkey rotation expired", !0);
}
function kh(e, t, n = Date.now()) {
  if (ut(e, n), e.phase !== "creating" || e.activeCreateAttemptId !== t)
    throw new h("authorization_cancelled", "passkey creation attempt was superseded", !0);
}
function uo(e, t) {
  const n = Se;
  if (!n || n.rotationId !== e || n.phase !== "authorized")
    throw new h("rotation_session_invalid", "no matching authorized rotation", !0);
  return ut(n, t), n;
}
function xh(e) {
  return uo(e).controller.signal;
}
function gu(e, t = Date.now()) {
  const n = uo(e, t), r = (n.mode === "add" || n.mode === "replace" && n.oldCopyCount === 2) && n.oldPrfSalt ? J(n.oldPrfSalt) : void 0;
  return {
    ...n.mode !== void 0 ? { mode: n.mode } : {},
    oldCopyCount: n.oldCopyCount,
    existingProviderId: n.existingProviderId,
    vaultHost: n.vaultHost,
    expiresAtMs: n.expiresAtMs,
    ...r !== void 0 ? { prfSalt: r } : {},
    retriesRemaining: Math.max(0, Zn - n.createAttemptCount),
    rejectedCredentialIds: n.rejectedCredentialIds.map((i) => new Uint8Array(i))
  };
}
function Oc(e) {
  return !Se || Se.rotationId !== e ? !1 : Se.madePasskey || Se.rejectedCredentialIds.length > 0 || Se.pendingCandidate !== null;
}
function tR(e) {
  !Se || Se.rotationId !== e || (Se.madePasskey = !0);
}
function Yi(e, t) {
  const n = Cr(() => uh(t)), r = e.oldVaultUserHandle;
  let i;
  if (r)
    try {
      i = W(r);
    } catch {
    }
  if (r && (r === t || re(nr.encode(r), n)) || i && re(i, n) || e.oldUserId && re(W(e.oldUserId), n))
    throw new h("rotation_user_handle_reused", "replacement requires a distinct user handle");
}
function nR(e) {
  const t = se(e, 1368, /^[A-Za-z0-9+/_-]+={0,2}$/);
  /[+/]/.test(t) && /[-_]/.test(t) && F("mixed excludeCredentials id alphabets");
  const n = W(t), r = t.replace(/-/g, "+").replace(/_/g, "/"), i = J(n);
  return (!n.length || n.length > 1023 || r !== i && r !== i.replace(/=+$/, "")) && F("invalid excludeCredentials id encoding"), n;
}
function Yc(e, t) {
  const n = uo(e.rotationId, t);
  n.mode === void 0 && (e.records !== void 0 || e.existingProviderId !== void 0) && F("legacy rotation does not accept records or existingProviderId"), n.mode !== "replace" && e.records !== void 0 && F("records are only accepted in replace mode"), n.existingProviderId !== null && e.existingProviderId !== void 0 && e.existingProviderId !== n.existingProviderId && F("existingProviderId mismatch between authorize and create"), (n.mode === "add" || n.mode === "replace" && n.oldCopyCount === 2) && n.oldVaultUserHandle || Yi(n, e.vaultUserHandle);
  const i = e.authzRegistrationOptions, o = Object.hasOwn(i, "webauthn") ? Zi(i.webauthn) : i;
  if (Yi(n, se(Zi(o.user).id, 88)), n.mode === "add" || n.mode === "replace" && n.oldCopyCount === 2) {
    const a = o.excludeCredentials;
    (!Array.isArray(a) || a.length !== 1) && F("excludeCredentials must contain strictly the single surviving/existing credential");
    const s = Zi(a[0]);
    s.type !== "public-key" && F("excludeCredentials entry must have type public-key");
    const c = Cr(() => nR(s.id)), d = W(n.oldCredentialId);
    re(c, d) || F("excludeCredentials id must match the surviving/existing credential");
  } else if (n.mode === "replace" && n.oldCopyCount === 1) {
    const a = o.excludeCredentials;
    a !== void 0 && (!Array.isArray(a) || a.length !== 0) && F("1-key replace must not exclude existing credentials");
  }
}
function yg(e, t = Date.now()) {
  if (Se && Se.rotationId === e.rotationId && Se.phase === "creating")
    throw new Do();
  const n = uo(e.rotationId, t);
  if (n.pendingCandidate && (es(n, n.pendingCandidate.credentialId), js(n)), Yc(e, t), n.createAttemptCount >= Zn)
    throw cn(n, "passkey rotation max retries reached", "passkey_rotate_expired"), new h("passkey_rotate_retries_exhausted", "maximum passkey creation attempts reached");
  return n.phase = "creating", n.createAttemptCount += 1, n.lastAttemptId += 1, n.activeCreateAttemptId = n.lastAttemptId, {
    attemptId: n.lastAttemptId,
    retriesRemaining: Zn - n.createAttemptCount,
    rejectedCredentialIds: n.rejectedCredentialIds.map((r) => new Uint8Array(r))
  };
}
function rR(e) {
  const t = e.now ?? Date.now(), n = Se;
  if (!n || n.rotationId !== e.rotationId || n.phase !== "creating" || n.activeCreateAttemptId !== e.attemptId)
    throw new h("rotation_session_invalid", "no matching in-progress rotation create attempt", !0);
  ut(n, t), e.code !== "passkey_same_store_blocked" && e.rejectedCredentialId && es(n, e.rejectedCredentialId);
  const r = n.madePasskey || n.rejectedCredentialIds.length > 0 || n.pendingCandidate !== null, i = Math.max(0, Zn - n.createAttemptCount);
  return Mo(e.code) && i > 0 ? (n.phase = "authorized", n.activeCreateAttemptId = null, {
    keptAlive: !0,
    attemptId: e.attemptId,
    retriesRemaining: i,
    rejectedCredentialIds: n.rejectedCredentialIds.map((o) => new Uint8Array(o)),
    restartRequired: !1,
    madePasskey: r
  }) : (cn(
    n,
    Mo(e.code) ? "passkey creation retry limit reached" : "passkey rotation create failed",
    Mo(e.code) ? "passkey_rotate_expired" : "authorization_cancelled"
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
  const n = Se;
  !n || n.rotationId !== e || (js(n), n.lastAttemptId += 1, n.activeCreateAttemptId = null, n.phase === "creating" && (ut(n, t), n.phase = "authorized"));
}
async function iR(e) {
  if (e.expectedGeneration !== void 0 && e.expectedGeneration !== la)
    throw new h("authorization_cancelled", "passkey rotation cancelled", !0);
  const t = e.now ?? Date.now(), { context: n, wrapMeta: r, existingProviderId: i } = mh(
    {
      context: e.context,
      wrapMeta: e.wrapMeta,
      ...e.existingProviderId !== void 0 ? { existingProviderId: e.existingProviderId } : {}
    },
    wx(e.context),
    t
  ), o = ze(Yn(r)), a = o.copies.length;
  let s, c = 0, d, l;
  if (n.mode === "replace" && a === 2) {
    const m = n.factors[0].credentialId, v = lx(r, m);
    s = v.meta, c = v.authorizingCopyIndex, d = v.authorizingCopy, l = v.discardedTargetCredentialId;
  } else
    s = o, d = ph(s.copies[0]).copy;
  const u = d.credential_id, f = gx(e.assertion, n, u), p = n.mode === "add" || n.mode === "replace" && a === 2, y = {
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
    expiresAtMs: Math.min(t + ix, Date.parse(n.expiresAt))
  }, g = new Uint8Array(e.prfOutput), w = Se;
  ++la, Se = y, w && cn(w, "rotation superseded");
  try {
    ut(y, e.now), y.timer = setTimeout(
      () => cn(y, "passkey rotation expired", "passkey_rotate_expired"),
      y.expiresAtMs - (e.now ?? Date.now())
    );
    let m;
    if (a === 2) {
      const v = await ps(r, {
        kind: "passkey",
        prfOutput: g,
        prfSalt: e.prfSalt,
        ...wi(f)
      }), x = hh(o.copies[v.copyIndex]);
      if ((!x || x.credential_id !== u) && (v.vmk.fill(0), F("authenticated passkey copy does not match authorizing factor")), y.authorizingCopyIndex = v.copyIndex, y.authorizingCopy = { ...x }, y.authorizingCopyNonce = x.nonce, p && (y.oldPrfSalt?.fill(0), y.oldPrfSalt = W(x.prf_salt)), n.mode === "replace") {
        const b = dx(o.copies[1 - v.copyIndex]);
        y.discardedTargetCredentialId = b && !ro(b, u) ? b : void 0;
      }
      m = v.vmk;
    } else
      m = await Dn(r, {
        kind: "passkey",
        prfOutput: g,
        prfSalt: e.prfSalt,
        ...wi(f)
      });
    return y.oldVmk = m, ut(y, e.now), y.existingRootMeta = await mx(n, r, m), ut(y, e.now), y.phase = "authorized", { rotationId: n.rotationId, challengeId: n.challengeId, assertion: f };
  } catch (m) {
    throw cn(y, "rotation authorization failed"), m;
  } finally {
    g.fill(0);
  }
}
async function vx(e, t, n, r, i, o) {
  if (r.protectedCount === 0)
    return e.length !== 0 && F("records must be empty when protectedCount is 0"), { rewrappedRecords: [], rewrappedDigest: ox };
  e.length < r.protectedCount && F("rotation records count is smaller than protectedCount");
  const a = [];
  for (const d of e) {
    const l = jd(d.name, d.field), u = On(l, d.record_meta ?? void 0), f = await kE(
      { dek_nonce: d.dek_nonce, wrapped_dek: d.wrapped_dek },
      t,
      n,
      u
    );
    o ? o() : ut(r, i), a.push({
      record_key: d.record_key,
      name: d.name,
      field: d.field,
      dek_nonce: f.dek_nonce,
      wrapped_dek: f.wrapped_dek
    });
  }
  const s = ux(a), c = XO(s);
  return { rewrappedRecords: s, rewrappedDigest: c };
}
function oR(e, t) {
  const n = "credential" in e && e.credential ? e.credential : e;
  if (typeof n.rawId != "string" || !ro(n.rawId, t))
    throw new h("authorization_result_invalid", "registration rawId does not match created credentialId");
  return LO(e);
}
async function kx(e) {
  const { session: t, attemptId: n, rotationId: r, serverNonce: i, vaultUserHandle: o, rpId: a, credentialId: s, prfOutput: c, prfSalt: d, provider: l, now: u } = e, f = () => kh(t, n, u), p = t.oldVmk;
  let y, g, w;
  try {
    if (t.mode === "add") {
      if (e.records !== void 0 && F("add mode does not accept records"), (!t.oldPrfSalt || !t.authorizingPrfOutput || t.oldCopyCount !== 1) && F("add session state is incomplete"), (d.length !== 32 || !re(d, t.oldPrfSalt)) && F("add passkey must use the existing shared prf_salt"), re(c, t.authorizingPrfOutput))
        throw new h("passkey_same_store", "second passkey returned identical PRF output");
      const R = { ...t.authorizingCopy }, D = W(R.nonce), V = await Fa(
        p,
        { kind: "passkey", prfOutput: c, prfSalt: t.oldPrfSalt, credentialId: s },
        { forbiddenNonces: [D] }
      );
      f();
      const I = JSON.stringify({ v: 1, copies: [R, V] }), E = t.oldVaultUserHandle ?? o;
      t.oldVaultUserHandle || Yi(t, E);
      let _ = hs(I, { rpId: a, vaultUserHandle: E });
      if (t.existingRootMeta) {
        const O = await Xo(p, t.existingRootMeta, _, {
          forbiddenNonces: t.oldRootMetaNonce ? [W(t.oldRootMetaNonce)] : void 0
        });
        f(), _ = Jo(_, O);
        const H = await tr(_, p);
        f(), oe(H) !== oe(t.existingRootMeta) && F("add metadata did not authenticate");
      }
      y = await Dn(_, {
        kind: "passkey",
        prfOutput: t.authorizingPrfOutput,
        prfSalt: t.oldPrfSalt,
        credentialId: R.credential_id
      }), f(), re(y, p) || F("existing copy VMK self-test failed"), y.fill(0), y = void 0, g = await Dn(_, {
        kind: "passkey",
        prfOutput: c,
        prfSalt: t.oldPrfSalt,
        credentialId: s
      }), f(), re(g, p) || F("new copy VMK self-test failed"), g.fill(0), g = void 0, Sn(_) === Sn(t.oldWrapMeta) && F("add rotation did not produce a new root");
      const A = await Vd(p, { rotationId: r, serverNonce: i, newWrapMeta: _, mode: "add" });
      return f(), {
        rotationId: r,
        newWrapMeta: _,
        tag1: A,
        provider: l
      };
    }
    const m = e.records !== void 0 ? Sl(e.records) : [];
    w = fs(), re(w, p) && (w.fill(0), w = fs()), re(w, p) && F("fresh VMK collided with old VMK");
    const v = t.oldCopyCount === 2;
    let x, b;
    if (v) {
      if ((!t.oldPrfSalt || !t.authorizingPrfOutput) && F("2-key replace session state is incomplete"), (d.length !== 32 || !re(d, t.oldPrfSalt)) && F("2-key replace must keep the existing shared prf_salt"), re(c, t.authorizingPrfOutput))
        throw new h("passkey_same_store", "replacement passkey returned identical PRF output to surviving passkey");
      const R = W(t.authorizingCopyNonce), D = await Fa(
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
      const V = W(D.nonce);
      re(V, R) && F("surviving copy nonce did not change during VMK renewal");
      const I = await Fa(
        w,
        { kind: "passkey", prfOutput: c, prfSalt: t.oldPrfSalt, credentialId: s },
        { forbiddenNonces: [R, V] }
      );
      f(), x = JSON.stringify({ v: 1, copies: [D, I] }), b = t.oldVaultUserHandle ?? o, t.oldVaultUserHandle || Yi(t, b);
    } else {
      Yi(t, o);
      const R = W(t.authorizingCopy.prf_salt);
      (d.length !== 32 || re(d, R)) && F("1-key replace requires a fresh 32-byte prf_salt"), x = await lp(w, [{ kind: "passkey", prfOutput: c, prfSalt: d, credentialId: s }]), f(), b = o;
    }
    let k = hs(x, { rpId: a, vaultUserHandle: b });
    if (t.existingRootMeta) {
      const R = await Xo(w, t.existingRootMeta, k, {
        forbiddenNonces: t.oldRootMetaNonce ? [W(t.oldRootMetaNonce)] : void 0
      });
      f(), k = Jo(k, R);
      const D = await tr(k, w);
      f(), oe(D) !== oe(t.existingRootMeta) && F("replacement metadata did not authenticate");
    }
    v && (y = await Dn(k, {
      kind: "passkey",
      prfOutput: t.authorizingPrfOutput,
      prfSalt: t.oldPrfSalt,
      credentialId: t.oldCredentialId
    }), f(), re(y, w) || F("surviving copy VMK_new self-test failed"), y.fill(0), y = void 0), g = await Dn(k, {
      kind: "passkey",
      prfOutput: c,
      prfSalt: v ? t.oldPrfSalt : d,
      credentialId: s
    }), f(), re(g, w) || F("new copy VMK_new self-test failed"), g.fill(0), g = void 0, Sn(k) === Sn(t.oldWrapMeta) && F("replace rotation did not produce a new root");
    const { rewrappedRecords: B, rewrappedDigest: U } = await vx(
      m,
      p,
      w,
      t,
      u,
      f
    ), L = await Vd(w, {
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
    w?.fill(0), y?.fill(0), g?.fill(0);
  }
}
async function wg(e) {
  const { rotationId: t, serverNonce: n, vaultUserHandle: r, rpId: i, prfOutput: o, prfSalt: a, now: s } = e, c = e.claimedAttemptId === void 0 && Se?.phase === "authorized" ? Se : null;
  let d = null, l = 0, u = !1, f = !1, p;
  try {
    if (e.claimedAttemptId !== void 0) {
      const k = Se;
      if (!k || k.rotationId !== t || k.phase !== "creating" || k.activeCreateAttemptId !== e.claimedAttemptId)
        throw new h("rotation_session_invalid", "no matching in-progress rotation create attempt", !0);
      ut(k, s), d = k, l = e.claimedAttemptId;
    } else {
      if (Se && Se.rotationId === t && Se.phase === "creating")
        throw new Do();
      const k = uo(t, s);
      if (k.pendingCandidate && (es(k, k.pendingCandidate.credentialId), js(k)), k.createAttemptCount >= Zn)
        throw cn(k, "passkey rotation max retries reached", "passkey_rotate_expired"), new h("passkey_rotate_retries_exhausted", "maximum passkey creation attempts reached");
      k.phase = "creating", k.createAttemptCount += 1, k.lastAttemptId += 1, k.activeCreateAttemptId = k.lastAttemptId, d = k, l = k.lastAttemptId;
    }
    const y = () => kh(d, l, s), g = d.oldVmk;
    se(n, 128, Gi);
    const w = e.createdCredential.credentialId;
    Cr(() => qe(w, 1, 1023)), i !== d.rpId && F("replacement RP mismatch"), (ro(d.oldCredentialId, w) || d.discardedTargetCredentialId !== void 0 && ro(d.discardedTargetCredentialId, w)) && F("replacement credential matches an existing credential"), d.existingProviderId !== null && e.existingProviderId !== void 0 && e.existingProviderId !== d.existingProviderId && F("existingProviderId mismatch between authorize and create");
    const m = e.existingProviderId ?? d.existingProviderId;
    if (d.mode === void 0) {
      (e.records !== void 0 || e.existingProviderId !== void 0) && F("legacy rotation does not accept records or existingProviderId"), Yi(d, r);
      const k = d.existingRootMeta, B = { kind: "passkey", prfOutput: o, prfSalt: a, credentialId: w }, U = await lp(g, [B]);
      y();
      let L = hs(U, { rpId: i, vaultUserHandle: r });
      if (k) {
        const D = await Xo(g, k, L, {
          forbiddenNonces: d.oldRootMetaNonce ? [W(d.oldRootMetaNonce)] : void 0
        });
        y(), L = Jo(L, D);
        const V = await tr(L, g);
        y(), oe(V) !== oe(k) && F("replacement metadata did not authenticate");
      }
      p = await Dn(L, B), y(), re(p, g) || F("replacement VMK did not authenticate"), p.fill(0), p = void 0;
      const R = await Vd(g, { rotationId: t, serverNonce: n, newWrapMeta: L });
      return y(), { rotationId: t, newWrapMeta: L, tag1: R };
    }
    if (!e.createdRegistration)
      throw new h("authorization_result_invalid", "createdRegistration is required for explicit passkey rotation");
    const v = d.mode === "add" || d.mode === "replace" && d.oldCopyCount === 2;
    d.mode === "add" ? (e.records !== void 0 && F("add mode does not accept records"), (!d.oldPrfSalt || !d.authorizingPrfOutput || d.oldCopyCount !== 1) && F("add session state is incomplete"), (a.length !== 32 || !re(a, d.oldPrfSalt)) && F("add passkey must use the existing shared prf_salt")) : v && ((!d.oldPrfSalt || !d.authorizingPrfOutput) && F("2-key replace session state is incomplete"), (a.length !== 32 || !re(a, d.oldPrfSalt)) && F("2-key replace must keep the existing shared prf_salt"));
    const x = oR(e.createdRegistration, w);
    let b = x;
    if (v) {
      if (re(o, d.authorizingPrfOutput))
        throw es(d, w), d.createAttemptCount < Zn && (d.phase = "authorized", d.activeCreateAttemptId = null, u = !0), new h("passkey_same_store", "second passkey returned identical PRF output");
      try {
        b = zO(m, x, {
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
          ...e.records !== void 0 ? { records: Sl(e.records) } : {},
          provider: x
        }, d.phase = "authorized", d.activeCreateAttemptId = null, u = !0, f = !0, new ax(l)) : (k instanceof h && (k.code === "passkey_same_store_apple" || k.code === "passkey_same_store") && (es(d, w), d.createAttemptCount < Zn && (d.phase = "authorized", d.activeCreateAttemptId = null, u = !0)), k);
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
    d !== null && d.activeCreateAttemptId === l && !u ? cn(d, "rotation creation finished") : d === null && c && !u && cn(c, "rotation creation finished"), p?.fill(0), f || o.fill(0);
  }
}
async function aR(e) {
  const t = e.now ?? Date.now();
  if (Se && Se.rotationId === e.rotationId && Se.phase === "creating")
    throw new Do();
  const n = uo(e.rotationId, t), r = n.pendingCandidate;
  if (!r || r.attemptId !== e.attemptId)
    return null;
  n.pendingCandidate = null, n.phase = "creating", n.lastAttemptId += 1;
  const i = n.lastAttemptId;
  n.activeCreateAttemptId = i;
  try {
    return kh(n, i, t), (ro(n.oldCredentialId, r.credentialId) || n.discardedTargetCredentialId !== void 0 && ro(n.discardedTargetCredentialId, r.credentialId)) && F("replacement credential matches an existing credential"), {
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
    r.prfOutput.fill(0), r.prfSalt.fill(0), n.activeCreateAttemptId === i && cn(n, "legacy apple confirmation finished");
  }
}
async function sR(e) {
  const t = Se?.phase === "authorized" ? Se : null;
  let n, r, i;
  try {
    const o = yx({
      rotationId: e.rotationId,
      records: e.records,
      ...e.sampleRecord !== void 0 ? { sampleRecord: e.sampleRecord } : {},
      ...e.vaultUserHandle !== void 0 ? { vaultUserHandle: e.vaultUserHandle } : {}
    }), a = uo(o.rotationId, e.now);
    if (js(a), a.mode !== "replace" || a.oldCopyCount !== 2 || !a.authorizingPrfOutput || !a.oldPrfSalt)
      throw new h("rotation_session_invalid", "revoke requires an authorized 2-key replace session");
    a.phase = "revoking";
    const s = a.oldVmk;
    a.protectedCount === 0 ? o.sampleRecord !== void 0 && o.sampleRecord !== null && F("sampleRecord must be null when protectedCount is 0") : o.sampleRecord || F("sampleRecord is required for revoke self-test when protectedCount > 0"), n = fs(), re(n, s) && (n.fill(0), n = fs()), re(n, s) && F("fresh VMK collided with old VMK");
    const c = W(a.authorizingCopyNonce), d = await Fa(
      n,
      {
        kind: "passkey",
        prfOutput: a.authorizingPrfOutput,
        prfSalt: a.oldPrfSalt,
        credentialId: a.oldCredentialId
      },
      { forbiddenNonces: [c] }
    );
    ut(a, e.now), re(W(d.nonce), c) && F("surviving copy nonce did not change during revoke VMK renewal");
    const l = JSON.stringify({ v: 1, copies: [d] }), u = a.oldVaultUserHandle ?? o.vaultUserHandle;
    let f = u ? hs(l, { rpId: a.rpId, vaultUserHandle: u }) : JSON.stringify({ ...ze(l), rp_id: a.rpId });
    const p = a.oldRootMetaNonce ? W(a.oldRootMetaNonce) : void 0;
    let y, g;
    if (a.existingRootMeta) {
      y = await Xo(n, a.existingRootMeta, f, {
        forbiddenNonces: p ? [p] : void 0
      }), ut(a, e.now), f = Jo(f, y);
      const x = await tr(f, n);
      ut(a, e.now), oe(x) !== oe(a.existingRootMeta) && F("revoke metadata did not authenticate");
      const b = {
        v: 1,
        copies: [{ ...a.authorizingCopy }],
        ...a.oldRpId !== void 0 ? { rp_id: a.oldRpId } : {},
        ...a.oldVaultUserHandle !== void 0 ? { vault_user_handle: a.oldVaultUserHandle } : {}
      }, k = [
        ...p ? [p] : [],
        W(y.nonce),
        ...o.records.map((L) => W(L.dek_nonce))
      ];
      g = await Xo(s, a.existingRootMeta, b, {
        forbiddenNonces: k
      }), ut(a, e.now);
      const B = Jo(JSON.stringify(b), g);
      r = await Dn(B, {
        kind: "passkey",
        prfOutput: a.authorizingPrfOutput,
        prfSalt: a.oldPrfSalt,
        credentialId: a.oldCredentialId
      }), ut(a, e.now), re(r, s) || F("revoke rollback survivor copy did not unwrap old VMK");
      const U = await tr(B, r);
      r.fill(0), r = void 0, ut(a, e.now), oe(U) !== oe(a.existingRootMeta) && F("revoke rollback metadata did not authenticate");
    }
    r = await Dn(f, {
      kind: "passkey",
      prfOutput: a.authorizingPrfOutput,
      prfSalt: a.oldPrfSalt,
      credentialId: a.oldCredentialId
    }), ut(a, e.now), re(r, n) || F("surviving copy revoke VMK_new self-test failed"), r.fill(0), r = void 0, Sn(f) === Sn(a.oldWrapMeta) && F("revoke did not produce a new root");
    const { rewrappedRecords: w, rewrappedDigest: m } = await vx(
      o.records,
      s,
      n,
      a,
      e.now
    );
    if (a.protectedCount > 0 && o.sampleRecord) {
      const x = o.sampleRecord, b = $t(x);
      Sn(b.vmkWrapMeta) !== Sn(a.oldWrapMeta) && F("revoke sampleRecord does not match old root");
      let k;
      x.record_key !== void 0 ? k = o.records.find((L) => L.record_key === x.record_key) : k = o.records.find(
        (L) => jd(L.name, L.field) === x.name && L.dek_nonce === b.sealed.dek_nonce && L.wrapped_dek === b.sealed.wrapped_dek
      ), k || F("revoke sampleRecord does not match any rewrapped record"), (k.dek_nonce !== b.sealed.dek_nonce || k.wrapped_dek !== b.sealed.wrapped_dek || jd(k.name, k.field) !== x.name) && F("revoke sampleRecord metadata mismatch");
      const B = w.find((L) => L.record_key === k.record_key);
      B || F("revoke rewrapped record missing for sampleRecord");
      const U = On(x.name, b.recordMetadata);
      i = await on(
        {
          ciphertext: x.ciphertext,
          nonce: x.nonce,
          dek_nonce: B.dek_nonce,
          wrapped_dek: B.wrapped_dek
        },
        n,
        U
      ), ut(a, e.now), i.fill(0), i = void 0;
    }
    const { rollbackClearCommitment: v } = await bE(n, f);
    return ut(a, e.now), {
      rotation_id: a.rotationId,
      new_wrap_meta: f,
      rewrapped_records: w,
      rewrapped_digest: m,
      rollback_clear_commitment: v,
      ...g ? { rollback_root_meta: g } : {}
    };
  } finally {
    t && cn(t, "rotation revoke finished"), i?.fill(0), r?.fill(0), n?.fill(0);
  }
}
async function cR(e) {
  if (Fo())
    throw new h("rotation_fresh_sandbox_required", "verify in a fresh sandbox");
  const t = la, { context: n, stagedNewWrapMeta: r, sampleRecord: i } = bh({
    context: e.context,
    stagedNewWrapMeta: e.stagedNewWrapMeta,
    sampleRecord: e.sampleRecord
  }, wx(e.context), e.now), o = gx(e.assertion, n, n.factor.credentialId), a = () => {
    if (t !== la) throw new h("authorization_cancelled", "rotation verification cancelled", !0);
    gh(Date.parse(n.expiresAt), e.now);
  }, s = new Uint8Array(e.prfOutput);
  let c, d;
  try {
    if (c = await Dn(r, { kind: "passkey", prfOutput: s, prfSalt: e.prfSalt, ...wi(o) }), a(), await mx(n, r, c), a(), i !== null) {
      const w = $t(i), m = On(i.name, w.recordMetadata);
      if (n.mode === "replace") {
        d = await on(w.sealed, c, m);
        try {
          a();
        } finally {
          d.fill(0), d = void 0;
        }
      } else {
        const v = await hp(w.sealed, c, m);
        try {
          a();
        } finally {
          v.fill(0);
        }
      }
    }
    const { rotationId: l, challengeId: u, serverNonce: f, mode: p, rewrappedDigest: y } = n, g = await Vd(c, {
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
function Xc(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new h("invalid_payload", "reveal material must be an object");
  return e;
}
function Rc(e) {
  if (typeof e != "string" || e.length === 0) throw new h("invalid_payload", "reveal material requires nonempty strings");
  return e;
}
function Wd(e) {
  return e && typeof e == "object" && (Object.values(e).forEach(Wd), Object.freeze(e)), e;
}
function dR(e) {
  const t = { ciphertext: e.ciphertext, nonce: e.nonce, wrap_meta: e.wrap_meta };
  return pn(t), X(ce(new TextEncoder().encode(oe(t))));
}
function xx(e) {
  Bp({ context: e.context, expectedPurpose: "reveal", secret: { name: e.material.name, kind: "static" } });
  const t = e.context.release, n = t?.envelopeHash;
  if (!t || t.name !== e.material.name || !n || typeof n != "object" || Array.isArray(n))
    throw new h("invalid_reveal_binding", "reveal approval does not bind this envelope");
  const r = n;
  if (Object.keys(r).length !== 2 || r.alg !== "sha256" || typeof r.digest != "string" || !/^[0-9a-f]{64}$/.test(r.digest) || r.digest !== dR(e.material.envelope))
    throw new h("invalid_reveal_binding", "reveal approval does not bind this envelope");
}
const lR = /* @__PURE__ */ new Set(["material", "context", "fieldType"]), uR = /* @__PURE__ */ new Set(["name", "envelope", "kind"]), fR = /* @__PURE__ */ new Set(["ciphertext", "nonce", "wrap_meta"]);
function mu(e, t, n) {
  for (const r of Object.keys(e))
    if (!t.has(r)) throw new h("invalid_payload", `${n} has unknown fields`);
}
function pR(e) {
  pn(e);
  const t = Xc(structuredClone(e));
  mu(t, lR, "reveal request");
  const n = Xc(t.material);
  if (mu(n, uR, "reveal material"), n.kind !== void 0 && n.kind !== null && n.kind !== "static")
    throw new h("invalid_payload", "reveal material kind must be static");
  const r = Xc(n.envelope);
  mu(r, fR, "reveal envelope");
  let i;
  if (t.fieldType !== void 0) {
    if (t.fieldType !== "secret" && t.fieldType !== "totp")
      throw new h("invalid_payload", "reveal fieldType must be secret or totp");
    i = t.fieldType;
  }
  const o = Wd({
    material: { name: Rc(n.name), envelope: {
      ciphertext: Rc(r.ciphertext),
      nonce: Rc(r.nonce),
      wrap_meta: Rc(r.wrap_meta)
    } },
    context: Rp(t.context),
    ...i !== void 0 ? { fieldType: i } : {}
  });
  return xx(o), o;
}
const _f = 128, hR = /^[A-Za-z_][A-Za-z0-9_]*$/, _x = /^[a-z][a-z0-9_]{0,63}$/;
function yR(e) {
  const t = e.indexOf("."), n = t < 0 ? e : e.slice(0, t), r = t < 0 ? null : e.slice(t + 1);
  if (!hR.test(n) || r !== null && !_x.test(r))
    throw new h("invalid_payload", "reveal record name is invalid");
  return { secret: n, field: r };
}
function wR(e) {
  pn(e);
  const t = Xc(e), n = !Object.hasOwn(t, "items");
  if (!n) {
    for (const c of Object.keys(t))
      if (c !== "items" && c !== "defaultFieldLabel") throw new h("invalid_payload", "reveal request has unknown fields");
  }
  const r = n ? [t] : t.items;
  if (!Array.isArray(r) || r.length < 1 || r.length > _f)
    throw new h("invalid_payload", `reveal items must hold 1 to ${_f} fields`);
  const i = n ? void 0 : t.defaultFieldLabel;
  if (i !== void 0 && (typeof i != "string" || !_x.test(i)))
    throw new h("invalid_payload", "reveal defaultFieldLabel is invalid");
  const o = /* @__PURE__ */ new Set();
  let a;
  const s = r.map((c) => {
    const d = pR(c), l = yR(d.material.name);
    if (a !== void 0 && l.secret !== a) throw new h("invalid_payload", "reveal items must belong to one secret");
    if (o.has(d.material.name)) throw new h("invalid_payload", "reveal items must be distinct fields");
    return a = l.secret, o.add(d.material.name), Wd({ ...d, field: l.field });
  });
  return Wd({ secret: a, items: s, ...i !== void 0 ? { defaultFieldLabel: i } : {} });
}
const gg = 30, mg = 6, bg = 300, gR = 512, mR = 4096;
function bR(e) {
  const t = e.trim().toUpperCase();
  if (t === "SHA1" || t === "SHA-1") return "SHA-1";
  if (t === "SHA256" || t === "SHA-256") return "SHA-256";
  if (t === "SHA512" || t === "SHA-512") return "SHA-512";
  throw new Error("unsupported TOTP algorithm");
}
function vR(e) {
  return e >= 65 && e <= 90 ? e - 65 : e >= 97 && e <= 122 ? e - 97 : e >= 50 && e <= 55 ? e - 50 + 26 : -1;
}
function vg(e) {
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
      const u = vR(l);
      if (u < 0) throw new Error("invalid Base32 character in TOTP secret");
      t.push(u);
    }
    if (t.length === 0) throw new Error("TOTP Base32 secret is empty");
    const r = t.length % 8;
    if (r === 1 || r === 3 || r === 6) throw new Error("invalid Base32 length");
    const i = Math.floor(t.length * 5 / 8);
    if (i === 0) throw new Error("TOTP Base32 secret decoded to zero bytes");
    if (i > gR) throw new Error("TOTP secret exceeds maximum length");
    const o = new Uint8Array(i);
    let a = 0, s = 0, c = 0;
    for (let d = 0; d < t.length; d += 1)
      s = s << 5 | t[d], c += 5, c >= 8 && (c -= 8, o[a++] = s >>> c & 255);
    return o.subarray(0, a);
  } finally {
    t.fill(0);
  }
}
function kR(e) {
  if (e.length > mR) throw new Error("TOTP seed input exceeds maximum length");
  const t = e.trim();
  if (!t) throw new Error("TOTP seed input is empty");
  if (t.slice(0, 10).toLowerCase() === "otpauth://") {
    const n = t.slice(10), r = n.indexOf("?");
    if (r < 0) throw new Error("otpauth URI is missing query parameters");
    if (n.slice(0, r).split("/")[0]?.toLowerCase() !== "totp") throw new Error("only otpauth://totp URIs are supported");
    const o = n.indexOf("#", r + 1), a = o >= 0 ? n.slice(r + 1, o) : n.slice(r + 1), s = new URLSearchParams(a), c = s.get("secret");
    if (!c) throw new Error("otpauth URI is missing secret parameter");
    const d = s.get("algorithm"), l = d && d.trim() ? bR(d) : "SHA-1", u = s.get("digits");
    let f = mg;
    if (u !== null && u.trim() !== "") {
      const g = Number(u.trim());
      if (g !== 6 && g !== 8) throw new Error("TOTP digits must be 6 or 8");
      f = g;
    }
    const p = s.get("period");
    let y = gg;
    if (p !== null && p.trim() !== "") {
      const g = Number(p.trim());
      if (!Number.isInteger(g) || g < 1 || g > bg)
        throw new Error(`TOTP period must be between 1 and ${bg} seconds`);
      y = g;
    }
    return {
      secret: vg(c),
      algorithm: l,
      digits: f,
      period: y
    };
  }
  return {
    secret: vg(t),
    algorithm: "SHA-1",
    digits: mg,
    period: gg
  };
}
function xR(e) {
  e?.secret.fill(0);
}
function _R(e) {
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
function Bc(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function AR(e) {
  return Et(async (t) => {
    const n = [], r = [], i = [];
    try {
      if (t.aborted) throw Bc(t);
      if (e.abortSignal?.aborted) throw Bc(e.abortSignal);
      const o = e.rows.length === 1, a = e.rows.length > 0 && e.rows.every((v) => v.fieldType === "totp"), s = gn(
        a ? "plaintext.totpTitle" : "plaintext.title",
        Re(e.name),
        a ? "plaintext.totpBody" : "plaintext.body"
      ), c = document.createElement("div");
      c.className = "secret-rows";
      const d = Kd();
      d.classList.add("secret-status"), d.setAttribute("role", "status");
      const l = (v) => {
        if (v === null) {
          d.textContent = "";
          return;
        }
        ie(d, v);
      }, u = e.clipboard ?? ((v) => navigator.clipboard.writeText(v)), f = [];
      let p = !1, y = !1;
      const g = /* @__PURE__ */ new Set(), w = (v) => new TextDecoder().decode(v.value);
      for (const v of e.rows) {
        const x = document.createElement("div");
        x.className = "secret-row";
        const b = v.label ?? ee("plaintext.valueLabel"), k = document.createElement("span");
        k.className = "secret-row-label", k.textContent = b;
        const B = document.createElement("div");
        if (B.className = "secret-row-actions", v.fieldType === "totp") {
          const I = document.createElement("div");
          I.className = "secret-row-totp";
          let E = null;
          try {
            E = kR(w(v)), n.push(E);
          } catch {
            E = null;
          } finally {
            v.value.fill(0);
          }
          const _ = St("plaintext.copy");
          if (_.classList.add("secondary", "secret-row-button"), _.setAttribute("aria-label", ee("plaintext.copyRow", { label: b })), E) {
            const A = E, O = document.createElement("span");
            O.className = "secret-row-totp-code";
            const H = document.createElement("span");
            H.className = "secret-row-totp-timer", I.append(O, H);
            let P = null, S = null, T = null, C = null, $ = "", z = -1;
            i.push(() => {
              P = null, S = null, T = null, C = null;
            });
            const K = (M) => {
              const q = Math.floor(M / A.period);
              return P && P.counter === q && M < P.expiresAtUnix ? P : S && S.counter === q && M < S.expiresAtUnix ? (P = S, S = null, P) : null;
            }, N = (M, q) => {
              if (p) return;
              M.code !== $ && ($ = M.code, O.textContent = _R(M.code));
              const Z = Math.max(1, M.expiresAtUnix - q);
              Z !== z && (z = Z, H.textContent = ee("plaintext.totpCountdown", { seconds: Z }), Z <= 5 ? H.classList.add("secret-row-totp-timer-urgent") : H.classList.remove("secret-row-totp-timer-urgent"));
              const Y = M.counter + 1;
              !S && C !== Y && (C = Y, bu(A, M.expiresAtUnix).then(
                (ne) => {
                  p || (S = { counter: Y, code: ne.code, expiresAtUnix: ne.expiresAtUnix });
                },
                () => {
                  C === Y && (C = null);
                }
              ));
            }, j = () => {
              if (p) return;
              const M = Math.floor(Date.now() / 1e3), q = K(M);
              if (q) {
                N(q, M);
                return;
              }
              const Z = Math.floor(M / A.period);
              T !== Z && (T = Z, bu(A, M).then((Y) => {
                p || (P = { counter: Z, code: Y.code, expiresAtUnix: Y.expiresAtUnix }, S = null, C = null, N(P, Math.floor(Date.now() / 1e3)));
              }, () => {
                p || (T === Z && (T = null), O.textContent = "", H.textContent = ee("plaintext.totpInvalid"));
              }));
            };
            j(), r.push(setInterval(j, 500));
            let G = !v.prepareCopy;
            f.push({ node: _, reset: () => {
              ie(_, "plaintext.copy"), _.setAttribute("aria-label", ee("plaintext.copyRow", { label: b }));
            } }), _.addEventListener("click", () => {
              if (p || y) return;
              y = !0, _.disabled = !0;
              const M = new AbortController();
              g.add(M);
              const q = () => {
                if (!(M.signal.aborted || p)) {
                  v.prepareCopy && (G = !1);
                  for (const Y of f) Y.reset();
                  ie(_, "plaintext.copied"), _.setAttribute("aria-label", ee("plaintext.copiedRow", { label: b })), l(null);
                }
              };
              let Z;
              if (v.prepareCopy && !G)
                Z = v.prepareCopy(M.signal).then(() => {
                  M.signal.aborted || p || (G = !0, l(o ? "plaintext.copyReady" : Ve("plaintext.copyReadyRow", { label: b })));
                });
              else {
                const Y = K(Math.floor(Date.now() / 1e3));
                Y ? Z = u(Y.code).then(q) : Z = bu(A, Math.floor(Date.now() / 1e3)).then((ne) => {
                  if (!(M.signal.aborted || p))
                    return u(ne.code);
                }).then(q);
              }
              Z.then(
                () => {
                },
                () => {
                  !M.signal.aborted && !p && l("plaintext.copyFailed");
                }
              ).finally(() => {
                g.delete(M), y = !1, p || (_.disabled = !1);
              });
            });
          } else {
            const A = document.createElement("span");
            A.className = "secret-row-totp-invalid", A.textContent = ee("plaintext.totpInvalid"), I.append(A), _.disabled = !0;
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
          E.className = "secret-row-spoken", E.textContent = ee("plaintext.hiddenValue"), U.append(I, E), U.classList.add("secret-row-hidden");
        };
        if (R(), !o) {
          const I = St("plaintext.show");
          I.classList.add("secondary", "secret-row-button"), I.setAttribute("aria-label", ee("plaintext.showRow", { label: b })), I.addEventListener("click", () => {
            p || (L = !L, R(), ie(I, L ? "plaintext.hide" : "plaintext.show"), I.setAttribute("aria-label", ee(L ? "plaintext.hideRow" : "plaintext.showRow", { label: b })));
          }), B.append(I);
        }
        const D = St("plaintext.copy");
        D.classList.add("secondary", "secret-row-button"), D.setAttribute("aria-label", ee("plaintext.copyRow", { label: b }));
        let V = !v.prepareCopy;
        f.push({ node: D, reset: () => {
          ie(D, "plaintext.copy"), D.setAttribute("aria-label", ee("plaintext.copyRow", { label: b }));
        } }), D.addEventListener("click", () => {
          if (p || y) return;
          y = !0, D.disabled = !0;
          const I = new AbortController();
          g.add(I), (v.prepareCopy && !V ? v.prepareCopy(I.signal).then(() => {
            I.signal.aborted || p || (V = !0, l(o ? "plaintext.copyReady" : Ve("plaintext.copyReadyRow", { label: b })));
          }) : u(w(v)).then(() => {
            if (!(I.signal.aborted || p)) {
              v.prepareCopy && (V = !1);
              for (const _ of f) _.reset();
              ie(D, "plaintext.copied"), D.setAttribute("aria-label", ee("plaintext.copiedRow", { label: b })), l(null);
            }
          })).then(
            () => {
            },
            () => {
              !I.signal.aborted && !p && l("plaintext.copyFailed");
            }
          ).finally(() => {
            g.delete(I), y = !1, p || (D.disabled = !1);
          });
        }), B.append(D), x.append(k, U, B), c.append(x);
      }
      const m = St("common.done");
      pe(s.card, c), pe(s.card, d), pe(s.card, m), await new Promise((v, x) => {
        const b = (U) => {
          if (!p) {
            p = !0;
            for (const L of g) L.abort(new Error("operation-superseded"));
            t.removeEventListener("abort", k), e.abortSignal?.removeEventListener("abort", B), U();
          }
        }, k = () => b(() => x(Bc(t))), B = () => b(() => x(Bc(e.abortSignal)));
        t.addEventListener("abort", k, { once: !0 }), e.abortSignal?.addEventListener("abort", B, { once: !0 }), m.addEventListener("click", () => b(v), { once: !0 });
      });
    } finally {
      for (const o of r) clearInterval(o);
      for (const o of i) o();
      for (const o of n) xR(o);
      for (const o of e.rows) o.value.fill(0);
      gl();
    }
  });
}
function Sx(e) {
  const t = gd(e);
  if (t.v !== 1 || !Array.isArray(t.copies) || t.copies.length === 0 || ["record_meta", "dek_nonce", "wrapped_dek"].some((n) => Object.hasOwn(t, n)) || t.scheme !== void 0 && t.scheme !== "machine-aesgcm-v1") throw new Error("protected HD requires an existing base/root wrap");
  for (const n of t.copies) {
    const r = An(n);
    if (r.kind !== "passkey" || r.kdf !== "webauthn-prf-hkdf-sha256" || r.credential_id !== void 0 && (typeof r.credential_id != "string" || r.credential_id.length === 0)) throw new Error("invalid protected HD passkey copy");
    Li(r.prf_salt, [32]), Li(r.nonce, [12]), Li(r.wrapped, [48]);
  }
  return e;
}
function kg(e) {
  const t = gd(e);
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return oe(t);
}
function Ax(e, t, n) {
  const r = An(e);
  Vn(r, ["envelope", "accounts", "expectedAccount0"]);
  const i = An(r.envelope);
  if (Vn(i, ["ciphertext", "nonce", "wrap_meta"]), typeof i.ciphertext != "string" || typeof i.nonce != "string" || typeof i.wrap_meta != "string") throw new Error("invalid protected HD envelope");
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(t)) throw new Error("invalid protected HD name");
  const o = i, a = $t(o);
  if (a.recordMetadata?.kind !== "hd-seed" || kg(o.wrap_meta) !== kg(n)) throw new Error("protected HD result root mismatch");
  const s = ao({ kind: "hd-seed", profile: Zo, accounts: r.accounts });
  if (oe(s) !== oe(a.recordMetadata)) throw new Error("protected HD result table mismatch");
  const c = An(r.expectedAccount0);
  Vn(c, ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"]);
  const d = ol(s.accounts[0]);
  if (oe(c) !== oe(d)) throw new Error("protected HD result account0 mismatch");
  return { envelope: { ...o }, accounts: s.accounts, expectedAccount0: d };
}
async function ER(e) {
  e.assertCurrent(), Sx(e.wrapMeta);
  const t = qb(e.words, e.passphrase);
  let n, r, i;
  try {
    const o = as(t.seed);
    e.assertCurrent();
    const a = { kind: "hd-seed", profile: Zo, accounts: o }, s = On(e.name, a);
    n = qA(t);
    const c = await ji(n, e.vmk, s);
    e.assertCurrent();
    const l = { envelope: Vi(c, e.wrapMeta, s), accounts: o, expectedAccount0: ol(o[0]) };
    r = await on(c, e.vmk, s), e.assertCurrent(), i = jb(r);
    const u = (p, y) => p.length === y.length && p.every((g, w) => g === y[w]);
    if (!u(i.entropy, t.entropy) || !u(i.seed, t.seed) || i.passphraseRequired !== t.passphraseRequired || oe(as(i.seed)) !== oe(o)) throw new Error("protected HD creation reopen mismatch");
    const f = Ax(l, e.name, e.wrapMeta);
    return e.assertCurrent(), f;
  } finally {
    n?.fill(0), r?.fill(0), zu(i), zu(t);
  }
}
const Ex = 21e5;
function Ix(e) {
  try {
    const t = An(e);
    if (Vn(t, ["name", "mode", "wrapMeta"]), typeof t.name != "string" || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(t.name) || t.mode !== "create" && t.mode !== "import") throw new Error("invalid protected HD name/mode");
    return { name: t.name, mode: t.mode, wrapMeta: Sx(t.wrapMeta) };
  } catch {
    throw new h("invalid_payload", "sealHdWallet requires only name, create/import mode and an existing base root");
  }
}
function io(e) {
  const t = e.deadlineAt - Date.now();
  if (!Number.isSafeInteger(e.deadlineAt) || t <= 0 || t > Ex) throw new h("authorization_window_timeout", "protected HD window expired", !0);
  return t;
}
function IR(e) {
  const t = An(e);
  if (Vn(t, ["kind", "name", "mode", "wrapMeta", "deadlineAt"]), t.kind !== "protected-hd-wallet" || typeof t.deadlineAt != "number") throw new h("invalid_payload", "invalid protected HD window request");
  const r = { ...Ix({ name: t.name, mode: t.mode, wrapMeta: t.wrapMeta }), kind: "protected-hd-wallet", deadlineAt: t.deadlineAt };
  return io(r), Object.freeze(r);
}
function qd(e, t) {
  try {
    const n = An(e);
    if (Vn(n, ["kind", "envelope", "accounts", "expectedAccount0"]), n.kind !== "sealed-hd-wallet") throw new Error("invalid result kind");
    return io(t), { kind: "sealed-hd-wallet", ...Ax({ envelope: n.envelope, accounts: n.accounts, expectedAccount0: n.expectedAccount0 }, t.name, t.wrapMeta) };
  } catch (n) {
    throw n instanceof h ? n : new h("authorization_result_invalid", "protected HD result is invalid");
  }
}
async function PR(e, t, n) {
  const r = new AbortController(), i = () => t.reason instanceof Error ? t.reason : new h("authorization_cancelled", "protected HD operation cancelled", !0), o = () => r.abort(i());
  t.addEventListener("abort", o, { once: !0 }), t.aborted && o();
  const a = () => {
    if (r.signal.aborted) throw r.signal.reason;
    io(e);
  };
  let s, c;
  const d = (l) => c ? Promise.reject(new h("authorization_result_invalid", "protected HD wallet is already being sealed")) : (c = (async () => {
    let u, f, p, y = [];
    try {
      a(), y = ai(e.wrapMeta);
      const g = await ta(y, Je(), r.signal);
      u = g.prfOutput, f = g.prfSalt, a(), p = await Dn(e.wrapMeta, {
        kind: "passkey",
        prfOutput: u,
        prfSalt: f,
        ...g.credentialId ? { credentialId: g.credentialId } : {},
        ...g.uv !== void 0 ? { uv: g.uv } : {},
        ...g.authFlags ? { authFlags: g.authFlags } : {}
      }), a();
      const w = await ER({ name: e.name, words: l.words, passphrase: l.passphrase, vmk: p, wrapMeta: e.wrapMeta, assertCurrent: a });
      if (a(), oe(w.accounts) !== oe(l.reviewedAccounts)) throw new h("authorization_result_invalid", "protected HD reviewed account table changed");
      s = qd({ kind: "sealed-hd-wallet", ...w }, e);
    } finally {
      u?.fill(0), f?.fill(0), p?.fill(0), y.forEach((g) => g.prfSalt.fill(0)), l.words = "", l.passphrase = "", l.reviewedAccounts = [];
    }
  })(), c);
  try {
    if (a(), await n(e, r.signal, d), c && await c, a(), !s) throw new h("authorization_result_invalid", "protected HD wallet was not sealed");
    return qd(s, e);
  } catch (l) {
    throw r.abort(l), c && await c.catch(() => {
    }), l;
  } finally {
    t.removeEventListener("abort", o);
  }
}
const TR = [12, 15, 18, 21, 24];
function Sf(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean);
}
const CR = new Set(ha);
function OR(e, t = 3) {
  for (let n = Math.min(4, e.length); n >= 1; n -= 1) {
    const r = e.slice(0, n), i = ha.filter((o) => o.startsWith(r));
    if (i.length > 0) return i.slice(0, t);
  }
  return [];
}
function xg(e) {
  const t = Sf(e);
  if (t.length === 0) return { ok: !1, reason: "empty" };
  const n = t.findIndex((r) => !CR.has(r));
  return n >= 0 ? { ok: !1, reason: "unknown-word", position: n + 1, word: t[n], suggestions: OR(t[n]) } : TR.includes(t.length) ? FA(t.join(" "), ha) ? { ok: !0, words: t } : { ok: !1, reason: "checksum" } : { ok: !1, reason: "count", count: t.length };
}
function RR(e, t = Math.random) {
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
    for (; l.length < 2; ) l.push(a(s) ?? a(ha));
    const u = [d, ...l];
    for (let f = u.length - 1; f > 0; f -= 1) {
      const p = Math.floor(t() * (f + 1));
      [u[f], u[p]] = [u[p], u[f]];
    }
    return { position: c, options: u, answer: d };
  });
}
const _g = (e, t) => e.every((n) => t[n.position] === n.answer);
async function BR(e, t) {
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
function KR() {
  const e = new Uint32Array(1);
  return crypto.getRandomValues(e), e[0] / 2 ** 32;
}
function $R(e, t = KR) {
  return RR(e, t);
}
function ae(e, t, n) {
  const r = document.createElement(e);
  return r.className = `${t} dynamic`, n !== void 0 && ie(r, n), r;
}
function Px(e) {
  const t = document.createElement(e);
  return t.className = e === "textarea" ? "field textarea" : "field", t.setAttribute("autocomplete", "off"), t.setAttribute("autocapitalize", "off"), t.setAttribute("autocorrect", "off"), t.setAttribute("spellcheck", "false"), t instanceof HTMLInputElement && (t.type = "password"), t;
}
const Gd = "http://www.w3.org/2000/svg", UR = ["M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0", "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0"], HR = [
  "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
  "M14.084 14.158a3 3 0 0 1-4.242-4.242",
  "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
  "m2 2 20 20"
];
function LR(e) {
  const t = document.createElementNS(Gd, "svg"), n = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true"
  };
  for (const [r, i] of Object.entries(n)) t.setAttribute(r, i);
  for (const r of e ? HR : UR) {
    const i = document.createElementNS(Gd, "path");
    i.setAttribute("d", r), t.append(i);
  }
  return t;
}
function zR(e) {
  const t = document.createElementNS(Gd, "svg");
  for (const [r, i] of Object.entries({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })) t.setAttribute(r, i);
  const n = document.createElementNS(Gd, "path");
  return n.setAttribute("d", e ? "m6 9 6 6 6-6" : "m9 18 6-6-6-6"), t.append(n), t;
}
let NR = 0;
function vu(e) {
  const t = ae("div", "hd-field"), n = `hd-passphrase-${++NR}`, r = ae("label", "hd-field-label", e);
  r.htmlFor = n;
  const i = ae("div", "hd-secret-row"), o = Px("input");
  o.id = n;
  const a = document.createElement("button");
  a.type = "button", a.className = "hd-reveal", a.setAttribute("aria-controls", n);
  const s = ae("span", "hd-reveal-label"), c = (d) => {
    o.type = d ? "text" : "password", a.setAttribute("aria-pressed", String(d)), ie(s, d ? "hd.hideValue" : "hd.showValue"), a.textContent = "", a.append(LR(d), s);
  };
  return a.addEventListener("click", () => c(o.type === "password")), c(!1), i.append(o, a), t.append(r, i), { wrap: t, input: o, toggle: a, hide: () => c(!1) };
}
function MR(e, t, n) {
  return t === "" || !n && t.length < e.length ? "hint" : e === t ? "match" : "mismatch";
}
function Eo(e, ...t) {
  const n = ae("div", `hd-notice hd-notice-${e}`);
  return n.setAttribute("role", e === "error" ? "alert" : "note"), t.forEach((r, i) => n.append(ae("span", i === 0 && t.length > 1 ? "hd-notice-lead" : "hd-notice-text", r))), n;
}
function ku(e) {
  const t = ae("ol", "hd-stepper");
  return Tx(t, "hd.stepsLabel"), ["hd.stepSetup", "hd.stepBackup", "hd.stepCheck"].forEach((n, r) => {
    const i = r + 1, o = document.createElement("li");
    o.className = i < e ? "done" : i === e ? "current" : "", i === e && o.setAttribute("aria-current", "step");
    const a = document.createElement("span");
    a.className = "hd-step-dot", a.textContent = i < e ? "✓" : String(i);
    const s = document.createElement("span");
    s.className = "hd-step-name", ie(s, n), o.append(a, s), t.append(o);
  }), t;
}
function Tx(e, t) {
  const n = document.createElement("span");
  ie(n, t), e.setAttribute("aria-label", n.textContent ?? "");
}
function Sg(e, t, n) {
  const r = ae("div", "hd-fold"), i = document.createElement("button");
  i.type = "button", i.className = "hd-fold-header";
  const o = ae("span", "hd-fold-chevron");
  o.setAttribute("aria-hidden", "true");
  const a = ae("span", "hd-fold-title", e), s = ae("span", "hd-fold-hint");
  i.append(o, a, s);
  const c = ae("div", "hd-fold-body"), d = () => {
    i.setAttribute("aria-expanded", String(n)), o.textContent = "", o.append(zR(n)), c.hidden = !n, s.hidden = n, ie(s, n ? Re("") : t());
  };
  return i.addEventListener("click", () => {
    n = !n, d();
  }), d(), r.append(i, c), { wrap: r, body: c, refresh: d };
}
function Ag(e, t = {}) {
  const n = ae("ol", "hd-words");
  return Tx(n, "hd.stepBackup"), t.hidden && (n.classList.add("hd-words-hidden"), n.setAttribute("aria-hidden", "true")), e.forEach((r, i) => {
    const o = document.createElement("li");
    t.bad === i && (o.className = "bad");
    const a = document.createElement("span");
    a.className = "hd-word-index", a.textContent = String(i + 1);
    const s = document.createElement("span");
    t.hidden ? ie(s, "hd.hiddenWord") : s.textContent = r, o.append(a, s), n.append(o);
  }), n;
}
function DR(e) {
  const t = ol(e), n = ae("div", "hd-addresses"), r = [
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
function Eg(e, t) {
  const n = qb(e, t);
  try {
    return as(n.seed);
  } finally {
    zu(n);
  }
}
const FR = 250, jR = (e, t, n) => new Promise((r, i) => {
  const o = [];
  let a = [], s = "", c = "", d = "", l = [], u = {}, f = [], p = !1, y = !1, g = 0;
  const w = () => {
    for (const P of o.splice(0)) P();
  }, m = (P, S) => (w(), g += 1, gn(P, S)), v = (P) => {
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
  const b = "hd.title", k = Re(e.name), B = (P, S, T = !1, C = !1) => {
    const $ = g;
    P.addEventListener("click", () => {
      if (!(p || $ !== g || y && !C))
        try {
          S();
        } catch (z) {
          v(() => i(z));
        }
    }, { once: T });
  }, U = (P, S, T = "input") => {
    const C = g;
    P.addEventListener(T, ($) => {
      if (!(p || C !== g || y))
        try {
          S($);
        } catch (z) {
          v(() => i(z));
        }
    });
  }, L = (P) => {
    const S = St(P);
    return S.classList.add("secondary"), S;
  }, R = () => {
    const P = L("common.cancel");
    return B(P, () => v(() => i(new Error("operation-cancelled"))), !0, !0), P;
  }, D = (P) => {
    o.push(() => {
      P.value = "";
    });
  }, V = (P) => {
    o.push(() => {
      P.textContent = "";
    });
  }, I = (P, S, T, C) => {
    if (y) return;
    y = !0;
    for (const z of ["input", "textarea", "button"])
      P.querySelectorAll(z).forEach((K) => {
        K !== S && (K.disabled = !0);
      });
    ie(T, "hd.working"), n(C).then(() => v(r), (z) => v(() => i(z)));
  }, E = () => {
    const P = () => !!(s || c);
    let S = !1;
    const T = () => MR(s, c, S), C = () => {
      const M = T();
      return M === "mismatch" ? "hd.passphraseMismatch" : M === "match" ? "hd.passphraseMatch" : s !== c ? "hd.passphraseConfirmPending" : "hd.passphraseHint";
    }, $ = Sg("hd.passphraseTitle", () => s !== c ? C() : P() ? "hd.passphraseSet" : "hd.passphraseFolded", P()), z = vu("hd.passphraseLabel"), K = vu("hd.passphraseAgain");
    z.input.value = s, K.input.value = c;
    for (const M of [z, K])
      D(M.input), o.push(M.hide);
    const N = ae("p", "hd-hint"), j = () => {
      c === "" && (S = !1);
      const M = T() === "mismatch";
      N.className = `hd-hint dynamic${M ? " hd-error" : T() === "match" ? " hd-ok" : ""}`, N.setAttribute("role", M ? "alert" : "status"), K.input.setAttribute("aria-invalid", String(M)), ie(N, C());
    }, G = () => {
      S = !0, j();
    };
    return U(K.input, G, "blur"), U(K.input, (M) => {
      M.key === "Enter" && G();
    }, "keydown"), B(K.toggle, G), U(K.input, () => {
      S = !1, j();
    }, "focus"), $.body.append(ae("p", "hd-hint", "hd.passphraseBody"), z.wrap, K.wrap, N), { wrap: $.wrap, fields: [z, K], refresh: j };
  }, _ = () => {
    const P = m(b, k);
    pe(P.card, ku(1)), pe(P.card, ae("p", "hd-hint", "hd.generateHint"));
    const S = E(), T = St("hd.generateCta"), C = () => {
      s = S.fields[0].input.value, c = S.fields[1].input.value, S.refresh(), T.disabled = s !== c;
    };
    S.fields.forEach(($) => U($.input, C)), S.refresh(), T.disabled = s !== c, B(T, () => {
      if (s === c) {
        if (a.length === 0) {
          const $ = new Uint8Array(16);
          try {
            crypto.getRandomValues($), a = ZA($).split(" ");
          } finally {
            $.fill(0);
          }
        }
        l.length === 0 && (l = $R(a)), A();
      }
    }), pe(P.card, S.wrap), pe(P.card, T), pe(P.card, R());
  }, A = () => {
    const P = m(b, k);
    pe(P.card, ku(2)), pe(P.card, ae("p", "hd-step-title", Ve("hd.backupTitle", { count: a.length }))), pe(P.card, ae("p", "hd-hint", "hd.backupBody"));
    const S = ae("div", "hd-backup");
    V(S);
    let T = !1;
    const C = (K) => {
      S.textContent = "";
      const N = ae("div", "hd-words-frame");
      if (N.append(Ag(a, { hidden: K })), K) {
        const Z = ae("div", "hd-reveal-overlay"), Y = L(Ve("hd.backupShow", { count: a.length }));
        Y.classList.add("hd-inline"), B(Y, () => C(!1)), Z.append(Y, ae("span", "hd-reveal-note", "hd.backupScreen")), N.append(Z), S.append(N);
        return;
      }
      const j = ae("div", "hd-word-tools"), G = L(T ? "hd.backupCopied" : "hd.backupCopy");
      G.classList.add("hd-inline");
      const M = g;
      B(G, () => {
        BR(a.join(" "), () => !p && M === g).then((Z) => {
          !Z || p || M !== g || (T = !0, ie(G, "hd.backupCopied"));
        }, () => {
        });
      });
      const q = L("hd.backupHide");
      q.classList.add("hd-inline"), B(q, () => C(!0)), j.append(G, q, ae("span", "hd-hint", "hd.backupClipboard")), S.append(N, j);
    };
    C(!0), pe(P.card, S), s && pe(P.card, Eo("warning", "hd.passphraseBackupReminder")), pe(P.card, Eo("note", "hd.backupAgentNote"));
    const $ = L("hd.back");
    B($, () => {
      u = {}, _();
    }, !0);
    const z = St("hd.backupDone");
    B(z, () => O(), !0), pe(P.card, z), pe(P.card, $), pe(P.card, R());
  }, O = () => {
    const P = m(b, k);
    f = Eg(a.join(" "), s), pe(P.card, ku(3)), pe(P.card, ae("p", "hd-step-title", "hd.checkTitle")), pe(P.card, ae("p", "hd-hint", "hd.checkBody"));
    const S = ae("div", "hd-problem"), T = St("hd.createCta");
    T.classList.add("hd-gated");
    const C = () => {
      const N = l.find((j) => u[j.position] && u[j.position] !== j.answer);
      S.textContent = "", N && S.append(Eo("error", Ve("hd.checkWrong", { position: N.position }), Ve("hd.checkWrongHint", { position: N.position }))), T.disabled = y || !_g(l, u);
    };
    for (const N of l) {
      const j = ae("div", "hd-quiz");
      j.setAttribute("role", "radiogroup");
      const G = ae("span", "hd-field-label", Ve("hd.checkWord", { position: N.position }));
      G.id = `hd-quiz-${N.position}`, j.setAttribute("aria-labelledby", G.id), j.append(G);
      const M = N.options.map((q) => {
        const Z = document.createElement("button");
        return Z.type = "button", Z.className = "hd-option", Z.setAttribute("role", "radio"), Z.setAttribute("aria-checked", "false"), Z.textContent = q, B(Z, () => {
          u = { ...u, [N.position]: q }, M.forEach((Y) => {
            const ne = Y === Z;
            Y.setAttribute("aria-checked", String(ne)), Y.classList.remove("selected", "wrong"), ne && Y.classList.add(q === N.answer ? "selected" : "wrong");
          }), C();
        }), Z;
      });
      j.append(...M), V(j), pe(P.card, j);
    }
    C();
    const $ = Kd(), z = L("hd.checkAgain"), K = R();
    B(z, () => {
      u = {}, f = [], A();
    }, !0), B(T, () => {
      T.disabled || !_g(l, u) || I(P.card, K, $, { words: a.join(" "), passphrase: s, reviewedAccounts: f });
    }), pe(P.card, S), pe(P.card, ae("p", "hd-hint", "hd.passkeyNote")), pe(P.card, $), pe(P.card, T), pe(P.card, z), pe(P.card, K);
  }, H = () => {
    const P = m(b, k);
    pe(P.card, ae("p", "hd-hint", "hd.importHint"));
    const S = ae("label", "hd-field"), T = ae("span", "hd-field-label", "hd.importLabel"), C = Px("textarea");
    C.rows = 3;
    const $ = document.createElement("span");
    ie($, "hd.importPlaceholder"), C.placeholder = $.textContent ?? "", C.value = d, D(C), S.append(T, C);
    const z = ae("div", "hd-import-words"), K = ae("div", "hd-import-verdict"), N = ae("div", "hd-import-passphrase"), j = ae("div", "hd-preview");
    for (const ve of [z, K, j]) V(ve);
    const G = Sg("hd.importPassphrase", () => "hd.importPassphraseFolded", !!s), M = vu("hd.passphraseLabel");
    M.input.value = s, D(M.input), o.push(M.hide), G.body.append(M.wrap, ae("p", "hd-hint", "hd.importPassphraseHint")), N.append(G.wrap);
    const q = Kd(), Z = St("hd.importCta"), Y = R();
    Z.classList.add("hd-gated");
    let ne = xg(d), be = null, Me, It = 0;
    o.push(() => {
      Me !== void 0 && clearTimeout(Me), Me = void 0, It += 1, be = null;
    });
    const ye = () => ne.ok ? { words: Wb(ne.words.join(" ")), passphrase: s } : null, je = () => {
      K.textContent = "";
      const ve = Sf(d);
      if (z.textContent = "", ve.length > 0 ? z.append(Ag(ve, { bad: !ne.ok && ne.reason === "unknown-word" ? ne.position - 1 : void 0 })) : z.append(ae("p", "hd-hint", "hd.importLocal")), ne.ok)
        K.append(ae("p", "hd-hint hd-ok", Ve("hd.importOk", { count: ne.words.length })));
      else if (ne.reason === "unknown-word") {
        const Vt = Eo(
          "error",
          Ve("hd.importUnknown", { position: ne.position, word: ne.word }),
          ...ne.suggestions[0] ? [Ve("hd.importDidYouMean", { word: ne.suggestions[0] })] : []
        );
        if (ne.suggestions.length > 0) {
          const Ue = ae("div", "hd-suggestions"), bt = ne.position;
          for (const Pt of ne.suggestions) {
            const _i = L(Ve("hd.importUse", { word: Pt }));
            _i.classList.add("hd-inline"), B(_i, () => {
              d = Sf(d).map((Te, Ce) => Ce === bt - 1 ? Pt : Te).join(" "), C.value = d, Ht();
            }), Ue.append(_i);
          }
          Vt.append(Ue);
        }
        K.append(Vt);
      } else ne.reason === "checksum" ? K.append(Eo("error", Ve("hd.importChecksum", { count: ve.length }), "hd.importChecksumHint")) : ne.reason === "count" && K.append(Eo("error", Ve("hd.importCount", { count: ne.count })));
      N.hidden = !ne.ok;
    }, Ye = () => {
      j.textContent = "";
      const ve = ye();
      if (Z.disabled = y || !be || !ve || be.words !== ve.words || be.passphrase !== ve.passphrase, !be || Z.disabled) return;
      const Vt = ae("div", "hd-preview-box"), Ue = ae("p", "hd-preview-title");
      Ue.append(ae("span", "hd-account-index", Ve("hd.accountIndex", { account: 0 })), ae("span", "", "hd.importPreviewTitle")), Vt.append(Ue, DR(be.accounts[0]), ae("p", "hd-hint", "hd.btcTaprootInfo"), ae("p", "hd-hint", "hd.importPreviewHint")), j.append(Vt);
    }, Ut = () => {
      Me !== void 0 && clearTimeout(Me), Me = void 0, be = null, It += 1, Ye();
      const ve = ye();
      if (!ve) return;
      const Vt = It, Ue = g;
      Me = setTimeout(() => {
        if (Me = void 0, !(p || Ue !== g || Vt !== It))
          try {
            const bt = Eg(ve.words, ve.passphrase);
            if (p || Ue !== g || Vt !== It) return;
            be = { ...ve, accounts: bt }, Ye();
          } catch (bt) {
            v(() => i(bt));
          }
      }, FR);
    }, Ht = () => {
      ne = xg(d), je(), Ut();
    };
    U(C, () => {
      d = C.value, Ht();
    }), U(M.input, () => {
      s = M.input.value, Ut();
    }), B(Z, () => {
      const ve = ye();
      Z.disabled || !ve || !be || be.words !== ve.words || be.passphrase !== ve.passphrase || I(P.card, Y, q, { words: ve.words, passphrase: ve.passphrase, reviewedAccounts: be.accounts });
    }), Ht(), pe(P.card, S), pe(P.card, z), pe(P.card, K), pe(P.card, N), pe(P.card, j), pe(P.card, ae("p", "hd-hint", "hd.passkeyNote")), pe(P.card, q), pe(P.card, Z), pe(P.card, Y);
  };
  try {
    e.mode === "create" ? _() : H();
  } catch (P) {
    v(() => i(P));
  }
}), Cx = `avibe-vault-setup:v1:${de.buildHash}:`, VR = `avibe-vault-setup-result:${de.buildHash}:`, WR = `avibe-vault-setup-error:${de.buildHash}:`, qR = 300 * 1e3, hr = 300 * 1e3, Ig = 30 * 1e3, GR = 8 * 1e3, ZR = 5 * 1e3, YR = 1500, Ae = new s1();
let Pg = !1;
function XR(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return (t.locale === "en" || t.locale === "zh") && (t.theme === "light" || t.theme === "dark");
}
function Ox(e) {
  if (!XR(e))
    throw new h("invalid_payload", "appearance must include locale and theme");
  return e;
}
function JR(e) {
  return e == null ? null : Ox(e);
}
function Al(e) {
  const t = II(e.locale);
  document.documentElement.setAttribute("data-theme", e.theme), t && CI();
}
function Rx() {
  const e = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  return { locale: ma(), theme: e };
}
function un(e) {
  if (typeof e != "object" || e === null)
    throw new h("invalid_payload", "request payload must be an object");
  return e;
}
function Bx(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new h("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function _e(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new h("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function _h(e, t) {
  if (typeof e != "object" || e === null) throw new h("invalid_payload", `${t} must be an object`);
  return e;
}
function QR(e) {
  const t = _h(e, "envelope");
  return {
    ciphertext: _e(t.ciphertext, "envelope.ciphertext"),
    nonce: _e(t.nonce, "envelope.nonce"),
    wrap_meta: _e(t.wrap_meta, "envelope.wrap_meta")
  };
}
function e8(e) {
  const t = _h(e, "material");
  return { name: _e(t.name, "material.name"), envelope: QR(t.envelope) };
}
function t8(e) {
  const t = e == null ? {} : un(e);
  return { wrapMeta: Bx(t.wrapMeta, "wrapMeta") };
}
function Kx(e) {
  const t = un(e), n = !!t.existingProtectedVault;
  if (n && t.rootMetadata !== void 0)
    throw new h("invalid_payload", "vault root metadata cannot be replaced during setup");
  const r = t.registrationSurface;
  if (r !== void 0 && r !== "top-level")
    throw new h("invalid_payload", "invalid setup registration surface");
  return {
    vaultUserHandle: _e(t.vaultUserHandle, "vaultUserHandle"),
    displayName: _e(t.displayName, "displayName"),
    existingProtectedVault: n,
    ...r === "top-level" ? { registrationSurface: r } : {},
    authzCreationOptions: t.authzCreationOptions,
    ...t.rootMetadata !== void 0 ? { rootMetadata: t.rootMetadata } : {},
    ...t.policy !== void 0 ? { policy: vp(t.policy) } : {}
  };
}
const xu = /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/;
function El(e) {
  if (e === void 0) return;
  const t = _e(e, "preferredCredentialId");
  let n;
  try {
    n = W(t);
  } catch {
    throw new h("invalid_payload", "preferredCredentialId is invalid");
  }
  if (n.byteLength === 0 || n.byteLength > 1023)
    throw new h("invalid_payload", "preferredCredentialId is invalid");
  return t;
}
function Sh(e) {
  if (e === void 0) return;
  const t = un(e);
  if (!t || Array.isArray(e)) throw new h("invalid_payload", "uiContext must be an object");
  for (const i of Object.keys(t))
    if (i !== "subject" && i !== "keys")
      throw new h("invalid_payload", "uiContext has unknown fields");
  let n;
  if (t.subject !== void 0 && (n = _e(t.subject, "uiContext.subject"), n.length > 256 || xu.test(n)))
    throw new h("invalid_payload", "uiContext.subject is invalid");
  let r;
  if (t.keys !== void 0) {
    if (!Array.isArray(t.keys) || t.keys.length > 2)
      throw new h("invalid_payload", "uiContext.keys must have at most 2 entries");
    r = t.keys.map((i, o) => {
      const a = un(i);
      if (!a || Array.isArray(i)) throw new h("invalid_payload", `uiContext.keys[${o}] must be an object`);
      for (const u of Object.keys(a))
        if (!["credentialId", "label", "providerId", "createdAt"].includes(u))
          throw new h("invalid_payload", `uiContext.keys[${o}] has unknown fields`);
      const s = a.credentialId !== void 0 ? El(a.credentialId) : void 0;
      let c;
      if (a.label !== void 0 && (c = _e(a.label, `uiContext.keys[${o}].label`), c.length > 128 || xu.test(c)))
        throw new h("invalid_payload", `uiContext.keys[${o}].label is invalid`);
      let d;
      if (a.providerId !== void 0) {
        if (a.providerId !== null && !nx(a.providerId))
          throw new h("invalid_payload", `uiContext.keys[${o}].providerId is invalid`);
        d = a.providerId;
      }
      let l;
      if (a.createdAt !== void 0 && (l = _e(a.createdAt, `uiContext.keys[${o}].createdAt`), l.length > 64 || xu.test(l) || !Number.isFinite(Date.parse(l))))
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
function Ah(e) {
  if (!e || typeof e != "object" || Array.isArray(e))
    return { cleanPayload: e };
  const t = e;
  if (!Object.hasOwn(t, "preferredCredentialId") && !Object.hasOwn(t, "uiContext"))
    return { cleanPayload: e };
  const n = El(t.preferredCredentialId), r = Sh(t.uiContext), i = {};
  for (const [o, a] of Object.entries(t))
    o === "preferredCredentialId" || o === "uiContext" || (i[o] = a);
  return {
    cleanPayload: i,
    ...n !== void 0 ? { preferredCredentialId: n } : {},
    ...r !== void 0 ? { uiContext: r } : {}
  };
}
function n8(e) {
  const t = un(e), n = El(t.preferredCredentialId), r = Sh(t.uiContext);
  return {
    wrapMeta: _e(t.wrapMeta, "wrapMeta"),
    ...t.policy !== void 0 ? { policy: vp(t.policy) } : {},
    ...n !== void 0 ? { preferredCredentialId: n } : {},
    ...r !== void 0 ? { uiContext: r } : {}
  };
}
function r8(e) {
  const t = un(e);
  if (!Array.isArray(t.items) || t.items.length === 0)
    throw new h("invalid_payload", "approveRelease requires a non-empty items array");
  return { items: t.items.map((n) => z3(n, e8)) };
}
function i8(e) {
  const t = un(e);
  if (t.operation !== "delete_secret") throw new h("invalid_payload", "deleteAuthzAssertion only supports delete_secret");
  return {
    challengeId: _e(t.challengeId, "challengeId"),
    operation: "delete_secret",
    secretName: _e(t.secretName, "secretName"),
    webauthn: t.webauthn
  };
}
function $x() {
  if (typeof crypto.randomUUID == "function") return crypto.randomUUID();
  const e = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(e, (t) => t.toString(16).padStart(2, "0")).join("");
}
async function Tg(e) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(e)));
}
function o8(e) {
  return new Promise((t, n) => {
    const r = () => {
      n(De(e));
    };
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function a8(e) {
  for (const t of e)
    if (t.aborted) return De(t);
  return new Error("operation-superseded");
}
function rr(e) {
  const t = new AbortController(), n = [], r = (i) => {
    t.signal.aborted || t.abort(De(i));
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
async function Cg(e) {
  const t = rr(e.abortSignals);
  try {
    await Promise.race([
      bI(ai(e.wrapMeta), Je(), e.challenge, t.signal).catch((n) => {
        throw t.signal.aborted ? a8(e.abortSignals) : n;
      }),
      ...e.abortSignals.map((n) => o8(n))
    ]);
  } finally {
    t.cleanup();
  }
}
async function Il(e) {
  let t;
  return await Et(async (n) => {
    const r = async (a, s) => {
      const c = rr([n, ...e.abortSignal ? [e.abortSignal] : []]);
      try {
        const d = await fn(
          {
            prompt: Og(e),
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
          await Hs({
            wrapMeta: e.wrapMeta,
            currentRpId: Je(),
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
        if (!Eh(a)) throw a;
      }
    const o = e.authorizationWindow?.();
    if (o) {
      await r(o);
      return;
    }
    await Ge(hf(Og(e), "common.continue"), n, void 0, r);
  }), t && t.length > 0 ? { driftedCopyIndices: t } : {};
}
function Og(e) {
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
function s8(e) {
  if ("kind" in e && e.kind === "protected-display")
    return {
      ...e,
      rows: e.rows.map(({ copyChallenge: n, ...r }) => ({ ...r, ...n ? { copyChallenge: J(n) } : {} }))
    };
  if ("kind" in e) return e;
  const t = P3(e.prompt);
  return bk(t), { ...e, prompt: t };
}
function c8(e) {
  const t = un(e);
  if (!t) throw new h("invalid_payload", "authorization request must be an object");
  if (t.kind === "protected-hd-wallet") return IR(t);
  if (t.kind === "protected-display") {
    for (const o of Object.keys(t))
      if (!["kind", "name", "rows", "wrapMeta", "notAfter"].includes(o)) throw new h("invalid_payload", "display request has unknown fields");
    if (!Array.isArray(t.rows) || t.rows.length < 1 || t.rows.length > _f)
      throw new h("invalid_payload", "display rows are invalid");
    if (t.notAfter !== void 0 && (typeof t.notAfter != "number" || !Number.isFinite(t.notAfter)))
      throw new h("invalid_payload", "display notAfter is invalid");
    return {
      kind: "protected-display",
      name: _e(t.name, "name"),
      wrapMeta: _e(t.wrapMeta, "wrapMeta"),
      ...t.notAfter !== void 0 ? { notAfter: t.notAfter } : {},
      rows: t.rows.map((o) => {
        const a = _h(o, "row");
        for (const s of Object.keys(a))
          if (!["label", "value", "fieldType", "copyChallenge"].includes(s)) throw new h("invalid_payload", "display row has unknown fields");
        if (typeof a.value != "string") throw new h("invalid_payload", "display value must be a string");
        if (a.fieldType !== void 0 && a.fieldType !== "secret" && a.fieldType !== "totp")
          throw new h("invalid_payload", "display fieldType must be secret or totp");
        return {
          ...a.label !== void 0 ? { label: _e(a.label, "row.label") } : {},
          value: a.value,
          ...a.fieldType !== void 0 ? { fieldType: a.fieldType } : {},
          ...a.copyChallenge !== void 0 ? { copyChallenge: W(_e(a.copyChallenge, "row.copyChallenge")) } : {}
        };
      })
    };
  }
  if (t.kind === "signing-policy-downgrade") {
    const o = Object.hasOwn(t, "prfProbe") ? ["kind", "context", "prfProbe"] : ["kind", "context"];
    if (Object.keys(t).length !== o.length || !o.every((s) => Object.hasOwn(t, s)))
      throw new h("invalid_payload", "policy authorization request has unknown fields");
    const a = Zk(t.context, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    return {
      kind: "signing-policy-downgrade",
      context: a,
      ...Object.hasOwn(t, "prfProbe") ? { prfProbe: Sd(t.prfProbe, a.factors.map((s) => s.credentialId)) } : {}
    };
  }
  if (t.kind === "standard-reveal") {
    const o = Object.hasOwn(t, "prfProbe") ? ["kind", "context", "prfProbe"] : ["kind", "context"];
    if (Object.keys(t).length !== o.length || !o.every((s) => Object.hasOwn(t, s)))
      throw new h("invalid_payload", "standard reveal authorization request has unknown fields");
    const a = Xk(t.context, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    return {
      kind: "standard-reveal",
      context: a,
      ...Object.hasOwn(t, "prfProbe") ? { prfProbe: Sd(t.prfProbe, a.factors.map((s) => s.credentialId)) } : {}
    };
  }
  if (t.kind === "standard-upgrade") {
    const o = Object.hasOwn(t, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"];
    if (Object.keys(t).length !== o.length || !o.every((a) => Object.hasOwn(t, a)))
      throw new h("invalid_payload", "standard upgrade authorization request has unknown fields");
    return {
      kind: "standard-upgrade",
      context: ex(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: fg(t.prfUnlock) } : {}
    };
  }
  if (t.kind === "standard-upgrade-key") {
    const o = Object.hasOwn(t, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"];
    if (Object.keys(t).length !== o.length || !o.every((a) => Object.hasOwn(t, a)))
      throw new h("invalid_payload", "standard upgrade key authorization request has unknown fields");
    return {
      kind: "standard-upgrade-key",
      context: e0(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: fg(t.prfUnlock) } : {}
    };
  }
  if (t.kind === "standard-upgrade-key-verify") {
    if (Object.keys(t).length !== 3 || !Object.hasOwn(t, "context") || !Object.hasOwn(t, "stagedEnvelope"))
      throw new h("invalid_payload", "standard upgrade key verify request has unknown fields");
    const o = t0(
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
    const s = mh(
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
    const s = _e(t.vaultHost, "vaultHost");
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
      if (typeof t.retriesRemaining != "number" || !Number.isInteger(t.retriesRemaining) || t.retriesRemaining < 0 || t.retriesRemaining > Zn)
        throw new h("invalid_payload", "retriesRemaining is invalid");
      c = t.retriesRemaining;
    }
    let d;
    if (Object.hasOwn(t, "prfSalt")) {
      d = _e(t.prfSalt, "prfSalt");
      let f;
      try {
        f = W(d);
      } catch {
        throw new h("invalid_payload", "prfSalt is invalid");
      }
      if (f.byteLength !== 32 || J(f) !== d)
        throw new h("invalid_payload", "prfSalt must be 32 canonical base64 bytes");
    }
    let l;
    if (Object.hasOwn(t, "rejectedCredentialIds")) {
      if (!Array.isArray(t.rejectedCredentialIds) || t.rejectedCredentialIds.length > 10)
        throw new h("invalid_payload", "rejectedCredentialIds is invalid");
      l = t.rejectedCredentialIds.map((f) => {
        const p = _e(f, "rejectedCredentialId"), y = W(p);
        if (y.byteLength === 0 || y.byteLength > 1023 || J(y) !== p)
          throw new h("invalid_payload", "rejectedCredentialId is invalid");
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
      Ap({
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
    const s = bh(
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
  const r = El(t.preferredCredentialId), i = Sh(t.uiContext);
  return bk(t.prompt), {
    prompt: O3(t.prompt),
    wrapMeta: _e(t.wrapMeta, "wrapMeta"),
    passkey: n,
    ...t.keepOpen === !0 ? { keepOpen: !0 } : {},
    ...r !== void 0 ? { preferredCredentialId: r } : {},
    ...i !== void 0 ? { uiContext: i } : {}
  };
}
function d8(e) {
  return jg("authorize", e, Rx());
}
function Rg(e) {
  if (e.kind !== "unlock" || !Object.hasOwn(e, "prfOutput") || !Object.hasOwn(e, "prfSalt") || Object.keys(e).some((r) => !["kind", "prfOutput", "prfSalt", "credentialId", "uv", "authFlags", "driftedCopyIndices"].includes(r)))
    throw new h("authorization_result_invalid", "authorization result kind is invalid");
  if (e.uv !== void 0 && typeof e.uv != "boolean")
    throw new h("authorization_result_invalid", "authorization result uv is invalid");
  let t;
  if (e.driftedCopyIndices !== void 0) {
    if (!Array.isArray(e.driftedCopyIndices) || e.driftedCopyIndices.length > 16)
      throw new h("authorization_result_invalid", "authorization result driftedCopyIndices is invalid");
    const r = /* @__PURE__ */ new Set();
    for (const i of e.driftedCopyIndices) {
      if (typeof i != "number" || !Number.isInteger(i) || i < 0 || i >= 16)
        throw new h("authorization_result_invalid", "authorization result driftedCopyIndices is invalid");
      r.add(i);
    }
    t = Array.from(r).sort((i, o) => i - o);
  }
  const n = Fg(e.authFlags);
  return {
    kind: "unlock",
    prfOutput: _e(e.prfOutput, "result.prfOutput"),
    prfSalt: _e(e.prfSalt, "result.prfSalt"),
    ...e.credentialId !== void 0 ? { credentialId: _e(e.credentialId, "result.credentialId") } : {},
    ...e.uv !== void 0 ? { uv: e.uv } : {},
    ...n ? { authFlags: n } : {},
    ...t && t.length > 0 ? { driftedCopyIndices: t } : {}
  };
}
function l8(e, t) {
  const n = un(e);
  if (!n) throw new h("authorization_result_invalid", "authorization result is invalid");
  if ("kind" in t) {
    if (t.kind === "protected-hd-wallet") return qd(n, t);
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
          prfProbe: mI(n.prfProbe)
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
          prfOutput: _e(n.prfOutput, "result.prfOutput"),
          prfSalt: _e(n.prfSalt, "result.prfSalt")
        };
      }
      if (n.kind !== "assertion" || !Object.hasOwn(n, "assertion") || Object.keys(n).length !== 2)
        throw new h("authorization_result_invalid", "authorization result kind is invalid");
      return { kind: "assertion", assertion: n.assertion };
    }
    if (t.kind === "standard-upgrade-key-verify") return Rg(n);
    if (t.kind === "passkey-rotate-authorize" || t.kind === "passkey-rotate-verify") {
      if (n.kind !== "passkey-rotate-unlock" || !Object.hasOwn(n, "assertion") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 4)
        throw new h("authorization_result_invalid", "authorization result kind is invalid");
      return {
        kind: "passkey-rotate-unlock",
        assertion: n.assertion,
        prfOutput: _e(n.prfOutput, "result.prfOutput"),
        prfSalt: _e(n.prfSalt, "result.prfSalt")
      };
    }
    if (t.kind === "passkey-rotate-create") {
      if (n.kind !== "passkey-rotate-created" || !Object.hasOwn(n, "credentialId") || !Object.hasOwn(n, "registration") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 5 || typeof n.registration != "object" || n.registration === null)
        throw new h("authorization_result_invalid", "authorization result kind is invalid");
      const r = n.prfOutput instanceof Uint8Array ? n.prfOutput : _e(n.prfOutput, "result.prfOutput"), i = n.prfSalt instanceof Uint8Array ? n.prfSalt : _e(n.prfSalt, "result.prfSalt");
      return {
        kind: "passkey-rotate-created",
        credentialId: _e(n.credentialId, "result.credentialId"),
        registration: n.registration,
        prfOutput: r,
        prfSalt: i
      };
    }
    throw new h("authorization_result_invalid", "authorization request kind is invalid");
  }
  return n.kind === "confirmed" ? { kind: "confirmed" } : Rg(n);
}
function fn(e, t, n, r = {}) {
  const { onKeepOpen: i, onExpiredWindow: o, knownTarget: a, onPosted: s, onStep2Message: c } = r;
  La(t);
  const d = !!i && (!("kind" in e) || e.kind === "passkey-rotate-authorize"), l = "kind" in e && e.kind === "protected-hd-wallet" ? e : void 0, u = "kind" in e && e.kind === "standard-reveal" ? e : void 0, f = "kind" in e && e.kind === "standard-upgrade" ? e : void 0, p = "kind" in e && e.kind === "standard-upgrade-key" ? e : void 0, y = "kind" in e && e.kind === "standard-upgrade-key-verify" ? e : void 0, g = "kind" in e && e.kind === "passkey-rotate-authorize" ? e : void 0, w = "kind" in e && e.kind === "passkey-rotate-create" ? e : void 0, m = "kind" in e && e.kind === "passkey-rotate-verify" ? e : void 0;
  if (l && io(l), u && qn(u.context), f && In(f.context), p && ft(p.context.expiresAt), y && ft(y.context.expiresAt, Date.now(), 33e4), g && Zt(g.context.expiresAt), w && (!Number.isFinite(w.expiresAtMs) || w.expiresAtMs <= Date.now()))
    throw new h("context_expired", "passkey rotation expired", !0);
  m && Zt(m.context.expiresAt);
  const v = n ?? $x(), x = `avibe-vault-authorization-${v}`;
  return new Promise((b, k) => {
    let B = null, U = !1, L = null, R = null, D = null, V = null;
    const I = (S) => {
      const T = !!(w && w.interactiveStep2), C = !!(m && m.context.mode !== void 0);
      if (!((T || C) && B && !B.closed)) return !1;
      const $ = T ? w.mode ?? "replace" : m.context.mode, z = C ? !0 : S;
      try {
        B.postMessage(
          {
            type: "passkey-rotate-step2-expired",
            build: de,
            id: v,
            outcome: "unknown",
            flow: $
          },
          window.location.origin
        );
      } catch {
      }
      const K = B, N = {
        id: v,
        target: K,
        isOpen: () => !K.closed,
        dismiss: () => {
          try {
            K.closed || K.postMessage(
              { type: "authorization-dismiss", build: de, id: v },
              window.location.origin
            );
          } catch {
          }
        }
      };
      return P(() => {
        o?.(N), k(
          new h(
            "passkey_rotate_expired",
            "passkey rotation expired",
            !0,
            void 0,
            typeof z == "boolean" ? { madePasskey: z } : void 0
          )
        );
      }, !0), !0;
    }, E = () => {
      const S = De(t);
      S instanceof h && (S.code === "passkey_rotate_expired" || S.code === "context_expired") && I(S.madePasskey) || P(() => k(S));
    }, _ = () => P(() => k(new h("authorization_cancelled", "requesting sandbox was unloaded", !0))), A = () => new h("authorization_window_closed", "authorization window was closed", !0), O = (S) => {
      B = S, R = setInterval(() => {
        !S.closed || D || (D = setTimeout(() => P(() => k(A())), 2500));
      }, 500);
    }, H = (S) => {
      if (S.origin !== window.location.origin) return;
      const T = S.data;
      if (!(!T || T.id !== v || !ii(T.build)) && (!B && n && T.type === "authorization-ready" && S.source && (V && clearTimeout(V), V = null, O(S.source)), S.source === B)) {
        if (T.type === "authorization-ready") {
          V && clearTimeout(V), V = null;
          try {
            const C = d && (!("kind" in e) || e.kind === "passkey-rotate-authorize") ? { ...e, keepOpen: !0 } : e;
            B?.postMessage(
              {
                type: "authorization-request",
                build: de,
                id: v,
                request: s8(C)
              },
              window.location.origin
            ), s?.();
          } catch (C) {
            P(() => k(C));
          }
        } else if (T.type === "authorization-approved")
          try {
            const C = l8(T.result, e);
            if (d && i) {
              const $ = B, z = {
                id: v,
                target: $,
                isOpen: () => !$.closed,
                dismiss: () => {
                  try {
                    $.closed || $.postMessage({ type: "authorization-dismiss", build: de, id: v }, window.location.origin);
                  } catch {
                  }
                }
              };
              P(() => {
                i(z), b(C);
              }, !0);
            } else P(() => b(C));
          } catch (C) {
            P(() => k(C));
          }
        else if (T.type === "authorization-error") {
          if (T.code === "passkey_rotate_expired" && B && !B.closed && (w && w.interactiveStep2 || m && m.context.mode !== void 0)) {
            const $ = B, z = {
              id: v,
              target: $,
              isOpen: () => !$.closed,
              dismiss: () => {
                try {
                  $.closed || $.postMessage(
                    { type: "authorization-dismiss", build: de, id: v },
                    window.location.origin
                  );
                } catch {
                }
              }
            };
            P(() => {
              o?.(z), k(
                new h(
                  "passkey_rotate_expired",
                  T.message,
                  !!T.retryable,
                  T.diagnostics,
                  typeof T.madePasskey == "boolean" ? { madePasskey: T.madePasskey } : void 0
                )
              );
            }, !0);
            return;
          }
          P(
            () => k(
              new h(
                T.code,
                T.message,
                !!T.retryable,
                T.diagnostics,
                typeof T.madePasskey == "boolean" ? { madePasskey: T.madePasskey } : void 0
              )
            )
          );
        } else if (c && (T.type === "passkey-rotate-step2-created-notice" || T.type === "passkey-rotate-step2-attempt" || T.type === "passkey-rotate-step2-error" || T.type === "passkey-rotate-step2-confirm-legacy-apple" || T.type === "passkey-rotate-step2-revoke")) {
          const C = () => {
            if (!B) return;
            const $ = B;
            return {
              id: v,
              target: $,
              isOpen: () => !$.closed,
              dismiss: () => {
                try {
                  $.closed || $.postMessage(
                    { type: "authorization-dismiss", build: de, id: v },
                    window.location.origin
                  );
                } catch {
                }
              }
            };
          };
          c(T, {
            post: ($) => {
              try {
                B && !B.closed && B.postMessage({ ...$, build: de }, window.location.origin);
              } catch {
              }
            },
            resolve: ($, z = !1) => {
              const K = z ? C() : void 0;
              P(() => {
                K && i && i(K), b($);
              }, z);
            },
            reject: ($, z = !1) => {
              const K = z ? C() : void 0;
              P(() => {
                K && o && o(K), k($);
              }, z);
            },
            getHandle: C
          });
        }
      }
    }, P = (S, T = !1) => {
      if (!U) {
        U = !0, L && clearTimeout(L), R && clearInterval(R), D && clearTimeout(D), V && clearTimeout(V), window.removeEventListener("message", H), window.removeEventListener("pagehide", _), t?.removeEventListener("abort", E);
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
      O(a), V = setTimeout(() => P(() => k(A())), Ig);
    } else if (n)
      V = setTimeout(() => P(() => k(A())), Ig);
    else {
      const S = window.open(d8(v), x, "popup,width=520,height=760");
      if (!S) {
        P(() => k(new h("authorization_popup_blocked", "authorization window was blocked", !0)));
        return;
      }
      S.focus(), O(S);
    }
    if (L = setTimeout(
      () => {
        I() || P(() => k(new h("authorization_window_timeout", "authorization window timed out", !0)));
      },
      l ? io(l) : u ? Math.min(hr, qn(u.context)) : f ? Math.min(hr, In(f.context)) : p ? Math.min(hr, ft(p.context.expiresAt)) : y ? Math.min(hr, ft(y.context.expiresAt, Date.now(), 33e4)) : g ? Math.min(hr, Zt(g.context.expiresAt)) : w ? Math.min(hr, Math.max(1, w.expiresAtMs - Date.now())) : m ? Math.min(hr, Zt(m.context.expiresAt)) : hr
    ), t) {
      if (t.aborted) {
        E();
        return;
      }
      t.addEventListener("abort", E, { once: !0 });
    }
  });
}
function u8(e) {
  return e === 0 ? "context.oneTime" : e % 60 === 0 ? Ve("context.minutes", { count: e / 60 }) : Ve("context.seconds", { count: e });
}
function Ts(e, t, n = "access") {
  const r = [];
  e.sessionLabel && r.push({ label: "context.session", value: Re(e.sessionLabel) }), e.command && r.push({ label: "context.command", value: Re(e.command), variant: "command" }), e.egress && r.push({ label: n === "sign" ? "context.signReturns" : "context.egress", value: Re(e.egress) });
  const i = [
    ...e.source?.env?.map((o) => Re(`${ee(n === "sign" ? "context.sourceRequestedName" : "context.sourceEnv")}: ${o}`)) ?? [],
    ...e.source?.tags?.map((o) => Re(`${ee("context.sourceTag")}: ${o}`)) ?? [],
    ...e.source?.skills?.map((o) => Re(`${ee("context.sourceSkill")}: ${o}`)) ?? []
  ];
  return i.length > 0 && r.push({ label: "context.source", values: i, variant: "chips" }), t?.agentFingerprint && r.push({ label: "context.agent", value: Re(t.agentFingerprint), variant: "mono" }), t?.grantId && r.push({ label: "context.grant", value: Re(t.grantId), variant: "mono" }), e.grantTtlSeconds !== void 0 && r.push({ label: "context.agentAccess", value: u8(e.grantTtlSeconds) }), r.push({
    label: "context.secrets",
    values: e.secrets.map(
      (o) => Re(`${o.name} · ${ee(o.kind === "static" ? "context.kindStatic" : "context.kindKeypair")}`)
    ),
    variant: "chips",
    tone: "warning"
  }), { rows: r };
}
function Eh(e) {
  return e instanceof h && e.code === "authorization_window_closed";
}
async function f8(e, t, n, r) {
  let i = !1;
  const o = () => {
    i = !0, r();
  }, a = (s) => i && (s instanceof h && (s.code === "authorization_window_closed" || s.code === "authorization_window_timeout") || s instanceof Error && s.message === "operation-superseded");
  if (!(t?.isOpen() && await Et(async (c) => {
    const d = rr([c, n]);
    try {
      return await fn(e, d.signal, t.id, { knownTarget: t.target, onPosted: o }), !0;
    } catch (l) {
      if (a(l)) return !0;
      if (i || !Eh(l)) throw l;
      return !1;
    } finally {
      d.cleanup();
    }
  })))
    try {
      await Et(async (s) => {
        const c = rr([s, n]);
        try {
          await Ge(
            { title: "reveal.openWindowTitle", subtitle: Re(e.name), body: e.rows.length === 1 ? "reveal.openWindowBodyOne" : "reveal.openWindowBody", confirmLabel: "reveal.openWindow" },
            c.signal,
            void 0,
            async () => {
              try {
                await fn(e, c.signal, void 0, { onPosted: o });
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
function p8(e) {
  return e instanceof Error && e.message === "vault-locked";
}
function h8(e) {
  return e instanceof Error && e.message === "vault-operation-aborted";
}
function Ux(e, t) {
  return p8(e) ? !0 : h8(e) && ln(t).state === "locked";
}
async function y8(e, t = mt(), n) {
  await nf({ wrapMeta: e, currentRpId: Je(), policy: t, abortSignal: n });
}
async function w8(e, t = mt()) {
  await Et((n) => y8(e, t, n));
}
async function Ih(e) {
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
    throw e.abortSignal ? (t?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), t?.release()) : ln(e.wrapMeta).state === "unlocked" && jt({ broadcast: !0, reason: "manual-lock" }), n;
  } finally {
    e.onUnlocked || t?.release();
  }
}
async function g8(e, t) {
  if (ln(e).state !== "unlocked") {
    if (!e) throw new Error("vault-locked");
    await w8(e);
  }
  return await so(t, { renewOnSuccess: !0, ...e ? { expectedWrapMeta: e } : {} });
}
async function Hx(e) {
  const t = ln(e.bindRoot ? void 0 : e.wrapMeta).state, n = mt(), r = Wk({ tier: e.tier, vaultState: t, policy: n });
  let i = !1, o, a;
  const s = async () => {
    const l = e.bindRoot ? wa(e.wrapMeta) : void 0;
    try {
      const u = await Ih({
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
      const p = await so(
        async (y, g, w) => {
          const m = await e.buildPrompt(y, g, w);
          return r.confirm && !u && (await Il({
            ...m,
            wrapMeta: g,
            passkey: l,
            abortSignal: w.signal,
            ...e.keepOpen ? { keepOpen: e.keepOpen } : {},
            parentSurface: e.parentSurface,
            authorizationWindow: e.authorizationWindow
          }), w.assertCurrent()), e.operation(y, g, w);
        },
        {
          renewOnSuccess: r.renewOnSuccess,
          beforeSuccess: e.beforeSuccess,
          ...e.bindRoot ? { expectedWrapMeta: e.wrapMeta } : {}
        }
      );
      return f = !0, p;
    } catch (p) {
      throw !e.bindRoot && i && !f && ln().state === "unlocked" && jt({ broadcast: !0, reason: "manual-lock" }), p;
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
function Ne(e, t) {
  if (e instanceof h) return e;
  if (ti(e)) return new h("passkey_cancelled", "passkey-cancelled", !0);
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
function m8(e) {
  return J(new TextEncoder().encode(JSON.stringify(e))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function b8(e) {
  return Kx(JSON.parse(new TextDecoder().decode(W(e))));
}
function v8(e, t) {
  return jg("setup", e, Rx(), { req: m8(t) });
}
function _u(e) {
  const t = un(e);
  return {
    credentialId: _e(t.credentialId, "credentialId"),
    ...t.authzRegistration !== void 0 ? { authzRegistration: t.authzRegistration } : {}
  };
}
function Pl(e) {
  return `${VR}${e}`;
}
function Tl(e) {
  return `${WR}${e}`;
}
function Bg(e) {
  try {
    localStorage.removeItem(Pl(e)), localStorage.removeItem(Tl(e));
  } catch {
  }
}
function k8(e, t) {
  try {
    localStorage.setItem(Pl(e), JSON.stringify({ build: de, result: t })), localStorage.removeItem(Tl(e));
  } catch {
  }
}
function x8(e, t) {
  try {
    localStorage.setItem(
      Tl(e),
      JSON.stringify({ build: de, code: t.code, message: t.message, retryable: t.retryable })
    ), localStorage.removeItem(Pl(e));
  } catch {
  }
}
function Lx(e) {
  if (window.self === window.top)
    return Tp({
      rpId: Je(),
      vaultUserHandle: e.vaultUserHandle,
      displayName: e.displayName,
      authzCreationOptions: e.authzCreationOptions
    });
  const t = $x(), n = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${Cx}${t}`);
  let r = null;
  return Bg(t), new Promise((i, o) => {
    let a = !1, s = null, c = null, d = null;
    const l = () => u(() => o(new h("setup_window_closed", "requesting sandbox was unloaded", !0))), u = (g) => {
      if (!a) {
        a = !0, s && clearTimeout(s), c && clearInterval(c), d && clearTimeout(d), window.removeEventListener("visibilitychange", p), window.removeEventListener("focus", p), window.removeEventListener("storage", p), window.removeEventListener("message", y), window.removeEventListener("pagehide", l), n?.close(), Bg(t);
        try {
          r?.close();
        } catch {
        }
        g();
      }
    }, f = () => {
      let g = null, w = null;
      try {
        g = localStorage.getItem(Pl(t)), w = localStorage.getItem(Tl(t));
      } catch {
        return !1;
      }
      if (g) {
        try {
          const m = un(JSON.parse(g));
          if (!ii(m.build)) throw new h("sandbox_build_mismatch");
          const v = _u(m.result);
          u(() => i(v));
        } catch (m) {
          const v = m instanceof Error ? m.message : "stored setup result is invalid";
          u(() => o(new h("setup_storage_invalid", v)));
        }
        return !0;
      }
      if (w) {
        try {
          const m = un(JSON.parse(w));
          if (!ii(m.build)) throw new h("sandbox_build_mismatch");
          u(
            () => o(new h(_e(m.code, "code"), Bx(m.message, "message"), !!m.retryable))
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
      !w || w.id !== t || !ii(w.build) || (w.type === "setup-created" ? u(() => i(_u(w.result))) : w.type === "setup-error" && u(() => o(new h(w.code, w.message, !!w.retryable))));
    };
    if (s = setTimeout(() => {
      f() || u(() => o(new h("setup_window_timeout", "setup window timed out", !0)));
    }, qR), c = setInterval(() => {
      !r?.closed || d || f() || (d = setTimeout(() => {
        f() || u(() => o(new h("setup_window_closed", "setup window was closed", !0)));
      }, 2500));
    }, 500), n && (n.onmessage = (g) => {
      const w = g.data;
      !w || w.id !== t || !ii(w.build) || (w.type === "setup-created" ? u(() => i(_u(w.result))) : w.type === "setup-error" && u(() => o(new h(w.code, w.message, !!w.retryable))));
    }), window.addEventListener("visibilitychange", p), window.addEventListener("focus", p), window.addEventListener("storage", p), window.addEventListener("message", y), window.addEventListener("pagehide", l, { once: !0 }), r = window.open(v8(t, e), "avibe-vault-setup", "popup,width=440,height=620"), !r) {
      u(() => o(new h("setup_popup_blocked", "setup window was blocked", !0)));
      return;
    }
    r.focus();
  });
}
function De(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function La(e) {
  if (e?.aborted) throw De(e);
}
function Ph() {
  const e = window.navigator ?? globalThis.navigator;
  return e ? /iP(?:hone|ad|od)/.test(e.userAgent) || e.platform === "MacIntel" && e.maxTouchPoints > 1 : !1;
}
function Kg(e) {
  return Ph() && Uv(e);
}
async function zx(e, t, n, r, i = mt()) {
  const o = Nu();
  let a, s;
  try {
    La(r), a = (await ta([{ credentialId: n.credentialId, prfSalt: o }], t, r)).prfOutput, La(r), s = fs();
    const d = await lp(s, [{ kind: "passkey", prfOutput: a, prfSalt: o, credentialId: n.credentialId }]);
    La(r);
    let l = hs(d, {
      rpId: t,
      vaultUserHandle: e.vaultUserHandle
    });
    e.rootMetadata && (l = Jo(l, await Xo(s, e.rootMetadata, l)), La(r));
    const u = _v({
      vmk: s,
      wrapMeta: l,
      freshSetup: !e.existingProtectedVault,
      scopeId: iI(e.vaultUserHandle),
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
function _8(e, t, n) {
  return Et((r) => {
    const i = gn(
      "setup.title",
      "setup.subtitle",
      "setup.iframeBody"
    ), o = St("setup.createPasskey"), a = Kd("setup.ready");
    return pe(i.card, o), pe(i.card, a), new Promise((s, c) => {
      let d = !1, l = "create", u = null, f = e.registrationSurface === "top-level";
      const p = (k) => {
        d || (d = !0, r.removeEventListener("abort", w), gl(), k());
      }, y = (k) => {
        p(() => c(k));
      }, g = (k) => {
        d || (l = "create", u = null, ie(o, "setup.createPasskey"), o.disabled = !1, ie(a, k));
      }, w = () => {
        y(De(r));
      }, m = (k) => {
        if (k instanceof h && k.code === "setup_popup_blocked") {
          g("setup.popupBlocked");
          return;
        }
        y(k);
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
          (B) => y(B)
        );
      }, b = () => {
        o.disabled = !0, ie(a, "setup.passkeyPrompt");
        let k;
        try {
          k = Tp({
            rpId: t,
            vaultUserHandle: e.vaultUserHandle,
            displayName: e.displayName,
            authzCreationOptions: e.authzCreationOptions
          });
        } catch (B) {
          if (Kg(B)) {
            v();
            return;
          }
          y(B);
          return;
        }
        k.then(
          (B) => x(B),
          (B) => {
            if (Kg(B)) {
              v();
              return;
            }
            y(B);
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
    const n = Je(), r = t.policy ?? mt(), i = window.self !== window.top ? await _8(t, n, r) : await zx(t, n, await Lx(t), void 0, r), o = t.policy ? kp(r) : mt();
    return { ...i, policy: o };
  } catch (n) {
    throw Ne(n, "setup_failed");
  }
}
function Zd(e, t, n) {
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
async function A8(e) {
  const t = n8(e);
  try {
    const n = Je(), r = t.policy ?? mt(), i = await Et(async (a) => {
      if (!t.uiContext) {
        let p;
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
            p = await nf({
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
      const s = ze(t.wrapMeta).copies.length, c = up(t.wrapMeta), d = /* @__PURE__ */ new Set();
      let l = t.preferredCredentialId, u = { kind: "initial" };
      const f = t.uiContext.subject ?? ee("passkeyRotate.vault");
      for (; !a.aborted; ) {
        let p, y;
        const g = u.kind === "initial" ? {
          title: "unlock.sessionTitle",
          subtitle: Ve("unlock.sessionSubtitle", { minutes: r.windowSeconds / 60 }),
          body: "unlock.sessionBody",
          confirmLabel: "common.continue"
        } : u.kind === "open-with-other" ? c0({
          subject: f,
          failedKey: Zd(t.uiContext, c, u.failedIndex),
          otherKey: Zd(t.uiContext, c, u.otherIndex)
        }) : d0({ subject: f, only: u.only });
        if (await Ge(g, a, void 0, async () => {
          try {
            p = await nf({
              wrapMeta: t.wrapMeta,
              currentRpId: n,
              abortSignal: a,
              policy: r,
              ...l ? { preferredCredentialId: l } : {}
            });
          } catch (w) {
            if (ti(w) || w instanceof Error && w.message === "passkey-cancelled") {
              if (u.kind !== "initial") {
                y = u;
                return;
              }
              throw w;
            }
            if (w instanceof h && w.code === "passkey_prf_mismatch") {
              const m = w.diagnostics?.copy_index ?? c[0]?.copyIndex ?? 0;
              d.add(m);
              const v = c.find(
                (x) => x.copyIndex !== m && !d.has(x.copyIndex)
              );
              v ? (l = v.entry.credentialId, y = { kind: "open-with-other", failedIndex: m, otherIndex: v.copyIndex }) : (l = void 0, y = { kind: "nothing-opens", only: s <= 1 });
              return;
            }
            throw w;
          }
        }), p) {
          const w = Array.from(d).sort((m, v) => m - v);
          return w.length > 0 ? { ...p, driftedCopyIndices: w } : p;
        }
        if (y) {
          u = y;
          continue;
        }
        throw new Error("vault unlock did not complete");
      }
      throw new Error("vault-operation-aborted");
    }), o = t.policy ? kp(r) : mt();
    return { ...i, policy: o };
  } catch (n) {
    throw Ne(n, "unlock_failed");
  }
}
async function E8(e) {
  const t = WP(e);
  t.wrapMeta && Sp(t.wrapMeta);
  try {
    if (t.kind === "static" && !mt().parentValueSealAllowed)
      throw new h("parent_value_seal_disabled", "parent-value sealing is disabled by policy");
    return await g8(t.wrapMeta, async (n, r) => ({ ...t.kind === "static" ? await H3({ name: t.name, value: t.value, vmk: n, wrapMeta: r }) : await L3({ name: t.name, curve: t.curve, vmk: n, wrapMeta: r }), establishingVmk: Vu() }));
  } catch (n) {
    throw Ne(n, "seal_failed");
  }
}
async function I8(e, t) {
  try {
    const n = Ix(e), r = t.takeAuthorizationWindow();
    if (!r) throw new h("invalid_payload", "sealHdWallet requires a parent-opened authorization window");
    const i = wa(n.wrapMeta, { surviveAutoLock: !0 });
    let o = !1;
    const a = { ...n, kind: "protected-hd-wallet", deadlineAt: Date.now() + Ex };
    try {
      const s = await Et(async (c) => {
        const d = rr([c, i.signal]);
        try {
          i.assertCurrent();
          const l = await fn(a, d.signal, r);
          i.assertCurrent();
          const u = qd(l, a);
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
    throw Ne(n, "seal_hd_failed");
  }
}
async function P8(e, t) {
  const n = Ah(e), r = wR(n.cleanPayload);
  let i, o = !1;
  try {
    const a = r.items.map((f) => {
      const p = $t(f.material.envelope);
      if (!ch(p.recordMetadata)) throw new Error("only static protected records can be revealed as plaintext");
      return Bp({ context: f.context, expectedPurpose: "reveal", secret: { name: f.material.name, kind: "static" } }), { item: f, ...p };
    }), s = a[0].vmkWrapMeta;
    if (a.some((f) => f.vmkWrapMeta !== s)) throw new h("invalid_payload", "reveal items must share one VMK context");
    const c = r.items.map((f) => f.context), d = (f) => {
      const { secrets: p, ...y } = f.display;
      return oe(y);
    };
    if (c.some((f) => d(f) !== d(c[0])))
      throw new h("invalid_payload", "reveal items must share one request display");
    const l = { ...c[0].display, secrets: c.flatMap((f) => f.display.secrets) }, u = (f) => {
      for (const p of r.items)
        Td({ context: p.context, rootMetadata: f, expectedPurpose: "reveal" }), xx(p);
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
        subtitle: Re(r.secret),
        body: r.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: Ts(l),
        label: "common.continue"
      },
      buildPrompt: async (f, p) => (u(await tr(p, f)), ra(c), {
        title: r.items.length > 1 ? "reveal.showSecretTitle" : "reveal.showConfirmTitle",
        subtitle: Re(r.secret),
        body: r.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: Ts(l),
        challenge: await Tg(c.map((y) => yl(y)).join(`
`)),
        label: "common.continue"
      }),
      operation: async (f, p, y) => {
        const g = await tr(p, f);
        y.assertCurrent(), u(g), ra(c);
        const w = [];
        try {
          for (const k of a)
            w.push(await on(k.sealed, f, On(k.item.material.name, k.recordMetadata))), y.assertCurrent();
          u(g), await ms(c), y.assertCurrent(), u(g);
          const m = i;
          i = void 0;
          const v = mt().strictApprovals, x = [];
          for (const [k, B] of a.entries()) {
            const U = B.item.field ?? r.defaultFieldLabel;
            x.push({
              ...U !== void 0 ? { label: U } : {},
              value: new TextDecoder().decode(w[k]),
              ...B.item.fieldType !== void 0 ? { fieldType: B.item.fieldType } : {},
              ...v ? { copyChallenge: await Tg(`reveal-copy:${B.item.context.requestId}:${B.item.material.name}`) } : {}
            });
          }
          const b = ln().expiresAt;
          await f8({ kind: "protected-display", name: r.secret, rows: x, wrapMeta: p, ...b !== void 0 ? { notAfter: b } : {} }, m, y.signal, () => {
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
    throw Ne(a, "reveal_failed");
  } finally {
    i?.dismiss();
  }
}
async function T8(e, t) {
  try {
    const n = Ah(e), r = I3(n.cleanPayload), { request: i, unpacked: { vmkWrapMeta: o } } = r, a = (s) => {
      const c = i.context.display.sessionLabel;
      if (!s.review && s.display === void 0) throw new h("invalid_payload", "signing request has no reviewable content");
      return {
        title: "sign.title",
        subtitle: Re(i.material.name),
        ...s.review ? { review: s.review, ...c ? { reviewSession: c } : {} } : { body: Re(s.display ?? "") },
        details: Ts(i.context.display, void 0, "sign"),
        label: "sign.confirm"
      };
    };
    if (r.hd || vi(i.signingContext)) {
      const s = !mt().strictApprovals;
      let c, d, l;
      try {
        if (ln().state !== "unlocked") {
          const f = wa(o);
          try {
            const p = await Ih({
              title: r.hd ? "hd.unlockTitle" : "unlock.sessionTitle",
              subtitle: Re(i.material.name),
              body: s ? r.hd ? "hd.unlockBody" : "sign.unlockBody" : r.hd ? "hd.unlockBodyStrict" : "unlock.sessionBody",
              label: "common.continue",
              wrapMeta: o,
              policy: mt(),
              abortSignal: f.signal,
              ...n.preferredCredentialId !== void 0 ? { preferredCredentialId: n.preferredCredentialId } : {},
              ...n.uiContext !== void 0 ? { uiContext: n.uiContext } : {},
              onUnlocked: (y) => {
                c = y;
              },
              ...s ? { keepOpen: (y) => {
                d = y;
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
        const u = await so(async (f, p, y) => {
          const g = await Jw(r, f, p);
          y.assertCurrent();
          const w = s && c !== void 0 && d !== void 0, m = d;
          return d = void 0, await Il({
            ...a(g),
            wrapMeta: p,
            ...w && m ? { passkey: "none", keptWindow: m } : { passkey: "uv", challenge: new Uint8Array(r.challenge), authorizationWindow: t.takeAuthorizationWindow },
            abortSignal: y.signal,
            parentSurface: t.latestSurface
          }), w && c.assertCurrent(), y.assertCurrent(), Qw(r, f, p, y.assertCurrent);
        }, { renewOnSuccess: !1, expectedWrapMeta: o, beforeSuccess: () => ms([i.context]) });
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
        ...a(await Jw(r, s, c)),
        challenge: new Uint8Array(r.challenge)
      }),
      operation: (s, c) => Qw(r, s, c),
      beforeSuccess: () => ms([i.context])
    });
  } catch (n) {
    throw Ne(n, "sign_failed");
  }
}
async function C8(e, t) {
  const n = Ah(e), r = r8(n.cleanPayload);
  try {
    const o = $t(r.items[0].material.envelope).vmkWrapMeta;
    for (const g of r.items) {
      const w = $t(g.material.envelope);
      if (w.vmkWrapMeta !== o) throw new h("invalid_payload", "approveRelease items must share one VMK context");
      if (!ch(w.recordMetadata)) throw new h("invalid_payload", "approveRelease only supports static protected records");
    }
    const a = qk(r.items), s = ln(o).state, c = mt(), d = Wk({ tier: "R2", vaultState: s, policy: c });
    let l = !1, u;
    const f = async () => {
      const g = await Ih({
        title: "release.title",
        subtitle: Ve("release.subtitle", { count: r.items.length }),
        details: Ts(a.display, a.recipient),
        label: "release.confirm",
        wrapMeta: o,
        policy: c,
        ...n.preferredCredentialId !== void 0 ? { preferredCredentialId: n.preferredCredentialId } : {},
        ...n.uiContext !== void 0 ? { uiContext: n.uiContext } : {},
        parentSurface: t.latestSurface,
        authorizationWindow: t.takeAuthorizationWindow
      });
      g.driftedCopyIndices && g.driftedCopyIndices.length > 0 && (u = g.driftedCopyIndices), l = !0;
    }, p = (g) => u && u.length > 0 ? { ...g, driftedCopyIndices: u } : g, y = async (g, w = !1) => {
      let m = !1, v;
      try {
        const x = await so(
          async (b, k, B) => {
            const U = await N3({
              items: r.items,
              vmk: b,
              wrapMeta: k,
              consumeReplayIds: !1,
              onApprovalAccepted: (L) => {
                v = L;
              },
              confirm: (L) => !d.confirm || w ? Promise.resolve() : Il({
                title: "release.title",
                subtitle: Ve("release.subtitle", { count: r.items.length }),
                details: Ts(L.display, L.recipient),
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
            beforeSuccess: () => ms(r.items.map((b) => b.context), v)
          }
        );
        return m = !0, x;
      } catch (x) {
        throw l && !m && ln().state === "unlocked" && jt({ broadcast: !0, reason: "manual-lock" }), x;
      }
    };
    try {
      return d.passkey === "unlock" ? (await f(), p(await y("none", !0))) : p(await y(d.passkey === "uv" ? "uv" : "none"));
    } catch (g) {
      if (d.passkey !== "unlock" && Ux(g, o))
        return await f(), p(await y("none", !0));
      throw g;
    }
  } catch (i) {
    throw Ne(i, "approve_release_failed");
  }
}
async function O8(e, t, n) {
  let r, i;
  if (await Et(async (o) => {
    fi(e);
    const a = {
      kind: "signing-policy-downgrade",
      context: e,
      ...n ? { prfProbe: n } : {}
    }, s = async (l) => {
      fi(e);
      const u = await fn(a, o, l);
      if (u.kind !== "assertion") throw new h("authorization_result_invalid", "policy assertion is missing");
      if (r = gf(u.assertion, e), n) {
        if (!u.prfProbe) throw new h("authorization_result_invalid", "policy prfProbe result is missing");
        i = u.prfProbe;
      }
    }, c = t.takeAuthorizationWindow();
    if (c) {
      await s(c);
      return;
    }
    fi(e);
    const d = zv(e);
    await Ge(
      d,
      o,
      (l) => gt({
        uiShowPending: wt,
        parentSurface: () => t.latestSurface(),
        visibilityTarget: l,
        requireParentSurface: !0
      }),
      () => s()
    );
  }), !r) throw new h("authorization_result_invalid", "policy assertion is missing");
  return { assertion: gf(r, e), ...i ? { prfProbe: i } : {} };
}
async function R8(e, t) {
  try {
    const { context: n, prfProbe: r } = q3(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), { assertion: i, prfProbe: o } = await O8(n, t, r);
    return { challengeId: n.challengeId, assertion: i, ...o ? { prfProbe: o } : {} };
  } catch (n) {
    throw Ne(n, "policy_authorization_failed");
  }
}
async function B8(e, t, n) {
  let r, i;
  if (await Et(async (o) => {
    qn(e);
    const a = {
      kind: "standard-reveal",
      context: e,
      ...n ? { prfProbe: n } : {}
    }, s = async (l) => {
      qn(e);
      const u = await fn(a, o, l);
      if (u.kind !== "assertion") throw new h("authorization_result_invalid", "standard reveal assertion is missing");
      if (r = mf(u.assertion, e), n) {
        if (!u.prfProbe) throw new h("authorization_result_invalid", "standard reveal prfProbe result is missing");
        i = u.prfProbe;
      }
    }, c = t.takeAuthorizationWindow();
    if (c) {
      await s(c);
      return;
    }
    qn(e);
    const d = Fv(e);
    await Ge(
      d,
      o,
      (l) => gt({
        uiShowPending: wt,
        parentSurface: () => t.latestSurface(),
        visibilityTarget: l,
        requireParentSurface: !0
      }),
      () => s()
    );
  }), !r) throw new h("authorization_result_invalid", "standard reveal assertion is missing");
  return { assertion: mf(r, e), ...i ? { prfProbe: i } : {} };
}
async function K8(e, t) {
  try {
    const { context: n, prfProbe: r } = nO(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), { assertion: i, prfProbe: o } = await B8(n, t, r);
    return { challengeId: n.challengeId, assertion: i, ...o ? { prfProbe: o } : {} };
  } catch (n) {
    throw Ne(n, "standard_reveal_authorization_failed");
  }
}
async function $8() {
  try {
    return await vO();
  } catch (e) {
    throw Ne(e, "standard_upgrade_begin_failed");
  }
}
function Nx(e, t) {
  const n = ai(e);
  if (n.length === 0) throw new Error("passkey-not-configured");
  const r = n.filter(
    (c) => typeof c.credentialId == "string" && t.some((d) => d.credentialId === c.credentialId)
  );
  if (r.length === 0)
    throw new h("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = r[0].prfSalt, o = r.filter((c) => re(c.prfSalt, i)), a = [], s = [];
  for (const c of o) {
    const d = W(c.credentialId);
    if (!a.some((l) => re(l, d)) && (a.push(d), s.push(c.credentialId), s.length === 2))
      break;
  }
  return {
    credentialId: s[0],
    ...s.length > 1 ? { credentialIds: s } : {},
    prfSalt: J(i)
  };
}
async function U8(e, t, n, r) {
  Cc(e, t);
  const i = kO(e), o = Ho(n);
  let a;
  o || (a = Nx(n, t.factors));
  let s;
  const c = a ? void 0 : wa(n);
  let d;
  try {
    if (await Et(async (u) => {
      const f = rr([u, i, ...c ? [c.signal] : []]);
      try {
        In(t), Cc(e, t), c?.assertCurrent();
        const p = {
          kind: "standard-upgrade",
          context: t,
          ...a ? { prfUnlock: a } : {}
        }, y = async (m) => {
          In(t), Cc(e, t), c?.assertCurrent();
          const v = await fn(p, f.signal, m);
          if (f.signal.aborted) throw De(f.signal);
          if (Cc(e, t), c?.assertCurrent(), a) {
            if (v.kind !== "standard-upgrade-unlock")
              throw new h("authorization_result_invalid", "standard upgrade unlock assertion is missing");
            const x = Ja(v.assertion, t);
            if (await xO(e, n, async () => {
              await Hs({
                wrapMeta: n,
                currentRpId: Je(),
                assertion: {
                  prfOutput: W(v.prfOutput),
                  prfSalt: W(v.prfSalt),
                  ...wi(x)
                },
                abortSignal: f.signal,
                onCommitted: (b) => {
                  d = b;
                }
              });
            }), f.signal.aborted) throw De(f.signal);
            d?.assertCurrent(), s = x;
            return;
          }
          if (v.kind !== "assertion")
            throw new h("authorization_result_invalid", "standard upgrade assertion is missing");
          if (!Ho(n)) throw new Error("vault-locked");
          s = Ja(v.assertion, t);
        }, g = r.takeAuthorizationWindow();
        if (g) {
          await y(g);
          return;
        }
        In(t);
        const w = jv(t);
        await Ge(
          w,
          f.signal,
          (m) => gt({
            uiShowPending: wt,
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
    const l = Ja(s, t);
    if (a)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !Ho(n)) throw new Error("vault-locked");
    return _O(e, t, n), l;
  } catch (l) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    d?.release(), c?.release();
  }
}
async function H8(e, t) {
  try {
    const n = fO(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await U8(
      n.upgradeSessionId,
      n.context,
      n.wrapMeta,
      t
    );
    return { challengeId: n.context.challengeId, assertion: r };
  } catch (n) {
    throw Ne(n, "standard_upgrade_authorization_failed");
  }
}
async function L8(e) {
  const t = pO(e);
  try {
    return await so(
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
    throw tx(t.upgradeSessionId), Ne(n, "standard_upgrade_complete_failed");
  }
}
function z8(e) {
  const t = hO(e);
  return tx(t.upgradeSessionId), { cancelled: !0 };
}
async function N8() {
  try {
    return await vP();
  } catch (e) {
    throw Ne(e, "standard_upgrade_begin_failed");
  }
}
async function M8(e, t, n, r) {
  kc(e, t);
  const i = kP(e), o = Ho(n);
  let a;
  o || (a = Nx(n, t.factors));
  let s;
  const c = a ? void 0 : wa(n);
  let d;
  try {
    if (await Et(async (u) => {
      const f = rr([u, i, ...c ? [c.signal] : []]);
      try {
        ft(t.expiresAt), kc(e, t), c?.assertCurrent();
        const p = {
          kind: "standard-upgrade-key",
          context: t,
          ...a ? { prfUnlock: a } : {}
        }, y = async (m) => {
          ft(t.expiresAt), kc(e, t), c?.assertCurrent();
          const v = await fn(p, f.signal, m);
          if (f.signal.aborted) throw De(f.signal);
          if (kc(e, t), c?.assertCurrent(), a) {
            if (v.kind !== "standard-upgrade-unlock")
              throw new h("authorization_result_invalid", "standard upgrade key unlock assertion is missing");
            const x = Za(v.assertion, t);
            if (await xP(e, n, async () => {
              await Hs({
                wrapMeta: n,
                currentRpId: Je(),
                assertion: {
                  prfOutput: W(v.prfOutput),
                  prfSalt: W(v.prfSalt),
                  ...wi(x)
                },
                abortSignal: f.signal,
                onCommitted: (b) => {
                  d = b;
                }
              });
            }), f.signal.aborted) throw De(f.signal);
            d?.assertCurrent(), s = x;
            return;
          }
          if (v.kind !== "assertion")
            throw new h("authorization_result_invalid", "standard upgrade key assertion is missing");
          if (!Ho(n)) throw new Error("vault-locked");
          s = Za(v.assertion, t);
        }, g = r.takeAuthorizationWindow();
        if (g) {
          await y(g);
          return;
        }
        ft(t.expiresAt);
        const w = r0(t);
        await Ge(
          w,
          f.signal,
          (m) => gt({
            uiShowPending: wt,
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
    const l = Za(s, t);
    if (a)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !Ho(n)) throw new Error("vault-locked");
    return _P(e, t, n), l;
  } catch (l) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    d?.release(), c?.release();
  }
}
async function D8(e, t) {
  try {
    const n = hP(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await M8(
      n.upgradeSessionId,
      n.context,
      n.wrapMeta,
      t
    );
    return { challengeId: n.context.challengeId, assertion: r };
  } catch (n) {
    throw Ne(n, "standard_upgrade_authorization_failed");
  }
}
async function F8(e) {
  const t = yP(e);
  try {
    return await so(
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
    throw n0(t.upgradeSessionId), Ne(n, "standard_upgrade_complete_failed");
  }
}
function j8(e) {
  const t = wP(e);
  return n0(t.upgradeSessionId), { cancelled: !0 };
}
async function V8(e, t) {
  let n;
  try {
    const { context: r, stagedEnvelope: i } = t0(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), a = $t(i).vmkWrapMeta;
    return Ds(), $s(), jt({ broadcast: !1, reason: "manual-lock" }), await Et(async (s) => {
      ft(r.expiresAt, Date.now(), 33e4);
      const c = {
        kind: "standard-upgrade-key-verify",
        context: r,
        stagedEnvelope: i
      }, d = async (f) => {
        ft(r.expiresAt, Date.now(), 33e4);
        const p = await fn(c, s, f);
        if (s.aborted) throw De(s);
        if (p.kind !== "unlock")
          throw new h("authorization_result_invalid", "standard upgrade key verification unlock is missing");
        await Hs({
          wrapMeta: a,
          currentRpId: Je(),
          assertion: {
            prfOutput: W(p.prfOutput),
            prfSalt: W(p.prfSalt),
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
      const u = i0(r);
      await Ge(
        u,
        s,
        (f) => gt({
          uiShowPending: wt,
          parentSurface: () => t.latestSurface(),
          visibilityTarget: f,
          requireParentSurface: !0
        }),
        () => d()
      );
    }), n?.assertCurrent(), await so(
      async (s, c) => EP({
        context: r,
        stagedEnvelope: i,
        vmk: s,
        activeWrapMeta: c
      }),
      { expectedWrapMeta: a, renewOnSuccess: !1 }
    );
  } catch (r) {
    throw n?.lockIfCurrent({ broadcast: !1, reason: "manual-lock" }), Ne(r, "standard_upgrade_verify_failed");
  } finally {
    n?.lockIfCurrent({ broadcast: !1, reason: "manual-lock" }), n?.release();
  }
}
let Cs = null, Xi = null, Pn = null, Af = null;
function Mx(e = !1) {
  const t = Xi;
  if (Xi = null, !(!t || !e)) {
    t.handle.dismiss();
    try {
      t.handle.target.closed || t.handle.target.close();
    } catch {
    }
  }
}
function ka() {
  const e = Af;
  Af = null, e?.();
}
function W8(e) {
  ka(), Af = nI(e);
}
function Th() {
  Pn && Pn.abort(new h("authorization_cancelled", "passkey rotation superseded", !0));
  const e = new AbortController();
  return Pn = e, e;
}
function Ch(e) {
  Pn === e && (Pn = null);
}
function q8(e) {
  const t = Pn;
  Pn = null, t?.abort(new h("authorization_cancelled", e, !0));
}
function Ji(e = !0) {
  const t = Cs;
  if (Cs = null, !!t && (clearTimeout(t.timer), t.cleanup(), e)) {
    t.handle.dismiss();
    try {
      t.handle.target.closed || t.handle.target.close();
    } catch {
    }
  }
}
const Dx = "passkey-rotate-switched-to-revoke";
function G8(e) {
  return e instanceof Error && e.message === Dx;
}
function Z8() {
  const e = Pn;
  Pn = null, e?.abort(new Error(Dx));
}
function dn(e = "passkey rotation cancelled") {
  q8(e), Ji(!0), ka(), vh(e);
}
function Fx(e, t) {
  if (Ji(!0), !t.isOpen()) return;
  const n = xh(e), r = () => Ji(!0);
  n.addEventListener("abort", r, { once: !0 });
  const i = setTimeout(() => {
    Ji(!0), ka(), vh("passkey rotation handoff timed out");
  }, vf);
  Cs = {
    rotationId: e,
    handle: t,
    timer: i,
    cleanup: () => n.removeEventListener("abort", r)
  };
}
function Y8(e) {
  const t = Cs;
  if (t) {
    if (t.rotationId !== e) {
      Ji(!0);
      return;
    }
    return Cs = null, clearTimeout(t.timer), t.cleanup(), t.handle;
  }
}
function jx(e) {
  const t = Ae.getPinnedParentOrigin();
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
async function X8(e, t) {
  let n, r;
  try {
    const i = mh(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    ze(i.wrapMeta).root_meta === void 0 && jx(i.context.vaultHost), dn("passkey rotation superseded"), Ds(), $s(), jt({ broadcast: !0, reason: "manual-lock" });
    const o = eR();
    r = Th(), W8(_p(i.wrapMeta));
    const a = !Ph();
    let s;
    if (await Et(
      async (f) => {
        const p = rr([f, r.signal]);
        try {
          Zt(i.context.expiresAt);
          const y = ze(i.wrapMeta).copies, g = i.context.mode === "replace" && y.length === 2, w = {
            kind: "passkey-rotate-authorize",
            context: i.context,
            wrapMeta: i.wrapMeta,
            ...i.existingProviderId !== void 0 ? { existingProviderId: i.existingProviderId } : {},
            ...i.uiContext ? { uiContext: i.uiContext } : {},
            ...g ? { twoKey: !0 } : {}
          }, m = async (b) => {
            Zt(i.context.expiresAt);
            const k = await fn(
              w,
              p.signal,
              b,
              a ? {
                onKeepOpen: (B) => {
                  n?.dismiss(), n = B;
                }
              } : {}
            );
            if (p.signal.aborted) throw De(p.signal);
            if (k.kind !== "passkey-rotate-unlock")
              throw new h("authorization_result_invalid", "passkey rotation unlock result is missing");
            s = k;
          }, v = t.takeAuthorizationWindow();
          if (v) {
            await m(v);
            return;
          }
          const x = s0(i.context, {
            ...i.existingProviderId !== void 0 ? { existingProviderId: i.existingProviderId } : {},
            ...i.uiContext ? { uiContext: i.uiContext } : {},
            ...g ? { twoKey: !0 } : {}
          });
          await Ge(
            x,
            p.signal,
            (b) => gt({
              uiShowPending: wt,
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
    ), r.signal.aborted) throw De(r.signal);
    if (!s)
      throw new h("authorization_result_invalid", "passkey rotation unlock result is missing");
    const c = W(s.prfOutput), d = W(s.prfSalt);
    let l;
    try {
      if (r.signal.aborted) throw De(r.signal);
      l = await iR({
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
    if (r.signal.aborted) throw De(r.signal);
    if (xh(i.context.rotationId).addEventListener("abort", () => ka(), { once: !0 }), n) {
      const f = n;
      n = void 0, Fx(i.context.rotationId, f);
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
    throw r && Pn === r && dn("passkey rotation authorize failed"), Ne(i, "passkey_rotate_authorize_failed");
  } finally {
    r && Ch(r);
  }
}
function $g(e, t, n) {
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
  Mx(!1);
  try {
    n = hx(e), Yc(n), r = gu(n.rotationId), f = Oc(n.rotationId), i = xh(n.rotationId), o = Y8(n.rotationId);
  } catch (U) {
    throw U instanceof Do || dn("passkey rotation create validation failed"), Ne(U, "passkey_rotate_create_failed");
  }
  const p = r.vaultHost, y = r.expiresAtMs, g = r.prfSalt, w = n.existingProviderId ?? r.existingProviderId, m = r.mode === "replace" && r.oldCopyCount === 2, v = r.mode !== void 0, x = Th();
  let b, k = 0, B = !1;
  try {
    if (await Et(
      async (D) => {
        const V = new AbortController(), I = () => {
          const _ = De(i), A = _ instanceof h && (_.code === "passkey_rotate_expired" || _.code === "context_expired");
          (!B || A) && V.abort(_);
        };
        i.aborted ? I() : i.addEventListener("abort", I, { once: !0 });
        const E = rr([D, V.signal, x.signal]);
        try {
          Yc(n);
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
            ...r.rejectedCredentialIds.length > 0 ? { rejectedCredentialIds: r.rejectedCredentialIds.map((S) => J(S)) } : {},
            ...v ? { retriesRemaining: r.retriesRemaining, interactiveStep2: !0 } : {}
          }, A = (S, T) => {
            if (!E.signal.aborted) {
              if (S.type === "passkey-rotate-step2-created-notice") {
                f = !0, tR(n.rotationId);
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
                    const C = await aR({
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
                    if (B = !1, C instanceof Do) return;
                    if (C instanceof h && (C.code === "context_expired" || C.code === "passkey_rotate_expired")) {
                      f = !0, T.post({
                        type: "passkey-rotate-step2-expired",
                        id: S.id,
                        outcome: "unknown",
                        flow: r.mode ?? "replace"
                      }), T.reject(
                        new h("passkey_rotate_expired", "passkey rotation expired", !0, void 0, { madePasskey: !0 }),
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
                  const C = yg(n), $ = rR({
                    rotationId: n.rotationId,
                    attemptId: C.attemptId,
                    code: S.code,
                    ...S.createdCredentialId ? { rejectedCredentialId: S.createdCredentialId } : {},
                    ...S.fromInvalidState ? { fromInvalidState: !0 } : {}
                  });
                  if (f = f || $.madePasskey || !!S.createdCredentialId, $.keptAlive) {
                    const z = S.code === "passkey_prf_unavailable" ? "unsupported" : S.code === "passkey_same_store_blocked" ? "held" : S.code === "passkey_same_store" || S.code === "passkey_same_store_apple" ? "same-place" : null;
                    T.post({
                      type: "passkey-rotate-step2-feedback",
                      id: S.id,
                      nextAttemptId: C.attemptId + 1,
                      refusal: z,
                      retriesRemaining: $.retriesRemaining,
                      rejectedCredentialIds: $.rejectedCredentialIds.map((K) => J(K))
                    });
                  } else
                    T.post({
                      type: "passkey-rotate-step2-expired",
                      id: S.id,
                      outcome: "unknown",
                      flow: r.mode ?? "replace"
                    }), T.reject(
                      new h("passkey_rotate_expired", "passkey creation retry limit reached", !0, void 0, {
                        madePasskey: f
                      }),
                      !0
                    );
                } catch (C) {
                  if (C instanceof h && C.code === "passkey_rotate_retries_exhausted") {
                    f = f || Oc(n.rotationId) || !!S.createdCredentialId, T.post({
                      type: "passkey-rotate-step2-expired",
                      id: S.id,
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
                  T.reject(C);
                }
                return;
              }
              if (S.type === "passkey-rotate-step2-attempt") {
                if (typeof S.attemptId != "number" || S.attemptId <= k) return;
                k = S.attemptId;
                const C = S.prfOutput instanceof Uint8Array ? S.prfOutput : W(S.prfOutput), $ = S.prfSalt instanceof Uint8Array ? S.prfSalt : W(S.prfSalt);
                let z;
                try {
                  z = yg(n);
                } catch (K) {
                  if (C.fill(0), $.fill(0), K instanceof h && K.code === "passkey_rotate_retries_exhausted") {
                    f = !0, T.post({
                      type: "passkey-rotate-step2-expired",
                      id: S.id,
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
                  K instanceof Do || T.reject(K);
                  return;
                }
                (async () => {
                  B = !0;
                  try {
                    const K = await wg({
                      rotationId: n.rotationId,
                      serverNonce: n.serverNonce,
                      vaultUserHandle: n.vaultUserHandle,
                      rpId: Je(),
                      createdCredential: { credentialId: S.credentialId },
                      createdRegistration: S.registration,
                      ...n.records !== void 0 ? { records: n.records } : {},
                      ...n.existingProviderId !== void 0 ? { existingProviderId: n.existingProviderId } : {},
                      prfOutput: C,
                      prfSalt: $,
                      claimedAttemptId: z.attemptId
                    });
                    T.post({ type: "passkey-rotate-step2-done", id: S.id }), T.resolve(
                      {
                        kind: "passkey-rotate-step2-completed",
                        result: { ...K, registration: S.registration }
                      },
                      !0
                    );
                  } catch (K) {
                    if (B = !1, K instanceof ax && Fo()) {
                      f = !0;
                      const N = gu(n.rotationId);
                      T.post({
                        type: "passkey-rotate-step2-feedback",
                        id: S.id,
                        nextAttemptId: K.attemptId + 1,
                        refusal: "legacy-apple-unconfirmed",
                        confirmAttemptId: K.attemptId,
                        retriesRemaining: N.retriesRemaining,
                        rejectedCredentialIds: N.rejectedCredentialIds.map((j) => J(j))
                      });
                      return;
                    }
                    if (K instanceof h && Mo(K.code) && Fo()) {
                      f = !0;
                      const N = gu(n.rotationId);
                      T.post({
                        type: "passkey-rotate-step2-feedback",
                        id: S.id,
                        nextAttemptId: z.attemptId + 1,
                        refusal: K.code === "passkey_prf_unavailable" ? "unsupported" : "same-place",
                        retriesRemaining: N.retriesRemaining,
                        rejectedCredentialIds: N.rejectedCredentialIds.map((j) => J(j))
                      });
                      return;
                    }
                    if (K instanceof h && Mo(K.code)) {
                      f = !0, T.post({
                        type: "passkey-rotate-step2-expired",
                        id: S.id,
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
                    if (K instanceof h && (K.code === "context_expired" || K.code === "passkey_rotate_expired")) {
                      f = !0, T.post({
                        type: "passkey-rotate-step2-expired",
                        id: S.id,
                        outcome: "unknown",
                        flow: r.mode ?? "replace"
                      }), T.reject(
                        new h("passkey_rotate_expired", "passkey rotation expired", !0, void 0, { madePasskey: !0 }),
                        !0
                      );
                      return;
                    }
                    T.reject(K);
                  } finally {
                    $.fill(0);
                  }
                })();
              }
            }
          }, O = async (S, T) => {
            Yc(n);
            let C = !1;
            try {
              const $ = await fn(_, E.signal, S, {
                knownTarget: T,
                onPosted: () => {
                  C = !0;
                },
                onKeepOpen: (z) => {
                  a = z;
                },
                onExpiredWindow: (z) => {
                  f = f || Oc(n.rotationId), s = z;
                },
                ...v ? { onStep2Message: A } : {}
              });
              if ($.kind === "passkey-rotate-step2-completed") {
                if (D.aborted) throw De(D);
                if (x.signal.aborted) throw De(x.signal);
                b = $;
                return;
              }
              if (E.signal.aborted) throw De(E.signal);
              if ($.kind !== "passkey-rotate-created" && $.kind !== "passkey-rotate-revoke-chosen")
                throw new h("authorization_result_invalid", "passkey rotation creation result is missing");
              b = $;
            } catch ($) {
              throw T && !C && Eh($) ? new Error("waiting-window-gone") : $;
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
          await Ge(
            P,
            E.signal,
            (S) => gt({
              uiShowPending: wt,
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
    ), x.signal.aborted) throw De(x.signal);
    if (!b)
      throw new h("authorization_result_invalid", "passkey rotation creation result is missing");
    if (b.kind === "passkey-rotate-revoke-chosen") {
      if (d = !0, a) {
        const D = a;
        a = void 0, Fx(n.rotationId, D);
      }
      return { action: "revoke", rotationId: n.rotationId };
    }
    if (b.kind === "passkey-rotate-step2-completed")
      return c = !0, l = !0, $g(
        b.result,
        b.result.registration,
        b.result.confirmLegacyNotApple
      );
    if (b.kind !== "passkey-rotate-created")
      throw new h("authorization_result_invalid", "passkey rotation creation result is missing");
    const U = b, L = U.prfOutput instanceof Uint8Array ? U.prfOutput : W(U.prfOutput), R = U.prfSalt instanceof Uint8Array ? U.prfSalt : W(U.prfSalt);
    try {
      if (x.signal.aborted) throw De(x.signal);
      const D = await wg({
        rotationId: n.rotationId,
        serverNonce: n.serverNonce,
        vaultUserHandle: n.vaultUserHandle,
        rpId: Je(),
        createdCredential: { credentialId: U.credentialId },
        createdRegistration: U.registration,
        ...n.records !== void 0 ? { records: n.records } : {},
        ...n.existingProviderId !== void 0 ? { existingProviderId: n.existingProviderId } : {},
        prfOutput: L,
        prfSalt: R
      });
      return c = !0, $g(D, U.registration);
    } finally {
      R.fill(0);
    }
  } catch (U) {
    const L = U instanceof h && Mo(U.code) && Fo();
    if (U instanceof h && U.code === "passkey_rotate_expired") {
      const R = !!(U.madePasskey || f || Oc(n.rotationId));
      throw dn("passkey rotation expired"), s?.isOpen() && (u = !0, Xi = {
        handle: s,
        flow: r.mode ?? "replace"
      }, s = void 0), new h("passkey_rotate_expired", U.message, !0, void 0, { madePasskey: R });
    }
    throw G8(U) || L ? d = !0 : !c && Pn === x && dn("passkey rotation create failed"), Ne(U, "passkey_rotate_create_failed");
  } finally {
    if (Ch(x), o && !d && !u && !l) {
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
    c && (ka(), Ji(!l));
  }
}
async function Q8(e, t) {
  let n, r, i;
  try {
    if (Fo())
      throw new h("rotation_fresh_sandbox_required", "verify in a fresh sandbox");
    const o = bh(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    i = o.context.mode, ze(o.stagedNewWrapMeta).root_meta === void 0 && jx(o.context.vaultHost), Ds(), $s(), jt({ broadcast: !0, reason: "manual-lock" }), Mx(!1), n = Th();
    let a;
    if (await Et(
      async (d) => {
        const l = rr([d, n.signal]);
        try {
          Zt(o.context.expiresAt);
          const u = {
            kind: "passkey-rotate-verify",
            context: o.context,
            stagedNewWrapMeta: o.stagedNewWrapMeta,
            sampleRecord: o.sampleRecord,
            ...o.uiContext ? { uiContext: o.uiContext } : {}
          }, f = async (g) => {
            Zt(o.context.expiresAt);
            const w = await fn(u, l.signal, g, {
              onExpiredWindow: (m) => {
                r = m;
              }
            });
            if (l.signal.aborted) throw De(l.signal);
            if (w.kind !== "passkey-rotate-unlock")
              throw new h("authorization_result_invalid", "passkey rotation verification result is missing");
            a = w;
          }, p = t.takeAuthorizationWindow();
          if (p) {
            await f(p);
            return;
          }
          const y = ef(o.context, {
            ...o.uiContext?.newProviderId !== void 0 ? { newProviderId: o.uiContext.newProviderId } : {}
          });
          await Ge(
            y,
            l.signal,
            (g) => gt({
              uiShowPending: wt,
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
    ), n.signal.aborted) throw De(n.signal);
    if (!a)
      throw new h("authorization_result_invalid", "passkey rotation verification result is missing");
    const s = W(a.prfOutput), c = W(a.prfSalt);
    try {
      if (n.signal.aborted) throw De(n.signal);
      return await cR({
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
      throw r?.isOpen() && (Xi = { handle: r, flow: i }, r = void 0), new h("passkey_rotate_expired", o.message, !0, void 0, { madePasskey: !0 });
    if (r) {
      r.dismiss();
      try {
        r.target.closed || r.target.close();
      } catch {
      }
    }
    throw Ne(o, "passkey_rotate_verify_failed");
  } finally {
    n && Ch(n);
  }
}
async function eB(e) {
  let t = !1;
  try {
    const n = yx(e);
    Z8(), bx(n.rotationId);
    const r = await sR(n);
    return t = !0, r;
  } catch (n) {
    throw dn("passkey rotation revoke failed"), Ne(n, "passkey_rotate_revoke_failed");
  } finally {
    t && (ka(), Ji(!0));
  }
}
function tB() {
  return dn("passkey rotation cancelled"), { ok: !0 };
}
async function nB(e) {
  if (Fo())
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
  const o = Xi;
  if (!o || !o.handle.isOpen())
    return Xi = null, { ok: !0, delivered: !1 };
  try {
    return o.handle.target.postMessage(
      {
        type: "passkey-rotate-step2-expired",
        build: de,
        id: o.handle.id,
        outcome: r,
        flow: i
      },
      window.location.origin
    ), { ok: !0, delivered: !0 };
  } catch {
    return Xi = null, { ok: !0, delivered: !1 };
  }
}
async function rB(e) {
  const t = i8(e);
  try {
    const n = await vI(t.webauthn);
    return { challengeId: t.challengeId, assertion: n };
  } catch (n) {
    throw Ne(n, "delete_authz_failed");
  }
}
function iB() {
  const e = Uf();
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
    f = b8(u);
  } catch {
    d.disabled = !0, ie(l, "setup.requestInvalid");
    return;
  }
  const p = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${Cx}${r}`), y = (g) => {
    const w = Ne(g, "setup_create_failed"), m = {
      type: "setup-error",
      build: de,
      id: r,
      code: w.code,
      message: w.message,
      retryable: w.retryable
    };
    x8(r, w), p?.postMessage(m);
    try {
      window.opener?.postMessage(m, window.location.origin);
    } catch {
    }
    d.disabled = !1, ie(l, Re(w.message));
  };
  d.addEventListener("click", () => {
    d.disabled = !0, ie(l, "setup.passkeyPrompt");
    let g;
    try {
      g = Tp({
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
      const m = { type: "setup-created", build: de, id: r, result: w };
      k8(r, w), p?.postMessage(m);
      try {
        window.opener?.postMessage(m, window.location.origin);
      } catch {
      }
      ie(l, "setup.created"), setTimeout(() => window.close(), 250);
    }).catch(y);
  });
}
function oB() {
  const e = Uf();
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
  let l = !1, u = !1, f = "none", p = null, y = null, g = null;
  const w = setTimeout(() => ie(a, "authorize.waitingLong"), GR), m = () => {
    if (!l)
      for (const b of u ? c ? [c] : [] : s())
        try {
          b.postMessage({ type: "authorization-ready", build: de, id: r }, window.location.origin);
        } catch {
        }
  }, v = (b) => {
    if (l) return;
    l = !0, g && clearInterval(g), y && clearTimeout(y), clearTimeout(w), a.classList.remove("waiting"), document.body.classList.add("setup-mode");
    const k = new AbortController(), B = u;
    if (!(!B || (f === "passkey-rotate" ? "kind" in b && b.kind === "passkey-rotate-create" && b.rotationId === p : "kind" in b ? b.kind === "protected-display" : b.passkey === "none" && !b.keepOpen))) {
      d({ type: "authorization-error", build: de, id: r, code: "authorization_request_invalid", message: "authorization follow-up is not allowed", retryable: !1 }), setTimeout(() => window.close(), 250);
      return;
    }
    const L = !B && ("kind" in b && b.kind === "passkey-rotate-authorize" && b.keepOpen === !0 || !("kind" in b) && b.keepOpen === !0);
    L || window.removeEventListener("message", x);
    const R = (C) => {
      window.removeEventListener("message", x);
      const $ = Ne(C, C instanceof Error && C.message === "operation-cancelled" ? "authorization_cancelled" : "authorization_failed");
      d({
        type: "authorization-error",
        build: de,
        id: r,
        ...$.toPayload()
      }), setTimeout(() => window.close(), 250);
    }, D = (C, $) => {
      C.then(
        () => {
          try {
            d({ type: "authorization-approved", build: de, id: r, result: $() }), L ? V() : setTimeout(() => window.close(), 250);
          } catch (z) {
            R(z);
          }
        },
        R
      );
    }, V = () => {
      const C = "kind" in b && b.kind === "passkey-rotate-authorize";
      if (u = !0, f = C ? "passkey-rotate" : "legacy", p = C ? b.context.rotationId : null, l = !1, C) {
        const $ = KP(b.context.mode, b.context.vaultHost), z = gn($.title, $.subtitle);
        z.body.classList.add("waiting"), ie(z.body, $.status), y = setTimeout(() => {
          l = !0, g && clearInterval(g), window.removeEventListener("message", x), z.body.classList.remove("waiting"), window.close();
        }, vf);
      } else {
        const $ = gn("authorize.continuingTitle", "kind" in b ? Re("") : b.prompt.subtitle);
        $.body.classList.add("waiting"), ie($.body, "authorize.continuing"), y = setTimeout(() => {
          l = !0, g && clearInterval(g), window.removeEventListener("message", x), $.body.classList.remove("waiting"), ie($.body, "authorize.continueInAvibe"), setTimeout(() => window.close(), YR);
        }, ZR);
      }
      m(), g = setInterval(m, 500);
    };
    if ("kind" in b && b.kind === "protected-display") {
      const C = Math.min(Date.now() + hr, b.notAfter ?? Number.POSITIVE_INFINITY);
      if (C <= Date.now()) {
        R(new h("authorization_window_timeout", "the unlocked session already ended", !0));
        return;
      }
      const $ = () => k.abort(new h("authorization_window_timeout", "secure window display expired", !0)), z = () => {
        Date.now() >= C && $();
      }, K = () => k.abort(new h("authorization_window_closed", "secure window was closed", !0)), N = setTimeout($, Math.max(0, C - Date.now()));
      window.addEventListener("pagehide", K, { once: !0 });
      for (const G of ["pageshow", "focus", "visibilitychange"]) window.addEventListener(G, z);
      const j = AR({
        name: b.name,
        abortSignal: k.signal,
        rows: b.rows.map((G) => {
          const M = G.copyChallenge;
          return {
            label: G.label,
            value: new TextEncoder().encode(G.value),
            ...G.fieldType !== void 0 ? { fieldType: G.fieldType } : {},
            ...M ? {
              prepareCopy: async (q) => {
                await Cg({ wrapMeta: b.wrapMeta, challenge: M, abortSignals: [q, k.signal] });
              }
            } : {}
          };
        })
      }).finally(() => {
        clearTimeout(N), window.removeEventListener("pagehide", K);
        for (const G of ["pageshow", "focus", "visibilitychange"]) window.removeEventListener(G, z);
      });
      D(j, () => ({ kind: "displayed" }));
      return;
    }
    if ("kind" in b) {
      if (b.kind === "protected-hd-wallet") {
        let K;
        const N = () => k.abort(new h("authorization_cancelled", "protected HD window closed", !0)), j = setTimeout(() => k.abort(new h("authorization_window_timeout", "protected HD window expired", !0)), io(b));
        window.addEventListener("pagehide", N, { once: !0 });
        const G = PR(b, k.signal, jR).then((M) => {
          K = M;
        }).catch((M) => {
          throw ti(M) || M instanceof Error && ["operation-cancelled", "passkey-cancelled"].includes(M.message) ? new h("authorization_cancelled", "protected HD operation cancelled", !0) : M;
        }).finally(() => {
          clearTimeout(j), window.removeEventListener("pagehide", N);
        });
        D(G, () => {
          if (k.signal.aborted) throw De(k.signal);
          if (io(b), !K) throw new h("authorization_result_invalid", "protected HD result is missing");
          return K;
        });
        return;
      }
      if (b.kind === "standard-reveal") {
        let K;
        try {
          K = qn(b.context);
        } catch (Z) {
          R(Z);
          return;
        }
        let N, j;
        const G = Fv(b.context, { hideCancel: window.self === window.top }), M = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), q = setTimeout(
          () => k.abort(new h("standard_reveal_context_expired", "reveal authorization has expired", !0)),
          K
        );
        window.addEventListener("pagehide", M, { once: !0 }), D(
          Ge(
            G,
            k.signal,
            (Z) => gt({
              uiShowPending: wt,
              visibilityTarget: Z,
              requireParentSurface: !0
            }),
            async () => {
              qn(b.context);
              const Z = await iO(b.context, k.signal, b.prfProbe);
              N = Z.assertion, j = Z.prfProbe;
            }
          ).finally(() => {
            clearTimeout(q), window.removeEventListener("pagehide", M);
          }),
          () => {
            if (!N) throw new h("authorization_result_invalid", "standard reveal assertion is missing");
            return { kind: "assertion", assertion: N, ...j ? { prfProbe: j } : {} };
          }
        );
        return;
      }
      if (b.kind === "standard-upgrade") {
        let K;
        try {
          K = In(b.context);
        } catch (q) {
          R(q);
          return;
        }
        let N;
        const j = jv(b.context, { hideCancel: window.self === window.top }), G = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), M = setTimeout(
          () => k.abort(new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0)),
          K
        );
        window.addEventListener("pagehide", G, { once: !0 }), D(
          Ge(
            j,
            k.signal,
            (q) => gt({
              uiShowPending: wt,
              visibilityTarget: q,
              requireParentSurface: !0
            }),
            async () => {
              In(b.context), N = await wO(b.context, k.signal, b.prfUnlock);
            }
          ).finally(() => {
            clearTimeout(M), window.removeEventListener("pagehide", G);
          }),
          () => {
            if (!N) throw new h("authorization_result_invalid", "standard upgrade assertion is missing");
            return N;
          }
        );
        return;
      }
      if (b.kind === "standard-upgrade-key") {
        let K;
        try {
          K = ft(b.context.expiresAt);
        } catch (q) {
          R(q);
          return;
        }
        let N;
        const j = r0(b.context, { hideCancel: window.self === window.top }), G = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), M = setTimeout(
          () => k.abort(new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0)),
          K
        );
        window.addEventListener("pagehide", G, { once: !0 }), D(
          Ge(
            j,
            k.signal,
            (q) => gt({
              uiShowPending: wt,
              visibilityTarget: q,
              requireParentSurface: !0
            }),
            async () => {
              ft(b.context.expiresAt), N = await mP(b.context, k.signal, b.prfUnlock);
            }
          ).finally(() => {
            clearTimeout(M), window.removeEventListener("pagehide", G);
          }),
          () => {
            if (!N) throw new h("authorization_result_invalid", "standard upgrade key assertion is missing");
            return N;
          }
        );
        return;
      }
      if (b.kind === "standard-upgrade-key-verify") {
        let K, N;
        try {
          K = ft(b.context.expiresAt, Date.now(), 33e4), N = $t(b.stagedEnvelope).vmkWrapMeta;
        } catch (Z) {
          R(Z);
          return;
        }
        let j;
        const G = i0(b.context, { hideCancel: window.self === window.top }), M = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), q = setTimeout(
          () => k.abort(new h("standard_upgrade_context_expired", "upgrade verification has expired", !0)),
          K
        );
        window.addEventListener("pagehide", M, { once: !0 }), D(
          Ge(
            G,
            k.signal,
            (Z) => gt({
              uiShowPending: wt,
              visibilityTarget: Z,
              requireParentSurface: !0
            }),
            async () => {
              ft(b.context.expiresAt, Date.now(), 33e4);
              const Z = ai(N), Y = await ta(Z, Je(), k.signal);
              try {
                j = {
                  kind: "unlock",
                  prfOutput: J(Y.prfOutput),
                  prfSalt: J(Y.prfSalt),
                  ...Y.credentialId ? { credentialId: Y.credentialId } : {},
                  ...Y.uv !== void 0 ? { uv: Y.uv } : {},
                  ...Y.authFlags ? { authFlags: Y.authFlags } : {}
                };
              } finally {
                Y.prfOutput.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(q), window.removeEventListener("pagehide", M);
          }),
          () => {
            if (!j) throw new h("authorization_result_invalid", "standard upgrade key verification unlock is missing");
            return j;
          }
        );
        return;
      }
      if (b.kind === "passkey-rotate-authorize") {
        let K;
        try {
          K = Zt(b.context.expiresAt);
        } catch (Y) {
          R(Y);
          return;
        }
        const N = b.context.mode !== void 0;
        let j;
        const G = s0(b.context, {
          // Always show 「取消」 on two-passkey cards (desktop and phone); only legacy 1-for-1 omits it.
          ...N ? {} : { hideCancel: window.self === window.top },
          ...b.existingProviderId !== void 0 ? { existingProviderId: b.existingProviderId } : {},
          ...b.uiContext ? { uiContext: b.uiContext } : {},
          ...b.twoKey ? { twoKey: !0 } : {}
        }), M = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), q = setTimeout(
          () => k.abort(new h("context_expired", "passkey rotation expired", !0)),
          K
        );
        window.addEventListener("pagehide", M, { once: !0 }), D(
          (async () => {
            for (; !k.signal.aborted; ) {
              let Y = !1;
              if (await Ge(
                G,
                k.signal,
                (ne) => gt({
                  uiShowPending: wt,
                  visibilityTarget: ne,
                  requireParentSurface: !0
                }),
                async () => {
                  const ne = Zt(b.context.expiresAt), be = ai(b.wrapMeta), Me = fx(b.context), It = b.context.factors.length === 1 ? b.context.factors[0].credentialId : void 0;
                  try {
                    const ye = await Va(
                      be,
                      Je(),
                      Me,
                      k.signal,
                      ne,
                      It
                    );
                    try {
                      j = {
                        kind: "passkey-rotate-unlock",
                        assertion: ye.assertion,
                        prfOutput: J(ye.prfOutput),
                        prfSalt: J(ye.prfSalt)
                      };
                    } finally {
                      ye.prfOutput.fill(0);
                    }
                  } catch (ye) {
                    if (N && (ti(ye) || ye instanceof Error && ye.message === "passkey-cancelled")) {
                      if (Date.now() < Date.parse(b.context.expiresAt)) {
                        Y = !0;
                        return;
                      }
                      throw new h("passkey_rotate_expired", "passkey rotation expired", !0, void 0, {
                        madePasskey: !1
                      });
                    }
                    throw ye;
                  }
                }
              ), j) return;
              if (!Y)
                throw new h("authorization_result_invalid", "passkey rotation unlock result is missing");
            }
            throw k.signal.reason ?? new h("authorization_cancelled", "passkey rotation cancelled", !0);
          })().finally(() => {
            clearTimeout(q), window.removeEventListener("pagehide", M);
          }),
          () => {
            if (!j) throw new h("authorization_result_invalid", "passkey rotation unlock result is missing");
            return j;
          }
        );
        return;
      }
      if (b.kind === "passkey-rotate-create") {
        const K = b.expiresAtMs - Date.now();
        if ((!Number.isFinite(K) || K <= 0) && !(b.interactiveStep2 && window.self === window.top)) {
          R(new h("context_expired", "passkey rotation expired", !0));
          return;
        }
        if (b.interactiveStep2 && window.self === window.top) {
          let q = !1, Z = !1, Y = !1, ne = "step2", be = 1, Me = b.retriesRemaining ?? Zn, It, ye, je = (b.rejectedCredentialIds ?? []).map((Te) => W(Te)), Ye = null, Ut;
          const Ht = (Te, Ce) => {
            if (c) {
              try {
                if (Ce && Ce.length > 0) {
                  c.postMessage(Te, window.location.origin, Ce);
                  return;
                }
              } catch {
              }
              try {
                c.postMessage(Te, window.location.origin);
              } catch {
              }
            }
          }, ve = () => {
            clearTimeout(Ut), window.removeEventListener("message", Pt), window.removeEventListener("pagehide", _i), Ye?.abort(new h("authorization_cancelled", "step 2 cancelled", !0)), Ye = null;
            for (const Te of je) Te.fill(0);
            je = [];
          }, Vt = (Te = "unknown", Ce = b.mode ?? "replace") => {
            if (Y) return;
            q = !0, Z = !1, clearTimeout(Ut), Ye?.abort(new h("passkey_rotate_expired", "passkey rotation expired", !0)), Ye = null;
            for (const at of je) at.fill(0);
            je = [];
            const pt = sw({ vaultHost: b.vaultHost, outcome: Te, flow: Ce }), or = gn(pt.title, pt.subtitle);
            document.body.classList.add("confirming", "compact-confirm"), or.card.classList.add("confirm-card", "compact-card"), Io(or.body, pt.passkeyRotate);
            const Vs = St("passkeyTwoKeys.close");
            Vs.addEventListener("click", () => {
              Y = !0, ve(), window.close();
            }), or.footer.append(Vs);
          }, Ue = () => {
            q || Y || Vt("unknown", b.mode ?? "replace");
          }, bt = () => {
            if (q || Y) return;
            if (Date.now() >= b.expiresAtMs) {
              Ue();
              return;
            }
            if (ne === "reencrypting") {
              const at = gn("passkeyTwoKeys.replaceTitle", Re(b.vaultHost));
              document.body.classList.add("confirming", "compact-confirm"), at.card.classList.add("confirm-card", "compact-card"), Io(at.body, { stage: "two-keys-reencrypting", vaultHost: b.vaultHost });
              return;
            }
            const Te = ne === "revoke" ? BP(b.vaultHost, {
              ...b.uiContext?.targetKey ? { targetKey: b.uiContext.targetKey } : {},
              ...b.uiContext?.otherKey ? { otherKey: b.uiContext.otherKey } : {}
            }) : Qu(b.vaultHost, {
              ...b.mode !== void 0 ? { mode: b.mode } : {},
              ...b.twoKey ? { twoKey: !0 } : {},
              phone: Ph(),
              ...b.existingProviderId !== void 0 ? { existingProviderId: b.existingProviderId } : {},
              ...b.uiContext ? { uiContext: b.uiContext } : {},
              ...It ? { refusal: It } : {},
              ...ye !== void 0 ? { confirmAttemptId: ye } : {}
            }), Ce = gn(Te.title, Te.subtitle);
            document.body.classList.add("confirming", "compact-confirm"), Ce.card.classList.add("confirm-card", "compact-card"), Io(Ce.body, Te.passkeyRotate);
            const pt = St(Te.cancelLabel ?? "common.cancel");
            pt.classList.add("secondary"), pt.disabled = Z, pt.addEventListener("click", () => {
              if (!(q || Y || Z)) {
                if (Date.now() >= b.expiresAtMs) {
                  Ue();
                  return;
                }
                if (ne === "revoke") {
                  ne = "step2", bt();
                  return;
                }
                Y = !0, ve(), R(new h("authorization_cancelled", "passkey creation cancelled", !0));
              }
            });
            const or = St(Te.confirmLabel), Vs = ne === "step2" && Me <= 0;
            if (or.disabled = Z || Vs, or.addEventListener("click", () => {
              if (q || Y || Z || ne === "step2" && Me <= 0) return;
              if (Date.now() >= b.expiresAtMs) {
                Ue();
                return;
              }
              if (ne === "revoke") {
                Z = !0, ne = "reencrypting", bt(), d({
                  type: "passkey-rotate-step2-revoke",
                  build: de,
                  id: r,
                  attemptId: be
                });
                return;
              }
              const at = be;
              Z = !0, or.disabled = !0, pt.disabled = !0;
              const Wt = new AbortController();
              Ye = Wt;
              const fo = b.prfSalt ? W(b.prfSalt) : Nu(), qx = je.map((ht) => new Uint8Array(ht));
              (async () => {
                try {
                  const ht = await Zy({
                    rpId: Je(),
                    vaultUserHandle: b.vaultUserHandle,
                    displayName: "Avibe Vault",
                    authzCreationOptions: b.authzRegistrationOptions,
                    prfSalt: fo,
                    abortSignal: Wt.signal,
                    extraExcludeCredentialIds: qx,
                    onCredentialCreated: (Gx) => {
                      d({
                        type: "passkey-rotate-step2-created-notice",
                        build: de,
                        id: r,
                        attemptId: at,
                        credentialId: Gx
                      });
                    }
                  });
                  if (q || Y || Wt.signal.aborted || Date.now() >= b.expiresAtMs) {
                    ht.prfOutput.fill(0), Date.now() >= b.expiresAtMs && Ue();
                    return;
                  }
                  const Si = ht.prfOutput, Ws = new Uint8Array(ht.prfSalt);
                  try {
                    Ht(
                      {
                        type: "passkey-rotate-step2-attempt",
                        build: de,
                        id: r,
                        attemptId: at,
                        credentialId: ht.credentialId,
                        registration: ht.authzRegistration,
                        prfOutput: Si,
                        prfSalt: Ws
                      },
                      [Si.buffer, Ws.buffer]
                    );
                  } finally {
                    Si.byteLength > 0 && Si.fill(0), Ws.byteLength > 0 && Ws.fill(0);
                  }
                } catch (ht) {
                  if (q || Y || Wt.signal.aborted) return;
                  if (Date.now() >= b.expiresAtMs) {
                    Ue();
                    return;
                  }
                  if (ht instanceof Dc) {
                    d({
                      type: "passkey-rotate-step2-error",
                      build: de,
                      id: r,
                      attemptId: at,
                      code: "passkey_prf_unavailable",
                      ...ht.createdCredentialId ? { createdCredentialId: ht.createdCredentialId } : {}
                    });
                    return;
                  }
                  if (SI(ht)) {
                    d({
                      type: "passkey-rotate-step2-error",
                      build: de,
                      id: r,
                      attemptId: at,
                      code: "passkey_same_store_blocked",
                      fromInvalidState: !0
                    });
                    return;
                  }
                  if (ti(ht) || ht instanceof Error && ht.message === "passkey-cancelled") {
                    const Si = _I(ht);
                    d({
                      type: "passkey-rotate-step2-error",
                      build: de,
                      id: r,
                      attemptId: at,
                      code: "passkey_cancelled",
                      ...Si ? { createdCredentialId: Si } : {}
                    });
                    return;
                  }
                  Y = !0, ve(), R(ht);
                } finally {
                  Ye === Wt && (Ye = null), fo.fill(0);
                }
              })();
            }), Ce.footer.append(pt, or), Te.quietConfirmLabel && Te.quietConfirmAttemptId !== void 0) {
              if (Te.quietConfirmHint) {
                const fo = document.createElement("p");
                fo.className = "pk-two-aside dynamic", ie(fo, Te.quietConfirmHint), Ce.footer.append(fo);
              }
              const at = Te.quietConfirmAttemptId, Wt = document.createElement("button");
              Wt.type = "button", Wt.className = "pk-two-quiet-btn dynamic", Wt.disabled = Z, ie(Wt, Te.quietConfirmLabel), Wt.addEventListener("click", () => {
                if (!(q || Y || Z)) {
                  if (Date.now() >= b.expiresAtMs) {
                    Ue();
                    return;
                  }
                  Z = !0, Wt.disabled = !0, or.disabled = !0, pt.disabled = !0, d({
                    type: "passkey-rotate-step2-confirm-legacy-apple",
                    build: de,
                    id: r,
                    attemptId: at
                  });
                }
              }), Ce.footer.append(Wt);
            }
            if (Te.secondaryLinkLabel && ne === "step2") {
              const at = document.createElement("button");
              at.type = "button", at.className = "pk-two-link dynamic", at.disabled = Z, ie(at, Te.secondaryLinkLabel), at.addEventListener("click", () => {
                if (!(q || Y || Z)) {
                  if (Date.now() >= b.expiresAtMs) {
                    Ue();
                    return;
                  }
                  ne = "revoke", bt();
                }
              }), Ce.footer.append(at);
            }
          }, Pt = (Te) => {
            if (Te.origin !== window.location.origin || c && Te.source !== c) return;
            const Ce = Te.data;
            if (!(!Ce || Ce.id !== r || !ii(Ce.build)))
              if (Ce.type === "passkey-rotate-step2-feedback") {
                if (q || Y) return;
                Z = !1, be = Math.max(be + 1, Ce.nextAttemptId), Me = Ce.retriesRemaining, It = Ce.refusal ?? void 0, ye = Ce.confirmAttemptId;
                for (const pt of je) pt.fill(0);
                je = Ce.rejectedCredentialIds.map((pt) => W(pt)), bt();
              } else if (Ce.type === "passkey-rotate-step2-done") {
                Y = !0, ve();
                const pt = gn("passkeyTwoKeys.preparingTitle", Re(b.vaultHost));
                document.body.classList.add("confirming", "compact-confirm"), pt.card.classList.add("confirm-card", "compact-card"), Io(pt.body, { stage: "two-keys-preparing", vaultHost: b.vaultHost }), setTimeout(() => window.close(), vf);
              } else Ce.type === "passkey-rotate-step2-expired" ? Vt(Ce.outcome, Ce.flow) : Ce.type === "authorization-dismiss" && (Y = !0, ve(), window.close());
          }, _i = () => {
            Y || (Y = !0, ve(), q || d({
              type: "authorization-error",
              build: de,
              id: r,
              code: "authorization_window_closed",
              message: "authorization window closed",
              retryable: !0
            }));
          };
          if (window.addEventListener("message", Pt), window.addEventListener("pagehide", _i, { once: !0 }), !Number.isFinite(K) || K <= 0) {
            Ue(), d({
              type: "authorization-error",
              build: de,
              id: r,
              code: "passkey_rotate_expired",
              message: "passkey rotation expired",
              retryable: !0
            });
            return;
          }
          Ut = setTimeout(Ue, K), bt();
          return;
        }
        let N;
        const j = Qu(b.vaultHost, {
          hideCancel: window.self === window.top,
          ...b.mode !== void 0 ? { mode: b.mode } : {},
          ...b.twoKey ? { twoKey: !0 } : {},
          ...b.existingProviderId !== void 0 ? { existingProviderId: b.existingProviderId } : {},
          ...b.uiContext ? { uiContext: b.uiContext } : {}
        }), G = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), M = setTimeout(
          () => k.abort(new h("context_expired", "passkey rotation expired", !0)),
          K
        );
        window.addEventListener("pagehide", G, { once: !0 }), D(
          Ge(
            j,
            k.signal,
            (q) => gt({
              uiShowPending: wt,
              visibilityTarget: q,
              requireParentSurface: !0
            }),
            async () => {
              if (Date.now() >= b.expiresAtMs)
                throw new h("context_expired", "passkey rotation expired", !0);
              const q = b.prfSalt ? W(b.prfSalt) : Nu(), Z = (b.rejectedCredentialIds ?? []).map((Y) => W(Y));
              try {
                const Y = await Zy({
                  rpId: Je(),
                  vaultUserHandle: b.vaultUserHandle,
                  displayName: "Avibe Vault",
                  authzCreationOptions: b.authzRegistrationOptions,
                  prfSalt: q,
                  abortSignal: k.signal,
                  extraExcludeCredentialIds: Z
                });
                try {
                  N = {
                    kind: "passkey-rotate-created",
                    credentialId: Y.credentialId,
                    registration: Y.authzRegistration,
                    prfOutput: J(Y.prfOutput),
                    prfSalt: J(Y.prfSalt)
                  };
                } finally {
                  Y.prfOutput.fill(0);
                }
              } finally {
                q.fill(0);
                for (const Y of Z) Y.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(M), window.removeEventListener("pagehide", G);
          }),
          () => {
            if (!N) throw new h("authorization_result_invalid", "passkey rotation creation result is missing");
            return N;
          }
        );
        return;
      }
      if (b.kind === "passkey-rotate-verify") {
        let K;
        try {
          K = Zt(b.context.expiresAt);
        } catch (ye) {
          R(ye);
          return;
        }
        const N = b.context.mode !== void 0, j = b.context.mode ?? "replace", G = Date.parse(b.context.expiresAt);
        let M;
        const q = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0));
        if (!N) {
          const ye = ef(b.context, {
            hideCancel: window.self === window.top,
            ...b.uiContext?.newProviderId !== void 0 ? { newProviderId: b.uiContext.newProviderId } : {}
          }), je = setTimeout(
            () => k.abort(new h("context_expired", "passkey rotation expired", !0)),
            K
          );
          window.addEventListener("pagehide", q, { once: !0 }), D(
            Ge(
              ye,
              k.signal,
              (Ye) => gt({
                uiShowPending: wt,
                visibilityTarget: Ye,
                requireParentSurface: !0
              }),
              async () => {
                const Ye = Zt(b.context.expiresAt), Ut = ai(b.stagedNewWrapMeta), Ht = xf(b.context), ve = await Va(
                  Ut,
                  Je(),
                  Ht,
                  k.signal,
                  Ye,
                  b.context.factor.credentialId
                );
                try {
                  M = {
                    kind: "passkey-rotate-unlock",
                    assertion: ve.assertion,
                    prfOutput: J(ve.prfOutput),
                    prfSalt: J(ve.prfSalt)
                  };
                } finally {
                  ve.prfOutput.fill(0);
                }
              }
            ).finally(() => {
              clearTimeout(je), window.removeEventListener("pagehide", q);
            }),
            () => {
              if (!M) throw new h("authorization_result_invalid", "passkey rotation verification result is missing");
              return M;
            }
          );
          return;
        }
        let Z = !1, Y = !1;
        const ne = (ye = "unknown", je = j) => {
          if (Y) return;
          Z = !0, clearTimeout(Me);
          const Ye = sw({ vaultHost: b.context.vaultHost, outcome: ye, flow: je }), Ut = gn(Ye.title, Ye.subtitle);
          document.body.classList.add("confirming", "compact-confirm"), Ut.card.classList.add("confirm-card", "compact-card"), Io(Ut.body, Ye.passkeyRotate);
          const Ht = St("passkeyTwoKeys.close");
          Ht.addEventListener("click", () => {
            Y = !0, window.removeEventListener("message", be), window.removeEventListener("pagehide", q), window.close();
          }), Ut.footer.append(Ht);
        }, be = (ye) => {
          if (ye.origin !== window.location.origin || c && ye.source !== c) return;
          const je = ye.data;
          !je || je.id !== r || !ii(je.build) || (je.type === "passkey-rotate-step2-expired" ? ne(je.outcome, je.flow) : je.type === "authorization-dismiss" && (Y = !0, clearTimeout(Me), window.removeEventListener("message", be), window.removeEventListener("pagehide", q), window.close()));
        };
        window.addEventListener("message", be), window.addEventListener("pagehide", q, { once: !0 });
        const Me = setTimeout(
          () => k.abort(new h("passkey_rotate_expired", "passkey rotation expired", !0, void 0, { madePasskey: !0 })),
          K
        );
        (async () => {
          let ye = 0, je = !1;
          for (; !k.signal.aborted && !Z; ) {
            let Ye = !1;
            const Ut = ef(b.context, {
              ...b.uiContext?.newProviderId !== void 0 ? { newProviderId: b.uiContext.newProviderId } : {},
              ...je ? { failed: !0 } : {}
            });
            if (await Ge(
              Ut,
              k.signal,
              (Ht) => gt({
                uiShowPending: wt,
                visibilityTarget: Ht,
                requireParentSurface: !0
              }),
              async () => {
                const Ht = Zt(b.context.expiresAt), ve = ai(b.stagedNewWrapMeta), Vt = xf(b.context);
                let Ue, bt;
                try {
                  Ue = await Va(
                    ve,
                    Je(),
                    Vt,
                    k.signal,
                    Ht,
                    b.context.factor.credentialId
                  ), bt = (await ps(b.stagedNewWrapMeta, {
                    kind: "passkey",
                    prfOutput: Ue.prfOutput,
                    prfSalt: Ue.prfSalt,
                    ...wi(Ue.assertion)
                  })).vmk, bt.fill(0), bt = void 0, M = {
                    kind: "passkey-rotate-unlock",
                    assertion: Ue.assertion,
                    prfOutput: J(Ue.prfOutput),
                    prfSalt: J(Ue.prfSalt)
                  };
                } catch (Pt) {
                  if (ti(Pt) || Pt instanceof Error && Pt.message === "passkey-cancelled") {
                    if (Date.now() < G) {
                      Ye = !0;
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
                  if (Pt instanceof Error && Pt.message === "passkey-prf-unavailable" || Pt instanceof h && [
                    "passkey_prf_unavailable",
                    "passkey_prf_mismatch",
                    "passkey_wrong_credential",
                    "passkey_uv_missing"
                  ].includes(Pt.code)) {
                    if (ye += 1, ye < Zn && Date.now() < G) {
                      Ye = !0;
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
                  throw Pt;
                } finally {
                  bt?.fill(0), Ue?.prfOutput.fill(0);
                }
              }
            ), M) return;
            if (Ye) {
              je = !0;
              continue;
            }
            throw new h("authorization_result_invalid", "passkey rotation verification result is missing");
          }
          throw k.signal.reason ?? new h("passkey_rotate_expired", "passkey rotation expired", !0, void 0, { madePasskey: !0 });
        })().then(
          () => {
            if (Y = !0, clearTimeout(Me), window.removeEventListener("message", be), window.removeEventListener("pagehide", q), !M) {
              R(new h("authorization_result_invalid", "passkey rotation verification result is missing"));
              return;
            }
            d({ type: "authorization-approved", build: de, id: r, result: M }), setTimeout(() => window.close(), 250);
          },
          (ye) => {
            if (clearTimeout(Me), ye instanceof h && (ye.code === "passkey_rotate_expired" || ye.code === "context_expired")) {
              ne("unknown", j), d({
                type: "authorization-error",
                build: de,
                id: r,
                code: "passkey_rotate_expired",
                message: "passkey rotation expired",
                retryable: !0,
                madePasskey: !0
              });
              return;
            }
            Y = !0, window.removeEventListener("message", be), window.removeEventListener("pagehide", q), R(ye);
          }
        );
        return;
      }
      if (b.kind !== "signing-policy-downgrade") {
        R(new h("authorization_request_invalid", "authorization request kind is invalid"));
        return;
      }
      try {
        fi(b.context);
      } catch (K) {
        R(K);
        return;
      }
      let C, $;
      const z = zv(b.context);
      D(
        Ge(
          z,
          k.signal,
          (K) => gt({
            uiShowPending: wt,
            visibilityTarget: K,
            requireParentSurface: !0
          }),
          async () => {
            fi(b.context);
            const K = await Z3(b.context, k.signal, b.prfProbe);
            C = K.assertion, $ = K.prfProbe;
          }
        ),
        () => {
          if (!C) throw new h("authorization_result_invalid", "policy assertion is missing");
          return { kind: "assertion", assertion: C, ...$ ? { prfProbe: $ } : {} };
        }
      );
      return;
    }
    if (b.passkey !== "unlock") {
      let C = { kind: "confirmed" };
      const $ = async () => {
        if (b.passkey !== "none") {
          if (!b.prompt.challenge) throw new h("invalid_payload", "authorization challenge is missing");
          await Cg({
            wrapMeta: b.wrapMeta,
            challenge: b.prompt.challenge,
            abortSignals: [k.signal]
          });
        }
      };
      D(Ge(hf(b.prompt), k.signal, void 0, $), () => C);
      return;
    }
    let I;
    const E = ze(b.wrapMeta).copies.length, _ = up(b.wrapMeta), A = _.map((C) => C.entry), O = /* @__PURE__ */ new Set();
    let H = b.preferredCredentialId, P = { kind: "initial" };
    const S = b.uiContext?.subject ?? (typeof b.prompt.subtitle == "object" && "text" in b.prompt.subtitle ? b.prompt.subtitle.text : ee("passkeyRotate.vault"));
    D((async () => {
      for (; !k.signal.aborted; ) {
        let C;
        const $ = P.kind === "initial" ? hf(b.prompt) : P.kind === "open-with-other" ? c0({
          subject: S,
          failedKey: Zd(b.uiContext, _, P.failedIndex),
          otherKey: Zd(b.uiContext, _, P.otherIndex)
        }) : d0({ subject: S, only: P.only });
        if (await Ge($, k.signal, void 0, async () => {
          let z, K;
          try {
            z = await ta(A, Je(), k.signal, H), K = (await ps(b.wrapMeta, {
              kind: "passkey",
              prfOutput: z.prfOutput,
              prfSalt: z.prfSalt,
              ...z.credentialId ? { credentialId: z.credentialId } : {},
              ...z.uv !== void 0 ? { uv: z.uv } : {},
              ...z.authFlags ? { authFlags: z.authFlags } : {}
            })).vmk, K.fill(0), K = void 0;
            const j = Array.from(O).sort((G, M) => G - M);
            I = {
              kind: "unlock",
              prfOutput: J(z.prfOutput),
              prfSalt: J(z.prfSalt),
              ...z.credentialId ? { credentialId: z.credentialId } : {},
              ...z.uv !== void 0 ? { uv: z.uv } : {},
              ...z.authFlags ? { authFlags: z.authFlags } : {},
              ...j.length > 0 ? { driftedCopyIndices: j } : {}
            };
          } catch (N) {
            if (ti(N) || N instanceof Error && N.message === "passkey-cancelled") {
              if (P.kind !== "initial") {
                C = P;
                return;
              }
              throw N;
            }
            if (N instanceof h && N.code === "passkey_prf_mismatch") {
              const j = N.diagnostics?.copy_index ?? _[0]?.copyIndex ?? 0;
              O.add(j);
              const G = _.find(
                (M) => M.copyIndex !== j && !O.has(M.copyIndex)
              );
              G ? (H = G.entry.credentialId, C = { kind: "open-with-other", failedIndex: j, otherIndex: G.copyIndex }) : (H = void 0, C = { kind: "nothing-opens", only: E <= 1 });
              return;
            }
            throw N;
          } finally {
            K?.fill(0), z?.prfOutput.fill(0);
          }
        }), I) return;
        if (C) {
          P = C;
          continue;
        }
        throw new h("authorization_failed", "vault unlock did not complete");
      }
      throw new h("authorization_cancelled", "authorization cancelled", !0);
    })(), () => {
      if (!I) throw new h("authorization_result_invalid", "authorization unlock result is missing");
      return I;
    });
  }, x = (b) => {
    if (b.origin !== window.location.origin) return;
    const k = b.data;
    if (!k || k.id !== r || !ii(k.build)) return;
    if (k.type === "authorization-dismiss") {
      u && !l && b.source === c && (l = !0, g && clearInterval(g), y && clearTimeout(y), window.removeEventListener("message", x), window.close());
      return;
    }
    if (k.type !== "authorization-request" || l) return;
    const B = u ? b.source === c ? c : void 0 : s().find((U) => U === b.source);
    if (B) {
      c = B;
      try {
        v(c8(k.request));
      } catch (U) {
        const L = Ne(U, "authorization_request_invalid");
        d({
          type: "authorization-error",
          build: de,
          id: r,
          ...L.toPayload()
        });
      }
    }
  };
  window.addEventListener("message", x), m(), g = setInterval(m, 500);
}
function aB() {
  if (window.self !== window.top || Uf().has("mode")) return;
  const e = document.querySelector("#page .body");
  e && ie(e, "sandbox.intro");
}
Ae.register("handshake", (e) => {
  const t = e ?? {}, n = typeof t.expectedBuildHash == "string" ? t.expectedBuildHash : null;
  if (typeof t.parentOrigin != "string" || typeof t.nonce != "string" || t.nonce.length < 16)
    throw new h("invalid_handshake", "handshake must include parentOrigin and nonce");
  if (n !== null && n !== de.buildHash)
    throw new h("build_hash_mismatch", "sandbox build hash does not match parent expectation");
  const r = JR(t.appearance);
  r && Al(r);
  const i = Pg ? mt() : kp(t.policy === void 0 ? void 0 : vp(t.policy));
  return Pg = !0, {
    accepted: !0,
    channel: Xr,
    version: Jr,
    sandboxOrigin: window.location.origin,
    build: de,
    policy: i
  };
});
Ae.register("set-appearance", (e) => (Al(Ox(e)), { accepted: !0 }));
Ae.register("status", (e) => {
  const t = t8(e);
  try {
    t.wrapMeta && ln(t.wrapMeta);
    const n = ln(), r = mt();
    return {
      ...n,
      policy: r,
      session: {
        ...n.expiresAt !== void 0 ? { expiresAt: n.expiresAt } : {},
        strict: r.strictApprovals
      }
    };
  } catch (n) {
    throw Ne(n, "invalid_wrap_meta");
  }
});
Ae.register("setup", S8);
Ae.register("unlock", A8);
Ae.register("lock", () => (Ds(), $s(), dn("vault locked"), { ...jt({ broadcast: !0, reason: "manual-lock" }), policy: mt() }));
Ae.register("seal", E8);
Ae.register("sealHdWallet", I8);
Ae.register("reveal", P8);
Ae.register("sign", T8);
Ae.register("approveRelease", C8);
Ae.register("deleteAuthzAssertion", rB);
Ae.register("authorizeSigningPolicyDowngrade", R8);
Ae.register("authorizeStandardReveal", K8);
Ae.register("beginStandardUpgrade", $8);
Ae.register("authorizeStandardUpgrade", H8);
Ae.register("completeStandardUpgrade", L8);
Ae.register("cancelStandardUpgrade", z8);
Ae.register("beginStandardUpgradeKey", N8);
Ae.register("authorizeStandardUpgradeKey", D8);
Ae.register("completeStandardUpgradeKey", F8);
Ae.register("cancelStandardUpgradeKey", j8);
Ae.register("verifyStandardUpgradeKey", V8);
Ae.register("authorizePasskeyRotate", X8);
Ae.register("createReplacementPasskey", J8);
Ae.register("verifyReplacementPasskey", Q8);
Ae.register("revokePasskeyRotate", eB);
Ae.register("cancelPasskeyRotate", tB);
Ae.register("resolvePasskeyRotateExpired", nB);
fl(() => dn("vault lifecycle reset"));
MP((e) => {
  e.preservePasskeyRotateCustody || dn("superseded by another vault operation");
});
tI((e) => Ae.emit("vault.state", e));
$P((e) => Ae.emit(e));
await c1();
Ae.start();
window.addEventListener("pagehide", () => {
  Ds(), $s(), dn("sandbox unloaded"), uI();
});
window.addEventListener("beforeunload", () => {
  dn("passkey rotation interrupted by unload");
});
iB();
oB();
aB();
window.self !== window.top && document.body.classList.add("embedded");
const Vx = globalThis.crypto, sB = { webcrypto: Vx }, Wx = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: sB,
  webcrypto: Vx
}, Symbol.toStringTag, { value: "Module" }));
export {
  c8 as decodeAuthorizationRequest,
  s8 as serializeAuthorizationRequest
};
