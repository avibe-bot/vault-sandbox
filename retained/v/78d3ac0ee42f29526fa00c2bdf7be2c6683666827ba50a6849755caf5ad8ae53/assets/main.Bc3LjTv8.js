function Vg(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in e && e.BYTES_PER_ELEMENT === 1;
}
function tr(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(`${n}expected number, got ${typeof e}`);
  }
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new RangeError(`${n}expected integer >= 0, got ${e}`);
  }
}
function nr(e, t, n = "") {
  const r = Vg(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const a = n && `"${n}" `, s = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`, d = a + "expected Uint8Array" + s + ", got " + c;
    throw r ? new RangeError(d) : new TypeError(d);
  }
  return e;
}
function Wg(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new TypeError("Hash must wrapped by utils.createHasher");
  if (tr(e.outputLen), tr(e.blockLen), e.outputLen < 1)
    throw new Error('"outputLen" must be >= 1');
  if (e.blockLen < 1)
    throw new Error('"blockLen" must be >= 1');
}
function Go(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function Bf(e, t) {
  nr(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new RangeError('"digestInto() output" expected to be of length >=' + n);
}
function i1(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function rr(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function zl(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function $n(e, t) {
  return e << 32 - t | e >>> t;
}
function Js(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const o1 = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function a1(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function s1(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = a1(e[t]);
  return e;
}
const Lh = o1 ? (e) => e : s1, qg = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", c1 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function Kf(e) {
  if (nr(e), qg)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += c1[e[n]];
  return t;
}
const lr = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function Mh(e) {
  if (e >= lr._0 && e <= lr._9)
    return e - lr._0;
  if (e >= lr.A && e <= lr.F)
    return e - (lr.A - 10);
  if (e >= lr.a && e <= lr.f)
    return e - (lr.a - 10);
}
function $f(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  if (qg)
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
    const a = Mh(e.charCodeAt(o)), s = Mh(e.charCodeAt(o + 1));
    if (a === void 0 || s === void 0) {
      const c = e[o] + e[o + 1];
      throw new RangeError('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = a * 16 + s;
  }
  return r;
}
function d1(...e) {
  let t = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    nr(i), t += i.length;
  }
  const n = new Uint8Array(t);
  for (let r = 0, i = 0; r < e.length; r++) {
    const o = e[r];
    n.set(o, i), i += o.length;
  }
  return n;
}
function tl(e, t = {}) {
  const n = (i, o) => e(o).update(i).digest(), r = e(void 0);
  return n.outputLen = r.outputLen, n.blockLen = r.blockLen, n.canXOF = r.canXOF, n.create = (i) => e(i), Object.assign(n, t), Object.freeze(n);
}
function Uf(e = 32) {
  tr(e, "bytesLength");
  const t = typeof globalThis == "object" ? globalThis.crypto : null;
  if (typeof t?.getRandomValues != "function")
    throw new Error("crypto.getRandomValues must be defined");
  if (e > 65536)
    throw new RangeError(`"bytesLength" expected <= 65536, got ${e}`);
  return t.getRandomValues(new Uint8Array(e));
}
const Gg = (e) => ({
  // Current NIST hashAlgs suffixes used here fit in one DER subidentifier octet.
  // Larger suffix values would need base-128 OID encoding and a different length byte.
  oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, e])
});
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Ae = (e, t, n) => nr(e, t, n), Zg = tr, J = Kf, rn = (...e) => d1(...e), Qe = (e) => $f(e), zf = Vg, Hf = (e) => Uf(e), rd = /* @__PURE__ */ BigInt(0), Ou = /* @__PURE__ */ BigInt(1);
function mi(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function Lf(e) {
  if (typeof e == "bigint") {
    if (!Lc(e))
      throw new RangeError("positive bigint expected, got " + e);
  } else
    Zg(e);
  return e;
}
function id(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected number, got type=" + typeof e);
  }
  if (!Number.isSafeInteger(e)) {
    const n = t && `"${t}" `;
    throw new RangeError(n + "expected safe integer, got " + e);
  }
}
function Qs(e) {
  const t = Lf(e).toString(16);
  return t.length & 1 ? "0" + t : t;
}
function Yg(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  return e === "" ? rd : BigInt("0x" + e);
}
function Us(e) {
  return Yg(Kf(e));
}
function Zo(e) {
  return Yg(Kf(Ru(nr(e)).reverse()));
}
function Mf(e, t) {
  if (tr(t), t === 0)
    throw new RangeError("zero length");
  e = Lf(e);
  const n = e.toString(16);
  if (n.length > t * 2)
    throw new RangeError("number too large");
  return $f(n.padStart(t * 2, "0"));
}
function Xg(e, t) {
  return Mf(e, t).reverse();
}
function oe(e, t) {
  if (e = Ae(e), t = Ae(t), e.length !== t.length)
    return !1;
  let n = 0;
  for (let r = 0; r < e.length; r++)
    n |= e[r] ^ t[r];
  return n === 0;
}
function Ru(e) {
  return Uint8Array.from(Ae(e));
}
function l1(e) {
  if (typeof e != "string")
    throw new TypeError("ascii string expected, got " + typeof e);
  return Uint8Array.from(e, (t, n) => {
    const r = t.charCodeAt(0);
    if (t.length !== 1 || r > 127)
      throw new RangeError(`string contains non-ASCII character "${e[n]}" with code ${r} at position ${n}`);
    return r;
  });
}
const Lc = (e) => typeof e == "bigint" && rd <= e;
function u1(e, t, n) {
  return Lc(e) && Lc(t) && Lc(n) && t <= e && e < n;
}
function od(e, t, n, r) {
  if (!u1(t, n, r))
    throw new RangeError("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function Nf(e) {
  if (e < rd)
    throw new Error("expected non-negative bigint, got " + e);
  let t;
  for (t = 0; e > rd; e >>= Ou, t += 1)
    ;
  return t;
}
const Df = (e) => (Ou << BigInt(e)) - Ou;
function f1(e, t, n) {
  if (tr(e, "hashLen"), tr(t, "qByteLen"), typeof n != "function")
    throw new TypeError("hmacFn must be a function");
  const r = (g) => new Uint8Array(g), i = Uint8Array.of(), o = Uint8Array.of(0), a = Uint8Array.of(1), s = 1e3;
  let c = r(e), d = r(e), l = 0;
  const u = () => {
    c.fill(1), d.fill(0), l = 0;
  }, f = (...g) => n(d, rn(c, ...g)), p = (g = i) => {
    d = f(o, g), c = f(), g.length !== 0 && (d = f(a, g), c = f());
  }, y = () => {
    if (l++ >= s)
      throw new Error("drbg: tried max amount of iterations");
    let g = 0;
    const b = [];
    for (; g < t; ) {
      c = f();
      const v = c.slice();
      b.push(v), g += c.length;
    }
    return rn(...b);
  };
  return (g, b) => {
    u(), p(g);
    let v;
    for (; (v = b(y())) === void 0; )
      p();
    return u(), v;
  };
}
function wa(e, t = {}, n = {}) {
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
const Nh = () => {
  throw new Error("not implemented");
}, ni = "avibe.vault.crypto", ri = 2, pe = {
  sandboxVersion: "0.1.0",
  // Resource hashes are the authority; this source-input identity additionally
  // binds ready/handshake and same-release top-level ceremony pairing.
  buildHash: "78d3ac0ee42f29526fa00c2bdf7be2c6683666827ba50a6849755caf5ad8ae53"
};
function Jg(e) {
  if (!nl(e)) return;
  const { up: t, uv: n, be: r, bs: i } = e;
  if (!(typeof t != "boolean" || typeof n != "boolean" || typeof r != "boolean" || typeof i != "boolean"))
    return { up: t, uv: n, be: r, bs: i };
}
function ro(e) {
  if (!nl(e)) return;
  const t = Jg(e.auth_flags), { factor_match: n, copy_index: r } = e, i = {};
  return t && (i.auth_flags = t), (n === "matched" || n === "unmatched" || n === "unknown") && (i.factor_match = n), n === "matched" && typeof r == "number" && Number.isInteger(r) && r >= 0 && r < 4294967295 && (i.copy_index = r), t || i.factor_match ? i : void 0;
}
function Dh(e) {
  if (!Array.isArray(e) || e.length === 0 || e.length > 16) return;
  const t = /* @__PURE__ */ new Set();
  for (const n of e) {
    if (typeof n != "number" || !Number.isInteger(n) || n < 0 || n >= 16) return;
    t.add(n);
  }
  return t.size > 0 ? Array.from(t).sort((n, r) => n - r) : void 0;
}
function Fh(e) {
  if (!Array.isArray(e) || e.length === 0 || e.length > 16) return;
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const o of e) {
    const a = ro(o);
    if (!a) return;
    a.copy_index !== void 0 ? t.set(a.copy_index, a) : n.push(a);
  }
  const i = [...Array.from(t.entries()).sort((o, a) => o[0] - a[0]).map(([, o]) => o), ...n];
  return i.length > 0 ? i : void 0;
}
function jh(e) {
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
  driftedCopyIndices;
  driftedDiagnostics;
  madePasskey;
  constructor(t, n, r = !1, i, o) {
    const a = jh(t);
    super(a ?? n ?? t), this.code = t, this.retryable = r, a && (this.diagnostics = ro(i)), t === "passkey_prf_mismatch" && (this.driftedCopyIndices = Dh(o?.driftedCopyIndices), this.driftedDiagnostics = Fh(o?.driftedDiagnostics)), t === "passkey_rotate_expired" && typeof o?.madePasskey == "boolean" && (this.madePasskey = o.madePasskey);
  }
  toPayload() {
    const t = jh(this.code), n = t ? ro(this.diagnostics) : void 0, r = this.code === "passkey_prf_mismatch" ? Dh(this.driftedCopyIndices) : void 0, i = this.code === "passkey_prf_mismatch" ? Fh(this.driftedDiagnostics) : void 0;
    return {
      code: this.code,
      message: t ?? this.message,
      retryable: this.retryable,
      ...n ? { diagnostics: n } : {},
      ...r ? { driftedCopyIndices: r } : {},
      ...i ? { driftedDiagnostics: i } : {},
      ...this.code === "passkey_rotate_expired" && typeof this.madePasskey == "boolean" ? { madePasskey: this.madePasskey } : {}
    };
  }
}
function Vh(e) {
  let t;
  try {
    t = new URL(e);
  } catch {
    return !1;
  }
  const n = t.hostname.toLowerCase();
  return n === "localhost" || n === "127.0.0.1" || n === "::1" || n === "[::1]" ? t.protocol === "http:" || t.protocol === "https:" : !!(t.protocol === "https:" && (n === "avibe.bot" || n.endsWith(".avibe.bot")));
}
function p1(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return t.channel === ni && t.version === ri && typeof t.id == "string" && t.id.length > 0 && typeof t.op == "string";
}
const h1 = /^[A-Za-z0-9_-]{16,128}$/;
function nl(e) {
  return typeof e == "object" && e !== null;
}
function y1(e) {
  return nl(e) ? e.channel === ni && e.version === ri && e.kind === "event" && e.event === "confirm.surface" : !1;
}
class w1 {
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
        channel: ni,
        version: ri,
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
      channel: ni,
      version: ri,
      build: pe,
      capabilities: {
        operations: Array.from(this.handlers.keys())
      }
    });
  }
  async onMessage(t) {
    if (window.parent === window || t.source !== window.parent || !Vh(t.origin)) return;
    if (y1(t.data)) {
      if (t.origin === this.pinnedParentOrigin && t.source === this.pinnedSource) {
        const c = t.data.surface ?? t.data.payload;
        c !== void 0 && this.recordParentSurfaceEvent(t.data, c);
      }
      return;
    }
    if (!p1(t.data)) return;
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
    if (n.authorizationWindow !== void 0 && (typeof n.authorizationWindow != "string" || !h1.test(n.authorizationWindow))) {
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
        channel: ni,
        version: ri,
        id: n.id,
        ok: !0,
        result: c
      });
    } catch (c) {
      const d = c instanceof h ? c.toPayload() : { code: "internal_error", retryable: !1 };
      this.reply(t.source, { channel: ni, version: ri, id: n.id, ok: !1, error: d }), r && this.clearPin();
    } finally {
      this.activeSurfaceSlots.delete(n.id);
    }
  }
  validateInitialHandshake(t, n) {
    if (t.op !== "handshake" || !nl(t.payload)) return null;
    const r = t.payload.parentOrigin, i = t.payload.nonce;
    return typeof r != "string" || r !== n || !Vh(r) || typeof i != "string" || i.length < 16 || i.length > 256 ? null : i;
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
    return { channel: ni, version: ri, id: t, ok: !1, error: { code: n, message: r, retryable: i } };
  }
  reply(t, n) {
    !t || this.pinnedParentOrigin === null || t.postMessage(n, this.pinnedParentOrigin);
  }
  postToParent(t, n) {
    t.postMessage(n, "*");
  }
}
function Ff() {
  return new URLSearchParams((window.location.hash ?? "").slice(1));
}
function Qg(e, t, n, r = {}) {
  const i = new URL(window.location.href);
  return pe.buildHash !== "dev" && (i.pathname = `/v/${pe.buildHash}/index.html`), i.search = "", i.hash = new URLSearchParams({ mode: e, id: t, ...n, ...r }).toString(), i.toString();
}
function ci(e) {
  if (!e || typeof e != "object") return !1;
  const t = e;
  return t.buildHash === pe.buildHash && t.sandboxVersion === pe.sandboxVersion;
}
async function g1() {
  if (pe.buildHash === "dev") return;
  const e = new URL(window.location.href);
  if (e.pathname !== `/v/${pe.buildHash}/index.html` || e.search)
    throw new Error("Sandbox release document URL mismatch");
  const t = document.querySelectorAll('link[rel="stylesheet"]');
  if (t.length !== 1 || !t[0].integrity.startsWith("sha256-") || !t[0].href.startsWith(`${e.origin}/v/${pe.buildHash}/assets/`))
    throw new Error("Sandbox release stylesheet is not pinned");
  const n = t[0];
  n.sheet || await new Promise((r, i) => {
    const o = () => s(new Error("Sandbox release stylesheet failed integrity or loading")), a = () => n.sheet ? s() : o(), s = (d) => {
      clearTimeout(c), n.removeEventListener("load", a), n.removeEventListener("error", o), window.removeEventListener("load", a), window.removeEventListener("pagehide", o), d ? i(d) : r();
    }, c = setTimeout(o, 1e4);
    n.addEventListener("load", a, { once: !0 }), n.addEventListener("error", o, { once: !0 }), window.addEventListener("load", a, { once: !0 }), window.addEventListener("pagehide", o, { once: !0 }), (n.sheet || document.readyState === "complete") && a();
  });
}
class Bn extends Error {
  constructor(t) {
    let n;
    t instanceof Error ? n = t.message : typeof t == "string" ? n = t : n = "", super(n), this.name = this.constructor.name;
  }
}
class Nn extends Bn {
}
class Mc extends Bn {
}
class ec extends Bn {
}
class m1 extends Bn {
}
class b1 extends Bn {
}
class v1 extends Bn {
}
class k1 extends Bn {
}
class x1 extends Bn {
}
class _1 extends Bn {
}
class S1 extends Bn {
}
class jf extends Bn {
}
const A1 = {}, em = E1(globalThis, A1);
function E1(e, t) {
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
async function I1() {
  if (em !== void 0 && globalThis.crypto !== void 0)
    return globalThis.crypto.subtle;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => t1);
    return e.subtle;
  } catch (e) {
    throw new jf(e);
  }
}
class Vf {
  constructor() {
    Object.defineProperty(this, "_api", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    });
  }
  async _setup() {
    this._api === void 0 && (this._api = await I1());
  }
}
const Ur = {
  Base: 0,
  Psk: 1,
  Auth: 2,
  AuthPsk: 3
}, Wh = {
  DhkemX25519HkdfSha256: 32
}, tm = {
  HkdfSha256: 1
}, Wf = {
  Aes128Gcm: 1,
  Aes256Gcm: 2,
  ExportOnly: 65535
}, ad = 8192, P1 = 268435456, qh = 32, Ot = /* @__PURE__ */ new Uint8Array(0), Dn = 0n, mo = 1n, tc = 2n, C1 = /* @__PURE__ */ new Uint8Array([
  75,
  69,
  77,
  0,
  0
]), Gh = /* @__PURE__ */ new Uint8Array([
  72,
  80,
  75,
  69,
  45,
  118,
  49
]);
function Nc(e) {
  return new Uint8Array($e(e));
}
function $e(e) {
  return e instanceof ArrayBuffer ? e : ArrayBuffer.isView(e) ? new Uint8Array(e.buffer, e.byteOffset, e.byteLength).slice().buffer : new Uint8Array(e).slice().buffer;
}
class T1 extends Vf {
  constructor() {
    super(), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: tm.HkdfSha256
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
    return r.set(Gh, 0), r.set(this._suiteId, 7), r.set(t, 7 + this._suiteId.byteLength), r.set(n, 7 + this._suiteId.byteLength + t.byteLength), r;
  }
  buildLabeledInfo(t, n, r) {
    this._checkInit();
    const i = new Uint8Array(9 + this._suiteId.byteLength + t.byteLength + n.byteLength);
    return i.set(new Uint8Array([0, r]), 0), i.set(Gh, 2), i.set(this._suiteId, 9), i.set(t, 9 + this._suiteId.byteLength), i.set(n, 9 + this._suiteId.byteLength + t.byteLength), i;
  }
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : $e(t);
    if (r.byteLength !== this.hashSize)
      throw new Nn("The salt length must be the same as the hashSize");
    const i = $e(n), o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
  async expand(t, n, r) {
    await this._setup();
    const i = $e(t), o = await this._api.importKey("raw", i, this.algHash, !1, [
      "sign"
    ]), a = new ArrayBuffer(r), s = new Uint8Array(a);
    let c = Ot;
    const d = Nc(n), l = new Uint8Array(1);
    if (r > 255 * this.hashSize)
      throw new Error("Entropy limit reached");
    const u = new Uint8Array(this.hashSize + d.length + 1);
    for (let f = 1, p = 0; p < s.length; f++)
      l[0] = f, u.set(c, 0), u.set(d, c.length), u.set(l, c.length + d.length), c = new Uint8Array(await this._api.sign("HMAC", o, u.slice(0, c.length + d.length + 1))), s.length - p >= c.length ? (s.set(c, p), p += c.length) : (s.set(c.slice(0, s.length - p), p), p += s.length - p);
    return a;
  }
  async extractAndExpand(t, n, r, i) {
    await this._setup();
    const o = $e(n), a = await this._api.importKey("raw", o, "HKDF", !1, ["deriveBits"]);
    return await this._api.deriveBits({
      name: "HKDF",
      hash: this.algHash.hash,
      salt: $e(t),
      info: $e(r)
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
class nm extends T1 {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: tm.HkdfSha256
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
const Ia = (e) => typeof e == "object" && e !== null && typeof e.privateKey == "object" && typeof e.publicKey == "object";
function ja(e, t) {
  if (t <= 0)
    throw new Error("i2Osp: too small size");
  if (e >= 256 ** t)
    throw new Error("i2Osp: too large integer");
  const n = new Uint8Array(t);
  for (let r = 0; r < t && e; r++)
    n[t - (r + 1)] = e % 256, e = Math.floor(e / 256);
  return n;
}
function nc(e, t) {
  const n = new Uint8Array(e.length + t.length);
  return n.set(e, 0), n.set(t, e.length), n;
}
function Zh(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = atob(t), r = new Uint8Array(n.length);
  for (let i = 0; i < n.length; i++)
    r[i] = n.charCodeAt(i);
  return r;
}
async function O1() {
  if (typeof em < "u" && globalThis.crypto !== void 0)
    return globalThis.crypto;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => t1);
    return e;
  } catch {
    throw new Error("failed to load Crypto");
  }
}
function R1(e, t) {
  if (e.byteLength !== t.byteLength)
    throw new Error("xor: different length inputs");
  const n = new Uint8Array(e.byteLength);
  for (let r = 0; r < e.byteLength; r++)
    n[r] = e[r] ^ t[r];
  return n;
}
const B1 = /* @__PURE__ */ new Uint8Array([
  101,
  97,
  101,
  95,
  112,
  114,
  107
]), K1 = /* @__PURE__ */ new Uint8Array([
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
function $1(e, t, n) {
  const r = new Uint8Array(e.length + t.length + n.length);
  return r.set(e, 0), r.set(t, e.length), r.set(n, e.length + t.length), r;
}
class U1 {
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
    const i = new Uint8Array(C1);
    i.set(ja(this.id, 2), 3), this._kdf.init(i);
  }
  async serializePublicKey(t) {
    return await this._prim.serializePublicKey(t);
  }
  async deserializePublicKey(t) {
    return await this._prim.deserializePublicKey($e(t));
  }
  async serializePrivateKey(t) {
    return await this._prim.serializePrivateKey(t);
  }
  async deserializePrivateKey(t) {
    return await this._prim.deserializePrivateKey($e(t));
  }
  async importKey(t, n, r = !0) {
    return await this._prim.importKey(t, n, r);
  }
  async generateKeyPair() {
    return await this._prim.generateKeyPair();
  }
  async deriveKeyPair(t) {
    const n = $e(t);
    if (n.byteLength > ad)
      throw new Nn("Too long ikm");
    return await this._prim.deriveKeyPair(n);
  }
  async encap(t) {
    let n;
    t.ekm === void 0 ? n = await this.generateKeyPair() : Ia(t.ekm) ? n = t.ekm : n = await this.deriveKeyPair(t.ekm);
    const r = await this._prim.serializePublicKey(n.publicKey), i = await this._prim.serializePublicKey(t.recipientPublicKey);
    try {
      let o;
      if (t.senderKey === void 0)
        o = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey));
      else {
        const c = Ia(t.senderKey) ? t.senderKey.privateKey : t.senderKey, d = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey)), l = new Uint8Array(await this._prim.dh(c, t.recipientPublicKey));
        o = nc(d, l);
      }
      let a;
      if (t.senderKey === void 0)
        a = nc(new Uint8Array(r), new Uint8Array(i));
      else {
        const c = Ia(t.senderKey) ? t.senderKey.publicKey : await this._prim.derivePublicKey(t.senderKey), d = await this._prim.serializePublicKey(c);
        a = $1(new Uint8Array(r), new Uint8Array(i), new Uint8Array(d));
      }
      const s = await this._generateSharedSecret(o, a);
      return {
        enc: r,
        sharedSecret: s
      };
    } catch (o) {
      throw new m1(o);
    }
  }
  async decap(t) {
    const n = $e(t.enc), r = await this._prim.deserializePublicKey(n), i = Ia(t.recipientKey) ? t.recipientKey.privateKey : t.recipientKey, o = Ia(t.recipientKey) ? t.recipientKey.publicKey : await this._prim.derivePublicKey(t.recipientKey), a = await this._prim.serializePublicKey(o);
    try {
      let s;
      if (t.senderPublicKey === void 0)
        s = new Uint8Array(await this._prim.dh(i, r));
      else {
        const d = new Uint8Array(await this._prim.dh(i, r)), l = new Uint8Array(await this._prim.dh(i, t.senderPublicKey));
        s = nc(d, l);
      }
      let c;
      if (t.senderPublicKey === void 0)
        c = nc(new Uint8Array(n), new Uint8Array(a));
      else {
        const d = await this._prim.serializePublicKey(t.senderPublicKey);
        c = new Uint8Array(n.byteLength + a.byteLength + d.byteLength), c.set(new Uint8Array(n), 0), c.set(new Uint8Array(a), n.byteLength), c.set(new Uint8Array(d), n.byteLength + a.byteLength);
      }
      return await this._generateSharedSecret(s, c);
    } catch (s) {
      throw new b1(s);
    }
  }
  async _generateSharedSecret(t, n) {
    const r = this._kdf.buildLabeledIkm(B1, t), i = this._kdf.buildLabeledInfo(K1, n, this.secretSize);
    return await this._kdf.extractAndExpand(Ot, r, i, this.secretSize);
  }
}
const rc = ["deriveBits"], z1 = /* @__PURE__ */ new Uint8Array([
  100,
  107,
  112,
  95,
  112,
  114,
  107
]), H1 = /* @__PURE__ */ new Uint8Array([115, 107]);
class bo {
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
class L1 {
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
      return Promise.reject(new Mc(n));
    }
  }
  async deserializePublicKey(t) {
    try {
      return await this._importRawKey($e(t), !0);
    } catch (n) {
      throw new ec(n);
    }
  }
  serializePrivateKey(t) {
    try {
      return Promise.resolve(t.key.buffer);
    } catch (n) {
      return Promise.reject(new Mc(n));
    }
  }
  async deserializePrivateKey(t) {
    try {
      return await this._importRawKey($e(t), !1);
    } catch (n) {
      throw new ec(n);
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
      throw new ec(i);
    }
  }
  async generateKeyPair() {
    try {
      const t = await this._curve.utils.randomSecretKey(), n = new bo(this._algName, t, "private", rc);
      return { publicKey: await this.derivePublicKey(n), privateKey: n };
    } catch (t) {
      throw new jf(t);
    }
  }
  async deriveKeyPair(t) {
    try {
      const n = $e(t), r = await this._hkdf.labeledExtract(Ot.buffer, z1, new Uint8Array(n)), i = await this._hkdf.labeledExpand(r, H1, Ot, this._nSk), o = new bo(this._algName, new Uint8Array(i), "private", rc);
      return {
        privateKey: o,
        publicKey: await this.derivePublicKey(o)
      };
    } catch (n) {
      throw new S1(n);
    }
  }
  derivePublicKey(t) {
    try {
      const n = this._curve.getPublicKey(t.key);
      return Promise.resolve(new bo(this._algName, n, "public"));
    } catch (n) {
      return Promise.reject(new ec(n));
    }
  }
  dh(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t.key, n.key).buffer);
    } catch (r) {
      return Promise.reject(new Mc(r));
    }
  }
  _importRawKey(t, n) {
    return new Promise((r, i) => {
      n && t.byteLength !== this._nPk && i(new Error("Invalid length of the key")), !n && t.byteLength !== this._nSk && i(new Error("Invalid length of the key")), r(new bo(this._algName, new Uint8Array(t), n ? "public" : "private", n ? [] : rc));
    });
  }
  _importJWK(t, n) {
    return new Promise((r, i) => {
      t.kty !== "OKP" && i(new Error(`Invalid kty: ${t.kty}`)), t.crv !== this._algName && i(new Error(`Invalid crv: ${t.crv}`)), n ? (typeof t.d < "u" && i(new Error("Invalid key: `d` should not be set")), typeof t.x != "string" && i(new Error("Invalid key: `x` not found")), r(new bo(this._algName, Zh(t.x), "public"))) : (typeof t.d != "string" && i(new Error("Invalid key: `d` not found")), r(new bo(this._algName, Zh(t.d), "private", rc)));
    });
  }
}
const M1 = ["encrypt", "decrypt"];
function N1(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function as(e, t = "") {
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new Error(`${n}expected integer >0, got ${e}`);
  }
}
function Sr(e, t, n = "") {
  const r = N1(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const a = n && `"${n}" `, s = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(a + "expected Uint8Array" + s + ", got " + c);
  }
  return e;
}
function sd(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function D1(e, t) {
  Sr(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new Error('"digestInto() output" expected to be of length >=' + n);
}
function F1(e) {
  if (typeof e == "bigint") {
    if (!Dc(e))
      throw new Error("positive bigint expected, got " + e);
  } else
    as(e);
  return e;
}
function cd(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
const j1 = /* @__PURE__ */ new Uint32Array([287454020]), V1 = /* @__PURE__ */ new Uint8Array(j1.buffer);
V1[0];
function Hl(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Un(e, t) {
  return e << 32 - t | e >>> t;
}
const rm = /* @ts-ignore: to use toHex */ typeof Uint8Array.from([]).toHex == "function" && // @ts-ignore: to use fromHex
typeof Uint8Array.fromHex == "function", W1 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0")), q1 = [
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
function G1(e) {
  if (Sr(e), rm)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += W1[e[n]];
  return t;
}
const ur = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function Bu(e) {
  if (e >= ur._0 && e <= ur._9)
    return e - ur._0;
  if (e >= ur.A && e <= ur.F)
    return e - (ur.A - 10);
  if (e >= ur.a && e <= ur.f)
    return e - (ur.a - 10);
}
function Z1(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (rm)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const a = Bu(e.charCodeAt(o)), s = Bu(e.charCodeAt(o + 1));
    if (a === void 0 || s === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = a * 16 + s;
  }
  return r;
}
function Y1(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  let t = Dn;
  for (let n = 0; n < e.length; n++) {
    const r = Bu(e.charCodeAt(n));
    if (r === void 0)
      throw new Error('hex string expected, got non-hex character "' + e[n] + '" at index ' + n);
    t = t << 4n | q1[r];
  }
  return t;
}
function X1(e) {
  as(e, "numberToBigint");
  let t = e, n = Dn, r = 1n;
  for (; t > 0; )
    t % 2 === 1 && (n += r), t = Math.floor(t / 2), r <<= 1n;
  return n;
}
function Yh(e) {
  return Y1(G1(Ku(Sr(e)).reverse()));
}
function J1(e, t) {
  as(t), e = F1(e);
  const n = Z1(e.toString(16).padStart(t * 2, "0"));
  if (n.length !== t)
    throw new Error("number too large");
  return n;
}
function Q1(e, t) {
  return J1(e, t).reverse();
}
function Ku(e) {
  return Uint8Array.from(e);
}
function Dc(e) {
  return typeof e == "bigint" && Dn <= e;
}
function e2(e, t, n) {
  return Dc(e) && Dc(t) && Dc(n) && t <= e && e < n;
}
function Xh(e, t, n, r) {
  if (!e2(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function t2(e, t = {}, n = {}) {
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
async function n2(e = 32) {
  const t = await O1(), n = new Uint8Array(e);
  return t.getRandomValues(n), n;
}
function r2(e) {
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
function i2(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash must wrapped by utils.createHasher");
  as(e.outputLen), as(e.blockLen);
}
function o2(e, t = {}) {
  const n = (o, a) => e(a).update(o).digest(), r = e(void 0), i = Object.assign(n, {
    outputLen: r.outputLen,
    blockLen: r.blockLen,
    create: (o) => e(o),
    ...t
  });
  return Object.freeze(i);
}
let im = class {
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
    }), i2(t), Sr(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), cd(i);
  }
  update(t) {
    return sd(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    sd(this), Sr(t, this.outputLen, "output"), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const om = (e, t, n) => new im(e, t).update(n).digest();
om.create = (e, t) => new im(e, t);
function a2(e, t, n) {
  return e & t ^ ~e & n;
}
function s2(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let c2 = class {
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
    }), this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Hl(this.buffer);
  }
  update(t) {
    sd(this), Sr(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = Hl(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    sd(this), D1(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, cd(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, X1(this.length * 8), o), this.process(r, 0);
    const s = Hl(t), c = this.outputLen;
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
]), d2 = /* @__PURE__ */ Uint32Array.from([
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
let l2 = class extends c2 {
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
      Hr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Hr[u - 15], p = Hr[u - 2], y = Un(f, 7) ^ Un(f, 18) ^ f >>> 3, w = Un(p, 17) ^ Un(p, 19) ^ p >>> 10;
      Hr[u] = w + Hr[u - 7] + y + Hr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Un(s, 6) ^ Un(s, 11) ^ Un(s, 25), p = l + f + a2(s, c, d) + d2[u] + Hr[u] | 0, w = (Un(r, 2) ^ Un(r, 13) ^ Un(r, 22)) + s2(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    cd(Hr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), cd(this.buffer);
  }
}, u2 = class extends l2 {
  constructor() {
    super(32), Object.defineProperty(this, "A", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: zr[0] | 0
    }), Object.defineProperty(this, "B", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: zr[1] | 0
    }), Object.defineProperty(this, "C", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: zr[2] | 0
    }), Object.defineProperty(this, "D", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: zr[3] | 0
    }), Object.defineProperty(this, "E", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: zr[4] | 0
    }), Object.defineProperty(this, "F", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: zr[5] | 0
    }), Object.defineProperty(this, "G", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: zr[6] | 0
    }), Object.defineProperty(this, "H", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: zr[7] | 0
    });
  }
};
const f2 = /* @__PURE__ */ o2(
  () => new u2(),
  /* @__PURE__ */ r2(1)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function am(e, t) {
  const n = e % t;
  return n >= Dn ? n : t + n;
}
function gn(e, t, n) {
  let r = e;
  for (; t-- > Dn; )
    r *= r, r %= n;
  return r;
}
function p2(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function h2(e) {
  return t2(e, {
    adjustScalarBytes: "function",
    powPminus2: "function"
  }), Object.freeze({ ...e });
}
function y2(e) {
  const t = h2(e), { P: n, type: r, adjustScalarBytes: i, powPminus2: o, randomBytes: a } = t, s = r === "x25519";
  if (!s && r !== "x448")
    throw new Error("invalid type");
  const c = a || n2, d = s ? 255n : 448n, l = s ? 32 : 56, u = s ? 9n : 5n, f = s ? 121665n : 39081n, p = s ? tc ** 254n : tc ** 447n, y = s ? 8n * tc ** 251n - mo : 4n * tc ** 445n - mo, w = p + y + mo, g = (_) => am(_, n), b = v(u);
  function v(_) {
    return Q1(g(_), l);
  }
  function x(_) {
    const S = Ku(Sr(_, l, "uCoordinate"));
    return s && (S[31] &= 127), g(Yh(S));
  }
  function m(_) {
    return Yh(i(Ku(Sr(_, l, "scalar"))));
  }
  function k(_, S) {
    const C = F(x(S), m(_));
    if (C === Dn)
      throw new Error("invalid private or public key received");
    return v(C);
  }
  function O(_) {
    return k(_, b);
  }
  const B = O, K = k;
  function T(_, S, C) {
    const z = g(_ * (S - C));
    return S = g(S - z), C = g(C + z), { x_2: S, x_3: C };
  }
  function F(_, S) {
    Xh("u", _, Dn, n), Xh("scalar", S, p, w);
    const C = S, z = _;
    let P = mo, A = Dn, R = _, $ = mo, L = Dn;
    for (let j = d - 1n; j >= Dn; j--) {
      const M = C >> j & mo;
      L ^= M, { x_2: P, x_3: R } = T(L, P, R), { x_2: A, x_3: $ } = T(L, A, $), L = M;
      const D = P + A, H = g(D * D), U = P - A, N = g(U * U), V = H - N, Y = R + $, X = R - $, Q = g(X * D), de = g(Y * U), re = Q + de, Ve = Q - de;
      R = g(re * re), $ = g(z * g(Ve * Ve)), P = g(H * N), A = g(V * (H + g(f * V)));
    }
    ({ x_2: P, x_3: R } = T(L, P, R)), { x_2: A, x_3: $ } = T(L, A, $);
    const Z = o(A);
    return g(P * Z);
  }
  const q = {
    secretKey: l,
    publicKey: l,
    seed: l
  }, I = async (_) => (_ === void 0 && (_ = await c(l)), Sr(_, q.seed, "seed"), _), E = { randomSecretKey: I };
  return Object.freeze({
    keygen: p2(I, B),
    getSharedSecret: K,
    getPublicKey: B,
    scalarMult: k,
    scalarMultBase: O,
    utils: E,
    GuBytes: b.slice(),
    lengths: q
  });
}
class w2 extends Vf {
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
    }), this._rawKey = $e(t);
  }
  async seal(t, n, r) {
    await this._setupKey();
    const i = {
      name: "AES-GCM",
      iv: $e(t),
      additionalData: $e(r)
    };
    return await this._api.encrypt(i, this._key, $e(n));
  }
  async open(t, n, r) {
    await this._setupKey();
    const i = {
      name: "AES-GCM",
      iv: $e(t),
      additionalData: $e(r)
    };
    return await this._api.decrypt(i, this._key, $e(n));
  }
  async _setupKey() {
    if (this._key !== void 0)
      return;
    await this._setup();
    const t = await this._importKey(this._rawKey);
    new Uint8Array(this._rawKey).fill(0), this._key = t;
  }
  async _importKey(t) {
    return await this._api.importKey("raw", t, { name: "AES-GCM" }, !0, M1);
  }
}
class g2 {
  constructor() {
    Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Wf.Aes128Gcm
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
    return new w2(t);
  }
}
class m2 extends g2 {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Wf.Aes256Gcm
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
function Jh() {
  return new Promise((e, t) => {
    t(new jf("Not supported"));
  });
}
const b2 = new Uint8Array([115, 101, 99]);
class qf {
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
    return await Jh();
  }
  async open(t, n) {
    return await Jh();
  }
  async export(t, n) {
    const r = $e(t);
    if (r.byteLength > ad)
      throw new Nn("Too long exporter context");
    try {
      return await this._kdf.labeledExpand(this.exporterSecret, b2, new Uint8Array(r), n);
    } catch (i) {
      throw new v1(i);
    }
  }
}
class v2 extends qf {
}
class k2 extends qf {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), this.enc = i;
  }
}
class sm extends qf {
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
    const n = ja(t.seq, t.baseNonce.byteLength);
    return R1(t.baseNonce, n).buffer;
  }
  incrementSeq(t) {
    if (t.seq > Number.MAX_SAFE_INTEGER)
      throw new _1("Message limit reached");
    t.seq += 1;
  }
}
var x2 = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, _2 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Fc;
class cm {
  constructor() {
    Fc.set(this, Promise.resolve());
  }
  async lock() {
    let t;
    const n = new Promise((i) => {
      t = i;
    }), r = x2(this, Fc, "f");
    return _2(this, Fc, n, "f"), await r, t;
  }
}
Fc = /* @__PURE__ */ new WeakMap();
var Qh = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, S2 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Ua;
class A2 extends sm {
  constructor() {
    super(...arguments), Ua.set(this, void 0);
  }
  async open(t, n = Ot.buffer) {
    S2(this, Ua, Qh(this, Ua, "f") ?? new cm(), "f");
    const r = await Qh(this, Ua, "f").lock();
    let i;
    try {
      i = await this._ctx.key.open(this.computeNonce(this._ctx), $e(t), $e(n));
    } catch (o) {
      throw new x1(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
Ua = /* @__PURE__ */ new WeakMap();
var ey = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, E2 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, za;
class I2 extends sm {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), za.set(this, void 0), this.enc = i;
  }
  async seal(t, n = Ot.buffer) {
    E2(this, za, ey(this, za, "f") ?? new cm(), "f");
    const r = await ey(this, za, "f").lock();
    let i;
    try {
      i = await this._ctx.key.seal(this.computeNonce(this._ctx), $e(t), $e(n));
    } catch (o) {
      throw new k1(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
za = /* @__PURE__ */ new WeakMap();
const P2 = new Uint8Array([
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
]), C2 = new Uint8Array([101, 120, 112]), T2 = new Uint8Array([
  105,
  110,
  102,
  111,
  95,
  104,
  97,
  115,
  104
]), O2 = new Uint8Array([107, 101, 121]), R2 = new Uint8Array([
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
]), B2 = new Uint8Array([115, 101, 99, 114, 101, 116]), K2 = new Uint8Array([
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
class $2 extends Vf {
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
    this._aead = t.aead, this._suiteId = new Uint8Array(K2), this._suiteId.set(ja(this._kem.id, 2), 4), this._suiteId.set(ja(this._kdf.id, 2), 6), this._suiteId.set(ja(this._aead.id, 2), 8), this._kdf.init(this._suiteId);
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
    return t.psk !== void 0 ? r = t.senderKey !== void 0 ? Ur.AuthPsk : Ur.Psk : r = t.senderKey !== void 0 ? Ur.Auth : Ur.Base, await this._keyScheduleS(r, n.sharedSecret, n.enc, t);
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
    return t.psk !== void 0 ? r = t.senderPublicKey !== void 0 ? Ur.AuthPsk : Ur.Psk : r = t.senderPublicKey !== void 0 ? Ur.Auth : Ur.Base, await this._keyScheduleR(r, n, t);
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
    const i = r.psk === void 0 ? Ot : Nc(r.psk.id), o = await this._kdf.labeledExtract(Ot, R2, i), a = r.info === void 0 ? Ot : Nc(r.info), s = await this._kdf.labeledExtract(Ot, T2, a), c = new Uint8Array(1 + o.byteLength + s.byteLength);
    c.set(new Uint8Array([t]), 0), c.set(new Uint8Array(o), 1), c.set(new Uint8Array(s), 1 + o.byteLength);
    const d = r.psk === void 0 ? Ot : Nc(r.psk.key), l = this._kdf.buildLabeledIkm(B2, d), u = this._kdf.buildLabeledInfo(C2, c, this._kdf.hashSize), f = await this._kdf.extractAndExpand(n, l, u, this._kdf.hashSize);
    if (this._aead.id === Wf.ExportOnly)
      return { aead: this._aead, exporterSecret: f };
    const p = this._kdf.buildLabeledInfo(O2, c, this._aead.keySize), y = await this._kdf.extractAndExpand(n, l, p, this._aead.keySize), w = this._kdf.buildLabeledInfo(P2, c, this._aead.nonceSize), g = await this._kdf.extractAndExpand(n, l, w, this._aead.nonceSize);
    return {
      aead: this._aead,
      exporterSecret: f,
      key: y,
      baseNonce: new Uint8Array(g),
      seq: 0
    };
  }
  async _keyScheduleS(t, n, r, i) {
    const o = await this._keySchedule(t, n, i);
    return o.key === void 0 ? new k2(this._api, this._kdf, o.exporterSecret, r) : new I2(this._api, this._kdf, o, r);
  }
  async _keyScheduleR(t, n, r) {
    const i = await this._keySchedule(t, n, r);
    return i.key === void 0 ? new v2(this._api, this._kdf, i.exporterSecret) : new A2(this._api, this._kdf, i);
  }
  _validateInputLength(t) {
    if (t.info !== void 0 && t.info.byteLength > P1)
      throw new Nn("Too long info");
    if (t.psk !== void 0) {
      if (t.psk.key.byteLength < qh)
        throw new Nn(`PSK must have at least ${qh} bytes`);
      if (t.psk.key.byteLength > ad)
        throw new Nn("Too long psk.key");
      if (t.psk.id.byteLength > ad)
        throw new Nn("Too long psk.id");
    }
  }
}
class U2 extends $2 {
}
let z2 = class extends nm {
};
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const H2 = 1n, ty = 2n, L2 = 3n, M2 = 5n, dm = 0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffedn;
function N2(e) {
  const t = 10n, n = 20n, r = 40n, i = 80n, o = dm, s = e * e % o * e % o, c = gn(s, ty, o) * s % o, d = gn(c, H2, o) * e % o, l = gn(d, M2, o) * d % o, u = gn(l, t, o) * l % o, f = gn(u, n, o) * u % o, p = gn(f, r, o) * f % o, y = gn(p, i, o) * p % o, w = gn(y, i, o) * p % o, g = gn(w, t, o) * l % o;
  return { pow_p_5_8: gn(g, ty, o) * e % o, b2: s };
}
function D2(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const F2 = /* @__PURE__ */ (() => {
  const e = dm;
  return y2({
    P: e,
    type: "x25519",
    powPminus2: (t) => {
      const { pow_p_5_8: n, b2: r } = N2(t);
      return am(gn(n, L2, e) * r, e);
    },
    adjustScalarBytes: D2
  });
})();
class j2 extends nm {
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : $e(t), i = $e(n);
    if (r.byteLength !== this.hashSize)
      return om(f2, new Uint8Array(r), new Uint8Array(i)).buffer;
    const o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
}
class V2 extends L1 {
  constructor(t) {
    super("X25519", 32, F2, t);
  }
  derive(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t, n));
    } catch (r) {
      return Promise.reject(new Mc(r));
    }
  }
}
class W2 extends U1 {
  constructor() {
    const t = new j2();
    super(Wh.DhkemX25519HkdfSha256, new V2(t), t), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Wh.DhkemX25519HkdfSha256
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
function q2(e, t, n) {
  return e & t ^ ~e & n;
}
function G2(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Gf = class {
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
    this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = zl(this.buffer);
  }
  update(t) {
    Go(this), nr(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = zl(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    Go(this), Bf(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, rr(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const s = zl(t), c = this.outputLen;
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
const Lr = /* @__PURE__ */ Uint32Array.from([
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
]), ic = /* @__PURE__ */ BigInt(2 ** 32 - 1), ny = /* @__PURE__ */ BigInt(32);
function Z2(e, t = !1) {
  return t ? { h: Number(e & ic), l: Number(e >> ny & ic) } : { h: Number(e >> ny & ic) | 0, l: Number(e & ic) | 0 };
}
function lm(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: a, l: s } = Z2(e[o], t);
    [r[o], i[o]] = [a, s];
  }
  return [r, i];
}
const ry = (e, t, n) => e >>> n, iy = (e, t, n) => e << 32 - n | t >>> n, vo = (e, t, n) => e >>> n | t << 32 - n, ko = (e, t, n) => e << 32 - n | t >>> n, oc = (e, t, n) => e << 64 - n | t >>> n - 32, ac = (e, t, n) => e >>> n - 32 | t << 64 - n, Y2 = (e, t, n) => e << n | t >>> 32 - n, X2 = (e, t, n) => t << n | e >>> 32 - n, J2 = (e, t, n) => t << n - 32 | e >>> 64 - n, Q2 = (e, t, n) => e << n - 32 | t >>> 64 - n;
function fr(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const e_ = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), t_ = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, n_ = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), r_ = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, i_ = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), o_ = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, a_ = /* @__PURE__ */ Uint32Array.from([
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
]), Mr = /* @__PURE__ */ new Uint32Array(64);
class s_ extends Gf {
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
      Mr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Mr[u - 15], p = Mr[u - 2], y = $n(f, 7) ^ $n(f, 18) ^ f >>> 3, w = $n(p, 17) ^ $n(p, 19) ^ p >>> 10;
      Mr[u] = w + Mr[u - 7] + y + Mr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = $n(s, 6) ^ $n(s, 11) ^ $n(s, 25), p = l + f + q2(s, c, d) + a_[u] + Mr[u] | 0, w = ($n(r, 2) ^ $n(r, 13) ^ $n(r, 22)) + G2(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    rr(Mr);
  }
  destroy() {
    this.destroyed = !0, this.set(0, 0, 0, 0, 0, 0, 0, 0), rr(this.buffer);
  }
}
class c_ extends s_ {
  // We cannot use array here since array allows indexing by variable
  // which means optimizer/compiler cannot use registers.
  A = Lr[0] | 0;
  B = Lr[1] | 0;
  C = Lr[2] | 0;
  D = Lr[3] | 0;
  E = Lr[4] | 0;
  F = Lr[5] | 0;
  G = Lr[6] | 0;
  H = Lr[7] | 0;
  constructor() {
    super(32);
  }
}
const um = lm([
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
].map((e) => BigInt(e))), d_ = um[0], l_ = um[1], Nr = /* @__PURE__ */ new Uint32Array(80), Dr = /* @__PURE__ */ new Uint32Array(80);
class u_ extends Gf {
  constructor(t) {
    super(128, t, 16, !1);
  }
  // prettier-ignore
  get() {
    const { Ah: t, Al: n, Bh: r, Bl: i, Ch: o, Cl: a, Dh: s, Dl: c, Eh: d, El: l, Fh: u, Fl: f, Gh: p, Gl: y, Hh: w, Hl: g } = this;
    return [t, n, r, i, o, a, s, c, d, l, u, f, p, y, w, g];
  }
  // prettier-ignore
  set(t, n, r, i, o, a, s, c, d, l, u, f, p, y, w, g) {
    this.Ah = t | 0, this.Al = n | 0, this.Bh = r | 0, this.Bl = i | 0, this.Ch = o | 0, this.Cl = a | 0, this.Dh = s | 0, this.Dl = c | 0, this.Eh = d | 0, this.El = l | 0, this.Fh = u | 0, this.Fl = f | 0, this.Gh = p | 0, this.Gl = y | 0, this.Hh = w | 0, this.Hl = g | 0;
  }
  process(t, n) {
    for (let x = 0; x < 16; x++, n += 4)
      Nr[x] = t.getUint32(n), Dr[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const m = Nr[x - 15] | 0, k = Dr[x - 15] | 0, O = vo(m, k, 1) ^ vo(m, k, 8) ^ ry(m, k, 7), B = ko(m, k, 1) ^ ko(m, k, 8) ^ iy(m, k, 7), K = Nr[x - 2] | 0, T = Dr[x - 2] | 0, F = vo(K, T, 19) ^ oc(K, T, 61) ^ ry(K, T, 6), q = ko(K, T, 19) ^ ac(K, T, 61) ^ iy(K, T, 6), I = n_(B, q, Dr[x - 7], Dr[x - 16]), E = r_(I, O, F, Nr[x - 7], Nr[x - 16]);
      Nr[x] = E | 0, Dr[x] = I | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: a, Ch: s, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: y, Gh: w, Gl: g, Hh: b, Hl: v } = this;
    for (let x = 0; x < 80; x++) {
      const m = vo(u, f, 14) ^ vo(u, f, 18) ^ oc(u, f, 41), k = ko(u, f, 14) ^ ko(u, f, 18) ^ ac(u, f, 41), O = u & p ^ ~u & w, B = f & y ^ ~f & g, K = i_(v, k, B, l_[x], Dr[x]), T = o_(K, b, m, O, d_[x], Nr[x]), F = K | 0, q = vo(r, i, 28) ^ oc(r, i, 34) ^ oc(r, i, 39), I = ko(r, i, 28) ^ ac(r, i, 34) ^ ac(r, i, 39), E = r & o ^ r & s ^ o & s, _ = i & a ^ i & c ^ a & c;
      b = w | 0, v = g | 0, w = p | 0, g = y | 0, p = u | 0, y = f | 0, { h: u, l: f } = fr(d | 0, l | 0, T | 0, F | 0), d = s | 0, l = c | 0, s = o | 0, c = a | 0, o = r | 0, a = i | 0;
      const S = e_(F, I, _);
      r = t_(S, T, q, E), i = S | 0;
    }
    ({ h: r, l: i } = fr(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: a } = fr(this.Bh | 0, this.Bl | 0, o | 0, a | 0), { h: s, l: c } = fr(this.Ch | 0, this.Cl | 0, s | 0, c | 0), { h: d, l } = fr(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = fr(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: y } = fr(this.Fh | 0, this.Fl | 0, p | 0, y | 0), { h: w, l: g } = fr(this.Gh | 0, this.Gl | 0, w | 0, g | 0), { h: b, l: v } = fr(this.Hh | 0, this.Hl | 0, b | 0, v | 0), this.set(r, i, o, a, s, c, d, l, u, f, p, y, w, g, b, v);
  }
  roundClean() {
    rr(Nr, Dr);
  }
  destroy() {
    this.destroyed = !0, rr(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
class f_ extends u_ {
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
const ue = /* @__PURE__ */ tl(
  () => new c_(),
  /* @__PURE__ */ Gg(1)
), $u = /* @__PURE__ */ tl(
  () => new f_(),
  /* @__PURE__ */ Gg(3)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Pt = /* @__PURE__ */ BigInt(0), tt = /* @__PURE__ */ BigInt(1), $i = /* @__PURE__ */ BigInt(2), fm = /* @__PURE__ */ BigInt(3), pm = /* @__PURE__ */ BigInt(4), hm = /* @__PURE__ */ BigInt(5), p_ = /* @__PURE__ */ BigInt(7), ym = /* @__PURE__ */ BigInt(8), h_ = /* @__PURE__ */ BigInt(9), wm = /* @__PURE__ */ BigInt(16);
function it(e, t) {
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
function oy(e, t) {
  if (e === Pt)
    throw new Error("invert: expected non-zero number");
  if (t <= Pt)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = it(e, t), r = t, i = Pt, o = tt;
  for (; n !== Pt; ) {
    const s = r / n, c = r - n * s, d = i - o * s;
    r = n, n = c, i = o, o = d;
  }
  if (r !== tt)
    throw new Error("invert: does not exist");
  return it(i, t);
}
function Zf(e, t, n) {
  const r = e;
  if (!r.eql(r.sqr(t), n))
    throw new Error("Cannot find square root");
}
function gm(e, t) {
  const n = e, r = (n.ORDER + tt) / pm, i = n.pow(t, r);
  return Zf(n, i, t), i;
}
function y_(e, t) {
  const n = e, r = (n.ORDER - hm) / ym, i = n.mul(t, $i), o = n.pow(i, r), a = n.mul(t, o), s = n.mul(n.mul(a, $i), o), c = n.mul(a, n.sub(s, n.ONE));
  return Zf(n, c, t), c;
}
function w_(e) {
  const t = rl(e), n = mm(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), a = (e + p_) / wm;
  return ((s, c) => {
    const d = s;
    let l = d.pow(c, a), u = d.mul(l, r);
    const f = d.mul(l, i), p = d.mul(l, o), y = d.eql(d.sqr(u), c), w = d.eql(d.sqr(f), c);
    l = d.cmov(l, u, y), u = d.cmov(p, f, w);
    const g = d.eql(d.sqr(u), c), b = d.cmov(l, u, g);
    return Zf(d, b, c), b;
  });
}
function mm(e) {
  if (e < fm)
    throw new Error("sqrt is not defined for small field");
  let t = e - tt, n = 0;
  for (; t % $i === Pt; )
    t /= $i, n++;
  let r = $i;
  const i = rl(e);
  for (; ay(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return gm;
  let o = i.pow(r, t);
  const a = (t + tt) / $i;
  return function(c, d) {
    const l = c;
    if (l.is0(d))
      return d;
    if (ay(l, d) !== 1)
      throw new Error("Cannot find square root");
    let u = n, f = l.mul(l.ONE, o), p = l.pow(d, t), y = l.pow(d, a);
    for (; !l.eql(p, l.ONE); ) {
      if (l.is0(p))
        return l.ZERO;
      let w = 1, g = l.sqr(p);
      for (; !l.eql(g, l.ONE); )
        if (w++, g = l.sqr(g), w === u)
          throw new Error("Cannot find square root");
      const b = tt << BigInt(u - w - 1), v = l.pow(f, b);
      u = w, f = l.sqr(v), p = l.mul(p, f), y = l.mul(y, v);
    }
    return y;
  };
}
function g_(e) {
  return e % pm === fm ? gm : e % ym === hm ? y_ : e % wm === h_ ? w_(e) : mm(e);
}
const Ti = (e, t) => (it(e, t) & tt) === tt, m_ = [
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
function b_(e) {
  const t = {
    ORDER: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = m_.reduce((r, i) => (r[i] = "function", r), t);
  if (wa(e, n), id(e.BYTES, "BYTES"), id(e.BITS, "BITS"), e.BYTES < 1 || e.BITS < 1)
    throw new Error("invalid field: expected BYTES/BITS > 0");
  if (e.ORDER <= tt)
    throw new Error("invalid field: expected ORDER > 1, got " + e.ORDER);
  return e;
}
function v_(e, t, n) {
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
function bm(e, t, n = !1) {
  const r = e, i = new Array(t.length).fill(n ? r.ZERO : void 0), o = t.reduce((s, c, d) => r.is0(c) ? s : (i[d] = s, r.mul(s, c)), r.ONE), a = r.inv(o);
  return t.reduceRight((s, c, d) => r.is0(c) ? s : (i[d] = r.mul(s, i[d]), r.mul(s, c)), a), i;
}
function ay(e, t) {
  const n = e, r = (n.ORDER - tt) / $i, i = n.pow(t, r), o = n.eql(i, n.ONE), a = n.eql(i, n.ZERO), s = n.eql(i, n.neg(n.ONE));
  if (!o && !a && !s)
    throw new Error("invalid Legendre symbol result");
  return o ? 1 : a ? 0 : -1;
}
function k_(e, t) {
  if (t !== void 0 && Zg(t), e <= Pt)
    throw new Error("invalid n length: expected positive n, got " + e);
  if (t !== void 0 && t < 1)
    throw new Error("invalid n length: expected positive bit length, got " + t);
  const n = Nf(e);
  if (t !== void 0 && t < n)
    throw new Error(`invalid n length: expected bit length (${n}) >= n.length (${t})`);
  const r = t !== void 0 ? t : n, i = Math.ceil(r / 8);
  return { nBitLength: r, nByteLength: i };
}
const sy = /* @__PURE__ */ new WeakMap();
class vm {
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
    const { nBitLength: i, nByteLength: o } = k_(t, r);
    if (o > 2048)
      throw new Error("invalid field: expected ORDER of <= 2048 bytes");
    this.ORDER = t, this.BITS = i, this.BYTES = o, Object.freeze(this);
  }
  create(t) {
    return it(t, this.ORDER);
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
    return it(-t, this.ORDER);
  }
  eql(t, n) {
    return t === n;
  }
  sqr(t) {
    return it(t * t, this.ORDER);
  }
  add(t, n) {
    return it(t + n, this.ORDER);
  }
  sub(t, n) {
    return it(t - n, this.ORDER);
  }
  mul(t, n) {
    return it(t * n, this.ORDER);
  }
  pow(t, n) {
    return v_(this, t, n);
  }
  div(t, n) {
    return it(t * oy(n, this.ORDER), this.ORDER);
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
    return oy(t, this.ORDER);
  }
  sqrt(t) {
    let n = sy.get(this);
    return n || sy.set(this, n = g_(this.ORDER)), n(this, t);
  }
  toBytes(t) {
    return this.isLE ? Xg(t, this.BYTES) : Mf(t, this.BYTES);
  }
  fromBytes(t, n = !1) {
    Ae(t);
    const { _lengths: r, BYTES: i, isLE: o, ORDER: a, _mod: s } = this;
    if (r) {
      if (t.length < 1 || !r.includes(t.length) || t.length > i)
        throw new Error("Field.fromBytes: expected " + r + " bytes, got " + t.length);
      const d = new Uint8Array(i);
      d.set(t, o ? 0 : d.length - t.length), t = d;
    }
    if (t.length !== i)
      throw new Error("Field.fromBytes: expected " + i + " bytes, got " + t.length);
    let c = o ? Zo(t) : Us(t);
    if (s && (c = it(c, a)), !n && !this.isValid(c))
      throw new Error("invalid field element: outside of range 0..ORDER");
    return c;
  }
  // TODO: we don't need it here, move out to separate fn
  invertBatch(t) {
    return bm(this, t);
  }
  // We can't move this out because Fp6, Fp12 implement it
  // and it's unclear what to return in there.
  cmov(t, n, r) {
    return mi(r, "condition"), r ? n : t;
  }
}
Object.freeze(vm.prototype);
function rl(e, t = {}) {
  return new vm(e, t);
}
function km(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  if (e <= tt)
    throw new Error("field order must be greater than 1");
  const t = Nf(e - tt);
  return Math.ceil(t / 8);
}
function xm(e) {
  const t = km(e);
  return t + Math.ceil(t / 2);
}
function _m(e, t, n = !1) {
  Ae(e);
  const r = e.length, i = km(t), o = Math.max(xm(t), 16);
  if (r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const a = n ? Zo(e) : Us(e), s = it(a, t - tt) + tt;
  return n ? Xg(s, i) : Mf(s, i);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Yo = /* @__PURE__ */ BigInt(0), Ui = /* @__PURE__ */ BigInt(1);
function dd(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function Va(e, t) {
  const n = bm(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function Sm(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function Ll(e, t) {
  Sm(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = Df(e), a = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: a };
}
function cy(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: a } = n;
  let s = Number(e & i), c = e >> a;
  s > r && (s -= o, c += Ui);
  const d = t * r, l = d + Math.abs(s) - 1, u = s === 0, f = s < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
const Ml = /* @__PURE__ */ new WeakMap(), Am = /* @__PURE__ */ new WeakMap();
function Nl(e) {
  return Am.get(e) || 1;
}
function dy(e) {
  if (e !== Yo)
    throw new Error("invalid wNAF");
}
let Em = class {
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
    for (; n > Yo; )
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
   * @param point - Point instance
   * @param W - window size
   * @returns precomputed point tables flattened to a single array
   */
  precomputeWindow(t, n) {
    const { windows: r, windowSize: i } = Ll(n, this.bits), o = [];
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
    const a = Ll(t, this.bits);
    for (let s = 0; s < a.windows; s++) {
      const { nextN: c, offset: d, isZero: l, isNeg: u, isNegF: f, offsetF: p } = cy(r, s, a);
      r = c, l ? o = o.add(dd(f, n[p])) : i = i.add(dd(u, n[d]));
    }
    return dy(r), { p: i, f: o };
  }
  /**
   * Implements unsafe EC multiplication using precomputed tables
   * and w-ary non-adjacent form.
   * @param acc - accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = Ll(t, this.bits);
    for (let a = 0; a < o.windows && r !== Yo; a++) {
      const { nextN: s, offset: c, isZero: d, isNeg: l } = cy(r, a, o);
      if (r = s, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return dy(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = Ml.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), Ml.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = Nl(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = Nl(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    Sm(n, this.bits), Am.set(t, n), Ml.delete(t);
  }
  hasCache(t) {
    return Nl(t) !== 1;
  }
};
function x_(e, t, n, r) {
  let i = t, o = e.ZERO, a = e.ZERO;
  for (; n > Yo || r > Yo; )
    n & Ui && (o = o.add(i)), r & Ui && (a = a.add(i)), i = i.double(), n >>= Ui, r >>= Ui;
  return { p1: o, p2: a };
}
function ly(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return b_(t), t;
  } else
    return rl(e, { isLE: n });
}
function Im(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > Yo))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = ly(t.p, n.Fp, r), o = ly(t.n, n.Fn, r), s = ["Gx", "Gy", "a", e === "weierstrass" ? "b" : "d"];
  for (const c of s)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
function Yf(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Fr = /* @__PURE__ */ BigInt(0), ft = /* @__PURE__ */ BigInt(1), Dl = /* @__PURE__ */ BigInt(2), __ = /* @__PURE__ */ BigInt(8);
function S_(e, t, n, r) {
  const i = e.sqr(n), o = e.sqr(r), a = e.add(e.mul(t.a, i), o), s = e.add(e.ONE, e.mul(t.d, e.mul(i, o)));
  return e.eql(a, s);
}
function A_(e, t = {}) {
  const n = t, r = Im("edwards", e, n, n.FpFnLE), { Fp: i, Fn: o } = r;
  let a = r.CURVE;
  const { h: s } = a;
  wa(n, {}, { uvRatio: "function" });
  const c = Dl << BigInt(o.BYTES * 8) - ft, d = (w) => i.create(w), l = n.uvRatio === void 0 ? (w, g) => {
    try {
      return { isValid: !0, value: i.sqrt(i.div(w, g)) };
    } catch {
      return { isValid: !1, value: Fr };
    }
  } : n.uvRatio;
  if (!S_(i, a, a.Gx, a.Gy))
    throw new Error("bad curve params: generator point");
  function u(w, g, b = !1) {
    const v = b ? ft : Fr;
    return od("coordinate " + w, g, v, c), g;
  }
  function f(w) {
    if (!(w instanceof p))
      throw new Error("EdwardsPoint expected");
  }
  class p {
    // base / generator point
    static BASE = new p(a.Gx, a.Gy, ft, d(a.Gx * a.Gy));
    // zero / infinity / identity point
    static ZERO = new p(Fr, ft, ft, Fr);
    // 0, 1, 1, 0
    // math field
    static Fp = i;
    // scalar field
    static Fn = o;
    X;
    Y;
    Z;
    T;
    constructor(g, b, v, x) {
      this.X = u("x", g), this.Y = u("y", b), this.Z = u("z", v, !0), this.T = u("t", x), Object.freeze(this);
    }
    static CURVE() {
      return a;
    }
    /**
     * Create one extended Edwards point from affine coordinates.
     * Does NOT validate that the point is on-curve or torsion-free.
     * Use `.assertValidity()` on adversarial inputs.
     */
    static fromAffine(g) {
      if (g instanceof p)
        throw new Error("extended point not allowed");
      const { x: b, y: v } = g || {};
      return u("x", b), u("y", v), new p(b, v, ft, d(b * v));
    }
    // Uses algo from RFC8032 5.1.3.
    static fromBytes(g, b = !1) {
      const v = i.BYTES, { a: x, d: m } = a;
      g = Ru(Ae(g, v, "point")), mi(b, "zip215");
      const k = Ru(g), O = g[v - 1];
      k[v - 1] = O & -129;
      const B = Zo(k), K = b ? c : i.ORDER;
      od("point.y", B, Fr, K);
      const T = d(B * B), F = d(T - ft), q = d(m * T - x);
      let { isValid: I, value: E } = l(F, q);
      if (!I)
        throw new Error("bad point: invalid y coordinate");
      const _ = (E & ft) === ft, S = (O & 128) !== 0;
      if (!b && E === Fr && S)
        throw new Error("bad point: x=0 and x_0=1");
      return S !== _ && (E = d(-E)), p.fromAffine({ x: E, y: B });
    }
    static fromHex(g, b = !1) {
      return p.fromBytes(Qe(g), b);
    }
    get x() {
      return this.toAffine().x;
    }
    get y() {
      return this.toAffine().y;
    }
    precompute(g = 8, b = !0) {
      return y.createCache(this, g), b || this.multiply(Dl), this;
    }
    // Useful in fromAffine() - not for fromBytes(), which always created valid points.
    assertValidity() {
      const g = this, { a: b, d: v } = a;
      if (g.is0())
        throw new Error("bad point: ZERO");
      const { X: x, Y: m, Z: k, T: O } = g, B = d(x * x), K = d(m * m), T = d(k * k), F = d(T * T), q = d(B * b), I = d(T * d(q + K)), E = d(F + d(v * d(B * K)));
      if (I !== E)
        throw new Error("bad point: equation left != right (1)");
      const _ = d(x * m), S = d(k * O);
      if (_ !== S)
        throw new Error("bad point: equation left != right (2)");
    }
    // Compare one point to another.
    equals(g) {
      f(g);
      const { X: b, Y: v, Z: x } = this, { X: m, Y: k, Z: O } = g, B = d(b * O), K = d(m * x), T = d(v * O), F = d(k * x);
      return B === K && T === F;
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
      const { a: g } = a, { X: b, Y: v, Z: x } = this, m = d(b * b), k = d(v * v), O = d(Dl * d(x * x)), B = d(g * m), K = b + v, T = d(d(K * K) - m - k), F = B + k, q = F - O, I = B - k, E = d(T * q), _ = d(F * I), S = d(T * I), C = d(q * F);
      return new p(E, _, C, S);
    }
    // Fast algo for adding 2 Extended Points.
    // https://hyperelliptic.org/EFD/g1p/auto-twisted-extended.html#addition-add-2008-hwcd
    // Cost: 9M + 1*a + 1*d + 7add.
    add(g) {
      f(g);
      const { a: b, d: v } = a, { X: x, Y: m, Z: k, T: O } = this, { X: B, Y: K, Z: T, T: F } = g, q = d(x * B), I = d(m * K), E = d(O * v * F), _ = d(k * T), S = d((x + m) * (B + K) - q - I), C = _ - E, z = _ + E, P = d(I - b * q), A = d(S * C), R = d(z * P), $ = d(S * P), L = d(C * z);
      return new p(A, R, L, $);
    }
    subtract(g) {
      return f(g), this.add(g.negate());
    }
    // Constant-time multiplication.
    multiply(g) {
      if (!o.isValidNot0(g))
        throw new RangeError("invalid scalar: expected 1 <= sc < curve.n");
      const { p: b, f: v } = y.cached(this, g, (x) => Va(p, x));
      return Va(p, [b, v])[0];
    }
    // Non-constant-time multiplication. Uses double-and-add algorithm.
    // It's faster, but should only be used when you don't care about
    // an exposed private key e.g. sig verification.
    // Keeps the same subgroup-scalar contract: 0 is allowed for public-scalar callers, but
    // n and larger values are rejected instead of being reduced mod n to the identity point.
    multiplyUnsafe(g) {
      if (!o.isValid(g))
        throw new RangeError("invalid scalar: expected 0 <= sc < curve.n");
      return g === Fr ? p.ZERO : this.is0() || g === ft ? this : y.unsafe(this, g, (b) => Va(p, b));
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
    toAffine(g) {
      const b = this;
      let v = g;
      const { X: x, Y: m, Z: k } = b, O = b.is0();
      v == null && (v = O ? __ : i.inv(k));
      const B = d(x * v), K = d(m * v), T = i.mul(k, v);
      if (O)
        return { x: Fr, y: ft };
      if (T !== ft)
        throw new Error("invZ was invalid");
      return { x: B, y: K };
    }
    clearCofactor() {
      return s === ft ? this : this.multiplyUnsafe(s);
    }
    toBytes() {
      const { x: g, y: b } = this.toAffine(), v = i.toBytes(b);
      return v[v.length - 1] |= g & ft ? 128 : 0, v;
    }
    toHex() {
      return J(this.toBytes());
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const y = new Em(p, o.BITS);
  return o.BITS >= 8 && p.BASE.precompute(8), Object.freeze(p.prototype), Object.freeze(p), p;
}
class E_ {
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
    Nh();
  }
  static fromHex(t) {
    Nh();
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
function I_(e, t, n = {}) {
  if (typeof t != "function")
    throw new Error('"hash" function param is required');
  const r = t, i = n;
  wa(i, {}, {
    adjustScalarBytes: "function",
    randomBytes: "function",
    domain: "function",
    prehash: "function",
    zip215: "boolean",
    mapToCurve: "function"
  });
  const { prehash: o } = i, { BASE: a, Fp: s, Fn: c } = e, d = r.outputLen, l = 2 * s.BYTES;
  if (d !== void 0 && (id(d, "hash.outputLen"), d !== l))
    throw new Error(`hash.outputLen must be ${l}, got ${d}`);
  const u = i.randomBytes === void 0 ? Hf : i.randomBytes, f = i.adjustScalarBytes === void 0 ? (I) => I : i.adjustScalarBytes, p = i.domain === void 0 ? (I, E, _) => {
    if (mi(_, "phflag"), E.length || _)
      throw new Error("Contexts/pre-hash are not supported");
    return I;
  } : i.domain;
  function y(I) {
    return c.create(Zo(I));
  }
  function w(I) {
    const E = B.secretKey;
    Ae(I, B.secretKey, "secretKey");
    const _ = Ae(r(I), 2 * E, "hashedSecretKey"), S = f(_.slice(0, E)), C = _.slice(E, 2 * E), z = y(S);
    return { head: S, prefix: C, scalar: z };
  }
  function g(I) {
    const { head: E, prefix: _, scalar: S } = w(I), C = a.multiply(S), z = C.toBytes();
    return { head: E, prefix: _, scalar: S, point: C, pointBytes: z };
  }
  function b(I) {
    return g(I).pointBytes;
  }
  function v(I = Uint8Array.of(), ...E) {
    const _ = rn(...E);
    return y(r(p(_, Ae(I, void 0, "context"), !!o)));
  }
  function x(I, E, _ = {}) {
    I = Ae(I, void 0, "message"), o && (I = o(I));
    const { prefix: S, scalar: C, pointBytes: z } = g(E), P = v(_.context, S, I), A = a.multiply(P).toBytes(), R = v(_.context, A, z, I), $ = c.create(P + R * C);
    if (!c.isValid($))
      throw new Error("sign failed: invalid s");
    const L = rn(A, c.toBytes($));
    return Ae(L, B.signature, "result");
  }
  const m = {
    zip215: i.zip215
  };
  function k(I, E, _, S = m) {
    const { context: C } = S, z = S.zip215 === void 0 ? !!m.zip215 : S.zip215, P = B.signature;
    I = Ae(I, P, "signature"), E = Ae(E, void 0, "message"), _ = Ae(_, B.publicKey, "publicKey"), z !== void 0 && mi(z, "zip215"), o && (E = o(E));
    const A = P / 2, R = I.subarray(0, A), $ = Zo(I.subarray(A, P));
    let L, Z, j;
    try {
      L = e.fromBytes(_, z), Z = e.fromBytes(R, z), j = a.multiplyUnsafe($);
    } catch {
      return !1;
    }
    if (!z && L.isSmallOrder())
      return !1;
    const M = v(C, R, _, E);
    return Z.add(L.multiplyUnsafe(M)).subtract(j).clearCofactor().is0();
  }
  const O = s.BYTES, B = {
    secretKey: O,
    publicKey: O,
    signature: 2 * O,
    seed: O
  };
  function K(I) {
    return I = I === void 0 ? u(B.seed) : I, Ae(I, B.seed, "seed");
  }
  function T(I) {
    return zf(I) && I.length === B.secretKey;
  }
  function F(I, E) {
    try {
      return !!e.fromBytes(I, E === void 0 ? m.zip215 : E);
    } catch {
      return !1;
    }
  }
  const q = {
    getExtendedPublicKey: g,
    randomSecretKey: K,
    isValidSecretKey: T,
    isValidPublicKey: F,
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
      const { y: E } = e.fromBytes(I), _ = B.publicKey, S = _ === 32;
      if (!S && _ !== 57)
        throw new Error("only defined for 25519 and 448");
      const C = S ? s.div(ft + E, ft - E) : s.div(E - ft, E + ft);
      return s.toBytes(C);
    },
    toMontgomerySecret(I) {
      const E = B.secretKey;
      Ae(I, E);
      const _ = r(I.subarray(0, E));
      return f(_).subarray(0, E);
    }
  };
  return Object.freeze(B), Object.freeze(q), Object.freeze({
    keygen: Yf(K, b),
    getPublicKey: b,
    sign: x,
    verify: k,
    utils: q,
    Point: e,
    lengths: B
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const P_ = /* @__PURE__ */ BigInt(0), Wa = /* @__PURE__ */ BigInt(1), uy = /* @__PURE__ */ BigInt(2), C_ = /* @__PURE__ */ BigInt(5), T_ = /* @__PURE__ */ BigInt(8), ss = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffed"), Pm = {
  p: ss,
  n: BigInt("0x1000000000000000000000000000000014def9dea2f79cd65812631a5cf5d3ed"),
  h: T_,
  a: BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec"),
  d: BigInt("0x52036cee2b6ffe738cc740797779e89800700a4d4141d8ab75eb4dca135978a3"),
  Gx: BigInt("0x216936d3cd6e53fec0a4e231fdd6dc5c692cc7609525a7b2c9562d608f25d51a"),
  Gy: BigInt("0x6666666666666666666666666666666666666666666666666666666666666658")
};
function O_(e) {
  const t = BigInt(10), n = BigInt(20), r = BigInt(40), i = BigInt(80), o = ss, s = e * e % o * e % o, c = Xe(s, uy, o) * s % o, d = Xe(c, Wa, o) * e % o, l = Xe(d, C_, o) * d % o, u = Xe(l, t, o) * l % o, f = Xe(u, n, o) * u % o, p = Xe(f, r, o) * f % o, y = Xe(p, i, o) * p % o, w = Xe(y, i, o) * p % o, g = Xe(w, t, o) * l % o;
  return { pow_p_5_8: Xe(g, uy, o) * e % o, b2: s };
}
function R_(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const Uu = /* @__PURE__ */ BigInt("19681161376707505956807079304988542015446066515923890162744021073123829784752");
function Cm(e, t) {
  const n = ss, r = it(t * t * t, n), i = it(r * r * t, n), o = O_(e * i).pow_p_5_8;
  let a = it(e * r * o, n);
  const s = it(t * a * a, n), c = a, d = it(a * Uu, n), l = s === e, u = s === it(-e, n), f = s === it(-e * Uu, n);
  return l && (a = c), (u || f) && (a = d), Ti(a, n) && (a = it(-a, n)), { isValid: l || u, value: a };
}
const zi = /* @__PURE__ */ A_(Pm, { uvRatio: Cm }), Oi = zi.Fp, B_ = zi.Fn;
function K_(e) {
  return I_(zi, $u, Object.assign({ adjustScalarBytes: R_, zip215: !0 }, e));
}
const Kt = /* @__PURE__ */ K_({}), fy = Uu, $_ = /* @__PURE__ */ BigInt("54469307008909316920995813868745141605393597292927456921205312896311721017578"), py = (e) => Cm(Wa, e), U_ = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"), z_ = (e) => Oi.create(Zo(e) & U_);
class qt extends E_ {
  // Do NOT change syntax: the following gymnastics is done,
  // because typescript strips comments, which makes bundlers disable tree-shaking.
  // prettier-ignore
  static BASE = new qt(zi.BASE);
  // prettier-ignore
  static ZERO = new qt(zi.ZERO);
  // prettier-ignore
  static Fp = Oi;
  // prettier-ignore
  static Fn = B_;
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
    return new qt(zi.fromAffine(t));
  }
  assertSame(t) {
    if (!(t instanceof qt))
      throw new Error("RistrettoPoint expected");
  }
  init(t) {
    return new qt(t);
  }
  static fromBytes(t) {
    nr(t, 32);
    const { a: n, d: r } = Pm, i = ss, o = (m) => Oi.create(m), a = z_(t);
    if (!oe(Oi.toBytes(a), t) || Ti(a, i))
      throw new Error("invalid ristretto255 encoding 1");
    const s = o(a * a), c = o(Wa + n * s), d = o(Wa - n * s), l = o(c * c), u = o(d * d), f = o(n * r * l - u), { isValid: p, value: y } = py(o(f * u)), w = o(y * d), g = o(y * w * f);
    let b = o((a + a) * w);
    Ti(b, i) && (b = o(-b));
    const v = o(c * g), x = o(b * v);
    if (!p || Ti(x, i) || v === P_)
      throw new Error("invalid ristretto255 encoding 2");
    return new qt(new zi(b, v, Wa, x));
  }
  /**
   * Converts ristretto-encoded string to ristretto point.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-decode).
   * @param hex - Ristretto-encoded 32 bytes. Not every 32-byte string is valid ristretto encoding
   */
  static fromHex(t) {
    return qt.fromBytes($f(t));
  }
  /**
   * Encodes ristretto point to Uint8Array.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-encode).
   */
  toBytes() {
    let { X: t, Y: n, Z: r, T: i } = this.ep;
    const o = ss, a = (g) => Oi.create(g), s = a(a(r + n) * a(r - n)), c = a(t * n), d = a(c * c), { value: l } = py(a(s * d)), u = a(l * s), f = a(l * c), p = a(u * f * i);
    let y;
    if (Ti(i * p, o)) {
      let g = a(n * fy), b = a(t * fy);
      t = g, n = b, y = a(u * $_);
    } else
      y = f;
    Ti(t * p, o) && (n = a(-n));
    let w = a((r - n) * y);
    return Ti(w, o) && (w = a(-w)), Oi.toBytes(w);
  }
  /**
   * Compares two Ristretto points.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-equals).
   */
  equals(t) {
    this.assertSame(t);
    const { X: n, Y: r } = this.ep, { X: i, Y: o } = t.ep, a = (d) => Oi.create(d), s = a(n * o) === a(r * i), c = a(r * o) === a(n * i);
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
class hy {
  oHash;
  iHash;
  blockLen;
  outputLen;
  canXOF = !1;
  finished = !1;
  destroyed = !1;
  constructor(t, n) {
    if (Wg(t), nr(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), rr(i);
  }
  update(t) {
    return Go(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    Go(this), Bf(t, this), this.finished = !0;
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
const zu = /* @__PURE__ */ (() => {
  const e = ((t, n, r) => new hy(t, n).update(r).digest());
  return e.create = (t, n) => new hy(t, n), e;
})();
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const yy = (e, t) => (e + (e >= 0 ? t : -t) / Tm) / t;
function H_(e, t, n) {
  od("scalar", e, Fn, n);
  const [[r, i], [o, a]] = t, s = yy(a * e, n), c = yy(-i * e, n);
  let d = e - s * r - c * o, l = -s * i - c * a;
  const u = d < Fn, f = l < Fn;
  u && (d = -d), f && (l = -l);
  const p = Df(Math.ceil(Nf(n) / 2)) + di;
  if (d < Fn || d >= p || l < Fn || l >= p)
    throw new Error("splitScalar (endomorphism): failed for k");
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function Hu(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function Fl(e, t) {
  wa(e);
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return mi(n.lowS, "lowS"), mi(n.prehash, "prehash"), n.format !== void 0 && Hu(n.format), n;
}
let L_ = class extends Error {
  constructor(t = "") {
    super(t);
  }
};
const vn = {
  // asn.1 DER encoding utils
  Err: L_,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = vn;
      if (id(e, "tag"), e < 0 || e > 255)
        throw new n("tlv.encode: wrong tag");
      if (typeof t != "string")
        throw new TypeError('"data" expected string, got type=' + typeof t);
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = Qs(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? Qs(i.length / 2 | 128) : "";
      return Qs(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = vn;
      t = Ae(t, void 0, "DER data");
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
      const { Err: t } = vn;
      if (Lf(e), e < Fn)
        throw new t("integer: negative integers are not allowed");
      let n = Qs(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = vn;
      if (e.length < 1)
        throw new t("invalid signature integer: empty");
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e.length > 1 && e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return Us(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = vn, i = Ae(e, void 0, "signature"), { v: o, l: a } = r.decode(48, i);
    if (a.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: s, l: c } = r.decode(2, o), { v: d, l } = r.decode(2, c);
    if (l.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(s), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = vn, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
};
Object.freeze(vn._tlv);
Object.freeze(vn._int);
Object.freeze(vn);
const Fn = /* @__PURE__ */ BigInt(0), di = /* @__PURE__ */ BigInt(1), Tm = /* @__PURE__ */ BigInt(2), sc = /* @__PURE__ */ BigInt(3), M_ = /* @__PURE__ */ BigInt(4);
function N_(e, t = {}) {
  const n = Im("weierstrass", e, t), r = n.Fp, i = n.Fn;
  let o = n.CURVE;
  const { h: a, n: s } = o;
  wa(t, {}, {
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
  const l = Rm(r, i);
  function u() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function f(q, I, E) {
    if (d && I.is0())
      return Uint8Array.of(0);
    const { x: _, y: S } = I.toAffine(), C = r.toBytes(_);
    if (mi(E, "isCompressed"), E) {
      u();
      const z = !r.isOdd(S);
      return rn(Om(z), C);
    } else
      return rn(Uint8Array.of(4), C, r.toBytes(S));
  }
  function p(q) {
    Ae(q, void 0, "Point");
    const { publicKey: I, publicKeyUncompressed: E } = l, _ = q.length, S = q[0], C = q.subarray(1);
    if (d && _ === 1 && S === 0)
      return { x: r.ZERO, y: r.ZERO };
    if (_ === I && (S === 2 || S === 3)) {
      const z = r.fromBytes(C);
      if (!r.isValid(z))
        throw new Error("bad point: is not on curve, wrong x");
      const P = g(z);
      let A;
      try {
        A = r.sqrt(P);
      } catch (L) {
        const Z = L instanceof Error ? ": " + L.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + Z);
      }
      u();
      const R = r.isOdd(A);
      return (S & 1) === 1 !== R && (A = r.neg(A)), { x: z, y: A };
    } else if (_ === E && S === 4) {
      const z = r.BYTES, P = r.fromBytes(C.subarray(0, z)), A = r.fromBytes(C.subarray(z, z * 2));
      if (!b(P, A))
        throw new Error("bad point: is not on curve");
      return { x: P, y: A };
    } else
      throw new Error(`bad point: got length ${_}, expected compressed=${I} or uncompressed=${E}`);
  }
  const y = t.toBytes === void 0 ? f : t.toBytes, w = t.fromBytes === void 0 ? p : t.fromBytes;
  function g(q) {
    const I = r.sqr(q), E = r.mul(I, q);
    return r.add(r.add(E, r.mul(q, o.a)), o.b);
  }
  function b(q, I) {
    const E = r.sqr(I), _ = g(q);
    return r.eql(E, _);
  }
  if (!b(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const v = r.mul(r.pow(o.a, sc), M_), x = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(v, x)))
    throw new Error("bad curve params: a or b");
  function m(q, I, E = !1) {
    if (!r.isValid(I) || E && r.is0(I))
      throw new Error(`bad point coordinate ${q}`);
    return I;
  }
  function k(q) {
    if (!(q instanceof K))
      throw new Error("Weierstrass Point expected");
  }
  function O(q) {
    if (!c || !c.basises)
      throw new Error("no endo");
    return H_(q, c.basises, i.ORDER);
  }
  function B(q, I, E, _, S) {
    return E = new K(r.mul(E.X, q), E.Y, E.Z), I = dd(_, I), E = dd(S, E), I.add(E);
  }
  class K {
    // base / generator point
    static BASE = new K(o.Gx, o.Gy, r.ONE);
    // zero / infinity / identity point
    static ZERO = new K(r.ZERO, r.ONE, r.ZERO);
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
      this.X = m("x", I), this.Y = m("y", E, !0), this.Z = m("z", _), Object.freeze(this);
    }
    static CURVE() {
      return o;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(I) {
      const { x: E, y: _ } = I || {};
      if (!I || !r.isValid(E) || !r.isValid(_))
        throw new Error("invalid affine point");
      if (I instanceof K)
        throw new Error("projective point not allowed");
      return r.is0(E) && r.is0(_) ? K.ZERO : new K(E, _, r.ONE);
    }
    static fromBytes(I) {
      const E = K.fromAffine(w(Ae(I, void 0, "point")));
      return E.assertValidity(), E;
    }
    static fromHex(I) {
      return K.fromBytes(Qe(I));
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
      return F.createCache(this, I), E || this.multiply(sc), this;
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
      if (!b(E, _))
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
      const { X: E, Y: _, Z: S } = this, { X: C, Y: z, Z: P } = I, A = r.eql(r.mul(E, P), r.mul(C, S)), R = r.eql(r.mul(_, P), r.mul(z, S));
      return A && R;
    }
    /** Flips point to one corresponding to (x, -y) in Affine coordinates. */
    negate() {
      return new K(this.X, r.neg(this.Y), this.Z);
    }
    // Renes-Costello-Batina exception-free doubling formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 3
    // Cost: 8M + 3S + 3*a + 2*b3 + 15add.
    double() {
      const { a: I, b: E } = o, _ = r.mul(E, sc), { X: S, Y: C, Z: z } = this;
      let P = r.ZERO, A = r.ZERO, R = r.ZERO, $ = r.mul(S, S), L = r.mul(C, C), Z = r.mul(z, z), j = r.mul(S, C);
      return j = r.add(j, j), R = r.mul(S, z), R = r.add(R, R), P = r.mul(I, R), A = r.mul(_, Z), A = r.add(P, A), P = r.sub(L, A), A = r.add(L, A), A = r.mul(P, A), P = r.mul(j, P), R = r.mul(_, R), Z = r.mul(I, Z), j = r.sub($, Z), j = r.mul(I, j), j = r.add(j, R), R = r.add($, $), $ = r.add(R, $), $ = r.add($, Z), $ = r.mul($, j), A = r.add(A, $), Z = r.mul(C, z), Z = r.add(Z, Z), $ = r.mul(Z, j), P = r.sub(P, $), R = r.mul(Z, L), R = r.add(R, R), R = r.add(R, R), new K(P, A, R);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(I) {
      k(I);
      const { X: E, Y: _, Z: S } = this, { X: C, Y: z, Z: P } = I;
      let A = r.ZERO, R = r.ZERO, $ = r.ZERO;
      const L = o.a, Z = r.mul(o.b, sc);
      let j = r.mul(E, C), M = r.mul(_, z), D = r.mul(S, P), H = r.add(E, _), U = r.add(C, z);
      H = r.mul(H, U), U = r.add(j, M), H = r.sub(H, U), U = r.add(E, S);
      let N = r.add(C, P);
      return U = r.mul(U, N), N = r.add(j, D), U = r.sub(U, N), N = r.add(_, S), A = r.add(z, P), N = r.mul(N, A), A = r.add(M, D), N = r.sub(N, A), $ = r.mul(L, U), A = r.mul(Z, D), $ = r.add(A, $), A = r.sub(M, $), $ = r.add(M, $), R = r.mul(A, $), M = r.add(j, j), M = r.add(M, j), D = r.mul(L, D), U = r.mul(Z, U), M = r.add(M, D), D = r.sub(j, D), D = r.mul(L, D), U = r.add(U, D), j = r.mul(M, U), R = r.add(R, j), j = r.mul(N, U), A = r.mul(H, A), A = r.sub(A, j), j = r.mul(H, M), $ = r.mul(N, $), $ = r.add($, j), new K(A, R, $);
    }
    subtract(I) {
      return k(I), this.add(I.negate());
    }
    is0() {
      return this.equals(K.ZERO);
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
      let _, S;
      const C = (z) => F.cached(this, z, (P) => Va(K, P));
      if (E) {
        const { k1neg: z, k1: P, k2neg: A, k2: R } = O(I), { p: $, f: L } = C(P), { p: Z, f: j } = C(R);
        S = L.add(j), _ = B(E.beta, $, Z, z, A);
      } else {
        const { p: z, f: P } = C(I);
        _ = z, S = P;
      }
      return Va(K, [_, S])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(I) {
      const { endo: E } = t, _ = this, S = I;
      if (!i.isValid(S))
        throw new RangeError("invalid scalar: out of range");
      if (S === Fn || _.is0())
        return K.ZERO;
      if (S === di)
        return _;
      if (F.hasCache(this))
        return this.multiply(S);
      if (E) {
        const { k1neg: C, k1: z, k2neg: P, k2: A } = O(S), { p1: R, p2: $ } = x_(K, _, z, A);
        return B(E.beta, R, $, C, P);
      } else
        return F.unsafe(_, S);
    }
    /**
     * Converts Projective point to affine (x, y) coordinates.
     * (X, Y, Z) ∋ (x=X/Z, y=Y/Z).
     * @param invertedZ - Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
     */
    toAffine(I) {
      const E = this;
      let _ = I;
      const { X: S, Y: C, Z: z } = E;
      if (r.eql(z, r.ONE))
        return { x: S, y: C };
      const P = E.is0();
      _ == null && (_ = P ? r.ONE : r.inv(z));
      const A = r.mul(S, _), R = r.mul(C, _), $ = r.mul(z, _);
      if (P)
        return { x: r.ZERO, y: r.ZERO };
      if (!r.eql($, r.ONE))
        throw new Error("invZ was invalid");
      return { x: A, y: R };
    }
    /**
     * Checks whether Point is free of torsion elements (is in prime subgroup).
     * Always torsion-free for cofactor=1 curves.
     */
    isTorsionFree() {
      const { isTorsionFree: I } = t;
      return a === di ? !0 : I ? I(K, this) : F.unsafe(this, s).is0();
    }
    clearCofactor() {
      const { clearCofactor: I } = t;
      return a === di ? this : I ? I(K, this) : this.multiplyUnsafe(a);
    }
    isSmallOrder() {
      return a === di ? this.is0() : this.clearCofactor().is0();
    }
    toBytes(I = !0) {
      return mi(I, "isCompressed"), this.assertValidity(), y(K, this, I);
    }
    toHex(I = !0) {
      return J(this.toBytes(I));
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const T = i.BITS, F = new Em(K, t.endo ? Math.ceil(T / 2) : T);
  return T >= 8 && K.BASE.precompute(8), Object.freeze(K.prototype), Object.freeze(K), K;
}
function Om(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function Rm(e, t) {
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
function D_(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes === void 0 ? Hf : t.randomBytes, i = Object.assign(Rm(e.Fp, n), {
    seed: Math.max(xm(n.ORDER), 16)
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
    const { publicKey: w, publicKeyUncompressed: g } = i;
    try {
      const b = p.length;
      return y === !0 && b !== w || y === !1 && b !== g ? !1 : !!e.fromBytes(p);
    } catch {
      return !1;
    }
  }
  function s(p) {
    return p = p === void 0 ? r(i.seed) : p, _m(Ae(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, y = !0) {
    return e.BASE.multiply(n.fromBytes(p)).toBytes(y);
  }
  function d(p) {
    const { secretKey: y, publicKey: w, publicKeyUncompressed: g } = i, b = n._lengths;
    if (!zf(p))
      return;
    const v = Ae(p, void 0, "key").length, x = v === w || v === g, m = v === y || !!b?.includes(v);
    if (!(x && m))
      return x;
  }
  function l(p, y, w = !0) {
    if (d(p) === !0)
      throw new Error("first arg must be private key");
    if (d(y) === !1)
      throw new Error("second arg must be public key");
    const g = n.fromBytes(p);
    return e.fromBytes(y).multiply(g).toBytes(w);
  }
  const u = {
    isValidSecretKey: o,
    isValidPublicKey: a,
    randomSecretKey: s
  }, f = Yf(s, c);
  return Object.freeze(u), Object.freeze(i), Object.freeze({ getPublicKey: c, getSharedSecret: l, keygen: f, Point: e, utils: u, lengths: i });
}
function F_(e, t, n = {}) {
  const r = t;
  Wg(r), wa(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  }), n = Object.assign({}, n);
  const i = n.randomBytes === void 0 ? Hf : n.randomBytes, o = n.hmac === void 0 ? (S, C) => zu(r, S, C) : n.hmac, { Fp: a, Fn: s } = e, { ORDER: c, BITS: d } = s, { keygen: l, getPublicKey: u, getSharedSecret: f, utils: p, lengths: y } = D_(e, n), w = {
    prehash: !0,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !0,
    format: "compact",
    extraEntropy: !1
  }, g = c * Tm + di < a.ORDER;
  function b(S) {
    const C = c >> di;
    return S > C;
  }
  function v(S, C) {
    if (!s.isValidNot0(C))
      throw new Error(`invalid signature ${S}: out of range 1..Point.Fn.ORDER`);
    return C;
  }
  function x() {
    if (g)
      throw new Error('"recovered" sig type is not supported for cofactor >2 curves');
  }
  function m(S, C) {
    Hu(C);
    const z = y.signature, P = C === "compact" ? z : C === "recovered" ? z + 1 : void 0;
    return Ae(S, P);
  }
  class k {
    r;
    s;
    recovery;
    constructor(C, z, P) {
      if (this.r = v("r", C), this.s = v("s", z), P != null) {
        if (x(), ![0, 1, 2, 3].includes(P))
          throw new Error("invalid recovery id");
        this.recovery = P;
      }
      Object.freeze(this);
    }
    static fromBytes(C, z = w.format) {
      m(C, z);
      let P;
      if (z === "der") {
        const { r: L, s: Z } = vn.toSig(Ae(C));
        return new k(L, Z);
      }
      z === "recovered" && (P = C[0], z = "compact", C = C.subarray(1));
      const A = y.signature / 2, R = C.subarray(0, A), $ = C.subarray(A, A * 2);
      return new k(s.fromBytes(R), s.fromBytes($), P);
    }
    static fromHex(C, z) {
      return this.fromBytes(Qe(C), z);
    }
    assertRecovery() {
      const { recovery: C } = this;
      if (C == null)
        throw new Error("invalid recovery id: must be present");
      return C;
    }
    addRecoveryBit(C) {
      return new k(this.r, this.s, C);
    }
    // Unlike the top-level helper below, this method expects a digest that has
    // already been hashed to the curve's message representative.
    recoverPublicKey(C) {
      const { r: z, s: P } = this, A = this.assertRecovery(), R = A === 2 || A === 3 ? z + c : z;
      if (!a.isValid(R))
        throw new Error("invalid recovery id: sig.r+curve.n != R.x");
      const $ = a.toBytes(R), L = e.fromBytes(rn(Om((A & 1) === 0), $)), Z = s.inv(R), j = B(Ae(C, void 0, "msgHash")), M = s.create(-j * Z), D = s.create(P * Z), H = e.BASE.multiplyUnsafe(M).add(L.multiplyUnsafe(D));
      if (H.is0())
        throw new Error("invalid recovery: point at infinify");
      return H.assertValidity(), H;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return b(this.s);
    }
    toBytes(C = w.format) {
      if (Hu(C), C === "der")
        return Qe(vn.hexFromSig(this));
      const { r: z, s: P } = this, A = s.toBytes(z), R = s.toBytes(P);
      return C === "recovered" ? (x(), rn(Uint8Array.of(this.assertRecovery()), A, R)) : rn(A, R);
    }
    toHex(C) {
      return J(this.toBytes(C));
    }
  }
  Object.freeze(k.prototype), Object.freeze(k);
  const O = n.bits2int === void 0 ? function(C) {
    if (C.length > 8192)
      throw new Error("input is too large");
    const z = Us(C), P = C.length * 8 - d;
    return P > 0 ? z >> BigInt(P) : z;
  } : n.bits2int, B = n.bits2int_modN === void 0 ? function(C) {
    return s.create(O(C));
  } : n.bits2int_modN, K = Df(d);
  function T(S) {
    return od("num < 2^" + d, S, Fn, K), s.toBytes(S);
  }
  function F(S, C) {
    return Ae(S, void 0, "message"), C ? Ae(r(S), void 0, "prehashed message") : S;
  }
  function q(S, C, z) {
    const { lowS: P, prehash: A, extraEntropy: R } = Fl(z, w);
    S = F(S, A);
    const $ = B(S), L = s.fromBytes(C);
    if (!s.isValidNot0(L))
      throw new Error("invalid private key");
    const Z = [T(L), T($)];
    if (R != null && R !== !1) {
      const H = R === !0 ? i(y.secretKey) : R;
      Z.push(Ae(H, void 0, "extraEntropy"));
    }
    const j = rn(...Z), M = $;
    function D(H) {
      const U = O(H);
      if (!s.isValidNot0(U))
        return;
      const N = s.inv(U), V = e.BASE.multiply(U).toAffine(), Y = s.create(V.x);
      if (Y === Fn)
        return;
      const X = s.create(N * s.create(M + Y * L));
      if (X === Fn)
        return;
      let Q = (V.x === Y ? 0 : 2) | Number(V.y & di), de = X;
      return P && b(X) && (de = s.neg(X), Q ^= 1), new k(Y, de, g ? void 0 : Q);
    }
    return { seed: j, k2sig: D };
  }
  function I(S, C, z = {}) {
    const { seed: P, k2sig: A } = q(S, C, z);
    return f1(r.outputLen, s.BYTES, o)(P, A).toBytes(z.format);
  }
  function E(S, C, z, P = {}) {
    const { lowS: A, prehash: R, format: $ } = Fl(P, w);
    if (z = Ae(z, void 0, "publicKey"), C = F(C, R), !zf(S)) {
      const L = S instanceof k ? ", use sig.toBytes()" : "";
      throw new Error("verify expects Uint8Array signature" + L);
    }
    m(S, $);
    try {
      const L = k.fromBytes(S, $), Z = e.fromBytes(z);
      if (A && L.hasHighS())
        return !1;
      const { r: j, s: M } = L, D = B(C), H = s.inv(M), U = s.create(D * H), N = s.create(j * H), V = e.BASE.multiplyUnsafe(U).add(Z.multiplyUnsafe(N));
      return V.is0() ? !1 : s.create(V.x) === j;
    } catch {
      return !1;
    }
  }
  function _(S, C, z = {}) {
    const { prehash: P } = Fl(z, w);
    return C = F(C, P), k.fromBytes(S, "recovered").recoverPublicKey(C).toBytes();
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
const il = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, j_ = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, V_ = /* @__PURE__ */ BigInt(0), Lu = /* @__PURE__ */ BigInt(2);
function W_(e) {
  const t = il.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), a = BigInt(23), s = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = Xe(l, n, t) * l % t, f = Xe(u, n, t) * l % t, p = Xe(f, Lu, t) * d % t, y = Xe(p, i, t) * p % t, w = Xe(y, o, t) * y % t, g = Xe(w, s, t) * w % t, b = Xe(g, c, t) * g % t, v = Xe(b, s, t) * w % t, x = Xe(v, n, t) * l % t, m = Xe(x, a, t) * y % t, k = Xe(m, r, t) * d % t, O = Xe(k, Lu, t);
  if (!ld.eql(ld.sqr(O), e))
    throw new Error("Cannot find square root");
  return O;
}
const ld = rl(il.p, { sqrt: W_ }), uo = /* @__PURE__ */ N_(il, {
  Fp: ld,
  endo: j_
}), Pe = /* @__PURE__ */ F_(uo, ue), wy = {};
function ud(e, ...t) {
  let n = wy[e];
  if (n === void 0) {
    const r = ue(l1(e));
    n = rn(r, r), wy[e] = n;
  }
  return ue(rn(n, ...t));
}
const ol = (e) => e.toBytes(!0).slice(1), al = (e) => e % Lu === V_;
function Bm(e) {
  const { Fn: t, BASE: n } = uo, r = t.fromBytes(e), i = n.multiply(r);
  return { scalar: al(i.y) ? r : t.neg(r), bytes: ol(i) };
}
function Km(e) {
  const t = ld;
  if (!t.isValidNot0(e))
    throw new Error("invalid x: Fail if x ≥ p");
  const n = t.create(e * e), r = t.create(n * e + BigInt(7));
  let i = t.sqrt(r);
  al(i) || (i = t.neg(i));
  const o = uo.fromAffine({ x: e, y: i });
  return o.assertValidity(), o;
}
const Lo = Us;
function $m(...e) {
  return uo.Fn.create(Lo(ud("BIP0340/challenge", ...e)));
}
function gy(e) {
  return Bm(e).bytes;
}
function q_(e, t, n = Uf(32)) {
  const { Fn: r, BASE: i } = uo, o = Ae(e, void 0, "message"), { bytes: a, scalar: s } = Bm(t), c = Ae(n, 32, "auxRand"), d = r.toBytes(s ^ Lo(ud("BIP0340/aux", c))), l = ud("BIP0340/nonce", d, a, o), u = r.create(Lo(l));
  if (u === 0n)
    throw new Error("sign failed: k is zero");
  const f = i.multiply(u), p = al(f.y) ? u : r.neg(u), y = ol(f), w = $m(y, a, o), g = new Uint8Array(64);
  if (g.set(y, 0), g.set(r.toBytes(r.create(p + w * s)), 32), !Um(g, o, a))
    throw new Error("sign: Invalid signature produced");
  return g;
}
function Um(e, t, n) {
  const { Fp: r, Fn: i, BASE: o } = uo, a = Ae(e, 64, "signature"), s = Ae(t, void 0, "message"), c = Ae(n, 32, "publicKey");
  try {
    const d = Km(Lo(c)), l = Lo(a.subarray(0, 32));
    if (!r.isValidNot0(l))
      return !1;
    const u = Lo(a.subarray(32, 64));
    if (!i.isValidNot0(u))
      return !1;
    const f = $m(i.toBytes(l), ol(d), s), p = o.multiplyUnsafe(u).add(d.multiplyUnsafe(i.neg(f))), { x: y, y: w } = p.toAffine();
    return !(p.is0() || !al(w) || y !== l);
  } catch {
    return !1;
  }
}
const ei = /* @__PURE__ */ (() => {
  const n = (r) => (r = r === void 0 ? Uf(48) : r, _m(r, il.n));
  return Object.freeze({
    keygen: Yf(n, gy),
    getPublicKey: gy,
    sign: q_,
    verify: Um,
    Point: uo,
    utils: Object.freeze({
      randomSecretKey: n,
      taggedHash: ud,
      lift_x: Km,
      pointToBytes: ol
    }),
    lengths: Object.freeze({
      secretKey: 32,
      publicKey: 32,
      publicKeyHasPrefix: !1,
      signature: 64,
      seed: 48
    })
  });
})(), G_ = /* @__PURE__ */ Uint8Array.from([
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
]), zm = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), Z_ = zm.map((e) => (9 * e + 5) % 16), Hm = /* @__PURE__ */ (() => {
  const n = [[zm], [Z_]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => G_[o]));
  return n;
})(), Lm = Hm[0], Mm = Hm[1], Nm = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), Y_ = /* @__PURE__ */ Lm.map((e, t) => e.map((n) => Nm[t][n])), X_ = /* @__PURE__ */ Mm.map((e, t) => e.map((n) => Nm[t][n])), J_ = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), Q_ = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function my(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const cc = /* @__PURE__ */ new Uint32Array(16);
class eS extends Gf {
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
      cc[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, a = o, s = this.h2 | 0, c = s, d = this.h3 | 0, l = d, u = this.h4 | 0, f = u;
    for (let p = 0; p < 5; p++) {
      const y = 4 - p, w = J_[p], g = Q_[p], b = Lm[p], v = Mm[p], x = Y_[p], m = X_[p];
      for (let k = 0; k < 16; k++) {
        const O = Js(r + my(p, o, s, d) + cc[b[k]] + w, x[k]) + u | 0;
        r = u, u = d, d = Js(s, 10) | 0, s = o, o = O;
      }
      for (let k = 0; k < 16; k++) {
        const O = Js(i + my(y, a, c, l) + cc[v[k]] + g, m[k]) + f | 0;
        i = f, f = l, l = Js(c, 10) | 0, c = a, a = O;
      }
    }
    this.set(this.h1 + s + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + a | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    rr(cc);
  }
  destroy() {
    this.destroyed = !0, rr(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const Xf = /* @__PURE__ */ tl(() => new eS()), tS = BigInt(0), Pa = BigInt(1), nS = BigInt(2), rS = BigInt(7), iS = BigInt(256), oS = BigInt(113), Dm = [], Fm = [], jm = [];
for (let e = 0, t = Pa, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], Dm.push(2 * (5 * r + n)), Fm.push((e + 1) * (e + 2) / 2 % 64);
  let i = tS;
  for (let o = 0; o < 7; o++)
    t = (t << Pa ^ (t >> rS) * oS) % iS, t & nS && (i ^= Pa << (Pa << BigInt(o)) - Pa);
  jm.push(i);
}
const Vm = lm(jm, !0), aS = Vm[0], sS = Vm[1], by = (e, t, n) => n > 32 ? J2(e, t, n) : Y2(e, t, n), vy = (e, t, n) => n > 32 ? Q2(e, t, n) : X2(e, t, n);
function cS(e, t = 24) {
  if (tr(t, "rounds"), t < 1 || t > 24)
    throw new Error('"rounds" expected integer 1..24');
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let a = 0; a < 10; a++)
      n[a] = e[a] ^ e[a + 10] ^ e[a + 20] ^ e[a + 30] ^ e[a + 40];
    for (let a = 0; a < 10; a += 2) {
      const s = (a + 8) % 10, c = (a + 2) % 10, d = n[c], l = n[c + 1], u = by(d, l, 1) ^ n[s], f = vy(d, l, 1) ^ n[s + 1];
      for (let p = 0; p < 50; p += 10)
        e[a + p] ^= u, e[a + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let a = 0; a < 24; a++) {
      const s = Fm[a], c = by(i, o, s), d = vy(i, o, s), l = Dm[a];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let a = 0; a < 50; a += 10) {
      const s = e[a], c = e[a + 1], d = e[a + 2], l = e[a + 3];
      e[a] ^= ~e[a + 2] & e[a + 4], e[a + 1] ^= ~e[a + 3] & e[a + 5], e[a + 2] ^= ~e[a + 4] & e[a + 6], e[a + 3] ^= ~e[a + 5] & e[a + 7], e[a + 4] ^= ~e[a + 6] & e[a + 8], e[a + 5] ^= ~e[a + 7] & e[a + 9], e[a + 6] ^= ~e[a + 8] & s, e[a + 7] ^= ~e[a + 9] & c, e[a + 8] ^= ~s & d, e[a + 9] ^= ~c & l;
    }
    e[0] ^= aS[r], e[1] ^= sS[r];
  }
  rr(n);
}
let dS = class Wm {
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
    if (this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.canXOF = i, this.rounds = o, tr(r, "outputLen"), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = i1(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    Lh(this.state32), cS(this.state32, this.rounds), Lh(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    Go(this), nr(t);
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
    Go(this, !1), nr(t), this.finish();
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
    return tr(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (Bf(t, this), this.finished)
      throw new Error("digest() was already called");
    this.writeInto(t.subarray(0, this.outputLen)), this.destroy();
  }
  digest() {
    const t = new Uint8Array(this.outputLen);
    return this.digestInto(t), t;
  }
  destroy() {
    this.destroyed = !0, rr(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: a } = this;
    return t ||= new Wm(n, r, i, a, o), t.blockLen = n, t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = a, t.canXOF = this.canXOF, t.destroyed = this.destroyed, t;
  }
};
const lS = (e, t, n, r = {}) => tl(() => new dS(t, e, n), r), fd = /* @__PURE__ */ lS(1, 136, 32), uS = 1024 * 1024, qm = Object.getPrototypeOf(Uint8Array.prototype), fS = Object.getOwnPropertyDescriptor(qm, Symbol.toStringTag).get, pS = Object.getOwnPropertyDescriptor(qm, "byteLength").get, hS = Uint8Array.prototype.set;
function Gm(e) {
  if (!Number.isSafeInteger(e) || e < 0) throw new Error("exact message byte length is invalid");
  if (e > uS) throw new Error("exact message exceeds the 1 MiB decoded limit");
}
function Zm(e) {
  const t = e.startsWith("0x") ? 2 : 0;
  Gm(Math.ceil((e.length - t) / 2));
}
function Jf(e) {
  if (typeof e == "string")
    return Zm(e), Qe(e.startsWith("0x") ? e.slice(2) : e);
  if (fS.call(e) !== "Uint8Array") throw new TypeError("exact message must be hex or Uint8Array");
  const t = pS.call(e);
  Gm(t);
  const n = new Uint8Array(t);
  return hS.call(n, e), n;
}
const xo = typeof globalThis == "object" && "crypto" in globalThis ? globalThis.crypto : void 0;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function sl(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Mu(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function Gt(e, ...t) {
  if (!sl(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Ym(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  Mu(e.outputLen), Mu(e.blockLen);
}
function pd(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function yS(e, t) {
  Gt(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function bi(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Mo(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function zn(e, t) {
  return e << 32 - t | e >>> t;
}
function dc(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const Xm = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", wS = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function qi(e) {
  if (Gt(e), Xm)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += wS[e[n]];
  return t;
}
const pr = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function ky(e) {
  if (e >= pr._0 && e <= pr._9)
    return e - pr._0;
  if (e >= pr.A && e <= pr.F)
    return e - (pr.A - 10);
  if (e >= pr.a && e <= pr.f)
    return e - (pr.a - 10);
}
function cs(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (Xm)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const a = ky(e.charCodeAt(o)), s = ky(e.charCodeAt(o + 1));
    if (a === void 0 || s === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = a * 16 + s;
  }
  return r;
}
function Jm(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Qf(e) {
  return typeof e == "string" && (e = Jm(e)), Gt(e), e;
}
function nn(...e) {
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
let Qm = class {
};
function ep(e) {
  const t = (r) => e().update(Qf(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
function eb(e = 32) {
  if (xo && typeof xo.getRandomValues == "function")
    return xo.getRandomValues(new Uint8Array(e));
  if (xo && typeof xo.randomBytes == "function")
    return Uint8Array.from(xo.randomBytes(e));
  throw new Error("crypto.getRandomValues must be defined");
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const tp = /* @__PURE__ */ BigInt(0), Nu = /* @__PURE__ */ BigInt(1);
function hd(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}"`;
    throw new Error(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function Hi(e, t, n = "") {
  const r = sl(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const a = n && `"${n}" `, s = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(a + "expected Uint8Array" + s + ", got " + c);
  }
  return e;
}
function lc(e) {
  const t = e.toString(16);
  return t.length & 1 ? "0" + t : t;
}
function tb(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  return e === "" ? tp : BigInt("0x" + e);
}
function cl(e) {
  return tb(qi(e));
}
function nb(e) {
  return Gt(e), tb(qi(Uint8Array.from(e).reverse()));
}
function np(e, t) {
  return cs(e.toString(16).padStart(t * 2, "0"));
}
function rb(e, t) {
  return np(e, t).reverse();
}
function Ht(e, t, n) {
  let r;
  if (typeof t == "string")
    try {
      r = cs(t);
    } catch (i) {
      throw new Error(e + " must be hex string or Uint8Array, cause: " + i);
    }
  else if (sl(t))
    r = Uint8Array.from(t);
  else
    throw new Error(e + " must be hex string or Uint8Array");
  return r.length, r;
}
const jl = (e) => typeof e == "bigint" && tp <= e;
function gS(e, t, n) {
  return jl(e) && jl(t) && jl(n) && t <= e && e < n;
}
function mS(e, t, n, r) {
  if (!gS(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function ib(e) {
  let t;
  for (t = 0; e > tp; e >>= Nu, t += 1)
    ;
  return t;
}
const zs = (e) => (Nu << BigInt(e)) - Nu;
function bS(e, t, n) {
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
      const w = o.slice();
      y.push(w), p += o.length;
    }
    return nn(...y);
  };
  return (p, y) => {
    c(), l(p);
    let w;
    for (; !(w = y(u())); )
      l();
    return c(), w;
  };
}
function rp(e, t, n = {}) {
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
function xy(e) {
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
const Nt = BigInt(0), $t = BigInt(1), Li = /* @__PURE__ */ BigInt(2), ob = /* @__PURE__ */ BigInt(3), ab = /* @__PURE__ */ BigInt(4), sb = /* @__PURE__ */ BigInt(5), vS = /* @__PURE__ */ BigInt(7), cb = /* @__PURE__ */ BigInt(8), kS = /* @__PURE__ */ BigInt(9), db = /* @__PURE__ */ BigInt(16);
function tn(e, t) {
  const n = e % t;
  return n >= Nt ? n : t + n;
}
function Jt(e, t, n) {
  let r = e;
  for (; t-- > Nt; )
    r *= r, r %= n;
  return r;
}
function _y(e, t) {
  if (e === Nt)
    throw new Error("invert: expected non-zero number");
  if (t <= Nt)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = tn(e, t), r = t, i = Nt, o = $t;
  for (; n !== Nt; ) {
    const s = r / n, c = r % n, d = i - o * s;
    r = n, n = c, i = o, o = d;
  }
  if (r !== $t)
    throw new Error("invert: does not exist");
  return tn(i, t);
}
function ip(e, t, n) {
  if (!e.eql(e.sqr(t), n))
    throw new Error("Cannot find square root");
}
function lb(e, t) {
  const n = (e.ORDER + $t) / ab, r = e.pow(t, n);
  return ip(e, r, t), r;
}
function xS(e, t) {
  const n = (e.ORDER - sb) / cb, r = e.mul(t, Li), i = e.pow(r, n), o = e.mul(t, i), a = e.mul(e.mul(o, Li), i), s = e.mul(o, e.sub(a, e.ONE));
  return ip(e, s, t), s;
}
function _S(e) {
  const t = Hs(e), n = ub(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), a = (e + vS) / db;
  return (s, c) => {
    let d = s.pow(c, a), l = s.mul(d, r);
    const u = s.mul(d, i), f = s.mul(d, o), p = s.eql(s.sqr(l), c), y = s.eql(s.sqr(u), c);
    d = s.cmov(d, l, p), l = s.cmov(f, u, y);
    const w = s.eql(s.sqr(l), c), g = s.cmov(d, l, w);
    return ip(s, g, c), g;
  };
}
function ub(e) {
  if (e < ob)
    throw new Error("sqrt is not defined for small field");
  let t = e - $t, n = 0;
  for (; t % Li === Nt; )
    t /= Li, n++;
  let r = Li;
  const i = Hs(e);
  for (; Sy(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return lb;
  let o = i.pow(r, t);
  const a = (t + $t) / Li;
  return function(c, d) {
    if (c.is0(d))
      return d;
    if (Sy(c, d) !== 1)
      throw new Error("Cannot find square root");
    let l = n, u = c.mul(c.ONE, o), f = c.pow(d, t), p = c.pow(d, a);
    for (; !c.eql(f, c.ONE); ) {
      if (c.is0(f))
        return c.ZERO;
      let y = 1, w = c.sqr(f);
      for (; !c.eql(w, c.ONE); )
        if (y++, w = c.sqr(w), y === l)
          throw new Error("Cannot find square root");
      const g = $t << BigInt(l - y - 1), b = c.pow(u, g);
      l = y, u = c.sqr(b), f = c.mul(f, u), p = c.mul(p, b);
    }
    return p;
  };
}
function SS(e) {
  return e % ab === ob ? lb : e % cb === sb ? xS : e % db === kS ? _S(e) : ub(e);
}
const AS = [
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
function ES(e) {
  const t = {
    ORDER: "bigint",
    MASK: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = AS.reduce((r, i) => (r[i] = "function", r), t);
  return rp(e, n), e;
}
function IS(e, t, n) {
  if (n < Nt)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === Nt)
    return e.ONE;
  if (n === $t)
    return t;
  let r = e.ONE, i = t;
  for (; n > Nt; )
    n & $t && (r = e.mul(r, i)), i = e.sqr(i), n >>= $t;
  return r;
}
function fb(e, t, n = !1) {
  const r = new Array(t.length).fill(n ? e.ZERO : void 0), i = t.reduce((a, s, c) => e.is0(s) ? a : (r[c] = a, e.mul(a, s)), e.ONE), o = e.inv(i);
  return t.reduceRight((a, s, c) => e.is0(s) ? a : (r[c] = e.mul(a, r[c]), e.mul(a, s)), o), r;
}
function Sy(e, t) {
  const n = (e.ORDER - $t) / Li, r = e.pow(t, n), i = e.eql(r, e.ONE), o = e.eql(r, e.ZERO), a = e.eql(r, e.neg(e.ONE));
  if (!i && !o && !a)
    throw new Error("invalid Legendre symbol result");
  return i ? 1 : o ? 0 : -1;
}
function pb(e, t) {
  t !== void 0 && Mu(t);
  const n = t !== void 0 ? t : e.toString(2).length, r = Math.ceil(n / 8);
  return { nBitLength: n, nByteLength: r };
}
function Hs(e, t, n = !1, r = {}) {
  if (e <= Nt)
    throw new Error("invalid field: expected ORDER > 0, got " + e);
  let i, o, a = !1, s;
  if (typeof t == "object" && t != null) {
    if (r.sqrt || n)
      throw new Error("cannot specify opts in two arguments");
    const f = t;
    f.BITS && (i = f.BITS), f.sqrt && (o = f.sqrt), typeof f.isLE == "boolean" && (n = f.isLE), typeof f.modFromBytes == "boolean" && (a = f.modFromBytes), s = f.allowedLengths;
  } else
    typeof t == "number" && (i = t), r.sqrt && (o = r.sqrt);
  const { nBitLength: c, nByteLength: d } = pb(e, i);
  if (d > 2048)
    throw new Error("invalid field: expected ORDER of <= 2048 bytes");
  let l;
  const u = Object.freeze({
    ORDER: e,
    isLE: n,
    BITS: c,
    BYTES: d,
    MASK: zs(c),
    ZERO: Nt,
    ONE: $t,
    allowedLengths: s,
    create: (f) => tn(f, e),
    isValid: (f) => {
      if (typeof f != "bigint")
        throw new Error("invalid field element: expected bigint, got " + typeof f);
      return Nt <= f && f < e;
    },
    is0: (f) => f === Nt,
    // is valid and invertible
    isValidNot0: (f) => !u.is0(f) && u.isValid(f),
    isOdd: (f) => (f & $t) === $t,
    neg: (f) => tn(-f, e),
    eql: (f, p) => f === p,
    sqr: (f) => tn(f * f, e),
    add: (f, p) => tn(f + p, e),
    sub: (f, p) => tn(f - p, e),
    mul: (f, p) => tn(f * p, e),
    pow: (f, p) => IS(u, f, p),
    div: (f, p) => tn(f * _y(p, e), e),
    // Same as above, but doesn't normalize
    sqrN: (f) => f * f,
    addN: (f, p) => f + p,
    subN: (f, p) => f - p,
    mulN: (f, p) => f * p,
    inv: (f) => _y(f, e),
    sqrt: o || ((f) => (l || (l = SS(e)), l(u, f))),
    toBytes: (f) => n ? rb(f, d) : np(f, d),
    fromBytes: (f, p = !0) => {
      if (s) {
        if (!s.includes(f.length) || f.length > d)
          throw new Error("Field.fromBytes: expected " + s + " bytes, got " + f.length);
        const w = new Uint8Array(d);
        w.set(f, n ? 0 : w.length - f.length), f = w;
      }
      if (f.length !== d)
        throw new Error("Field.fromBytes: expected " + d + " bytes, got " + f.length);
      let y = n ? nb(f) : cl(f);
      if (a && (y = tn(y, e)), !p && !u.isValid(y))
        throw new Error("invalid field element: outside of range 0..ORDER");
      return y;
    },
    // TODO: we don't need it here, move out to separate fn
    invertBatch: (f) => fb(u, f),
    // We can't move this out because Fp6, Fp12 implement it
    // and it's unclear what to return in there.
    cmov: (f, p, y) => y ? p : f
  });
  return Object.freeze(u);
}
function hb(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  const t = e.toString(2).length;
  return Math.ceil(t / 8);
}
function yb(e) {
  const t = hb(e);
  return t + Math.ceil(t / 2);
}
function PS(e, t, n = !1) {
  const r = e.length, i = hb(t), o = yb(t);
  if (r < 16 || r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const a = n ? nb(e) : cl(e), s = tn(a, t - $t) + $t;
  return n ? rb(s, i) : np(s, i);
}
function CS(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), a = Number(n >> i & o), s = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, a, r), e.setUint32(t + d, s, r);
}
function TS(e, t, n) {
  return e & t ^ ~e & n;
}
function OS(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let op = class extends Qm {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Mo(this.buffer);
  }
  update(t) {
    pd(this), t = Qf(t), Gt(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = Mo(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    pd(this), yS(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, bi(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    CS(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const s = Mo(t), c = this.outputLen;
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
const jr = /* @__PURE__ */ Uint32Array.from([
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
]), uc = /* @__PURE__ */ BigInt(2 ** 32 - 1), Ay = /* @__PURE__ */ BigInt(32);
function RS(e, t = !1) {
  return t ? { h: Number(e & uc), l: Number(e >> Ay & uc) } : { h: Number(e >> Ay & uc) | 0, l: Number(e & uc) | 0 };
}
function BS(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: a, l: s } = RS(e[o], t);
    [r[o], i[o]] = [a, s];
  }
  return [r, i];
}
const Ey = (e, t, n) => e >>> n, Iy = (e, t, n) => e << 32 - n | t >>> n, _o = (e, t, n) => e >>> n | t << 32 - n, So = (e, t, n) => e << 32 - n | t >>> n, fc = (e, t, n) => e << 64 - n | t >>> n - 32, pc = (e, t, n) => e >>> n - 32 | t << 64 - n;
function hr(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const KS = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), $S = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, US = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), zS = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, HS = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), LS = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, MS = /* @__PURE__ */ Uint32Array.from([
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
]), Vr = /* @__PURE__ */ new Uint32Array(64);
let NS = class extends op {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = jr[0] | 0, this.B = jr[1] | 0, this.C = jr[2] | 0, this.D = jr[3] | 0, this.E = jr[4] | 0, this.F = jr[5] | 0, this.G = jr[6] | 0, this.H = jr[7] | 0;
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
      Vr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Vr[u - 15], p = Vr[u - 2], y = zn(f, 7) ^ zn(f, 18) ^ f >>> 3, w = zn(p, 17) ^ zn(p, 19) ^ p >>> 10;
      Vr[u] = w + Vr[u - 7] + y + Vr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = zn(s, 6) ^ zn(s, 11) ^ zn(s, 25), p = l + f + TS(s, c, d) + MS[u] + Vr[u] | 0, w = (zn(r, 2) ^ zn(r, 13) ^ zn(r, 22)) + OS(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    bi(Vr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), bi(this.buffer);
  }
};
const wb = BS([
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
].map((e) => BigInt(e))), DS = wb[0], FS = wb[1], Wr = /* @__PURE__ */ new Uint32Array(80), qr = /* @__PURE__ */ new Uint32Array(80);
let jS = class extends op {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = St[0] | 0, this.Al = St[1] | 0, this.Bh = St[2] | 0, this.Bl = St[3] | 0, this.Ch = St[4] | 0, this.Cl = St[5] | 0, this.Dh = St[6] | 0, this.Dl = St[7] | 0, this.Eh = St[8] | 0, this.El = St[9] | 0, this.Fh = St[10] | 0, this.Fl = St[11] | 0, this.Gh = St[12] | 0, this.Gl = St[13] | 0, this.Hh = St[14] | 0, this.Hl = St[15] | 0;
  }
  // prettier-ignore
  get() {
    const { Ah: t, Al: n, Bh: r, Bl: i, Ch: o, Cl: a, Dh: s, Dl: c, Eh: d, El: l, Fh: u, Fl: f, Gh: p, Gl: y, Hh: w, Hl: g } = this;
    return [t, n, r, i, o, a, s, c, d, l, u, f, p, y, w, g];
  }
  // prettier-ignore
  set(t, n, r, i, o, a, s, c, d, l, u, f, p, y, w, g) {
    this.Ah = t | 0, this.Al = n | 0, this.Bh = r | 0, this.Bl = i | 0, this.Ch = o | 0, this.Cl = a | 0, this.Dh = s | 0, this.Dl = c | 0, this.Eh = d | 0, this.El = l | 0, this.Fh = u | 0, this.Fl = f | 0, this.Gh = p | 0, this.Gl = y | 0, this.Hh = w | 0, this.Hl = g | 0;
  }
  process(t, n) {
    for (let x = 0; x < 16; x++, n += 4)
      Wr[x] = t.getUint32(n), qr[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const m = Wr[x - 15] | 0, k = qr[x - 15] | 0, O = _o(m, k, 1) ^ _o(m, k, 8) ^ Ey(m, k, 7), B = So(m, k, 1) ^ So(m, k, 8) ^ Iy(m, k, 7), K = Wr[x - 2] | 0, T = qr[x - 2] | 0, F = _o(K, T, 19) ^ fc(K, T, 61) ^ Ey(K, T, 6), q = So(K, T, 19) ^ pc(K, T, 61) ^ Iy(K, T, 6), I = US(B, q, qr[x - 7], qr[x - 16]), E = zS(I, O, F, Wr[x - 7], Wr[x - 16]);
      Wr[x] = E | 0, qr[x] = I | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: a, Ch: s, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: y, Gh: w, Gl: g, Hh: b, Hl: v } = this;
    for (let x = 0; x < 80; x++) {
      const m = _o(u, f, 14) ^ _o(u, f, 18) ^ fc(u, f, 41), k = So(u, f, 14) ^ So(u, f, 18) ^ pc(u, f, 41), O = u & p ^ ~u & w, B = f & y ^ ~f & g, K = HS(v, k, B, FS[x], qr[x]), T = LS(K, b, m, O, DS[x], Wr[x]), F = K | 0, q = _o(r, i, 28) ^ fc(r, i, 34) ^ fc(r, i, 39), I = So(r, i, 28) ^ pc(r, i, 34) ^ pc(r, i, 39), E = r & o ^ r & s ^ o & s, _ = i & a ^ i & c ^ a & c;
      b = w | 0, v = g | 0, w = p | 0, g = y | 0, p = u | 0, y = f | 0, { h: u, l: f } = hr(d | 0, l | 0, T | 0, F | 0), d = s | 0, l = c | 0, s = o | 0, c = a | 0, o = r | 0, a = i | 0;
      const S = KS(F, I, _);
      r = $S(S, T, q, E), i = S | 0;
    }
    ({ h: r, l: i } = hr(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: a } = hr(this.Bh | 0, this.Bl | 0, o | 0, a | 0), { h: s, l: c } = hr(this.Ch | 0, this.Cl | 0, s | 0, c | 0), { h: d, l } = hr(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = hr(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: y } = hr(this.Fh | 0, this.Fl | 0, p | 0, y | 0), { h: w, l: g } = hr(this.Gh | 0, this.Gl | 0, w | 0, g | 0), { h: b, l: v } = hr(this.Hh | 0, this.Hl | 0, b | 0, v | 0), this.set(r, i, o, a, s, c, d, l, u, f, p, y, w, g, b, v);
  }
  roundClean() {
    bi(Wr, qr);
  }
  destroy() {
    bi(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
};
const ap = /* @__PURE__ */ ep(() => new NS()), Py = /* @__PURE__ */ ep(() => new jS());
let gb = class extends Qm {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, Ym(t);
    const r = Qf(n);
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
    this.oHash.update(o), bi(o);
  }
  update(t) {
    return pd(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    pd(this), Gt(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const yd = (e, t, n) => new gb(e, t).update(n).digest();
yd.create = (e, t) => new gb(e, t);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Xo = BigInt(0), Mi = BigInt(1);
function wd(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function Vl(e, t) {
  const n = fb(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function mb(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function Wl(e, t) {
  mb(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = zs(e), a = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: a };
}
function Cy(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: a } = n;
  let s = Number(e & i), c = e >> a;
  s > r && (s -= o, c += Mi);
  const d = t * r, l = d + Math.abs(s) - 1, u = s === 0, f = s < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
function VS(e, t) {
  if (!Array.isArray(e))
    throw new Error("array expected");
  e.forEach((n, r) => {
    if (!(n instanceof t))
      throw new Error("invalid point at index " + r);
  });
}
function WS(e, t) {
  if (!Array.isArray(e))
    throw new Error("array of scalars expected");
  e.forEach((n, r) => {
    if (!t.isValid(n))
      throw new Error("invalid scalar at index " + r);
  });
}
const ql = /* @__PURE__ */ new WeakMap(), bb = /* @__PURE__ */ new WeakMap();
function Gl(e) {
  return bb.get(e) || 1;
}
function Ty(e) {
  if (e !== Xo)
    throw new Error("invalid wNAF");
}
class qS {
  // Parametrized with a given Point class (not individual point)
  constructor(t, n) {
    this.BASE = t.BASE, this.ZERO = t.ZERO, this.Fn = t.Fn, this.bits = n;
  }
  // non-const time multiplication ladder
  _unsafeLadder(t, n, r = this.ZERO) {
    let i = t;
    for (; n > Xo; )
      n & Mi && (r = r.add(i)), i = i.double(), n >>= Mi;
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
    const { windows: r, windowSize: i } = Wl(n, this.bits), o = [];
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
    const a = Wl(t, this.bits);
    for (let s = 0; s < a.windows; s++) {
      const { nextN: c, offset: d, isZero: l, isNeg: u, isNegF: f, offsetF: p } = Cy(r, s, a);
      r = c, l ? o = o.add(wd(f, n[p])) : i = i.add(wd(u, n[d]));
    }
    return Ty(r), { p: i, f: o };
  }
  /**
   * Implements ec unsafe (non const-time) multiplication using precomputed tables and w-ary non-adjacent form.
   * @param acc accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = Wl(t, this.bits);
    for (let a = 0; a < o.windows && r !== Xo; a++) {
      const { nextN: s, offset: c, isZero: d, isNeg: l } = Cy(r, a, o);
      if (r = s, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return Ty(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = ql.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), ql.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = Gl(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = Gl(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    mb(n, this.bits), bb.set(t, n), ql.delete(t);
  }
  hasCache(t) {
    return Gl(t) !== 1;
  }
}
function GS(e, t, n, r) {
  let i = t, o = e.ZERO, a = e.ZERO;
  for (; n > Xo || r > Xo; )
    n & Mi && (o = o.add(i)), r & Mi && (a = a.add(i)), i = i.double(), n >>= Mi, r >>= Mi;
  return { p1: o, p2: a };
}
function ZS(e, t, n, r) {
  VS(n, e), WS(r, t);
  const i = n.length, o = r.length;
  if (i !== o)
    throw new Error("arrays of points and scalars must have equal length");
  const a = e.ZERO, s = ib(BigInt(i));
  let c = 1;
  s > 12 ? c = s - 3 : s > 4 ? c = s - 2 : s > 0 && (c = 2);
  const d = zs(c), l = new Array(Number(d) + 1).fill(a), u = Math.floor((t.BITS - 1) / c) * c;
  let f = a;
  for (let p = u; p >= 0; p -= c) {
    l.fill(a);
    for (let w = 0; w < o; w++) {
      const g = r[w], b = Number(g >> BigInt(p) & d);
      l[b] = l[b].add(n[w]);
    }
    let y = a;
    for (let w = l.length - 1, g = a; w > 0; w--)
      g = g.add(l[w]), y = y.add(g);
    if (f = f.add(y), p !== 0)
      for (let w = 0; w < c; w++)
        f = f.double();
  }
  return f;
}
function Oy(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return ES(t), t;
  } else
    return Hs(e, { isLE: n });
}
function YS(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > Xo))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = Oy(t.p, n.Fp, r), o = Oy(t.n, n.Fn, r), s = ["Gx", "Gy", "a", "b"];
  for (const c of s)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Ry = (e, t) => (e + (e >= 0 ? t : -t) / vb) / t;
function XS(e, t, n) {
  const [[r, i], [o, a]] = t, s = Ry(a * e, n), c = Ry(-i * e, n);
  let d = e - s * r - c * o, l = -s * i - c * a;
  const u = d < _r, f = l < _r;
  u && (d = -d), f && (l = -l);
  const p = zs(Math.ceil(ib(n) / 2)) + No;
  if (d < _r || d >= p || l < _r || l >= p)
    throw new Error("splitScalar (endomorphism): failed, k=" + e);
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function Du(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function Zl(e, t) {
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return hd(n.lowS, "lowS"), hd(n.prehash, "prehash"), n.format !== void 0 && Du(n.format), n;
}
class JS extends Error {
  constructor(t = "") {
    super(t);
  }
}
const br = {
  // asn.1 DER encoding utils
  Err: JS,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = br;
      if (e < 0 || e > 256)
        throw new n("tlv.encode: wrong tag");
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = lc(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? lc(i.length / 2 | 128) : "";
      return lc(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = br;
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
      const { Err: t } = br;
      if (e < _r)
        throw new t("integer: negative integers are not allowed");
      let n = lc(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = br;
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return cl(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = br, i = Ht("signature", e), { v: o, l: a } = r.decode(48, i);
    if (a.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: s, l: c } = r.decode(2, o), { v: d, l } = r.decode(2, c);
    if (l.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(s), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = br, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
}, _r = BigInt(0), No = BigInt(1), vb = BigInt(2), hc = BigInt(3), QS = BigInt(4);
function Bo(e, t) {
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
function eA(e, t = {}) {
  const n = YS("weierstrass", e, t), { Fp: r, Fn: i } = n;
  let o = n.CURVE;
  const { h: a, n: s } = o;
  rp(t, {}, {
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
  const d = xb(r, i);
  function l() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function u(I, E, _) {
    const { x: S, y: C } = E.toAffine(), z = r.toBytes(S);
    if (hd(_, "isCompressed"), _) {
      l();
      const P = !r.isOdd(C);
      return nn(kb(P), z);
    } else
      return nn(Uint8Array.of(4), z, r.toBytes(C));
  }
  function f(I) {
    Hi(I, void 0, "Point");
    const { publicKey: E, publicKeyUncompressed: _ } = d, S = I.length, C = I[0], z = I.subarray(1);
    if (S === E && (C === 2 || C === 3)) {
      const P = r.fromBytes(z);
      if (!r.isValid(P))
        throw new Error("bad point: is not on curve, wrong x");
      const A = w(P);
      let R;
      try {
        R = r.sqrt(A);
      } catch (Z) {
        const j = Z instanceof Error ? ": " + Z.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + j);
      }
      l();
      const $ = r.isOdd(R);
      return (C & 1) === 1 !== $ && (R = r.neg(R)), { x: P, y: R };
    } else if (S === _ && C === 4) {
      const P = r.BYTES, A = r.fromBytes(z.subarray(0, P)), R = r.fromBytes(z.subarray(P, P * 2));
      if (!g(A, R))
        throw new Error("bad point: is not on curve");
      return { x: A, y: R };
    } else
      throw new Error(`bad point: got length ${S}, expected compressed=${E} or uncompressed=${_}`);
  }
  const p = t.toBytes || u, y = t.fromBytes || f;
  function w(I) {
    const E = r.sqr(I), _ = r.mul(E, I);
    return r.add(r.add(_, r.mul(I, o.a)), o.b);
  }
  function g(I, E) {
    const _ = r.sqr(E), S = w(I);
    return r.eql(_, S);
  }
  if (!g(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const b = r.mul(r.pow(o.a, hc), QS), v = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(b, v)))
    throw new Error("bad curve params: a or b");
  function x(I, E, _ = !1) {
    if (!r.isValid(E) || _ && r.is0(E))
      throw new Error(`bad point coordinate ${I}`);
    return E;
  }
  function m(I) {
    if (!(I instanceof T))
      throw new Error("ProjectivePoint expected");
  }
  function k(I) {
    if (!c || !c.basises)
      throw new Error("no endo");
    return XS(I, c.basises, i.ORDER);
  }
  const O = xy((I, E) => {
    const { X: _, Y: S, Z: C } = I;
    if (r.eql(C, r.ONE))
      return { x: _, y: S };
    const z = I.is0();
    E == null && (E = z ? r.ONE : r.inv(C));
    const P = r.mul(_, E), A = r.mul(S, E), R = r.mul(C, E);
    if (z)
      return { x: r.ZERO, y: r.ZERO };
    if (!r.eql(R, r.ONE))
      throw new Error("invZ was invalid");
    return { x: P, y: A };
  }), B = xy((I) => {
    if (I.is0()) {
      if (t.allowInfinityPoint && !r.is0(I.Y))
        return;
      throw new Error("bad point: ZERO");
    }
    const { x: E, y: _ } = I.toAffine();
    if (!r.isValid(E) || !r.isValid(_))
      throw new Error("bad point: x or y not field elements");
    if (!g(E, _))
      throw new Error("bad point: equation left != right");
    if (!I.isTorsionFree())
      throw new Error("bad point: not in prime-order subgroup");
    return !0;
  });
  function K(I, E, _, S, C) {
    return _ = new T(r.mul(_.X, I), _.Y, _.Z), E = wd(S, E), _ = wd(C, _), E.add(_);
  }
  class T {
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    constructor(E, _, S) {
      this.X = x("x", E), this.Y = x("y", _, !0), this.Z = x("z", S), Object.freeze(this);
    }
    static CURVE() {
      return o;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(E) {
      const { x: _, y: S } = E || {};
      if (!E || !r.isValid(_) || !r.isValid(S))
        throw new Error("invalid affine point");
      if (E instanceof T)
        throw new Error("projective point not allowed");
      return r.is0(_) && r.is0(S) ? T.ZERO : new T(_, S, r.ONE);
    }
    static fromBytes(E) {
      const _ = T.fromAffine(y(Hi(E, void 0, "point")));
      return _.assertValidity(), _;
    }
    static fromHex(E) {
      return T.fromBytes(Ht("pointHex", E));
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
      return q.createCache(this, E), _ || this.multiply(hc), this;
    }
    // TODO: return `this`
    /** A point on curve is valid if it conforms to equation. */
    assertValidity() {
      B(this);
    }
    hasEvenY() {
      const { y: E } = this.toAffine();
      if (!r.isOdd)
        throw new Error("Field doesn't support isOdd");
      return !r.isOdd(E);
    }
    /** Compare one point to another. */
    equals(E) {
      m(E);
      const { X: _, Y: S, Z: C } = this, { X: z, Y: P, Z: A } = E, R = r.eql(r.mul(_, A), r.mul(z, C)), $ = r.eql(r.mul(S, A), r.mul(P, C));
      return R && $;
    }
    /** Flips point to one corresponding to (x, -y) in Affine coordinates. */
    negate() {
      return new T(this.X, r.neg(this.Y), this.Z);
    }
    // Renes-Costello-Batina exception-free doubling formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 3
    // Cost: 8M + 3S + 3*a + 2*b3 + 15add.
    double() {
      const { a: E, b: _ } = o, S = r.mul(_, hc), { X: C, Y: z, Z: P } = this;
      let A = r.ZERO, R = r.ZERO, $ = r.ZERO, L = r.mul(C, C), Z = r.mul(z, z), j = r.mul(P, P), M = r.mul(C, z);
      return M = r.add(M, M), $ = r.mul(C, P), $ = r.add($, $), A = r.mul(E, $), R = r.mul(S, j), R = r.add(A, R), A = r.sub(Z, R), R = r.add(Z, R), R = r.mul(A, R), A = r.mul(M, A), $ = r.mul(S, $), j = r.mul(E, j), M = r.sub(L, j), M = r.mul(E, M), M = r.add(M, $), $ = r.add(L, L), L = r.add($, L), L = r.add(L, j), L = r.mul(L, M), R = r.add(R, L), j = r.mul(z, P), j = r.add(j, j), L = r.mul(j, M), A = r.sub(A, L), $ = r.mul(j, Z), $ = r.add($, $), $ = r.add($, $), new T(A, R, $);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(E) {
      m(E);
      const { X: _, Y: S, Z: C } = this, { X: z, Y: P, Z: A } = E;
      let R = r.ZERO, $ = r.ZERO, L = r.ZERO;
      const Z = o.a, j = r.mul(o.b, hc);
      let M = r.mul(_, z), D = r.mul(S, P), H = r.mul(C, A), U = r.add(_, S), N = r.add(z, P);
      U = r.mul(U, N), N = r.add(M, D), U = r.sub(U, N), N = r.add(_, C);
      let V = r.add(z, A);
      return N = r.mul(N, V), V = r.add(M, H), N = r.sub(N, V), V = r.add(S, C), R = r.add(P, A), V = r.mul(V, R), R = r.add(D, H), V = r.sub(V, R), L = r.mul(Z, N), R = r.mul(j, H), L = r.add(R, L), R = r.sub(D, L), L = r.add(D, L), $ = r.mul(R, L), D = r.add(M, M), D = r.add(D, M), H = r.mul(Z, H), N = r.mul(j, N), D = r.add(D, H), H = r.sub(M, H), H = r.mul(Z, H), N = r.add(N, H), M = r.mul(D, N), $ = r.add($, M), M = r.mul(V, N), R = r.mul(U, R), R = r.sub(R, M), M = r.mul(U, D), L = r.mul(V, L), L = r.add(L, M), new T(R, $, L);
    }
    subtract(E) {
      return this.add(E.negate());
    }
    is0() {
      return this.equals(T.ZERO);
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
      let S, C;
      const z = (P) => q.cached(this, P, (A) => Vl(T, A));
      if (_) {
        const { k1neg: P, k1: A, k2neg: R, k2: $ } = k(E), { p: L, f: Z } = z(A), { p: j, f: M } = z($);
        C = Z.add(M), S = K(_.beta, L, j, P, R);
      } else {
        const { p: P, f: A } = z(E);
        S = P, C = A;
      }
      return Vl(T, [S, C])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(E) {
      const { endo: _ } = t, S = this;
      if (!i.isValid(E))
        throw new Error("invalid scalar: out of range");
      if (E === _r || S.is0())
        return T.ZERO;
      if (E === No)
        return S;
      if (q.hasCache(this))
        return this.multiply(E);
      if (_) {
        const { k1neg: C, k1: z, k2neg: P, k2: A } = k(E), { p1: R, p2: $ } = GS(T, S, z, A);
        return K(_.beta, R, $, C, P);
      } else
        return q.unsafe(S, E);
    }
    multiplyAndAddUnsafe(E, _, S) {
      const C = this.multiplyUnsafe(_).add(E.multiplyUnsafe(S));
      return C.is0() ? void 0 : C;
    }
    /**
     * Converts Projective point to affine (x, y) coordinates.
     * @param invertedZ Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
     */
    toAffine(E) {
      return O(this, E);
    }
    /**
     * Checks whether Point is free of torsion elements (is in prime subgroup).
     * Always torsion-free for cofactor=1 curves.
     */
    isTorsionFree() {
      const { isTorsionFree: E } = t;
      return a === No ? !0 : E ? E(T, this) : q.unsafe(this, s).is0();
    }
    clearCofactor() {
      const { clearCofactor: E } = t;
      return a === No ? this : E ? E(T, this) : this.multiplyUnsafe(a);
    }
    isSmallOrder() {
      return this.multiplyUnsafe(a).is0();
    }
    toBytes(E = !0) {
      return hd(E, "isCompressed"), this.assertValidity(), p(T, this, E);
    }
    toHex(E = !0) {
      return qi(this.toBytes(E));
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
      return Vl(T, E);
    }
    static msm(E, _) {
      return ZS(T, i, E, _);
    }
    static fromPrivateKey(E) {
      return T.BASE.multiply(Bo(i, E));
    }
  }
  T.BASE = new T(o.Gx, o.Gy, r.ONE), T.ZERO = new T(r.ZERO, r.ONE, r.ZERO), T.Fp = r, T.Fn = i;
  const F = i.BITS, q = new qS(T, t.endo ? Math.ceil(F / 2) : F);
  return T.BASE.precompute(8), T;
}
function kb(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function xb(e, t) {
  return {
    secretKey: t.BYTES,
    publicKey: 1 + e.BYTES,
    publicKeyUncompressed: 1 + 2 * e.BYTES,
    publicKeyHasPrefix: !0,
    signature: 2 * t.BYTES
  };
}
function tA(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes || eb, i = Object.assign(xb(e.Fp, n), { seed: yb(n.ORDER) });
  function o(p) {
    try {
      return !!Bo(n, p);
    } catch {
      return !1;
    }
  }
  function a(p, y) {
    const { publicKey: w, publicKeyUncompressed: g } = i;
    try {
      const b = p.length;
      return y === !0 && b !== w || y === !1 && b !== g ? !1 : !!e.fromBytes(p);
    } catch {
      return !1;
    }
  }
  function s(p = r(i.seed)) {
    return PS(Hi(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, y = !0) {
    return e.BASE.multiply(Bo(n, p)).toBytes(y);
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
    const { secretKey: y, publicKey: w, publicKeyUncompressed: g } = i;
    if (n.allowedLengths || y === w)
      return;
    const b = Ht("key", p).length;
    return b === w || b === g;
  }
  function u(p, y, w = !0) {
    if (l(p) === !0)
      throw new Error("first arg must be private key");
    if (l(y) === !1)
      throw new Error("second arg must be public key");
    const g = Bo(n, p);
    return e.fromHex(y).multiply(g).toBytes(w);
  }
  return Object.freeze({ getPublicKey: c, getSharedSecret: u, keygen: d, Point: e, utils: {
    isValidSecretKey: o,
    isValidPublicKey: a,
    randomSecretKey: s,
    // TODO: remove
    isValidPrivateKey: o,
    randomPrivateKey: s,
    normPrivateKeyToScalar: (p) => Bo(n, p),
    precompute(p = 8, y = e.BASE) {
      return y.precompute(p, !1);
    }
  }, lengths: i });
}
function nA(e, t, n = {}) {
  Ym(t), rp(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  });
  const r = n.randomBytes || eb, i = n.hmac || ((_, ...S) => yd(t, _, nn(...S))), { Fp: o, Fn: a } = e, { ORDER: s, BITS: c } = a, { keygen: d, getPublicKey: l, getSharedSecret: u, utils: f, lengths: p } = tA(e, n), y = {
    prehash: !1,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !1,
    format: void 0,
    //'compact' as ECDSASigFormat,
    extraEntropy: !1
  }, w = "compact";
  function g(_) {
    const S = s >> No;
    return _ > S;
  }
  function b(_, S) {
    if (!a.isValidNot0(S))
      throw new Error(`invalid signature ${_}: out of range 1..Point.Fn.ORDER`);
    return S;
  }
  function v(_, S) {
    Du(S);
    const C = p.signature, z = S === "compact" ? C : S === "recovered" ? C + 1 : void 0;
    return Hi(_, z, `${S} signature`);
  }
  class x {
    constructor(S, C, z) {
      this.r = b("r", S), this.s = b("s", C), z != null && (this.recovery = z), Object.freeze(this);
    }
    static fromBytes(S, C = w) {
      v(S, C);
      let z;
      if (C === "der") {
        const { r: $, s: L } = br.toSig(Hi(S));
        return new x($, L);
      }
      C === "recovered" && (z = S[0], C = "compact", S = S.subarray(1));
      const P = a.BYTES, A = S.subarray(0, P), R = S.subarray(P, P * 2);
      return new x(a.fromBytes(A), a.fromBytes(R), z);
    }
    static fromHex(S, C) {
      return this.fromBytes(cs(S), C);
    }
    addRecoveryBit(S) {
      return new x(this.r, this.s, S);
    }
    recoverPublicKey(S) {
      const C = o.ORDER, { r: z, s: P, recovery: A } = this;
      if (A == null || ![0, 1, 2, 3].includes(A))
        throw new Error("recovery id invalid");
      if (s * vb < C && A > 1)
        throw new Error("recovery id is ambiguous for h>1 curve");
      const $ = A === 2 || A === 3 ? z + s : z;
      if (!o.isValid($))
        throw new Error("recovery id 2 or 3 invalid");
      const L = o.toBytes($), Z = e.fromBytes(nn(kb((A & 1) === 0), L)), j = a.inv($), M = k(Ht("msgHash", S)), D = a.create(-M * j), H = a.create(P * j), U = e.BASE.multiplyUnsafe(D).add(Z.multiplyUnsafe(H));
      if (U.is0())
        throw new Error("point at infinify");
      return U.assertValidity(), U;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return g(this.s);
    }
    toBytes(S = w) {
      if (Du(S), S === "der")
        return cs(br.hexFromSig(this));
      const C = a.toBytes(this.r), z = a.toBytes(this.s);
      if (S === "recovered") {
        if (this.recovery == null)
          throw new Error("recovery bit must be present");
        return nn(Uint8Array.of(this.recovery), C, z);
      }
      return nn(C, z);
    }
    toHex(S) {
      return qi(this.toBytes(S));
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
      return qi(this.toBytes("der"));
    }
    toCompactRawBytes() {
      return this.toBytes("compact");
    }
    toCompactHex() {
      return qi(this.toBytes("compact"));
    }
  }
  const m = n.bits2int || function(S) {
    if (S.length > 8192)
      throw new Error("input is too large");
    const C = cl(S), z = S.length * 8 - c;
    return z > 0 ? C >> BigInt(z) : C;
  }, k = n.bits2int_modN || function(S) {
    return a.create(m(S));
  }, O = zs(c);
  function B(_) {
    return mS("num < 2^" + c, _, _r, O), a.toBytes(_);
  }
  function K(_, S) {
    return Hi(_, void 0, "message"), S ? Hi(t(_), void 0, "prehashed message") : _;
  }
  function T(_, S, C) {
    if (["recovered", "canonical"].some((D) => D in C))
      throw new Error("sign() legacy options not supported");
    const { lowS: z, prehash: P, extraEntropy: A } = Zl(C, y);
    _ = K(_, P);
    const R = k(_), $ = Bo(a, S), L = [B($), B(R)];
    if (A != null && A !== !1) {
      const D = A === !0 ? r(p.secretKey) : A;
      L.push(Ht("extraEntropy", D));
    }
    const Z = nn(...L), j = R;
    function M(D) {
      const H = m(D);
      if (!a.isValidNot0(H))
        return;
      const U = a.inv(H), N = e.BASE.multiply(H).toAffine(), V = a.create(N.x);
      if (V === _r)
        return;
      const Y = a.create(U * a.create(j + V * $));
      if (Y === _r)
        return;
      let X = (N.x === V ? 0 : 2) | Number(N.y & No), Q = Y;
      return z && g(Y) && (Q = a.neg(Y), X ^= 1), new x(V, Q, X);
    }
    return { seed: Z, k2sig: M };
  }
  function F(_, S, C = {}) {
    _ = Ht("message", _);
    const { seed: z, k2sig: P } = T(_, S, C);
    return bS(t.outputLen, a.BYTES, i)(z, P);
  }
  function q(_) {
    let S;
    const C = typeof _ == "string" || sl(_), z = !C && _ !== null && typeof _ == "object" && typeof _.r == "bigint" && typeof _.s == "bigint";
    if (!C && !z)
      throw new Error("invalid signature, expected Uint8Array, hex string or Signature instance");
    if (z)
      S = new x(_.r, _.s);
    else if (C) {
      try {
        S = x.fromBytes(Ht("sig", _), "der");
      } catch (P) {
        if (!(P instanceof br.Err))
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
  function I(_, S, C, z = {}) {
    const { lowS: P, prehash: A, format: R } = Zl(z, y);
    if (C = Ht("publicKey", C), S = K(Ht("message", S), A), "strict" in z)
      throw new Error("options.strict was renamed to lowS");
    const $ = R === void 0 ? q(_) : x.fromBytes(Ht("sig", _), R);
    if ($ === !1)
      return !1;
    try {
      const L = e.fromBytes(C);
      if (P && $.hasHighS())
        return !1;
      const { r: Z, s: j } = $, M = k(S), D = a.inv(j), H = a.create(M * D), U = a.create(Z * D), N = e.BASE.multiplyUnsafe(H).add(L.multiplyUnsafe(U));
      return N.is0() ? !1 : a.create(N.x) === Z;
    } catch {
      return !1;
    }
  }
  function E(_, S, C = {}) {
    const { prehash: z } = Zl(C, y);
    return S = K(S, z), x.fromBytes(_, "recovered").recoverPublicKey(S).toBytes();
  }
  return Object.freeze({
    keygen: d,
    getPublicKey: l,
    getSharedSecret: u,
    utils: f,
    lengths: p,
    Point: e,
    sign: F,
    verify: I,
    recoverPublicKey: E,
    Signature: x,
    hash: t
  });
}
function rA(e) {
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
  const i = Hs(t.n, {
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
function iA(e) {
  const { CURVE: t, curveOpts: n } = rA(e), r = {
    hmac: e.hmac,
    randomBytes: e.randomBytes,
    lowS: e.lowS,
    bits2int: e.bits2int,
    bits2int_modN: e.bits2int_modN
  };
  return { CURVE: t, curveOpts: n, hash: e.hash, ecdsaOpts: r };
}
function oA(e, t) {
  const n = t.Point;
  return Object.assign({}, t, {
    ProjectivePoint: n,
    CURVE: Object.assign({}, e, pb(n.Fn.ORDER, n.Fn.BITS))
  });
}
function aA(e) {
  const { CURVE: t, curveOpts: n, hash: r, ecdsaOpts: i } = iA(e), o = eA(t, n), a = nA(o, r, i);
  return oA(e, a);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function sA(e, t) {
  const n = (r) => aA({ ...e, hash: r });
  return { ...n(t), create: n };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const sp = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, cA = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, By = /* @__PURE__ */ BigInt(2);
function dA(e) {
  const t = sp.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), a = BigInt(23), s = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = Jt(l, n, t) * l % t, f = Jt(u, n, t) * l % t, p = Jt(f, By, t) * d % t, y = Jt(p, i, t) * p % t, w = Jt(y, o, t) * y % t, g = Jt(w, s, t) * w % t, b = Jt(g, c, t) * g % t, v = Jt(b, s, t) * w % t, x = Jt(v, n, t) * l % t, m = Jt(x, a, t) * y % t, k = Jt(m, r, t) * d % t, O = Jt(k, By, t);
  if (!Fu.eql(Fu.sqr(O), e))
    throw new Error("Cannot find square root");
  return O;
}
const Fu = Hs(sp.p, { sqrt: dA }), gr = sA({ ...sp, Fp: Fu, lowS: !0, endo: cA }, ap), lA = /* @__PURE__ */ Uint8Array.from([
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
]), _b = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), uA = _b.map((e) => (9 * e + 5) % 16), Sb = /* @__PURE__ */ (() => {
  const n = [[_b], [uA]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => lA[o]));
  return n;
})(), Ab = Sb[0], Eb = Sb[1], Ib = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), fA = /* @__PURE__ */ Ab.map((e, t) => e.map((n) => Ib[t][n])), pA = /* @__PURE__ */ Eb.map((e, t) => e.map((n) => Ib[t][n])), hA = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), yA = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function Ky(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const yc = /* @__PURE__ */ new Uint32Array(16);
class wA extends op {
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
      yc[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, a = o, s = this.h2 | 0, c = s, d = this.h3 | 0, l = d, u = this.h4 | 0, f = u;
    for (let p = 0; p < 5; p++) {
      const y = 4 - p, w = hA[p], g = yA[p], b = Ab[p], v = Eb[p], x = fA[p], m = pA[p];
      for (let k = 0; k < 16; k++) {
        const O = dc(r + Ky(p, o, s, d) + yc[b[k]] + w, x[k]) + u | 0;
        r = u, u = d, d = dc(s, 10) | 0, s = o, o = O;
      }
      for (let k = 0; k < 16; k++) {
        const O = dc(i + Ky(y, a, c, l) + yc[v[k]] + g, m[k]) + f | 0;
        i = f, f = l, l = dc(c, 10) | 0, c = a, a = O;
      }
    }
    this.set(this.h1 + s + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + a | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    bi(yc);
  }
  destroy() {
    this.destroyed = !0, bi(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const gA = /* @__PURE__ */ ep(() => new wA());
/*! scure-base - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function ds(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Pb(e, t) {
  return Array.isArray(t) ? t.length === 0 ? !0 : e ? t.every((n) => typeof n == "string") : t.every((n) => Number.isSafeInteger(n)) : !1;
}
function Cb(e) {
  if (typeof e != "function")
    throw new Error("function expected");
  return !0;
}
function Jo(e, t) {
  if (typeof t != "string")
    throw new Error(`${e}: string expected`);
  return !0;
}
function ga(e) {
  if (!Number.isSafeInteger(e))
    throw new Error(`invalid integer: ${e}`);
}
function gd(e) {
  if (!Array.isArray(e))
    throw new Error("array expected");
}
function md(e, t) {
  if (!Pb(!0, t))
    throw new Error(`${e}: array of strings expected`);
}
function cp(e, t) {
  if (!Pb(!1, t))
    throw new Error(`${e}: array of numbers expected`);
}
// @__NO_SIDE_EFFECTS__
function dl(...e) {
  const t = (o) => o, n = (o, a) => (s) => o(a(s)), r = e.map((o) => o.encode).reduceRight(n, t), i = e.map((o) => o.decode).reduce(n, t);
  return { encode: r, decode: i };
}
// @__NO_SIDE_EFFECTS__
function dp(e) {
  const t = typeof e == "string" ? e.split("") : e, n = t.length;
  md("alphabet", t);
  const r = new Map(t.map((i, o) => [i, o]));
  return {
    encode: (i) => (gd(i), i.map((o) => {
      if (!Number.isSafeInteger(o) || o < 0 || o >= n)
        throw new Error(`alphabet.encode: digit index outside alphabet "${o}". Allowed: ${e}`);
      return t[o];
    })),
    decode: (i) => (gd(i), i.map((o) => {
      Jo("alphabet.decode", o);
      const a = r.get(o);
      if (a === void 0)
        throw new Error(`Unknown letter: "${o}". Allowed: ${e}`);
      return a;
    }))
  };
}
// @__NO_SIDE_EFFECTS__
function lp(e = "") {
  return Jo("join", e), {
    encode: (t) => (md("join.decode", t), t.join(e)),
    decode: (t) => (Jo("join.decode", t), t.split(e))
  };
}
// @__NO_SIDE_EFFECTS__
function mA(e, t = "=") {
  return ga(e), Jo("padding", t), {
    encode(n) {
      for (md("padding.encode", n); n.length * e % 8; )
        n.push(t);
      return n;
    },
    decode(n) {
      md("padding.decode", n);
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
function ju(e, t, n) {
  if (t < 2)
    throw new Error(`convertRadix: invalid from=${t}, base cannot be less than 2`);
  if (n < 2)
    throw new Error(`convertRadix: invalid to=${n}, base cannot be less than 2`);
  if (gd(e), !e.length)
    return [];
  let r = 0;
  const i = [], o = Array.from(e, (s) => {
    if (ga(s), s < 0 || s >= t)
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
const Tb = (e, t) => t === 0 ? e : Tb(t, e % t), bd = /* @__NO_SIDE_EFFECTS__ */ (e, t) => e + (t - Tb(e, t)), jc = /* @__PURE__ */ (() => {
  let e = [];
  for (let t = 0; t < 40; t++)
    e.push(2 ** t);
  return e;
})();
function vd(e, t, n, r) {
  if (gd(e), t <= 0 || t > 32)
    throw new Error(`convertRadix2: wrong from=${t}`);
  if (n <= 0 || n > 32)
    throw new Error(`convertRadix2: wrong to=${n}`);
  if (/* @__PURE__ */ bd(t, n) > 32)
    throw new Error(`convertRadix2: carry overflow from=${t} to=${n} carryBits=${/* @__PURE__ */ bd(t, n)}`);
  let i = 0, o = 0;
  const a = jc[t], s = jc[n] - 1, c = [];
  for (const d of e) {
    if (ga(d), d >= a)
      throw new Error(`convertRadix2: invalid data word=${d} from=${t}`);
    if (i = i << t | d, o + t > 32)
      throw new Error(`convertRadix2: carry overflow pos=${o} from=${t}`);
    for (o += t; o >= n; o -= n)
      c.push((i >> o - n & s) >>> 0);
    const l = jc[o];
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
function Ob(e) {
  ga(e);
  const t = 2 ** 8;
  return {
    encode: (n) => {
      if (!ds(n))
        throw new Error("radix.encode input should be Uint8Array");
      return ju(Array.from(n), t, e);
    },
    decode: (n) => (cp("radix.decode", n), Uint8Array.from(ju(n, e, t)))
  };
}
// @__NO_SIDE_EFFECTS__
function Rb(e, t = !1) {
  if (ga(e), e <= 0 || e > 32)
    throw new Error("radix2: bits should be in (0..32]");
  if (/* @__PURE__ */ bd(8, e) > 32 || /* @__PURE__ */ bd(e, 8) > 32)
    throw new Error("radix2: carry overflow");
  return {
    encode: (n) => {
      if (!ds(n))
        throw new Error("radix2.encode input should be Uint8Array");
      return vd(Array.from(n), 8, e, !t);
    },
    decode: (n) => (cp("radix2.decode", n), Uint8Array.from(vd(n, e, 8, t)))
  };
}
function $y(e) {
  return Cb(e), function(...t) {
    try {
      return e.apply(null, t);
    } catch {
    }
  };
}
function Bb(e, t) {
  return ga(e), Cb(t), {
    encode(n) {
      if (!ds(n))
        throw new Error("checksum.encode: input should be Uint8Array");
      const r = t(n).slice(0, e), i = new Uint8Array(n.length + e);
      return i.set(n), i.set(r, n.length), i;
    },
    decode(n) {
      if (!ds(n))
        throw new Error("checksum.decode: input should be Uint8Array");
      const r = n.slice(0, -e), i = n.slice(-e), o = t(r).slice(0, e);
      for (let a = 0; a < e; a++)
        if (o[a] !== i[a])
          throw new Error("Invalid checksum");
      return r;
    }
  };
}
const wc = {
  alphabet: dp,
  chain: dl,
  checksum: Bb,
  convertRadix: ju,
  convertRadix2: vd,
  radix: Ob,
  radix2: Rb,
  join: lp,
  padding: mA
}, bA = /* @__NO_SIDE_EFFECTS__ */ (e) => /* @__PURE__ */ dl(/* @__PURE__ */ Ob(58), /* @__PURE__ */ dp(e), /* @__PURE__ */ lp("")), Kb = /* @__PURE__ */ bA("123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"), $b = (e) => /* @__PURE__ */ dl(Bb(4, (t) => e(e(t))), Kb), vA = $b, Vu = /* @__PURE__ */ dl(/* @__PURE__ */ dp("qpzry9x8gf2tvdw0s3jn54khce6mua7l"), /* @__PURE__ */ lp("")), Uy = [996825010, 642813549, 513874426, 1027748829, 705979059];
function Ca(e) {
  const t = e >> 25;
  let n = (e & 33554431) << 5;
  for (let r = 0; r < Uy.length; r++)
    (t >> r & 1) === 1 && (n ^= Uy[r]);
  return n;
}
function zy(e, t, n = 1) {
  const r = e.length;
  let i = 1;
  for (let o = 0; o < r; o++) {
    const a = e.charCodeAt(o);
    if (a < 33 || a > 126)
      throw new Error(`Invalid prefix (${e})`);
    i = Ca(i) ^ a >> 5;
  }
  i = Ca(i);
  for (let o = 0; o < r; o++)
    i = Ca(i) ^ e.charCodeAt(o) & 31;
  for (let o of t)
    i = Ca(i) ^ o;
  for (let o = 0; o < 6; o++)
    i = Ca(i);
  return i ^= n, Vu.encode(vd([i % jc[30]], 30, 5, !1));
}
// @__NO_SIDE_EFFECTS__
function Ub(e) {
  const t = e === "bech32" ? 1 : 734539939, n = /* @__PURE__ */ Rb(5), r = n.decode, i = n.encode, o = $y(r);
  function a(u, f, p = 90) {
    Jo("bech32.encode prefix", u), ds(f) && (f = Array.from(f)), cp("bech32.encode", f);
    const y = u.length;
    if (y === 0)
      throw new TypeError(`Invalid prefix length ${y}`);
    const w = y + 7 + f.length;
    if (p !== !1 && w > p)
      throw new TypeError(`Length ${w} exceeds limit ${p}`);
    const g = u.toLowerCase(), b = zy(g, f, t);
    return `${g}1${Vu.encode(f)}${b}`;
  }
  function s(u, f = 90) {
    Jo("bech32.decode input", u);
    const p = u.length;
    if (p < 8 || f !== !1 && p > f)
      throw new TypeError(`invalid string length: ${p} (${u}). Expected (8..${f})`);
    const y = u.toLowerCase();
    if (u !== y && u !== u.toUpperCase())
      throw new Error("String must be lowercase or uppercase");
    const w = y.lastIndexOf("1");
    if (w === 0 || w === -1)
      throw new Error('Letter "1" must be present between prefix and data only');
    const g = y.slice(0, w), b = y.slice(w + 1);
    if (b.length < 6)
      throw new Error("Data must be at least 6 characters long");
    const v = Vu.decode(b).slice(0, -6), x = zy(g, v, t);
    if (!b.endsWith(x))
      throw new Error(`Invalid checksum in ${u}: expected "${x}"`);
    return { prefix: g, words: v };
  }
  const c = $y(s);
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
const Hy = /* @__PURE__ */ Ub("bech32"), Ly = /* @__PURE__ */ Ub("bech32m");
/*! scure-bip32 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const gc = gr.ProjectivePoint, Yl = $b(ap);
function My(e) {
  Gt(e);
  const t = e.length === 0 ? "0" : qi(e);
  return BigInt("0x" + t);
}
function kA(e) {
  if (typeof e != "bigint")
    throw new Error("bigint expected");
  return cs(e.toString(16).padStart(64, "0"));
}
const xA = Jm("Bitcoin seed"), Xl = { private: 76066276, public: 76067358 }, Jl = 2147483648, _A = (e) => gA(ap(e)), SA = (e) => Mo(e).getUint32(0, !1), mc = (e) => {
  if (!Number.isSafeInteger(e) || e < 0 || e > 2 ** 32 - 1)
    throw new Error("invalid number, should be from 0 to 2**32-1, got " + e);
  const t = new Uint8Array(4);
  return Mo(t).setUint32(0, e, !1), t;
};
class ii {
  get fingerprint() {
    if (!this.pubHash)
      throw new Error("No publicKey set!");
    return SA(this.pubHash);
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
    return Yl.encode(this.serialize(this.versions.private, nn(new Uint8Array([0]), t)));
  }
  get publicExtendedKey() {
    if (!this.pubKey)
      throw new Error("No public key");
    return Yl.encode(this.serialize(this.versions.public, this.pubKey));
  }
  static fromMasterSeed(t, n = Xl) {
    if (Gt(t), 8 * t.length < 128 || 8 * t.length > 512)
      throw new Error("HDKey: seed length must be between 128 and 512 bits; 256 bits is advised, got " + t.length);
    const r = yd(Py, xA, t);
    return new ii({
      versions: n,
      chainCode: r.slice(32),
      privateKey: r.slice(0, 32)
    });
  }
  static fromExtendedKey(t, n = Xl) {
    const r = Yl.decode(t), i = Mo(r), o = i.getUint32(0, !1), a = {
      versions: n,
      depth: r[4],
      parentFingerprint: i.getUint32(5, !1),
      index: i.getUint32(9, !1),
      chainCode: r.slice(13, 45)
    }, s = r.slice(45), c = s[0] === 0;
    if (o !== n[c ? "private" : "public"])
      throw new Error("Version mismatch");
    return c ? new ii({ ...a, privateKey: s.slice(1) }) : new ii({ ...a, publicKey: s });
  }
  static fromJSON(t) {
    return ii.fromExtendedKey(t.xpriv);
  }
  constructor(t) {
    if (this.depth = 0, this.index = 0, this.chainCode = null, this.parentFingerprint = 0, !t || typeof t != "object")
      throw new Error("HDKey.constructor must not be called directly");
    if (this.versions = t.versions || Xl, this.depth = t.depth || 0, this.chainCode = t.chainCode || null, this.index = t.index || 0, this.parentFingerprint = t.parentFingerprint || 0, !this.depth && (this.parentFingerprint || this.index))
      throw new Error("HDKey: zero depth with non-zero index/parent fingerprint");
    if (t.publicKey && t.privateKey)
      throw new Error("HDKey: publicKey and privateKey at same time.");
    if (t.privateKey) {
      if (!gr.utils.isValidPrivateKey(t.privateKey))
        throw new Error("Invalid private key");
      this.privKey = typeof t.privateKey == "bigint" ? t.privateKey : My(t.privateKey), this.privKeyBytes = kA(this.privKey), this.pubKey = gr.getPublicKey(t.privateKey, !0);
    } else if (t.publicKey)
      this.pubKey = gc.fromHex(t.publicKey).toRawBytes(!0);
    else
      throw new Error("HDKey: no public or private key provided");
    this.pubHash = _A(this.pubKey);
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
      if (!Number.isSafeInteger(s) || s >= Jl)
        throw new Error("Invalid index");
      o[2] === "'" && (s += Jl), r = r.deriveChild(s);
    }
    return r;
  }
  deriveChild(t) {
    if (!this.pubKey || !this.chainCode)
      throw new Error("No publicKey or chainCode set");
    let n = mc(t);
    if (t >= Jl) {
      const s = this.privateKey;
      if (!s)
        throw new Error("Could not derive hardened child key");
      n = nn(new Uint8Array([0]), s, n);
    } else
      n = nn(this.pubKey, n);
    const r = yd(Py, this.chainCode, n), i = My(r.slice(0, 32)), o = r.slice(32);
    if (!gr.utils.isValidPrivateKey(i))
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
        const s = tn(this.privKey + i, gr.CURVE.n);
        if (!gr.utils.isValidPrivateKey(s))
          throw new Error("The tweak was out of range or the resulted private key is invalid");
        a.privateKey = s;
      } else {
        const s = gc.fromHex(this.pubKey).add(gc.fromPrivateKey(i));
        if (s.equals(gc.ZERO))
          throw new Error("The tweak was equal to negative P, which made the result key invalid");
        a.publicKey = s.toRawBytes(!0);
      }
      return new ii(a);
    } catch {
      return this.deriveChild(t + 1);
    }
  }
  sign(t) {
    if (!this.privateKey)
      throw new Error("No privateKey set!");
    return Gt(t, 32), gr.sign(t, this.privKey).toCompactRawBytes();
  }
  verify(t, n) {
    if (Gt(t, 32), Gt(n, 64), !this.publicKey)
      throw new Error("No publicKey set!");
    let r;
    try {
      r = gr.Signature.fromCompact(n);
    } catch {
      return !1;
    }
    return gr.verify(r, t, this.publicKey);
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
    return Gt(n, 33), nn(mc(t), new Uint8Array([this.depth]), mc(this.parentFingerprint), mc(this.index), this.chainCode, n);
  }
}
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function AA(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function qa(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function ma(e, ...t) {
  if (!AA(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function zb(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  qa(e.outputLen), qa(e.blockLen);
}
function kd(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function EA(e, t) {
  ma(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function io(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Vc(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Hn(e, t) {
  return e << 32 - t | e >>> t;
}
function Hb(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function up(e) {
  return typeof e == "string" && (e = Hb(e)), ma(e), e;
}
function Ny(e) {
  return typeof e == "string" && (e = Hb(e)), ma(e), e;
}
function IA(e, t) {
  if (t !== void 0 && {}.toString.call(t) !== "[object Object]")
    throw new Error("options should be object or undefined");
  return Object.assign(e, t);
}
let Lb = class {
};
function Mb(e) {
  const t = (r) => e().update(up(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
class Nb extends Lb {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, zb(t);
    const r = up(n);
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
    this.oHash.update(o), io(o);
  }
  update(t) {
    return kd(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    kd(this), ma(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const Db = (e, t, n) => new Nb(e, t).update(n).digest();
Db.create = (e, t) => new Nb(e, t);
function PA(e, t, n, r) {
  zb(e);
  const i = IA({ dkLen: 32, asyncTick: 10 }, r), { c: o, dkLen: a, asyncTick: s } = i;
  if (qa(o), qa(a), qa(s), o < 1)
    throw new Error("iterations (c) should be >= 1");
  const c = Ny(t), d = Ny(n), l = new Uint8Array(a), u = Db.create(e, c), f = u._cloneInto().update(d);
  return { c: o, dkLen: a, asyncTick: s, DK: l, PRF: u, PRFSalt: f };
}
function CA(e, t, n, r, i) {
  return e.destroy(), t.destroy(), r && r.destroy(), io(i), n;
}
function TA(e, t, n, r) {
  const { c: i, dkLen: o, DK: a, PRF: s, PRFSalt: c } = PA(e, t, n, r);
  let d;
  const l = new Uint8Array(4), u = Vc(l), f = new Uint8Array(s.outputLen);
  for (let p = 1, y = 0; y < o; p++, y += s.outputLen) {
    const w = a.subarray(y, y + s.outputLen);
    u.setInt32(0, p, !1), (d = c._cloneInto(d)).update(l).digestInto(f), w.set(f.subarray(0, w.length));
    for (let g = 1; g < i; g++) {
      s._cloneInto(d).update(f).digestInto(f);
      for (let b = 0; b < w.length; b++)
        w[b] ^= f[b];
    }
  }
  return CA(s, c, a, d, f);
}
function OA(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), a = Number(n >> i & o), s = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, a, r), e.setUint32(t + d, s, r);
}
function RA(e, t, n) {
  return e & t ^ ~e & n;
}
function BA(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Fb = class extends Lb {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Vc(this.buffer);
  }
  update(t) {
    kd(this), t = up(t), ma(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = Vc(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    kd(this), EA(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, io(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    OA(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const s = Vc(t), c = this.outputLen;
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
const Gr = /* @__PURE__ */ Uint32Array.from([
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
]), bc = /* @__PURE__ */ BigInt(2 ** 32 - 1), Dy = /* @__PURE__ */ BigInt(32);
function KA(e, t = !1) {
  return t ? { h: Number(e & bc), l: Number(e >> Dy & bc) } : { h: Number(e >> Dy & bc) | 0, l: Number(e & bc) | 0 };
}
function $A(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: a, l: s } = KA(e[o], t);
    [r[o], i[o]] = [a, s];
  }
  return [r, i];
}
const Fy = (e, t, n) => e >>> n, jy = (e, t, n) => e << 32 - n | t >>> n, Ao = (e, t, n) => e >>> n | t << 32 - n, Eo = (e, t, n) => e << 32 - n | t >>> n, vc = (e, t, n) => e << 64 - n | t >>> n - 32, kc = (e, t, n) => e >>> n - 32 | t << 64 - n;
function yr(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const UA = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), zA = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, HA = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), LA = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, MA = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), NA = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, DA = /* @__PURE__ */ Uint32Array.from([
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
]), Zr = /* @__PURE__ */ new Uint32Array(64);
let FA = class extends Fb {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = Gr[0] | 0, this.B = Gr[1] | 0, this.C = Gr[2] | 0, this.D = Gr[3] | 0, this.E = Gr[4] | 0, this.F = Gr[5] | 0, this.G = Gr[6] | 0, this.H = Gr[7] | 0;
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
      Zr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Zr[u - 15], p = Zr[u - 2], y = Hn(f, 7) ^ Hn(f, 18) ^ f >>> 3, w = Hn(p, 17) ^ Hn(p, 19) ^ p >>> 10;
      Zr[u] = w + Zr[u - 7] + y + Zr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Hn(s, 6) ^ Hn(s, 11) ^ Hn(s, 25), p = l + f + RA(s, c, d) + DA[u] + Zr[u] | 0, w = (Hn(r, 2) ^ Hn(r, 13) ^ Hn(r, 22)) + BA(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    io(Zr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), io(this.buffer);
  }
};
const jb = $A([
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
].map((e) => BigInt(e))), jA = jb[0], VA = jb[1], Yr = /* @__PURE__ */ new Uint32Array(80), Xr = /* @__PURE__ */ new Uint32Array(80);
class WA extends Fb {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = At[0] | 0, this.Al = At[1] | 0, this.Bh = At[2] | 0, this.Bl = At[3] | 0, this.Ch = At[4] | 0, this.Cl = At[5] | 0, this.Dh = At[6] | 0, this.Dl = At[7] | 0, this.Eh = At[8] | 0, this.El = At[9] | 0, this.Fh = At[10] | 0, this.Fl = At[11] | 0, this.Gh = At[12] | 0, this.Gl = At[13] | 0, this.Hh = At[14] | 0, this.Hl = At[15] | 0;
  }
  // prettier-ignore
  get() {
    const { Ah: t, Al: n, Bh: r, Bl: i, Ch: o, Cl: a, Dh: s, Dl: c, Eh: d, El: l, Fh: u, Fl: f, Gh: p, Gl: y, Hh: w, Hl: g } = this;
    return [t, n, r, i, o, a, s, c, d, l, u, f, p, y, w, g];
  }
  // prettier-ignore
  set(t, n, r, i, o, a, s, c, d, l, u, f, p, y, w, g) {
    this.Ah = t | 0, this.Al = n | 0, this.Bh = r | 0, this.Bl = i | 0, this.Ch = o | 0, this.Cl = a | 0, this.Dh = s | 0, this.Dl = c | 0, this.Eh = d | 0, this.El = l | 0, this.Fh = u | 0, this.Fl = f | 0, this.Gh = p | 0, this.Gl = y | 0, this.Hh = w | 0, this.Hl = g | 0;
  }
  process(t, n) {
    for (let x = 0; x < 16; x++, n += 4)
      Yr[x] = t.getUint32(n), Xr[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const m = Yr[x - 15] | 0, k = Xr[x - 15] | 0, O = Ao(m, k, 1) ^ Ao(m, k, 8) ^ Fy(m, k, 7), B = Eo(m, k, 1) ^ Eo(m, k, 8) ^ jy(m, k, 7), K = Yr[x - 2] | 0, T = Xr[x - 2] | 0, F = Ao(K, T, 19) ^ vc(K, T, 61) ^ Fy(K, T, 6), q = Eo(K, T, 19) ^ kc(K, T, 61) ^ jy(K, T, 6), I = HA(B, q, Xr[x - 7], Xr[x - 16]), E = LA(I, O, F, Yr[x - 7], Yr[x - 16]);
      Yr[x] = E | 0, Xr[x] = I | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: a, Ch: s, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: y, Gh: w, Gl: g, Hh: b, Hl: v } = this;
    for (let x = 0; x < 80; x++) {
      const m = Ao(u, f, 14) ^ Ao(u, f, 18) ^ vc(u, f, 41), k = Eo(u, f, 14) ^ Eo(u, f, 18) ^ kc(u, f, 41), O = u & p ^ ~u & w, B = f & y ^ ~f & g, K = MA(v, k, B, VA[x], Xr[x]), T = NA(K, b, m, O, jA[x], Yr[x]), F = K | 0, q = Ao(r, i, 28) ^ vc(r, i, 34) ^ vc(r, i, 39), I = Eo(r, i, 28) ^ kc(r, i, 34) ^ kc(r, i, 39), E = r & o ^ r & s ^ o & s, _ = i & a ^ i & c ^ a & c;
      b = w | 0, v = g | 0, w = p | 0, g = y | 0, p = u | 0, y = f | 0, { h: u, l: f } = yr(d | 0, l | 0, T | 0, F | 0), d = s | 0, l = c | 0, s = o | 0, c = a | 0, o = r | 0, a = i | 0;
      const S = UA(F, I, _);
      r = zA(S, T, q, E), i = S | 0;
    }
    ({ h: r, l: i } = yr(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: a } = yr(this.Bh | 0, this.Bl | 0, o | 0, a | 0), { h: s, l: c } = yr(this.Ch | 0, this.Cl | 0, s | 0, c | 0), { h: d, l } = yr(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = yr(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: y } = yr(this.Fh | 0, this.Fl | 0, p | 0, y | 0), { h: w, l: g } = yr(this.Gh | 0, this.Gl | 0, w | 0, g | 0), { h: b, l: v } = yr(this.Hh | 0, this.Hl | 0, b | 0, v | 0), this.set(r, i, o, a, s, c, d, l, u, f, p, y, w, g, b, v);
  }
  roundClean() {
    io(Yr, Xr);
  }
  destroy() {
    io(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
const qA = /* @__PURE__ */ Mb(() => new FA()), GA = /* @__PURE__ */ Mb(() => new WA());
/*! scure-bip39 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const ZA = (e) => e[0] === "あいこくしん";
function Vb(e) {
  if (typeof e != "string")
    throw new TypeError("invalid mnemonic type: " + typeof e);
  return e.normalize("NFKD");
}
function Wb(e) {
  const t = Vb(e), n = t.split(" ");
  if (![12, 15, 18, 21, 24].includes(n.length))
    throw new Error("Invalid mnemonic");
  return { nfkd: t, words: n };
}
function qb(e) {
  ma(e, 16, 20, 24, 28, 32);
}
const YA = (e) => {
  const t = 8 - e.length / 4;
  return new Uint8Array([qA(e)[0] >> t << t]);
};
function Gb(e) {
  if (!Array.isArray(e) || e.length !== 2048 || typeof e[0] != "string")
    throw new Error("Wordlist: expected array of 2048 strings");
  return e.forEach((t) => {
    if (typeof t != "string")
      throw new Error("wordlist: non-string element: " + t);
  }), wc.chain(wc.checksum(1, YA), wc.radix2(11, !0), wc.alphabet(e));
}
function Zb(e, t) {
  const { words: n } = Wb(e), r = Gb(t).decode(n);
  return qb(r), r;
}
function XA(e, t) {
  return qb(e), Gb(t).encode(e).join(ZA(t) ? "　" : " ");
}
function JA(e, t) {
  try {
    Zb(e, t);
  } catch {
    return !1;
  }
  return !0;
}
const QA = (e) => Vb("mnemonic" + e);
function eE(e, t = "") {
  return TA(GA, Wb(e).nfkd, QA(t), { c: 2048, dkLen: 64 });
}
const ba = `abandon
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
`), Qo = "bitcoin-address-types-v1", Or = 20, Yb = new TextEncoder().encode(`avibe:protected-hd-wallet:v1
`), Ni = new TextEncoder().encode(`avibe:protected-hd-seed-only:v1
`), Xb = [16, 20, 24, 28, 32], tE = ["account", "evm", "bitcoin", "bitcoin_p2pkh", "bitcoin_p2wpkh", "solana"];
function In(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new Error("invalid protected HD object");
  return e;
}
function Zn(e, t) {
  if (Object.keys(e).length !== t.length || t.some((n) => !Object.hasOwn(e, n))) throw new Error("invalid protected HD fields");
}
function fp(e) {
  if (typeof e != "number" || !Number.isInteger(e) || e < 0 || e >= Or) throw new Error("invalid protected HD account");
  return e;
}
function Jb(e) {
  const t = In(e), n = fp(t.account);
  if (t.chain === "bitcoin") {
    if (Zn(t, ["chain", "account", "address_type"]), t.address_type !== "p2pkh" && t.address_type !== "p2wpkh" && t.address_type !== "p2tr") throw new Error("invalid protected HD Bitcoin address type");
    return { chain: "bitcoin", account: n, address_type: t.address_type };
  }
  if (Zn(t, ["chain", "account"]), t.chain !== "evm" && t.chain !== "solana") throw new Error("invalid protected HD chain");
  return { chain: t.chain, account: n };
}
function ls(e, t, n = "p2tr") {
  if (fp(t), e === "evm") return `m/44'/60'/0'/0/${t}`;
  if (e === "bitcoin") {
    const r = n === "p2pkh" ? 44 : n === "p2wpkh" ? 84 : n === "p2tr" ? 86 : void 0;
    if (r === void 0) throw new Error("invalid protected HD Bitcoin address type");
    return `m/${r}'/0'/0'/0/${t}`;
  }
  if (e === "solana") return `m/44'/501'/${t}'/0'`;
  throw new Error("invalid protected HD chain");
}
function kr(e, t = !1) {
  if (typeof e != "string" || !(t ? /^[0-9a-f]{64}$/ : /^(02|03)[0-9a-f]{64}$/).test(e)) throw new Error("invalid protected HD public key");
  const n = Qe(e);
  if (t ? !Kt.utils.isValidPublicKey(n, !1) : !Pe.utils.isValidPublicKey(n)) throw new Error("invalid protected HD public key");
  return e;
}
function fo(e) {
  const t = In(e);
  if (Zn(t, ["kind", "profile", "accounts"]), t.kind !== "hd-seed" || t.profile !== Qo || !Array.isArray(t.accounts) || t.accounts.length !== Or) throw new Error("invalid protected HD profile/table");
  return { kind: "hd-seed", profile: Qo, accounts: t.accounts.map((n, r) => {
    const i = In(n);
    if (Zn(i, tE), fp(i.account) !== r) throw new Error("protected HD accounts must be ordered 0..19");
    return { account: r, evm: kr(i.evm), bitcoin: kr(i.bitcoin), solana: kr(i.solana, !0), bitcoin_p2pkh: kr(i.bitcoin_p2pkh), bitcoin_p2wpkh: kr(i.bitcoin_p2wpkh) };
  }) };
}
function nE(e) {
  if (!Xb.includes(e.entropy.length) || e.seed.length !== 64 || typeof e.passphraseRequired != "boolean") throw new Error("invalid protected HD payload");
  const t = new Uint8Array(95 + e.entropy.length);
  return t.set(Yb), t[29] = e.entropy.length, t.set(e.entropy, 30), t.set(e.seed, 30 + e.entropy.length), t[t.length - 1] = Number(e.passphraseRequired), t;
}
function Qb(e) {
  const t = e[29];
  if (!Xb.includes(t) || e.length !== 95 + t || Yb.some((n, r) => n !== e[r]) || ![0, 1].includes(e[e.length - 1])) throw new Error("invalid protected HD payload");
  return { entropy: e.slice(30, 30 + t), seed: e.slice(30 + t, 94 + t), passphraseRequired: e[e.length - 1] === 1 };
}
function rE(e) {
  if (e.length !== 64) throw new Error("invalid protected HD seed-only payload");
  const t = new Uint8Array(Ni.length + 64);
  return t.set(Ni), t.set(e, Ni.length), t;
}
function ev(e) {
  if (e.length === Ni.length + 64 && Ni.every((n, r) => n === e[r]))
    return e.slice(Ni.length, Ni.length + 64);
  const t = Qb(e);
  return t.entropy.fill(0), t.seed;
}
function Wu(e) {
  e?.entropy.fill(0), e?.seed.fill(0);
}
function tv(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean).join(" ");
}
function iE(e) {
  return XA(e, ba);
}
function nv(e, t) {
  const n = tv(e), r = Zb(n, ba);
  try {
    return { entropy: r, seed: eE(n, t), passphraseRequired: t.normalize("NFKD").length > 0 };
  } catch (i) {
    throw r.fill(0), i;
  }
}
function rv(e, t) {
  let n = zu($u, new TextEncoder().encode("ed25519 seed"), e);
  try {
    for (const r of [44, 501, t, 0]) {
      const i = new Uint8Array(37);
      i.set(n.subarray(0, 32), 1), new DataView(i.buffer).setUint32(33, 2147483648 + r, !1);
      let o;
      try {
        o = zu($u, n.subarray(32), i);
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
function oE(e, t, n) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const r = ii.fromMasterSeed(e);
  let i, o;
  try {
    if (i = r.derive(t), !i.privateKey) throw new Error("protected HD derivation failed");
    return o = new Uint8Array(i.privateKey), n(o);
  } finally {
    o?.fill(0), i?.wipePrivateData(), r.wipePrivateData();
  }
}
function Vy(e, t, n) {
  const r = Jb(t);
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  if (r.chain !== "solana") return oE(e, ls(r.chain, r.account, r.chain === "bitcoin" ? r.address_type : void 0), n);
  const i = rv(e, r.account);
  try {
    return n(i);
  } finally {
    i.fill(0);
  }
}
function us(e) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const t = ii.fromMasterSeed(e);
  try {
    return Array.from({ length: Or }, (n, r) => {
      const i = (a) => {
        const s = t.derive(a);
        try {
          if (!s.publicKey) throw new Error("protected HD derivation failed");
          return J(s.publicKey);
        } finally {
          s.wipePrivateData();
        }
      }, o = rv(e, r);
      try {
        return { account: r, evm: i(ls("evm", r)), bitcoin: i(ls("bitcoin", r)), solana: J(Kt.getPublicKey(o)), bitcoin_p2pkh: i(`m/44'/0'/0'/0/${r}`), bitcoin_p2wpkh: i(`m/84'/0'/0'/0/${r}`) };
      } finally {
        o.fill(0);
      }
    });
  } finally {
    t.wipePrivateData();
  }
}
function ll(e) {
  const t = Qe(kr(e.evm)), n = J(fd(Pe.Point.fromBytes(t).toBytes(!1).slice(1)).slice(-20)), r = J(fd(new TextEncoder().encode(n))), i = (d) => Xf(ue(Qe(kr(d)))), o = Qe(kr(e.bitcoin)).slice(1), a = BigInt(`0x${J(ei.utils.taggedHash("TapTweak", o))}`);
  if (a >= Pe.Point.Fn.ORDER) throw new Error("invalid protected HD Taproot tweak");
  const s = Pe.Point.fromBytes(new Uint8Array([2, ...o])), c = a === 0n ? s : s.add(Pe.Point.BASE.multiply(a));
  if (c.equals(Pe.Point.ZERO)) throw new Error("invalid protected HD Taproot output");
  return {
    eth: "0x" + [...n].map((d, l) => parseInt(r[l], 16) >= 8 ? d.toUpperCase() : d).join(""),
    btc_legacy: vA(ue).encode(new Uint8Array([0, ...i(e.bitcoin_p2pkh)])),
    btc_segwit: Hy.encode("bc", [0, ...Hy.toWords(i(e.bitcoin_p2wpkh))]),
    btc_taproot: Ly.encode("bc", [1, ...Ly.toWords(c.toBytes(!0).slice(1))]),
    solana: Kb.encode(Qe(kr(e.solana, !0)))
  };
}
function pp(e) {
  const t = JSON.stringify([e.ciphertext, e.nonce, e.wrap_meta]).replace(/[\u007f-\uffff]/g, (n) => "\\u" + n.charCodeAt(0).toString(16).padStart(4, "0"));
  return J(ue(new TextEncoder().encode(t)));
}
function xd(e) {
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
  return r(t, 1), In(t);
}
function Di(e, t) {
  if (typeof e != "string" || e.length > Math.ceil(Math.max(...t) / 3) * 4 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) throw new Error("invalid protected HD base64");
  const n = Uint8Array.from(atob(e), (r) => r.charCodeAt(0));
  if (!t.includes(n.length) || btoa(String.fromCharCode(...n)) !== e) throw new Error("invalid protected HD field length/encoding");
  return n;
}
function aE(e, t) {
  if (t.v !== 1 || t.scheme !== "machine-aesgcm-v1") throw new Error("invalid protected HD envelope version/scheme");
  Di(e.nonce, [12]), Di(e.ciphertext, [112, 127, 131, 135, 139, 143]), Di(t.dek_nonce, [12]), Di(t.wrapped_dek, [48]);
}
const Wy = { '"': 34, "\\": 92, "/": 47, b: 8, f: 12, n: 10, r: 13, t: 9 };
function sE(e) {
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
          if (!Object.hasOwn(Wy, u)) return !1;
          l = Wy[u];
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
const ea = "hpke-x25519-hkdfsha256-aes256gcm-v1", iv = "avault:blind-box:v1", cE = "avault:blind-box:aad:v1", fs = "machine-aesgcm-v1", ul = 1, dE = 2, lE = "avault:passkey-probe-salt:v1\0", uE = "avault:passkey-probe-fp:v1\0", fl = "ecdsa-secp256k1-recoverable", ps = "ed25519", _d = "ecdsa-secp256k1-der", hp = "schnorr-secp256k1-bip340", hs = "schnorr-secp256k1-bip341-keypath", Ce = 32, Yn = 12, ir = 32, fE = "avault:protected-vmk:kek-passkey:v1", pE = "avibe:vault:root-unlock-proof-key:v1", hE = `avibe:vault:root-unlock-proof:v1
`, yE = /^[A-Za-z_][A-Za-z0-9_]*$/, wE = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/, gE = "avault:protected-root-meta:v1", mE = new TextEncoder(), bE = new TextDecoder();
function yp(e) {
  switch (e) {
    case ps:
    case fl:
    case _d:
    case hp:
    case hs:
      return e;
    default:
      throw new Error("unsupported signing scheme");
  }
}
function Rr(e) {
  if (e === void 0 || e === "secp256k1") return "secp256k1";
  if (e === "ed25519") return e;
  throw new Error("unsupported signing curve");
}
function wp(e) {
  if (yp(e), e === ps) throw new Error("Ed25519 requires exact-message signing, not a digest");
}
function ke(e, t = "bytes") {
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
function ut(e) {
  const t = ke(e), n = new ArrayBuffer(t.byteLength);
  return new Uint8Array(n).set(t), t.fill(0), n;
}
function qe(e) {
  return mE.encode(e);
}
function ys(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(ys).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${ys(t[n])}`).join(",")}}`;
}
function Pn(e) {
  const t = new Uint8Array(e);
  return crypto.getRandomValues(t), t;
}
function ee(e) {
  const t = ke(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return t.fill(0), btoa(n);
}
function G(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = t.padEnd(Math.ceil(t.length / 4) * 4, "=");
  return Uint8Array.from(atob(n), (r) => r.charCodeAt(0));
}
function on(e) {
  return Qe(e.startsWith("0x") ? e.slice(2) : e);
}
function qy(e) {
  return /^(0x)?[0-9a-fA-F]+$/.test(e) && (e.startsWith("0x"), e.length % 2 === 0) ? on(e) : G(e);
}
function vE(e) {
  return J(ke(e));
}
function va(e, t = "bytes") {
  return ke(e, t);
}
function ve(e, t, n) {
  if (e.length !== t)
    throw new Error(`${n} must be ${t} bytes`);
}
function an(e) {
  e && new Uint8Array(e).fill(0);
}
async function ws(e, t, n, r) {
  let i, o, a, s;
  try {
    i = ut(e), o = ut(t), a = ut(n), s = r ? ut(r) : void 0;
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
    an(i), an(o), an(a), an(s);
  }
}
async function Ls(e, t, n, r) {
  let i, o, a, s;
  try {
    i = ut(e), o = ut(t), a = ut(n), s = r ? ut(r) : void 0;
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
    an(i), an(o), an(a), an(s);
  }
}
async function kE(e, t, n, r) {
  let i, o, a;
  try {
    i = ut(e), o = ut(t), a = ut(n);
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
    an(i), an(o), an(a);
  }
}
async function ov(e, t) {
  const n = ke(e, "passkey PRF output");
  try {
    const r = ke(t, "passkey PRF salt");
    try {
      if (n.length === 0)
        throw new Error("passkey PRF output is empty");
      return ve(r, ir, "passkey PRF salt"), await kE(n, r, qe(fE), Ce);
    } finally {
      r.fill(0);
    }
  } finally {
    n.fill(0);
  }
}
function gs() {
  return Pn(Ce);
}
function qu() {
  return Pn(ir);
}
function pl(e) {
  const t = ke(e, "passkey PRF salt");
  try {
    return ve(t, ir, "passkey PRF salt"), { prf: { eval: { first: ut(t) } } };
  } finally {
    t.fill(0);
  }
}
function Ne(e) {
  const t = typeof e == "string" ? JSON.parse(e) : e;
  if (t?.v !== ul || !Array.isArray(t.copies))
    throw new Error("invalid protected wrap_meta");
  return t;
}
async function Ga(e, t, n) {
  let r, i, o;
  try {
    r = ke(e, "VMK"), ve(r, Ce, "VMK");
    const a = (n?.forbiddenNonces ?? []).map((d) => ke(d, "forbidden nonce"));
    let s = Pn(Yn);
    if (a.some((d) => oe(d, s)) && (s = Pn(Yn)), a.some((d) => oe(d, s)))
      throw new Error("fresh passkey copy nonce collided with forbidden nonce");
    o = ke(t.prfSalt, "passkey PRF salt"), ve(o, ir, "passkey PRF salt"), i = await ov(t.prfOutput, o);
    const c = await ws(i, s, r);
    return {
      kind: "passkey",
      kdf: "webauthn-prf-hkdf-sha256",
      prf_salt: ee(o),
      nonce: ee(s),
      wrapped: ee(c),
      ...t.credentialId ? { credential_id: t.credentialId } : {}
    };
  } finally {
    i?.fill(0), o?.fill(0), r?.fill(0);
  }
}
async function gp(e, t) {
  const n = ke(e, "VMK");
  try {
    if (ve(n, Ce, "VMK"), t.length === 0)
      throw new Error("at least one protected unlock factor is required");
    if (t.length > dE)
      throw new Error("too many protected unlock factors");
    if (t.length > 1) {
      const o = ke(t[0].prfSalt, "passkey PRF salt");
      ve(o, ir, "passkey PRF salt");
      const a = [];
      for (const s of t) {
        const c = ke(s.prfSalt, "passkey PRF salt");
        if (ve(c, ir, "passkey PRF salt"), !oe(c, o))
          throw new Error("mismatched passkey PRF salt across copies");
        if (s.credentialId !== void 0) {
          const d = G(s.credentialId);
          if (d.length === 0) throw new Error("invalid passkey credential_id");
          if (a.some((l) => oe(l, d)))
            throw new Error("duplicate passkey credential_id across copies");
          a.push(d);
        }
      }
    }
    const r = [], i = [];
    for (const o of t) {
      const a = await Ga(n, o, { forbiddenNonces: i });
      i.push(G(a.nonce)), r.push(a);
    }
    return JSON.stringify({ v: ul, copies: r });
  } finally {
    n.fill(0);
  }
}
class av extends Error {
  constructor() {
    super("passkey copy authentication failed"), this.name = "CopyDecryptAuthError";
  }
}
async function xE(e, t) {
  const n = G(e.prf_salt);
  if (t.prfSalt && ee(t.prfSalt) !== e.prf_salt)
    throw n.fill(0), new Error("passkey PRF salt does not match copy");
  const r = G(e.nonce), i = G(e.wrapped), o = await ov(t.prfOutput, n);
  try {
    return await Ls(o, r, i);
  } catch (a) {
    throw typeof a == "object" && a !== null && a.name === "OperationError" ? new av() : a;
  } finally {
    o.fill(0), n.fill(0);
  }
}
function hl(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  if (t.kind !== "passkey" || typeof t.prf_salt != "string" || typeof t.nonce != "string" || typeof t.wrapped != "string")
    return !1;
  try {
    return !(G(t.prf_salt).length !== ir || G(t.nonce).length !== Yn || G(t.wrapped).length !== Ce + 16 || t.credential_id !== void 0 && t.credential_id !== null && t.credential_id !== "" && (typeof t.credential_id != "string" || G(t.credential_id).length === 0));
  } catch {
    return !1;
  }
}
function _E(e) {
  if (!hl(e)) return !1;
  const t = e;
  return !(t.credential_id !== void 0 && (typeof t.credential_id != "string" || t.credential_id.length === 0));
}
function SE(e, t) {
  if (e.length <= 1) return !1;
  const n = e[t];
  if (!hl(n)) return !0;
  const r = G(n.prf_salt), i = [G(n.nonce)], o = typeof n.credential_id == "string" && n.credential_id.length > 0, a = o ? [G(n.credential_id)] : [];
  for (let s = 0; s < e.length; s++) {
    if (s === t) continue;
    const c = e[s];
    if (!_E(c)) return !0;
    const d = G(c.prf_salt);
    if (!oe(d, r)) return !0;
    const l = G(c.nonce);
    if (i.some((u) => oe(u, l))) return !0;
    if (i.push(l), c.credential_id !== void 0) {
      const u = G(c.credential_id);
      if (a.some((f) => oe(f, u))) return !0;
      a.push(u);
    } else
      return !0;
  }
  return !o;
}
function Gy(e, t) {
  if (!(typeof e.credential_id != "string" || e.credential_id.length === 0 || !t.credentialId && t.credentialIdBytes === void 0))
    try {
      const n = G(e.credential_id), r = t.credentialIdBytes !== void 0 ? ke(t.credentialIdBytes, "credentialId") : G(t.credentialId);
      return n.length === 0 || r.length === 0 ? void 0 : oe(r, n);
    } catch {
      return;
    }
}
async function ms(e, t) {
  const n = Ne(e), r = [], i = [], o = [];
  for (const [d, l] of n.copies.entries())
    typeof l != "object" || l === null || l.kind !== "passkey" || (Gy(l, t) === !0 ? r.push(d) : l.credential_id ? o.push(d) : i.push(d));
  let a = !1, s = null, c = !1;
  for (const d of [...r, ...i, ...o]) {
    const l = n.copies[d];
    try {
      const u = await xE(l, t);
      try {
        return ve(u, Ce, "VMK"), {
          vmk: u,
          copyIndex: d,
          ...typeof l.credential_id == "string" && l.credential_id.length > 0 ? { credentialId: l.credential_id } : {},
          otherCopyCorrupt: SE(n.copies, d)
        };
      } catch (f) {
        throw u.fill(0), f;
      }
    } catch (u) {
      if (u instanceof av && hl(l)) {
        a = !0;
        const f = Gy(l, t);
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
async function Wn(e, t) {
  return (await ms(e, t)).vmk;
}
function sv(e, t) {
  const n = ke(e, "passkey probe salt");
  let r;
  try {
    ve(n, ir, "passkey probe salt");
    const i = qe(lE), o = new Uint8Array(i.length + n.length);
    let a;
    try {
      o.set(i, 0), o.set(n, i.length), a = ue(o);
    } finally {
      o.fill(0);
    }
    if (t !== void 0 && (r = ke(t, "VMK PRF salt"), ve(r, ir, "VMK PRF salt"), oe(n, r) || oe(a, r)))
      throw a.fill(0), new Error("passkey probe salt collides with VMK PRF salt");
    return a;
  } finally {
    n.fill(0), r?.fill(0);
  }
}
function AE(e, t, n) {
  const r = typeof e == "string" ? G(e) : ke(e, "credentialId"), i = ke(t, "evalProbe"), o = ke(n, "prfProbeOut"), a = qe(uE);
  let s;
  try {
    if (r.length === 0 || r.length > 4294967295)
      throw new Error("credentialId must be non-empty");
    if (ve(i, ir, "evalProbe"), o.length === 0)
      throw new Error("prfProbeOut must be non-empty");
    s = new Uint8Array(a.length + 4 + r.length + i.length + o.length);
    let c = 0;
    return s.set(a, c), c += a.length, new DataView(s.buffer, s.byteOffset + c, 4).setUint32(0, r.length, !1), c += 4, s.set(r, c), c += r.length, s.set(i, c), c += i.length, s.set(o, c), J(ue(s));
  } finally {
    s?.fill(0), o.fill(0), i.fill(0);
  }
}
function EE(e, t, n, r) {
  try {
    if (typeof e != "string" || !/^[0-9a-f]{64}$/.test(e))
      return !1;
    const i = AE(t, n, r);
    return oe(Qe(i), Qe(e));
  } finally {
    r instanceof Uint8Array && r.fill(0);
  }
}
function mp(e) {
  const t = [], n = Ne(e).copies;
  for (let r = 0; r < n.length; r++) {
    const i = n[r];
    hl(i) && t.push({
      copyIndex: r,
      entry: {
        prfSalt: G(i.prf_salt),
        ...typeof i.credential_id == "string" && i.credential_id.length > 0 ? { credentialId: i.credential_id } : {}
      }
    });
  }
  return t;
}
function li(e) {
  return mp(e).map((t) => t.entry);
}
function cv(e) {
  const t = { ...Ne(e) };
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return J(ue(qe(ys(t))));
}
async function dv(e, t) {
  if (typeof t != "string" || !/^[0-9a-f]{64}$/.test(t))
    throw new Error("rootSha256 must be 64 lowercase hex characters");
  const n = ke(e, "VMK");
  let r;
  try {
    ve(n, Ce, "VMK"), r = ut(n);
    const i = await crypto.subtle.importKey("raw", r, "HKDF", !1, ["deriveKey"]), o = await crypto.subtle.deriveKey(
      {
        name: "HKDF",
        hash: "SHA-256",
        salt: new Uint8Array(0),
        info: qe(pE)
      },
      i,
      { name: "HMAC", hash: "SHA-256", length: 256 },
      !1,
      ["sign"]
    ), a = await crypto.subtle.sign("HMAC", o, ut(qe(hE + t)));
    return new Uint8Array(a);
  } finally {
    n.fill(0), an(r);
  }
}
async function IE(e, t) {
  const n = cv(t);
  let r;
  try {
    return r = await dv(e, n), { rootSha256: n, rootUnlockProof: J(r) };
  } finally {
    r?.fill(0);
  }
}
async function PE(e, t) {
  const n = cv(t);
  let r;
  try {
    return r = await dv(e, n), { rootSha256: n, rollbackClearCommitment: J(ue(r)) };
  } finally {
    r?.fill(0);
  }
}
function bs(e, t) {
  const n = Ne(e);
  return JSON.stringify({
    ...n,
    rp_id: t.rpId,
    vault_user_handle: t.vaultUserHandle
  });
}
function bp(e) {
  const t = Ne(e);
  return delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, JSON.stringify(t);
}
function vp(e) {
  if (e.kind === "hd-seed") {
    if (e.publicKey !== void 0 || e.curve !== void 0 || !e.hd) throw new Error("invalid protected HD context");
    return fo(e.hd);
  }
  if (e.hd !== void 0) throw new Error("protected HD table requires HD metadata");
  if (!e.kind) {
    if (e.curve !== void 0) throw new Error("protected record curve requires keypair metadata");
    return;
  }
  const t = Rr(e.curve);
  if (e.kind === "static") {
    if (e.curve !== void 0) throw new Error("static protected records cannot carry a curve");
    return { kind: "static" };
  }
  if (e.kind === "keypair") {
    if (typeof e.publicKey != "string" || e.publicKey.length === 0)
      throw new Error("keypair protected record requires a public key");
    return t === "ed25519" && Sp(e.publicKey), {
      kind: "keypair",
      public_key: e.publicKey.toLowerCase(),
      ...t === "ed25519" ? { curve: t } : {}
    };
  }
  throw new Error("unsupported protected record kind");
}
function CE(e) {
  if (e === void 0) return;
  if (typeof e != "object" || e === null)
    throw new Error("protected record metadata is invalid");
  const t = e;
  if (t.kind === "hd-seed") return fo(t);
  if (t.curve !== void 0 && t.curve !== "ed25519")
    throw new Error("protected record metadata curve is invalid");
  if (t.kind === "static") {
    if (t.curve !== void 0) throw new Error("static protected records cannot carry a curve");
    return { kind: "static" };
  }
  if (t.kind === "keypair")
    return vp({ kind: "keypair", publicKey: t.public_key, curve: t.curve });
  throw new Error("protected record metadata kind is invalid");
}
function Kn(e, t) {
  return t?.kind === "hd-seed" ? { name: e, kind: "hd-seed", hd: fo(t) } : {
    name: e,
    ...t ? { kind: t.kind } : {},
    ...t?.public_key ? { publicKey: t.public_key } : {},
    ...t?.curve ? { curve: t.curve } : {}
  };
}
function yl(e) {
  return qe(
    ys({
      domain: "avault:protected-record:aad:v2",
      name: e.kind === "keypair" || e.kind === "hd-seed" ? ui(e.name) : Cr(e.name),
      scheme: e.scheme ?? fs,
      version: e.version ?? ul,
      record: vp(e) ?? null
    })
  );
}
async function Gi(e, t, n) {
  const r = ke(t, "VMK"), i = Pn(Ce);
  let o;
  try {
    ve(r, Ce, "VMK"), o = ke(e, "value");
    const a = yl(n), s = Pn(Yn), c = await ws(i, s, o, a), d = Pn(Yn), l = await ws(r, d, i, a);
    return {
      ciphertext: ee(c),
      nonce: ee(s),
      dek_nonce: ee(d),
      wrapped_dek: ee(l)
    };
  } finally {
    i.fill(0), r.fill(0), o?.fill(0);
  }
}
async function kp(e, t, n) {
  const r = ke(t, "VMK");
  try {
    ve(r, Ce, "VMK");
    const i = await Ls(
      r,
      G(e.dek_nonce),
      G(e.wrapped_dek),
      yl(n)
    );
    try {
      return ve(i, Ce, "DEK"), i;
    } catch (o) {
      throw i.fill(0), o;
    }
  } finally {
    r.fill(0);
  }
}
async function TE(e, t, n, r) {
  let i, o, a;
  try {
    i = ke(t, "old VMK"), o = ke(n, "new VMK"), ve(i, Ce, "old VMK"), ve(o, Ce, "new VMK");
    const s = G(e.dek_nonce);
    ve(s, Yn, "DEK nonce");
    const c = G(e.wrapped_dek);
    ve(c, Ce + 16, "wrapped DEK");
    const d = yl(r);
    a = await Ls(i, s, c, d), ve(a, Ce, "DEK");
    let l = Pn(Yn);
    if (oe(l, s) && (l = Pn(Yn)), oe(l, s))
      throw new Error("fresh DEK nonce collided with previous nonce");
    const u = await ws(o, l, a, d);
    return {
      dek_nonce: ee(l),
      wrapped_dek: ee(u)
    };
  } finally {
    a?.fill(0), i?.fill(0), o?.fill(0);
  }
}
async function sn(e, t, n) {
  const r = await kp(e, t, n);
  try {
    return await Ls(
      r,
      G(e.nonce),
      G(e.ciphertext),
      yl(n)
    );
  } finally {
    r.fill(0);
  }
}
function Zi(e, t, n) {
  const r = Ne(t);
  if ("dek_nonce" in r || "wrapped_dek" in r)
    throw new Error("vmk wrap_meta must not already carry a wrapped DEK");
  if ("scheme" in r && r.scheme !== fs)
    throw new Error("protected wrap_meta has unsupported scheme");
  const i = n ? vp(n) : void 0;
  return {
    ciphertext: e.ciphertext,
    nonce: e.nonce,
    wrap_meta: JSON.stringify({
      ...r,
      scheme: fs,
      ...i ? { record_meta: i } : {},
      dek_nonce: e.dek_nonce,
      wrapped_dek: e.wrapped_dek
    })
  };
}
function Ut(e) {
  const t = sE(e.wrap_meta), n = Ne(t ? xd(e.wrap_meta) : e.wrap_meta);
  if (n.record_meta?.kind === "hd-seed") {
    const c = t ? n : xd(e.wrap_meta);
    aE(e, c);
  }
  const { dek_nonce: r, wrapped_dek: i, record_meta: o, ...a } = n;
  if (typeof r != "string" || typeof i != "string")
    throw new Error("protected record wrap_meta is missing the wrapped DEK");
  const s = CE(o);
  return {
    sealed: { ciphertext: e.ciphertext, nonce: e.nonce, dek_nonce: r, wrapped_dek: i },
    vmkWrapMeta: JSON.stringify(a),
    ...s ? { recordMetadata: s } : {}
  };
}
function lv(e) {
  const t = { ...Ne(e) };
  return delete t.root_meta, delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, delete t.scheme, qe(ys({ domain: gE, vault: t }));
}
async function ta(e, t, n, r) {
  const i = (r?.forbiddenNonces ?? []).map((s) => ke(s, "forbidden root_meta nonce"));
  let o = Pn(Yn);
  for (let s = 0; s < 8 && i.some((c) => oe(c, o)); s++)
    o = Pn(Yn);
  if (i.some((s) => oe(s, o)))
    throw new Error("fresh root_meta nonce collided with forbidden nonce");
  const a = qe(JSON.stringify(t));
  try {
    const s = await ws(e, o, a, lv(n));
    return { v: 1, nonce: ee(o), ciphertext: ee(s) };
  } finally {
    a.fill(0);
  }
}
async function or(e, t) {
  const n = Ne(e).root_meta;
  if (!n) return null;
  if (n.v !== 1 || typeof n.nonce != "string" || typeof n.ciphertext != "string")
    throw new Error("invalid protected root metadata");
  const r = await Ls(t, G(n.nonce), G(n.ciphertext), lv(e));
  try {
    const i = JSON.parse(bE.decode(r));
    if (typeof i != "object" || i === null) throw new Error("invalid protected root metadata");
    return i;
  } finally {
    r.fill(0);
  }
}
function na(e, t) {
  const n = Ne(e);
  return JSON.stringify({ ...n, root_meta: t });
}
function uv() {
  return new U2({
    kem: new W2(),
    kdf: new z2(),
    aead: new m2()
  });
}
function xp(e) {
  return G(typeof e == "string" ? e : e.public_key);
}
async function fv(e) {
  const t = await crypto.subtle.digest("SHA-256", ut(e));
  return J(new Uint8Array(t));
}
async function OE(e) {
  return fv(xp(e));
}
function RE(e) {
  if (!e.fingerprint)
    throw new Error("protected DEK release requires a pinned avault public key fingerprint");
  return e;
}
async function BE(e) {
  const t = RE(e), n = xp(t);
  if (ve(n, Ce, "avault public key"), await fv(n) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  return t;
}
async function KE(e, t, n) {
  const r = uv(), i = xp(t);
  if (ve(i, Ce, "avault public key"), typeof t != "string" && t.fingerprint && await OE(t) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  const o = await r.kem.deserializePublicKey(i), a = typeof e == "string" ? qe(e) : ke(e, "plaintext");
  try {
    const s = await r.seal(
      { recipientPublicKey: o, info: qe(iv) },
      a,
      yv(n)
    );
    return {
      scheme: ea,
      enc: ee(new Uint8Array(s.enc)),
      ct: ee(new Uint8Array(s.ct))
    };
  } finally {
    a.fill(0);
  }
}
async function pv() {
  const e = uv(), t = await e.kem.generateKeyPair();
  let n = t.privateKey;
  const r = new Uint8Array(await e.kem.serializePublicKey(t.publicKey));
  ve(r, Ce, "standard upgrade public key");
  const i = ee(r), o = J(new Uint8Array(await crypto.subtle.digest("SHA-256", ut(r)))), a = async (s, c) => {
    if (!n)
      throw new Error("standard upgrade keypair has been destroyed");
    if (s.scheme !== ea)
      throw new Error("unsupported blind-box scheme");
    const d = G(s.enc), l = G(s.ct), u = await e.open(
      {
        recipientKey: n,
        enc: ut(d),
        info: qe(iv)
      },
      ut(l),
      ut(yv(c))
    );
    return new Uint8Array(u);
  };
  return {
    publicKeyB64: i,
    publicKeySha256: o,
    async openRaw(s, c, d) {
      const l = await DE(c, d, r);
      return a(s, l);
    },
    async openKeypairRaw(s, c, d, l, u) {
      const f = await jE(
        c,
        d,
        l,
        u,
        r
      );
      return a(s, f);
    },
    async openHdSeedRaw(s, c, d, l) {
      const u = await WE(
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
function ui(e) {
  if (typeof e != "string" || !yE.test(e))
    throw new Error("vault secret name must match ^[A-Za-z_][A-Za-z0-9_]*$");
  return e;
}
function Cr(e) {
  if (typeof e != "string" || !wE.test(e))
    throw new Error("vault record name must match ^[A-Za-z_][A-Za-z0-9_]*(\\.[a-z][a-z0-9_]{0,63})?$");
  return e;
}
function kn(e, t) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error(`${t} is required`);
  return e;
}
function _p(e) {
  const t = typeof e == "string" ? on(e) : ke(e, "digest");
  return ve(t, Ce, "digest"), t;
}
function $E(e) {
  const t = typeof e == "string" ? on(e) : ke(e, "private key");
  try {
    if (ve(t, Ce, "private key"), !Pe.utils.isValidSecretKey(t))
      throw new Error("invalid secp256k1 private key");
    return t;
  } catch (n) {
    throw t.fill(0), n;
  }
}
function fi(e, t) {
  return typeof e == "string" ? on(e) : ke(e, t);
}
function oi(e) {
  const t = fi(e, "operation hash");
  return ve(t, Ce, "operation hash"), t;
}
function Sd(e, t) {
  if (typeof e == "number" && (!Number.isSafeInteger(e) || e < 0))
    throw new Error(`${t} out of bounds`);
  const n = typeof e == "bigint" ? e : BigInt(e);
  if (n < 0n || n > 0xffffffffffffffffn)
    throw new Error(`${t} out of bounds`);
  return n;
}
function hv(e, t) {
  const n = Sd(e, t), r = new Uint8Array(8);
  return new DataView(r.buffer).setBigUint64(0, n, !1), r;
}
function UE(e) {
  return hv(e, "approval expiry");
}
function Zy(e) {
  const t = ke(e.nonce, "approval nonce");
  if (t.length < 16 || t.length > 128)
    throw new Error("approval nonce must be 16..128 bytes");
  return { approvalNonce: t, approvalExpiresAtUnix: Sd(e.expiresAtUnix, "approval expiry") };
}
function en(e, t) {
  const n = ke(t);
  if (n.length > 4294967295)
    throw new Error("blind-box AAD field is too large");
  e.push(n.length >>> 24 & 255, n.length >>> 16 & 255, n.length >>> 8 & 255, n.length & 255), e.push(...n);
}
function zE(e) {
  switch (e.purpose) {
    case "seal":
      return HE(e.name);
    case "standard-reveal":
      return {
        purpose: "standard-reveal",
        name: Cr(e.name),
        requestId: kn(e.requestId, "request id"),
        operationHash: oi(e.operationHash)
      };
    case "standard-upgrade-keypair":
      return {
        purpose: "standard-upgrade-keypair",
        name: ui(e.name),
        requestId: kn(e.requestId, "request id"),
        curve: Rr(e.curve),
        operationHash: oi(e.operationHash)
      };
    case "standard-upgrade-hd-seed":
      return {
        purpose: "standard-upgrade-hd-seed",
        name: ui(e.name),
        requestId: kn(e.requestId, "request id"),
        operationHash: oi(e.operationHash)
      };
    case "agent-deliver": {
      const t = Zy({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-deliver",
        name: Cr(e.name),
        grantId: kn(e.grantId, "grant id"),
        ttlSecs: Sd(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: oi(e.operationHash)
      };
    }
    case "agent-sign": {
      wp(e.signScheme);
      const t = Zy({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-sign",
        name: ui(e.name),
        grantId: kn(e.grantId, "grant id"),
        signScheme: e.signScheme,
        digest: _p(e.digest),
        ttlSecs: Sd(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: oi(e.operationHash)
      };
    }
    default:
      throw new Error("unsupported blind-box context purpose");
  }
}
function HE(e) {
  return { purpose: "seal", name: Cr(e) };
}
async function LE(e) {
  const t = oi(e.operationHash), n = await ME(e.name, e.ttlSecs);
  if (J(t) !== J(n))
    throw new Error("operation hash does not match release operation fields");
}
async function wl(e) {
  const t = [];
  for (const n of e)
    en(t, typeof n == "string" ? qe(n) : ke(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new Uint8Array(t)));
}
async function ME(e, t) {
  return wl(["agent-deliver", Cr(e), hv(t, "ttl seconds")]);
}
async function NE(e, t, n) {
  const r = typeof n == "string" ? G(n) : ke(n, "recipient public key");
  return ve(r, Ce, "recipient public key"), wl([
    "standard-reveal",
    kn(e, "request id"),
    Cr(t),
    r
  ]);
}
async function DE(e, t, n) {
  const r = Cr(t), i = kn(e, "request id");
  return {
    purpose: "standard-reveal",
    name: r,
    requestId: i,
    operationHash: await NE(
      i,
      r,
      n
    )
  };
}
async function FE(e, t, n, r, i) {
  const o = Rr(n), a = fi(r, "expected public key");
  ve(a, o === "ed25519" ? 32 : 33, "expected public key");
  const s = typeof i == "string" ? G(i) : ke(i, "recipient public key");
  return ve(s, Ce, "recipient public key"), wl([
    "standard-upgrade-keypair",
    kn(e, "request id"),
    ui(t),
    o,
    a,
    s
  ]);
}
async function jE(e, t, n, r, i) {
  const o = ui(t), a = kn(e, "request id"), s = Rr(n);
  return {
    purpose: "standard-upgrade-keypair",
    name: o,
    requestId: a,
    curve: s,
    operationHash: await FE(
      a,
      o,
      s,
      r,
      i
    )
  };
}
async function VE(e, t, n, r) {
  const i = fi(n.evm, "expected account0 evm public key"), o = fi(n.bitcoin, "expected account0 bitcoin public key"), a = fi(n.solana, "expected account0 solana public key");
  ve(i, 33, "expected account0 evm public key"), ve(o, 33, "expected account0 bitcoin public key"), ve(a, 32, "expected account0 solana public key");
  const s = typeof r == "string" ? G(r) : ke(r, "recipient public key");
  return ve(s, Ce, "recipient public key"), wl([
    "standard-upgrade-hd-seed",
    kn(e, "request id"),
    ui(t),
    "hd-seed",
    i,
    o,
    a,
    s
  ]);
}
async function WE(e, t, n, r) {
  const i = ui(t), o = kn(e, "request id");
  return {
    purpose: "standard-upgrade-hd-seed",
    name: i,
    requestId: o,
    operationHash: await VE(
      o,
      i,
      n,
      r
    )
  };
}
function yv(e) {
  const t = zE(e), n = t.purpose === "agent-deliver" || t.purpose === "agent-sign" ? t : null, r = t.purpose === "standard-reveal" || t.purpose === "standard-upgrade-keypair" || t.purpose === "standard-upgrade-hd-seed" ? t : null, i = new Uint8Array(), o = [...qe(cE)];
  return en(o, qe(t.purpose)), en(o, qe(t.name)), en(o, qe(fs)), en(o, new Uint8Array([ul])), en(o, n ? qe(n.grantId) : r ? qe(r.requestId) : i), en(o, i), en(
    o,
    t.purpose === "agent-sign" ? qe(t.signScheme) : t.purpose === "standard-upgrade-keypair" ? qe(t.curve) : t.purpose === "standard-upgrade-hd-seed" ? qe("hd-seed") : i
  ), en(o, t.purpose === "agent-sign" ? _p(t.digest) : i), en(o, n ? ke(n.approvalNonce, "approval nonce") : i), en(o, n ? UE(n.approvalExpiresAtUnix) : i), en(
    o,
    n ? oi(n.operationHash) : r ? oi(r.operationHash) : i
  ), new Uint8Array(o);
}
async function qE(e, t, n, r, i) {
  if (r.kind !== void 0 && r.kind !== "static")
    throw new Error("protected DEK release requires a static protected record");
  if (Cr(r.name) !== Cr(i.name))
    throw new Error("protected DEK release context name does not match record name");
  await LE(i);
  const o = await BE(n), a = await kp(e, t, r);
  try {
    return await KE(a, o, i);
  } finally {
    a.fill(0);
  }
}
function GE(e = "secp256k1") {
  if (Rr(e) === "ed25519") {
    const n = Kt.utils.randomSecretKey();
    try {
      return { privateKey: n, publicKey: J(Kt.getPublicKey(n)) };
    } catch (r) {
      throw n.fill(0), r;
    }
  }
  const t = Pe.utils.randomSecretKey();
  return { privateKey: t, publicKey: J(Pe.getPublicKey(t, !0)) };
}
function Yy(e) {
  return on(e.toString(16).padStart(Ce * 2, "0"));
}
function vs(e, t, n, r = {}) {
  if (wp(n), !r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((a) => a !== "schnorrAuxRand"))
    throw new Error("unsupported signing option; script trees are not supported");
  const i = $E(e);
  let o;
  try {
    const a = _p(t);
    if (n === fl) {
      const s = Pe.sign(a, i, { prehash: !1, lowS: !0, format: "recovered" });
      return {
        scheme: n,
        signature: J(s.slice(1)),
        recovery_id: s[0] ?? null
      };
    }
    if (n === _d)
      return {
        scheme: n,
        signature: J(Pe.sign(a, i, { prehash: !1, lowS: !0, format: "der" })),
        recovery_id: null
      };
    if (n === hp) {
      o = r.schnorrAuxRand !== void 0 ? fi(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(Ce)), ve(o, Ce, "schnorr aux randomness");
      const s = ei.sign(a, i, o);
      if (!ei.verify(s, a, ei.getPublicKey(i))) throw new Error("signing self-verification failed");
      return { scheme: n, signature: J(s), recovery_id: null };
    }
    if (n === hs) {
      const s = Pe.getPublicKey(i, !0), c = Ap(s.slice(1));
      let d = BigInt(`0x${J(i)}`);
      s[0] === 3 && (d = Ha - d);
      const l = BigInt(`0x${J(ei.utils.taggedHash("TapTweak", s.slice(1)))}`);
      if (l >= Ha) throw new Error("invalid taproot tweak");
      let u = (d + l) % Ha;
      if (u === 0n) throw new Error("invalid taproot signing key");
      let f = Yy(u);
      try {
        c.toBytes(!0)[0] === 3 && (u = Ha - u, f.fill(0), f = Yy(u)), o = r.schnorrAuxRand !== void 0 ? fi(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(Ce)), ve(o, Ce, "schnorr aux randomness");
        const p = ei.sign(a, f, o);
        if (!ei.verify(p, a, c.toBytes(!0).slice(1))) throw new Error("Taproot signing self-verification failed");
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
async function ZE(e, t, n, r, i, o = {}) {
  if (n.kind !== "keypair" || !n.publicKey)
    throw new Error("protected signing requires a keypair protected record");
  if (wp(i), Rr(n.curve) !== "secp256k1") throw new Error("digest signing requires a secp256k1 protected record");
  const a = await sn(e, t, n);
  try {
    if (J(Pe.getPublicKey(a, !0)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return vs(a, r, i, o);
  } finally {
    a.fill(0);
  }
}
function Ad(e, t) {
  const n = Jf(t), r = fi(e, "Ed25519 seed");
  try {
    ve(r, Ce, "Ed25519 seed");
    const i = Kt.sign(n, r);
    if (!Kt.verify(i, n, Kt.getPublicKey(r), { zip215: !1 }))
      throw new Error("Ed25519 signing self-verification failed");
    return { scheme: ps, signature: J(i), recovery_id: null };
  } finally {
    r.fill(0);
  }
}
function Sp(e) {
  if (!/^[0-9a-fA-F]{64}$/.test(e)) throw new Error("expected a 32-byte Ed25519 public key");
  const t = on(e);
  if (!Kt.utils.isValidPublicKey(t, !1)) throw new Error("invalid Ed25519 public key");
  return t;
}
async function YE(e, t, n, r) {
  if (n.kind !== "keypair" || n.curve !== "ed25519" || !n.publicKey)
    throw new Error("exact-message signing requires an Ed25519 keypair protected record");
  const i = Jf(r);
  if (i.length === 0) throw new Error("protected Ed25519 message must not be empty");
  Sp(n.publicKey);
  const o = await sn(e, t, n);
  try {
    if (ve(o, Ce, "Ed25519 seed"), J(Kt.getPublicKey(o)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return Ad(o, i);
  } finally {
    o.fill(0);
  }
}
function Ed(e) {
  return bv(Sp(e));
}
function wv(e) {
  const t = e.rootMetadata?.daemon?.verificationKeys?.find(
    (n) => n.alg === "ed25519" && n.keyId === e.keyId
  );
  if (!t)
    throw new Error("daemon verification key is not pinned");
  return Kt.verify(qy(e.signature), qe(e.message), qy(t.publicKey));
}
function gv(e) {
  const t = on(e.trim());
  if (t.length === 33 && (t[0] === 2 || t[0] === 3) && Pe.utils.isValidPublicKey(t))
    return t;
  if (t.length === 65 && t[0] === 4 && Pe.utils.isValidPublicKey(t))
    return Pe.Point.fromBytes(t).toBytes(!0);
  throw new Error("expected a valid secp256k1 public key");
}
const XE = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", JE = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", QE = 1, eI = 734539939, Ha = BigInt("0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141");
function tI(e) {
  return Xf(ue(e));
}
function mv(e) {
  const t = ue(ue(e)).slice(0, 4), n = new Uint8Array(e.length + t.length);
  return n.set(e), n.set(t, e.length), bv(n);
}
function bv(e) {
  let t = BigInt(`0x${J(e)}`), n = "";
  for (; t > 0n; ) {
    const i = Number(t % 58n);
    t /= 58n, n = XE[i] + n;
  }
  let r = 0;
  for (const i of e) {
    if (i !== 0) break;
    r += 1;
  }
  return "1".repeat(r) + n;
}
function nI(e) {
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
function rI(e) {
  return [...e].map((t) => t.charCodeAt(0) >>> 5).concat([0], [...e].map((t) => t.charCodeAt(0) & 31));
}
function iI(e, t, n) {
  const r = rI(e).concat(t), i = nI(r.concat([0, 0, 0, 0, 0, 0])) ^ n;
  return [0, 1, 2, 3, 4, 5].map((o) => i >>> 5 * (5 - o) & 31);
}
function oI(e, t, n) {
  let r = 0, i = 0;
  const o = [], a = (1 << n) - 1;
  for (const s of e)
    for (r = r << t | s, i += t; i >= n; )
      i -= n, o.push(r >>> i & a);
  return i && o.push(r << n - i & a), o;
}
function Gu(e, t, n) {
  const r = t === 0 ? QE : eI, i = [t].concat(oI(n, 8, 5));
  return `${e}1${i.concat(iI(e, i, r)).map((o) => JE[o]).join("")}`;
}
function vv(e) {
  const t = e.toLowerCase(), n = J(fd(qe(t)));
  return [...t].map((r, i) => /[a-f]/.test(r) && Number.parseInt(n[i], 16) >= 8 ? r.toUpperCase() : r).join("");
}
function Ap(e) {
  const t = BigInt(`0x${J(ei.utils.taggedHash("TapTweak", e))}`);
  if (t >= Ha) throw new Error("invalid taproot tweak");
  const n = Pe.Point.fromBytes(new Uint8Array([2, ...e])), r = t === 0n ? n : n.add(Pe.Point.BASE.multiply(t));
  if (r.equals(Pe.Point.ZERO)) throw new Error("invalid taproot output key");
  return r;
}
function kv(e) {
  return Ap(gv(e).slice(1)).toBytes(!0).slice(1);
}
function pi(e) {
  const t = gv(e), n = Pe.Point.fromBytes(t), r = n.toBytes(!1).slice(1), i = fd(r), o = tI(t), a = new Uint8Array(21);
  a[0] = 0, a.set(o, 1);
  const s = n.toBytes(!1).slice(1, 33), c = Ap(s);
  return {
    eth: `0x${vv(J(i.slice(-20)))}`,
    btc_legacy: mv(a),
    btc_segwit: Gu("bc", 0, o),
    btc_taproot: Gu("bc", 1, c.toBytes(!1).slice(1, 33))
  };
}
const Ep = {
  windowSeconds: 600,
  strictApprovals: !1,
  parentValueSealAllowed: !0
};
let Zu = { ...Ep };
function aI(e) {
  return e === 300 || e === 600 || e === 1800 ? e : Ep.windowSeconds;
}
function sI(e, t) {
  if (e === 300 || e === 600 || e === 1800) return e;
  throw new h("invalid_payload", `${t}.windowSeconds must be 300, 600, or 1800`);
}
function Ip(e, t = "policy") {
  if (typeof e != "object" || e === null) throw new h("invalid_payload", `${t} must be an object`);
  const n = e;
  if (typeof n.strictApprovals != "boolean") throw new h("invalid_payload", `${t}.strictApprovals must be a boolean`);
  if (typeof n.parentValueSealAllowed != "boolean")
    throw new h("invalid_payload", `${t}.parentValueSealAllowed must be a boolean`);
  return {
    windowSeconds: sI(n.windowSeconds, t),
    strictApprovals: n.strictApprovals,
    parentValueSealAllowed: n.parentValueSealAllowed
  };
}
function cI(e) {
  if (typeof e != "object" || e === null) return { ...Ep };
  const t = e;
  return {
    windowSeconds: aI(t.windowSeconds),
    strictApprovals: t.strictApprovals === !0,
    parentValueSealAllowed: t.parentValueSealAllowed !== !1
  };
}
function Pp(e) {
  return Zu = cI(e), Zu;
}
function vt() {
  return { ...Zu };
}
const dI = "avibe-vault-lock:v1:", te = {
  vmk: null,
  wrapMeta: null,
  freshSetup: !1,
  scopeId: null
};
let Ar = null, ra = null, Yi = null, ks = null, Yu = null, Tr = 0;
const Id = /* @__PURE__ */ new Set(), Za = /* @__PURE__ */ new Set();
let Ko = 0, xv = null;
const Xu = /* @__PURE__ */ new Set();
function gl(e) {
  return Xu.add(e), () => {
    Xu.delete(e);
  };
}
function _v(e) {
  for (const t of Xu)
    try {
      t(e);
    } catch {
    }
}
function lI(e) {
  xv = e;
}
function Xy() {
  return te.vmk ? "unlocked" : te.wrapMeta ? "locked" : "needs-setup";
}
function Sv(e) {
  xv?.({
    state: Xy(),
    ...Ar !== null && Xy() === "unlocked" ? { expiresAt: Ar } : {},
    reason: e
  });
}
function Cp() {
  Yi !== null && (clearTimeout(Yi), Yi = null);
}
function ia() {
  ks?.close(), ks = null, Yu = null;
}
function uI(e) {
  const t = { scopeId: e };
  Za.add(t), ml(e);
  let n = !1;
  return () => {
    n || (n = !0, Za.delete(t), !te.vmk && Lt.size === 0 && Za.size === 0 && ia());
  };
}
function Av(e) {
  const t = new TextEncoder().encode(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return btoa(n).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function fI(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619) >>> 0;
  return t.toString(16).padStart(8, "0");
}
function Tp(e) {
  const t = Ne(e);
  return typeof t.vault_user_handle == "string" && t.vault_user_handle.length > 0 ? Av(t.vault_user_handle) : `wrap-${fI(e)}`;
}
function pI(e) {
  return Av(e);
}
function ml(e) {
  if (typeof window > "u" || typeof BroadcastChannel > "u" || !e) {
    ia();
    return;
  }
  const t = `${dI}${e}`;
  Yu !== t && (ia(), Yu = t, ks = new BroadcastChannel(t), ks.onmessage = (n) => {
    const r = n.data;
    r?.type === "lock" && r.scopeId === e && jt({ broadcast: !1, reason: "manual-lock" });
  });
}
function hI() {
  te.scopeId && (ml(te.scopeId), ks?.postMessage({ type: "lock", scopeId: te.scopeId }));
}
function jn() {
  return new Error("vault-operation-aborted");
}
function Ev(e = {}) {
  Tr += 1;
  for (const t of Id)
    t.abort(jn());
  Id.clear();
  for (const [t, n] of Lt)
    e.preserveAutoLockOperations && n.surviveAutoLock || (t.abort(jn()), Lt.delete(t));
}
function Rt(e) {
  const t = { ...Ne(e) };
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return t;
}
function qn(e, t) {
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
function vi(e, t) {
  return qn(Rt(e), Rt(t));
}
function Do(e) {
  return xs(), !te.vmk || !te.wrapMeta ? !1 : vi(te.wrapMeta, e);
}
const Lt = /* @__PURE__ */ new Map();
function Iv(e) {
  if (Lt.size === 0) return;
  const t = Rt(e);
  for (const [n, r] of Lt)
    qn(r.root, t) || n.abort(jn());
}
function ka(e, t = {}) {
  xs();
  const n = Rt(e);
  if (te.wrapMeta && !qn(Rt(te.wrapMeta), n) || (fn(e), !te.wrapMeta || !qn(Rt(te.wrapMeta), n))) throw jn();
  for (const d of Lt.keys()) d.abort(jn());
  Lt.clear();
  const r = ++Ko, i = Tr, o = t.surviveAutoLock === !0, a = o ? Jy() : Ju(), s = Jy(), c = new AbortController();
  return Lt.set(c, { root: n, surviveAutoLock: o }), ml(te.scopeId), {
    freshSetup: a,
    signal: c.signal,
    assertCurrent: () => {
      if (xs(), c.signal.aborted || r !== Ko || !o && i !== Tr || !o && a !== Ju() || !te.wrapMeta || !qn(Rt(te.wrapMeta), n)) throw jn();
    },
    lockIfCurrent: (d = {}) => c.signal.aborted || r !== Ko ? !1 : Pv(i, n, d),
    release: (d = {}) => {
      const l = !d.completed && !c.signal.aborted && r === Ko && s && !te.vmk && te.freshSetup && te.wrapMeta !== null && qn(Rt(te.wrapMeta), n);
      Lt.delete(c), c.abort(jn()), l && Cv(), !te.vmk && Lt.size === 0 && Za.size === 0 && ia();
    }
  };
}
function Pv(e, t, n = {}) {
  return e !== Tr || !te.vmk || !te.wrapMeta || !qn(Rt(te.wrapMeta), t) ? !1 : (jt(n), !0);
}
function Cv() {
  te.wrapMeta = null, te.freshSetup = !1, te.scopeId = null;
}
function yI(e = {}) {
  te.vmk?.fill(0), te.vmk = null, Ar = null, ra = null, Cp(), !e.preserveLockChannel && Za.size === 0 && ia(), te.freshSetup && !e.preserveFreshSetupRoot && Cv();
}
function wI() {
  return Ar !== null && Date.now() >= Ar;
}
function xs() {
  return te.vmk && wI() ? (jt({ broadcast: !1, reason: "auto-lock" }), !1) : te.vmk !== null;
}
function Tv(e) {
  const t = setTimeout(() => {
    Yi !== t || ra !== e || e.epoch !== Tr || !te.vmk || (Yi = null, jt({ broadcast: !1, reason: "auto-lock" }));
  }, Math.max(0, e.expiresAt - Date.now()));
  Yi = t;
}
function Ov(e, t = vt()) {
  if (!te.vmk)
    throw new Error("vault VMK is not loaded");
  const n = t.windowSeconds * 1e3;
  return Ar = Date.now() + n, ra = { epoch: Tr, expiresAt: Ar, pendingCommits: 0 }, Cp(), Tv(ra), Sv(e), Ar;
}
function gI() {
  const e = ra;
  if (!te.vmk || !e) return () => {
  };
  e.pendingCommits += 1, Cp();
  let t = !1;
  return () => {
    if (!t && (t = !0, e.pendingCommits -= 1, !(ra !== e || e.epoch !== Tr || !te.vmk || e.pendingCommits !== 0 || Yi !== null))) {
      if (e.expiresAt <= Date.now()) {
        jt({ broadcast: !1, reason: "auto-lock" });
        return;
      }
      Tv(e);
    }
  };
}
function mI(e) {
  if (e instanceof h && e.retryable) return !0;
  const t = e instanceof Error ? e.message : String(e);
  return t === "operation-cancelled" || t === "operation-superseded" || t === "passkey-cancelled" || t === "vault-operation-aborted";
}
function bI(e) {
  if (e.signal.aborted || e.epoch !== Tr || !te.vmk)
    throw jn();
}
async function po(e, t = {}) {
  if (!xs() || !te.vmk || !te.wrapMeta)
    throw new Error("vault-locked");
  const n = te.wrapMeta, r = t.expectedWrapMeta === void 0 ? void 0 : Rt(t.expectedWrapMeta);
  if (r !== void 0 && !qn(Rt(n), r)) throw jn();
  const i = new Uint8Array(te.vmk), o = Tr, a = Ko, s = new AbortController();
  Id.add(s), r !== void 0 && Lt.set(s, { root: r, surviveAutoLock: !1 });
  const c = {
    epoch: o,
    signal: s.signal,
    assertCurrent: () => bI(c)
  };
  let d = null;
  try {
    c.assertCurrent();
    const l = await e(i, n, c);
    return c.assertCurrent(), t.renewOnSuccess !== !1 && Ov("renew"), c.assertCurrent(), t.beforeSuccess && (d = gI(), await t.beforeSuccess(), c.assertCurrent(), d(), d = null), l;
  } catch (l) {
    throw mI(l) || (r !== void 0 ? !s.signal.aborted && a === Ko && Pv(o, r, { broadcast: !0, reason: "manual-lock" }) : jt({ broadcast: !0, reason: "manual-lock" })), l;
  } finally {
    d?.(), Id.delete(s), Lt.delete(s), i.fill(0);
  }
}
function Ju() {
  return te.vmk !== null && te.freshSetup;
}
function Jy() {
  return te.freshSetup && te.wrapMeta !== null;
}
function Rv(e) {
  Ev(), _v({ kind: "commit", wrapMeta: e.wrapMeta }), te.vmk?.fill(0), te.vmk = e.vmk, te.wrapMeta = e.wrapMeta, te.freshSetup = e.freshSetup, te.scopeId = e.scopeId, ml(e.scopeId);
  const t = { state: "unlocked", expiresAt: Ov("unlock", e.policy) };
  if (e.onCommitted) {
    const n = ka(e.wrapMeta);
    try {
      e.onCommitted(n);
    } catch (r) {
      throw n.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), n.release(), r;
    }
  }
  return t;
}
function Bv(e, t) {
  e.broadcast && hI();
  const n = e.reason === "auto-lock", r = n && te.freshSetup && [...Lt.values()].some((i) => i.surviveAutoLock);
  return Ev({ preserveAutoLockOperations: n }), _v(t), yI({
    preserveFreshSetupRoot: r,
    preserveLockChannel: n && Lt.size > 0
  }), Sv(e.reason ?? "manual-lock"), { state: "locked" };
}
function jt(e = {}) {
  return Bv(e, { kind: e.reason === "unload" ? "unload" : "lock" });
}
function fn(e) {
  xs();
  const t = e ? bp(e) : void 0;
  if (t && Iv(t), te.vmk)
    return {
      state: "unlocked",
      expiresAt: Ar ?? void 0,
      ...te.freshSetup ? { freshSetup: !0 } : {}
    };
  if (t) {
    const n = te.wrapMeta !== null && qn(Rt(te.wrapMeta), Rt(t));
    te.freshSetup && !n && (te.freshSetup = !1), te.wrapMeta = t, te.scopeId = Tp(t);
  }
  return te.wrapMeta ? { state: "locked" } : { state: "needs-setup" };
}
function Op(e) {
  const t = bp(e), n = Tp(t), r = te.wrapMeta !== null && qn(Rt(te.wrapMeta), Rt(t));
  return Iv(t), te.freshSetup && !r && (te.freshSetup = !1), te.vmk && !r && Bv({ broadcast: !1, reason: "manual-lock" }, { kind: "root-switch", wrapMeta: t }), te.wrapMeta = t, te.scopeId = n, { wrapMeta: t, scopeId: n };
}
function vI() {
  jt({ broadcast: !1, reason: "unload" }), ia();
}
const xc = "Avibe Vault", Qy = "avibe-vault";
function oo(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function cn(e) {
  const t = new ArrayBuffer(e.byteLength);
  return new Uint8Array(t).set(e), t;
}
function Kv() {
  return cn(crypto.getRandomValues(new Uint8Array(32)));
}
function $v(e) {
  try {
    return G(e);
  } catch {
    return null;
  }
}
function bl(e, t) {
  if (e instanceof ArrayBuffer || ArrayBuffer.isView(e))
    return cn(va(e));
  if (typeof e == "string") {
    const n = $v(e);
    return cn(n ?? new TextEncoder().encode(e));
  }
  if (Array.isArray(e))
    return cn(Uint8Array.from(e));
  throw new Error("webauthn bytes are missing");
}
function Ql(e) {
  if (typeof e != "object" || e === null || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null)
    throw new Error("invalid webauthn creation options object");
  return e;
}
function kI(e) {
  if (typeof e != "string" || e.length === 0 || e.length > 88 || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(e) || /[+/]/.test(e) && /[-_]/.test(e))
    throw new Error("invalid webauthn user.id encoding");
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = $v(t);
  if (!n || n.byteLength === 0 || n.byteLength > 64)
    throw new Error("webauthn user.id must be 1-64 bytes");
  const r = ee(n);
  if (t !== r && t !== r.replace(/=+$/, ""))
    throw new Error("invalid webauthn user.id encoding");
  return cn(n);
}
function xI(e) {
  const t = bl(e);
  if (t.byteLength === 0 || t.byteLength > 64)
    throw new Error("vault user handle must be 1-64 bytes");
  return t;
}
function Pd(e) {
  if (Array.isArray(e))
    return e.map((t) => {
      const n = oo(t);
      if (!n || n.type !== "public-key")
        throw new Error("invalid WebAuthn credential descriptor");
      return {
        type: "public-key",
        id: bl(n.id),
        ...Array.isArray(n.transports) ? { transports: n.transports } : {}
      };
    });
}
function ew(e) {
  return !Array.isArray(e) || e.length === 0 ? [
    { type: "public-key", alg: -7 },
    { type: "public-key", alg: -257 }
  ] : e.map((t) => {
    const n = oo(t);
    if (!n || n.type !== "public-key" || typeof n.alg != "number")
      throw new Error("invalid WebAuthn pubKeyCredParams");
    return { type: "public-key", alg: n.alg };
  });
}
function tw(e) {
  return {
    ...oo(e) ?? {},
    residentKey: "required",
    userVerification: "required"
  };
}
function nw(e) {
  if (e === "none" || e === "indirect" || e === "direct" || e === "enterprise") return e;
}
function rw(e, t) {
  const n = oo(e) ?? {}, r = oo(n.prf) ?? {};
  return {
    ...n,
    prf: t ? { ...r, eval: { first: cn(t) } } : r
  };
}
function Je() {
  return window.location.hostname;
}
function Rp(e) {
  const t = e.authzCreationOptions === void 0 ? void 0 : Ql(e.authzCreationOptions), n = t && Object.prototype.hasOwnProperty.call(t, "webauthn") ? Ql(t.webauthn) : t, r = typeof t?.challenge_id == "string" ? t.challenge_id : void 0, i = oo(n?.rp), o = typeof i?.id == "string" ? i.id : void 0;
  if (o && o !== e.rpId)
    throw new Error("webauthn rp_id does not match sandbox host");
  if (!n)
    return {
      options: {
        rp: { name: xc, id: e.rpId },
        user: {
          id: xI(e.vaultUserHandle),
          name: e.vaultUserHandle || Qy,
          displayName: e.displayName || xc
        },
        challenge: Kv(),
        pubKeyCredParams: ew(void 0),
        authenticatorSelection: tw(void 0),
        extensions: rw(void 0, e.prfSalt)
      }
    };
  const a = Ql(n.user);
  return {
    options: {
      rp: {
        name: typeof i?.name == "string" ? i.name : xc,
        id: e.rpId
      },
      user: {
        id: kI(a.id),
        name: typeof a.name == "string" ? a.name : e.vaultUserHandle || Qy,
        displayName: typeof a.displayName == "string" ? a.displayName : e.displayName || xc
      },
      challenge: bl(n.challenge),
      pubKeyCredParams: ew(n.pubKeyCredParams),
      authenticatorSelection: tw(n.authenticatorSelection),
      extensions: rw(n.extensions, e.prfSalt),
      ...Pd(n.excludeCredentials) ? { excludeCredentials: Pd(n.excludeCredentials) } : {},
      ...typeof n.timeout == "number" ? { timeout: n.timeout } : {},
      ...nw(n.attestation) ? { attestation: nw(n.attestation) } : {}
    },
    ...r ? { challengeId: r } : {}
  };
}
function Bp(e, t) {
  try {
    const n = G(e), r = G(t);
    return n.byteLength > 0 && oe(n, r);
  } catch {
    return !1;
  }
}
function _I(e) {
  if (!e || !(e.prfSalt instanceof Uint8Array) || e.prfSalt.byteLength !== 32) return !1;
  if (e.credentialId !== void 0) {
    if (typeof e.credentialId != "string" || e.credentialId.length === 0) return !1;
    try {
      if (G(e.credentialId).byteLength === 0) return !1;
    } catch {
      return !1;
    }
  }
  return !0;
}
function Uv(e, t) {
  const n = e.filter(_I);
  if (n.length === 0) throw new Error("passkey-not-configured");
  if (t !== void 0) {
    const a = n.find(
      (s) => s.credentialId !== void 0 && Bp(s.credentialId, t)
    );
    if (!a)
      throw new Error("passkey-preferred-credential-not-found");
    return {
      prfSalt: a.prfSalt,
      allowCredentials: [
        {
          type: "public-key",
          id: cn(G(a.credentialId))
        }
      ]
    };
  }
  const r = n[0].prfSalt, i = [], o = [];
  for (const a of n) {
    if (!oe(a.prfSalt, r) || !a.credentialId) continue;
    const s = G(a.credentialId);
    i.some((c) => oe(c, s)) || (i.push(s), o.push({
      type: "public-key",
      id: cn(s)
    }));
  }
  return {
    prfSalt: r,
    ...o.length > 0 ? { allowCredentials: o } : {}
  };
}
function SI(e, t, n) {
  const r = {
    challenge: cn(n),
    rpId: t,
    userVerification: "required"
  }, i = e.filter((o) => o.credentialId).map((o) => ({ type: "public-key", id: cn(G(o.credentialId)) }));
  return i.length > 0 && (r.allowCredentials = i), r;
}
function AI(e, t = Je()) {
  const n = oo(e);
  if (!n) throw new Error("webauthn assertion options are missing");
  const r = typeof n.rpId == "string" ? n.rpId : typeof n.rp_id == "string" ? n.rp_id : void 0;
  if (r && r !== t)
    throw new Error("webauthn rpId does not match sandbox host");
  return {
    challenge: bl(n.challenge),
    rpId: t,
    userVerification: "required",
    ...Pd(n.allowCredentials) ? { allowCredentials: Pd(n.allowCredentials) } : {},
    ...typeof n.timeout == "number" ? { timeout: n.timeout } : {}
  };
}
function Kp(e, t) {
  return {
    publicKey: e,
    ...t ? { signal: t } : {}
  };
}
function zv(e) {
  return {
    id: e.id,
    rawId: ee(e.rawId),
    type: e.type
  };
}
function Hv(e) {
  const t = e.response, n = typeof t.getTransports == "function" ? t.getTransports() : [];
  return {
    ...zv(e),
    response: {
      clientDataJSON: ee(t.clientDataJSON),
      attestationObject: ee(t.attestationObject),
      transports: n
    }
  };
}
function xa(e) {
  const t = e.response;
  return {
    ...zv(e),
    response: {
      clientDataJSON: ee(t.clientDataJSON),
      authenticatorData: ee(t.authenticatorData),
      signature: ee(t.signature),
      userHandle: t.userHandle ? ee(t.userHandle) : null
    }
  };
}
function Lv(e) {
  const n = (typeof e?.getClientExtensionResults == "function" ? e.getClientExtensionResults() : void 0)?.prf?.results?.first;
  if (!n) return null;
  const r = va(n, "passkey PRF output");
  return r.byteLength === 0 ? null : r;
}
function Mv(e) {
  const t = Lv(e);
  if (!t) throw new Error("passkey-prf-unavailable");
  return t;
}
const EI = /^[0-9a-f]{64}$/;
function Wc(e, t, n, r) {
  if (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e))
    throw new h("invalid_payload", `${r} must be canonical base64`);
  const i = G(e);
  if (i.byteLength < t || i.byteLength > n || ee(i) !== e)
    throw new h("invalid_payload", `${r} length or padding is invalid`);
  return i;
}
function Qu(e, t) {
  if (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null)
    throw new h("invalid_payload", `${t} must be a plain object`);
  return e;
}
function Cd(e, t) {
  const n = Qu(e, "prfProbe"), r = Object.keys(n), i = ["probeSalt", "expectedByCredential"], o = ["probeSalt", "expectedByCredential", "vmkPrfSalt"];
  if (i.some((f) => !Object.hasOwn(n, f)) || r.some((f) => !o.includes(f)))
    throw new h("invalid_payload", "prfProbe has missing or unexpected fields");
  const a = Wc(n.probeSalt, 32, 32, "prfProbe.probeSalt");
  let s;
  n.vmkPrfSalt !== void 0 && (s = Wc(n.vmkPrfSalt, 32, 32, "prfProbe.vmkPrfSalt"));
  let c;
  try {
    c = sv(a, s);
  } catch {
    throw new h("invalid_payload", "prfProbe salt collides with VMK PRF salt");
  } finally {
    a.fill(0), s?.fill(0), c?.fill(0);
  }
  const d = Qu(n.expectedByCredential, "prfProbe.expectedByCredential"), l = Object.entries(d);
  if (l.length > 32)
    throw new h("invalid_payload", "prfProbe.expectedByCredential exceeds bound");
  const u = {};
  for (const [f, p] of l) {
    if (Wc(f, 1, 1023, "prfProbe credentialId"), !t.some((y) => Bp(y, f)))
      throw new h("invalid_payload", "prfProbe credentialId is not in authorized factors");
    if (typeof p != "string" || !EI.test(p))
      throw new h("invalid_payload", "prfProbe fingerprint must be 64 lowercase hex characters");
    u[f] = p;
  }
  return {
    probeSalt: n.probeSalt,
    expectedByCredential: u,
    ...n.vmkPrfSalt !== void 0 ? { vmkPrfSalt: n.vmkPrfSalt } : {}
  };
}
function Nv(e) {
  return sv(
    G(e.probeSalt),
    e.vmkPrfSalt ? G(e.vmkPrfSalt) : void 0
  );
}
function Dv(e, t, n, r) {
  const i = jv(e) ?? ki(t).authFlags;
  if (i?.uv === !1)
    throw new h("passkey_uv_missing", void 0, !1, {
      auth_flags: i,
      factor_match: "matched"
    });
  const o = Object.entries(n.expectedByCredential).find(
    ([c]) => Bp(c, t.rawId)
  );
  if (!o)
    return { status: "skipped", credentialId: t.rawId };
  const a = Lv(e);
  return a ? { status: EE(o[1], t.rawId, r, a) ? "matched" : "drifted", credentialId: t.rawId } : { status: "unavailable", credentialId: t.rawId };
}
function II(e) {
  const t = Qu(e, "prfProbeResult");
  if (Object.keys(t).length !== 2 || !Object.hasOwn(t, "status") || !Object.hasOwn(t, "credentialId"))
    throw new h("authorization_result_invalid", "prfProbe result shape is invalid");
  const { status: n, credentialId: r } = t;
  if (n !== "matched" && n !== "drifted" && n !== "unavailable" && n !== "skipped")
    throw new h("authorization_result_invalid", "prfProbe status is invalid");
  return Wc(r, 1, 1023, "prfProbeResult.credentialId"), { status: n, credentialId: r };
}
function Fv(e) {
  if (e.byteLength < 33) return;
  const t = e[32];
  return { up: (t & 1) !== 0, uv: (t & 4) !== 0, be: (t & 8) !== 0, bs: (t & 16) !== 0 };
}
function jv(e) {
  try {
    const t = e.response.authenticatorData;
    return !(t instanceof ArrayBuffer) && !ArrayBuffer.isView(t) ? void 0 : Fv(va(t));
  } catch {
    return;
  }
}
function ki(e) {
  const t = e.rawId;
  try {
    const n = e.response.authenticatorData, r = typeof n == "string" ? Fv(G(n)) : void 0;
    return { credentialId: t, ...r ? { authFlags: r, uv: r.uv } : {} };
  } catch {
    return { credentialId: t };
  }
}
async function oa(e, t, n, r) {
  const i = Uv(e, r), o = {
    challenge: Kv(),
    rpId: t,
    userVerification: "required",
    extensions: pl(i.prfSalt),
    ...i.allowCredentials ? { allowCredentials: i.allowCredentials } : {}
  }, a = await navigator.credentials.get(
    Kp(o, n)
  );
  if (!a) throw new Error("passkey-cancelled");
  const s = Mv(a);
  try {
    const c = ee(a.rawId), d = jv(a);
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
async function Ya(e, t, n, r, i, o) {
  const a = Uv(e, o), s = {
    challenge: cn(n),
    rpId: t,
    userVerification: "required",
    extensions: pl(a.prfSalt),
    ...a.allowCredentials ? { allowCredentials: a.allowCredentials } : {}
  };
  i !== void 0 && (s.timeout = i);
  const c = await navigator.credentials.get(
    Kp(s, r)
  );
  if (!c) throw new Error("passkey-cancelled");
  const d = xa(c);
  return {
    prfOutput: Mv(c),
    prfSalt: a.prfSalt,
    ...ki(d),
    assertion: d
  };
}
async function PI(e, t, n, r) {
  const i = Kp(SI(e, t, n), r);
  let o;
  try {
    o = await navigator.credentials.get(i);
  } catch (a) {
    throw new Error(xr(a) ? "passkey-cancelled" : "passkey-verification-failed");
  }
  if (!o) throw new Error("passkey-cancelled");
}
async function CI(e) {
  const t = await navigator.credentials.get({
    publicKey: AI(e)
  });
  if (!t) throw new Error("passkey-cancelled");
  return xa(t);
}
const TI = /ancestor|not the same as its|cross-?origin|different origin/i;
function $p(e) {
  return typeof e?.name == "string" ? e.name : "";
}
function OI(e) {
  return e instanceof Error || typeof e?.message == "string" ? e.message : typeof e == "string" ? e : "";
}
function Vv(e) {
  const t = $p(e);
  return t === "SecurityError" || t === "NotSupportedError" || TI.test(OI(e));
}
function xr(e) {
  return $p(e) === "NotAllowedError" && !Vv(e);
}
function Wv(e) {
  return $p(e) === "InvalidStateError";
}
function Up(e) {
  const { options: t, challengeId: n } = Rp(e);
  return navigator.credentials.create({
    publicKey: t
  }).then((i) => {
    if (!i) throw new Error("passkey-cancelled");
    const o = ee(i.rawId), a = Hv(i), s = e.authzCreationOptions !== void 0;
    return {
      credentialId: o,
      ...s ? { authzRegistration: n ? { challenge_id: n, credential: a } : a } : {}
    };
  });
}
class qc extends h {
  createdCredentialId;
  constructor(t) {
    super("passkey_prf_unavailable", "passkey-prf-unavailable"), this.name = "PasskeyPrfUnavailableError", t && (this.createdCredentialId = t);
  }
}
class qv extends h {
  fromInvalidState = !0;
  constructor() {
    super("passkey_same_store_blocked", "a passkey for this vault already exists in this authenticator"), this.name = "PasskeyInvalidStateError";
  }
}
function RI(e) {
  if (typeof e != "object" || e === null) return;
  const t = e.createdCredentialId;
  return typeof t == "string" && t.length > 0 ? t : void 0;
}
function BI(e) {
  return e instanceof qv || typeof e == "object" && e !== null && e.fromInvalidState === !0 || Wv(e);
}
function KI(e, t) {
  if (!t || t.length === 0) return;
  const n = [...e.excludeCredentials ?? []], r = n.map((i) => va(i.id, "excludeCredentials.id"));
  for (const i of t)
    !(i instanceof Uint8Array) || i.byteLength === 0 || r.some((o) => oe(o, i)) || (r.push(new Uint8Array(i)), n.push({ type: "public-key", id: cn(i) }));
  n.length > 0 && (e.excludeCredentials = n);
}
async function iw(e) {
  const { options: t, challengeId: n } = Rp({
    rpId: e.rpId,
    vaultUserHandle: e.vaultUserHandle,
    displayName: e.displayName,
    authzCreationOptions: e.authzCreationOptions,
    prfSalt: e.prfSalt
  });
  KI(t, e.extraExcludeCredentialIds);
  let r;
  try {
    r = await navigator.credentials.create({
      publicKey: t,
      ...e.abortSignal ? { signal: e.abortSignal } : {}
    });
  } catch (d) {
    throw Wv(d) ? new qv() : d;
  }
  if (!r) throw new Error("passkey-cancelled");
  const i = ee(r.rawId);
  e.onCredentialCreated?.(i);
  const o = Hv(r), a = n ? { challenge_id: n, credential: o } : o, s = typeof r.getClientExtensionResults == "function" ? r.getClientExtensionResults() : void 0, c = s?.prf?.results?.first;
  if (c) {
    const d = va(c, "passkey PRF output");
    if (d.byteLength === 0) throw new qc(i);
    return { credentialId: i, authzRegistration: a, prfOutput: d, prfSalt: e.prfSalt };
  }
  if (s?.prf?.enabled === !1)
    throw new qc(i);
  try {
    const d = await oa([{ credentialId: i, prfSalt: e.prfSalt }], e.rpId, e.abortSignal);
    return { credentialId: i, authzRegistration: a, prfOutput: d.prfOutput, prfSalt: d.prfSalt };
  } catch (d) {
    throw d instanceof Error && d.message === "passkey-prf-unavailable" ? new qc(i) : (d instanceof Error && (d.createdCredentialId = i), d);
  }
}
const ef = {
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
    "passkeyTwoKeys.legacyAppleHintAdd": "If unsure, open Passwords and search for avibe-vault: if there is more than one, the first passkey is likely there too.",
    "passkeyTwoKeys.legacyAppleHintReplace": "If unsure, open Passwords and search for avibe-vault: if there is more than one, the other passkey is likely there too.",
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
    "passkeyTwoKeys.legacyAppleHintAdd": "拿不准就打开「密码」搜 avibe-vault：不止一把，第一把多半就在里面。",
    "passkeyTwoKeys.legacyAppleHintReplace": "拿不准就打开「密码」搜 avibe-vault：不止一把，另一把多半就在里面。",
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
let Td = "en";
function $I(e) {
  return e === "zh" ? "zh" : "en";
}
function UI(e) {
  const t = $I(e);
  return t === Td ? !1 : (Td = t, !0);
}
function _a() {
  return Td;
}
function zI(e) {
  return typeof e == "string" && Object.hasOwn(ef.en, e);
}
function ne(e, t = {}) {
  const n = ef[Td], r = ef.en;
  return (n[e] ?? r[e] ?? e).replace(/\{\{(\w+)\}\}/g, (o, a) => String(t[a] ?? ""));
}
function HI(e) {
  return JSON.stringify(e ?? {});
}
function ow(e) {
  if (!e) return {};
  try {
    const t = JSON.parse(e);
    return typeof t == "object" && t !== null ? t : {};
  } catch {
    return {};
  }
}
function ye(e, t, n) {
  e.dataset.i18nKey = t, e.dataset.i18nParams = HI(n), e.textContent = ne(t, n);
}
function Ue(e, t) {
  delete e.dataset.i18nKey, delete e.dataset.i18nParams, e.textContent = t;
}
function LI(e = document) {
  e.querySelectorAll("[data-i18n-key]").forEach((t) => {
    const n = t.dataset.i18nKey;
    n && (t.textContent = ne(n, ow(t.dataset.i18nParams)));
  }), e.querySelectorAll("[data-i18n-placeholder-key]").forEach((t) => {
    const n = t.dataset.i18nPlaceholderKey;
    n && (t.placeholder = ne(n, ow(t.dataset.i18nPlaceholderParams)));
  });
}
function Gv(e) {
  return {
    title: "policyDowngrade.title",
    subtitle: { text: e.target.name },
    confirmLabel: "policyDowngrade.confirm",
    policyDowngrade: e
  };
}
function Vn(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
function Qt(e, t, n = "mono") {
  const r = Vn("div", "review-field"), i = Vn("span", "review-label");
  ye(i, e);
  const o = Vn("div", "review-value"), a = Vn("span", n === "word" ? "review-word" : "review-mono");
  return typeof t == "string" ? Ue(a, t) : ye(a, t.key, t.params), o.append(a), r.append(i, o), r;
}
function _c(e, t) {
  const n = Vn("p", t);
  return ye(n, e), n;
}
function MI(e, t) {
  Ue(e, "");
  const { target: n } = t, r = Vn("div", "review policy-downgrade-review");
  r.append(n.protection === "standard" ? _c("policyDowngrade.standardWarning", "review-warning") : _c("policyDowngrade.protectedNotice", "review-info"));
  const i = Vn("div", "review-summary");
  i.append(
    Qt("policyDowngrade.setting", { key: "policyDowngrade.settingValue" }, "word"),
    Qt("policyDowngrade.key", n.name),
    Qt("policyDowngrade.tier", { key: n.protection === "standard" ? "policyDowngrade.standard" : "policyDowngrade.protected" }, "word")
  ), n.account !== null && i.append(
    Qt("policyDowngrade.account", n.accountName !== null ? { key: "policyDowngrade.accountNamed", params: { index: n.account, name: n.accountName } } : { key: "policyDowngrade.accountUnnamed", params: { index: n.account } }, "word"),
    Qt("policyDowngrade.appliesTo", { key: "policyDowngrade.appliesToValue" }, "word")
  ), r.append(i, _c("policyDowngrade.onlyPolicy", "confirmation-note"));
  const o = Vn("details", "review-details"), a = Vn("summary", "review-details-toggle");
  ye(a, "policyDowngrade.details");
  const s = Vn("div", "review-details-body"), c = [
    ["eth", "policyDowngrade.eth"],
    ["btc_legacy", "policyDowngrade.btcLegacy"],
    ["btc_segwit", "policyDowngrade.btcSegwit"],
    ["btc_taproot", "policyDowngrade.btcTaproot"],
    ["solana", "policyDowngrade.solana"]
  ];
  s.append(_c("policyDowngrade.serverFacts", "confirmation-note"));
  for (const [d, l] of c) {
    const u = n.addresses[d];
    u !== null ? s.append(Qt(l, u)) : n.signerKind === "hd-seed" && s.append(Qt(l, { key: "policyDowngrade.notUsed" }));
  }
  s.append(
    Qt("policyDowngrade.recordId", n.secretId),
    Qt("policyDowngrade.identity", n.identitySha256),
    Qt("policyDowngrade.revision", t.change.revision),
    Qt("policyDowngrade.expires", t.expiresAt),
    Qt("policyDowngrade.challengeId", t.challengeId)
  ), o.append(a, s), r.append(o), e.append(r);
}
const Zv = {
  sol: { symbol: "SOL", baseUnit: "lamports", decimals: 9 },
  eth: { symbol: "ETH", baseUnit: "wei", decimals: 18 },
  btc: { symbol: "BTC", baseUnit: "sats", decimals: 8 }
}, zp = /^(?:0|[1-9][0-9]*)$/;
function Yv(e, t) {
  if (t === 0) return e;
  const n = e.padStart(t + 1, "0"), r = n.slice(-t).replace(/0+$/, "");
  return `${n.slice(0, -t)}${r ? `.${r}` : ""}`;
}
function aw(e, t, n) {
  const { symbol: r, baseUnit: i, decimals: o } = Zv[t];
  if (!zp.test(e) || n === "base") return `${e} ${i}`;
  const a = `${Yv(e, o)} ${r}`;
  return n === "symbol" ? a : `${a} (${e} ${i})`;
}
const NI = 253402300799n;
function DI(e) {
  if (!zp.test(e) || e.length > 12 || BigInt(e) > NI) return null;
  const t = new Date(Number(e) * 1e3).toISOString(), n = t.slice(17, 19);
  return `${t.slice(0, 10)} ${t.slice(11, 16)}${n === "00" ? "" : `:${n}`} UTC`;
}
const Od = 8, Rd = 6, sw = 28;
function cw(e, t) {
  if (!t || e.length <= Od + Rd + 2) {
    const r = Se("span", "review-mono");
    return Ue(r, e), r;
  }
  const n = Se("button", "review-mono review-elided");
  return n.type = "button", n.setAttribute("aria-expanded", "false"), n.title = e, Ue(n, `${e.slice(0, Od)}…${e.slice(-Rd)}`), n.addEventListener("click", () => {
    n.getAttribute("aria-expanded") !== "true" && (n.setAttribute("aria-expanded", "true"), Ue(n, e));
  }), n;
}
function Se(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
const FI = "http://www.w3.org/2000/svg";
function Sc(e, t) {
  const n = document.createElementNS(FI, e);
  for (const [r, i] of Object.entries(t)) n.setAttribute(r, i);
  return n;
}
function dw() {
  const e = Sc("svg", {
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
    Sc("path", { d: "M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" }),
    Sc("path", { d: "M12 9v4.5" }),
    Sc("path", { d: "M12 17h.01" })
  ), e;
}
function jI(e) {
  if (!e.notes?.length) return null;
  const t = Se("span", "review-notes");
  for (const n of e.notes) {
    const r = Se("span", "review-note");
    typeof n == "string" ? ye(r, n) : ye(r, n.key, { count: n.count }), t.append(r);
  }
  return t;
}
function eu(e, t = "review-label") {
  const n = Se(e.heading ? "p" : "span", t), r = {
    ...e.index === void 0 ? {} : { index: e.index },
    ...e.name === void 0 ? {} : { name: e.name }
  };
  return ye(n, e.label, Object.keys(r).length > 0 ? r : void 0), n;
}
function VI(e, t) {
  const n = Se("button", "review-copy");
  return n.type = "button", ye(n, "review.copy"), n.addEventListener("click", () => {
    const r = () => {
      window.getSelection()?.selectAllChildren(e), ye(n, "review.copySelected");
    };
    let i;
    try {
      i = navigator.clipboard.writeText(t);
    } catch {
      r();
      return;
    }
    i.then(() => ye(n, "review.copied"), r);
  }), n;
}
function Ac(e, t = !1) {
  if (e.heading) return eu(e, "review-subheading");
  const n = Se("div", e.raw ? "review-field review-field-raw" : "review-field"), r = jI(e);
  if (e.raw) {
    const c = Se("div", "review-raw-head"), d = Se("pre", "review-raw");
    return Ue(d, e.value), c.append(eu(e)), r && c.append(r), c.append(VI(d, e.value)), n.append(c, d), n;
  }
  const i = Se("div", "review-value"), o = e.decimals !== void 0 && zp.test(e.value) ? Yv(e.value, e.decimals) : null, a = e.time ? DI(e.value) : null, s = t && e.shownAs ? 0 : e.native ? aw(e.value, e.native, e.unit).length : o !== null || e.time ? sw + 1 : t && e.elide && e.value.length > Od + Rd + 2 ? Od + Rd + 1 : e.value.length;
  if (t && e.to === void 0 && s + (e.secondary?.length ?? 0) <= sw && n.classList.add("review-field-inline"), t && e.shownAs) {
    const c = Se("span", "review-word");
    ye(c, e.shownAs), i.append(c);
  } else if (e.native) {
    const c = Se("span", "review-mono");
    Ue(c, aw(e.value, e.native, e.unit)), i.append(c);
  } else if (o !== null) {
    const c = Se("span", "review-mono");
    Ue(c, o);
    const d = Se("span", "review-exact");
    ye(d, "review.amount.baseUnitsDecimals", { value: e.value, count: e.decimals }), i.append(c, d);
  } else if (e.time) {
    const c = Se("span", "review-mono");
    Ue(c, a ?? e.value);
    const d = Se("span", "review-exact");
    a === null ? ye(d, "review.time.noDate") : ye(d, "review.time.raw", { value: e.value }), i.append(c, d);
  } else
    i.append(cw(e.value, t && e.elide === !0));
  if (e.secondary !== void 0) {
    const c = Se("span", "review-mono review-secondary");
    Ue(c, e.secondary), i.append(c);
  }
  if (e.to !== void 0) {
    const c = Se("span", "review-arrow");
    Ue(c, "→"), i.append(c, cw(e.to, t));
  }
  return r && i.append(r), n.append(eu(e), i), n;
}
function lw(e, t, n) {
  const r = Se("section", "review-group"), i = Se("h2", "review-group-title");
  return ye(i, e, t === void 0 ? void 0 : { index: t }), r.append(i, ...n), r;
}
function WI(e, t, n = {}) {
  Ue(e, "");
  const r = Se("div", "review"), i = Se("div", "review-heading"), o = Se("p", "review-kind");
  if (ye(o, t.kind), i.append(o), n.session) {
    const l = Se("p", "review-session"), u = Se("span", "review-session-label");
    ye(u, "context.session");
    const f = Se("span", "review-session-value");
    Ue(f, n.session), l.append(u, f), i.append(l);
  }
  r.append(i);
  for (const l of t.warnings ?? []) {
    const u = Se("p", "review-warning"), f = Se("span", "review-warning-text");
    ye(f, l), u.append(dw(), f), r.append(u);
  }
  if (t.undecoded) {
    const l = Se("p", "review-notice"), u = Se("span", "review-notice-text");
    ye(u, "sign.blindNotice"), l.append(dw(), u), r.append(l);
  }
  const a = Se("div", "review-summary");
  a.append(...t.summary.map((l) => Ac(l, !0)), Ac(t.signer, !0)), r.append(a);
  const s = Se("details", "review-details"), c = Se("summary", "review-details-toggle");
  ye(c, "review.details");
  const d = Se("div", "review-details-body");
  t.details.forEach((l, u) => {
    const f = l.fields.map((p) => Ac(p));
    d.append(lw(l.title, l.index, u === 0 ? [Ac(t.signer), ...f] : f));
  }), n.rows && d.append(lw("review.group.request", void 0, [n.rows])), s.append(c, d), r.append(s), e.append(r);
}
function dt(e) {
  throw new Error(`signing review is malformed: ${e}`);
}
function Bd(e, t, n) {
  (typeof e != "object" || e === null || Array.isArray(e)) && dt(`${n} must be an object`);
  const r = e;
  for (const i of Object.keys(r)) t.includes(i) || dt(`${n}.${i} is not a review field`);
  return r;
}
function Fi(e, t, n) {
  return (!zI(e) || !e.startsWith(`${t}.`)) && dt(`${n} must be a ${t} translation key`), e;
}
function tf(e, t) {
  if (e !== void 0)
    return (typeof e != "number" || !Number.isSafeInteger(e) || e < 0) && dt(`${t} must be a non-negative integer`), e;
}
function La(e, t) {
  return Array.isArray(e) || dt(`${t} must be a list`), e;
}
const qI = 4096, GI = /^[A-Za-z_][A-Za-z0-9_]{0,63} \([a-z][a-z0-9[\]]{0,31}\)$/;
function tu(e, t) {
  const n = Bd(e, ["label", "index", "name", "value", "native", "unit", "decimals", "time", "to", "secondary", "elide", "shownAs", "notes", "raw", "heading"], t), r = tf(n.index, `${t}.index`);
  n.name !== void 0 && (typeof n.name != "string" || (n.label === "review.field.typedField" ? n.name.length > qI : !GI.test(n.name))) && dt(`${t}.name is not a valid field name`), typeof n.value != "string" && dt(`${t}.value must be a string`), n.native !== void 0 && !Object.hasOwn(Zv, n.native) && dt(`${t}.native is not a native currency`), n.unit !== void 0 && (n.native === void 0 || n.unit !== "symbol" && n.unit !== "base") && dt(`${t}.unit is not a unit of its currency`), n.decimals !== void 0 && (typeof n.decimals != "number" || !Number.isInteger(n.decimals) || n.decimals < 0 || n.decimals > 255 || n.native !== void 0) && dt(`${t}.decimals must be an encoded decimal count`), n.time !== void 0 && (n.time !== "unix-seconds" || n.native !== void 0 || n.decimals !== void 0) && dt(`${t}.time is not a time form`), n.to !== void 0 && typeof n.to != "string" && dt(`${t}.to must be a string`), n.secondary !== void 0 && typeof n.secondary != "string" && dt(`${t}.secondary must be a string`), n.elide !== void 0 && typeof n.elide != "boolean" && dt(`${t}.elide must be a boolean`);
  const i = n.shownAs === void 0 ? void 0 : Fi(n.shownAs, "review.value", `${t}.shownAs`);
  n.raw !== void 0 && typeof n.raw != "boolean" && dt(`${t}.raw must be a boolean`), n.heading !== void 0 && typeof n.heading != "boolean" && dt(`${t}.heading must be a boolean`), n.heading && (n.value !== "" || n.native !== void 0 || n.decimals !== void 0 || n.time !== void 0 || n.notes !== void 0 || n.raw !== void 0 || n.to !== void 0 || n.secondary !== void 0 || n.elide !== void 0 || i !== void 0) && dt(`${t} is a heading and cannot carry a value`);
  const o = n.notes === void 0 ? void 0 : La(n.notes, `${t}.notes`).map((a, s) => {
    const c = `${t}.notes[${s}]`;
    if (typeof a == "string") return Fi(a, "review.note", c);
    const d = Bd(a, ["key", "count"], c), l = tf(d.count, `${c}.count`);
    return l === void 0 && dt(`${c}.count is required`), { key: Fi(d.key, "review.note", `${c}.key`), count: l };
  });
  return {
    label: Fi(n.label, "review.field", `${t}.label`),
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
function Xv(e) {
  const t = Bd(e, ["kind", "signer", "summary", "undecoded", "warnings", "details"], "review");
  typeof t.undecoded != "boolean" && dt("review.undecoded must be a boolean");
  const n = t.warnings === void 0 ? void 0 : La(t.warnings, "review.warnings").map((r, i) => Fi(r, "review.warning", `review.warnings[${i}]`));
  return {
    kind: Fi(t.kind, "review.kind", "review.kind"),
    signer: tu(t.signer, "review.signer"),
    summary: La(t.summary, "review.summary").map((r, i) => tu(r, `review.summary[${i}]`)),
    undecoded: t.undecoded,
    ...n === void 0 ? {} : { warnings: n },
    details: La(t.details, "review.details").map((r, i) => {
      const o = `review.details[${i}]`, a = Bd(r, ["title", "index", "fields"], o), s = tf(a.index, `${o}.index`);
      return {
        title: Fi(a.title, "review.group", `${o}.title`),
        ...s === void 0 ? {} : { index: s },
        fields: La(a.fields, `${o}.fields`).map((c, d) => tu(c, `${o}.fields[${d}]`))
      };
    })
  };
}
function Jv(e, t = {}) {
  return {
    title: "standardReveal.title",
    subtitle: { text: "" },
    confirmLabel: "standardReveal.confirm",
    standardReveal: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function ZI(e, t) {
  Ue(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  if (r.className = "compact-secret-name", Ue(r, t.target.name), n.append(r), t.target.fields.length > 1 || t.target.fields.length === 1 && t.target.fields[0] !== "value") {
    const o = document.createElement("div");
    o.className = "compact-fields";
    for (const a of t.target.fields) {
      const s = document.createElement("span");
      s.className = "compact-field-chip", Ue(s, a), o.append(s);
    }
    n.append(o);
  }
  e.append(n);
}
function Qv(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgrade: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function YI(e, t) {
  Ue(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  r.className = "compact-secret-name", Ue(r, t.target.name), n.append(r);
  const i = t.target.fields.length, o = document.createElement("div");
  o.className = "compact-fields";
  const a = document.createElement("span");
  a.className = "compact-field-chip", ye(a, i === 1 ? "standardUpgrade.fieldCountOne" : "standardUpgrade.fieldCountMany", { count: i }), o.append(a), n.append(o), e.append(n);
}
function yn(e) {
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
const XI = 512, e0 = "avibe-vault-signed-context-replay:v2", JI = "avibe-vault-signed-context-replay:v2", QI = "avibe-vault-signed-context-replay:v2", An = /* @__PURE__ */ new Map();
let uw = !1, Ma = null;
function mn(e) {
  return typeof e == "object" && e !== null;
}
function mr(e, t) {
  if (typeof e != "string" || e.length === 0) throw new h("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function Ta(e, t) {
  if (e !== void 0) {
    if (typeof e != "string") throw new h("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function nu(e, t) {
  if (e !== void 0) {
    if (!Array.isArray(e) || !e.every((n) => typeof n == "string"))
      throw new h("invalid_payload", `${t} must be a string array`);
    return e;
  }
}
function eP(e, t) {
  if (e !== "static" && e !== "keypair") throw new h("invalid_payload", `${t} must be static or keypair`);
  return e;
}
function tP(e) {
  if (e !== "agent-deliver" && e !== "sign" && e !== "reveal")
    throw new h("invalid_payload", "context purpose is invalid");
  return e;
}
function nf(e, t) {
  if (typeof e != "number" || !Number.isSafeInteger(e) || e < 0)
    throw new h("invalid_payload", `${t} must be a non-negative integer`);
  return e;
}
function nP(e, t) {
  if (!Array.isArray(e) || e.length < 16 || e.length > 128 || !e.every((n) => Number.isInteger(n) && n >= 0 && n <= 255))
    throw new h("invalid_payload", `${t} must contain 16..128 byte integers`);
  return e;
}
function Hp(e, t) {
  if (!mn(e)) throw new h(t, "agent delivery context.release must be an object");
  return {
    name: mr(e.name, "context.release.name"),
    ttlSecs: nf(e.ttlSecs, "context.release.ttlSecs"),
    approvalNonce: nP(e.approvalNonce, "context.release.approvalNonce"),
    approvalExpiresAtUnix: nf(e.approvalExpiresAtUnix, "context.release.approvalExpiresAtUnix"),
    operationHash: mr(e.operationHash, "context.release.operationHash")
  };
}
function se(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(se).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${se(t[n])}`).join(",")}}`;
}
function Lp(e) {
  const t = mn(e) ? e : null;
  if (!t) throw new h("invalid_payload", "context must be an object");
  if (t.v !== 2) throw new h("invalid_payload", "context version must be 2");
  const n = tP(t.purpose);
  mr(t.requestId, "context.requestId"), t.grantId !== void 0 && Ta(t.grantId, "context.grantId");
  const r = mn(t.display) ? t.display : null;
  if (!r) throw new h("invalid_payload", "context.display must be an object");
  if (!Array.isArray(r.secrets) || r.secrets.length === 0)
    throw new h("invalid_payload", "context.display.secrets must be a non-empty array");
  r.secrets.forEach((c, d) => {
    if (!mn(c)) throw new h("invalid_payload", `context.display.secrets[${d}] must be an object`);
    mr(c.name, `context.display.secrets[${d}].name`), eP(c.kind, `context.display.secrets[${d}].kind`);
  }), r.sessionLabel !== void 0 && Ta(r.sessionLabel, "context.display.sessionLabel"), r.command !== void 0 && Ta(r.command, "context.display.command"), r.egress !== void 0 && Ta(r.egress, "context.display.egress");
  const i = r.source;
  if (i !== void 0) {
    if (!mn(i)) throw new h("invalid_payload", "context.display.source must be an object");
    i.env !== void 0 && nu(i.env, "context.display.source.env"), i.tags !== void 0 && nu(i.tags, "context.display.source.tags"), i.skills !== void 0 && nu(i.skills, "context.display.source.skills");
  }
  r.grantTtlSeconds !== void 0 && nf(r.grantTtlSeconds, "context.display.grantTtlSeconds");
  const o = mn(t.signature) ? t.signature : null;
  if (!o) throw new h("invalid_payload", "context.signature must be an object");
  if (o.alg !== "ed25519") throw new h("invalid_payload", "context signature alg must be ed25519");
  mr(o.keyId, "context.signature.keyId"), mr(o.value, "context.signature.value");
  const a = t.agent;
  if (a !== void 0) {
    if (!mn(a)) throw new h("invalid_payload", "context.agent must be an object");
    const c = mn(a.publicKey) ? a.publicKey : null;
    if (!c) throw new h("invalid_payload", "context.agent.publicKey must be an object");
    mr(c.public_key, "context.agent.publicKey.public_key"), c.fingerprint !== void 0 && Ta(c.fingerprint, "context.agent.publicKey.fingerprint"), mr(a.fingerprint, "context.agent.fingerprint");
  }
  const s = t.release;
  if (n === "agent-deliver") {
    const c = Hp(s, "invalid_payload");
    if (r.grantTtlSeconds === void 0)
      throw new h("invalid_payload", "agent delivery context must display its release TTL");
    if (r.grantTtlSeconds !== c.ttlSecs)
      throw new h("invalid_payload", "signed release TTL does not match display TTL");
  } else if (s !== void 0 && !mn(s))
    throw new h("invalid_payload", "context.release must be an object");
  return mr(t.expiresAt, "context.expiresAt"), t;
}
function vl(e) {
  const { signature: t, ...n } = e;
  return se(n);
}
function Mp(e) {
  if (e.context.purpose !== e.expectedPurpose)
    throw new h("invalid_context", `${e.expectedPurpose} context has the wrong purpose`);
  if (!e.context.display.secrets.some(
    (n) => n.name === e.secret.name && n.kind === e.secret.kind
  )) {
    const n = e.secret.kind === "keypair" ? "key" : "secret";
    throw new h("invalid_context", `${e.expectedPurpose} context does not cover the requested ${n}`);
  }
}
function Kd(e) {
  if (e.expectedPurpose && e.context.purpose !== e.expectedPurpose)
    throw new h("invalid_context", "signed context purpose does not match operation");
  const t = e.now ?? Date.now(), n = Date.parse(e.context.expiresAt);
  if (!Number.isFinite(n) || n <= t)
    throw new h("context_expired", "signed context is expired", !0);
  if (!wv({
    rootMetadata: e.rootMetadata,
    keyId: e.context.signature.keyId,
    signature: e.context.signature.value,
    message: vl(e.context)
  })) throw new h("invalid_context_signature", "signed context signature is invalid");
  if (e.context.purpose === "agent-deliver" && Hp(e.context.release, "invalid_context").approvalExpiresAtUnix * 1e3 <= t)
    throw new h("context_expired", "signed release approval is expired", !0);
}
function Np(e) {
  for (const [t, n] of An)
    n <= e && An.delete(t);
}
function rP() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function aa() {
  return typeof window < "u";
}
function Dp() {
  return new h("context_replay_state_unavailable", "signed context replay state is unavailable", !0);
}
function t0(e) {
  const t = rP();
  if (!t && e && aa()) throw Dp();
  return t;
}
function n0(e, t) {
  const n = /* @__PURE__ */ new Map();
  if (!mn(e) || e.version !== 2 || !Array.isArray(e.entries)) return n;
  for (const r of e.entries) {
    if (!Array.isArray(r) || r.length !== 2) continue;
    const [i, o] = r;
    typeof i != "string" || i.length === 0 || typeof o != "number" || !Number.isFinite(o) || o > t && n.set(i, Math.max(n.get(i) ?? 0, o));
  }
  return n;
}
function Fp(e = Date.now(), t = !1) {
  Np(e);
  const n = t0(t);
  if (n)
    try {
      n.setItem(e0, JSON.stringify({ version: 2, entries: [...An] }));
    } catch {
      if (t && aa()) throw Dp();
    }
}
function r0(e, t = Date.now(), n = !0) {
  for (const [r, i] of e)
    i > t && An.set(r, Math.max(An.get(r) ?? 0, i));
  n && Fp(t);
}
function jp() {
  if (!(Ma || typeof BroadcastChannel > "u"))
    try {
      Ma = new BroadcastChannel(JI), Ma.addEventListener("message", (e) => {
        const t = mn(e.data) ? e.data : null;
        !t || t.type !== "signed-context-consumed" || r0(n0({ version: 2, entries: t.entries }, Date.now()));
      });
    } catch {
      Ma = null;
    }
}
function iP(e = Date.now()) {
  uw || (jp(), i0(e, aa()), uw = !0);
}
function i0(e = Date.now(), t = !1) {
  jp();
  const n = t0(t);
  if (n)
    try {
      r0(n0(JSON.parse(n.getItem(e0) ?? "null"), e), e, !1), Np(e);
    } catch {
      if (t && aa()) throw Dp();
      Fp(e);
    }
}
function oP(e) {
  jp();
  try {
    Ma?.postMessage({ type: "signed-context-consumed", entries: e });
  } catch {
  }
}
function aP() {
  const t = globalThis.navigator?.locks;
  return !t || typeof t != "object" || typeof t.request != "function" ? null : t;
}
async function sP(e) {
  const t = aP();
  if (t) return await t.request(QI, { mode: "exclusive" }, e);
  if (typeof window < "u")
    throw new h("context_replay_lock_unavailable", "signed context replay lock is unavailable", !0);
  return await e();
}
function o0(e, t) {
  iP(t);
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const i = Date.parse(r.expiresAt);
    if (!Number.isFinite(i) || i <= t)
      throw new h("context_expired", "signed context is expired", !0);
    n.set(r.requestId, Math.max(n.get(r.requestId) ?? 0, i));
  }
  Np(t);
  for (const r of n.keys())
    if (An.has(r))
      throw new h("context_replayed", "signed context requestId was already used", !0);
  if (An.size + n.size > XI)
    throw new h("context_replay_cache_full", "signed context replay cache is full", !0);
  return n;
}
function sa(e, t = Date.now()) {
  o0(e, t);
}
async function _s(e, t = Date.now()) {
  const n = [...e];
  await sP(() => {
    i0(t, aa());
    const r = o0(n, t), i = /* @__PURE__ */ new Map();
    for (const o of r.keys()) i.set(o, An.get(o));
    for (const [o, a] of r) An.set(o, a);
    try {
      Fp(t, aa());
    } catch (o) {
      for (const [a, s] of i)
        s === void 0 ? An.delete(a) : An.set(a, s);
      throw o;
    }
    oP([...r]);
  });
}
async function cP(e, t) {
  if (e.purpose !== "agent-deliver") throw new h("invalid_context", "context is not an agent delivery");
  if (!e.grantId) throw new h("invalid_context", "agent delivery context is missing grantId");
  const n = Hp(e.release, "invalid_context");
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
function dP(e) {
  if (!e.agent) throw new h("invalid_context", "agent delivery context is missing agent key");
  if (e.agent.publicKey.fingerprint && e.agent.publicKey.fingerprint !== e.agent.fingerprint)
    throw new h("invalid_context", "agent public key fingerprint mismatch");
  return { ...e.agent.publicKey, fingerprint: e.agent.fingerprint };
}
async function lP(e) {
  const t = e.map((n) => vl(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(se(t))));
}
function fw(e) {
  return se(e.display);
}
function Vp(e, t) {
  try {
    const n = Jb(e.context.release?.derivation), r = t.accounts[n.account], i = n.chain === "bitcoin" ? n.address_type : void 0, o = i === "p2pkh" ? r.bitcoin_p2pkh : i === "p2wpkh" ? r.bitcoin_p2wpkh : r[n.chain], a = e.signingContext.kind, s = i === "p2tr" ? e.scheme === "schnorr-secp256k1-bip341-keypath" && a === "bitcoin-taproot-keypath-v1" : e.scheme === "ecdsa-secp256k1-der" && a === (i === "p2pkh" ? "bitcoin-p2pkh-v1" : "bitcoin-p2wpkh-v1");
    if (n.chain === "bitcoin" ? !s : n.chain === "solana" ? e.scheme !== "ed25519" || a !== "solana-transaction-v1" : e.scheme !== "ecdsa-secp256k1-recoverable" || a !== "evm-transaction" && a !== "eip-712-typed-data") throw new Error("protected HD chain/scheme/context mismatch");
    const c = e.context.release?.signingKey;
    if (!c || typeof c != "object" || Array.isArray(c)) throw new Error("missing protected HD signing key binding");
    const d = c;
    if (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || d.public_key !== o || e.context.release?.publicKey !== o || typeof d.envelope_sha256 != "string" || !/^[0-9a-f]{64}$/.test(d.envelope_sha256) || d.envelope_sha256 !== pp(e.material.envelope)) throw new Error("protected HD signing identity mismatch");
    return {
      selection: n,
      publicKey: o,
      path: ls(n.chain, n.account, i),
      ...i && i !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: r.bitcoin_p2pkh, p2wpkh: r.bitcoin_p2wpkh, p2tr: r.bitcoin } } : {}
    };
  } catch {
    throw new h("invalid_sign_binding", "protected HD signing requires the exact signed selection/key/envelope binding");
  }
}
async function kl(e, t) {
  if (e.context.kind !== "hd-seed") throw new Error("protected HD custody requires HD metadata");
  const n = await sn(e.sealed, e.vmk, e.context);
  let r;
  try {
    return r = ev(n), Vy(r, e.identity.selection, (i) => {
      const o = J(e.identity.selection.chain === "solana" ? Kt.getPublicKey(i) : Pe.getPublicKey(i, !0));
      if (o !== e.identity.publicKey) throw new h("invalid_sign_binding", "protected HD seed does not match the selected authenticated public key");
      const a = e.identity.selection, s = e.identity.bitcoinReturnKeys;
      if (a.chain === "bitcoin" && a.address_type !== "p2tr") {
        if (!s || s[a.address_type] !== o) throw new h("invalid_sign_binding", "protected HD Bitcoin return identity is missing");
        for (const c of ["p2pkh", "p2wpkh", "p2tr"])
          c !== a.address_type && Vy(r, { chain: "bitcoin", account: a.account, address_type: c }, (d) => {
            if (J(Pe.getPublicKey(d, !0)) !== s[c]) throw new h("invalid_sign_binding", "protected HD seed does not match an authenticated Bitcoin sibling point");
          });
      }
      return t(i);
    });
  } finally {
    n.fill(0), r?.fill(0);
  }
}
async function uP(e) {
  return kl(e, (t) => e.payload.kind === "message" ? Ad(t, e.payload.messageHex) : vs(t, e.payload.digest, e.request.scheme));
}
const pw = "vault-standard-upgrade-key", fP = `avibe:vault:standard-upgrade-key:v1
`, hw = "vault-standard-upgrade-key-verify", pP = "avibe:vault-standard-upgrade:key-proof:v1\0", ji = 131072, hP = 300 * 1e3, rf = /^[A-Za-z0-9_-]{1,80}$/, Ss = /^[0-9a-f]{64}$/, yP = /^(02|03)[0-9a-f]{64}$/, wP = /^[0-9a-f]{64}$/, gP = /[\u0000-\u001f\u007f]/, Xa = /^[A-Za-z_][A-Za-z0-9_]*$/, mP = /^hd:([0-9]|1[0-9]):(evm|btc:p2pkh|btc:p2wpkh|btc:p2tr|solana)$/;
let Me = null;
const ca = /* @__PURE__ */ new Map();
let xi = 0;
function Ci(e) {
  if (!e.controller.signal.aborted) return;
  const t = e.controller.signal.reason;
  throw t instanceof h ? t : new h("authorization_cancelled", "upgrade key session cancelled", !0);
}
function dn(e, t = "upgrade key session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new h("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    Me === e && (Me = null), ca.get(e.id) === e && ca.delete(e.id);
  }
}
function Wp(e = "upgrade key session cancelled") {
  for (const t of [...ca.values()])
    dn(t, e);
}
gl((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    let n = !1;
    Me && (Me.unlockingWrapMeta === null || !vi(Me.unlockingWrapMeta, e.wrapMeta)) && (n = !0, dn(Me, "vault root changed"));
    for (const r of [...ca.values()])
      (!r.authorized || !vi(r.authorized.wrapMeta, e.wrapMeta)) && (n = !0, dn(r, "vault root changed"));
    n && (xi += 1);
    return;
  }
  xi += 1;
  const t = e.kind === "unload" ? "sandbox unloaded" : "vault locked";
  Me && dn(Me, t), Wp(t);
});
function ie(e) {
  throw new h("standard_upgrade_context_invalid", e);
}
function gt(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && ie(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && ie(`${n} has missing or unknown fields`), r;
}
function Ja(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || gP.test(e)) && ie(`${t} must be a valid nonempty label`), e;
}
function xn(e, t) {
  return (typeof e != "string" || !rf.test(e)) && ie(`${t} is not a valid ID`), e;
}
function _n(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && ie("noncanonical base64");
  const r = G(e);
  return (r.length < t || r.length > n || ee(r) !== e) && ie("base64 length or padding is invalid"), r;
}
function of(e) {
  return ee(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function Qa(e, t) {
  return (typeof e != "string" || !yP.test(e)) && ie(`${t} must be 66 lowercase hex compressed secp256k1`), Pe.utils.isValidPublicKey(Qe(e)) || ie(`${t} is not a valid secp256k1 point`), e;
}
function $d(e, t) {
  return (typeof e != "string" || !wP.test(e)) && ie(`${t} must be 64 lowercase hex ed25519`), Kt.utils.isValidPublicKey(Qe(e), !1) || ie(`${t} is not a valid ed25519 point`), e;
}
function a0(e) {
  const t = Ja(e, "expiresAt", 32), n = Date.parse(t);
  return (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(t) || !Number.isFinite(n) || new Date(n).toISOString() !== t) && ie("upgrade expiry must be an exact UTC millisecond date"), t;
}
function vr(e, t) {
  const n = t.length;
  e.push(n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255);
  for (let r = 0; r < n; r += 1) e.push(t[r]);
}
function s0(e) {
  const t = new TextEncoder(), n = [];
  return vr(n, t.encode(e.ciphertext)), vr(n, t.encode(e.nonce)), vr(n, t.encode(e.wrap_meta)), J(ue(new Uint8Array(n)));
}
function bP(e) {
  return e === "local:secp256k1:ecdsa" || e === "local:secp256k1:taproot" || e === "local:ed25519" || e === "hd:0:evm" || e === "hd:0:btc:p2pkh" || e === "hd:0:btc:p2wpkh" || e === "hd:0:btc:p2tr" || e === "hd:0:solana" ? !0 : !!/^hd:([1-9]|1[0-9]):(evm|btc:p2tr|solana)$/.exec(e);
}
function vP(e) {
  if (e.mode === "keypair-secp256k1") {
    const n = pi(Qa(e.expectedPublicKey, "context.expectedPublicKey"));
    return { eth: n.eth, btc_taproot: n.btc_taproot };
  }
  if (e.mode === "keypair-ed25519")
    return { solana: Ed($d(e.expectedPublicKey, "context.expectedPublicKey")) };
  (!e.expectedAccounts || e.expectedAccounts.length !== Or) && ie("context.expectedAccounts must have 20 accounts");
  const t = ll(e.expectedAccounts[0]);
  return { eth: t.eth, btc_taproot: t.btc_taproot, solana: t.solana };
}
function c0(e, t) {
  const n = Ut(e);
  if (G(e.nonce).length !== 12)
    throw new h("upgrade_self_verify_failed", "staged envelope nonce must be 12 bytes");
  const i = G(e.ciphertext);
  if (i.length < 16)
    throw new h("upgrade_self_verify_failed", "staged envelope ciphertext is too short");
  const o = Kn(t.name, n.recordMetadata);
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
  const a = fo(n.recordMetadata);
  for (let s = 0; s < Or; s += 1) {
    const c = a.accounts[s], d = t.expectedAccounts[s];
    if (c.evm !== d.evm || c.bitcoin !== d.bitcoin || c.bitcoin_p2pkh !== d.bitcoin_p2pkh || c.bitcoin_p2wpkh !== d.bitcoin_p2wpkh || c.solana !== d.solana)
      throw new h("upgrade_self_verify_failed", `staged envelope HD metadata disagrees at account ${s}`);
  }
  return n;
}
function ru(e) {
  rf.test(e.verifyChallengeId) || ie("invalid verifyChallengeId for proof message"), rf.test(e.secretId) || ie("invalid secretId for proof message"), Xa.test(e.name) || ie("invalid secret name for proof message"), Ss.test(e.proofNonceHex) || ie("invalid proofNonce for proof message"), Ss.test(e.actualEnvelopeSha256Hex) || ie("invalid envelope digest for proof message"), bP(e.slot) || ie("invalid slot for proof message");
  const t = new TextEncoder(), n = t.encode(pP), r = Array.from(n);
  return vr(r, t.encode(e.verifyChallengeId)), vr(r, t.encode(e.secretId)), vr(r, t.encode(e.name)), vr(r, Qe(e.proofNonceHex)), vr(r, Qe(e.actualEnvelopeSha256Hex)), vr(r, t.encode(e.slot)), new Uint8Array(r);
}
function kP(e, t) {
  if (e === "keypair-secp256k1") return ["local:secp256k1:ecdsa", "local:secp256k1:taproot"];
  if (e === "keypair-ed25519") return ["local:ed25519"];
  const n = t ?? 1;
  (!Number.isInteger(n) || n < 1 || n > Or) && ie("enabledAccountCount must be an integer between 1 and 20");
  const r = ["hd:0:evm", "hd:0:btc:p2pkh", "hd:0:btc:p2wpkh", "hd:0:btc:p2tr", "hd:0:solana"];
  if (n > 1) {
    const i = n - 1;
    r.push(`hd:${i}:evm`, `hd:${i}:btc:p2tr`, `hd:${i}:solana`);
  }
  return r;
}
function xP(e) {
  return fP + se(e);
}
function qp(e) {
  return ue(new TextEncoder().encode(xP(e)));
}
function ht(e, t = Date.now(), n = 15e4) {
  const r = Date.parse(e) - t;
  if (Number.isFinite(r) || ie("invalid upgrade expiry"), r <= 0) throw new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (r > n) throw new h("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return r;
}
function d0(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > ji) && ie("upgrade key context exceeds its size bound"), yn(e);
    const i = gt(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== pw) && ie("unsupported upgrade key context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && ie("upgrade origin or RP does not match this sandbox");
    const o = a0(i.expiresAt);
    _n(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !Ss.test(i.recipientPublicKeySha256)) && ie("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const a = i.target;
    (!a || typeof a != "object" || Array.isArray(a)) && ie("target must be an object");
    const s = a.mode;
    let c;
    if (s === "keypair-secp256k1") {
      const p = gt(a, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target"), y = xn(p.secretId, "target.secretId"), w = Ja(p.name, "target.name", 256);
      Xa.test(w) || ie("target.name must be a valid vault secret name");
      const g = Qa(p.expectedPublicKey, "target.expectedPublicKey"), b = pi(g);
      (!b.eth || !b.btc_legacy || !b.btc_segwit || !b.btc_taproot) && ie("derived secp256k1 addresses are incomplete");
      const v = gt(p.addresses, ["eth", "btc_legacy", "btc_segwit", "btc_taproot"], "target.addresses");
      (v.eth !== b.eth || v.btc_legacy !== b.btc_legacy || v.btc_segwit !== b.btc_segwit || v.btc_taproot !== b.btc_taproot) && ie("target.addresses disagree with derived secp256k1 addresses"), c = {
        secretId: y,
        name: w,
        mode: s,
        expectedPublicKey: g,
        addresses: {
          eth: b.eth,
          btc_legacy: b.btc_legacy,
          btc_segwit: b.btc_segwit,
          btc_taproot: b.btc_taproot
        }
      };
    } else if (s === "keypair-ed25519") {
      const p = gt(a, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target"), y = xn(p.secretId, "target.secretId"), w = Ja(p.name, "target.name", 256);
      Xa.test(w) || ie("target.name must be a valid vault secret name");
      const g = $d(p.expectedPublicKey, "target.expectedPublicKey"), b = Ed(g);
      gt(p.addresses, ["solana"], "target.addresses").solana !== b && ie("target.addresses.solana disagrees with derived ed25519 address"), c = { secretId: y, name: w, mode: s, expectedPublicKey: g, addresses: { solana: b } };
    } else if (s === "hd-seed") {
      const p = gt(
        a,
        ["secretId", "name", "mode", "enabledAccountCount", "expectedAccount0", "account0Addresses"],
        "target"
      ), y = xn(p.secretId, "target.secretId"), w = Ja(p.name, "target.name", 256);
      Xa.test(w) || ie("target.name must be a valid vault secret name"), (typeof p.enabledAccountCount != "number" || !Number.isInteger(p.enabledAccountCount) || p.enabledAccountCount < 1 || p.enabledAccountCount > Or) && ie("target.enabledAccountCount must be an integer 1..20");
      const g = gt(p.expectedAccount0, ["evm", "bitcoin", "solana"], "target.expectedAccount0"), b = Qa(g.evm, "target.expectedAccount0.evm"), v = Qa(g.bitcoin, "target.expectedAccount0.bitcoin"), x = $d(g.solana, "target.expectedAccount0.solana"), m = pi(b).eth, k = pi(v).btc_taproot;
      (!m || !k) && ie("derived account-0 addresses are incomplete");
      const O = Ed(x), B = gt(p.account0Addresses, ["eth", "btc_taproot", "solana"], "target.account0Addresses");
      (B.eth !== m || B.btc_taproot !== k || B.solana !== O) && ie("target.account0Addresses disagree with derived account-0 addresses"), c = {
        secretId: y,
        name: w,
        mode: s,
        enabledAccountCount: p.enabledAccountCount,
        expectedAccount0: { evm: b, bitcoin: v, solana: x },
        account0Addresses: { eth: m, btc_taproot: k, solana: O }
      };
    } else
      ie("unsupported upgrade key mode");
    (!Array.isArray(i.factors) || i.factors.length === 0) && ie("upgrade factors must be nonempty");
    const d = /* @__PURE__ */ new Set();
    let l = "";
    const u = i.factors.map((p) => {
      const y = gt(p, ["factorId", "credentialId"], "factor"), w = xn(y.factorId, "factorId");
      _n(y.credentialId, 1, 1023);
      const g = y.credentialId;
      return (w <= l || d.has(g)) && ie("upgrade factors must have unique credentials and sorted unique IDs"), l = w, d.add(g), { factorId: w, credentialId: g };
    }), f = {
      v: 1,
      purpose: pw,
      challengeId: xn(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: c,
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: u
    };
    return new TextEncoder().encode(se(f)).length > ji && ie("upgrade key context exceeds its UTF-8 size bound"), ht(f.expiresAt, n), f;
  } catch (r) {
    if (r instanceof h) throw r;
    ie("upgrade key context is not canonical JSON");
  }
}
function _P(e, t, n = Date.now()) {
  const r = gt(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = xn(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new h("invalid_payload", "wrapMeta must be a non-empty string");
  const o = d0(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function SP(e) {
  const t = gt(e, ["upgradeSessionId", "requestId", "wrapMeta", "blindBox"], "payload"), n = xn(t.upgradeSessionId, "upgradeSessionId"), r = xn(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new h("invalid_payload", "wrapMeta must be a non-empty string");
  const i = gt(t.blindBox, ["scheme", "enc", "ct"], "blindBox");
  if (i.scheme !== ea)
    throw new h("invalid_payload", "blindBox has unsupported scheme");
  return _n(i.enc, 32, 32), _n(i.ct, 16, 1024), {
    upgradeSessionId: n,
    requestId: r,
    wrapMeta: t.wrapMeta,
    blindBox: { scheme: ea, enc: i.enc, ct: i.ct }
  };
}
function AP(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new h("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new h("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: xn(t.upgradeSessionId, "upgradeSessionId") };
}
function l0(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > ji) && ie("verify payload exceeds size bound"), yn(e);
    const i = gt(e, ["context", "stagedEnvelope"], "payload"), o = gt(i.stagedEnvelope, ["ciphertext", "nonce", "wrap_meta"], "stagedEnvelope");
    (typeof o.ciphertext != "string" || o.ciphertext.length === 0 || typeof o.nonce != "string" || o.nonce.length === 0 || typeof o.wrap_meta != "string" || o.wrap_meta.length === 0) && ie("stagedEnvelope fields must be non-empty strings");
    const a = {
      ciphertext: o.ciphertext,
      nonce: o.nonce,
      wrap_meta: o.wrap_meta
    }, s = i.context;
    (!s || typeof s != "object" || Array.isArray(s)) && ie("context must be an object");
    const c = s.mode;
    c !== "keypair-secp256k1" && c !== "keypair-ed25519" && c !== "hd-seed" && ie("unsupported verify key mode");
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
    ], l = c === "hd-seed" ? ["expectedAccounts", "enabledAccountCount"] : ["expectedPublicKey"], u = gt(s, [...d, ...l], "context");
    (u.v !== 1 || u.purpose !== hw) && ie("unsupported verify context version or purpose"), (u.origin !== t.origin || u.rpId !== t.hostname) && ie("verify origin or RP does not match this sandbox");
    const f = xn(u.verifyChallengeId, "context.verifyChallengeId"), p = xn(u.secretId, "context.secretId"), y = Ja(u.name, "context.name", 256);
    Xa.test(y) || ie("context.name must be a valid vault secret name"), (typeof u.proofNonce != "string" || !Ss.test(u.proofNonce)) && ie("context.proofNonce must be 64 lowercase hex characters"), (typeof u.stagedEnvelopeSha256 != "string" || !Ss.test(u.stagedEnvelopeSha256)) && ie("context.stagedEnvelopeSha256 must be 64 lowercase hex characters");
    const w = a0(u.expiresAt);
    if (ht(w, n, 33e4), s0(a) !== u.stagedEnvelopeSha256)
      throw new h("upgrade_self_verify_failed", "staged envelope digest does not match context");
    let b, v, x;
    c === "keypair-secp256k1" ? b = Qa(u.expectedPublicKey, "context.expectedPublicKey") : c === "keypair-ed25519" ? b = $d(u.expectedPublicKey, "context.expectedPublicKey") : ((typeof u.enabledAccountCount != "number" || !Number.isInteger(u.enabledAccountCount) || u.enabledAccountCount < 1 || u.enabledAccountCount > Or) && ie("context.enabledAccountCount must be an integer 1..20"), x = u.enabledAccountCount, v = fo({ kind: "hd-seed", profile: Qo, accounts: u.expectedAccounts }).accounts);
    const m = kP(c, x), k = u.slots;
    (!Array.isArray(k) || k.length !== m.length || !m.every((B, K) => k[K] === B)) && ie("context.slots do not match the closed verification slot allowlist for this key");
    const O = {
      v: 1,
      purpose: hw,
      verifyChallengeId: f,
      secretId: p,
      name: y,
      mode: c,
      proofNonce: u.proofNonce,
      stagedEnvelopeSha256: u.stagedEnvelopeSha256,
      expiresAt: w,
      rpId: u.rpId,
      origin: u.origin,
      slots: [...m],
      ...b !== void 0 ? { expectedPublicKey: b } : {},
      ...v !== void 0 ? { expectedAccounts: v } : {},
      ...x !== void 0 ? { enabledAccountCount: x } : {}
    };
    return c0(a, O), {
      context: O,
      stagedEnvelope: a
    };
  } catch (r) {
    if (r instanceof h) throw r;
    ie("verify payload is not canonical JSON");
  }
}
function EP(e) {
  const t = ht(e.expiresAt), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  return {
    challenge: new Uint8Array(qp(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(_n(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function es(e, t) {
  try {
    const n = gt(e, ["id", "rawId", "type", "response"], "assertion"), r = _n(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== of(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && ie("assertion does not identify a frozen factor");
    const i = gt(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = _n(i.clientDataJSON, 1, ji), a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (a.type !== "webauthn.get" || a.challenge !== of(qp(t)) || a.origin !== t.origin || a.crossOrigin !== void 0 && a.crossOrigin !== !1) && ie("assertion client data does not bind this upgrade key context");
    const s = _n(i.authenticatorData, 37, ji), c = ue(new TextEncoder().encode(t.rpId));
    return ((s[32] & 5) !== 5 || !s.slice(0, 32).every((d, l) => d === c[l])) && ie("assertion RP or UP/UV flags are invalid"), _n(i.signature, 1, ji), i.userHandle !== null && _n(i.userHandle, 0, ji), ht(t.expiresAt), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof h && n.code !== "standard_upgrade_context_invalid" ? n : new h("authorization_result_invalid", "invalid standard upgrade key assertion");
  }
}
async function IP(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const c = await navigator.credentials.get({
      publicKey: EP(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!c) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: es(xa(c), e) };
  }
  const r = n.credentialIds ?? [n.credentialId];
  if (r.some((c) => !e.factors.some((d) => d.credentialId === c)))
    throw new h("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = ht(e.expiresAt), o = Math.min(12e4, Math.floor(i));
  if (o <= 0) throw new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const a = _n(n.prfSalt, 16, 128), s = await Ya(
    r.map((c) => ({ credentialId: c, prfSalt: a })),
    e.rpId,
    qp(e),
    t,
    o
  );
  try {
    if (t.aborted) throw t.reason;
    return {
      kind: "standard-upgrade-unlock",
      assertion: es(s.assertion, e),
      prfOutput: ee(s.prfOutput),
      prfSalt: ee(s.prfSalt)
    };
  } finally {
    s.prfOutput.fill(0), a.fill(0);
  }
}
function PP() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upgk_${of(e)}`;
}
function Ms() {
  xi += 1, Me && dn(Me, "vault locked"), Wp("vault locked");
}
async function CP(e = Date.now()) {
  const t = ++xi;
  Me && dn(Me, "upgrade key session superseded");
  const n = await pv();
  if (xi !== t)
    throw n.destroy(), new h("upgrade_session_invalid", "sandbox upgrade key session was invalidated during initialization", !0);
  Me && dn(Me, "upgrade key session superseded");
  const r = PP();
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
function Ns(e, t = Date.now()) {
  if (!Me || Me.id !== e)
    throw new h("upgrade_session_invalid", "no active sandbox upgrade key session matches this id");
  if (t - Me.createdAt > hP)
    throw xi += 1, dn(Me, "upgrade key session expired"), new h("upgrade_session_expired", "sandbox upgrade key session expired", !0);
  return Me;
}
function TP(e, t = Date.now()) {
  return Ns(e, t).controller.signal;
}
async function OP(e, t, n, r = Date.now()) {
  const i = Ns(e, r);
  i.unlockingWrapMeta = t;
  try {
    return await n();
  } finally {
    i.unlockingWrapMeta = null;
  }
}
function Ec(e, t, n = Date.now()) {
  const r = Ns(e, n);
  if (r.authorized !== null)
    throw new h("upgrade_session_used", "this sandbox upgrade key session was already authorized");
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new h(
      "upgrade_recipient_key_mismatch",
      "upgrade key context recipientPublicKeySha256 does not match this sandbox session key"
    );
}
function RP(e, t, n, r = Date.now()) {
  const i = Ns(e, r);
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
async function BP(e) {
  const t = Ns(e.upgradeSessionId, e.now);
  Me = null, ca.set(t.id, t);
  try {
    Ci(t);
    const n = t.authorized;
    if (!n)
      throw new h("upgrade_session_unauthorized", "sandbox upgrade key session has not been authorized");
    if (!vi(e.wrapMeta, n.wrapMeta))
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
        ), Ci(t), i.length !== 32 || !Pe.utils.isValidSecretKey(i))
          throw new h("upgrade_self_verify_failed", "reboxed secp256k1 key material is invalid");
        const l = J(Pe.getPublicKey(i, !0));
        if (l !== r.expectedPublicKey)
          throw new h("upgrade_self_verify_failed", "reboxed secp256k1 public key mismatch");
        const u = { name: r.name, kind: "keypair", publicKey: l }, f = await Gi(i, e.vmk, u);
        Ci(t);
        const p = Zi(f, e.wrapMeta, u);
        return { name: r.name, mode: r.mode, envelope: p };
      }
      if (r.mode === "keypair-ed25519") {
        if (i = await t.keypair.openKeypairRaw(
          e.blindBox,
          e.requestId,
          r.name,
          "ed25519",
          r.expectedPublicKey
        ), Ci(t), i.length !== 32)
          throw new h("upgrade_self_verify_failed", "reboxed ed25519 key material has invalid length");
        const l = J(Kt.getPublicKey(i));
        if (l !== r.expectedPublicKey)
          throw new h("upgrade_self_verify_failed", "reboxed ed25519 public key mismatch");
        const u = { name: r.name, kind: "keypair", publicKey: l, curve: "ed25519" }, f = await Gi(i, e.vmk, u);
        Ci(t);
        const p = Zi(f, e.wrapMeta, u);
        return { name: r.name, mode: r.mode, envelope: p };
      }
      if (i = await t.keypair.openHdSeedRaw(
        e.blindBox,
        e.requestId,
        r.name,
        r.expectedAccount0
      ), Ci(t), i.length !== 64)
        throw new h("upgrade_self_verify_failed", "reboxed HD seed has invalid length");
      const a = us(i);
      if (a[0].evm !== r.expectedAccount0.evm || a[0].bitcoin !== r.expectedAccount0.bitcoin || a[0].solana !== r.expectedAccount0.solana)
        throw new h("upgrade_self_verify_failed", "reboxed HD seed account-0 public keys mismatch");
      o = rE(i);
      const s = {
        name: r.name,
        kind: "hd-seed",
        hd: { kind: "hd-seed", profile: Qo, accounts: a }
      }, c = await Gi(o, e.vmk, s);
      Ci(t);
      const d = Zi(c, e.wrapMeta, s);
      return { name: r.name, mode: r.mode, envelope: d };
    } finally {
      i?.fill(0), o?.fill(0);
    }
  } finally {
    dn(t, "upgrade key session completed");
  }
}
function u0(e) {
  if (e === void 0) {
    xi += 1, Me && dn(Me, "upgrade key session cancelled"), Wp("upgrade key session cancelled");
    return;
  }
  const t = Me && Me.id === e ? Me : null, n = ca.get(e) ?? null;
  !t && !n || (xi += 1, t && dn(t, "upgrade key session cancelled"), n && n !== t && dn(n, "upgrade key session cancelled"));
}
function KP(e) {
  const t = mP.exec(e);
  t || ie(`invalid HD verification slot: ${e}`);
  const n = Number(t[1]), r = t[2];
  return r === "evm" ? { derivation: { chain: "evm", account: n }, scheme: "ecdsa-secp256k1-recoverable" } : r === "solana" ? { derivation: { chain: "solana", account: n }, scheme: "ed25519" } : r === "btc:p2pkh" ? { derivation: { chain: "bitcoin", account: n, address_type: "p2pkh" }, scheme: "ecdsa-secp256k1-der" } : r === "btc:p2wpkh" ? { derivation: { chain: "bitcoin", account: n, address_type: "p2wpkh" }, scheme: "ecdsa-secp256k1-der" } : { derivation: { chain: "bitcoin", account: n, address_type: "p2tr" }, scheme: "schnorr-secp256k1-bip341-keypath" };
}
async function $P(e) {
  const { context: t, stagedEnvelope: n, vmk: r, activeWrapMeta: i } = e, o = s0(n);
  if (o !== t.stagedEnvelopeSha256)
    throw new h("upgrade_self_verify_failed", "staged envelope digest mismatch");
  const a = c0(n, t);
  if (!vi(a.vmkWrapMeta, i))
    throw new h("upgrade_root_mismatch", "staged envelope root disagrees with freshly unlocked Passkey root");
  const s = Kn(t.name, a.recordMetadata);
  if (t.mode === "keypair-secp256k1") {
    const p = await sn(a.sealed, r, s);
    try {
      if (p.length !== 32 || !Pe.utils.isValidSecretKey(p))
        throw new h("upgrade_self_verify_failed", "reopened secp256k1 scalar is invalid");
      if (J(Pe.getPublicKey(p, !0)) !== t.expectedPublicKey)
        throw new h("upgrade_self_verify_failed", "reopened secp256k1 public key disagrees with stored key");
      const w = {};
      for (const g of t.slots) {
        g !== "local:secp256k1:ecdsa" && g !== "local:secp256k1:taproot" && ie(`unsupported secp256k1 verification slot ${g}`);
        const b = ru({
          verifyChallengeId: t.verifyChallengeId,
          secretId: t.secretId,
          name: t.name,
          proofNonceHex: t.proofNonce,
          actualEnvelopeSha256Hex: o,
          slot: g
        }), v = J(ue(b)), x = g === "local:secp256k1:ecdsa" ? "ecdsa-secp256k1-recoverable" : "schnorr-secp256k1-bip341-keypath";
        w[g] = vs(p, v, x);
      }
      return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: w };
    } finally {
      p.fill(0);
    }
  }
  if (t.mode === "keypair-ed25519") {
    const p = await sn(a.sealed, r, s);
    try {
      if (p.length !== 32)
        throw new h("upgrade_self_verify_failed", "reopened ed25519 seed has invalid length");
      if (J(Kt.getPublicKey(p)) !== t.expectedPublicKey)
        throw new h("upgrade_self_verify_failed", "reopened ed25519 public key disagrees with stored key");
      const w = {};
      for (const g of t.slots) {
        g !== "local:ed25519" && ie(`unsupported ed25519 verification slot ${g}`);
        const b = ru({
          verifyChallengeId: t.verifyChallengeId,
          secretId: t.secretId,
          name: t.name,
          proofNonceHex: t.proofNonce,
          actualEnvelopeSha256Hex: o,
          slot: g
        });
        w[g] = Ad(p, J(b));
      }
      return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: w };
    } finally {
      p.fill(0);
    }
  }
  const c = t.expectedAccounts;
  if (!c)
    throw new h("upgrade_self_verify_failed", "staged envelope metadata is not an HD wallet");
  const d = fo(a.recordMetadata), l = await sn(a.sealed, r, s);
  let u;
  try {
    u = ev(l);
    const p = us(u);
    for (let y = 0; y < Or; y += 1) {
      const w = p[y], g = d.accounts[y], b = c[y];
      if (w.evm !== g.evm || w.bitcoin !== g.bitcoin || w.bitcoin_p2pkh !== g.bitcoin_p2pkh || w.bitcoin_p2wpkh !== g.bitcoin_p2wpkh || w.solana !== g.solana || w.evm !== b.evm || w.bitcoin !== b.bitcoin || w.bitcoin_p2pkh !== b.bitcoin_p2pkh || w.bitcoin_p2wpkh !== b.bitcoin_p2wpkh || w.solana !== b.solana)
        throw new h("upgrade_self_verify_failed", `reopened HD seed disagrees at account ${y}`);
    }
  } finally {
    l.fill(0), u?.fill(0);
  }
  pp(n);
  const f = {};
  for (const p of t.slots) {
    const { derivation: y, scheme: w } = KP(p), g = d.accounts[y.account], b = y.chain === "bitcoin" ? y.address_type : void 0, v = b === "p2pkh" ? g.bitcoin_p2pkh : b === "p2wpkh" ? g.bitcoin_p2wpkh : g[y.chain], x = {
      selection: y,
      publicKey: v,
      path: ls(y.chain, y.account, b),
      ...b && b !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: g.bitcoin_p2pkh, p2wpkh: g.bitcoin_p2wpkh, p2tr: g.bitcoin } } : {}
    }, m = ru({
      verifyChallengeId: t.verifyChallengeId,
      secretId: t.secretId,
      name: t.name,
      proofNonceHex: t.proofNonce,
      actualEnvelopeSha256Hex: o,
      slot: p
    });
    f[p] = await kl(
      { sealed: a.sealed, vmk: r, context: s, identity: x },
      (k) => w === "ed25519" ? Ad(k, J(m)) : vs(k, J(ue(m)), w)
    );
  }
  return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: f };
}
function UP(e) {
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
function zP(e) {
  return {
    name: e.name,
    mode: e.mode,
    ...e.enabledAccountCount !== void 0 ? { enabledAccountCount: e.enabledAccountCount } : {},
    addresses: vP(e)
  };
}
function f0(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgradeKey: UP(e),
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function p0(e, t = {}) {
  return {
    title: "standardUpgradeKey.verifyTitle",
    subtitle: "standardUpgradeKey.verifySubtitle",
    confirmLabel: "standardUpgradeKey.verifyConfirm",
    standardUpgradeKey: zP(e),
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function iu(e, t, n) {
  const r = document.createElement("div");
  r.className = "compact-address-row";
  const i = document.createElement("span");
  i.className = "compact-address-label", Ue(i, t);
  const o = document.createElement("span");
  o.className = "compact-address-value", Ue(o, n), r.append(i, o), e.append(r);
}
function HP(e, t) {
  Ue(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  r.className = "compact-secret-name", Ue(r, t.name), n.append(r);
  const i = document.createElement("div");
  i.className = "compact-fields";
  const o = document.createElement("span");
  if (o.className = "compact-field-chip", ye(o, t.mode === "hd-seed" ? "standardUpgradeKey.kindWallet" : "standardUpgradeKey.kindSigningKey"), i.append(o), t.mode === "hd-seed" && t.enabledAccountCount !== void 0) {
    const s = document.createElement("span");
    s.className = "compact-field-chip", ye(
      s,
      t.enabledAccountCount === 1 ? "standardUpgradeKey.accountCountOne" : "standardUpgradeKey.accountCountMany",
      { count: t.enabledAccountCount }
    ), i.append(s);
  }
  n.append(i);
  const a = document.createElement("div");
  a.className = "compact-address-list", t.addresses.eth && iu(a, "ETH", t.addresses.eth), t.addresses.btc_taproot && iu(a, "BTC", t.addresses.btc_taproot), t.addresses.solana && iu(a, "SOL", t.addresses.solana), n.append(a), e.append(n);
}
const As = "苹果「密码」", Es = "Apple Passwords";
function _i(e, t) {
  if (e !== void 0) {
    if (e === null || e === "unknown") return null;
    switch (e) {
      case "apple_passwords":
        return t === "zh" ? As : Es;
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
function da(e) {
  return typeof e != "string" || e.length === 0 ? !1 : Number.isFinite(Date.parse(e));
}
function LP(e, t) {
  return !da(e) || !da(t) ? !1 : new Date(e).toDateString() === new Date(t).toDateString();
}
function af(e, t, n = Date.now()) {
  const r = new Date(e), i = n - r.getTime() > 365 * 864e5, o = t === "zh" ? "zh-CN" : "en-US", a = new Intl.DateTimeFormat(o, {
    month: "long",
    day: "numeric",
    ...i ? { year: "numeric" } : {}
  }).format(r);
  return t === "zh" ? a.replace(/\d+/g, " $& ").trim() : a;
}
function Ud(e, t) {
  const n = t === "zh" ? "zh-CN" : "en-US";
  return new Intl.DateTimeFormat(n, { hour: "numeric", minute: "2-digit" }).format(new Date(e));
}
function zd(e, t, n) {
  if (!t) return !1;
  const r = _i(e.providerId, n), i = _i(t.providerId, n);
  return r || i || !da(e.createdAt) || !da(t.createdAt) ? !1 : LP(e.createdAt, t.createdAt);
}
const MP = /^(?=[A-Za-z0-9])/, NP = /(?<=[A-Za-z0-9])$/;
function la(e) {
  return e.replace(MP, " ").replace(NP, " ");
}
function Hd(e, t) {
  if (!e || e.providerId === void 0)
    return t === "zh" ? As : Es;
  const n = _i(e.providerId, t);
  return n ? t === "zh" ? la(n) : n : null;
}
function Gc(e) {
  return !e || e.providerId === void 0 || e.providerId === "apple_passwords";
}
function h0(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "现有通行密钥" : "your existing passkey";
  const i = _i(e.providerId, t);
  if (i) return i;
  if (!da(e.createdAt))
    return t === "zh" ? "现有通行密钥" : "your existing passkey";
  const o = af(e.createdAt, t, r);
  return t === "zh" ? `${zd(e, n, t) ? `${o} ${Ud(e.createdAt, t)} ` : o}建的通行密钥` : zd(e, n, t) ? `passkey created ${o} at ${Ud(e.createdAt, t)}` : `passkey created ${o}`;
}
function y0(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "另一把通行密钥" : "the other passkey";
  const i = _i(e.providerId, t);
  if (i) return t === "zh" ? la(i) : i;
  const o = h0(e, t, n, r);
  return t === "zh" ? `「${o}」` : `the ${o}`;
}
function yw(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "旧通行密钥" : "the old passkey";
  const i = _i(e.providerId, t);
  return i ? t === "zh" ? `存在${la(i)}里的那把` : `the passkey in ${i}` : y0(e, t, n, r);
}
function Gp(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "另一把" : "the other passkey";
  const i = _i(e.providerId, t);
  return i ? t === "zh" ? la(i) : i : da(e.createdAt) ? t === "zh" ? zd(e, n, t) ? ` ${Ud(e.createdAt, t)} 那把` : la(`${af(e.createdAt, t, r)}那把`) : zd(e, n, t) ? `the ${Ud(e.createdAt, t)} passkey` : `the ${af(e.createdAt, t, r)} passkey` : t === "zh" ? "另一把" : "the other passkey";
}
function ao(e, t) {
  return Re(`${ne("passkeyTwoKeys.step", { step: e })} · ${t}`);
}
function w0(e, t = {}) {
  if (e.mode === "add") {
    const n = t.uiContext?.firstKey ?? (t.existingProviderId !== void 0 ? { providerId: t.existingProviderId === null ? void 0 : t.existingProviderId } : void 0);
    return {
      title: "passkeyTwoKeys.addTitle",
      subtitle: ao(1, e.vaultHost),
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
    const n = _a(), r = t.twoKey ?? !!t.uiContext?.otherKey, i = t.uiContext?.targetKey, o = r ? t.uiContext?.otherKey ?? (t.existingProviderId !== void 0 ? { providerId: t.existingProviderId === null ? void 0 : t.existingProviderId } : void 0) : null, a = r ? We("passkeyTwoKeys.replaceStep1ConfirmTwo", {
      otherShort: Gp(o ?? void 0, n, i)
    }) : "passkeyTwoKeys.replaceStep1ConfirmOne";
    return {
      title: "passkeyTwoKeys.replaceTitle",
      subtitle: ao(1, e.vaultHost),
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
function sf(e, t = {}) {
  if (t.mode === "add") {
    const n = t.uiContext?.firstKey ?? (t.existingProviderId !== void 0 ? { providerId: t.existingProviderId === null ? void 0 : t.existingProviderId } : void 0), r = t.refusal === "legacy-apple-unconfirmed" && t.confirmAttemptId !== void 0;
    return {
      title: "passkeyTwoKeys.addStep2Title",
      subtitle: ao(2, e),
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
      subtitle: ao(2, e),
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
function DP(e, t = {}) {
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
function cf(e, t = {}) {
  return e.mode === "add" ? {
    title: "passkeyTwoKeys.addStep3Title",
    subtitle: ao(3, e.vaultHost),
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
    subtitle: ao(3, e.vaultHost),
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
function ww(e) {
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
function g0(e) {
  const t = _a(), n = e.failedKey.label && e.failedKey.label.length > 0 ? e.failedKey.label : h0(e.failedKey, t, e.otherKey), r = t === "en" && n.length > 0 ? n.charAt(0).toUpperCase() + n.slice(1) : n, i = e.otherKey.label && e.otherKey.label.length > 0 ? t === "zh" ? la(e.otherKey.label) : e.otherKey.label : Gp(e.otherKey, t, e.failedKey);
  return {
    title: We("passkeyTwoKeys.otherKeyTitle", { failedName: r }),
    subtitle: Re(e.subject),
    confirmLabel: We("passkeyTwoKeys.otherKeyConfirm", { otherShort: i }),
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
function m0(e) {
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
function FP(e, t) {
  return e === "add" || e === "replace" ? {
    title: e === "add" ? "passkeyTwoKeys.addStep2Title" : "passkeyTwoKeys.replaceStep2Title",
    subtitle: t ? ao(2, t) : We("passkeyTwoKeys.step", { step: 2 }),
    status: "passkeyRotate.tap2Waiting"
  } : {
    title: "passkeyRotate.tap2Title",
    subtitle: "passkeyRotate.tap2Step",
    status: "passkeyRotate.tap2Waiting"
  };
}
function Ic(e, t, n) {
  const r = document.createElement("div");
  r.className = "compact-fact-row";
  const i = document.createElement("dt");
  i.className = "compact-fact-label", ye(i, t);
  const o = document.createElement("dd");
  o.className = "raw" in n && n.mono ? "compact-fact-value compact-fact-mono" : "compact-fact-value", "raw" in n ? Ue(o, n.raw) : ye(o, n.key, n.params), r.append(i, o), e.append(r);
}
function Le(e, t) {
  const n = document.createElement("p");
  return t && (n.className = t), "raw" in e ? Ue(n, e.raw) : ye(n, e.key, e.params), n;
}
function gw(e, t) {
  const n = document.createElement("details");
  n.className = "pk-two-details", t && (n.open = !0);
  const r = document.createElement("summary");
  ye(r, "passkeyTwoKeys.otherPlacesSummary");
  const i = document.createElement("ul"), o = document.createElement("li"), a = document.createElement("span");
  a.className = "pk-two-details-lead", ye(a, "passkeyTwoKeys.otherPlacesHardwareLead");
  const s = document.createElement("span");
  ye(s, "passkeyTwoKeys.otherPlacesHardwareNote"), o.append(a, s);
  const c = document.createElement("li"), d = document.createElement("span");
  d.className = "pk-two-details-lead", ye(d, "passkeyTwoKeys.otherPlacesOtherLead");
  const l = document.createElement("span");
  ye(l, "passkeyTwoKeys.otherPlacesOtherNote"), c.append(d, l), i.append(o, c), n.append(r, i), e.append(n);
}
function mw(e, t, n) {
  const r = _a(), i = Hd(t, r);
  if (Gc(t)) {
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
function bw(e, t, n) {
  const r = _a(), i = Hd(n.stays, r), o = document.createElement("p");
  if (o.className = "pk-two-alert", o.setAttribute("role", "alert"), t === "held") {
    ye(o, "passkeyTwoKeys.refusedHeld"), e.append(o);
    return;
  }
  if (t === "unsupported") {
    ye(o, "passkeyTwoKeys.refusedUnsupported"), e.append(o), e.append(Le({ key: "passkeyTwoKeys.refusedUnsupportedAside" }, "pk-two-aside"));
    return;
  }
  if (t === "legacy-apple-unconfirmed") {
    const s = r === "zh" ? As : Es;
    ye(
      o,
      n.mode === "add" ? "passkeyTwoKeys.legacyAppleErrorAdd" : "passkeyTwoKeys.legacyAppleErrorReplace"
    ), e.append(o), e.append(Le({ key: "passkeyTwoKeys.refusedLeftBehind", params: { place: s } }, "pk-two-aside"));
    return;
  }
  const a = i ?? (r === "zh" ? As : Es);
  ye(
    o,
    n.mode === "add" ? "passkeyTwoKeys.refusedSamePlaceAdd" : "passkeyTwoKeys.refusedSamePlaceReplace",
    { taken: a }
  ), e.append(o), e.append(
    Le({ key: "passkeyTwoKeys.refusedLeftBehind", params: { place: a.trimStart() } }, "pk-two-aside")
  );
}
function vw(e, t) {
  const n = document.createElement("div");
  n.className = "pk-two-busy", n.setAttribute("role", "status");
  const r = document.createElement("span");
  r.className = "pk-two-spinner", r.setAttribute("aria-hidden", "true");
  const i = document.createElement("span");
  ye(i, t), n.append(r, i), e.append(n);
}
function Ro(e, t) {
  if (Ue(e, ""), t.stage === "authorize" || t.stage === "create" || t.stage === "verify") {
    const i = document.createElement("dl");
    i.className = "compact-facts", Ic(i, "passkeyRotate.vault", { raw: t.vaultHost, mono: !0 }), t.stage === "authorize" ? Ic(i, "passkeyRotate.tap1ProtectedItems", {
      key: t.protectedCount === 1 ? "passkeyRotate.tap1ProtectedCountOne" : "passkeyRotate.tap1ProtectedCountMany",
      params: { count: t.protectedCount }
    }) : t.stage === "create" ? Ic(i, "passkeyRotate.tap2OldPasskey", {
      key: "passkeyRotate.tap2OldPasskeyValue"
    }) : Ic(i, "passkeyRotate.tap3AfterVerify", {
      key: "passkeyRotate.tap3AfterVerifyValue"
    }), e.append(i);
    return;
  }
  const n = document.createElement("div");
  n.className = "pk-two-body";
  const r = _a();
  if (t.stage === "two-keys-add-step1") {
    n.append(Le({ key: "passkeyTwoKeys.addStep1Body" }));
    const i = Hd(t.firstKey, r), o = Gc(t.firstKey);
    if (i) {
      const a = o ? r === "zh" ? " 1Password " : "1Password" : r === "zh" ? As : Es;
      n.append(Le({ key: "passkeyTwoKeys.addStep1Separate", params: { suggested: a, taken: i } }));
    } else
      n.append(Le({ key: "passkeyTwoKeys.addStep1SeparateUnknown" }));
    o && gw(n, t.placesOpen), e.append(n);
    return;
  }
  if (t.stage === "two-keys-add-step2") {
    mw(n, t.firstKey, t.phone), Gc(t.firstKey) && gw(n, t.placesOpen), t.refusal && bw(n, t.refusal, { mode: "add", stays: t.firstKey }), e.append(n);
    return;
  }
  if (t.stage === "two-keys-add-step3") {
    const i = _i(t.newProviderId, r);
    if (n.append(
      Le(i ? { key: "passkeyTwoKeys.addStep3BodyPlace", params: { place: i } } : { key: "passkeyTwoKeys.addStep3Body" })
    ), t.failed) {
      const o = document.createElement("p");
      o.className = "pk-two-alert", o.setAttribute("role", "alert"), ye(o, "passkeyTwoKeys.addStep3Failed"), n.append(o);
    }
    e.append(n);
    return;
  }
  if (t.stage === "two-keys-replace-step1") {
    const i = yw(t.targetKey, r, t.otherKey);
    if (n.append(Le({ key: "passkeyTwoKeys.replaceStep1Lead", params: { oldKey: i } }, "pk-two-lead")), t.twoKey) {
      const o = Gp(t.otherKey ?? void 0, r, t.targetKey).trim();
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
      const i = Hd(t.otherKey ?? void 0, r);
      i && !Gc(t.otherKey ?? void 0) ? n.append(Le({ key: "passkeyTwoKeys.replaceStep2OtherWhere", params: { taken: i } })) : mw(n, t.otherKey ?? void 0, t.phone);
    }
    t.refusal && bw(n, t.refusal, { mode: "replace", stays: t.otherKey ?? void 0 }), e.append(n);
    return;
  }
  if (t.stage === "two-keys-revoke") {
    const i = yw(t.targetKey, r, t.otherKey), o = y0(t.otherKey, r, t.targetKey);
    n.append(Le({ key: "passkeyTwoKeys.revokeLead", params: { oldKey: i } }, "pk-two-lead")), n.append(Le({ key: "passkeyTwoKeys.revokeBody", params: { otherKey: o } })), e.append(n);
    return;
  }
  if (t.stage === "two-keys-replace-step3") {
    if (n.append(Le({ key: "passkeyTwoKeys.replaceStep3Body" })), t.failed) {
      const i = document.createElement("p");
      i.className = "pk-two-alert", i.setAttribute("role", "alert"), ye(i, "passkeyTwoKeys.addStep3Failed"), n.append(i);
    }
    e.append(n);
    return;
  }
  if (t.stage === "two-keys-preparing") {
    vw(n, "passkeyTwoKeys.preparingBusy"), e.append(n);
    return;
  }
  if (t.stage === "two-keys-reencrypting") {
    vw(n, "passkeyTwoKeys.reencryptingBusy"), e.append(n);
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
let Zp = null, Yp = 0;
function jP(e) {
  Zp = e;
}
function mt() {
  return Date.now() < Yp;
}
function VP() {
  Yp = Date.now() + 150, Zp?.("ui.show");
}
function WP() {
  Yp = 0, Zp?.("ui.hide");
}
function qP() {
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
function b0(e) {
  e.querySelectorAll(".dynamic").forEach((t) => t.remove());
}
function Re(e) {
  return { text: e };
}
function We(e, t) {
  return { key: e, params: t };
}
function ae(e, t) {
  if (typeof t == "string") {
    ye(e, t);
    return;
  }
  if ("text" in t) {
    Ue(e, t.text);
    return;
  }
  ye(e, t.key, t.params);
}
function bn(e, t, n) {
  const r = qP();
  return document.body.classList.add("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm"), VP(), r.card.classList.remove("confirm-card"), r.card.classList.remove("compact-card"), ae(r.title, e), ae(r.subtitle, t), n ? ae(r.body, n) : Ue(r.body, ""), b0(r.card), r;
}
function xl() {
  document.body.classList.remove("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm");
  const e = document.getElementById("page")?.querySelector(".card");
  e && (e.classList.remove("confirm-card"), e.classList.remove("compact-card"), b0(e)), WP();
}
function ge(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic"), (e.querySelector(".card-scroll") ?? e).append(t);
}
function kw(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic");
  const n = e.querySelector(".card-footer");
  if (!n) throw new Error("sandbox confirmation footer is unavailable");
  n.append(t);
}
function GP(e) {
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
function v0(e) {
  const t = document.createElement("div");
  t.className = "confirmation-details";
  for (const n of e.rows) {
    const r = document.createElement("div");
    r.className = "detail-row";
    const i = document.createElement("span");
    i.className = "detail-label", ae(i, n.label), r.append(i, GP(n)), t.append(r);
  }
  return t;
}
function ZP(e, t, n) {
  if (Ue(e, ""), e.append(v0(t)), n) {
    const r = document.createElement("p");
    r.className = "confirmation-note", ae(r, n), e.append(r);
  }
}
function It(e) {
  const t = document.createElement("button");
  return t.type = "button", t.className = "action dynamic", ae(t, e), t;
}
function Ld(e = Re("")) {
  const t = document.createElement("p");
  return t.className = "setup-status dynamic", ae(t, e), t;
}
let Pc = null;
const df = /* @__PURE__ */ new Set();
function YP(e) {
  return df.add(e), () => df.delete(e);
}
function k0() {
  return new Error("operation-superseded");
}
function XP(e) {
  const t = e.reason;
  return t instanceof Error ? t : k0();
}
function Ct(e, t = {}) {
  for (const r of df) r(t);
  Pc?.abort(k0());
  const n = new AbortController();
  return Pc = n, Promise.resolve().then(() => e(n.signal)).finally(() => {
    Pc === n && (Pc = null);
  });
}
function Ze(e, t, n, r) {
  const i = bn(e.title, e.subtitle, e.review ? void 0 : e.body);
  document.body.classList.add("confirming"), i.card.classList.add("confirm-card"), e.compact && (document.body.classList.add("compact-confirm"), i.card.classList.add("compact-card")), e.standardReveal ? ZI(i.body, e.standardReveal) : e.standardUpgrade ? YI(i.body, e.standardUpgrade) : e.standardUpgradeKey ? HP(i.body, e.standardUpgradeKey) : e.passkeyRotate ? Ro(i.body, e.passkeyRotate) : e.policyDowngrade ? MI(i.body, e.policyDowngrade) : e.review ? WI(i.body, e.review, {
    session: e.reviewSession,
    rows: e.details && v0(e.details)
  }) : e.details && ZP(i.body, e.details, e.body);
  const o = It(e.confirmLabel), a = e.hideCancel ? null : It("common.cancel");
  return a && (a.classList.add("secondary"), kw(i.card, a)), kw(i.card, o), o.disabled = !0, new Promise((s, c) => {
    let d = !1, l;
    const u = setTimeout(() => {
      try {
        l = n?.(i.card);
      } catch (g) {
        y(() => c(g));
        return;
      }
      (l?.ready ?? Promise.resolve()).then(
        () => {
          !d && !t.aborted && (o.disabled = !1);
        },
        (g) => y(() => c(g))
      );
    }, 500), f = () => {
      y(() => c(XP(t)));
    }, p = (w) => {
      w.key === "Escape" && y(() => c(new Error("operation-cancelled")));
    }, y = (w) => {
      d || (d = !0, clearTimeout(u), l?.dispose(), t.removeEventListener("abort", f), e.hideCancel && typeof window < "u" && typeof window.removeEventListener == "function" && window.removeEventListener("keydown", p), xl(), w());
    };
    if (t.aborted) {
      f();
      return;
    }
    t.addEventListener("abort", f, { once: !0 }), e.hideCancel && typeof window < "u" && typeof window.addEventListener == "function" && window.addEventListener("keydown", p), o.addEventListener("click", () => {
      if (o.disabled) return;
      o.disabled = !0, a && (a.disabled = !0);
      let w;
      try {
        l?.assertCurrent(), w = r ? r() : Promise.resolve();
      } catch (g) {
        y(() => c(g));
        return;
      }
      w.then(
        () => y(s),
        (g) => y(() => c(g))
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
function Md(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function JP(e) {
  return new Promise((t, n) => {
    const r = () => n(Md(e));
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function ou(e) {
  if (e?.aborted) throw Md(e);
}
async function lf(e) {
  const t = Op(e.wrapMeta), n = li(t.wrapMeta);
  let r;
  try {
    const i = await Promise.race([
      oa(n, e.currentRpId, e.abortSignal, e.preferredCredentialId).then(
        (o) => {
          if (e.abortSignal?.aborted)
            throw o.prfOutput.fill(0), Md(e.abortSignal);
          return o;
        },
        (o) => {
          throw e.abortSignal?.aborted ? Md(e.abortSignal) : o;
        }
      ),
      ...e.abortSignal ? [JP(e.abortSignal)] : []
    ]);
    return r = i.prfOutput, await Ds({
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
async function Ds(e) {
  const t = Op(e.wrapMeta);
  let n;
  try {
    ou(e.abortSignal);
    const r = await ms(t.wrapMeta, {
      kind: "passkey",
      prfOutput: e.assertion.prfOutput,
      prfSalt: e.assertion.prfSalt,
      ...e.assertion.credentialId ? { credentialId: e.assertion.credentialId } : {},
      ...e.assertion.uv !== void 0 ? { uv: e.assertion.uv } : {},
      ...e.assertion.authFlags ? { authFlags: e.assertion.authFlags } : {}
    });
    n = r.vmk, ou(e.abortSignal);
    const i = await IE(n, t.wrapMeta).catch(() => {
    });
    ou(e.abortSignal);
    const o = Rv({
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
function QP(e) {
  if (typeof e != "object" || e === null)
    throw new h("invalid_payload", "request payload must be an object");
  return e;
}
function eC(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new h("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function xw(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new h("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function tC(e) {
  const t = QP(e), n = t.kind === "keypair" ? "keypair" : t.kind === "static" ? "static" : null;
  if (!n) throw new h("invalid_payload", "kind must be static or keypair");
  const r = xw(t.name, "name");
  if (t.rootMetadata !== void 0) throw new h("invalid_payload", "seal cannot set vault root metadata");
  const i = eC(t.wrapMeta, "wrapMeta");
  if (n === "static") {
    if (t.curve !== void 0) throw new h("invalid_payload", "static seal cannot carry a curve");
    if (t.inputMode !== "parent-value")
      throw new h("invalid_payload", "static seal inputMode must be parent-value");
    return {
      name: r,
      kind: "static",
      inputMode: "parent-value",
      value: xw(t.value, "value"),
      wrapMeta: i
    };
  }
  if (t.inputMode !== void 0)
    throw new h("invalid_payload", "keypair seal is generate-only and does not accept inputMode");
  if (t.value !== void 0)
    throw new h("invalid_payload", "keypair seal cannot accept parent-provided private key material");
  let o;
  try {
    o = Rr(t.curve);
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
const nC = "1.2.3";
let wn = class uf extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof uf ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof uf && n.cause.docsPath || n.docsPath, o = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...i ? [`Docs: https://abitype.dev${i}`] : [],
      ...r ? [`Details: ${r}`] : [],
      `Version: abitype@${nC}`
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
function Br(e, t) {
  return e.exec(t)?.groups;
}
const x0 = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, _0 = /^u?int(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/, S0 = /^\(.+?\).*?$/, _w = /^tuple(?<array>(\[(\d*)\])*)$/;
function ff(e) {
  let t = e.type;
  if (_w.test(e.type) && "components" in e) {
    t = "(";
    const n = e.components.length;
    for (let i = 0; i < n; i++) {
      const o = e.components[i];
      t += ff(o), i < n - 1 && (t += ", ");
    }
    const r = Br(_w, e.type);
    return t += `)${r?.array || ""}`, ff({
      ...e,
      type: t
    });
  }
  return "indexed" in e && e.indexed && (t = `${t} indexed`), e.name ? `${t} ${e.name}` : t;
}
function Oa(e) {
  let t = "";
  const n = e.length;
  for (let r = 0; r < n; r++) {
    const i = e[r];
    t += ff(i), r !== n - 1 && (t += ", ");
  }
  return t;
}
function rC(e) {
  return e.type === "function" ? `function ${e.name}(${Oa(e.inputs)})${e.stateMutability && e.stateMutability !== "nonpayable" ? ` ${e.stateMutability}` : ""}${e.outputs?.length ? ` returns (${Oa(e.outputs)})` : ""}` : e.type === "event" ? `event ${e.name}(${Oa(e.inputs)})` : e.type === "error" ? `error ${e.name}(${Oa(e.inputs)})` : e.type === "constructor" ? `constructor(${Oa(e.inputs)})${e.stateMutability === "payable" ? " payable" : ""}` : e.type === "fallback" ? `fallback() external${e.stateMutability === "payable" ? " payable" : ""}` : "receive() external payable";
}
const A0 = /^error (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function iC(e) {
  return A0.test(e);
}
function oC(e) {
  return Br(A0, e);
}
const E0 = /^event (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function aC(e) {
  return E0.test(e);
}
function sC(e) {
  return Br(E0, e);
}
const I0 = /^function (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)(?: (?<scope>external|public{1}))?(?: (?<stateMutability>pure|view|nonpayable|payable{1}))?(?: returns\s?\((?<returns>.*?)\))?$/;
function cC(e) {
  return I0.test(e);
}
function dC(e) {
  return Br(I0, e);
}
const P0 = /^struct (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*) \{(?<properties>.*?)\}$/;
function C0(e) {
  return P0.test(e);
}
function lC(e) {
  return Br(P0, e);
}
const T0 = /^constructor\((?<parameters>.*?)\)(?:\s(?<stateMutability>payable{1}))?$/;
function uC(e) {
  return T0.test(e);
}
function fC(e) {
  return Br(T0, e);
}
const O0 = /^fallback\(\) external(?:\s(?<stateMutability>payable{1}))?$/;
function pC(e) {
  return O0.test(e);
}
function hC(e) {
  return Br(O0, e);
}
const yC = /^receive\(\) external payable$/;
function wC(e) {
  return yC.test(e);
}
const gC = /* @__PURE__ */ new Set(["indexed"]), pf = /* @__PURE__ */ new Set([
  "calldata",
  "memory",
  "storage"
]);
class mC extends wn {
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
class bC extends wn {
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
class vC extends wn {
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
class kC extends wn {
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
class xC extends wn {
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
class _C extends wn {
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
class SC extends wn {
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
class Sa extends wn {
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
class AC extends wn {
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
class EC extends wn {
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
class IC extends wn {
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
class PC extends wn {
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
function CC(e, t, n) {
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
const au = /* @__PURE__ */ new Map([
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
function TC(e, t = {}) {
  if (cC(e))
    return OC(e, t);
  if (aC(e))
    return RC(e, t);
  if (iC(e))
    return BC(e, t);
  if (uC(e))
    return KC(e, t);
  if (pC(e))
    return $C(e);
  if (wC(e))
    return {
      type: "receive",
      stateMutability: "payable"
    };
  throw new AC({ signature: e });
}
function OC(e, t = {}) {
  const n = dC(e);
  if (!n)
    throw new Sa({ signature: e, type: "function" });
  const r = Sn(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(so(r[s], {
      modifiers: pf,
      structs: t,
      type: "function"
    }));
  const a = [];
  if (n.returns) {
    const s = Sn(n.returns), c = s.length;
    for (let d = 0; d < c; d++)
      a.push(so(s[d], {
        modifiers: pf,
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
function RC(e, t = {}) {
  const n = sC(e);
  if (!n)
    throw new Sa({ signature: e, type: "event" });
  const r = Sn(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(so(r[a], {
      modifiers: gC,
      structs: t,
      type: "event"
    }));
  return { name: n.name, type: "event", inputs: i };
}
function BC(e, t = {}) {
  const n = oC(e);
  if (!n)
    throw new Sa({ signature: e, type: "error" });
  const r = Sn(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(so(r[a], { structs: t, type: "error" }));
  return { name: n.name, type: "error", inputs: i };
}
function KC(e, t = {}) {
  const n = fC(e);
  if (!n)
    throw new Sa({ signature: e, type: "constructor" });
  const r = Sn(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(so(r[a], { structs: t, type: "constructor" }));
  return {
    type: "constructor",
    stateMutability: n.stateMutability ?? "nonpayable",
    inputs: i
  };
}
function $C(e) {
  const t = hC(e);
  if (!t)
    throw new Sa({ signature: e, type: "fallback" });
  return {
    type: "fallback",
    stateMutability: t.stateMutability ?? "nonpayable"
  };
}
const UC = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*(?:\spayable)?)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, zC = /^\((?<type>.+?)\)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, HC = /^u?int$/;
function so(e, t) {
  const n = CC(e, t?.type, t?.structs);
  if (au.has(n))
    return au.get(n);
  const r = S0.test(e), i = Br(r ? zC : UC, e);
  if (!i)
    throw new vC({ param: e });
  if (i.name && MC(i.name))
    throw new kC({ param: e, name: i.name });
  const o = i.name ? { name: i.name } : {}, a = i.modifier === "indexed" ? { indexed: !0 } : {}, s = t?.structs ?? {};
  let c, d = {};
  if (r) {
    c = "tuple";
    const u = Sn(i.type), f = [], p = u.length;
    for (let y = 0; y < p; y++)
      f.push(so(u[y], { structs: s }));
    d = { components: f };
  } else if (i.type in s)
    c = "tuple", d = { components: s[i.type] };
  else if (HC.test(i.type))
    c = `${i.type}256`;
  else if (i.type === "address payable")
    c = "address";
  else if (c = i.type, t?.type !== "struct" && !R0(c))
    throw new bC({ type: c });
  if (i.modifier) {
    if (!t?.modifiers?.has?.(i.modifier))
      throw new xC({
        param: e,
        type: t?.type,
        modifier: i.modifier
      });
    if (pf.has(i.modifier) && !NC(c, !!i.array))
      throw new _C({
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
  return au.set(n, l), l;
}
function Sn(e, t = [], n = "", r = 0) {
  const i = e.trim().length;
  for (let o = 0; o < i; o++) {
    const a = e[o], s = e.slice(o + 1);
    switch (a) {
      case ",":
        return r === 0 ? Sn(s, [...t, n.trim()]) : Sn(s, t, `${n}${a}`, r);
      case "(":
        return Sn(s, t, `${n}${a}`, r + 1);
      case ")":
        return Sn(s, t, `${n}${a}`, r - 1);
      default:
        return Sn(s, t, `${n}${a}`, r);
    }
  }
  if (n === "")
    return t;
  if (r !== 0)
    throw new PC({ current: n, depth: r });
  return t.push(n.trim()), t;
}
function R0(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || x0.test(e) || _0.test(e);
}
const LC = /^(?:after|alias|anonymous|apply|auto|byte|calldata|case|catch|constant|copyof|default|defined|error|event|external|false|final|function|immutable|implements|in|indexed|inline|internal|let|mapping|match|memory|mutable|null|of|override|partial|private|promise|public|pure|reference|relocatable|return|returns|sizeof|static|storage|struct|super|supports|switch|this|true|try|typedef|typeof|var|view|virtual)$/;
function MC(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || e === "tuple" || x0.test(e) || _0.test(e) || LC.test(e);
}
function NC(e, t) {
  return t || e === "bytes" || e === "string" || e === "tuple";
}
function DC(e) {
  const t = {}, n = e.length;
  for (let a = 0; a < n; a++) {
    const s = e[a];
    if (!C0(s))
      continue;
    const c = lC(s);
    if (!c)
      throw new Sa({ signature: s, type: "struct" });
    const d = c.properties.split(";"), l = [], u = d.length;
    for (let f = 0; f < u; f++) {
      const y = d[f].trim();
      if (!y)
        continue;
      const w = so(y, {
        type: "struct"
      });
      l.push(w);
    }
    if (!l.length)
      throw new EC({ signature: s });
    t[c.name] = l;
  }
  const r = {}, i = Object.entries(t), o = i.length;
  for (let a = 0; a < o; a++) {
    const [s, c] = i[a];
    r[s] = B0(c, t);
  }
  return r;
}
const FC = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*)(?<array>(?:\[\d*?\])+?)?$/;
function B0(e = [], t = {}, n = /* @__PURE__ */ new Set()) {
  const r = [], i = e.length;
  for (let o = 0; o < i; o++) {
    const a = e[o];
    if (S0.test(a.type))
      r.push(a);
    else {
      const c = Br(FC, a.type);
      if (!c?.type)
        throw new SC({ abiParameter: a });
      const { array: d, type: l } = c;
      if (l in t) {
        if (n.has(l))
          throw new IC({ type: l });
        r.push({
          ...a,
          type: `tuple${d ?? ""}`,
          components: B0(t[l], t, /* @__PURE__ */ new Set([...n, l]))
        });
      } else if (R0(l))
        r.push(a);
      else
        throw new mC({ type: l });
    }
  }
  return r;
}
function jC(e) {
  const t = DC(e), n = [], r = e.length;
  for (let i = 0; i < r; i++) {
    const o = e[i];
    C0(o) || n.push(TC(o, t));
  }
  return n;
}
function K0(e, { includeName: t = !1 } = {}) {
  return e ? e.map((n) => VC(n, { includeName: t })).join(t ? ", " : ",") : "";
}
function VC(e, { includeName: t }) {
  return e.type.startsWith("tuple") ? `(${K0(e.components, { includeName: t })})${e.type.slice(5)}` : e.type + (t && e.name ? ` ${e.name}` : "");
}
function Fs(e, { strict: t = !0 } = {}) {
  return !e || typeof e != "string" ? !1 : t ? /^0x[0-9a-fA-F]*$/.test(e) : e.startsWith("0x");
}
function at(e) {
  return Fs(e, { strict: !1 }) ? Math.ceil((e.length - 2) / 2) : e.length;
}
const $0 = "2.54.6";
let su = {
  getDocsUrl: ({ docsBaseUrl: e, docsPath: t = "", docsSlug: n }) => t ? `${e ?? "https://viem.sh"}${t}${n ? `#${n}` : ""}` : void 0,
  version: `viem@${$0}`
};
class we extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof we ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof we && n.cause.docsPath || n.docsPath, o = su.getDocsUrl?.({ ...n, docsPath: i }), a = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...o ? [`Docs: ${o}`] : [],
      ...r ? [`Details: ${r}`] : [],
      ...su.version ? [`Version: ${su.version}`] : []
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
    }), this.details = r, this.docsPath = i, this.metaMessages = n.metaMessages, this.name = n.name ?? this.name, this.shortMessage = t, this.version = $0;
  }
  walk(t) {
    return U0(this, t);
  }
}
function U0(e, t) {
  return t?.(e) ? e : e && typeof e == "object" && "cause" in e && e.cause !== void 0 ? U0(e.cause, t) : t ? null : e;
}
class WC extends we {
  constructor({ data: t, params: n, size: r }) {
    super([`Data size of ${r} bytes is too small for given parameters.`].join(`
`), {
      metaMessages: [
        `Params: (${K0(n, { includeName: !0 })})`,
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
class qC extends we {
  constructor({ cause: t } = {}) {
    super('Cannot decode zero data ("0x") with ABI parameters.', {
      name: "AbiDecodingZeroDataError",
      cause: t
    });
  }
}
class GC extends we {
  constructor({ expectedLength: t, givenLength: n, type: r }) {
    super([
      `ABI encoding array length mismatch for type ${r}.`,
      `Expected length: ${t}`,
      `Given length: ${n}`
    ].join(`
`), { name: "AbiEncodingArrayLengthMismatchError" });
  }
}
class ZC extends we {
  constructor({ expectedSize: t, value: n }) {
    super(`Size of bytes "${n}" (bytes${at(n)}) does not match expected size (bytes${t}).`, { name: "AbiEncodingBytesSizeMismatchError" });
  }
}
class YC extends we {
  constructor({ expectedLength: t, givenLength: n }) {
    super([
      "ABI encoding params/values length mismatch.",
      `Expected length (params): ${t}`,
      `Given length (values): ${n}`
    ].join(`
`), { name: "AbiEncodingLengthMismatchError" });
  }
}
class XC extends we {
  constructor({ expectedSize: t, givenSize: n }) {
    super(`Expected bytes${t}, got bytes${n}.`, {
      name: "BytesSizeMismatchError"
    });
  }
}
class JC extends we {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid encoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiEncodingType" });
  }
}
class QC extends we {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid decoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiDecodingType" });
  }
}
class eT extends we {
  constructor(t) {
    super([`Value "${t}" is not a valid array.`].join(`
`), {
      name: "InvalidArrayError"
    });
  }
}
class z0 extends we {
  constructor({ offset: t, position: n, size: r }) {
    super(`Slice ${n === "start" ? "starting" : "ending"} at offset "${t}" is out-of-bounds (size: ${r}).`, { name: "SliceOffsetOutOfBoundsError" });
  }
}
class H0 extends we {
  constructor({ size: t, targetSize: n, type: r }) {
    super(`${r.charAt(0).toUpperCase()}${r.slice(1).toLowerCase()} size (${t}) exceeds padding size (${n}).`, { name: "SizeExceedsPaddingSizeError" });
  }
}
function Aa(e, { dir: t, size: n = 32 } = {}) {
  return typeof e == "string" ? hi(e, { dir: t, size: n }) : tT(e, { dir: t, size: n });
}
function hi(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  const r = e.replace("0x", "");
  if (r.length > n * 2)
    throw new H0({
      size: Math.ceil(r.length / 2),
      targetSize: n,
      type: "hex"
    });
  return `0x${r[t === "right" ? "padEnd" : "padStart"](n * 2, "0")}`;
}
function tT(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  if (e.length > n)
    throw new H0({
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
class Xp extends we {
  constructor({ max: t, min: n, signed: r, size: i, value: o }) {
    super(`Number "${o}" is not in safe ${i ? `${i * 8}-bit ${r ? "signed" : "unsigned"} ` : ""}integer range ${t ? `(${n} to ${t})` : `(above ${n})`}`, { name: "IntegerOutOfRangeError" });
  }
}
class nT extends we {
  constructor(t) {
    super(`Bytes value "${t}" is not a valid boolean. The bytes array must contain a single byte of either a 0 or 1 value.`, {
      name: "InvalidBytesBooleanError"
    });
  }
}
class rT extends we {
  constructor({ givenSize: t, maxSize: n }) {
    super(`Size cannot exceed ${n} bytes. Given size: ${t} bytes.`, { name: "SizeOverflowError" });
  }
}
function Is(e, { dir: t = "left" } = {}) {
  let n = typeof e == "string" ? e.replace("0x", "") : e, r = 0;
  for (let i = 0; i < n.length - 1 && n[t === "left" ? i : n.length - i - 1].toString() === "0"; i++)
    r++;
  return n = t === "left" ? n.slice(r) : n.slice(0, n.length - r), typeof e == "string" ? (n.length === 1 && t === "right" && (n = `${n}0`), `0x${n.length % 2 === 1 ? `0${n}` : n}`) : n;
}
function sr(e, { size: t }) {
  if (at(e) > t)
    throw new rT({
      givenSize: at(e),
      maxSize: t
    });
}
function L0(e, t = {}) {
  const { signed: n } = t;
  t.size && sr(e, { size: t.size });
  const r = BigInt(e);
  if (!n)
    return r;
  const i = (e.length - 2) / 2, o = (1n << BigInt(i) * 8n - 1n) - 1n;
  return r <= o ? r : r - BigInt(`0x${"f".padStart(i * 2, "f")}`) - 1n;
}
function Jp(e, t = {}) {
  const n = L0(e, t), r = Number(n);
  if (!Number.isSafeInteger(r))
    throw new Xp({
      max: `${Number.MAX_SAFE_INTEGER}`,
      min: `${Number.MIN_SAFE_INTEGER}`,
      signed: t.signed,
      size: t.size,
      value: `${n}n`
    });
  return r;
}
const iT = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function Ps(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? he(e, t) : typeof e == "string" ? N0(e, t) : typeof e == "boolean" ? M0(e, t) : Ft(e, t);
}
function M0(e, t = {}) {
  const n = `0x${Number(e)}`;
  return typeof t.size == "number" ? (sr(n, { size: t.size }), Aa(n, { size: t.size })) : n;
}
function Ft(e, t = {}) {
  let n = "";
  for (let i = 0; i < e.length; i++)
    n += iT[e[i]];
  const r = `0x${n}`;
  return typeof t.size == "number" ? (sr(r, { size: t.size }), Aa(r, { dir: "right", size: t.size })) : r;
}
function he(e, t = {}) {
  const { signed: n, size: r } = t, i = BigInt(e);
  let o;
  r ? n ? o = (1n << BigInt(r) * 8n - 1n) - 1n : o = 2n ** (BigInt(r) * 8n) - 1n : typeof e == "number" && (o = BigInt(Number.MAX_SAFE_INTEGER));
  const a = typeof o == "bigint" && n ? -o - 1n : 0;
  if (o && i > o || i < a) {
    const c = typeof e == "bigint" ? "n" : "";
    throw new Xp({
      max: o ? `${o}${c}` : void 0,
      min: `${a}${c}`,
      signed: n,
      size: r,
      value: `${e}${c}`
    });
  }
  const s = `0x${(n && i < 0 ? (1n << BigInt(r * 8)) + BigInt(i) : i).toString(16)}`;
  return r ? Aa(s, { size: r }) : s;
}
const oT = /* @__PURE__ */ new TextEncoder();
function N0(e, t = {}) {
  const n = oT.encode(e);
  return Ft(n, t);
}
const aT = /* @__PURE__ */ new TextEncoder();
function Qp(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? cT(e, t) : typeof e == "boolean" ? sT(e, t) : Fs(e) ? Si(e, t) : D0(e, t);
}
function sT(e, t = {}) {
  const n = new Uint8Array(1);
  return n[0] = Number(e), typeof t.size == "number" ? (sr(n, { size: t.size }), Aa(n, { size: t.size })) : n;
}
const wr = {
  zero: 48,
  nine: 57,
  A: 65,
  F: 70,
  a: 97,
  f: 102
};
function Sw(e) {
  if (e >= wr.zero && e <= wr.nine)
    return e - wr.zero;
  if (e >= wr.A && e <= wr.F)
    return e - (wr.A - 10);
  if (e >= wr.a && e <= wr.f)
    return e - (wr.a - 10);
}
function Si(e, t = {}) {
  let n = e;
  t.size && (sr(n, { size: t.size }), n = Aa(n, { dir: "right", size: t.size }));
  let r = n.slice(2);
  r.length % 2 && (r = `0${r}`);
  const i = r.length / 2, o = new Uint8Array(i);
  for (let a = 0, s = 0; a < i; a++) {
    const c = Sw(r.charCodeAt(s++)), d = Sw(r.charCodeAt(s++));
    if (c === void 0 || d === void 0)
      throw new we(`Invalid byte sequence ("${r[s - 2]}${r[s - 1]}" in "${r}").`);
    o[a] = c * 16 + d;
  }
  return o;
}
function cT(e, t) {
  const n = he(e, t);
  return Si(n);
}
function D0(e, t = {}) {
  const n = aT.encode(e);
  return typeof t.size == "number" ? (sr(n, { size: t.size }), Aa(n, { dir: "right", size: t.size })) : n;
}
const Cc = /* @__PURE__ */ BigInt(2 ** 32 - 1), Aw = /* @__PURE__ */ BigInt(32);
function dT(e, t = !1) {
  return t ? { h: Number(e & Cc), l: Number(e >> Aw & Cc) } : { h: Number(e >> Aw & Cc) | 0, l: Number(e & Cc) | 0 };
}
function lT(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: a, l: s } = dT(e[o], t);
    [r[o], i[o]] = [a, s];
  }
  return [r, i];
}
const uT = (e, t, n) => e << n | t >>> 32 - n, fT = (e, t, n) => t << n | e >>> 32 - n, pT = (e, t, n) => t << n - 32 | e >>> 64 - n, hT = (e, t, n) => e << n - 32 | t >>> 64 - n;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function yT(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Ew(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function Cs(e, ...t) {
  if (!yT(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Nd(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function F0(e, t) {
  Cs(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function wT(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function Ts(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function cu(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Ln(e, t) {
  return e << 32 - t | e >>> t;
}
const gT = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function mT(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function bT(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = mT(e[t]);
  return e;
}
const Iw = gT ? (e) => e : bT;
function vT(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function eh(e) {
  return typeof e == "string" && (e = vT(e)), Cs(e), e;
}
class j0 {
}
function V0(e) {
  const t = (r) => e().update(eh(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
const kT = BigInt(0), Ra = BigInt(1), xT = BigInt(2), _T = BigInt(7), ST = BigInt(256), AT = BigInt(113), W0 = [], q0 = [], G0 = [];
for (let e = 0, t = Ra, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], W0.push(2 * (5 * r + n)), q0.push((e + 1) * (e + 2) / 2 % 64);
  let i = kT;
  for (let o = 0; o < 7; o++)
    t = (t << Ra ^ (t >> _T) * AT) % ST, t & xT && (i ^= Ra << (Ra << /* @__PURE__ */ BigInt(o)) - Ra);
  G0.push(i);
}
const Z0 = lT(G0, !0), ET = Z0[0], IT = Z0[1], Pw = (e, t, n) => n > 32 ? pT(e, t, n) : uT(e, t, n), Cw = (e, t, n) => n > 32 ? hT(e, t, n) : fT(e, t, n);
function PT(e, t = 24) {
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let a = 0; a < 10; a++)
      n[a] = e[a] ^ e[a + 10] ^ e[a + 20] ^ e[a + 30] ^ e[a + 40];
    for (let a = 0; a < 10; a += 2) {
      const s = (a + 8) % 10, c = (a + 2) % 10, d = n[c], l = n[c + 1], u = Pw(d, l, 1) ^ n[s], f = Cw(d, l, 1) ^ n[s + 1];
      for (let p = 0; p < 50; p += 10)
        e[a + p] ^= u, e[a + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let a = 0; a < 24; a++) {
      const s = q0[a], c = Pw(i, o, s), d = Cw(i, o, s), l = W0[a];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let a = 0; a < 50; a += 10) {
      for (let s = 0; s < 10; s++)
        n[s] = e[a + s];
      for (let s = 0; s < 10; s++)
        e[a + s] ^= ~n[(s + 2) % 10] & n[(s + 4) % 10];
    }
    e[0] ^= ET[r], e[1] ^= IT[r];
  }
  Ts(n);
}
class th extends j0 {
  // NOTE: we accept arguments in bytes instead of bits here.
  constructor(t, n, r, i = !1, o = 24) {
    if (super(), this.pos = 0, this.posOut = 0, this.finished = !1, this.destroyed = !1, this.enableXOF = !1, this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.rounds = o, Ew(r), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = wT(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    Iw(this.state32), PT(this.state32, this.rounds), Iw(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    Nd(this), t = eh(t), Cs(t);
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
    Nd(this, !1), Cs(t), this.finish();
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
    return Ew(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (F0(t, this), this.finished)
      throw new Error("digest() was already called");
    return this.writeInto(t), this.destroy(), t;
  }
  digest() {
    return this.digestInto(new Uint8Array(this.outputLen));
  }
  destroy() {
    this.destroyed = !0, Ts(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: a } = this;
    return t || (t = new th(n, r, i, a, o)), t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = a, t.destroyed = this.destroyed, t;
  }
}
const CT = (e, t, n) => V0(() => new th(t, e, n)), TT = CT(1, 136, 256 / 8);
function Gn(e, t) {
  const n = t || "hex", r = TT(Fs(e, { strict: !1 }) ? Qp(e) : e);
  return n === "bytes" ? r : Ps(r);
}
const OT = (e) => Gn(Qp(e));
function RT(e) {
  return OT(e);
}
function BT(e) {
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
    throw new we("Unable to normalize signature.");
  return i;
}
const KT = (e) => {
  const t = typeof e == "string" ? e : rC(e);
  return BT(t);
};
function $T(e) {
  return RT(KT(e));
}
class ho extends we {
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
class Y0 extends Map {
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
const du = /* @__PURE__ */ new Y0(8192);
function X0(e, t) {
  if (du.has(`${e}.${t}`))
    return du.get(`${e}.${t}`);
  const n = e.substring(2).toLowerCase(), r = Gn(D0(n), "bytes"), i = n.split("");
  for (let a = 0; a < 40; a += 2)
    r[a >> 1] >> 4 >= 8 && i[a] && (i[a] = i[a].toUpperCase()), (r[a >> 1] & 15) >= 8 && i[a + 1] && (i[a + 1] = i[a + 1].toUpperCase());
  const o = `0x${i.join("")}`;
  return du.set(`${e}.${t}`, o), o;
}
const UT = /^0x[a-fA-F0-9]{40}$/, lu = /* @__PURE__ */ new Y0(8192);
function yo(e, t) {
  const { strict: n = !0 } = t ?? {}, r = `${e}.${n}`;
  if (lu.has(r))
    return lu.get(r);
  const i = UT.test(e) ? e.toLowerCase() === e ? !0 : n ? X0(e) === e : !0 : !1;
  return lu.set(r, i), i;
}
function zT(e) {
  return typeof e[0] == "string" ? On(e) : HT(e);
}
function HT(e) {
  let t = 0;
  for (const i of e)
    t += i.length;
  const n = new Uint8Array(t);
  let r = 0;
  for (const i of e)
    n.set(i, r), r += i.length;
  return n;
}
function On(e) {
  return `0x${e.reduce((t, n) => t + n.replace("0x", ""), "")}`;
}
function nh(e, t, n, { strict: r } = {}) {
  return Fs(e, { strict: !1 }) ? tk(e, t, n, {
    strict: r
  }) : ek(e, t, n, {
    strict: r
  });
}
function J0(e, t) {
  if (typeof t == "number" && t > 0 && t > at(e) - 1)
    throw new z0({
      offset: t,
      position: "start",
      size: at(e)
    });
}
function Q0(e, t, n) {
  if (typeof t == "number" && typeof n == "number" && at(e) !== n - t)
    throw new z0({
      offset: n,
      position: "end",
      size: at(e)
    });
}
function ek(e, t, n, { strict: r } = {}) {
  J0(e, t);
  const i = e.slice(t, n);
  return r && Q0(i, t, n), i;
}
function tk(e, t, n, { strict: r } = {}) {
  J0(e, t);
  const i = `0x${e.replace("0x", "").slice((t ?? 0) * 2, (n ?? e.length) * 2)}`;
  return r && Q0(i, t, n), i;
}
const LT = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, nk = /^(u?int)(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/;
function rh(e, t) {
  if (e.length !== t.length)
    throw new YC({
      expectedLength: e.length,
      givenLength: t.length
    });
  const n = MT({
    params: e,
    values: t
  });
  return oh(n);
}
function MT({ params: e, values: t }) {
  const n = [];
  for (let r = 0; r < e.length; r++)
    n.push(ih({ param: e[r], value: t[r] }));
  return n;
}
function ih({ param: e, value: t }) {
  const n = _l(e.type);
  if (n) {
    const [r, i] = n;
    return DT(t, { length: r, param: { ...e, type: i } });
  }
  if (e.type === "tuple")
    return qT(t, {
      param: e
    });
  if (e.type === "address")
    return NT(t);
  if (e.type === "bool")
    return jT(t);
  if (e.type.startsWith("uint") || e.type.startsWith("int")) {
    const r = e.type.startsWith("int"), [, , i = "256"] = nk.exec(e.type) ?? [];
    return VT(t, {
      signed: r,
      size: Number(i)
    });
  }
  if (e.type.startsWith("bytes"))
    return FT(t, { param: e });
  if (e.type === "string")
    return WT(t);
  throw new JC(e.type, {
    docsPath: "/docs/contract/encodeAbiParameters"
  });
}
function oh(e) {
  let t = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: a, encoded: s } = e[o];
    a ? t += 32 : t += at(s);
  }
  const n = [], r = [];
  let i = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: a, encoded: s } = e[o];
    a ? (n.push(he(t + i, { size: 32 })), r.push(s), i += at(s)) : n.push(s);
  }
  return On([...n, ...r]);
}
function NT(e) {
  if (!yo(e))
    throw new ho({ address: e });
  return { dynamic: !1, encoded: hi(e.toLowerCase()) };
}
function DT(e, { length: t, param: n }) {
  const r = t === null;
  if (!Array.isArray(e))
    throw new eT(e);
  if (!r && e.length !== t)
    throw new GC({
      expectedLength: t,
      givenLength: e.length,
      type: `${n.type}[${t}]`
    });
  let i = e.length === 0 && hf(n);
  const o = [];
  for (let a = 0; a < e.length; a++) {
    const s = ih({ param: n, value: e[a] });
    s.dynamic && (i = !0), o.push(s);
  }
  if (r || i) {
    const a = oh(o);
    if (r) {
      const s = he(o.length, { size: 32 });
      return {
        dynamic: !0,
        encoded: On([s, a])
      };
    }
    if (i)
      return { dynamic: !0, encoded: a };
  }
  return {
    dynamic: !1,
    encoded: On(o.map(({ encoded: a }) => a))
  };
}
function FT(e, { param: t }) {
  const [, n] = t.type.split("bytes"), r = at(e);
  if (!n) {
    let i = e;
    return r % 32 !== 0 && (i = hi(i, {
      dir: "right",
      size: Math.ceil((e.length - 2) / 2 / 32) * 32
    })), {
      dynamic: !0,
      encoded: On([
        hi(he(r, { size: 32 })),
        i
      ])
    };
  }
  if (r !== Number.parseInt(n, 10))
    throw new ZC({
      expectedSize: Number.parseInt(n, 10),
      value: e
    });
  return { dynamic: !1, encoded: hi(e, { dir: "right" }) };
}
function jT(e) {
  if (typeof e != "boolean")
    throw new we(`Invalid boolean value: "${e}" (type: ${typeof e}). Expected: \`true\` or \`false\`.`);
  return { dynamic: !1, encoded: hi(M0(e)) };
}
function VT(e, { signed: t, size: n = 256 }) {
  if (typeof n == "number") {
    const r = 2n ** (BigInt(n) - (t ? 1n : 0n)) - 1n, i = t ? -r - 1n : 0n;
    if (e > r || e < i)
      throw new Xp({
        max: r.toString(),
        min: i.toString(),
        signed: t,
        size: n / 8,
        value: e.toString()
      });
  }
  return {
    dynamic: !1,
    encoded: he(e, {
      size: 32,
      signed: t
    })
  };
}
function WT(e) {
  const t = N0(e), n = Math.ceil(at(t) / 32), r = [];
  for (let i = 0; i < n; i++)
    r.push(hi(nh(t, i * 32, (i + 1) * 32), {
      dir: "right"
    }));
  return {
    dynamic: !0,
    encoded: On([
      hi(he(at(t), { size: 32 })),
      ...r
    ])
  };
}
function qT(e, { param: t }) {
  let n = !1;
  const r = [];
  for (let i = 0; i < t.components.length; i++) {
    const o = t.components[i], a = Array.isArray(e) ? i : o.name, s = ih({
      param: o,
      value: e[a]
    });
    r.push(s), s.dynamic && (n = !0);
  }
  return {
    dynamic: n,
    encoded: n ? oh(r) : On(r.map(({ encoded: i }) => i))
  };
}
function _l(e) {
  const t = e.match(/^(.*)\[(\d+)?\]$/);
  return t ? (
    // Return `null` if the array is dynamic.
    [t[2] ? Number(t[2]) : null, t[1]]
  ) : void 0;
}
function hf(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components.some(hf);
  const n = _l(t);
  return n ? hf({ ...e, type: n[1] }) : !1;
}
const GT = (e) => nh($T(e), 0, 4);
class Tw extends we {
  constructor({ offset: t }) {
    super(`Offset \`${t}\` cannot be negative.`, {
      name: "NegativeOffsetError"
    });
  }
}
class ZT extends we {
  constructor({ length: t, position: n }) {
    super(`Position \`${n}\` is out of bounds (\`0 < position < ${t}\`).`, { name: "PositionOutOfBoundsError" });
  }
}
class YT extends we {
  constructor({ count: t, limit: n }) {
    super(`Recursive read limit of \`${n}\` exceeded (recursive read count: \`${t}\`).`, { name: "RecursiveReadLimitExceededError" });
  }
}
const XT = {
  bytes: new Uint8Array(),
  dataView: new DataView(new ArrayBuffer(0)),
  position: 0,
  positionReadCount: /* @__PURE__ */ new Map(),
  recursiveReadCount: 0,
  recursiveReadLimit: Number.POSITIVE_INFINITY,
  assertReadLimit() {
    if (this.recursiveReadCount >= this.recursiveReadLimit)
      throw new YT({
        count: this.recursiveReadCount + 1,
        limit: this.recursiveReadLimit
      });
  },
  assertPosition(e) {
    if (e < 0 || e > this.bytes.length - 1)
      throw new ZT({
        length: this.bytes.length,
        position: e
      });
  },
  decrementPosition(e) {
    if (e < 0)
      throw new Tw({ offset: e });
    const t = this.position - e;
    this.assertPosition(t), this.position = t;
  },
  getReadCount(e) {
    return this.positionReadCount.get(e || this.position) || 0;
  },
  incrementPosition(e) {
    if (e < 0)
      throw new Tw({ offset: e });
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
function ah(e, { recursiveReadLimit: t = 8192 } = {}) {
  const n = Object.create(XT);
  return n.bytes = e, n.dataView = new DataView(e.buffer ?? e, e.byteOffset, e.byteLength), n.positionReadCount = /* @__PURE__ */ new Map(), n.recursiveReadLimit = t, n;
}
function JT(e, t = {}) {
  typeof t.size < "u" && sr(e, { size: t.size });
  const n = Ft(e, t);
  return L0(n, t);
}
function QT(e, t = {}) {
  let n = e;
  if (typeof t.size < "u" && (sr(n, { size: t.size }), n = Is(n)), n.length > 1 || n[0] > 1)
    throw new nT(n);
  return !!n[0];
}
function Er(e, t = {}) {
  typeof t.size < "u" && sr(e, { size: t.size });
  const n = Ft(e, t);
  return Jp(n, t);
}
function e5(e, t = {}) {
  let n = e;
  return typeof t.size < "u" && (sr(n, { size: t.size }), n = Is(n, { dir: "right" })), new TextDecoder().decode(n);
}
function t5(e, t) {
  const n = typeof t == "string" ? Si(t) : t, r = ah(n);
  if (at(n) === 0 && e.length > 0)
    throw new qC();
  if (at(t) && at(t) < 32)
    throw new WC({
      data: typeof t == "string" ? t : Ft(t),
      params: e,
      size: at(t)
    });
  let i = 0;
  const o = [];
  for (let a = 0; a < e.length; ++a) {
    const s = e[a];
    i < n.length && r.setPosition(i);
    const [c, d] = Fo(r, s, {
      staticPosition: 0
    });
    i += d, o.push(c);
  }
  return o;
}
function Fo(e, t, { staticPosition: n }) {
  const r = _l(t.type);
  if (r) {
    const [i, o] = r;
    return r5(e, { ...t, type: o }, { length: i, staticPosition: n });
  }
  if (t.type === "tuple")
    return s5(e, t, { staticPosition: n });
  if (t.type === "address")
    return n5(e);
  if (t.type === "bool")
    return i5(e);
  if (t.type.startsWith("bytes"))
    return o5(e, t, { staticPosition: n });
  if (t.type.startsWith("uint") || t.type.startsWith("int"))
    return a5(e, t);
  if (t.type === "string")
    return c5(e, { staticPosition: n });
  throw new QC(t.type, {
    docsPath: "/docs/contract/decodeAbiParameters"
  });
}
const Ow = 32, yf = 32;
function n5(e) {
  const t = e.readBytes(32);
  return [X0(Ft(ek(t, -20))), 32];
}
function r5(e, t, { length: n, staticPosition: r }) {
  if (n === null) {
    const a = Er(e.readBytes(yf)), s = r + a, c = s + Ow;
    e.setPosition(s);
    const d = Er(e.readBytes(Ow)), l = Os(t);
    let u = 0;
    const f = [];
    for (let p = 0; p < d; ++p) {
      e.setPosition(c + (l ? p * 32 : u));
      const [y, w] = Fo(e, t, {
        staticPosition: c
      });
      u += w, f.push(y), w === 0 && (e.assertReadLimit(), e._touch());
    }
    return e.setPosition(r + 32), [f, 32];
  }
  if (Os(t)) {
    const a = Er(e.readBytes(yf)), s = r + a, c = [];
    for (let d = 0; d < n; ++d) {
      e.setPosition(s + d * 32);
      const [l] = Fo(e, t, {
        staticPosition: s
      });
      c.push(l);
    }
    return e.setPosition(r + 32), [c, 32];
  }
  let i = 0;
  const o = [];
  for (let a = 0; a < n; ++a) {
    const [s, c] = Fo(e, t, {
      staticPosition: r + i
    });
    i += c, o.push(s), c === 0 && (e.assertReadLimit(), e._touch());
  }
  return [o, i];
}
function i5(e) {
  return [QT(e.readBytes(32), { size: 32 }), 32];
}
function o5(e, t, { staticPosition: n }) {
  const [r, i] = t.type.split("bytes");
  if (!i) {
    const a = Er(e.readBytes(32));
    e.setPosition(n + a);
    const s = Er(e.readBytes(32));
    if (s === 0)
      return e.setPosition(n + 32), ["0x", 32];
    const c = e.readBytes(s);
    return e.setPosition(n + 32), [Ft(c), 32];
  }
  return [Ft(e.readBytes(Number.parseInt(i, 10), 32)), 32];
}
function a5(e, t) {
  const n = t.type.startsWith("int"), r = Number.parseInt(t.type.split("int")[1] || "256", 10), i = e.readBytes(32);
  return [
    r > 48 ? JT(i, { signed: n }) : Er(i, { signed: n }),
    32
  ];
}
function s5(e, t, { staticPosition: n }) {
  const r = t.components.length === 0 || t.components.some(({ name: a }) => !a), i = r ? [] : {};
  let o = 0;
  if (Os(t)) {
    const a = Er(e.readBytes(yf)), s = n + a;
    for (let c = 0; c < t.components.length; ++c) {
      const d = t.components[c];
      e.setPosition(s + o);
      const [l, u] = Fo(e, d, {
        staticPosition: s
      });
      o += u, i[r ? c : d?.name] = l;
    }
    return e.setPosition(n + 32), [i, 32];
  }
  for (let a = 0; a < t.components.length; ++a) {
    const s = t.components[a], [c, d] = Fo(e, s, {
      staticPosition: n
    });
    i[r ? a : s?.name] = c, o += d;
  }
  return [i, o];
}
function c5(e, { staticPosition: t }) {
  const n = Er(e.readBytes(32)), r = t + n;
  e.setPosition(r);
  const i = Er(e.readBytes(32));
  if (i === 0)
    return e.setPosition(t + 32), ["", 32];
  const o = e.readBytes(i, 32), a = e5(Is(o));
  return e.setPosition(t + 32), [a, 32];
}
function Os(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components?.some(Os);
  const n = _l(e.type);
  return !!(n && Os({ ...e, type: n[1] }));
}
const d5 = (e, t, n) => JSON.stringify(e, (r, i) => typeof i == "bigint" ? i.toString() : i, n), l5 = {
  ether: -9,
  wei: 9
};
function u5(e, t) {
  let n = e.toString();
  const r = n.startsWith("-");
  r && (n = n.slice(1)), n = n.padStart(t, "0");
  let [i, o] = [
    n.slice(0, n.length - t),
    n.slice(n.length - t)
  ];
  return o = o.replace(/(0+)$/, ""), `${r ? "-" : ""}${i || "0"}${o ? `.${o}` : ""}`;
}
function wf(e, t = "wei") {
  return u5(e, l5[t]);
}
function f5(e) {
  const t = Object.entries(e).map(([r, i]) => i === void 0 || i === !1 ? null : [r, i]).filter(Boolean), n = t.reduce((r, [i]) => Math.max(r, i.length), 0);
  return t.map(([r, i]) => `  ${`${r}:`.padEnd(n + 1)}  ${i}`).join(`
`);
}
class p5 extends we {
  constructor({ transaction: t }) {
    super("Cannot infer a transaction type from provided transaction.", {
      metaMessages: [
        "Provided Transaction:",
        "{",
        f5(t),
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
class h5 extends we {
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
class y5 extends we {
  constructor({ storageKey: t }) {
    super(`Size for storage key "${t}" is invalid. Expected 32 bytes. Got ${Math.floor((t.length - 2) / 2)} bytes.`, { name: "InvalidStorageKeySizeError" });
  }
}
function ua(e, t = "hex") {
  const n = rk(e), r = ah(new Uint8Array(n.length));
  return n.encode(r), t === "hex" ? Ft(r.bytes) : r.bytes;
}
function rk(e) {
  return Array.isArray(e) ? w5(e.map((t) => rk(t))) : g5(e);
}
function w5(e) {
  const t = e.reduce((i, o) => i + o.length, 0), n = ik(t);
  return {
    length: t <= 55 ? 1 + t : 1 + n + t,
    encode(i) {
      t <= 55 ? i.pushByte(192 + t) : (i.pushByte(247 + n), n === 1 ? i.pushUint8(t) : n === 2 ? i.pushUint16(t) : n === 3 ? i.pushUint24(t) : i.pushUint32(t));
      for (const { encode: o } of e)
        o(i);
    }
  };
}
function g5(e) {
  const t = typeof e == "string" ? Si(e) : e, n = ik(t.length);
  return {
    length: t.length === 1 && t[0] < 128 ? 1 : t.length <= 55 ? 1 + t.length : 1 + n + t.length,
    encode(i) {
      t.length === 1 && t[0] < 128 ? i.pushBytes(t) : t.length <= 55 ? (i.pushByte(128 + t.length), i.pushBytes(t)) : (i.pushByte(183 + n), n === 1 ? i.pushUint8(t.length) : n === 2 ? i.pushUint16(t.length) : n === 3 ? i.pushUint24(t.length) : i.pushUint32(t.length), i.pushBytes(t));
    }
  };
}
function ik(e) {
  if (e < 2 ** 8)
    return 1;
  if (e < 2 ** 16)
    return 2;
  if (e < 2 ** 24)
    return 3;
  if (e < 2 ** 32)
    return 4;
  throw new we("Length is too large.");
}
class Sl extends we {
  constructor({ cause: t, maxFeePerGas: n } = {}) {
    super(`The fee cap (\`maxFeePerGas\`${n ? ` = ${wf(n)} gwei` : ""}) cannot be higher than the maximum allowed value (2^256-1).`, {
      cause: t,
      name: "FeeCapTooHighError"
    });
  }
}
Object.defineProperty(Sl, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max fee per gas higher than 2\^256-1|fee cap higher than 2\^256-1/
});
class ok extends we {
  constructor({ cause: t, maxPriorityFeePerGas: n, maxFeePerGas: r } = {}) {
    super([
      `The provided tip (\`maxPriorityFeePerGas\`${n ? ` = ${wf(n)} gwei` : ""}) cannot be higher than the fee cap (\`maxFeePerGas\`${r ? ` = ${wf(r)} gwei` : ""}).`
    ].join(`
`), {
      cause: t,
      name: "TipAboveFeeCapError"
    });
  }
}
Object.defineProperty(ok, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max priority fee per gas higher than max fee per gas|tip higher than fee cap/
});
const sh = 2n ** 256n - 1n;
function ak(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((o) => Si(o)) : e.blobs, i = [];
  for (const o of r)
    i.push(Uint8Array.from(t.blobToKzgCommitment(o)));
  return n === "bytes" ? i : i.map((o) => Ft(o));
}
function sk(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((a) => Si(a)) : e.blobs, i = typeof e.commitments[0] == "string" ? e.commitments.map((a) => Si(a)) : e.commitments, o = [];
  for (let a = 0; a < r.length; a++) {
    const s = r[a], c = i[a];
    o.push(Uint8Array.from(t.computeBlobKzgProof(s, c)));
  }
  return n === "bytes" ? o : o.map((a) => Ft(a));
}
function m5(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), a = Number(n >> i & o), s = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, a, r), e.setUint32(t + d, s, r);
}
function b5(e, t, n) {
  return e & t ^ ~e & n;
}
function v5(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
class k5 extends j0 {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = cu(this.buffer);
  }
  update(t) {
    Nd(this), t = eh(t), Cs(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = cu(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    Nd(this), F0(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, Ts(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    m5(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const s = cu(t), c = this.outputLen;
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
const Jr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), x5 = /* @__PURE__ */ Uint32Array.from([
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
]), Qr = /* @__PURE__ */ new Uint32Array(64);
class _5 extends k5 {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = Jr[0] | 0, this.B = Jr[1] | 0, this.C = Jr[2] | 0, this.D = Jr[3] | 0, this.E = Jr[4] | 0, this.F = Jr[5] | 0, this.G = Jr[6] | 0, this.H = Jr[7] | 0;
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
      Qr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Qr[u - 15], p = Qr[u - 2], y = Ln(f, 7) ^ Ln(f, 18) ^ f >>> 3, w = Ln(p, 17) ^ Ln(p, 19) ^ p >>> 10;
      Qr[u] = w + Qr[u - 7] + y + Qr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Ln(s, 6) ^ Ln(s, 11) ^ Ln(s, 25), p = l + f + b5(s, c, d) + x5[u] + Qr[u] | 0, w = (Ln(r, 2) ^ Ln(r, 13) ^ Ln(r, 22)) + v5(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    Ts(Qr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Ts(this.buffer);
  }
}
const S5 = /* @__PURE__ */ V0(() => new _5()), A5 = S5;
function E5(e, t) {
  return A5(Fs(e, { strict: !1 }) ? Qp(e) : e);
}
function I5(e) {
  const { commitment: t, version: n = 1 } = e, r = e.to ?? (typeof t == "string" ? "hex" : "bytes"), i = E5(t);
  return i.set([n], 0), r === "bytes" ? i : Ft(i);
}
function P5(e) {
  const { commitments: t, version: n } = e, r = e.to ?? (typeof t[0] == "string" ? "hex" : "bytes"), i = [];
  for (const o of t)
    i.push(I5({
      commitment: o,
      to: r,
      version: n
    }));
  return i;
}
const Rw = 6, ck = 32, ch = 4096, dk = ck * ch, Bw = dk * Rw - // terminator byte (0x80).
1 - // zero byte (0x00) appended to each field element.
1 * ch * Rw, lk = 1;
class C5 extends we {
  constructor({ maxSize: t, size: n }) {
    super("Blob size is too large.", {
      metaMessages: [`Max: ${t} bytes`, `Given: ${n} bytes`],
      name: "BlobSizeTooLargeError"
    });
  }
}
class uk extends we {
  constructor() {
    super("Blob data must not be empty.", { name: "EmptyBlobError" });
  }
}
class T5 extends we {
  constructor({ hash: t, size: n }) {
    super(`Versioned hash "${t}" size is invalid.`, {
      metaMessages: ["Expected: 32", `Received: ${n}`],
      name: "InvalidVersionedHashSizeError"
    });
  }
}
class O5 extends we {
  constructor({ hash: t, version: n }) {
    super(`Versioned hash "${t}" version is invalid.`, {
      metaMessages: [
        `Expected: ${lk}`,
        `Received: ${n}`
      ],
      name: "InvalidVersionedHashVersionError"
    });
  }
}
function R5(e) {
  const t = e.to ?? (typeof e.data == "string" ? "hex" : "bytes"), n = typeof e.data == "string" ? Si(e.data) : e.data, r = at(n);
  if (!r)
    throw new uk();
  if (r > Bw)
    throw new C5({
      maxSize: Bw,
      size: r
    });
  const i = [];
  let o = !0, a = 0;
  for (; o; ) {
    const s = ah(new Uint8Array(dk));
    let c = 0;
    for (; c < ch; ) {
      const d = n.slice(a, a + (ck - 1));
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
function B5(e) {
  const { data: t, kzg: n, to: r } = e, i = e.blobs ?? R5({ data: t, to: r }), o = e.commitments ?? ak({ blobs: i, kzg: n, to: r }), a = e.proofs ?? sk({ blobs: i, commitments: o, kzg: n, to: r }), s = [];
  for (let c = 0; c < i.length; c++)
    s.push({
      blob: i[c],
      commitment: o[c],
      proof: a[c]
    });
  return s;
}
function K5(e) {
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
  throw new p5({ transaction: e });
}
class Al extends we {
  constructor({ chainId: t }) {
    super(typeof t == "number" ? `Chain ID "${t}" is invalid.` : "Chain ID is invalid.", { name: "InvalidChainIdError" });
  }
}
function $5(e) {
  const { authorizationList: t } = e;
  if (t)
    for (const n of t) {
      const { chainId: r } = n, i = n.address;
      if (!yo(i))
        throw new ho({ address: i });
      if (r < 0)
        throw new Al({ chainId: r });
    }
  dh(e);
}
function U5(e) {
  const { blobVersionedHashes: t } = e;
  if (t) {
    if (t.length === 0)
      throw new uk();
    for (const n of t) {
      const r = at(n), i = Jp(nh(n, 0, 1));
      if (r !== 32)
        throw new T5({ hash: n, size: r });
      if (i !== lk)
        throw new O5({
          hash: n,
          version: i
        });
    }
  }
  dh(e);
}
function dh(e) {
  const { chainId: t, maxPriorityFeePerGas: n, maxFeePerGas: r, to: i } = e;
  if (t <= 0)
    throw new Al({ chainId: t });
  if (i && !yo(i))
    throw new ho({ address: i });
  if (r && r > sh)
    throw new Sl({ maxFeePerGas: r });
  if (n && r && n > r)
    throw new ok({ maxFeePerGas: r, maxPriorityFeePerGas: n });
}
function z5(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (t <= 0)
    throw new Al({ chainId: t });
  if (o && !yo(o))
    throw new ho({ address: o });
  if (n || i)
    throw new we("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid EIP-2930 Transaction attribute.");
  if (r && r > sh)
    throw new Sl({ maxFeePerGas: r });
}
function H5(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (o && !yo(o))
    throw new ho({ address: o });
  if (typeof t < "u" && t <= 0)
    throw new Al({ chainId: t });
  if (n || i)
    throw new we("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid Legacy Transaction attribute.");
  if (r && r > sh)
    throw new Sl({ maxFeePerGas: r });
}
function El(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const { address: r, storageKeys: i } = e[n];
    for (let o = 0; o < i.length; o++)
      if (i[o].length - 2 !== 64)
        throw new y5({ storageKey: i[o] });
    if (!yo(r, { strict: !1 }))
      throw new ho({ address: r });
    t.push([r, i]);
  }
  return t;
}
function L5(e, t) {
  const n = K5(e);
  return n === "eip1559" ? D5(e, t) : n === "eip2930" ? F5(e, t) : n === "eip4844" ? N5(e, t) : n === "eip7702" ? M5(e, t) : j5(e);
}
function M5(e, t) {
  const { authorizationList: n, chainId: r, gas: i, nonce: o, to: a, value: s, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  $5(e);
  const f = El(l), p = V5(n);
  return On([
    "0x04",
    ua([
      he(r),
      o ? he(o) : "0x",
      d ? he(d) : "0x",
      c ? he(c) : "0x",
      i ? he(i) : "0x",
      a ?? "0x",
      s ? he(s) : "0x",
      u ?? "0x",
      f,
      p,
      ...js(e, t)
    ])
  ]);
}
function N5(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: a, maxFeePerBlobGas: s, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  U5(e);
  let f = e.blobVersionedHashes, p = e.sidecars;
  if (e.blobs && (typeof f > "u" || typeof p > "u")) {
    const x = typeof e.blobs[0] == "string" ? e.blobs : e.blobs.map((O) => Ft(O)), m = e.kzg, k = ak({
      blobs: x,
      kzg: m
    });
    if (typeof f > "u" && (f = P5({
      commitments: k
    })), typeof p > "u") {
      const O = sk({ blobs: x, commitments: k, kzg: m });
      p = B5({ blobs: x, commitments: k, proofs: O });
    }
  }
  const y = El(l), w = [
    he(n),
    i ? he(i) : "0x",
    d ? he(d) : "0x",
    c ? he(c) : "0x",
    r ? he(r) : "0x",
    o ?? "0x",
    a ? he(a) : "0x",
    u ?? "0x",
    y,
    s ? he(s) : "0x",
    f ?? [],
    ...js(e, t)
  ], g = [], b = [], v = [];
  if (p)
    for (let x = 0; x < p.length; x++) {
      const { blob: m, commitment: k, proof: O } = p[x];
      g.push(m), b.push(k), v.push(O);
    }
  return On([
    "0x03",
    // If sidecars are enabled, envelope turns into a "wrapper":
    ua(p ? [w, g, b, v] : w)
  ]);
}
function D5(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: a, maxFeePerGas: s, maxPriorityFeePerGas: c, accessList: d, data: l } = e;
  dh(e);
  const u = El(d), f = [
    he(n),
    i ? he(i) : "0x",
    c ? he(c) : "0x",
    s ? he(s) : "0x",
    r ? he(r) : "0x",
    o ?? "0x",
    a ? he(a) : "0x",
    l ?? "0x",
    u,
    ...js(e, t)
  ];
  return On([
    "0x02",
    ua(f)
  ]);
}
function F5(e, t) {
  const { chainId: n, gas: r, data: i, nonce: o, to: a, value: s, accessList: c, gasPrice: d } = e;
  z5(e);
  const l = El(c), u = [
    he(n),
    o ? he(o) : "0x",
    d ? he(d) : "0x",
    r ? he(r) : "0x",
    a ?? "0x",
    s ? he(s) : "0x",
    i ?? "0x",
    l,
    ...js(e, t)
  ];
  return On([
    "0x01",
    ua(u)
  ]);
}
function j5(e, t) {
  const { chainId: n = 0, gas: r, data: i, nonce: o, to: a, value: s, gasPrice: c } = e;
  H5(e);
  let d = [
    o ? he(o) : "0x",
    c ? he(c) : "0x",
    r ? he(r) : "0x",
    a ?? "0x",
    s ? he(s) : "0x",
    i ?? "0x"
  ];
  return n > 0 && (d = [
    ...d,
    he(n),
    "0x",
    "0x"
  ]), ua(d);
}
function js(e, t) {
  const n = t ?? e, { v: r, yParity: i } = n;
  if (typeof n.r > "u")
    return [];
  if (typeof n.s > "u")
    return [];
  if (typeof r > "u" && typeof i > "u")
    return [];
  const o = Is(n.r), a = Is(n.s);
  return [typeof i == "number" ? i ? he(1) : "0x" : r === 0n ? "0x" : r === 1n ? he(1) : r === 27n ? "0x" : he(1), o === "0x00" ? "0x" : o, a === "0x00" ? "0x" : a];
}
function V5(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (const n of e) {
    const { chainId: r, nonce: i, ...o } = n, a = n.address;
    t.push([
      r ? Ps(r) : "0x",
      a,
      i ? Ps(i) : "0x",
      ...js({}, o)
    ]);
  }
  return t;
}
class W5 extends we {
  constructor({ domain: t }) {
    super(`Invalid domain "${d5(t)}".`, {
      metaMessages: ["Must be a valid EIP-712 domain."]
    });
  }
}
class q5 extends we {
  constructor({ primaryType: t, types: n }) {
    super(`Invalid primary type \`${t}\` must be one of \`${JSON.stringify(Object.keys(n))}\`.`, {
      docsPath: "/api/glossary/Errors#typeddatainvalidprimarytypeerror",
      metaMessages: ["Check that the primary type is a key in `types`."]
    });
  }
}
class G5 extends we {
  constructor({ type: t }) {
    super(`Struct type "${t}" is invalid.`, {
      metaMessages: ["Struct type must not be a Solidity type."],
      name: "InvalidStructTypeError"
    });
  }
}
function Z5(e) {
  const { domain: t, message: n, primaryType: r, types: i } = e, o = (a, s) => {
    for (const c of a) {
      const { name: d, type: l } = c, u = s[d], f = l.match(nk);
      if (f && (typeof u == "number" || typeof u == "bigint")) {
        const [w, g, b] = f;
        he(u, {
          signed: g === "int",
          size: Number.parseInt(b, 10) / 8
        });
      }
      if (l === "address" && typeof u == "string" && !yo(u))
        throw new ho({ address: u });
      const p = l.match(LT);
      if (p) {
        const [w, g] = p;
        if (g && at(u) !== Number.parseInt(g, 10))
          throw new XC({
            expectedSize: Number.parseInt(g, 10),
            givenSize: at(u)
          });
      }
      const y = i[l];
      y && (Y5(l), o(y, u));
    }
  };
  if (i.EIP712Domain && t) {
    if (typeof t != "object")
      throw new W5({ domain: t });
    o(i.EIP712Domain, t);
  }
  if (r !== "EIP712Domain")
    if (i[r])
      o(i[r], n);
    else
      throw new q5({ primaryType: r, types: i });
}
function fk({ domain: e }) {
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
function Y5(e) {
  if (e === "address" || e === "bool" || e === "string" || e.startsWith("bytes") || e.startsWith("uint") || e.startsWith("int"))
    throw new G5({ type: e });
}
function X5(e) {
  const { domain: t = {}, message: n, primaryType: r } = e, i = {
    EIP712Domain: fk({ domain: t }),
    ...e.types
  };
  Z5({
    domain: t,
    message: n,
    primaryType: r,
    types: i
  });
  const o = ["0x1901"];
  return t && o.push(J5({
    domain: t,
    types: i
  })), r !== "EIP712Domain" && o.push(pk({
    data: n,
    primaryType: r,
    types: i
  })), Gn(zT(o));
}
function J5({ domain: e, types: t }) {
  return pk({
    data: e,
    primaryType: "EIP712Domain",
    types: t
  });
}
function pk({ data: e, primaryType: t, types: n }) {
  const r = hk({
    data: e,
    primaryType: t,
    types: n
  });
  return Gn(r);
}
function hk({ data: e, primaryType: t, types: n }) {
  const r = [{ type: "bytes32" }], i = [Q5({ primaryType: t, types: n })];
  for (const o of n[t]) {
    const [a, s] = wk({
      types: n,
      name: o.name,
      type: o.type,
      value: e[o.name]
    });
    r.push(a), i.push(s);
  }
  return rh(r, i);
}
function Q5({ primaryType: e, types: t }) {
  const n = Ps(e6({ primaryType: e, types: t }));
  return Gn(n);
}
function e6({ primaryType: e, types: t }) {
  let n = "";
  const r = yk({ primaryType: e, types: t });
  r.delete(e);
  const i = [e, ...Array.from(r).sort()];
  for (const o of i)
    n += `${o}(${t[o].map(({ name: a, type: s }) => `${s} ${a}`).join(",")})`;
  return n;
}
function yk({ primaryType: e, types: t }, n = /* @__PURE__ */ new Set()) {
  const i = e.match(/^\w*/u)?.[0];
  if (n.has(i) || t[i] === void 0)
    return n;
  n.add(i);
  for (const o of t[i])
    yk({ primaryType: o.type, types: t }, n);
  return n;
}
function wk({ types: e, name: t, type: n, value: r }) {
  if (e[n] !== void 0)
    return [
      { type: "bytes32" },
      Gn(hk({ data: r, primaryType: n, types: e }))
    ];
  if (n === "bytes")
    return [{ type: "bytes32" }, Gn(r)];
  if (n === "string")
    return [{ type: "bytes32" }, Gn(Ps(r))];
  if (n.lastIndexOf("]") === n.length - 1) {
    const i = n.slice(0, n.lastIndexOf("[")), o = r.map((a) => wk({
      name: t,
      type: i,
      types: e,
      value: a
    }));
    return [
      { type: "bytes32" },
      Gn(rh(o.map(([a]) => a), o.map(([, a]) => a)))
    ];
  }
  return [{ type: n }, r];
}
function t6(e) {
  const t = tk(e, 0, 1);
  if (t === "0x04")
    return "eip7702";
  if (t === "0x03")
    return "eip4844";
  if (t === "0x02")
    return "eip1559";
  if (t === "0x01")
    return "eip2930";
  if (t !== "0x" && Jp(t) >= 192)
    return "legacy";
  throw new h5({ serializedType: t });
}
const Kw = "bitcoin-taproot-keypath-v1", $w = "bip341-sighash-default-keypath", gk = ["bitcoin", "testnet", "signet", "regtest"], fa = 21000000n * 100000000n, mk = 137, bk = /^[0-9a-f]+$/, n6 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", r6 = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", i6 = 734539939, o6 = 1;
function _e(e) {
  throw new h("invalid_payload", e);
}
function Uw(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && _e(`${t} must be an object`), e;
}
function zw(e, t, n) {
  const r = Object.keys(e).filter((o) => !t.includes(o));
  r.length > 0 && _e(`${n} carries unsupported fields: ${r.sort().join(", ")}`);
  const i = t.filter((o) => !(o in e));
  i.length > 0 && _e(`${n} is missing required fields: ${i.join(", ")}`);
}
function Zc(e, t, n) {
  return (typeof e != "string" || n !== void 0 && e.length !== n || e.length === 0 || !bk.test(e)) && _e(`${t} must be lowercase hexadecimal${n === void 0 ? "" : ` of length ${n}`}`), e;
}
function a6(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < n || e > r) && _e(`${t} must be an integer in ${n}..${r}`), e;
}
function je(...e) {
  const t = new Uint8Array(e.reduce((r, i) => r + i.length, 0));
  let n = 0;
  for (const r of e)
    t.set(r, n), n += r.length;
  return t;
}
function Io(e, t, n, r) {
  return t + n > e.length && _e(`transaction is truncated while reading ${r}`), [e.slice(t, t + n), t + n];
}
function Tc(e, t, n) {
  t >= e.length && _e(`transaction is truncated before ${n}`);
  const r = e[t];
  return r >= 253 && _e(`${n} must use a single-byte CompactSize`), [r, t + 1];
}
function uu(e) {
  return ((e[0] ?? 0) | (e[1] ?? 0) << 8 | (e[2] ?? 0) << 16 | (e[3] ?? 0) << 24) >>> 0;
}
function s6(e) {
  let t = 0n;
  for (let n = 0; n < 8; n += 1) t |= BigInt(e[n] ?? 0) << BigInt(n * 8);
  return t;
}
function Tt(e) {
  return new Uint8Array([e & 255, e >>> 8 & 255, e >>> 16 & 255, e >>> 24 & 255]);
}
function Dd(e) {
  const t = new Uint8Array(8);
  let n = e;
  for (let r = 0; r < 8; r += 1)
    t[r] = Number(n & 0xffn), n >>= 8n;
  return t;
}
function vk(e) {
  if (e.length === 25 && e[0] === 118 && e[1] === 169 && e[2] === 20 && e[23] === 136 && e[24] === 172) return "p2pkh";
  if (e.length === 23 && e[0] === 169 && e[1] === 20 && e[22] === 135) return "p2sh";
  if (e.length === 22 && e[0] === 0 && e[1] === 20) return "p2wpkh";
  if (e.length === 34 && e[0] === 0 && e[1] === 32) return "p2wsh";
  if (e.length === 34 && e[0] === 81 && e[1] === 32) return "p2tr";
  _e("transaction output uses an unsupported script template");
}
function kk(e) {
  (e.length === 0 || e.length % 2 || e.length > mk * 2 || !bk.test(e)) && _e("unsignedTransaction must be lowercase hex, without 0x or whitespace, and at most 137 bytes");
  const t = Uint8Array.from(e.match(/../g), (B) => Number.parseInt(B, 16));
  (t.length < 4 || t[0] !== 2 || t[1] !== 0 || t[2] !== 0 || t[3] !== 0) && _e("transaction version must be exactly 2");
  let n = 4;
  const [r, i] = Tc(t, n, "input count");
  n = i, r !== 1 && _e("transaction must contain exactly one input");
  const [o, a] = Io(t, n, 32, "outpoint hash");
  n = a, o.every((B) => B === 0) && _e("outpoint hash must not be null");
  const [s, c] = Io(t, n, 4, "outpoint index");
  n = c;
  const d = uu(s), [l, u] = Tc(t, n, "scriptSig length");
  n = u, l !== 0 && _e("scriptSig must be empty");
  const [f, p] = Io(t, n, 4, "sequence");
  n = p;
  const y = uu(f);
  y !== 4294967293 && y !== 4294967294 && y !== 4294967295 && _e("sequence must be 0xfffffffd, 0xfffffffe, or 0xffffffff");
  const [w, g] = Tc(t, n, "output count");
  n = g, w !== 1 && w !== 2 && _e("transaction must contain one or two outputs");
  const b = [], v = { p2pkh: 546n, p2sh: 540n, p2wpkh: 294n, p2wsh: 330n, p2tr: 330n };
  for (let B = 0; B < w; B += 1) {
    const [K, T] = Io(t, n, 8, `output ${B} amount`);
    n = T;
    const F = s6(K);
    (F < 1n || F > fa) && _e(`output ${B} amount is outside the Bitcoin money range`);
    const [q, I] = Tc(t, n, `output ${B} script length`);
    n = I;
    const [E, _] = Io(t, n, q, `output ${B} script`);
    n = _;
    const S = vk(E);
    q !== { p2pkh: 25, p2sh: 23, p2wpkh: 22, p2wsh: 34, p2tr: 34 }[S] && _e(`output ${B} script length is not canonical for ${S}`), F < v[S] && _e(`output ${B} is below the V1 ${S} dust floor`), b.push({ amountSats: F, scriptPubKey: E, kind: S });
  }
  const [x, m] = Io(t, n, 4, "locktime");
  n = m;
  const k = uu(x);
  k !== 0 && _e("locktime must be exactly zero"), n !== t.length && _e("transaction has trailing bytes");
  const O = b.reduce((B, K) => B + K.amountSats, 0n);
  return (O < 1n || O > fa) && _e("output total is outside the Bitcoin money range"), { raw: t, prevoutHashLe: o, prevoutIndex: d, sequence: y, outputs: b, locktime: k };
}
function c6(e, t) {
  const n = ue(new TextEncoder().encode(e));
  return ue(je(n, n, t));
}
function d6(e, t, n) {
  const r = je(e.prevoutHashLe, Tt(e.prevoutIndex)), i = je(new Uint8Array([n.length]), n), o = e.outputs.map((s) => je(Dd(s.amountSats), new Uint8Array([s.scriptPubKey.length]), s.scriptPubKey)), a = je(
    new Uint8Array([0, 0]),
    Tt(2),
    Tt(e.locktime),
    ue(r),
    ue(Dd(t)),
    ue(i),
    ue(Tt(e.sequence)),
    ue(je(...o)),
    new Uint8Array([0]),
    Tt(0)
  );
  return c6("TapSighash", a);
}
function l6(e) {
  return BigInt(`0x${J(e)}`);
}
function gf(e) {
  return Xf(ue(e));
}
function Hw(e, t) {
  const n = je(new Uint8Array([e]), t), r = ue(ue(n)).slice(0, 4), i = je(n, r);
  let o = l6(i), a = "";
  for (; o > 0n; ) {
    const s = Number(o % 58n);
    a = n6[s] + a, o /= 58n;
  }
  for (const s of i) {
    if (s !== 0) break;
    a = `1${a}`;
  }
  return a;
}
function u6(e, t, n) {
  let r = 0, i = 0;
  const o = [], a = (1 << n) - 1;
  for (const s of e)
    for (r = r << t | s, i += t; i >= n; )
      i -= n, o.push(r >> i & a);
  return i > 0 && o.push(r << n - i & a), o;
}
function f6(e) {
  const t = [996825010, 642813549, 513874426, 1027748829, 705979059];
  let n = 1;
  for (const r of e) {
    const i = n >>> 25;
    n = (n & 33554431) << 5 ^ r;
    for (let o = 0; o < 5; o += 1) i >>> o & 1 && (n ^= t[o]);
  }
  return n >>> 0;
}
function fu(e, t, n) {
  const r = e === "bitcoin" ? "bc" : e === "regtest" ? "bcrt" : "tb", i = [t, ...u6(n, 8, 5)], o = [...r].map((d) => d.charCodeAt(0) >> 5).concat([0], [...r].map((d) => d.charCodeAt(0) & 31)), a = t === 0 ? o6 : i6, s = f6(o.concat(i, [0, 0, 0, 0, 0, 0])) ^ a, c = Array.from({ length: 6 }, (d, l) => s >>> 5 * (5 - l) & 31);
  return `${r}1${i.concat(c).map((d) => r6[d]).join("")}`;
}
function Rs(e, t) {
  const n = vk(t), r = e === "bitcoin";
  return n === "p2pkh" ? Hw(r ? 0 : 111, t.slice(3, 23)) : n === "p2sh" ? Hw(r ? 5 : 196, t.slice(2, 22)) : n === "p2wpkh" || n === "p2wsh" ? fu(e, 0, t.slice(2)) : fu(e, 1, t.slice(2));
}
function p6(e) {
  const t = gf(e), n = je(new Uint8Array([0, 20]), t);
  return [
    je(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    n,
    je(new Uint8Array([169, 20]), gf(n), new Uint8Array([135]))
  ];
}
function jo(e, t) {
  return e.length === t.length && e.every((n, r) => n === t[r]);
}
function Oc(e) {
  const t = e / 100000000n, n = e % 100000000n;
  return n === 0n ? `${t}.00000000` : `${t}.${n.toString().padStart(8, "0")}`;
}
function xk(e, t) {
  const n = e / BigInt(t), r = e % BigInt(t);
  if (r === 0n) return `${n.toString()} sat/vB`;
  const i = (r * 10000n / BigInt(t)).toString().padStart(4, "0").replace(/0+$/, "");
  return `${n.toString()}.${i} sat/vB`;
}
function _k(e) {
  return J(ue(ue(e.raw)).slice().reverse());
}
function h6(e, t) {
  const n = t.transaction, r = ne("bitcoin.network", { network: e.network }), i = [
    ne("bitcoin.title"),
    ...t.highFeeWarning ? [ne("bitcoin.highFeeWarning"), ""] : [],
    r,
    ne("bitcoin.networkWarning"),
    ne("bitcoin.input", { txid: J(n.prevoutHashLe.slice().reverse()), vout: n.prevoutIndex }),
    ne("bitcoin.inputAmount", { sats: e.prevout.amountSats, btc: Oc(BigInt(e.prevout.amountSats)) }),
    ne("bitcoin.outputs")
  ];
  return n.outputs.forEach((o, a) => {
    const s = t.sameKeyOutputIndexes.includes(a);
    i.push(ne("bitcoin.output", {
      index: a + 1,
      address: Rs(e.network, o.scriptPubKey),
      sats: o.amountSats.toString(),
      btc: Oc(o.amountSats),
      role: ne(s ? "bitcoin.sameKeyReturn" : "bitcoin.recipient")
    }));
  }), i.push(
    ne("bitcoin.fee", { sats: t.feeSats.toString(), btc: Oc(t.feeSats), rate: xk(t.feeSats, t.signedVsize) }),
    ne("bitcoin.vsize", { vsize: t.signedVsize }),
    ne(n.sequence === 4294967293 ? "bitcoin.rbfSignals" : "bitcoin.rbfDoesNotSignal"),
    ne("bitcoin.netLeaving", { sats: t.netLeavingSats.toString(), btc: Oc(t.netLeavingSats) }),
    ne("bitcoin.unsignedTxid", { txid: _k(n) }),
    ne("bitcoin.outputKey", { key: J(t.outputKeyXOnly) })
  ), i.join(`
`);
}
function y6(e, t) {
  const n = Uw(e, "signingContext");
  zw(n, ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"], "bitcoin signingContext"), n.kind !== Kw && _e("unsupported Bitcoin signing_context kind"), (typeof n.network != "string" || !gk.includes(n.network)) && _e("bitcoin signing_context network is invalid");
  const r = Zc(n.unsignedTransaction, "unsignedTransaction");
  r.length > mk * 2 && _e("unsignedTransaction exceeds the 137-byte V1 limit");
  const i = Uw(n.prevout, "signingContext.prevout");
  zw(i, ["amountSats", "scriptPubKey"], "signingContext.prevout");
  const o = a6(i.amountSats, "prevout.amountSats", 1, Number(fa)), a = Zc(i.scriptPubKey, "prevout.scriptPubKey", 68);
  a.startsWith("5120") || _e("prevout.scriptPubKey must be a lowercase P2TR output key script"), n.digestAlgorithm !== $w && _e("unsupported Bitcoin digest algorithm");
  const s = Zc(n.digest, "signingContext.digest", 64);
  return s !== t && _e("Bitcoin signing_context digest must match the sign request digest exactly"), {
    kind: Kw,
    network: n.network,
    unsignedTransaction: r,
    prevout: { amountSats: o, scriptPubKey: a },
    digestAlgorithm: $w,
    digest: s
  };
}
function Sk(e, t, n) {
  const r = y6(e, t), i = kk(r.unsignedTransaction), o = Uint8Array.from(r.prevout.scriptPubKey.match(/../g), (b) => Number.parseInt(b, 16)), a = o.slice(2);
  let s;
  if (n !== void 0) {
    const b = Zc(n, "signing public key", 66);
    s = Uint8Array.from(b.match(/../g), (x) => Number.parseInt(x, 16)), s[0] !== 2 && s[0] !== 3 && _e("signing public key must be compressed secp256k1");
    const v = kv(b);
    jo(a, v) || _e("prevout.scriptPubKey does not bind to the signing key's BIP86 output key");
  }
  if (s)
    for (const b of i.outputs)
      p6(s).some((v) => jo(v, b.scriptPubKey)) && _e("transaction sends to a same-key legacy or SegWit-v0 address this workflow cannot spend");
  const c = i.outputs.flatMap((b, v) => jo(b.scriptPubKey, o) ? [v] : []);
  c.length > 1 && _e("transaction may contain at most one same-key P2TR return output");
  const d = i.outputs.reduce((b, v) => b + v.amountSats, 0n), l = BigInt(r.prevout.amountSats) - d;
  l <= 0n && _e("transaction fee must be positive");
  const u = i.raw.length * 4 + 68, f = Math.ceil(u / 4);
  l > 10000n * BigInt(f) && _e("transaction fee rate exceeds the 10,000 sat/vB V1 safety ceiling");
  const p = J(d6(i, BigInt(r.prevout.amountSats), o));
  p !== r.digest && _e("Bitcoin signing_context digest does not match the independently computed BIP341 digest");
  const y = c.reduce((b, v) => b + i.outputs[v].amountSats, 0n), w = l > 100n * BigInt(f) || l * 100n > BigInt(r.prevout.amountSats) * 2n, g = BigInt(r.prevout.amountSats) - y;
  return {
    digest: p,
    display: h6(r, {
      transaction: i,
      outputKeyXOnly: a,
      feeSats: l,
      signedVsize: f,
      sameKeyOutputIndexes: c,
      highFeeWarning: w,
      netLeavingSats: g
    }),
    facts: {
      network: r.network,
      spendingAddress: Rs(r.network, o),
      inputTxid: J(i.prevoutHashLe.slice().reverse()),
      inputVout: i.prevoutIndex,
      inputAmountSats: BigInt(r.prevout.amountSats),
      outputs: i.outputs.map((b, v) => ({
        address: Rs(r.network, b.scriptPubKey),
        amountSats: b.amountSats,
        sameKey: c.includes(v)
      })),
      feeSats: l,
      feeRate: xk(l, f),
      signedVsize: f,
      netLeavingSats: g,
      highFeeWarning: w,
      sequence: i.sequence,
      signalsRbf: i.sequence === 4294967293,
      locktime: i.locktime,
      unsignedTxid: _k(i),
      ...n !== void 0 ? { internalKeyXOnly: n.slice(2).toLowerCase() } : {},
      outputKeyXOnly: J(a),
      unsignedTransaction: r.unsignedTransaction,
      prevoutScriptPubKey: r.prevout.scriptPubKey
    },
    transaction: i,
    outputKeyXOnly: a
  };
}
const Lw = `avault-agent-operation:v1
`;
function Po(e) {
  if (typeof e != "object" || e === null || Array.isArray(e)) throw new Error("signing context is malformed");
  return e;
}
function Mw(e) {
  return e.startsWith("0x") ? e.toLowerCase() : `0x${e.toLowerCase()}`;
}
function pu(e, t) {
  const n = Mw(e), r = Mw(t);
  if (n !== r)
    throw new Error("signing digest does not match verified context");
  return r.slice(2);
}
function Yc(e) {
  return typeof e == "bigint" ? e.toString() : typeof e == "string" || typeof e == "number" || typeof e == "boolean" ? String(e) : e == null ? "" : Vo(e);
}
function Vo(e) {
  if (typeof e == "bigint") return JSON.stringify(e.toString());
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(Vo).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${Vo(t[n])}`).join(",")}}`;
}
const w6 = jC([
  "function approve(address spender,uint256 amount)",
  // A common extension, not an EIP-20 method: the amount is added to the current allowance.
  "function increaseAllowance(address spender,uint256 addedValue)",
  "function transfer(address to,uint256 amount)",
  "function transferFrom(address from,address to,uint256 amount)",
  "function permit(address owner,address spender,uint256 value,uint256 deadline,uint8 v,bytes32 r,bytes32 s)",
  "function setApprovalForAll(address operator,bool approved)",
  "function safeTransferFrom(address from,address to,uint256 tokenId)",
  "function safeTransferFrom(address from,address to,uint256 tokenId,bytes data)"
]), g6 = {
  approve: "ERC-20/ERC-721 approve",
  increaseAllowance: "ERC-20 increaseAllowance (extension)",
  transfer: "ERC-20 transfer",
  transferFrom: "ERC-20/ERC-721 transferFrom",
  permit: "ERC-20 permit",
  setApprovalForAll: "ERC-721 setApprovalForAll",
  safeTransferFrom: "ERC-721 safeTransferFrom",
  safeTransferFromWithData: "ERC-721 safeTransferFrom"
}, m6 = new Map(
  w6.map((e) => {
    const t = e.name === "safeTransferFrom" && e.inputs.length === 4 ? "safeTransferFromWithData" : e.name;
    return [GT(e), { call: t, item: e }];
  })
);
function b6(e) {
  return `${e.name}(${e.inputs.map((t) => t.type).join(",")})`;
}
function v6(e) {
  if (e == null || e === "" || e === "0x") return "0x";
  if (typeof e != "string" || !/^0x[0-9a-fA-F]*$/.test(e) || e.length % 2 !== 0)
    throw new Error("EVM transaction calldata is malformed");
  return e.toLowerCase();
}
const k6 = /* @__PURE__ */ new Set([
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
]), x6 = /* @__PURE__ */ new Set(["domain", "types", "primaryType", "message"]);
function hu(e, t, n) {
  const r = Object.keys(e).filter((i) => !t.has(i));
  if (r.length > 0)
    throw new Error(`${n} carries unsupported field: ${r.sort().join(", ")}`);
}
function Ak(e) {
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
function _6(e, t) {
  if (t.chainId === void 0 || t.chainId === null || t.chainId === "")
    throw new Error("EVM transaction chain id is required");
  if (String(t.chainId) !== String(e.chainId))
    throw new Error("EVM transaction chain id mismatch");
}
function S6(e) {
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
function A6(e) {
  if (e.length < 10) return null;
  const t = m6.get(e.slice(0, 10));
  if (!t) return null;
  let n;
  try {
    if (n = t5(t.item.inputs, `0x${e.slice(10)}`), rh(t.item.inputs, n).toLowerCase() !== `0x${e.slice(10)}`) return null;
  } catch {
    return null;
  }
  return {
    call: t.call,
    signature: b6(t.item),
    arguments: t.item.inputs.map((r, i) => ({
      name: r.name ?? `arg${i}`,
      type: r.type,
      value: Yc(n[i])
    }))
  };
}
function E6(e, t, n) {
  const r = Ak(e), i = v6(e.data), o = (c) => (t[c] === void 0 ? 0n : t[c]).toString(), a = e.to === void 0 || e.to === null || e.to === "" ? null : String(e.to), s = a === null ? null : A6(i);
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
function I6(e) {
  const t = [ne("evm.title", { chainId: e.chainId })];
  if (e.blindSigning && t.push(ne("sign.blindNotice")), t.push(
    ne("evm.type", { type: e.type }),
    e.to === null ? ne("evm.contractCreation") : ne("evm.to", { to: e.to }),
    ne("evm.value", { value: e.value }),
    ne("evm.nonce", { value: e.nonce }),
    ne("evm.gas", { value: e.gas })
  ), e.gasPrice !== void 0 && t.push(ne("evm.gasPrice", { value: e.gasPrice })), e.maxFeePerGas !== void 0 && t.push(ne("evm.maxFeePerGas", { value: e.maxFeePerGas })), e.maxPriorityFeePerGas !== void 0 && t.push(ne("evm.maxPriorityFeePerGas", { value: e.maxPriorityFeePerGas })), e.decoded) {
    t.push(ne("evm.call", { call: `${g6[e.decoded.call]} ${e.decoded.signature}` }));
    for (const n of e.decoded.arguments) t.push(`  ${n.name} (${n.type}): ${n.value}`);
  }
  return t.push(
    e.selector === null ? ne("evm.selectorNone") : ne("evm.selector", { selector: e.selector }),
    e.calldata === "0x" ? ne("evm.calldataNone") : ne("evm.calldata", { bytes: e.calldataBytes, calldata: e.calldata })
  ), t.join(`
`);
}
function P6(e) {
  yn(e);
  const t = Po(e), n = {
    "evm-transaction": ["kind", "chainId", "unsignedTransaction", "digestAlgorithm", "digest"],
    "eip-712-typed-data": ["kind", "typedData", "digestAlgorithm", "digest"],
    "avault-agent-operation": ["kind", "canonicalPreimage", "digestAlgorithm", "digest"],
    "bitcoin-taproot-keypath-v1": ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"]
  }, r = Object.hasOwn(n, e.kind) ? n[e.kind] : void 0;
  if (!r) throw new Error("unsupported signing context");
  if (hu(t, new Set(r), "signing context"), typeof e.digest != "string" || !/^(?:0x)?[0-9a-fA-F]{64}$/.test(e.digest))
    throw new Error("signing context digest must be 32 bytes");
  switch (e.kind) {
    case "evm-transaction": {
      if (e.digestAlgorithm !== "keccak256") throw new Error("unsupported EVM digest algorithm");
      const i = Po(e.unsignedTransaction);
      hu(i, k6, "EVM transaction"), _6(e, i), Ak(i);
      const o = S6(i), a = L5(o), s = pu(e.digest, Gn(a)), c = E6(i, o, a);
      if (t6(a) !== c.type) throw new Error("EVM transaction type does not match its serialization");
      return {
        digest: s,
        challenge: on(s),
        display: I6(c),
        evm: c
      };
    }
    case "eip-712-typed-data": {
      if (e.digestAlgorithm !== "eip712") throw new Error("unsupported EIP-712 digest algorithm");
      const i = Po(e.typedData);
      hu(i, x6, "EIP-712 typed data");
      const o = Po(i.domain);
      if (o.chainId === void 0 || o.verifyingContract === void 0)
        throw new Error("EIP-712 domain must include chainId and verifyingContract");
      const a = pu(e.digest, X5(i));
      return {
        digest: a,
        challenge: on(a),
        display: [
          "EIP-712 typed data",
          `domain.chainId: ${Yc(o.chainId)}`,
          `domain.verifyingContract: ${Yc(o.verifyingContract)}`,
          `domain: ${Vo(o)}`,
          `types: ${Vo(Po(i.types))}`,
          `primaryType: ${Yc(i.primaryType)}`,
          `message: ${Vo(Po(i.message))}`
        ].join(`
`),
        typedData: i
      };
    }
    case "avault-agent-operation": {
      if (e.digestAlgorithm !== "avault-operation-hash-v1") throw new Error("unsupported avault digest algorithm");
      if (typeof e.canonicalPreimage != "string" || !e.canonicalPreimage.startsWith(Lw) || e.canonicalPreimage.slice(Lw.length).trim().length === 0)
        throw new Error("canonical preimage must start with avault-agent-operation:v1\\n followed by operation text; recreate the request");
      const i = pu(e.digest, vE(ue(new TextEncoder().encode(e.canonicalPreimage))));
      return {
        digest: i,
        challenge: on(i),
        display: ["Avault agent operation", e.canonicalPreimage].join(`
`)
      };
    }
    case "bitcoin-taproot-keypath-v1": {
      const i = Sk(e, e.digest);
      return {
        digest: i.digest,
        challenge: on(i.digest),
        display: i.display
      };
    }
    default:
      throw new Error("unsupported signing context");
  }
}
function Xc(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const t = e.messageHex;
  if (typeof t == "string")
    try {
      Zm(t);
    } catch {
      throw new h("invalid_payload", "signing messageHex exceeds the 1 MiB decoded limit");
    }
}
function Il(e) {
  if (Xc(e), yn(e), !e || typeof e != "object" || Array.isArray(e)) throw new h("invalid_payload", "Solana signing context must be an object");
  const t = e;
  if (t.kind !== "solana-transaction-v1" || Object.keys(t).some((n) => n !== "kind" && n !== "messageHex") || typeof t.messageHex != "string" || t.messageHex.length === 0 || t.messageHex.length % 2 !== 0 || !/^[0-9a-f]+$/.test(t.messageHex))
    throw new h("invalid_payload", "Solana context requires only kind and nonempty lowercase even messageHex; no digest alias");
  return { kind: "solana-transaction-v1", messageHex: t.messageHex };
}
function C6(e, t, n) {
  if (n.kind !== "keypair" || !n.publicKey) throw new Error("protected signing requires a keypair protected record");
  const r = Rr(n.curve);
  if (e === ps || t.kind === "solana-transaction-v1" || r === "ed25519") {
    if (e !== ps || t.kind !== "solana-transaction-v1" || r !== "ed25519")
      throw new h("invalid_payload", "Ed25519 signing requires an Ed25519 record, ed25519 scheme and Solana context together");
    Il(t);
  }
}
const Vs = 1048576, T6 = ["bitcoin-p2pkh-v1", "bitcoin-p2wpkh-v1"];
function Bt(e, t, n, r) {
  if (typeof e != "string" || e.length === 0 || e.length > t * 2 || e.length % 2 || r !== void 0 && e.length !== r * 2) throw new h("invalid_payload", `${n} has an invalid hexadecimal size`);
  for (let i = 0; i < e.length; i++) {
    const o = e.charCodeAt(i);
    if (!(o >= 48 && o <= 57) && !(o >= 97 && o <= 102)) throw new h("invalid_payload", `${n} must be lowercase hexadecimal`);
  }
  return e;
}
const Nw = 524288, O6 = 4718592, R6 = 2162688;
function et(e) {
  throw new h("invalid_payload", `Bitcoin resource limit: ${e}`);
}
function Oe(e, t) {
  if (!(!e || typeof e != "object"))
    return Object.getOwnPropertyDescriptor(e, t)?.value;
}
function Fd(e, t) {
  return !!e && typeof e == "object" && Object.hasOwn(e, t);
}
function B6(e) {
  return T6.includes(Oe(e, "kind")) || Fd(Oe(e, "prevout"), "parentTransaction");
}
function Ek(e, t) {
  if (!e || typeof e != "object") return;
  const n = Oe(e, "prevout");
  Fd(n, "parentTransaction") && (Bt(Oe(n, "parentTransaction"), Vs, "parentTransaction"), t.set(n, "parentTransaction"));
  const r = Oe(e, "unsignedTransaction");
  r !== void 0 && Bt(r, 137, "unsignedTransaction");
  const i = Oe(e, "digest");
  i !== void 0 && Bt(i, 32, "digest", 32);
  const o = Oe(n, "txid");
  o !== void 0 && Bt(o, 32, "parent txid", 32);
  const a = Oe(n, "scriptPubKey");
  a !== void 0 && Bt(a, 25, "prevout script");
}
function lh(e, t, n, r = 2) {
  let i = 0, o = 0, a = 0, s = 0, c = 0;
  const d = /* @__PURE__ */ new Set();
  function l(p, y = !1) {
    i += p, y || (o += p), (i > n || o > Nw) && et("canonical byte budget exceeded");
  }
  function u(p, y = !1) {
    p.length > (y ? Vs * 2 : Nw) && et("string size exceeded"), l(2);
    for (let w = 0; w < p.length; w++) {
      const g = p.charCodeAt(w);
      let b;
      if (g === 34 || g === 92 || g === 8 || g === 9 || g === 10 || g === 12 || g === 13) b = 2;
      else if (g < 32) b = 6;
      else if (g < 128) b = 1;
      else if (g < 2048) b = 2;
      else if (g >= 55296 && g <= 56319) {
        const v = p.charCodeAt(++w);
        v >= 56320 && v <= 57343 || et("unpaired Unicode surrogate"), b = 4;
      } else
        g >= 56320 && g <= 57343 && et("unpaired Unicode surrogate"), b = 3;
      l(b, y);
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
    const w = Array.isArray(y);
    !w && Object.getPrototypeOf(y) !== Object.prototype && Object.getPrototypeOf(y) !== null && et("only plain JSON objects are permitted"), w && y.length > 2048 && et("array size/shape exceeded"), d.add(y), f.push({ exit: y });
    const g = Reflect.ownKeys(y);
    if (w) {
      g.length !== y.length + 1 && et("array size/shape exceeded"), l(2 + Math.max(0, y.length - 1));
      for (let b = y.length - 1; b >= 0; b--) {
        const v = Object.getOwnPropertyDescriptor(y, String(b));
        (!v || !("value" in v) || !v.enumerable) && et("array accessors/holes are not JSON"), f.push({ value: v.value, depth: p.depth + 1 });
      }
    } else {
      g.length > 128 && et("object field budget exceeded");
      const b = [];
      for (const v of g) {
        typeof v != "string" && et("symbol fields are not JSON");
        const x = Object.getOwnPropertyDescriptor(y, v);
        (!("value" in x) || !x.enumerable) && et("accessor/nonenumerable fields are not JSON"), b.push([v, x.value]);
      }
      l(2 + Math.max(0, b.length - 1));
      for (const [v, x] of b) {
        u(v), l(1), v === "parentTransaction" && t.get(y) !== v && et("additional embedded proof copy");
        const m = t.get(y) === v;
        m && typeof x != "string" && et("proof must be a string"), f.push({ value: x, depth: p.depth + 1, proof: m });
      }
    }
  }
}
function Ik(e) {
  const t = /* @__PURE__ */ new Map();
  Ek(e, t), lh(e, t, Oe(e, "kind") === "bitcoin-p2wpkh-v1" ? 4096 : R6);
}
function K6(e) {
  const t = Oe(Oe(e, "context"), "release"), n = Oe(e, "delivery"), r = Oe(Oe(n, "operation_context"), "release"), i = [Oe(e, "signingContext"), Oe(e, "signing_context"), Oe(t, "signingContext"), Oe(n, "signing_context"), Oe(r, "signingContext")];
  if (!i.some(B6)) return;
  Fd(e, "signingContext") && Fd(e, "signing_context") && et("multiple direct context aliases");
  const o = /* @__PURE__ */ new Map();
  for (const s of i) Ek(s, o);
  const a = Oe(Oe(e, "material"), "envelope");
  if (a && typeof a == "object") {
    const s = Reflect.ownKeys(a);
    s.length > 128 && et("material envelope field budget exceeded");
    for (const c of s) {
      const d = Object.getOwnPropertyDescriptor(a, c)?.value;
      typeof d == "string" && d.length > 262144 && et("material envelope string exceeded");
    }
  }
  lh(e, o, O6);
  for (const s of i) s !== void 0 && Ik(s);
}
const $6 = ["review.kind.bitcoinLegacyTransfer", "review.kind.bitcoinNativeTransfer"], U6 = 2621440;
function Pk(e) {
  const t = Oe(e, "review");
  if (!$6.includes(Oe(t, "kind"))) return;
  const n = Oe(t, "details"), r = /* @__PURE__ */ new Map();
  if (Array.isArray(n) && n.length <= 16)
    for (let i = 0; i < n.length; i++) {
      const o = Oe(Oe(n, String(i)), "fields");
      if (!(!Array.isArray(o) || o.length > 512))
        for (let a = 0; a < o.length; a++) {
          const s = Oe(o, String(a));
          Oe(s, "label") === "review.field.parentTransaction" && (Bt(Oe(s, "value"), Vs, "parentTransaction"), r.set(s, "value"));
        }
    }
  lh(e, r, U6, 1);
}
function Ai(e) {
  if (!e || typeof e != "object") return !1;
  const t = e.kind;
  return t === "bitcoin-p2pkh-v1" || t === "bitcoin-p2wpkh-v1";
}
function Te(e) {
  throw new h("invalid_payload", e);
}
function Dw(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && Te(`${t} must be an object`), e;
}
function Fw(e, t, n) {
  (Object.keys(e).length !== t.length || t.some((r) => !Object.hasOwn(e, r))) && Te(`${n} has unsupported or missing fields`);
}
function jw(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < t || e > n) && Te(`${r} is outside its integer range`), e;
}
function $o(e) {
  return ue(ue(e));
}
function mf(e) {
  return J($o(e).reverse());
}
function uh(e) {
  Bt(e, 33, "selected public key", 33), /^(02|03)/.test(e) || Te("selected public key must be compressed secp256k1");
  const t = Qe(e);
  try {
    Pe.Point.fromBytes(t).assertValidity();
  } catch {
    Te("selected public key is not a secp256k1 point");
  }
  return t;
}
function Rc(e) {
  const t = gf(uh(e));
  return {
    p2pkh: je(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    p2wpkh: je(new Uint8Array([0, 20]), t),
    p2tr: je(new Uint8Array([81, 32]), kv(e))
  };
}
function z6(e) {
  const t = Bt(e, Vs, "parentTransaction"), n = Qe(t);
  let r = 0;
  function i(f) {
    (!Number.isSafeInteger(f) || f < 0 || f > n.length - r) && Te("funding transaction is truncated");
    const p = n.subarray(r, r + f);
    return r += f, p;
  }
  function o(f) {
    const p = i(f);
    let y = 0n;
    for (let w = 0; w < f; w++) y |= BigInt(p[w]) << BigInt(w * 8);
    return y;
  }
  function a(f, p) {
    const y = i(1)[0], w = y < 253 ? BigInt(y) : o(y === 253 ? 2 : y === 254 ? 4 : 8);
    return (y === 253 && w < 253n || y === 254 && w < 65536n || y === 255 && w < 4294967296n) && Te(`funding ${p} has a nonminimal CompactSize`), (w > BigInt(Number.MAX_SAFE_INTEGER) || w > BigInt(f)) && Te(`funding ${p} exceeds its bound`), Number(w);
  }
  i(4);
  const s = a(128, "input count");
  s === 0 && Te("funding transaction must have 1..128 inputs, without witness serialization");
  for (let f = 0; f < s; f++)
    i(36), i(a(1e4, "input script length")), i(4);
  const c = a(128, "output count");
  c === 0 && Te("funding transaction must have 1..128 outputs");
  const d = [];
  let l = 0n;
  for (let f = 0; f < c; f++) {
    const p = o(8);
    l += p, (p > fa || l > fa) && Te("funding output amount/total exceeds the Bitcoin money range");
    const y = i(a(1e4, "output script length"));
    d.push({ amountSats: p, scriptPubKey: y });
  }
  i(4), r !== n.length && Te("funding transaction has trailing bytes or witnesses");
  const u = $o(n);
  return { raw: n, outputs: d, hash: u, txid: J(u.slice().reverse()) };
}
function H6(e, t) {
  Ik(e);
  const n = Dw(e, "Bitcoin signingContext"), r = Dw(n.prevout, "Bitcoin prevout");
  Object.hasOwn(r, "parentTransaction") && Bt(r.parentTransaction, Vs, "parentTransaction"), Fw(n, ["kind", "addressType", "network", "unsignedTransaction", "prevout", "sighashType", "digestAlgorithm", "digest"], "Bitcoin signingContext");
  const i = n.kind === "bitcoin-p2pkh-v1";
  return (!i && n.kind !== "bitcoin-p2wpkh-v1" || n.addressType !== (i ? "p2pkh" : "p2wpkh") || n.digestAlgorithm !== (i ? "bitcoin-legacy-sighash-all" : "bitcoin-bip143-sighash-all") || n.sighashType !== 1) && Te("Bitcoin context kind/type/algorithm/SIGHASH_ALL mismatch"), gk.includes(n.network) || Te("Bitcoin network is invalid"), Bt(n.unsignedTransaction, 137, "unsignedTransaction"), Bt(n.digest, 32, "digest", 32), n.digest !== t && Te("Bitcoin context digest differs from request digest"), Fw(r, i ? ["parentTransaction", "txid", "vout", "amountSats", "scriptPubKey"] : ["amountSats", "scriptPubKey"], "Bitcoin prevout"), jw(r.amountSats, 1, Number(fa), "prevout amount"), Bt(r.scriptPubKey, i ? 25 : 22, "prevout script", i ? 25 : 22), i && (Bt(r.txid, 32, "parent txid", 32), jw(r.vout, 0, 4294967295, "prevout vout")), n;
}
function L6(e) {
  return je(...e.outputs.map((t) => je(Dd(t.amountSats), new Uint8Array([t.scriptPubKey.length]), t.scriptPubKey)));
}
function M6(e, t, n, r) {
  t !== "p2pkh" && t !== "p2wpkh" && Te("unsupported ECDSA Bitcoin type");
  const i = je(e.prevoutHashLe, Tt(e.prevoutIndex)), o = je(new Uint8Array([r.length]), r), a = L6(e), s = t === "p2pkh" ? je(Tt(2), new Uint8Array([1]), i, o, Tt(e.sequence), new Uint8Array([e.outputs.length]), a, Tt(e.locktime), Tt(1)) : je(Tt(2), $o(i), $o(Tt(e.sequence)), i, o, Dd(n), Tt(e.sequence), $o(a), Tt(e.locktime), Tt(1));
  return J($o(s));
}
function N6(e, t) {
  return e === "p2pkh" ? { min: t + 44, max: t + 107 } : { min: Math.ceil((4 * t + 47) / 4), max: Math.ceil((4 * t + 110) / 4) };
}
function Ck(e, t, n) {
  const r = 100n * e / BigInt(n), i = (100n * e + BigInt(t) - 1n) / BigInt(t), o = (a) => `${a / 100n}.${(a % 100n).toString().padStart(2, "0")}`;
  return { lo100: r, hi100: i, lower: o(r), upper: o(i) };
}
function Tk(e, t, n) {
  return e <= 0n && Te("transaction fee must be positive"), e > 10000n * BigInt(n) && Te("transaction fee exceeds the conservative 10,000 sat/vB ceiling"), e > 100n * BigInt(n) || 100n * e > 2n * t;
}
function Ok(e, t, n, r) {
  const i = H6(e, t), o = kk(i.unsignedTransaction), a = Rc(n), s = a[i.addressType];
  let c;
  if (i.kind === "bitcoin-p2pkh-v1") {
    const v = i.prevout;
    c = z6(v.parentTransaction), (!jo(o.prevoutHashLe, c.hash) || v.txid !== c.txid || v.vout !== o.prevoutIndex || v.vout >= c.outputs.length) && Te("Legacy parent txid/outpoint/vout mismatch");
    const x = c.outputs[v.vout];
    (x.amountSats <= 0n || x.amountSats !== BigInt(v.amountSats) || J(x.scriptPubKey) !== v.scriptPubKey) && Te("Legacy selected parent amount/script mismatch");
  }
  i.prevout.scriptPubKey !== J(s) && Te("prevout script does not match the selected key/type");
  const d = M6(o, i.addressType, BigInt(i.prevout.amountSats), a.p2pkh);
  d !== i.digest && Te("Bitcoin digest differs from independently computed SIGHASH_ALL");
  const l = r ?? { p2pkh: n, p2wpkh: n, p2tr: n };
  l[i.addressType] !== n && Te("selected BTC purpose point differs from selected key");
  const u = r ? [Rc(l.p2pkh).p2pkh, Rc(l.p2wpkh).p2wpkh, Rc(l.p2tr).p2tr] : Object.values(a), f = o.outputs.flatMap((v, x) => u.some((m) => jo(m, v.scriptPubKey)) ? [x] : []);
  f.length > 1 && Te("transaction must not have more than one same-key/account return OUTPUT");
  const p = BigInt(i.prevout.amountSats), y = p - o.outputs.reduce((v, x) => v + x.amountSats, 0n), w = N6(i.addressType, o.raw.length), g = Tk(y, p, w.min), b = f.length ? o.outputs[f[0]].amountSats : 0n;
  return {
    context: i,
    transaction: o,
    digest: d,
    publicKey: n,
    facts: {
      network: i.network,
      addressType: i.addressType,
      spendingAddress: Rs(i.network, s),
      inputTxid: J(o.prevoutHashLe.slice().reverse()),
      inputVout: o.prevoutIndex,
      inputAmountSats: p,
      prevoutScriptPubKey: i.prevout.scriptPubKey,
      scriptCode: J(a.p2pkh),
      serializedScriptCode: `19${J(a.p2pkh)}`,
      outputs: o.outputs.map((v, x) => ({ index: x, address: Rs(i.network, v.scriptPubKey), kind: v.kind, amountSats: v.amountSats, scriptPubKey: J(v.scriptPubKey), returned: f.includes(x) })),
      feeSats: y,
      vsize: w,
      rate: Ck(y, w.min, w.max),
      highFeeWarning: g,
      returnedSats: b,
      netLeavingSats: p - b,
      sequence: o.sequence,
      signalsRbf: o.sequence === 4294967293,
      locktime: o.locktime,
      unsignedTransaction: i.unsignedTransaction,
      unsignedTemplateHash: mf(o.raw),
      ...c ? { parent: { transaction: i.kind === "bitcoin-p2pkh-v1" ? i.prevout.parentTransaction : "", txid: c.txid, byteLength: c.raw.length } } : {}
    }
  };
}
function D6(e, t, n) {
  const r = Bt(e, 71, "DER signature");
  r.length < 16 && Te("DER signature must be 8..71 bytes"), Bt(t, 32, "digest", 32);
  const i = uh(n), o = Qe(r);
  try {
    const a = Pe.Signature.fromBytes(o, "der");
    (a.r <= 0n || a.s <= 0n || a.hasHighS() || !jo(a.toBytes("der"), o) || !Pe.verify(o, Qe(t), i, { prehash: !1, lowS: !0, format: "der" })) && Te("invalid strict low-S DER signature for selected point/digest");
  } catch {
    Te("invalid strict low-S DER signature for selected point/digest");
  }
  return o;
}
function F6(e, t, n, r, i) {
  const o = Ok(e, t, n, i), a = D6(r, o.digest, n), s = o.transaction, c = uh(n), d = je(a, new Uint8Array([1]));
  let l, u;
  if (o.context.addressType === "p2pkh") {
    const y = je(new Uint8Array([d.length]), d, new Uint8Array([33]), c);
    l = je(s.raw.subarray(0, 41), new Uint8Array([y.length]), y, s.raw.subarray(42)), u = 4 * l.length, l.length !== s.raw.length + a.length + 36 && Te("Legacy signed size closure failed");
  } else {
    const y = je(new Uint8Array([2, d.length]), d, new Uint8Array([33]), c);
    l = je(s.raw.subarray(0, 4), new Uint8Array([0, 1]), s.raw.subarray(4, s.raw.length - 4), y, s.raw.subarray(s.raw.length - 4)), u = 3 * s.raw.length + l.length, u !== 4 * s.raw.length + a.length + 39 && Te("Native signed weight closure failed");
  }
  const f = Math.ceil(u / 4);
  (f < o.facts.vsize.min || f > o.facts.vsize.max) && Te("signed vsize is outside its conservative range");
  const p = Tk(o.facts.feeSats, o.facts.inputAmountSats, f);
  return {
    signature: J(a),
    signedTransaction: J(l),
    weight: u,
    vsize: f,
    txid: mf(o.context.addressType === "p2wpkh" ? s.raw : l),
    wtxid: mf(l),
    feeSats: o.facts.feeSats,
    rate: Ck(o.facts.feeSats, f, f),
    highFeeWarning: p || o.facts.highFeeWarning
  };
}
const Jc = Object.freeze({
  // The source now includes authenticated fresh-UV/key proof and one-sign local
  // closure for BOTH new kinds. Release/pin registry enablement remains separate.
  ordinaryInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  hdInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  ecdsaReturnTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"])
});
function j6(e = Jc) {
  return ["p2pkh", "p2wpkh", "p2tr"].every((t) => e.ordinaryInputTypes.includes(t));
}
const Rk = "11111111111111111111111111111111", Bk = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", V6 = "SysvarRecentB1ockHashes11111111111111111111", W6 = 2, q6 = 4, G6 = 3, Z6 = 12;
function Ir(e) {
  return { decoded: null, undecodedReason: e };
}
function Kk(e, t) {
  let n = 0n;
  for (let r = 7; r >= 0; r -= 1) n = n << 8n | BigInt(e[t + r]);
  return n.toString();
}
function fh(e) {
  const t = [];
  for (const n of e) {
    if (n.source !== "static") return null;
    t.push(n.address);
  }
  return t;
}
function Y6(e, t) {
  const n = t.length >= 4 ? (t[0] | t[1] << 8 | t[2] << 16 | t[3] << 24) >>> 0 : -1;
  return n === W6 && t.length === 12 ? X6(e, t) : n === q6 && t.length === 4 ? J6(e) : Ir("unsupported_instruction");
}
function X6(e, t) {
  if (e.length !== 2) return Ir("unsupported_instruction");
  const n = fh(e);
  if (!n) return Ir("unresolved_account");
  const [r, i] = n;
  return { decoded: { kind: "system-transfer", source: r, destination: i, lamports: Kk(t, 4) }, undecodedReason: null };
}
function J6(e) {
  if (e.length !== 3) return Ir("unsupported_instruction");
  const t = fh(e);
  if (!t) return Ir("unresolved_account");
  const [n, r, i] = t;
  return r !== V6 ? Ir("unsupported_instruction") : { decoded: { kind: "system-advance-nonce", nonceAccount: n, recentBlockhashesSysvar: r, nonceAuthority: i }, undecodedReason: null };
}
function Q6(e, t) {
  const n = t.length === 9 && t[0] === G6 && e.length === 3, r = t.length === 10 && t[0] === Z6 && e.length === 4;
  if (!n && !r) return Ir("unsupported_instruction");
  const i = fh(e);
  if (!i) return Ir("unresolved_account");
  const o = Kk(t, 1);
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
function e3(e, t, n) {
  return e === Rk ? Y6(t, n) : e === Bk ? Q6(t, n) : Ir("unsupported_program");
}
const t3 = 32, yu = 512, Ba = 256, Vw = 8, $k = 3, Uk = /* @__PURE__ */ new Map([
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
]), zk = /* @__PURE__ */ new Set(["1", "10", "8453", "42161", "11155111", "11155420", "84532", "421614"]);
function Hk(e) {
  return Uk.has(e) ? [] : ["review.note.unknownChain"];
}
function Lk(e) {
  const t = Uk.get(e);
  return t === void 0 ? e : `${e} · ${t}`;
}
function jd(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Mk(e) {
  if (typeof e == "bigint") return e;
  if (typeof e != "string" && typeof e != "number" && typeof e != "boolean" && !Array.isArray(e)) return null;
  try {
    return BigInt(e);
  } catch {
    return null;
  }
}
function yi(e, t) {
  if (/^u?int\d*$/.test(e)) {
    const n = Mk(t);
    return n === null ? JSON.stringify(t) ?? String(t) : n.toString();
  }
  return typeof t == "string" ? t : JSON.stringify(t) ?? String(t);
}
class Ww extends Error {
}
function Vd(e, t, n, r, i, o) {
  if (i > t3) {
    o.omitted += 1;
    return;
  }
  const a = e[t];
  if (a !== void 0) {
    if (!Object.hasOwn(e, t) || !Array.isArray(a) || n === null || n === void 0) throw new Ww(r);
    const s = Object(n), c = new Set(a.map((d) => d.name));
    for (const d of a) Vd(e, d.type, s[d.name], r ? `${r}.${d.name}` : d.name, i + 1, o);
    if (typeof n == "object")
      for (const d of Object.keys(n)) c.has(d) || o.uncovered.push(r ? `${r}.${d}` : d);
    return;
  }
  if (t !== "bytes" && t !== "string" && t.endsWith("]")) {
    if (!Array.isArray(n)) throw new Ww(r);
    const s = t.slice(0, t.lastIndexOf("["));
    n.length === 0 && o.covered.push({ path: r, type: t, value: "[]" }), n.forEach((c, d) => Vd(e, s, c, `${r}[${d}]`, i + 1, o));
    return;
  }
  o.covered.push({ path: r, type: t, value: yi(t, n) });
}
function n3(e, t) {
  const n = /* @__PURE__ */ new Set(), r = (i) => {
    const o = /^\w*/.exec(i)[0];
    if (!(n.has(o) || !e[o])) {
      n.add(o);
      for (const a of e[o]) r(a.type);
    }
  };
  return r(t), n;
}
const Nk = [["token", "address"], ["amount", "uint160"], ["expiration", "uint48"], ["nonce", "uint48"]], Dk = [["token", "address"], ["amount", "uint256"]], r3 = { primaryType: "Permit", types: { Permit: [["owner", "address"], ["spender", "address"], ["value", "uint256"], ["nonce", "uint256"], ["deadline", "uint256"]] } }, i3 = { primaryType: "PermitSingle", types: { PermitSingle: [["details", "PermitDetails"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: Nk } }, o3 = { primaryType: "PermitBatch", types: { PermitBatch: [["details", "PermitDetails[]"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: Nk } }, a3 = {
  primaryType: "PermitTransferFrom",
  types: { PermitTransferFrom: [["permitted", "TokenPermissions"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: Dk }
}, s3 = {
  primaryType: "PermitBatchTransferFrom",
  types: { PermitBatchTransferFrom: [["permitted", "TokenPermissions[]"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: Dk }
};
function Ka(e, t, n) {
  if (t !== n.primaryType) return !1;
  const r = n3(e, t), i = Object.keys(n.types);
  return r.size !== i.length || !i.every((o) => r.has(o)) ? !1 : i.every((o) => {
    const a = e[o], s = n.types[o];
    return Array.isArray(a) && a.length === s.length && a.every((c, d) => c.name === s[d][0] && c.type === s[d][1]);
  });
}
const qw = (1n << 256n) - 1n, c3 = (1n << 160n) - 1n;
function wu(e, t, n, r, i) {
  const o = Mk(t), a = o === n;
  return {
    field: {
      label: e,
      ...i === void 0 ? {} : { index: i },
      value: o === null ? yi("string", t) : o.toString(),
      ...a ? { shownAs: r, notes: ["review.note.exactInDetails"] } : { notes: ["review.note.rawTokenUnits"] }
    },
    isMax: a
  };
}
function Ri(e) {
  return typeof e == "string" ? e : yi("string", e);
}
function gu(e, t, n) {
  return { label: e, value: yi("uint256", t), time: "unix-seconds", notes: [n] };
}
function Gw(e) {
  const t = e.filter((o) => o.isMax), n = e.filter((o) => !o.isMax), r = n.slice(0, Math.max(0, $k - t.length)), i = n.length - r.length;
  return {
    rows: [
      ...[...t, ...r].flatMap((o) => o.rows()),
      ...i > 0 ? [{ label: "review.field.moreTokens", value: "", notes: [{ key: "review.note.moreEntriesInDetails", count: i }] }] : []
    ],
    maxima: t.length
  };
}
function Zw(e, t, n, r) {
  return t.maxima <= $k ? [e, ...t.rows, r] : [
    e,
    { label: "review.field.maxEntries", value: String(t.maxima), notes: [{ key: "review.note.ofEntries", count: n }] },
    r,
    ...t.rows
  ];
}
function d3(e, t, n) {
  const r = ["review.warning.tokenAuthorization"];
  if (Ka(e, t, r3)) {
    const a = wu("review.field.permitAmount", n.value, qw, "review.value.unlimited");
    return {
      kind: "review.kind.erc2612Permit",
      warnings: a.isMax ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: [
        { label: "review.field.spender", value: Ri(n.spender), elide: !0 },
        a.field,
        gu("review.field.permitDeadline", n.deadline, "review.note.permitDeadline")
      ],
      identity: [
        { label: "review.field.permitOwner", value: Ri(n.owner), elide: !0 },
        { label: "review.field.permitNonce", value: yi("uint256", n.nonce) }
      ]
    };
  }
  const i = Ka(e, t, i3);
  if (i || Ka(e, t, o3)) {
    const a = i ? [n.details] : Array.isArray(n.details) ? n.details : [], s = Gw(a.map((c, d) => {
      const l = jd(c) ? c : {}, u = wu("review.field.permitTokenAmount", l.amount, c3, "review.value.unlimited", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [
          u.field,
          { label: "review.field.permitToken", index: d + 1, value: Ri(l.token), elide: !0 },
          { label: "review.field.permitExpiration", index: d + 1, value: yi("uint48", l.expiration), notes: ["review.note.permit2Expiration"] }
        ]
      };
    }));
    return {
      kind: "review.kind.permit2Allowance",
      warnings: s.maxima > 0 ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: Zw(
        { label: "review.field.spender", value: Ri(n.spender), elide: !0 },
        s,
        a.length,
        gu("review.field.signatureDeadline", n.sigDeadline, "review.note.signatureDeadline")
      ),
      identity: []
    };
  }
  const o = Ka(e, t, a3);
  if (o || Ka(e, t, s3)) {
    const a = o ? [n.permitted] : Array.isArray(n.permitted) ? n.permitted : [], s = Gw(a.map((c, d) => {
      const l = jd(c) ? c : {}, u = wu("review.field.permitTokenAmount", l.amount, qw, "review.value.maximumOneTime", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [u.field, { label: "review.field.permitToken", index: d + 1, value: Ri(l.token), elide: !0 }]
      };
    }));
    return {
      kind: "review.kind.permit2Transfer",
      warnings: s.maxima > 0 ? ["review.warning.oneTimeTransfer", "review.warning.maximumOneTimeTransfer"] : ["review.warning.oneTimeTransfer"],
      summary: Zw(
        // The Permit2 contract signs msg.sender as the spender; this is the value in the message.
        { label: "review.field.spender", value: Ri(n.spender), elide: !0 },
        s,
        a.length,
        gu("review.field.permitDeadline", n.deadline, "review.note.signatureDeadline")
      ),
      identity: [{ label: "review.field.permitNonce", value: yi("uint256", n.nonce) }]
    };
  }
  return null;
}
function Fk(e) {
  return e.length <= yu ? { name: e } : { name: `${e.slice(0, yu / 2)} … ${e.slice(-yu / 4)}`, notes: ["review.note.pathShortened"] };
}
function mu(e) {
  const { name: t, notes: n } = Fk(`${e.path} (${e.type})`);
  return { label: "review.field.typedField", name: t, value: e.value, ...n ? { notes: n } : {} };
}
function l3(e, t) {
  const n = e, r = jd(n.domain) ? n.domain : {}, i = n.types, o = {
    EIP712Domain: fk({ domain: r }),
    ...i
  }, a = pi(t.publicKey).eth;
  if (!a) throw new Error("EIP-712 review requires a secp256k1 signing key");
  const s = { covered: [], uncovered: [], omitted: 0 };
  Vd(o, "EIP712Domain", r, "domain", 0, s);
  const c = s.covered, d = s.uncovered, l = new Set(o.EIP712Domain.map((B) => B.name)), u = (B, K) => {
    if (!Object.hasOwn(r, B)) return [];
    const T = l.has(B), F = o.EIP712Domain.find((I) => I.name === B), q = T && F ? yi(F.type, r[B]) : Ri(r[B]);
    return [{
      label: K,
      value: B === "chainId" ? Lk(q) : q,
      notes: [...B === "chainId" ? Hk(q) : [], ...T ? [] : ["review.note.notInTypedHash"]]
    }];
  }, f = n.primaryType !== "EIP712Domain", p = jd(n.message) ? n.message : {}, y = { covered: [], uncovered: d, omitted: 0 };
  f ? Vd(o, n.primaryType, n.message, "", 0, y) : n.message !== void 0 && d.push("message");
  const w = y.covered, g = s.omitted + y.omitted;
  let b = null;
  try {
    b = f ? d3(o, n.primaryType, p) : null;
  } catch {
    b = null;
  }
  const v = w.slice(0, Vw).map((B) => B.type === "address" ? { ...mu(B), elide: !0 } : mu(B)), x = Math.max(0, w.length - Vw) + g;
  x > 0 && v.push({ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInstructionsInDetails", count: x }] });
  const m = (B, K = 0) => {
    const T = Math.max(0, B.length - Ba) + K;
    return [
      ...B.slice(0, Ba).map(mu),
      ...T > 0 ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: T }] }] : []
    ];
  }, k = JSON.stringify(n, null, 2), O = [
    { title: "review.group.typedDomain", fields: m(c, s.omitted) },
    ...f ? [{ title: "review.group.typedMessage", fields: m(w, y.omitted) }] : [],
    ...d.length > 0 ? [{
      title: "review.group.notInTypedHash",
      fields: [
        ...d.slice(0, Ba).map((B) => {
          const K = Fk(B);
          return { label: "review.field.typedField", name: K.name, value: "", notes: ["review.note.notInTypedHash", ...K.notes ?? []] };
        }),
        ...d.length > Ba ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: d.length - Ba }] }] : []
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
    kind: b?.kind ?? "review.kind.eip712",
    signer: { label: "review.field.signingAddress", value: a, elide: !0 },
    // What the signature grants first, then where it applies, then who; the signer last.
    summary: [
      ...b ? b.summary : v,
      ...d.length > 0 ? [{ label: "review.field.notInTypedHash", value: "", notes: [{ key: "review.note.fieldsOutsideHash", count: d.length }] }] : [],
      ...u("chainId", "review.field.chainId"),
      ...u("name", "review.field.domainName"),
      ...u("verifyingContract", "review.field.verifyingContract").map((B) => ({ ...B, elide: !0 })),
      { label: "review.field.primaryType", value: n.primaryType, ...f ? {} : { notes: ["review.note.messageNotHashed"] } },
      ...b ? b.identity : []
    ],
    // Every hashed value is shown; nothing is blind.
    undecoded: !1,
    ...b ? { warnings: b.warnings } : {},
    details: O
  };
}
const Yw = 3, Xw = 3, u3 = 3;
function jk(e) {
  return e === Rk ? ["review.note.systemProgram"] : e === Bk ? ["review.note.tokenProgram"] : [];
}
function Ws(e) {
  return e.length / 2;
}
function Vk(e) {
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
function f3(e) {
  return e.kind === "spl-transfer-checked" ? "TransferChecked" : "Transfer";
}
function Jw(e) {
  return {
    label: "review.field.undecodedInstruction",
    value: e.programId,
    notes: [{ key: "review.note.dataBytes", count: Ws(e.dataHex) }, "review.note.notDecoded"]
  };
}
function p3(e, t) {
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
function Qw(e) {
  return e === 0 ? [] : [{ label: "review.field.durableNonce", value: "", ...e > 1 ? { notes: [{ key: "review.note.nonceAdvances", count: e }] } : {} }];
}
function h3(e) {
  const t = Vk(e).map((r) => r.label === "review.field.amount" ? r : { ...r, elide: !0 }), n = ["review.field.amount", "review.field.to", "review.field.toTokenAccount", "review.field.mint", "review.field.from", "review.field.fromTokenAccount"];
  return [...t].sort((r, i) => n.indexOf(r.label) - n.indexOf(i.label));
}
const Wd = (e) => e.kind !== "system-advance-nonce";
function y3(e) {
  if (e.instructions.length === 1) {
    const [a] = e.instructions;
    return a.decoded ? Wd(a.decoded) ? h3(a.decoded) : Qw(1) : [{ ...Jw(a), elide: !0 }];
  }
  let t = 0, n = 0, r = 0;
  const i = e.instructions.flatMap((a) => {
    const s = a.decoded;
    return s && Wd(s) ? (t += 1, t <= Yw ? p3(s, t) : []) : s ? (n += 1, []) : (r += 1, r <= Xw ? [{ ...Jw(a), elide: !0 }] : []);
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
    ...o("review.field.moreTransfers", "review.note.moreInDetails", t, Yw),
    ...o("review.field.moreUndecoded", "review.note.moreInstructionsInDetails", r, Xw),
    ...Qw(n)
  ];
}
function w3(e) {
  return Wd(e) ? [
    { label: "review.field.instruction", value: f3(e) },
    ...Vk(e),
    ...e.kind === "system-transfer" ? [] : [{ label: "review.field.authority", value: e.authority }]
  ] : [
    { label: "review.field.instruction", value: "AdvanceNonceAccount" },
    { label: "review.field.nonceAccount", value: e.nonceAccount },
    { label: "review.field.recentBlockhashesSysvar", value: e.recentBlockhashesSysvar },
    { label: "review.field.nonceAuthority", value: e.nonceAuthority }
  ];
}
function g3(e) {
  return e.map((t) => t.index).join(", ");
}
function m3(e) {
  const t = e.decoded, n = {
    label: "review.field.data",
    value: e.dataHex,
    notes: [{ key: "review.note.bytes", count: Ws(e.dataHex) }, ...t ? [] : ["review.note.notDecoded"]]
  };
  return {
    title: "review.group.instruction",
    index: e.index + 1,
    fields: [
      { label: "review.field.program", value: e.programId, notes: jk(e.programId) },
      ...t ? w3(t) : [],
      { label: "review.field.accountIndexes", value: g3(e.accounts) },
      n
    ]
  };
}
function b3(e) {
  const t = e.instructions.length === 1 ? e.instructions[0].decoded : null;
  return {
    kind: !t || !Wd(t) ? "review.kind.solanaTransaction" : t.kind === "system-transfer" ? "review.kind.solanaSystemTransfer" : "review.kind.solanaTokenTransfer",
    signer: { label: "review.field.signingKey", value: e.expectedSigner.address, elide: !0 },
    summary: y3(e),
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
            ...jk(n.address)
          ]
        }))
      },
      ...e.instructions.map(m3),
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
function bf(e) {
  return zk.has(e.chainId) ? { label: "review.field.value", value: e.value, native: "eth" } : { label: "review.field.value", value: e.value, notes: ["review.note.wei"] };
}
function Wk(e) {
  return e.to === null ? { label: "review.field.contract", value: "", notes: ["review.note.contractCreation"] } : { label: "review.field.contract", value: e.to };
}
function qk(e) {
  return (e.decoded?.arguments ?? []).map((t, n) => ({
    label: "review.field.argument",
    index: n + 1,
    name: `${t.name} (${t.type})`,
    value: t.value
  }));
}
function v3(e) {
  if (e.decoded) {
    const n = { label: "review.field.call", value: e.decoded.signature }, r = qk(e).map((i) => i.name?.endsWith(" (address)") ? { ...i, elide: !0 } : i);
    return r.length <= u3 ? [n, ...r] : [{ ...n, notes: [{ key: "review.note.argumentsInDetails", count: r.length }] }];
  }
  if (e.calldata === "0x") return [];
  const t = [{ key: "review.note.dataBytes", count: e.calldataBytes }, "review.note.notDecoded"];
  return e.to === null || e.selector === null ? [{ label: "review.field.initCode", value: "", notes: t }] : [{ label: "review.field.selector", value: e.selector, notes: t }];
}
const eg = ((1n << 256n) - 1n).toString();
function k3(e) {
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
    const i = r.value === eg;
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
    const i = r.value === eg;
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
function x3(e) {
  const t = { label: "review.field.chainId", value: Lk(e.chainId), notes: Hk(e.chainId) };
  if (e.to !== null && e.calldata === "0x")
    return { kind: "review.kind.evmTransaction", summary: [zk.has(e.chainId) ? { label: "review.field.nativeTransfer", value: e.value, native: "eth", unit: "symbol", to: e.to } : { label: "review.field.nativeTransfer", value: e.value, notes: ["review.note.wei"], to: e.to }, t] };
  const n = k3(e);
  return n ? {
    kind: n.kind,
    ...n.warnings ? { warnings: n.warnings } : {},
    // The native value the transaction carries, as encoded, never assumed to be zero.
    summary: [...n.lead, { label: "review.field.tokenContract", value: e.to, elide: !0 }, bf(e), t]
  } : { kind: "review.kind.evmTransaction", summary: [{ ...Wk(e), elide: !0 }, bf(e), ...v3(e), t] };
}
function _3(e, t) {
  const n = pi(t.publicKey).eth;
  if (!n) throw new Error("EVM review requires a secp256k1 signing key");
  const r = (s, c) => c === void 0 ? [] : [{ label: s, value: c, notes: ["review.note.wei"] }], { kind: i, summary: o, warnings: a } = x3(e);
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
          Wk(e),
          bf(e),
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
          ...qk(e)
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
            notes: [{ key: "review.note.bytes", count: Ws(e.unsignedTransactionHex) - 1 }],
            raw: !0
          },
          { label: "review.field.digest", value: `0x${t.digest}` }
        ]
      }
    ]
  };
}
function Gk(e, t) {
  return [...e.filter((n) => !t(n)), ...e.filter(t)];
}
function S3(e, t) {
  const n = (a) => a.toString(), r = { label: "review.field.network", value: e.network, notes: ["review.note.requesterNetwork"] }, i = Gk(e.outputs, (a) => a.sameKey).map((a) => a.sameKey ? { label: "review.field.returnToKey", value: n(a.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(a.amountSats), native: "btc", unit: "symbol", to: a.address }), o = e.outputs.filter((a) => !a.sameKey).map((a) => ({ label: "review.field.recipientAddress", value: a.address }));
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
            notes: [{ key: "review.note.bytes", count: Ws(e.unsignedTransaction) }],
            raw: !0
          },
          { label: "review.field.prevoutScript", value: e.prevoutScriptPubKey }
        ]
      }
    ]
  };
}
const tg = {
  p2pkh: "review.note.scriptP2pkh",
  p2sh: "review.note.scriptP2sh",
  p2wpkh: "review.note.scriptP2wpkh",
  p2wsh: "review.note.scriptP2wsh",
  p2tr: "review.note.scriptP2tr"
};
function A3(e, t) {
  const n = (f) => f.toString(), r = t.boundary.kind === "account", i = e.addressType === "p2pkh", o = `${e.rate.lower} – ${e.rate.upper} sat/vB`, a = r ? "review.field.returnToAccount" : "review.field.returnToKey", s = r ? "review.field.netLeavingAccount" : "review.field.netLeaving", c = r ? "review.note.sameAccountReturn" : "review.note.sameKeyReturn", d = Gk(e.outputs, (f) => f.returned).map((f) => f.returned ? { label: a, value: n(f.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(f.amountSats), native: "btc", unit: "symbol", to: f.address }), l = e.outputs.filter((f) => !f.returned).map((f) => ({ label: "review.field.recipientAddress", value: f.address })), u = i ? ["review.note.legacyAmountFromParent", "review.note.legacyNoAmountField"] : ["review.note.nativeAmountSupplied", "review.note.nativeFormOnly"];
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
          { label: "review.field.addressType", value: e.addressType, notes: [tg[e.addressType]] },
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
              notes: [tg[f.kind], f.returned ? c : "review.note.recipient"]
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
            notes: [{ key: "review.note.bytes", count: Ws(e.unsignedTransaction) }],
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
const E3 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function Na(e) {
  let t = 0;
  for (; t < e.length && e[t] === 0; ) t += 1;
  let n = 0n;
  for (const i of e) n = n << 8n | BigInt(i);
  let r = "";
  for (; n > 0n; )
    r = E3[Number(n % 58n)] + r, n /= 58n;
  return "1".repeat(t) + r;
}
class Zk extends Error {
  code;
  constructor(t, n) {
    super(n), this.name = "SolanaMessageError", this.code = t;
  }
}
const Bc = 1232, ng = 64, $a = 32, I3 = 32, rg = 128, ig = 256;
function lt(e, t) {
  throw new Zk(e, t);
}
function og(e) {
  let t = "";
  for (const n of e) t += n.toString(16).padStart(2, "0");
  return t;
}
function P3(e) {
  return e < 128 ? 1 : e < 16384 ? 2 : 3;
}
function C3(e, t, n = "compact-u16") {
  let r = 0;
  for (let i = 0; ; i += 1) {
    t + i >= e.length && lt("truncated", `message ends inside ${n}`);
    const o = e[t + i];
    o === 0 && i !== 0 && lt("invalid_compact_u16", `${n} is not minimally encoded`);
    const a = (o & 128) === 0;
    if (i === 2 && !a && lt("invalid_compact_u16", `${n} is longer than three bytes`), r |= (o & 127) << 7 * i, r > 65535 && lt("invalid_compact_u16", `${n} exceeds 65535`), a) return { value: r, length: i + 1 };
  }
}
class T3 {
  bytes;
  offset = 0;
  constructor(t) {
    this.bytes = t;
  }
  get remaining() {
    return this.bytes.length - this.offset;
  }
  u8(t) {
    return this.remaining < 1 && lt("truncated", `message ends before ${t}`), this.bytes[this.offset++];
  }
  take(t, n) {
    this.remaining < t && lt("truncated", `message ends inside ${n}`);
    const r = this.bytes.subarray(this.offset, this.offset + t);
    return this.offset += t, r;
  }
  compactU16(t) {
    const { value: n, length: r } = C3(this.bytes, this.offset, t);
    return this.offset += r, n;
  }
}
function Yk(e) {
  if (typeof e == "object" && e !== null) {
    for (const t of Object.values(e)) Yk(t);
    Object.freeze(e);
  }
  return e;
}
function O3(e, t) {
  e instanceof Uint8Array || lt("invalid_input", "message must be a byte array"), (!(t instanceof Uint8Array) || t.length !== $a) && lt("invalid_input", "expected public key must be 32 bytes"), e.length > Bc - 1 - ng && lt("packet_too_large", `message of ${e.length} bytes cannot fit a ${Bc}-byte transaction`);
  const n = new Uint8Array(e), r = Na(new Uint8Array(t)), i = new T3(n), o = i.u8("message prefix");
  let a = "legacy", s = o;
  if ((o & rg) !== 0) {
    const T = o & ~rg;
    T !== 0 && lt("unsupported_version", `Solana message version ${T} is not supported`), a = "v0", s = i.u8("required signature count");
  }
  const c = i.u8("read-only signed account count"), d = i.u8("read-only unsigned account count"), l = i.compactU16("account key count"), u = i.take(l * $a, "account keys"), f = Array.from({ length: l }, (T, F) => Na(u.subarray(F * $a, (F + 1) * $a))), p = Na(i.take(I3, "recent blockhash")), y = [];
  for (let T = i.compactU16("instruction count"); T > 0; T -= 1) {
    const F = i.u8("instruction program id index"), q = i.take(i.compactU16("instruction account count"), "instruction account indexes"), I = i.take(i.compactU16("instruction data length"), "instruction data");
    y.push({ programIdIndex: F, accountIndexes: q, data: I });
  }
  const w = [];
  if (a === "v0")
    for (let T = i.compactU16("address table lookup count"); T > 0; T -= 1) {
      const F = i.take($a, "address table key"), q = i.take(i.compactU16("writable lookup index count"), "writable lookup indexes"), I = i.take(i.compactU16("read-only lookup index count"), "read-only lookup indexes");
      w.push({ accountKey: F, writableIndexes: q, readonlyIndexes: I });
    }
  i.remaining !== 0 && lt("trailing_bytes", `${i.remaining} bytes follow the message`), s + d > l && lt("invalid_header", "header counts more signed and read-only unsigned accounts than the message carries"), c >= s && lt("invalid_header", "header leaves no writable signer to pay the fee");
  let g = 0, b = 0;
  for (const T of w)
    T.writableIndexes.length + T.readonlyIndexes.length === 0 && lt("invalid_address_table_lookup", "an address table lookup loads no account"), g += T.writableIndexes.length, b += T.readonlyIndexes.length;
  const v = l + g + b;
  v > ig && lt("invalid_address_table_lookup", `message addresses ${v} accounts; the limit is ${ig}`);
  for (const T of y) {
    (T.programIdIndex === 0 || T.programIdIndex >= l) && lt("invalid_program_id_index", `instruction program id index ${T.programIdIndex} is not a static non-payer key`);
    for (const F of T.accountIndexes)
      F >= v && lt("invalid_account_index", `instruction account index ${F} is outside the message's ${v} accounts`);
  }
  const x = P3(s) + s * ng + n.length;
  x > Bc && lt("packet_too_large", `signed transaction would be ${x} bytes; the limit is ${Bc}`);
  const m = f.indexOf(r);
  (m === -1 || m >= s) && lt("signer_not_required", "the expected key is not a required signer of this message");
  const k = f.map((T, F) => ({
    index: F,
    address: T,
    signer: F < s,
    writable: F < s ? F < s - c : F < l - d
  })), O = w.map((T) => ({
    accountKey: Na(T.accountKey),
    writableIndexes: Array.from(T.writableIndexes),
    readonlyIndexes: Array.from(T.readonlyIndexes)
  })), B = (T) => {
    if (T < l) return { source: "static", ...k[T] };
    const F = T - l < g;
    let q = T - l - (F ? 0 : g);
    for (const [I, E] of O.entries()) {
      const _ = F ? E.writableIndexes : E.readonlyIndexes;
      if (q < _.length)
        return { source: "lookup", index: T, lookupIndex: I, accountKey: E.accountKey, tableIndex: _[q], writable: F };
      q -= _.length;
    }
    throw new Error("account index was validated against the lookup tables");
  }, K = y.map((T, F) => {
    const q = f[T.programIdIndex], I = Array.from(T.accountIndexes, B);
    return {
      index: F,
      programIdIndex: T.programIdIndex,
      programId: q,
      accounts: I,
      dataHex: og(T.data),
      ...e3(q, I, T.data)
    };
  });
  return Yk({
    version: a,
    messageHex: og(n),
    messageLength: n.length,
    transactionLength: x,
    header: { numRequiredSignatures: s, numReadonlySignedAccounts: c, numReadonlyUnsignedAccounts: d },
    feePayer: f[0],
    expectedSigner: { index: m, address: r, isFeePayer: m === 0 },
    staticAccountKeys: k,
    recentBlockhash: p,
    instructions: K,
    addressTableLookups: O,
    hasUndecodedContent: O.length > 0 || K.some((T) => T.decoded === null)
  });
}
function ti(e, t) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new h("invalid_payload", `${t} must be an object`);
  return e;
}
function Kc(e, t) {
  if (typeof e != "string" || e.length === 0) throw new h("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function Vi(e, t, n) {
  if (Object.keys(e).some((r) => !t.includes(r)))
    throw new h("invalid_payload", `${n} carries unsupported fields; script trees are not supported`);
}
function ph(e) {
  if (e && typeof e == "object") {
    for (const t of Object.values(e)) ph(t);
    Object.freeze(e);
  }
  return e;
}
function hh(e, t) {
  if (Xc(e), t && typeof t == "object") {
    const n = t.release;
    Xc(n), n && typeof n == "object" && Xc(n.signingContext);
  }
}
function Xk(e) {
  const t = ti(e, "sign request");
  K6(t), hh(t.signingContext, t.context), yn(t);
  const n = ti(structuredClone(t), "sign request");
  Vi(n, ["material", "scheme", "signingContext", "context"], "sign request");
  const r = ti(n.material, "material");
  Vi(r, ["name", "envelope"], "material");
  const i = ti(r.envelope, "envelope");
  Vi(i, ["ciphertext", "nonce", "wrap_meta"], "envelope");
  const o = Lp(n.context);
  Vi(ti(o, "context"), ["v", "purpose", "requestId", "grantId", "display", "release", "agent", "expiresAt", "signature"], "sign context");
  let a;
  try {
    a = yp(n.scheme);
  } catch {
    throw new h("invalid_payload", "unsupported signing scheme");
  }
  const s = ti(n.signingContext, "signingContext");
  return s.kind === "solana-transaction-v1" && Il(s), ph({
    material: {
      name: Kc(r.name, "material.name"),
      envelope: {
        ciphertext: Kc(i.ciphertext, "envelope.ciphertext"),
        nonce: Kc(i.nonce, "envelope.nonce"),
        wrap_meta: Kc(i.wrap_meta, "envelope.wrap_meta")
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
function vf(e, t, n) {
  hh(e.signingContext, e.context), Mp({ context: e.context, expectedPurpose: "sign", secret: { name: e.material.name, kind: "keypair" } });
  const r = e.context.release;
  (!r || Array.isArray(r)) && Et();
  const i = t.kind === "message";
  !i && (t.kind !== "digest" || !/^[0-9a-f]{64}$/.test(t.digest)) && Et();
  const o = Ut(e.material.envelope).recordMetadata, a = o?.kind === "hd-seed" ? Vp(e, o) : void 0;
  a && a.publicKey !== n && Et();
  const s = Ai(e.signingContext);
  if (Vi(r, ["name", "scheme", i ? "messageHex" : "digest", "publicKey", "signingContext", ...a || s ? ["signingKey"] : [], ...a ? ["derivation"] : [], ...s ? ["sandboxCohort"] : []], "sign context.release"), s && Ai(e.signingContext)) {
    const c = a ? Jc.hdInputTypes : Jc.ordinaryInputTypes;
    ["p2pkh", "p2wpkh", "p2tr"].every((f) => c.includes(f) && Jc.ecdsaReturnTypes.includes(f)) || Et();
    const d = ti(r.signingKey, "sign context.release.signingKey");
    Vi(d, ["secret_id", "public_key", "envelope_sha256"], "sign context.release.signingKey");
    const l = ti(r.sandboxCohort, "sign context.release.sandboxCohort");
    Vi(l, ["buildHash", "manifestHash"], "sign context.release.sandboxCohort"), (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || !/^(02|03)[0-9a-f]{64}$/.test(n) || d.public_key !== n || r.publicKey !== n || d.envelope_sha256 !== pp(e.material.envelope) || Object.keys(l).length !== 2 || l.buildHash !== pe.buildHash || typeof l.manifestHash != "string" || !/^sha256-[A-Za-z0-9+/]{43}=$/.test(l.manifestHash)) && Et();
    const u = l.manifestHash.slice(7);
    ee(G(u)) !== u && Et(), a && (a.selection.chain !== "bitcoin" || a.selection.address_type !== e.signingContext.addressType) && Et();
  }
  if (i) {
    const c = Il(e.signingContext);
    (t.messageHex !== c.messageHex || r.messageHex !== t.messageHex || e.scheme !== "ed25519" || !/^[0-9a-f]{64}$/.test(n) || r.publicKey !== n) && Et();
  } else (e.scheme === "ed25519" || e.signingContext.kind === "solana-transaction-v1" || r.digest !== t.digest) && Et();
  (r.name !== e.material.name || r.scheme !== e.scheme || typeof r.publicKey != "string" || r.publicKey.toLowerCase() !== n.toLowerCase() || !r.signingContext || se(r.signingContext) !== se(e.signingContext)) && Et();
}
function R3(e) {
  return hh(e.signingContext, e.context), ue(new TextEncoder().encode(vl(e.context)));
}
function ag(e, t) {
  if (yp(e), e === "ed25519") throw new Error("Ed25519 exact-message signing is reviewed structurally and has no prose description");
  if (!/^(02|03)[0-9a-fA-F]{64}$/.test(t)) throw new Error("signing public key must be compressed secp256k1");
  return e === hp ? `BIP340 raw Schnorr (untweaked internal key)
internal key: ${t.slice(2).toLowerCase()}` : e === hs ? ne("bitcoin.signingIdentity", { key: t.slice(2).toLowerCase() }) : `${e === fl ? "ECDSA secp256k1 recoverable" : "ECDSA secp256k1 DER"}
public key: ${t.toLowerCase()}`;
}
function B3(e, t) {
  const n = Il(e.signingContext);
  vf(e, { kind: "message", messageHex: n.messageHex }, t);
  let r;
  try {
    r = O3(Jf(n.messageHex), on(t));
  } catch (i) {
    throw i instanceof Zk ? new h("invalid_payload", `Solana message cannot be signed (${i.code}): ${i.message}`) : i;
  }
  return r.messageHex !== n.messageHex && Et(), { payload: { kind: "message", messageHex: r.messageHex }, review: b3(r) };
}
function K3(e, t, n) {
  const r = e.signingContext;
  if (r.kind === "solana-transaction-v1" && Et(), Ai(r)) {
    if (e.scheme !== _d) throw new h("invalid_payload", "Legacy/Native Bitcoin contexts require the DER ECDSA scheme");
    const a = Ok(r, r.digest, t, n?.bitcoinReturnKeys);
    return vf(e, { kind: "digest", digest: a.digest }, t), {
      payload: { kind: "digest", digest: a.digest },
      display: ag(e.scheme, t),
      review: A3(a.facts, {
        scheme: e.scheme,
        digest: a.digest,
        publicKey: t,
        boundary: n ? { kind: "account", index: n.selection.account, path: n.path } : { kind: "key" }
      })
    };
  }
  let i = P6(r);
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    if (e.scheme !== hs)
      throw new h("invalid_payload", "Bitcoin Taproot contexts require the BIP341 key-path signing scheme");
  } else {
    if (e.scheme === hs)
      throw new h("invalid_payload", "the BIP341 key-path signing scheme requires a Bitcoin Taproot context");
    if (r.kind !== "avault-agent-operation" && e.scheme !== fl && e.scheme !== _d)
      throw new h("invalid_payload", "EVM signing contexts require an ECDSA scheme");
  }
  let o;
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    const a = Sk(r, i.digest, t);
    i = { digest: a.digest, challenge: i.challenge, display: a.display }, o = a.facts;
  }
  return vf(e, { kind: "digest", digest: i.digest }, t), {
    payload: { kind: "digest", digest: i.digest },
    display: `${ag(e.scheme, t)}
scheme: ${e.scheme}
${i.display}`,
    ...i.evm ? { review: _3(i.evm, { publicKey: t, scheme: e.scheme, digest: i.digest }) } : {},
    ...o ? { review: S3(o, { scheme: e.scheme, digest: i.digest }) } : {},
    ...$3(i.typedData, { publicKey: t, scheme: e.scheme, digest: i.digest })
  };
}
function $3(e, t) {
  if (e === void 0) return {};
  try {
    const n = l3(e, t);
    return Xv(JSON.parse(JSON.stringify(n))), { review: n };
  } catch {
    return {};
  }
}
function Jk(e) {
  const t = Ut(e.material.envelope), n = Kn(e.material.name, t.recordMetadata), r = t.recordMetadata?.kind === "hd-seed" ? Vp(e, t.recordMetadata) : void 0, i = r ? {
    name: e.material.name,
    kind: "keypair",
    publicKey: r.publicKey,
    ...r.selection.chain === "solana" ? { curve: "ed25519" } : {}
  } : n;
  C6(e.scheme, e.signingContext, i);
  const o = i.publicKey, a = e.signingContext.kind === "solana-transaction-v1" ? B3(e, o) : K3(e, o, r);
  if (r && !Ai(e.signingContext)) {
    const s = `#${r.selection.account} · ${r.path}${r.selection.chain === "bitcoin" ? " · Taproot" : ""}`;
    if (a.review) {
      const c = [{ label: "review.field.walletAccount", value: s }];
      a.review = { ...a.review, summary: [...a.review.summary, ...c], details: [{ title: "review.group.hdAccount", fields: c }, ...a.review.details] };
    } else if (typeof a.display == "string") {
      const c = pi(r.publicKey).eth;
      (!c || r.selection.chain !== "evm") && Et(), a.display = `${ne("review.field.walletAccount")}: ${s}
${ne("review.field.signingAddress")}: ${c}

${a.display}`;
    }
  }
  return { unpacked: t, recordContext: n, content: a, ...r ? { hd: r } : {} };
}
function U3(e) {
  const t = Xk(e), { unpacked: n, recordContext: r, content: i } = Jk(t), o = R3(t);
  return ph({ request: t, verified: i, unpacked: n, recordContext: r, challenge: [...o], ...n.recordMetadata?.kind === "hd-seed" ? { hd: Vp(t, n.recordMetadata) } : {} });
}
async function Qk(e, t, n, r = !0) {
  const i = Xk(e.request), o = Jk(i);
  (!e.verified || se(e.verified.payload) !== se(o.content.payload)) && Et();
  const a = await or(n, t);
  return Kd({ context: i.context, rootMetadata: a, expectedPurpose: "sign" }), sa([i.context]), r && (o.hd ? await kl({ sealed: o.unpacked.sealed, vmk: t, context: o.recordContext, identity: o.hd }, () => {
  }) : Ai(i.signingContext) && await ex(o, t, () => {
  })), { request: i, ...o };
}
async function sg(e, t, n) {
  return (await Qk(e, t, n)).content;
}
async function ex(e, t, n) {
  const { recordContext: r } = e;
  (r.kind !== "keypair" || !r.publicKey || r.curve === "ed25519") && Et();
  const i = await sn(e.unpacked.sealed, t, r);
  try {
    return J(Pe.getPublicKey(i, !0)) !== r.publicKey && Et(), n(i);
  } finally {
    i.fill(0);
  }
}
async function cg(e, t, n, r) {
  const i = await Qk(e, t, n, !Ai(e.request.signingContext)), { request: o, content: a, unpacked: s, recordContext: c, hd: d } = i;
  if (Ai(o.signingContext)) {
    if (!r || a.payload.kind !== "digest") throw new h("invalid_sign_binding", "new Bitcoin signing requires the current scoped authorization lease");
    const l = d?.publicKey ?? c.publicKey, u = a.payload.digest, f = (p) => {
      r(), sa([o.context]);
      const y = vs(p, u, o.scheme);
      return F6(o.signingContext, u, l, y.signature, d?.bitcoinReturnKeys), r(), y;
    };
    return d ? kl({ sealed: s.sealed, vmk: t, context: c, identity: d }, f) : ex(i, t, f);
  }
  return d ? uP({ request: o, sealed: s.sealed, vmk: t, context: c, identity: d, payload: a.payload }) : a.payload.kind === "message" ? YE(s.sealed, t, c, a.payload.messageHex) : ZE(s.sealed, t, c, a.payload.digest, o.scheme);
}
function kf(e, t = e.label) {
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
function z3(e) {
  const { challenge: t, ...n } = e;
  return {
    ...n,
    ...t ? { challenge: ee(t) } : {}
  };
}
function xf(e, t) {
  if (typeof e != "object" || e === null) throw new h("invalid_payload", `${t} must be an object`);
  return e;
}
function Wi(e, t) {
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
function H3(e) {
  const t = xf(e, "details");
  if (!Array.isArray(t.rows)) throw new h("invalid_payload", "details must contain rows");
  const n = [];
  for (const [r, i] of t.rows.entries()) {
    const o = xf(i, `details.rows[${r}]`), a = o.variant;
    if (a !== void 0 && a !== "text" && a !== "command" && a !== "mono" && a !== "chips")
      throw new h("invalid_payload", `details.rows[${r}].variant is invalid`);
    const s = Wi(o.label, `details.rows[${r}].label`);
    if (a === "chips") {
      if (!Array.isArray(o.values)) throw new h("invalid_payload", `details.rows[${r}].values must be an array`);
      const c = o.tone;
      if (c !== void 0 && c !== "default" && c !== "warning")
        throw new h("invalid_payload", `details.rows[${r}].tone is invalid`);
      const d = c === "default" || c === "warning" ? c : void 0;
      n.push({
        label: s,
        values: o.values.map((l, u) => Wi(l, `details.rows[${r}].values[${u}]`)),
        variant: "chips",
        ...d !== void 0 ? { tone: d } : {}
      });
      continue;
    }
    n.push({
      label: s,
      value: Wi(o.value, `details.rows[${r}].value`),
      ...a !== void 0 ? { variant: a } : {}
    });
  }
  return { rows: n };
}
function L3(e) {
  try {
    return Xv(e);
  } catch (t) {
    throw new h("invalid_payload", t instanceof Error ? t.message : "signing review is malformed");
  }
}
function M3(e) {
  const t = xf(e, "authorization prompt");
  if (t.challenge !== void 0 && (typeof t.challenge != "string" || t.challenge.length === 0))
    throw new h("invalid_payload", "prompt.challenge must be a non-empty string");
  if (t.reviewSession !== void 0 && typeof t.reviewSession != "string")
    throw new h("invalid_payload", "prompt.reviewSession must be a string");
  const n = t.challenge === void 0 ? void 0 : G(t.challenge);
  return {
    title: Wi(t.title, "prompt.title"),
    subtitle: Wi(t.subtitle, "prompt.subtitle"),
    ...t.body !== void 0 ? { body: Wi(t.body, "prompt.body") } : {},
    ...t.details !== void 0 ? { details: H3(t.details) } : {},
    ...t.review !== void 0 ? { review: L3(t.review) } : {},
    ...t.reviewSession !== void 0 ? { reviewSession: t.reviewSession } : {},
    ...n ? { challenge: n } : {},
    label: Wi(t.label, "prompt.label")
  };
}
const dg = 320, lg = 220, N3 = 6e4, D3 = 1e3;
function F3(e, t = {}) {
  if (e.uiShowPending) return { ok: !1, code: "sandbox_not_visible", detail: "ui show is still pending" };
  if (!e.documentVisible) return { ok: !1, code: "sandbox_not_visible", detail: "document is not visible" };
  if ((t.requireFocus ?? !0) && !e.documentFocused)
    return { ok: !1, code: "sandbox_not_visible", detail: "document is not focused" };
  if (e.frameWidth < dg || e.frameHeight < lg)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is too small" };
  if (!e.visibleByIntersectionObserver || e.intersectionRatio < 0.99)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is not fully visible" };
  const n = [];
  if (e.embedded) {
    const r = e.parent;
    r ? (r.ageMs > N3 && n.push("parent frame visibility is stale"), (r.frameWidth < dg || r.frameHeight < lg) && n.push("parent frame is too small"), (!r.visibleByIntersectionObserver || r.intersectionRatio < 0.99) && n.push("parent frame is not fully visible"), (r.opacity < 0.99 || !r.pointerEvents) && n.push("parent frame is visually occluded")) : n.push("parent frame visibility is not attested");
  }
  return n.length > 0 ? { ok: !0, warnings: n } : { ok: !0 };
}
function ug(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function Bi(e) {
  if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
  if (typeof e != "string" || e.trim() === "") return;
  const t = Number(e);
  return Number.isFinite(t) ? t : void 0;
}
function Co(e) {
  const t = Bi(e);
  if (t !== void 0) return t;
  if (typeof e != "string" || e.trim() === "") return;
  const n = Date.parse(e);
  return Number.isFinite(n) ? n : void 0;
}
function bu(e) {
  return typeof e == "boolean" ? e : void 0;
}
function j3(e) {
  if (typeof e == "boolean") return e;
  if (typeof e == "string")
    return e.toLowerCase() !== "none";
}
function V3(e) {
  if (!e) return;
  const t = ug(e.value);
  if (!t) return;
  const n = ug(t.frame) ?? t, r = Bi(n.frameWidth) ?? Bi(n.width), i = Bi(n.frameHeight) ?? Bi(n.height), o = Bi(n.intersectionRatio), a = bu(n.visibleByIntersectionObserver) ?? bu(n.isVisible) ?? bu(n.visible), s = Bi(n.opacity), c = j3(n.pointerEvents), d = Co(t.sampledAt) ?? Co(t.measuredAt) ?? Co(t.timestamp) ?? Co(n.sampledAt) ?? Co(n.measuredAt) ?? Co(n.timestamp);
  if (r === void 0 || i === void 0 || o === void 0 || a === void 0 || s === void 0 || c === void 0 || d === void 0)
    return;
  const l = Date.now();
  if (!(d > l + D3))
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
    parent: V3(e.parentSurface?.())
  }), c = (y) => {
    const w = s(), g = F3(w, { requireFocus: y });
    if (!g.ok) throw new h(g.code, g.detail, !0);
    if (e.requireParentSurface && w.embedded && (g.warnings?.length ?? 0) > 0)
      throw new h("sandbox_not_visible", g.warnings[0], !0);
    for (const b of g.warnings ?? []) console.warn(`[vault-sandbox] Confirm surface advisory: ${b}`);
  }, d = () => c(!0), l = new Promise((y, w) => {
    o = y, a = w;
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
      const w = y[0], g = w?.isVisible;
      n = w ? {
        ratio: w.intersectionRatio,
        visible: g === void 0 ? w.intersectionRatio >= 0.99 : g === !0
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
function tx(e) {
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
async function W3(e) {
  let t = new TextEncoder().encode(e.value);
  try {
    const n = { name: e.name, kind: "static" }, r = await Gi(t, e.vmk, n);
    return { envelope: Zi(r, e.wrapMeta, n) };
  } finally {
    t?.fill(0), t = void 0;
  }
}
async function q3(e) {
  const t = Rr(e.curve), n = GE(t);
  let r = n.privateKey;
  try {
    const i = {
      name: e.name,
      kind: "keypair",
      publicKey: n.publicKey,
      ...t === "ed25519" ? { curve: t } : {}
    }, o = await Gi(r, e.vmk, i);
    return {
      envelope: Zi(o, e.wrapMeta, i),
      publicKey: n.publicKey,
      addresses: t === "ed25519" ? { solana: Ed(n.publicKey) } : pi(n.publicKey)
    };
  } finally {
    r?.fill(0), r = void 0;
  }
}
function yh(e) {
  return (e?.kind ?? "static") === "static";
}
function G3(e, t) {
  if (typeof e != "object" || e === null) throw new h("invalid_payload", "approveRelease item must be an object");
  const n = e;
  return {
    material: t(n.material),
    context: Lp(n.context)
  };
}
function nx(e) {
  const t = e[0]?.context.display;
  if (!t) throw new h("invalid_payload", "approveRelease requires at least one item");
  if (e[0].context.purpose !== "agent-deliver") throw new h("invalid_context", "approveRelease only accepts agent-deliver contexts");
  const n = fw(e[0].context), r = fg(e[0].context);
  for (const a of e) {
    if (a.context.purpose !== "agent-deliver") throw new h("invalid_context", "approveRelease only accepts agent-deliver contexts");
    if (fw(a.context) !== n)
      throw new h("invalid_context", "approveRelease batch contexts must share one signed display block");
    if (fg(a.context) !== r)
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
function fg(e) {
  if (!e.grantId) throw new h("invalid_context", "agent delivery context is missing grantId");
  if (!e.agent) throw new h("invalid_context", "agent delivery context is missing agent key");
  return se({ agent: e.agent, grantId: e.grantId });
}
async function Z3(e) {
  if (e.items.length === 0) throw new h("invalid_payload", "approveRelease requires at least one item");
  const t = nx(e.items), n = await or(e.wrapMeta, e.vmk), r = e.items.map((s) => s.context);
  for (const s of e.items)
    Kd({
      context: s.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: e.now
    });
  sa(r, e.now);
  const i = await lP(r);
  await e.confirm({
    ...t,
    challenge: i
  });
  const o = e.now ?? Date.now();
  for (const s of e.items)
    Kd({
      context: s.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: o
    });
  e.onApprovalAccepted?.(o), sa(r, o);
  const a = [];
  for (const s of e.items) {
    const { sealed: c, recordMetadata: d } = Ut(s.material.envelope);
    if (!yh(d)) throw new h("invalid_payload", "approveRelease requires static protected records");
    a.push(
      await qE(
        c,
        e.vmk,
        dP(s.context),
        Kn(s.material.name, d),
        await cP(s.context, s.material.name)
      )
    );
  }
  return e.consumeReplayIds !== !1 && await _s(r, o), { blindBoxes: a };
}
const pg = "vault-signing-policy-downgrade", Y3 = `avibe:vault:signing-policy-downgrade:v1
`, Uo = 65536, X3 = /^[A-Za-z0-9_-]{1,80}$/, hg = ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"];
function me(e) {
  throw new h("policy_context_invalid", e);
}
function Ki(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && me(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && me(`${n} has missing or unknown fields`), r;
}
function _f(e, t) {
  return (typeof e != "string" || e.length === 0) && me(`${t} must be a nonempty string`), e;
}
function vu(e, t) {
  return (typeof e != "string" || !X3.test(e)) && me(`${t} is not a valid ID`), e;
}
function ai(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && me("noncanonical policy base64");
  const r = G(e);
  return (r.length < t || r.length > n || ee(r) !== e) && me("policy base64 length or padding is invalid"), r;
}
const J3 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function Q3(e) {
  let t = 0n;
  for (const i of e) {
    const o = J3.indexOf(i);
    o < 0 && me("invalid Base58 address"), t = t * 58n + BigInt(o);
  }
  const n = [];
  for (; t > 0n; )
    n.push(Number(t & 255n)), t >>= 8n;
  const r = /^1*/.exec(e)[0].length;
  return Uint8Array.from([...new Array(r).fill(0), ...n.reverse()]);
}
const yg = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
function wg(e, t, n) {
  (!e.startsWith(`bc1${yg[t]}`) || e.length !== (n === 20 ? 42 : 62)) && me("invalid mainnet witness address");
  const r = [...e.slice(4, -6)].map((c) => {
    const d = yg.indexOf(c);
    return d < 0 && me("invalid Bech32 address character"), d;
  });
  let i = 0, o = 0;
  const a = [];
  for (const c of r)
    i = (i << 5 | c) & 65535, o += 5, o >= 8 && (o -= 8, a.push(i >>> o & 255));
  (o >= 5 || (i & (1 << o) - 1) !== 0 || a.length !== n) && me("noncanonical witness address padding");
  const s = Uint8Array.from(a);
  return Gu("bc", t, s) !== e && me("invalid witness address checksum"), s;
}
function eO(e, t) {
  if (e === null) return null;
  const n = _f(e, `addresses.${t}`);
  if (n.length > 128 && me("policy address is too long"), t === "eth")
    (!/^0x[0-9a-fA-F]{40}$/.test(n) || `0x${vv(n.slice(2))}` !== n) && me("noncanonical EIP-55 address");
  else if (t === "btc_segwit") wg(n, 0, 20);
  else if (t === "btc_taproot") wg(n, 1, 32);
  else {
    const r = Q3(n);
    t === "solana" ? (r.length !== 32 || Na(r) !== n) && me("noncanonical Solana address") : (r.length !== 25 || r[0] !== 0 || mv(r.slice(0, 21)) !== n) && me("invalid mainnet P2PKH address");
  }
  return n;
}
function tO(e) {
  return Y3 + se(e);
}
function rx(e) {
  return ue(new TextEncoder().encode(tO(e)));
}
function wi(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || me("invalid policy expiry"), n <= 0) throw new h("policy_context_expired", "policy context has expired", !0);
  if (n > 15e4) throw new h("policy_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function ix(e, t, n = Date.now(), r) {
  try {
    const i = JSON.stringify(e);
    (i === void 0 || i.length > Uo) && me("policy context exceeds its size bound"), yn(e);
    const o = Ki(e, ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "change", "factors"], "context");
    (o.v !== 1 || o.purpose !== pg) && me("unsupported policy context version or purpose"), (o.origin !== t.origin || o.rpId !== t.hostname) && me("policy origin or RP does not match this sandbox");
    const a = _f(o.expiresAt, "expiresAt"), s = Date.parse(a);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(a) || !Number.isFinite(s) || new Date(s).toISOString() !== a) && me("policy expiry must be an exact UTC millisecond date"), ai(o.nonce, 32, 32);
    const c = Ki(o.target, ["secretId", "name", "protection", "signerKind", "account", "accountName", "addresses", "identitySha256"], "target");
    c.protection !== "standard" && c.protection !== "protected" && me("invalid protection tier"), c.signerKind !== "local" && c.signerKind !== "hd-seed" && me("unsupported signer kind"), (typeof c.identitySha256 != "string" || !/^[0-9a-f]{64}$/.test(c.identitySha256)) && me("invalid identity digest");
    const d = Ki(c.addresses, hg, "addresses"), l = Object.fromEntries(hg.map((g) => [g, eO(d[g], g)]));
    if (c.signerKind === "hd-seed")
      (c.protection !== "standard" || typeof c.account != "number" || !Number.isSafeInteger(c.account) || c.account < 0 || c.account > 19) && me("invalid shared HD account"), c.accountName !== null && (typeof c.accountName != "string" || [...c.accountName].length < 1 || [...c.accountName].length > 80) && me("invalid HD account name"), (l.eth === null || l.btc_taproot === null || l.solana === null || l.btc_legacy !== null || l.btc_segwit !== null) && me("invalid shared HD address set");
    else {
      (c.account !== null || c.accountName !== null) && me("ordinary keys cannot carry an HD account");
      const g = l.eth !== null && l.btc_legacy !== null && l.btc_segwit !== null && l.btc_taproot !== null && l.solana === null, b = l.solana !== null && l.eth === null && l.btc_legacy === null && l.btc_segwit === null && l.btc_taproot === null;
      !g && !b && me("invalid ordinary key address set"), g && c.protection === "protected" && !j6(r) && me("this sandbox build does not support every protected Bitcoin address type");
    }
    const u = Ki(o.change, ["field", "from", "to", "revision"], "change");
    (u.field !== "always_ask" || u.from !== !0 || u.to !== !1 || typeof u.revision != "string" || !/^(?:legacy|[0-9a-f]{32})$/.test(u.revision)) && me("only true-to-false always_ask changes are supported"), (!Array.isArray(o.factors) || o.factors.length === 0) && me("policy factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const y = o.factors.map((g) => {
      const b = Ki(g, ["factorId", "credentialId"], "factor"), v = vu(b.factorId, "factorId");
      ai(b.credentialId, 1, 1023);
      const x = b.credentialId;
      return (v <= p || f.has(x)) && me("policy factors must have unique credentials and sorted unique IDs"), p = v, f.add(x), { factorId: v, credentialId: x };
    }), w = {
      v: 1,
      purpose: pg,
      challengeId: vu(o.challengeId, "challengeId"),
      nonce: o.nonce,
      expiresAt: a,
      rpId: o.rpId,
      origin: o.origin,
      target: {
        secretId: vu(c.secretId, "secretId"),
        name: _f(c.name, "name"),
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
    return new TextEncoder().encode(se(w)).length > Uo && me("policy context exceeds its UTF-8 size bound"), wi(w, n), w;
  } catch (i) {
    if (i instanceof h) throw i;
    me("policy context is not canonical JSON");
  }
}
function nO(e, t) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && me("payload must be an object");
  const n = e, r = Object.keys(n), i = Object.hasOwn(n, "prfProbe"), o = i ? ["context", "prfProbe"] : ["context"];
  (r.length !== o.length || !o.every((c) => Object.hasOwn(n, c))) && me("payload has missing or unknown fields");
  const a = ix(n.context, t);
  if (!i) return { context: a };
  const s = Cd(
    n.prfProbe,
    a.factors.map((c) => c.credentialId)
  );
  return { context: a, prfProbe: s };
}
function rO(e, t) {
  const n = wi(e), r = Math.min(12e4, Math.floor(n));
  if (r <= 0) throw new h("policy_context_expired", "policy context has expired", !0);
  return {
    challenge: new Uint8Array(rx(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: r,
    allowCredentials: e.factors.map((o) => ({ type: "public-key", id: new Uint8Array(ai(o.credentialId, 1, 1023)).buffer }))
  };
}
function gg(e) {
  return ee(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function Sf(e, t) {
  try {
    const n = Ki(e, ["id", "rawId", "type", "response"], "assertion"), r = ai(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== gg(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && me("assertion does not identify a frozen factor");
    const i = Ki(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = ai(i.clientDataJSON, 1, Uo), a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (a.type !== "webauthn.get" || a.challenge !== gg(rx(t)) || a.origin !== t.origin || a.crossOrigin !== void 0 && a.crossOrigin !== !1) && me("assertion client data does not bind this policy context");
    const s = ai(i.authenticatorData, 37, Uo), c = ue(new TextEncoder().encode(t.rpId));
    return ((s[32] & 5) !== 5 || !s.slice(0, 32).every((d, l) => d === c[l])) && me("assertion RP or UP/UV flags are invalid"), ai(i.signature, 1, Uo), i.userHandle !== null && ai(i.userHandle, 0, Uo), wi(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof h && n.code !== "policy_context_invalid" ? n : new h("authorization_result_invalid", "invalid policy assertion");
  }
}
async function iO(e, t, n) {
  if (t.aborted) throw t.reason;
  const r = n ? Nv(n) : void 0;
  try {
    const i = rO(e);
    r && (i.extensions = pl(r));
    const o = await navigator.credentials.get({ publicKey: i, signal: t });
    if (t.aborted) throw t.reason;
    if (!o) throw new Error("passkey-cancelled");
    const a = xa(o);
    let s;
    return n && r && (s = Dv(o, a, n, r)), { assertion: Sf(a, e), ...s ? { prfProbe: s } : {} };
  } finally {
    r?.fill(0);
  }
}
const mg = "vault-standard-reveal", oO = `avibe:vault:standard-reveal:v1
`, zo = 65536, aO = 128, sO = /^[A-Za-z0-9_-]{1,80}$/, cO = /^[0-9a-f]{64}$/, dO = /[\u0000-\u001f\u007f]/;
function Ye(e) {
  throw new h("standard_reveal_context_invalid", e);
}
function ts(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Ye(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Ye(`${n} has missing or unknown fields`), r;
}
function ku(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || dO.test(e)) && Ye(`${t} must be a valid nonempty label`), e;
}
function xu(e, t) {
  return (typeof e != "string" || !sO.test(e)) && Ye(`${t} is not a valid ID`), e;
}
function si(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Ye("noncanonical base64");
  const r = G(e);
  return (r.length < t || r.length > n || ee(r) !== e) && Ye("base64 length or padding is invalid"), r;
}
function lO(e) {
  return oO + se(e);
}
function ox(e) {
  return ue(new TextEncoder().encode(lO(e)));
}
function Xn(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || Ye("invalid reveal expiry"), n <= 0) throw new h("standard_reveal_context_expired", "reveal authorization has expired", !0);
  if (n > 15e4) throw new h("standard_reveal_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function ax(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > zo) && Ye("reveal context exceeds its size bound"), yn(e);
    const i = ts(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== mg) && Ye("unsupported reveal context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Ye("reveal origin or RP does not match this sandbox");
    const o = ku(i.expiresAt, "expiresAt", 32), a = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(a) || new Date(a).toISOString() !== o) && Ye("reveal expiry must be an exact UTC millisecond date"), si(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !cO.test(i.recipientPublicKeySha256)) && Ye("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const s = ts(i.target, ["secretId", "name", "fields"], "target"), c = xu(s.secretId, "target.secretId"), d = ku(s.name, "target.name", 256);
    (!Array.isArray(s.fields) || s.fields.length === 0 || s.fields.length > aO) && Ye("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = s.fields.map((g, b) => {
      const v = ku(g, `target.fields[${b}]`, 128);
      return v <= l && Ye("target.fields must be strictly sorted and unique"), l = v, v;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && Ye("reveal factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const y = i.factors.map((g) => {
      const b = ts(g, ["factorId", "credentialId"], "factor"), v = xu(b.factorId, "factorId");
      si(b.credentialId, 1, 1023);
      const x = b.credentialId;
      return (v <= p || f.has(x)) && Ye("reveal factors must have unique credentials and sorted unique IDs"), p = v, f.add(x), { factorId: v, credentialId: x };
    }), w = {
      v: 1,
      purpose: mg,
      challengeId: xu(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: y
    };
    return new TextEncoder().encode(se(w)).length > zo && Ye("reveal context exceeds its UTF-8 size bound"), Xn(w, n), w;
  } catch (r) {
    if (r instanceof h) throw r;
    Ye("reveal context is not canonical JSON");
  }
}
function uO(e, t) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Ye("payload must be an object");
  const n = e, r = Object.keys(n), i = Object.hasOwn(n, "prfProbe"), o = i ? ["context", "prfProbe"] : ["context"];
  (r.length !== o.length || !o.every((c) => Object.hasOwn(n, c))) && Ye("payload has missing or unknown fields");
  const a = ax(n.context, t);
  if (!i) return { context: a };
  const s = Cd(
    n.prfProbe,
    a.factors.map((c) => c.credentialId)
  );
  return { context: a, prfProbe: s };
}
function fO(e, t) {
  const n = Xn(e), r = Math.min(12e4, Math.floor(n));
  if (r <= 0) throw new h("standard_reveal_context_expired", "reveal authorization has expired", !0);
  return {
    challenge: new Uint8Array(ox(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: r,
    allowCredentials: e.factors.map((o) => ({
      type: "public-key",
      id: new Uint8Array(si(o.credentialId, 1, 1023)).buffer
    }))
  };
}
function bg(e) {
  return ee(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function Af(e, t) {
  try {
    const n = ts(e, ["id", "rawId", "type", "response"], "assertion"), r = si(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== bg(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Ye("assertion does not identify a frozen factor");
    const i = ts(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = si(i.clientDataJSON, 1, zo), a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (a.type !== "webauthn.get" || a.challenge !== bg(ox(t)) || a.origin !== t.origin || a.crossOrigin !== void 0 && a.crossOrigin !== !1) && Ye("assertion client data does not bind this reveal context");
    const s = si(i.authenticatorData, 37, zo), c = ue(new TextEncoder().encode(t.rpId));
    return ((s[32] & 5) !== 5 || !s.slice(0, 32).every((d, l) => d === c[l])) && Ye("assertion RP or UP/UV flags are invalid"), si(i.signature, 1, zo), i.userHandle !== null && si(i.userHandle, 0, zo), Xn(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof h && n.code !== "standard_reveal_context_invalid" ? n : new h("authorization_result_invalid", "invalid standard reveal assertion");
  }
}
async function pO(e, t, n) {
  if (t.aborted) throw t.reason;
  const r = n ? Nv(n) : void 0;
  try {
    const i = fO(e);
    r && (i.extensions = pl(r));
    const o = await navigator.credentials.get({ publicKey: i, signal: t });
    if (t.aborted) throw t.reason;
    if (!o) throw new Error("passkey-cancelled");
    const a = xa(o);
    let s;
    return n && r && (s = Dv(o, a, n, r)), { assertion: Af(a, e), ...s ? { prfProbe: s } : {} };
  } finally {
    r?.fill(0);
  }
}
const vg = "vault-standard-upgrade", hO = `avibe:vault:standard-upgrade:v1
`, Ho = 65536, sx = 128, yO = 300 * 1e3, wO = /^[A-Za-z0-9_-]{1,80}$/, gO = /^[0-9a-f]{64}$/, mO = /[\u0000-\u001f\u007f]/, bO = /^[A-Za-z_][A-Za-z0-9_]*$/, cx = /^[a-z][a-z0-9_]{0,63}$/;
let ot = null;
const pa = /* @__PURE__ */ new Map();
let Ei = 0;
function To(e) {
  if (!e.controller.signal.aborted) return;
  const t = e.controller.signal.reason;
  throw t instanceof h ? t : new h("authorization_cancelled", "upgrade session cancelled", !0);
}
function Pr(e, t = "upgrade session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new h("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    ot === e && (ot = null), pa.get(e.id) === e && pa.delete(e.id);
  }
}
function wh(e = "upgrade session cancelled") {
  for (const t of [...pa.values()])
    Pr(t, e);
}
gl((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    let n = !1;
    ot && (ot.unlockingWrapMeta === null || !vi(ot.unlockingWrapMeta, e.wrapMeta)) && (n = !0, Pr(ot, "vault root changed"));
    for (const r of [...pa.values()])
      (!r.authorized || !vi(r.authorized.wrapMeta, e.wrapMeta)) && (n = !0, Pr(r, "vault root changed"));
    n && (Ei += 1);
    return;
  }
  Ei += 1;
  const t = e.kind === "unload" ? "sandbox unloaded" : "vault locked";
  ot && Pr(ot, t), wh(t);
});
function Ke(e) {
  throw new h("standard_upgrade_context_invalid", e);
}
function Jn(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Ke(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Ke(`${n} has missing or unknown fields`), r;
}
function ns(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || mO.test(e)) && Ke(`${t} must be a valid nonempty label`), e;
}
function Xi(e, t) {
  return (typeof e != "string" || !wO.test(e)) && Ke(`${t} is not a valid ID`), e;
}
function Mt(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Ke("noncanonical base64");
  const r = G(e);
  return (r.length < t || r.length > n || ee(r) !== e) && Ke("base64 length or padding is invalid"), r;
}
function vO(e) {
  return hO + se(e);
}
function gh(e) {
  return ue(new TextEncoder().encode(vO(e)));
}
function Cn(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || Ke("invalid upgrade expiry"), n <= 0) throw new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (n > 15e4) throw new h("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function dx(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > Ho) && Ke("upgrade context exceeds its size bound"), yn(e);
    const i = Jn(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== vg) && Ke("unsupported upgrade context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Ke("upgrade origin or RP does not match this sandbox");
    const o = ns(i.expiresAt, "expiresAt", 32), a = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(a) || new Date(a).toISOString() !== o) && Ke("upgrade expiry must be an exact UTC millisecond date"), Mt(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !gO.test(i.recipientPublicKeySha256)) && Ke("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const s = Jn(i.target, ["secretId", "name", "fields"], "target"), c = Xi(s.secretId, "target.secretId"), d = ns(s.name, "target.name", 256);
    bO.test(d) || Ke("target.name must be a valid vault secret name"), (!Array.isArray(s.fields) || s.fields.length === 0 || s.fields.length > sx) && Ke("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = s.fields.map((g, b) => {
      const v = ns(g, `target.fields[${b}]`, 64);
      return cx.test(v) || Ke(`target.fields[${b}] is not a valid field name`), v <= l && Ke("target.fields must be strictly sorted and unique"), l = v, v;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && Ke("upgrade factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const y = i.factors.map((g) => {
      const b = Jn(g, ["factorId", "credentialId"], "factor"), v = Xi(b.factorId, "factorId");
      Mt(b.credentialId, 1, 1023);
      const x = b.credentialId;
      return (v <= p || f.has(x)) && Ke("upgrade factors must have unique credentials and sorted unique IDs"), p = v, f.add(x), { factorId: v, credentialId: x };
    }), w = {
      v: 1,
      purpose: vg,
      challengeId: Xi(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: y
    };
    return new TextEncoder().encode(se(w)).length > Ho && Ke("upgrade context exceeds its UTF-8 size bound"), Cn(w, n), w;
  } catch (r) {
    if (r instanceof h) throw r;
    Ke("upgrade context is not canonical JSON");
  }
}
function kO(e, t, n = Date.now()) {
  const r = Jn(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = Xi(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new h("invalid_payload", "wrapMeta must be a non-empty string");
  const o = dx(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function xO(e) {
  const t = Jn(e, ["upgradeSessionId", "requestId", "wrapMeta", "items"], "payload"), n = Xi(t.upgradeSessionId, "upgradeSessionId"), r = Xi(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new h("invalid_payload", "wrapMeta must be a non-empty string");
  if (!Array.isArray(t.items) || t.items.length === 0 || t.items.length > sx)
    throw new h("invalid_payload", "items must contain 1 to 128 blind-box entries");
  const i = t.items.map((o, a) => {
    const s = Jn(o, ["field", "name", "blindBox"], `items[${a}]`), c = ns(s.field, `items[${a}].field`, 64);
    cx.test(c) || Ke(`items[${a}].field is invalid`);
    const d = ns(s.name, `items[${a}].name`, 320), l = Jn(s.blindBox, ["scheme", "enc", "ct"], `items[${a}].blindBox`);
    if (l.scheme !== ea)
      throw new h("invalid_payload", `items[${a}].blindBox has unsupported scheme`);
    return Mt(l.enc, 32, 32), Mt(l.ct, 16, 1024 * 1024), {
      field: c,
      name: d,
      blindBox: {
        scheme: ea,
        enc: l.enc,
        ct: l.ct
      }
    };
  });
  return { upgradeSessionId: n, requestId: r, wrapMeta: t.wrapMeta, items: i };
}
function _O(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new h("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new h("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: Xi(t.upgradeSessionId, "upgradeSessionId") };
}
function kg(e) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Ke("prfUnlock must be an object");
  const t = e, n = Object.hasOwn(t, "credentialIds"), r = Jn(e, n ? ["credentialId", "credentialIds", "prfSalt"] : ["credentialId", "prfSalt"], "prfUnlock");
  Mt(r.credentialId, 1, 1023), Mt(r.prfSalt, 16, 128);
  let i;
  if (n) {
    (!Array.isArray(r.credentialIds) || r.credentialIds.length === 0 || r.credentialIds.length > 2) && Ke("prfUnlock.credentialIds must contain 1 or 2 credentials");
    const o = /* @__PURE__ */ new Set();
    i = r.credentialIds.map((a) => {
      Mt(a, 1, 1023);
      const s = a;
      return o.has(s) && Ke("duplicate credentialId in prfUnlock.credentialIds"), o.add(s), s;
    }), o.has(r.credentialId) || Ke("prfUnlock.credentialId must appear in credentialIds");
  }
  return {
    credentialId: r.credentialId,
    ...i ? { credentialIds: i } : {},
    prfSalt: r.prfSalt
  };
}
function Ef(e) {
  return ee(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function SO(e) {
  const t = Cn(e), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  return {
    challenge: new Uint8Array(gh(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(Mt(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function rs(e, t) {
  try {
    const n = Jn(e, ["id", "rawId", "type", "response"], "assertion"), r = Mt(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== Ef(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Ke("assertion does not identify a frozen factor");
    const i = Jn(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Mt(i.clientDataJSON, 1, Ho), a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (a.type !== "webauthn.get" || a.challenge !== Ef(gh(t)) || a.origin !== t.origin || a.crossOrigin !== void 0 && a.crossOrigin !== !1) && Ke("assertion client data does not bind this upgrade context");
    const s = Mt(i.authenticatorData, 37, Ho), c = ue(new TextEncoder().encode(t.rpId));
    return ((s[32] & 5) !== 5 || !s.slice(0, 32).every((d, l) => d === c[l])) && Ke("assertion RP or UP/UV flags are invalid"), Mt(i.signature, 1, Ho), i.userHandle !== null && Mt(i.userHandle, 0, Ho), Cn(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof h && n.code !== "standard_upgrade_context_invalid" ? n : new h("authorization_result_invalid", "invalid standard upgrade assertion");
  }
}
async function AO(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const c = await navigator.credentials.get({
      publicKey: SO(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!c) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: rs(xa(c), e) };
  }
  const r = n.credentialIds ?? [n.credentialId];
  if (r.some((c) => !e.factors.some((d) => d.credentialId === c)))
    throw new h("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = Cn(e), o = Math.min(12e4, Math.floor(i));
  if (o <= 0) throw new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const a = Mt(n.prfSalt, 16, 128), s = await Ya(
    r.map((c) => ({ credentialId: c, prfSalt: a })),
    e.rpId,
    gh(e),
    t,
    o
  );
  try {
    if (t.aborted) throw t.reason;
    return {
      kind: "standard-upgrade-unlock",
      assertion: rs(s.assertion, e),
      prfOutput: ee(s.prfOutput),
      prfSalt: ee(s.prfSalt)
    };
  } finally {
    s.prfOutput.fill(0), a.fill(0);
  }
}
function EO(e, t) {
  if (e.length !== t.length) return !1;
  let n = 0;
  for (let r = 0; r < e.length; r += 1) n |= e[r] ^ t[r];
  return n === 0;
}
async function IO(e) {
  const t = { name: e.name, kind: "static" }, n = await Gi(e.plaintext, e.vmk, t), r = Zi(n, e.wrapMeta, t), i = e.transformEnvelopeForTest ? e.transformEnvelopeForTest(r) : r;
  let o;
  try {
    const a = Ut(i);
    if (o = await sn(
      a.sealed,
      e.vmk,
      Kn(e.name, a.recordMetadata)
    ), !EO(o, e.plaintext))
      throw new h("upgrade_self_verify_failed", "sealed envelope failed byte-for-byte self-verification");
    return i;
  } catch (a) {
    throw a instanceof h && a.code === "upgrade_self_verify_failed" ? a : new h("upgrade_self_verify_failed", "sealed envelope could not be reopened for self-verification");
  } finally {
    o?.fill(0);
  }
}
function PO() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upg_${Ef(e)}`;
}
function qd(e = "upgrade session cancelled") {
  ot && Pr(ot, e);
}
function qs() {
  Ei += 1, qd("vault locked"), wh("vault locked");
}
async function CO(e = Date.now()) {
  const t = ++Ei;
  qd("upgrade session superseded");
  const n = await pv();
  if (Ei !== t)
    throw n.destroy(), new h("upgrade_session_invalid", "sandbox upgrade session was invalidated during initialization", !0);
  qd("upgrade session superseded");
  const r = PO();
  return ot = {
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
function Gs(e, t = Date.now()) {
  if (!ot || ot.id !== e)
    throw new h("upgrade_session_invalid", "no active sandbox upgrade session matches this id");
  if (t - ot.createdAt > yO)
    throw Ei += 1, Pr(ot, "upgrade session expired"), new h("upgrade_session_expired", "sandbox upgrade session expired", !0);
  return ot;
}
function TO(e, t = Date.now()) {
  return Gs(e, t).controller.signal;
}
async function OO(e, t, n, r = Date.now()) {
  const i = Gs(e, r);
  i.unlockingWrapMeta = t;
  try {
    return await n();
  } finally {
    i.unlockingWrapMeta = null;
  }
}
function $c(e, t, n = Date.now()) {
  const r = Gs(e, n);
  if (r.authorized !== null)
    throw new h("upgrade_session_used", "this sandbox upgrade session was already authorized");
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new h(
      "upgrade_recipient_key_mismatch",
      "upgrade context recipientPublicKeySha256 does not match this sandbox session key"
    );
}
function RO(e, t, n, r = Date.now()) {
  const i = Gs(e, r);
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
async function BO(e) {
  const t = Gs(e.upgradeSessionId, e.now);
  ot = null, pa.set(t.id, t);
  try {
    To(t);
    const n = t.authorized;
    if (!n)
      throw new h("upgrade_session_unauthorized", "sandbox upgrade session has not been authorized");
    if (!vi(e.wrapMeta, n.wrapMeta))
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
      To(t);
      let d;
      try {
        try {
          d = await t.keypair.openRaw(c.blindBox, e.requestId, c.name);
        } catch (u) {
          throw To(t), u;
        }
        To(t);
        const l = await IO({
          name: c.name,
          plaintext: d,
          vmk: e.vmk,
          wrapMeta: e.wrapMeta,
          ...e.transformEnvelopeForTest ? { transformEnvelopeForTest: (u) => e.transformEnvelopeForTest(u, c) } : {}
        });
        To(t), s.push({ field: c.field, name: c.name, envelope: l });
      } finally {
        d?.fill(0);
      }
    }
    return To(t), { envelopes: s };
  } finally {
    Pr(t, "upgrade session completed");
  }
}
function lx(e) {
  if (e === void 0) {
    Ei += 1, qd("upgrade session cancelled"), wh("upgrade session cancelled");
    return;
  }
  const t = ot && ot.id === e ? ot : null, n = pa.get(e) ?? null;
  !t && !n || (Ei += 1, t && Pr(t, "upgrade session cancelled"), n && n !== t && Pr(n, "upgrade session cancelled"));
}
const KO = /* @__PURE__ */ new Set([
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
function ux(e) {
  return typeof e == "string" && KO.has(e);
}
const $O = {
  "fbfc3007-154e-4ecc-8c0b-6e020557d7bd": { providerId: "apple_passwords", synced: !0 },
  "dd4ec289-e01d-41c9-bb89-70fa845d4bf2": { providerId: "apple_passwords", synced: !0 },
  "bada5566-a7aa-401f-bd96-45619a55120d": { providerId: "1password", synced: !0 },
  "d548826e-79b4-db40-a3d8-11116f7e8349": { providerId: "bitwarden", synced: !0 },
  "531126d6-e717-415c-9320-3d9aa6981239": { providerId: "dashlane", synced: !0 },
  "50726f74-6f6e-5061-7373-50726f746f6e": { providerId: "proton_pass", synced: !0 },
  "fdb141b2-5d84-443e-8a35-4698c205a502": { providerId: "keepassxc", synced: !1 },
  "ea9b8d66-4d01-1d21-3ce4-b6b48cb575d4": { providerId: "google_password_manager", synced: !0 },
  "adce0002-35bc-c60a-648b-0b25f1f05503": { providerId: "chrome_mac", synced: !1 }
}, UO = /* @__PURE__ */ new Set([
  "apple_passwords",
  "1password",
  "bitwarden",
  "dashlane",
  "proton_pass",
  "google_password_manager"
]), zO = /* @__PURE__ */ new Set(["usb", "nfc", "ble"]), HO = 16, LO = 128 * 1024, MO = new TextDecoder("utf-8", { fatal: !0 });
function Qc(e, t) {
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
function Da(e, t, n) {
  if (n > HO) throw new Error("CBOR nesting exceeds bound");
  const { major: r, arg: i, next: o } = Qc(e, t);
  if (r === 0 || r === 1 || r === 7)
    return o;
  if (r === 2 || r === 3) {
    if (o + i > e.length) throw new Error("truncated CBOR string");
    return o + i;
  }
  if (r === 4) {
    let a = o;
    for (let s = 0; s < i; s++) a = Da(e, a, n + 1);
    return a;
  }
  if (r === 5) {
    let a = o;
    for (let s = 0; s < i; s++)
      a = Da(e, a, n + 1), a = Da(e, a, n + 1);
    return a;
  }
  if (r === 6)
    return Da(e, o, n + 1);
  throw new Error("invalid CBOR major type");
}
function NO(e) {
  const t = typeof e == "string" ? G(e) : va(e, "attestationObject");
  if (t.byteLength === 0 || t.byteLength > LO)
    throw new Error("attestationObject length out of bounds");
  const n = Qc(t, 0);
  if (n.major !== 5) throw new Error("attestationObject must be a definite-length CBOR map");
  let r = n.next, i;
  const o = /* @__PURE__ */ new Set();
  for (let a = 0; a < n.arg; a++) {
    const s = Qc(t, r);
    if (s.major !== 3)
      throw new Error("attestationObject map key must be a UTF-8 text string");
    if (s.next + s.arg > t.length) throw new Error("truncated CBOR map key");
    const c = MO.decode(t.subarray(s.next, s.next + s.arg));
    if (o.has(c)) throw new Error(`duplicate key in attestationObject: ${c}`);
    if (o.add(c), r = s.next + s.arg, c === "authData") {
      const d = Qc(t, r);
      if (d.major !== 2 || d.next + d.arg > t.length)
        throw new Error("attestationObject authData must be a definite byte string");
      i = t.slice(d.next, d.next + d.arg), r = d.next + d.arg;
    } else
      r = Da(t, r, 1);
  }
  if (r !== t.length) throw new Error("trailing bytes in attestationObject");
  if (!i) throw new Error("attestationObject missing authData");
  return i;
}
function DO(e) {
  if (e.byteLength !== 16) throw new Error("AAGUID must be 16 bytes");
  const t = Array.from(e, (n) => n.toString(16).padStart(2, "0")).join("");
  return `${t.slice(0, 8)}-${t.slice(8, 12)}-${t.slice(12, 16)}-${t.slice(16, 20)}-${t.slice(20, 32)}`;
}
function FO(e) {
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
  return { aaguid: DO(e.subarray(37, 53)), authFlags: n };
}
function jO(e) {
  const t = NO(e);
  return FO(t);
}
function VO(e) {
  const t = e.aaguid.toLowerCase(), n = $O[t];
  if (n)
    return {
      aaguid: t,
      providerId: n.providerId,
      independence: "verified",
      synced: n.synced
    };
  const r = (e.transports ?? []).map((a) => String(a).toLowerCase()), i = r.some((a) => zO.has(a)), o = r.includes("internal");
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
function WO(e) {
  const t = e.response, n = t?.attestationObject;
  if (typeof n != "string" || n.length === 0)
    throw new h("authorization_result_invalid", "registration attestationObject is missing");
  const r = Array.isArray(t.transports) ? t.transports.filter((a) => typeof a == "string") : [];
  let i;
  try {
    i = jO(n);
  } catch {
    throw new h("authorization_result_invalid", "registration attestationObject is malformed");
  }
  return {
    ...VO({
      aaguid: i.aaguid,
      be: i.authFlags.be,
      transports: r
    }),
    authFlags: i.authFlags
  };
}
function qO(e) {
  const t = "credential" in e && e.credential ? e.credential : e;
  return WO(t);
}
function GO(e, t, n) {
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
  if (e && UO.has(e) && e === t.providerId)
    throw new h(
      "passkey_same_store",
      "second passkey cannot be stored in the same synced password manager"
    );
  return t;
}
const Gd = "vault-passkey-rotate-authorize", ZO = `avibe:vault:passkey-rotate:v1
`, fx = "vault-passkey-rotate-verify", YO = `avibe:vault:passkey-rotate-verify:v1
`, XO = `avibe:vault:passkey-rotate-context:v1
`, JO = "avibe:vault:passkey-rotate-proof:v1", QO = "avibe:vault:passkey-rotate-proof:v2", eR = "avibe:vault:passkey-rotate-proof-key:v1", px = 300 * 1e3, If = 30 * 1e3, Qn = 5, hx = "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945", tR = /* @__PURE__ */ new Set([
  "passkey_same_store_blocked",
  "passkey_same_store_apple",
  "passkey_same_store",
  "passkey_prf_unavailable",
  "passkey_legacy_apple_unconfirmed",
  "passkey_cancelled"
]);
function Wo(e) {
  return tR.has(e);
}
class gi extends h {
  constructor() {
    super("rotation_session_invalid", "passkey creation is already in progress", !0), this.name = "PasskeyRotateConcurrentCreateError";
  }
}
class yx extends h {
  attemptId;
  constructor(t) {
    super(
      "passkey_legacy_apple_unconfirmed",
      "legacy passkey storage location is unknown; owner confirmation required before saving in Apple Passwords"
    ), this.name = "PasskeyRotateLegacyAppleUnconfirmedError", this.attemptId = t;
  }
}
const ar = new TextEncoder(), Dt = 65536, nR = 4096, wx = 4 * 1024 * 1024, ed = /^[0-9a-f]{64}$/, Ji = /^[A-Za-z0-9_-]{16,128}$/, xg = /^[A-Za-z0-9_-]{1,128}$/, rR = /^[A-Za-z_][A-Za-z0-9_]*$/, Bs = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/, gx = /^[a-z][a-z0-9_]{0,63}$/, Pf = /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/;
function W(e) {
  throw new h("invalid_payload", e);
}
function Kr(e) {
  try {
    return e();
  } catch (t) {
    if (t instanceof h) throw t;
    W("invalid passkey rotation payload");
  }
}
function le(e, t, n) {
  return (typeof e != "string" || !e.length || e.length > t || Pf.test(e) || n && !n.test(e)) && W("invalid passkey rotation field"), e;
}
function Qi(e) {
  return (!e || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && W("expected a plain object"), e;
}
function st(e, t, n = []) {
  const r = Qi(e);
  return (t.some((i) => !Object.hasOwn(r, i)) || Object.keys(r).some((i) => !t.includes(i) && !n.includes(i))) && W("missing or unexpected rotation fields"), r;
}
function Ii(e, t = Dt) {
  let n = t;
  function r(o, a) {
    if ((a > 16 || --n < 0) && W("rotation JSON exceeds bounds"), typeof o == "string")
      n -= o.length, (n < 0 || Pf.test(o)) && W("invalid rotation string");
    else if (o && typeof o == "object") {
      Array.isArray(o) ? (o.length > n || Object.keys(o).length !== o.length) && W("invalid rotation array") : Qi(o);
      for (const [s, c] of Object.entries(o))
        n -= s.length, (Pf.test(s) || ["__proto__", "prototype", "constructor"].includes(s)) && W("unsafe rotation field"), r(c, a + 1);
    }
  }
  r(e, 0), yn(e);
  const i = JSON.stringify(e);
  return ar.encode(i).length > t && W("rotation JSON exceeds byte limit"), JSON.parse(i);
}
function er(e) {
  (e.length > Dt || ar.encode(e).length > Dt) && W("rotation JSON exceeds byte limit");
  const t = Qi(Ii(JSON.parse(e))), n = (r) => r.replace(/"(?:[^"\\]|\\.)*"/g, "").split(":").length;
  return n(e) !== n(JSON.stringify(t)) && W("duplicate rotation field"), t;
}
function Ge(e, t, n = t) {
  const r = le(e, Math.ceil(n / 3) * 4), i = G(r);
  return (i.length < t || i.length > n || ee(i) !== r) && W("invalid base64 field"), i;
}
function _g(e) {
  return ee(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function co(e, t) {
  try {
    const n = G(e), r = G(t);
    return n.length > 0 && oe(n, r);
  } catch {
    return !1;
  }
}
function mh(e) {
  const t = le(e, 88, /^[a-zA-Z0-9+/_-]+={0,2}$/);
  /[+/]/.test(t) && /[-_]/.test(t) && W("mixed user handle alphabets");
  const n = G(t), r = t.replace(/-/g, "+").replace(/_/g, "/"), i = ee(n);
  return (!n.length || n.length > 64 || r !== i && r !== i.replace(/=+$/, "")) && W("invalid user handle"), n;
}
function Pl(e) {
  return e == null || ux(e) || W("invalid existingProviderId"), e;
}
function _u(e) {
  if (e == null) return e;
  const t = st(e, [], ["providerId", "createdAt"]), n = Pl(t.providerId), r = t.createdAt !== void 0 ? le(t.createdAt, 64) : void 0;
  return r !== void 0 && !Number.isFinite(Date.parse(r)) && W("invalid uiContext createdAt"), {
    ...n !== void 0 ? { providerId: n } : {},
    ...r !== void 0 ? { createdAt: r } : {}
  };
}
function bh(e) {
  if (e === void 0) return;
  const t = st(e, [], ["firstKey", "targetKey", "otherKey", "newProviderId"]), n = t.firstKey !== void 0 ? _u(t.firstKey) : void 0;
  n === null && W("uiContext.firstKey cannot be null");
  const r = t.targetKey !== void 0 ? _u(t.targetKey) : void 0;
  r === null && W("uiContext.targetKey cannot be null");
  const i = _u(t.otherKey), o = Pl(t.newProviderId);
  return {
    ...n !== void 0 ? { firstKey: n } : {},
    ...r !== void 0 ? { targetKey: r } : {},
    ...i !== void 0 ? { otherKey: i } : {},
    ...o !== void 0 ? { newProviderId: o } : {}
  };
}
function iR(e) {
  if (e !== void 0) {
    if (e === "add" || e === "replace") return e;
    W("invalid rotation mode");
  }
}
function oR(e) {
  const t = st(Ii(e), ["daemon"]), { verificationKeys: n } = st(t.daemon, ["verificationKeys"]);
  (!Array.isArray(n) || !n.length || n.length > 32) && W("invalid daemon keys");
  const r = /* @__PURE__ */ new Set();
  for (const i of n) {
    const o = st(i, ["alg", "keyId", "publicKey"]), a = le(o.keyId, 256);
    (o.alg !== "ed25519" || r.has(a)) && W("invalid daemon key"), r.add(a);
    const s = le(o.publicKey, 66), c = /^(?:0x)?[a-fA-F0-9]{64}$/.test(s) ? Qe(s.replace(/^0x/, "")) : Ge(s, 32), d = Kt.Point.fromBytes(c);
    (d.isSmallOrder() || !d.isTorsionFree()) && W("invalid daemon key point");
  }
  return t;
}
function vh(e) {
  const t = st(e, ["kind", "kdf", "credential_id", "nonce", "wrapped", "prf_salt"]);
  (t.kind !== "passkey" || t.kdf !== "webauthn-prf-hkdf-sha256") && W("unexpected VMK copy");
  const n = Ge(t.credential_id, 1, 1023), r = Ge(t.nonce, 12);
  Ge(t.wrapped, 48);
  const i = Ge(t.prf_salt, 32);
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
function kh(e) {
  try {
    return vh(e).copy;
  } catch {
    return null;
  }
}
function mx(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const t = e.credential_id;
  if (!(typeof t != "string" || !t.length))
    try {
      return Ge(t, 1, 1023), t;
    } catch {
      return;
    }
}
function xh(e, t, n) {
  if (st(e, ["v", "copies"], ["rp_id", "vault_user_handle", "root_meta", ...t ? [] : ["scheme"]]), e.scheme !== void 0 && e.scheme !== fs && W("unexpected wrap scheme"), (e.copies.length < n.minCopies || e.copies.length > n.maxCopies) && W(
    `rotation requires ${n.minCopies === n.maxCopies ? n.minCopies : `${n.minCopies}-${n.maxCopies}`} VMK copies`
  ), e.rp_id !== void 0 && le(e.rp_id, 253), e.vault_user_handle !== void 0 && (n.requireEncodedHandle ?? t ? mh(e.vault_user_handle) : le(e.vault_user_handle, 256)), e.root_meta !== void 0) {
    const r = st(e.root_meta, ["v", "nonce", "ciphertext"]);
    r.v !== 1 && W("invalid root metadata box"), Ge(r.nonce, 12), Ge(r.ciphertext, 16, Dt);
  }
}
function is(e, t, n = {}) {
  const r = Ne(er(e)), i = n.minCopies ?? 1, o = n.maxCopies ?? 1;
  xh(r, t, {
    minCopies: i,
    maxCopies: o,
    ...n.requireEncodedHandle !== void 0 ? { requireEncodedHandle: n.requireEncodedHandle } : {}
  });
  let a;
  const s = [], c = [];
  for (const d of r.copies) {
    const { credBytes: l, nonceBytes: u, saltBytes: f } = vh(d);
    a ? oe(f, a) || W("mismatched passkey PRF salt across copies") : a = f, s.some((p) => oe(p, l)) && W("duplicate credential_id in rotation root"), c.some((p) => oe(p, u)) && W("duplicate nonce in rotation root"), s.push(l), c.push(u);
  }
  return r;
}
function bx(e, t) {
  const n = Ne(er(e));
  xh(n, !1, { minCopies: 2, maxCopies: 2 });
  let r = -1, i = null;
  for (let c = 0; c < n.copies.length; c++) {
    const d = kh(n.copies[c]);
    if (d && d.credential_id === t) {
      r = c, i = d;
      break;
    }
  }
  (r < 0 || !i) && W("authorizing factor does not match a valid copy in 2-key root");
  const o = n.copies[1 - r], a = mx(o), s = a && !co(a, t) ? a : void 0;
  return {
    meta: n,
    authorizingCopyIndex: r,
    authorizingCopy: i,
    ...s ? { discardedTargetCredentialId: s } : {}
  };
}
function Zd(e, t) {
  if (t === null)
    return le(e, 321, Bs);
  if (le(t, 64, gx), e.includes(".")) {
    const r = le(e, 321, Bs);
    return r.endsWith(`.${t}`) || W("record field does not match dotted record name"), r;
  }
  return `${le(e, 256, rR)}.${t}`;
}
function Cl(e) {
  (!Array.isArray(e) || e.length > nR) && W("rotation records must be a bounded array");
  const t = /* @__PURE__ */ new Set(), n = [];
  for (const r of e) {
    const i = st(r, ["record_key", "name", "field", "dek_nonce", "wrapped_dek"], ["record_meta"]), o = le(i.record_key, 256);
    t.has(o) && W("duplicate record_key in rotation records"), t.add(o);
    const a = i.field === null ? null : le(i.field, 64, gx), s = le(i.name, 321, Bs), c = Zd(s, a);
    Ge(i.dek_nonce, 12), Ge(i.wrapped_dek, 48);
    let d;
    if (i.record_meta === void 0 || i.record_meta === null)
      d = i.record_meta;
    else {
      const l = Ii(i.record_meta, Dt);
      Kn(c, l), d = l;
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
function vx(e) {
  return [...e].map((t) => ({
    record_key: t.record_key,
    name: t.name,
    field: t.field,
    dek_nonce: t.dek_nonce,
    wrapped_dek: t.wrapped_dek
  })).sort((t, n) => t.record_key < n.record_key ? -1 : t.record_key > n.record_key ? 1 : 0);
}
function aR(e) {
  const t = vx(e);
  return J(ue(ar.encode(se(t))));
}
function En(e) {
  return Kr(() => {
    const t = Ne(er(e));
    for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
    return J(ue(ar.encode(se(t))));
  });
}
function _h(e) {
  const { daemonSignature: t, ...n } = e;
  return se(n);
}
function kx(e) {
  return ue(ar.encode(ZO + _h(e)));
}
function Cf(e) {
  return ue(ar.encode(YO + _h(e)));
}
async function Yd(e, {
  rotationId: t,
  serverNonce: n,
  newWrapMeta: r,
  mode: i,
  rewrappedDigest: o
}) {
  e.length !== 32 && W("invalid VMK length");
  const a = Kr(() => {
    er(r);
    const l = bp(r), u = Ne(l), f = i === void 0 ? 1 : 2, p = i === "add" ? 2 : 1, y = i === void 0 || i === "replace" && u.copies.length === 1;
    return is(l, !0, { minCopies: p, maxCopies: f, requireEncodedHandle: y });
  });
  let s;
  i === "replace" ? (le(o, 64, ed), s = se({
    domain: QO,
    mode: i,
    rotationId: t,
    serverNonce: n,
    newWrapMeta: a,
    rewrappedDigest: o
  })) : (o !== void 0 && W("rewrappedDigest is only valid for replace mode"), s = se({
    domain: JO,
    rotationId: t,
    serverNonce: n,
    newWrapMeta: a
  }));
  const c = await crypto.subtle.importKey("raw", e, "HKDF", !1, ["deriveKey"]), d = await crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(0), info: ar.encode(eR) },
    c,
    { name: "HMAC", hash: "SHA-256", length: 256 },
    !1,
    ["sign"]
  );
  return J(new Uint8Array(await crypto.subtle.sign("HMAC", d, ar.encode(s))));
}
function Sh(e, t = Date.now()) {
  if (!Number.isFinite(t) || !Number.isFinite(e) || e <= t)
    throw new h("context_expired", "passkey rotation expired", !0);
}
function Zt(e, t = Date.now(), n = px) {
  const r = Date.parse(e);
  return Sh(r, t), Math.min(n, r - t);
}
function xx(e, t, n, r) {
  const i = st(Ii(e), [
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
    ...n === Gd ? ["factors"] : ["serverNonce", "newRootSha256", "factor"]
  ], [
    "daemonSignature",
    "mode",
    ...n === fx ? ["rewrappedDigest"] : []
  ]), o = iR(i.mode);
  (i.v !== 1 || i.purpose !== n || le(i.rpId, 253) !== t.hostname || le(i.origin, 512) !== t.origin) && W("rotation purpose, version, origin or RP mismatch"), le(i.vaultHost, 256), le(i.rotationId, 128, Ji), le(i.challengeId, 128, xg), Ji.test(le(i.nonce, 128)) || Ge(i.nonce, 32);
  const a = Date.parse(le(i.expiresAt, 32));
  (!Number.isFinite(a) || new Date(a).toISOString() !== i.expiresAt) && W("invalid rotation expiry"), Sh(a, r);
  const s = o === void 0 ? 1 : 0;
  if ((typeof i.protectedCount != "number" || !Number.isSafeInteger(i.protectedCount) || i.protectedCount < s) && W("invalid rotation protectedCount"), le(i.oldRootSha256, 64, ed), i.daemonSignature !== void 0) {
    const d = st(i.daemonSignature, ["alg", "keyId", "value"]);
    d.alg !== "ed25519" && W("invalid daemon signature algorithm"), le(d.keyId, 256), le(d.value, 130);
  }
  function c(d) {
    const l = st(d, ["factorId", "credentialId"]);
    return le(l.factorId, 128, xg), Ge(l.credentialId, 1, 1023), l.credentialId;
  }
  return n === Gd ? ((!Array.isArray(i.factors) || !i.factors.length || i.factors.length > 32) && W("invalid factor set"), (new Set(i.factors.map(c)).size !== i.factors.length || new Set(i.factors.map((d) => d.factorId)).size !== i.factors.length) && W("duplicate rotation factor")) : (c(i.factor), le(i.serverNonce, 128, Ji), le(i.newRootSha256, 64, ed) === i.oldRootSha256 && W("rotation requires a different root"), o === "replace" ? (le(i.rewrappedDigest, 64, ed), i.protectedCount === 0 && i.rewrappedDigest !== hx && W("empty replace rotation must carry empty rewrappedDigest")) : i.rewrappedDigest !== void 0 && W("rewrappedDigest is only valid in replace mode")), i;
}
function sR(e) {
  const t = st(e, ["name", "ciphertext", "nonce", "wrap_meta"]), n = {
    name: le(t.name, 321, Bs),
    ciphertext: le(t.ciphertext, 15e5),
    nonce: le(t.nonce, 16),
    wrap_meta: le(t.wrap_meta, Dt)
  };
  return Ge(n.nonce, 12), Ge(n.ciphertext, 16, 1024 * 1024 + 16), n;
}
function cR(e) {
  const t = st(e, ["name", "ciphertext", "nonce", "wrap_meta"], ["record_key"]), n = {
    name: le(t.name, 321, Bs),
    ciphertext: le(t.ciphertext, 15e5),
    nonce: le(t.nonce, 16),
    wrap_meta: le(t.wrap_meta, Dt),
    ...t.record_key !== void 0 ? { record_key: le(t.record_key, 256) } : {}
  };
  return Ge(n.nonce, 12), Ge(n.ciphertext, 16, 1024 * 1024 + 16), n;
}
function Ah(e, t, n = Date.now()) {
  return Kr(() => {
    const r = st(e, ["context", "wrapMeta"], ["existingProviderId", "uiContext"]), i = xx(r.context, t, Gd, n);
    i.mode === void 0 && (Object.hasOwn(r, "existingProviderId") || Object.hasOwn(r, "uiContext")) && W("existingProviderId and uiContext are not valid on legacy rotation");
    const o = Pl(r.existingProviderId), a = bh(r.uiContext), s = le(r.wrapMeta, Dt), c = Ne(er(s));
    let d;
    if (i.mode === "replace" && c.copies.length === 2) {
      i.factors.length !== 1 && W("2-key replace requires exactly one authorizing surviving factor");
      const l = i.factors[0].credentialId;
      d = bx(s, l).meta;
    } else {
      const l = i.mode === "replace" ? 2 : 1;
      d = is(s, !1, { minCopies: 1, maxCopies: l }), i.factors.some((u) => u.credentialId === d.copies[0].credential_id) || W("old rotation root mismatch");
    }
    return (d.rp_id !== void 0 && d.rp_id !== t.hostname || En(s) !== i.oldRootSha256) && W("old rotation root mismatch"), {
      context: i,
      wrapMeta: s,
      ...o !== void 0 ? { existingProviderId: o } : {},
      ...a !== void 0 ? { uiContext: a } : {}
    };
  });
}
function _x(e) {
  return Kr(() => {
    const t = st(
      e,
      ["rotationId", "serverNonce", "vaultUserHandle", "authzRegistrationOptions"],
      ["records", "existingProviderId", "uiContext"]
    ), n = le(t.rotationId, 128, Ji), r = le(t.serverNonce, 128, Ji), i = le(t.vaultUserHandle, 88);
    mh(i);
    const o = Qi(Ii(t.authzRegistrationOptions, Dt)), a = Pl(t.existingProviderId), s = bh(t.uiContext), c = t.records !== void 0 ? Cl(Ii(t.records, wx)) : void 0;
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
function Eh(e, t, n = Date.now()) {
  return Kr(() => {
    const r = st(e, ["context", "stagedNewWrapMeta", "sampleRecord"], ["uiContext"]), i = xx(r.context, t, fx, n);
    i.mode === void 0 && Object.hasOwn(r, "uiContext") && W("uiContext is not valid on legacy rotation");
    const o = bh(r.uiContext), a = i.mode, s = le(r.stagedNewWrapMeta, Dt), c = a === "add" ? 2 : 1, d = a === void 0 ? 1 : 2, l = Ne(er(s)), u = a === void 0 || a === "replace" && l.copies.length === 1, f = is(s, !0, { minCopies: c, maxCopies: d, requireEncodedHandle: u });
    if ((f.rp_id !== t.hostname || En(s) !== i.newRootSha256) && W("staged rotation root mismatch"), a === "add" ? f.copies[1].credential_id !== i.factor.credentialId && W("staged add root second copy does not match verification factor") : a === "replace" ? f.copies.some((b) => b.credential_id === i.factor.credentialId) || W("staged replace root does not contain verification factor") : f.copies[0].credential_id !== i.factor.credentialId && W("staged rotation root mismatch"), i.protectedCount === 0)
      return r.sampleRecord !== null && W("sampleRecord must be null when protectedCount is 0"), { context: i, stagedNewWrapMeta: s, sampleRecord: null, ...o !== void 0 ? { uiContext: o } : {} };
    r.sampleRecord === null && W("sampleRecord is required when protectedCount > 0");
    const p = sR(r.sampleRecord), y = er(p.wrap_meta), w = Ut(p);
    Ge(w.sealed.dek_nonce, 12), Ge(w.sealed.wrapped_dek, 48);
    const g = En(w.vmkWrapMeta);
    if (a === "replace") {
      let b;
      g === i.newRootSha256 ? b = is(w.vmkWrapMeta, !1, {
        minCopies: 1,
        maxCopies: 2,
        requireEncodedHandle: f.copies.length === 1
      }) : g === i.oldRootSha256 ? (b = Ne(er(w.vmkWrapMeta)), xh(b, !1, { minCopies: 1, maxCopies: 2 }), b.copies.some((v) => {
        const x = kh(v);
        return x !== null && x.credential_id === i.factor.credentialId;
      }) && W("invalid replace rotation sample or root transition")) : W("invalid replace rotation sample or root transition"), (b.rp_id && b.rp_id !== t.hostname || b.root_meta && !f.root_meta || se(y.record_meta) !== se(w.recordMetadata)) && W("invalid replace rotation sample or root transition");
    } else {
      const b = is(w.vmkWrapMeta, !1, { minCopies: 1, maxCopies: a === void 0 ? 1 : 2 });
      a === "add" ? (g !== i.oldRootSha256 || b.copies.length !== 1 || b.rp_id && b.rp_id !== t.hostname || b.root_meta && !f.root_meta || b.copies[0].credential_id !== f.copies[0].credential_id || b.copies[0].credential_id === i.factor.credentialId || se(y.record_meta) !== se(w.recordMetadata)) && W("invalid add rotation sample or root transition") : (g !== i.oldRootSha256 || b.rp_id && b.rp_id !== t.hostname || b.root_meta && !f.root_meta || b.copies[0].credential_id === i.factor.credentialId || se(y.record_meta) !== se(w.recordMetadata)) && W("invalid rotation sample or root transition");
    }
    return { context: i, stagedNewWrapMeta: s, sampleRecord: p, ...o !== void 0 ? { uiContext: o } : {} };
  });
}
function Sx(e) {
  return Kr(() => {
    const t = st(e, ["rotationId", "records"], ["sampleRecord", "vaultUserHandle"]), n = le(t.rotationId, 128, Ji), r = Cl(Ii(t.records, wx)), i = t.sampleRecord === void 0 || t.sampleRecord === null ? t.sampleRecord : cR(t.sampleRecord), o = t.vaultUserHandle !== void 0 ? le(t.vaultUserHandle, 256) : void 0;
    return {
      rotationId: n,
      records: r,
      ...i !== void 0 ? { sampleRecord: i } : {},
      ...o !== void 0 ? { vaultUserHandle: o } : {}
    };
  });
}
function Ax(e) {
  return globalThis.location ?? { hostname: e.rpId, origin: e.origin };
}
function Ex(e, t, n) {
  try {
    const r = Ii(e, Dt * 4);
    st(r, ["type", "id", "rawId", "response"]);
    const i = st(r.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"]), o = er(new TextDecoder("utf-8", { fatal: !0 }).decode(Ge(i.clientDataJSON, 1, Dt))), a = t.purpose === Gd ? kx(t) : Cf(t), s = Ge(i.authenticatorData, 37, Dt);
    return (r.type !== "public-key" || r.rawId !== n || r.id !== _g(Ge(n, 1, 1023)) || o.type !== "webauthn.get" || o.origin !== t.origin || o.challenge !== _g(a) || (s[32] & 5) !== 5 || !oe(s.subarray(0, 32), ue(ar.encode(t.rpId)))) && W("rotation assertion binding mismatch"), Ge(i.signature, 1, Dt), i.userHandle !== null && Ge(i.userHandle, 1, 64), r;
  } catch {
    throw new h("authorization_result_invalid", "invalid passkey rotation assertion");
  }
}
async function Ix(e, t, n) {
  const r = e.daemonSignature;
  try {
    const i = await or(t, n);
    if (!i && !r) return null;
    if (i && r && wv({
      rootMetadata: oR(i),
      keyId: r.keyId,
      signature: r.value,
      message: XO + _h(e)
    })) return i;
  } catch {
  }
  throw new h("context_signature_invalid", "rotation daemon signature is invalid");
}
let be = null, ha = 0;
function dR() {
  return ha;
}
function Zs(e) {
  const t = e.pendingCandidate;
  t && (e.pendingCandidate = null, t.prfOutput.fill(0), t.prfSalt.fill(0));
}
function os(e, t) {
  e.madePasskey = !0;
  try {
    const n = G(t);
    if (n.length === 0 || e.rejectedCredentialIds.some((r) => oe(r, n))) return;
    e.rejectedCredentialIds.push(n);
  } catch {
  }
}
function ln(e, t, n = "authorization_cancelled") {
  const r = e.madePasskey || e.rejectedCredentialIds.length > 0 || e.pendingCandidate !== null;
  be === e && (be = null), clearTimeout(e.timer), e.activeCreateAttemptId = null, Zs(e), e.oldVmk?.fill(0), e.oldVmk = null, e.authorizingPrfOutput?.fill(0), e.authorizingPrfOutput = null, e.oldPrfSalt?.fill(0), e.oldPrfSalt = null;
  for (const i of e.rejectedCredentialIds) i.fill(0);
  e.rejectedCredentialIds = [], e.controller.abort(
    n === "passkey_rotate_expired" ? new h("passkey_rotate_expired", t, !0, void 0, { madePasskey: r }) : new h(n, t, !0)
  );
}
function Ih(e = "passkey rotation cancelled") {
  ++ha, be && ln(be, e);
}
gl(() => Ih("vault lifecycle reset"));
function qo() {
  return be !== null;
}
function pt(e, t = Date.now()) {
  if (be !== e || e.controller.signal.aborted)
    throw new h("authorization_cancelled", "passkey rotation cancelled", !0);
  if (!Number.isFinite(t) || t >= e.expiresAtMs)
    throw ln(e, "passkey rotation expired", "passkey_rotate_expired"), new h("context_expired", "passkey rotation expired", !0);
}
function Ph(e, t, n = Date.now()) {
  if (pt(e, n), e.phase !== "creating" || e.activeCreateAttemptId !== t)
    throw new h("authorization_cancelled", "passkey creation attempt was superseded", !0);
}
function wo(e, t) {
  const n = be;
  if (!n || n.rotationId !== e || n.phase !== "authorized")
    throw new h("rotation_session_invalid", "no matching authorized rotation", !0);
  return pt(n, t), n;
}
function Ch(e) {
  return wo(e).controller.signal;
}
function Su(e, t = Date.now()) {
  if (be && be.rotationId === e && be.phase === "creating")
    throw new gi();
  const n = wo(e, t), r = (n.mode === "add" || n.mode === "replace" && n.oldCopyCount === 2) && n.oldPrfSalt ? ee(n.oldPrfSalt) : void 0;
  return {
    ...n.mode !== void 0 ? { mode: n.mode } : {},
    oldCopyCount: n.oldCopyCount,
    existingProviderId: n.existingProviderId,
    vaultHost: n.vaultHost,
    expiresAtMs: n.expiresAtMs,
    ...r !== void 0 ? { prfSalt: r } : {},
    retriesRemaining: Math.max(0, Qn - n.createAttemptCount),
    rejectedCredentialIds: n.rejectedCredentialIds.map((i) => new Uint8Array(i))
  };
}
function Uc(e) {
  return !be || be.rotationId !== e ? !1 : be.madePasskey || be.rejectedCredentialIds.length > 0 || be.pendingCandidate !== null;
}
function lR(e) {
  !be || be.rotationId !== e || (be.madePasskey = !0);
}
function eo(e, t) {
  const n = Kr(() => mh(t)), r = e.oldVaultUserHandle;
  let i;
  if (r)
    try {
      i = G(r);
    } catch {
    }
  if (r && (r === t || oe(ar.encode(r), n)) || i && oe(i, n) || e.oldUserId && oe(G(e.oldUserId), n))
    throw new h("rotation_user_handle_reused", "replacement requires a distinct user handle");
}
function uR(e) {
  const t = le(e, 1368, /^[A-Za-z0-9+/_-]+={0,2}$/);
  /[+/]/.test(t) && /[-_]/.test(t) && W("mixed excludeCredentials id alphabets");
  const n = G(t), r = t.replace(/-/g, "+").replace(/_/g, "/"), i = ee(n);
  return (!n.length || n.length > 1023 || r !== i && r !== i.replace(/=+$/, "")) && W("invalid excludeCredentials id encoding"), n;
}
function td(e, t) {
  if (be && be.rotationId === e.rotationId && be.phase === "creating")
    throw new gi();
  const n = wo(e.rotationId, t);
  n.mode === void 0 && (e.records !== void 0 || e.existingProviderId !== void 0) && W("legacy rotation does not accept records or existingProviderId"), n.mode !== "replace" && e.records !== void 0 && W("records are only accepted in replace mode"), n.existingProviderId !== null && e.existingProviderId !== void 0 && e.existingProviderId !== n.existingProviderId && W("existingProviderId mismatch between authorize and create"), (n.mode === "add" || n.mode === "replace" && n.oldCopyCount === 2) && n.oldVaultUserHandle || eo(n, e.vaultUserHandle);
  const i = e.authzRegistrationOptions, o = Object.hasOwn(i, "webauthn") ? Qi(i.webauthn) : i;
  if (eo(n, le(Qi(o.user).id, 88)), n.mode === "add" || n.mode === "replace" && n.oldCopyCount === 2) {
    const a = o.excludeCredentials;
    (!Array.isArray(a) || a.length !== 1) && W("excludeCredentials must contain strictly the single surviving/existing credential");
    const s = Qi(a[0]);
    s.type !== "public-key" && W("excludeCredentials entry must have type public-key");
    const c = Kr(() => uR(s.id)), d = G(n.oldCredentialId);
    oe(c, d) || W("excludeCredentials id must match the surviving/existing credential");
  } else if (n.mode === "replace" && n.oldCopyCount === 1) {
    const a = o.excludeCredentials;
    a !== void 0 && (!Array.isArray(a) || a.length !== 0) && W("1-key replace must not exclude existing credentials");
  }
}
function Sg(e, t = Date.now()) {
  if (be && be.rotationId === e.rotationId && be.phase === "creating")
    throw new gi();
  const n = wo(e.rotationId, t);
  if (n.pendingCandidate && (os(n, n.pendingCandidate.credentialId), Zs(n)), td(e, t), n.createAttemptCount >= Qn)
    throw ln(n, "passkey rotation max retries reached", "passkey_rotate_expired"), new h("passkey_rotate_retries_exhausted", "maximum passkey creation attempts reached");
  return n.phase = "creating", n.createAttemptCount += 1, n.lastAttemptId += 1, n.activeCreateAttemptId = n.lastAttemptId, {
    attemptId: n.lastAttemptId,
    retriesRemaining: Qn - n.createAttemptCount,
    rejectedCredentialIds: n.rejectedCredentialIds.map((r) => new Uint8Array(r))
  };
}
function fR(e) {
  const t = e.now ?? Date.now(), n = be;
  if (!n || n.rotationId !== e.rotationId || n.phase !== "creating" || n.activeCreateAttemptId !== e.attemptId)
    throw new h("rotation_session_invalid", "no matching in-progress rotation create attempt", !0);
  pt(n, t), e.code !== "passkey_same_store_blocked" && e.rejectedCredentialId && os(n, e.rejectedCredentialId);
  const r = n.madePasskey || n.rejectedCredentialIds.length > 0 || n.pendingCandidate !== null, i = Math.max(0, Qn - n.createAttemptCount);
  return Wo(e.code) && i > 0 ? (n.phase = "authorized", n.activeCreateAttemptId = null, {
    keptAlive: !0,
    attemptId: e.attemptId,
    retriesRemaining: i,
    rejectedCredentialIds: n.rejectedCredentialIds.map((o) => new Uint8Array(o)),
    restartRequired: !1,
    madePasskey: r
  }) : (ln(
    n,
    Wo(e.code) ? "passkey creation retry limit reached" : "passkey rotation create failed",
    Wo(e.code) ? "passkey_rotate_expired" : "authorization_cancelled"
  ), {
    keptAlive: !1,
    attemptId: e.attemptId,
    retriesRemaining: 0,
    rejectedCredentialIds: [],
    restartRequired: !1,
    madePasskey: r
  });
}
function Px(e, t = Date.now()) {
  const n = be;
  !n || n.rotationId !== e || (Zs(n), n.lastAttemptId += 1, n.activeCreateAttemptId = null, n.phase === "creating" && (pt(n, t), n.phase = "authorized"));
}
async function pR(e) {
  if (e.expectedGeneration !== void 0 && e.expectedGeneration !== ha)
    throw new h("authorization_cancelled", "passkey rotation cancelled", !0);
  const t = e.now ?? Date.now(), { context: n, wrapMeta: r, existingProviderId: i } = Ah(
    {
      context: e.context,
      wrapMeta: e.wrapMeta,
      ...e.existingProviderId !== void 0 ? { existingProviderId: e.existingProviderId } : {}
    },
    Ax(e.context),
    t
  ), o = Ne(er(r)), a = o.copies.length;
  let s, c = 0, d, l;
  if (n.mode === "replace" && a === 2) {
    const b = n.factors[0].credentialId, v = bx(r, b);
    s = v.meta, c = v.authorizingCopyIndex, d = v.authorizingCopy, l = v.discardedTargetCredentialId;
  } else
    s = o, d = vh(s.copies[0]).copy;
  const u = d.credential_id, f = Ex(e.assertion, n, u), p = n.mode === "add" || n.mode === "replace" && a === 2, y = {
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
    oldPrfSalt: p ? G(d.prf_salt) : null,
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
    expiresAtMs: Math.min(t + px, Date.parse(n.expiresAt))
  }, w = new Uint8Array(e.prfOutput), g = be;
  ++ha, be = y, g && ln(g, "rotation superseded");
  try {
    pt(y, e.now), y.timer = setTimeout(
      () => ln(y, "passkey rotation expired", "passkey_rotate_expired"),
      y.expiresAtMs - (e.now ?? Date.now())
    );
    let b;
    if (a === 2) {
      const v = await ms(r, {
        kind: "passkey",
        prfOutput: w,
        prfSalt: e.prfSalt,
        ...ki(f)
      }), x = kh(o.copies[v.copyIndex]);
      if ((!x || x.credential_id !== u) && (v.vmk.fill(0), W("authenticated passkey copy does not match authorizing factor")), y.authorizingCopyIndex = v.copyIndex, y.authorizingCopy = { ...x }, y.authorizingCopyNonce = x.nonce, p && (y.oldPrfSalt?.fill(0), y.oldPrfSalt = G(x.prf_salt)), n.mode === "replace") {
        const m = mx(o.copies[1 - v.copyIndex]);
        y.discardedTargetCredentialId = m && !co(m, u) ? m : void 0;
      }
      b = v.vmk;
    } else
      b = await Wn(r, {
        kind: "passkey",
        prfOutput: w,
        prfSalt: e.prfSalt,
        ...ki(f)
      });
    return y.oldVmk = b, pt(y, e.now), y.existingRootMeta = await Ix(n, r, b), pt(y, e.now), y.phase = "authorized", { rotationId: n.rotationId, challengeId: n.challengeId, assertion: f };
  } catch (b) {
    throw ln(y, "rotation authorization failed"), b;
  } finally {
    w.fill(0);
  }
}
async function Cx(e, t, n, r, i, o) {
  if (r.protectedCount === 0)
    return e.length !== 0 && W("records must be empty when protectedCount is 0"), { rewrappedRecords: [], rewrappedDigest: hx };
  e.length < r.protectedCount && W("rotation records count is smaller than protectedCount");
  const a = [];
  for (const d of e) {
    const l = Zd(d.name, d.field), u = Kn(l, d.record_meta ?? void 0), f = await TE(
      { dek_nonce: d.dek_nonce, wrapped_dek: d.wrapped_dek },
      t,
      n,
      u
    );
    o ? o() : pt(r, i), a.push({
      record_key: d.record_key,
      name: d.name,
      field: d.field,
      dek_nonce: f.dek_nonce,
      wrapped_dek: f.wrapped_dek
    });
  }
  const s = vx(a), c = aR(s);
  return { rewrappedRecords: s, rewrappedDigest: c };
}
function hR(e, t) {
  const n = "credential" in e && e.credential ? e.credential : e;
  if (typeof n.rawId != "string" || !co(n.rawId, t))
    throw new h("authorization_result_invalid", "registration rawId does not match created credentialId");
  return qO(e);
}
async function Tx(e) {
  const { session: t, attemptId: n, rotationId: r, serverNonce: i, vaultUserHandle: o, rpId: a, credentialId: s, prfOutput: c, prfSalt: d, provider: l, now: u } = e, f = () => Ph(t, n, u), p = t.oldVmk;
  let y, w, g;
  try {
    if (t.mode === "add") {
      if (e.records !== void 0 && W("add mode does not accept records"), (!t.oldPrfSalt || !t.authorizingPrfOutput || t.oldCopyCount !== 1) && W("add session state is incomplete"), (d.length !== 32 || !oe(d, t.oldPrfSalt)) && W("add passkey must use the existing shared prf_salt"), oe(c, t.authorizingPrfOutput))
        throw new h("passkey_same_store", "second passkey returned identical PRF output");
      const T = { ...t.authorizingCopy }, F = G(T.nonce), q = await Ga(
        p,
        { kind: "passkey", prfOutput: c, prfSalt: t.oldPrfSalt, credentialId: s },
        { forbiddenNonces: [F] }
      );
      f();
      const I = JSON.stringify({ v: 1, copies: [T, q] }), E = t.oldVaultUserHandle ?? o;
      t.oldVaultUserHandle || eo(t, E);
      let _ = bs(I, { rpId: a, vaultUserHandle: E });
      if (t.existingRootMeta) {
        const C = await ta(p, t.existingRootMeta, _, {
          forbiddenNonces: t.oldRootMetaNonce ? [G(t.oldRootMetaNonce)] : void 0
        });
        f(), _ = na(_, C);
        const z = await or(_, p);
        f(), se(z) !== se(t.existingRootMeta) && W("add metadata did not authenticate");
      }
      y = await Wn(_, {
        kind: "passkey",
        prfOutput: t.authorizingPrfOutput,
        prfSalt: t.oldPrfSalt,
        credentialId: T.credential_id
      }), f(), oe(y, p) || W("existing copy VMK self-test failed"), y.fill(0), y = void 0, w = await Wn(_, {
        kind: "passkey",
        prfOutput: c,
        prfSalt: t.oldPrfSalt,
        credentialId: s
      }), f(), oe(w, p) || W("new copy VMK self-test failed"), w.fill(0), w = void 0, En(_) === En(t.oldWrapMeta) && W("add rotation did not produce a new root");
      const S = await Yd(p, { rotationId: r, serverNonce: i, newWrapMeta: _, mode: "add" });
      return f(), {
        rotationId: r,
        newWrapMeta: _,
        tag1: S,
        provider: l
      };
    }
    const b = e.records !== void 0 ? Cl(e.records) : [];
    g = gs(), oe(g, p) && (g.fill(0), g = gs()), oe(g, p) && W("fresh VMK collided with old VMK");
    const v = t.oldCopyCount === 2;
    let x, m;
    if (v) {
      if ((!t.oldPrfSalt || !t.authorizingPrfOutput) && W("2-key replace session state is incomplete"), (d.length !== 32 || !oe(d, t.oldPrfSalt)) && W("2-key replace must keep the existing shared prf_salt"), oe(c, t.authorizingPrfOutput))
        throw new h("passkey_same_store", "replacement passkey returned identical PRF output to surviving passkey");
      const T = G(t.authorizingCopyNonce), F = await Ga(
        g,
        {
          kind: "passkey",
          prfOutput: t.authorizingPrfOutput,
          prfSalt: t.oldPrfSalt,
          credentialId: t.oldCredentialId
        },
        { forbiddenNonces: [T] }
      );
      f();
      const q = G(F.nonce);
      oe(q, T) && W("surviving copy nonce did not change during VMK renewal");
      const I = await Ga(
        g,
        { kind: "passkey", prfOutput: c, prfSalt: t.oldPrfSalt, credentialId: s },
        { forbiddenNonces: [T, q] }
      );
      f(), x = JSON.stringify({ v: 1, copies: [F, I] }), m = t.oldVaultUserHandle ?? o, t.oldVaultUserHandle || eo(t, m);
    } else {
      eo(t, o);
      const T = G(t.authorizingCopy.prf_salt);
      (d.length !== 32 || oe(d, T)) && W("1-key replace requires a fresh 32-byte prf_salt"), x = await gp(g, [{ kind: "passkey", prfOutput: c, prfSalt: d, credentialId: s }]), f(), m = o;
    }
    let k = bs(x, { rpId: a, vaultUserHandle: m });
    if (t.existingRootMeta) {
      const T = await ta(g, t.existingRootMeta, k, {
        forbiddenNonces: t.oldRootMetaNonce ? [G(t.oldRootMetaNonce)] : void 0
      });
      f(), k = na(k, T);
      const F = await or(k, g);
      f(), se(F) !== se(t.existingRootMeta) && W("replacement metadata did not authenticate");
    }
    v && (y = await Wn(k, {
      kind: "passkey",
      prfOutput: t.authorizingPrfOutput,
      prfSalt: t.oldPrfSalt,
      credentialId: t.oldCredentialId
    }), f(), oe(y, g) || W("surviving copy VMK_new self-test failed"), y.fill(0), y = void 0), w = await Wn(k, {
      kind: "passkey",
      prfOutput: c,
      prfSalt: v ? t.oldPrfSalt : d,
      credentialId: s
    }), f(), oe(w, g) || W("new copy VMK_new self-test failed"), w.fill(0), w = void 0, En(k) === En(t.oldWrapMeta) && W("replace rotation did not produce a new root");
    const { rewrappedRecords: O, rewrappedDigest: B } = await Cx(
      b,
      p,
      g,
      t,
      u,
      f
    ), K = await Yd(g, {
      rotationId: r,
      serverNonce: i,
      newWrapMeta: k,
      mode: "replace",
      rewrappedDigest: B
    });
    return f(), {
      rotationId: r,
      newWrapMeta: k,
      rewrappedRecords: O,
      rewrappedDigest: B,
      tag1: K,
      provider: l
    };
  } finally {
    g?.fill(0), y?.fill(0), w?.fill(0);
  }
}
async function Ag(e) {
  const { rotationId: t, serverNonce: n, vaultUserHandle: r, rpId: i, prfOutput: o, prfSalt: a, now: s } = e, c = e.claimedAttemptId === void 0 && be?.phase === "authorized" ? be : null;
  let d = null, l = 0, u = !1, f = !1, p;
  try {
    if (e.claimedAttemptId !== void 0) {
      const k = be;
      if (!k || k.rotationId !== t || k.phase !== "creating" || k.activeCreateAttemptId !== e.claimedAttemptId)
        throw new h("rotation_session_invalid", "no matching in-progress rotation create attempt", !0);
      pt(k, s), d = k, l = e.claimedAttemptId;
    } else {
      if (be && be.rotationId === t && be.phase === "creating")
        throw new gi();
      const k = wo(t, s);
      if (k.pendingCandidate && (os(k, k.pendingCandidate.credentialId), Zs(k)), k.createAttemptCount >= Qn)
        throw ln(k, "passkey rotation max retries reached", "passkey_rotate_expired"), new h("passkey_rotate_retries_exhausted", "maximum passkey creation attempts reached");
      k.phase = "creating", k.createAttemptCount += 1, k.lastAttemptId += 1, k.activeCreateAttemptId = k.lastAttemptId, d = k, l = k.lastAttemptId;
    }
    const y = () => Ph(d, l, s), w = d.oldVmk;
    le(n, 128, Ji);
    const g = e.createdCredential.credentialId;
    Kr(() => Ge(g, 1, 1023)), i !== d.rpId && W("replacement RP mismatch"), (co(d.oldCredentialId, g) || d.discardedTargetCredentialId !== void 0 && co(d.discardedTargetCredentialId, g)) && W("replacement credential matches an existing credential"), d.existingProviderId !== null && e.existingProviderId !== void 0 && e.existingProviderId !== d.existingProviderId && W("existingProviderId mismatch between authorize and create");
    const b = e.existingProviderId ?? d.existingProviderId;
    if (d.mode === void 0) {
      (e.records !== void 0 || e.existingProviderId !== void 0) && W("legacy rotation does not accept records or existingProviderId"), eo(d, r);
      const k = d.existingRootMeta, O = { kind: "passkey", prfOutput: o, prfSalt: a, credentialId: g }, B = await gp(w, [O]);
      y();
      let K = bs(B, { rpId: i, vaultUserHandle: r });
      if (k) {
        const F = await ta(w, k, K, {
          forbiddenNonces: d.oldRootMetaNonce ? [G(d.oldRootMetaNonce)] : void 0
        });
        y(), K = na(K, F);
        const q = await or(K, w);
        y(), se(q) !== se(k) && W("replacement metadata did not authenticate");
      }
      p = await Wn(K, O), y(), oe(p, w) || W("replacement VMK did not authenticate"), p.fill(0), p = void 0;
      const T = await Yd(w, { rotationId: t, serverNonce: n, newWrapMeta: K });
      return y(), { rotationId: t, newWrapMeta: K, tag1: T };
    }
    if (!e.createdRegistration)
      throw new h("authorization_result_invalid", "createdRegistration is required for explicit passkey rotation");
    const v = d.mode === "add" || d.mode === "replace" && d.oldCopyCount === 2;
    d.mode === "add" ? (e.records !== void 0 && W("add mode does not accept records"), (!d.oldPrfSalt || !d.authorizingPrfOutput || d.oldCopyCount !== 1) && W("add session state is incomplete"), (a.length !== 32 || !oe(a, d.oldPrfSalt)) && W("add passkey must use the existing shared prf_salt")) : v && ((!d.oldPrfSalt || !d.authorizingPrfOutput) && W("2-key replace session state is incomplete"), (a.length !== 32 || !oe(a, d.oldPrfSalt)) && W("2-key replace must keep the existing shared prf_salt"));
    const x = hR(e.createdRegistration, g);
    let m = x;
    if (v) {
      if (oe(o, d.authorizingPrfOutput))
        throw os(d, g), d.createAttemptCount < Qn && (d.phase = "authorized", d.activeCreateAttemptId = null, u = !0), new h("passkey_same_store", "second passkey returned identical PRF output");
      try {
        m = GO(b, x, {
          allowLegacyAppleConfirm: !1
        });
      } catch (k) {
        throw k instanceof h && k.code === "passkey_legacy_apple_unconfirmed" ? (y(), d.madePasskey = !0, d.pendingCandidate = {
          attemptId: l,
          rotationId: t,
          serverNonce: n,
          vaultUserHandle: r,
          rpId: i,
          credentialId: g,
          registration: e.createdRegistration,
          prfOutput: o,
          prfSalt: new Uint8Array(a),
          ...e.records !== void 0 ? { records: Cl(e.records) } : {},
          provider: x
        }, d.phase = "authorized", d.activeCreateAttemptId = null, u = !0, f = !0, new yx(l)) : (k instanceof h && (k.code === "passkey_same_store_apple" || k.code === "passkey_same_store") && (os(d, g), d.createAttemptCount < Qn && (d.phase = "authorized", d.activeCreateAttemptId = null, u = !0)), k);
      }
    }
    return await Tx({
      session: d,
      attemptId: l,
      rotationId: t,
      serverNonce: n,
      vaultUserHandle: r,
      rpId: i,
      credentialId: g,
      prfOutput: o,
      prfSalt: a,
      ...e.records !== void 0 ? { records: e.records } : {},
      provider: m,
      now: s
    });
  } finally {
    d !== null && d.activeCreateAttemptId === l && !u ? ln(d, "rotation creation finished") : d === null && c && !u && ln(c, "rotation creation finished"), p?.fill(0), f || o.fill(0);
  }
}
async function yR(e) {
  const t = e.now ?? Date.now();
  if (be && be.rotationId === e.rotationId && be.phase === "creating")
    throw new gi();
  const n = wo(e.rotationId, t), r = n.pendingCandidate;
  if (!r || r.attemptId !== e.attemptId)
    return null;
  n.pendingCandidate = null, n.phase = "creating", n.lastAttemptId += 1;
  const i = n.lastAttemptId;
  n.activeCreateAttemptId = i;
  try {
    return Ph(n, i, t), (co(n.oldCredentialId, r.credentialId) || n.discardedTargetCredentialId !== void 0 && co(n.discardedTargetCredentialId, r.credentialId)) && W("replacement credential matches an existing credential"), {
      ...await Tx({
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
    r.prfOutput.fill(0), r.prfSalt.fill(0), n.activeCreateAttemptId === i && ln(n, "legacy apple confirmation finished");
  }
}
async function wR(e) {
  const t = be?.phase === "authorized" ? be : null;
  let n, r, i;
  try {
    const o = Sx({
      rotationId: e.rotationId,
      records: e.records,
      ...e.sampleRecord !== void 0 ? { sampleRecord: e.sampleRecord } : {},
      ...e.vaultUserHandle !== void 0 ? { vaultUserHandle: e.vaultUserHandle } : {}
    }), a = wo(o.rotationId, e.now);
    if (Zs(a), a.mode !== "replace" || a.oldCopyCount !== 2 || !a.authorizingPrfOutput || !a.oldPrfSalt)
      throw new h("rotation_session_invalid", "revoke requires an authorized 2-key replace session");
    a.phase = "revoking";
    const s = a.oldVmk;
    a.protectedCount === 0 ? o.sampleRecord !== void 0 && o.sampleRecord !== null && W("sampleRecord must be null when protectedCount is 0") : o.sampleRecord || W("sampleRecord is required for revoke self-test when protectedCount > 0"), n = gs(), oe(n, s) && (n.fill(0), n = gs()), oe(n, s) && W("fresh VMK collided with old VMK");
    const c = G(a.authorizingCopyNonce), d = await Ga(
      n,
      {
        kind: "passkey",
        prfOutput: a.authorizingPrfOutput,
        prfSalt: a.oldPrfSalt,
        credentialId: a.oldCredentialId
      },
      { forbiddenNonces: [c] }
    );
    pt(a, e.now), oe(G(d.nonce), c) && W("surviving copy nonce did not change during revoke VMK renewal");
    const l = JSON.stringify({ v: 1, copies: [d] }), u = a.oldVaultUserHandle ?? o.vaultUserHandle;
    let f = u ? bs(l, { rpId: a.rpId, vaultUserHandle: u }) : JSON.stringify({ ...Ne(l), rp_id: a.rpId });
    const p = a.oldRootMetaNonce ? G(a.oldRootMetaNonce) : void 0;
    let y, w;
    if (a.existingRootMeta) {
      y = await ta(n, a.existingRootMeta, f, {
        forbiddenNonces: p ? [p] : void 0
      }), pt(a, e.now), f = na(f, y);
      const x = await or(f, n);
      pt(a, e.now), se(x) !== se(a.existingRootMeta) && W("revoke metadata did not authenticate");
      const m = {
        v: 1,
        copies: [{ ...a.authorizingCopy }],
        ...a.oldRpId !== void 0 ? { rp_id: a.oldRpId } : {},
        ...a.oldVaultUserHandle !== void 0 ? { vault_user_handle: a.oldVaultUserHandle } : {}
      }, k = [
        ...p ? [p] : [],
        G(y.nonce),
        ...o.records.map((K) => G(K.dek_nonce))
      ];
      w = await ta(s, a.existingRootMeta, m, {
        forbiddenNonces: k
      }), pt(a, e.now);
      const O = na(JSON.stringify(m), w);
      r = await Wn(O, {
        kind: "passkey",
        prfOutput: a.authorizingPrfOutput,
        prfSalt: a.oldPrfSalt,
        credentialId: a.oldCredentialId
      }), pt(a, e.now), oe(r, s) || W("revoke rollback survivor copy did not unwrap old VMK");
      const B = await or(O, r);
      r.fill(0), r = void 0, pt(a, e.now), se(B) !== se(a.existingRootMeta) && W("revoke rollback metadata did not authenticate");
    }
    r = await Wn(f, {
      kind: "passkey",
      prfOutput: a.authorizingPrfOutput,
      prfSalt: a.oldPrfSalt,
      credentialId: a.oldCredentialId
    }), pt(a, e.now), oe(r, n) || W("surviving copy revoke VMK_new self-test failed"), r.fill(0), r = void 0, En(f) === En(a.oldWrapMeta) && W("revoke did not produce a new root");
    const { rewrappedRecords: g, rewrappedDigest: b } = await Cx(
      o.records,
      s,
      n,
      a,
      e.now
    );
    if (a.protectedCount > 0 && o.sampleRecord) {
      const x = o.sampleRecord, m = Ut(x);
      En(m.vmkWrapMeta) !== En(a.oldWrapMeta) && W("revoke sampleRecord does not match old root");
      let k;
      x.record_key !== void 0 ? k = o.records.find((K) => K.record_key === x.record_key) : k = o.records.find(
        (K) => Zd(K.name, K.field) === x.name && K.dek_nonce === m.sealed.dek_nonce && K.wrapped_dek === m.sealed.wrapped_dek
      ), k || W("revoke sampleRecord does not match any rewrapped record"), (k.dek_nonce !== m.sealed.dek_nonce || k.wrapped_dek !== m.sealed.wrapped_dek || Zd(k.name, k.field) !== x.name) && W("revoke sampleRecord metadata mismatch");
      const O = g.find((K) => K.record_key === k.record_key);
      O || W("revoke rewrapped record missing for sampleRecord");
      const B = Kn(x.name, m.recordMetadata);
      i = await sn(
        {
          ciphertext: x.ciphertext,
          nonce: x.nonce,
          dek_nonce: O.dek_nonce,
          wrapped_dek: O.wrapped_dek
        },
        n,
        B
      ), pt(a, e.now), i.fill(0), i = void 0;
    }
    const { rollbackClearCommitment: v } = await PE(n, f);
    return pt(a, e.now), {
      rotation_id: a.rotationId,
      new_wrap_meta: f,
      rewrapped_records: g,
      rewrapped_digest: b,
      rollback_clear_commitment: v,
      ...w ? { rollback_root_meta: w } : {}
    };
  } finally {
    t && ln(t, "rotation revoke finished"), i?.fill(0), r?.fill(0), n?.fill(0);
  }
}
async function gR(e) {
  if (qo())
    throw new h("rotation_fresh_sandbox_required", "verify in a fresh sandbox");
  const t = ha, { context: n, stagedNewWrapMeta: r, sampleRecord: i } = Eh({
    context: e.context,
    stagedNewWrapMeta: e.stagedNewWrapMeta,
    sampleRecord: e.sampleRecord
  }, Ax(e.context), e.now), o = Ex(e.assertion, n, n.factor.credentialId), a = () => {
    if (t !== ha) throw new h("authorization_cancelled", "rotation verification cancelled", !0);
    Sh(Date.parse(n.expiresAt), e.now);
  }, s = new Uint8Array(e.prfOutput);
  let c, d;
  try {
    if (c = await Wn(r, { kind: "passkey", prfOutput: s, prfSalt: e.prfSalt, ...ki(o) }), a(), await Ix(n, r, c), a(), i !== null) {
      const g = Ut(i), b = Kn(i.name, g.recordMetadata);
      if (n.mode === "replace") {
        d = await sn(g.sealed, c, b);
        try {
          a();
        } finally {
          d.fill(0), d = void 0;
        }
      } else {
        const v = await kp(g.sealed, c, b);
        try {
          a();
        } finally {
          v.fill(0);
        }
      }
    }
    const { rotationId: l, challengeId: u, serverNonce: f, mode: p, rewrappedDigest: y } = n, w = await Yd(c, {
      rotationId: l,
      serverNonce: f,
      newWrapMeta: r,
      ...p !== void 0 ? { mode: p } : {},
      ...y !== void 0 ? { rewrappedDigest: y } : {}
    });
    return a(), { rotationId: l, challengeId: u, assertion: o, tag2: w };
  } finally {
    d?.fill(0), c?.fill(0), s.fill(0);
  }
}
function nd(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new h("invalid_payload", "reveal material must be an object");
  return e;
}
function zc(e) {
  if (typeof e != "string" || e.length === 0) throw new h("invalid_payload", "reveal material requires nonempty strings");
  return e;
}
function Xd(e) {
  return e && typeof e == "object" && (Object.values(e).forEach(Xd), Object.freeze(e)), e;
}
function mR(e) {
  const t = { ciphertext: e.ciphertext, nonce: e.nonce, wrap_meta: e.wrap_meta };
  return yn(t), J(ue(new TextEncoder().encode(se(t))));
}
function Ox(e) {
  Mp({ context: e.context, expectedPurpose: "reveal", secret: { name: e.material.name, kind: "static" } });
  const t = e.context.release, n = t?.envelopeHash;
  if (!t || t.name !== e.material.name || !n || typeof n != "object" || Array.isArray(n))
    throw new h("invalid_reveal_binding", "reveal approval does not bind this envelope");
  const r = n;
  if (Object.keys(r).length !== 2 || r.alg !== "sha256" || typeof r.digest != "string" || !/^[0-9a-f]{64}$/.test(r.digest) || r.digest !== mR(e.material.envelope))
    throw new h("invalid_reveal_binding", "reveal approval does not bind this envelope");
}
const bR = /* @__PURE__ */ new Set(["material", "context", "fieldType"]), vR = /* @__PURE__ */ new Set(["name", "envelope", "kind"]), kR = /* @__PURE__ */ new Set(["ciphertext", "nonce", "wrap_meta"]);
function Au(e, t, n) {
  for (const r of Object.keys(e))
    if (!t.has(r)) throw new h("invalid_payload", `${n} has unknown fields`);
}
function xR(e) {
  yn(e);
  const t = nd(structuredClone(e));
  Au(t, bR, "reveal request");
  const n = nd(t.material);
  if (Au(n, vR, "reveal material"), n.kind !== void 0 && n.kind !== null && n.kind !== "static")
    throw new h("invalid_payload", "reveal material kind must be static");
  const r = nd(n.envelope);
  Au(r, kR, "reveal envelope");
  let i;
  if (t.fieldType !== void 0) {
    if (t.fieldType !== "secret" && t.fieldType !== "totp")
      throw new h("invalid_payload", "reveal fieldType must be secret or totp");
    i = t.fieldType;
  }
  const o = Xd({
    material: { name: zc(n.name), envelope: {
      ciphertext: zc(r.ciphertext),
      nonce: zc(r.nonce),
      wrap_meta: zc(r.wrap_meta)
    } },
    context: Lp(t.context),
    ...i !== void 0 ? { fieldType: i } : {}
  });
  return Ox(o), o;
}
const Tf = 128, _R = /^[A-Za-z_][A-Za-z0-9_]*$/, Rx = /^[a-z][a-z0-9_]{0,63}$/;
function SR(e) {
  const t = e.indexOf("."), n = t < 0 ? e : e.slice(0, t), r = t < 0 ? null : e.slice(t + 1);
  if (!_R.test(n) || r !== null && !Rx.test(r))
    throw new h("invalid_payload", "reveal record name is invalid");
  return { secret: n, field: r };
}
function AR(e) {
  yn(e);
  const t = nd(e), n = !Object.hasOwn(t, "items");
  if (!n) {
    for (const c of Object.keys(t))
      if (c !== "items" && c !== "defaultFieldLabel") throw new h("invalid_payload", "reveal request has unknown fields");
  }
  const r = n ? [t] : t.items;
  if (!Array.isArray(r) || r.length < 1 || r.length > Tf)
    throw new h("invalid_payload", `reveal items must hold 1 to ${Tf} fields`);
  const i = n ? void 0 : t.defaultFieldLabel;
  if (i !== void 0 && (typeof i != "string" || !Rx.test(i)))
    throw new h("invalid_payload", "reveal defaultFieldLabel is invalid");
  const o = /* @__PURE__ */ new Set();
  let a;
  const s = r.map((c) => {
    const d = xR(c), l = SR(d.material.name);
    if (a !== void 0 && l.secret !== a) throw new h("invalid_payload", "reveal items must belong to one secret");
    if (o.has(d.material.name)) throw new h("invalid_payload", "reveal items must be distinct fields");
    return a = l.secret, o.add(d.material.name), Xd({ ...d, field: l.field });
  });
  return Xd({ secret: a, items: s, ...i !== void 0 ? { defaultFieldLabel: i } : {} });
}
const Eg = 30, Ig = 6, Pg = 300, ER = 512, IR = 4096;
function PR(e) {
  const t = e.trim().toUpperCase();
  if (t === "SHA1" || t === "SHA-1") return "SHA-1";
  if (t === "SHA256" || t === "SHA-256") return "SHA-256";
  if (t === "SHA512" || t === "SHA-512") return "SHA-512";
  throw new Error("unsupported TOTP algorithm");
}
function CR(e) {
  return e >= 65 && e <= 90 ? e - 65 : e >= 97 && e <= 122 ? e - 97 : e >= 50 && e <= 55 ? e - 50 + 26 : -1;
}
function Cg(e) {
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
      const u = CR(l);
      if (u < 0) throw new Error("invalid Base32 character in TOTP secret");
      t.push(u);
    }
    if (t.length === 0) throw new Error("TOTP Base32 secret is empty");
    const r = t.length % 8;
    if (r === 1 || r === 3 || r === 6) throw new Error("invalid Base32 length");
    const i = Math.floor(t.length * 5 / 8);
    if (i === 0) throw new Error("TOTP Base32 secret decoded to zero bytes");
    if (i > ER) throw new Error("TOTP secret exceeds maximum length");
    const o = new Uint8Array(i);
    let a = 0, s = 0, c = 0;
    for (let d = 0; d < t.length; d += 1)
      s = s << 5 | t[d], c += 5, c >= 8 && (c -= 8, o[a++] = s >>> c & 255);
    return o.subarray(0, a);
  } finally {
    t.fill(0);
  }
}
function TR(e) {
  if (e.length > IR) throw new Error("TOTP seed input exceeds maximum length");
  const t = e.trim();
  if (!t) throw new Error("TOTP seed input is empty");
  if (t.slice(0, 10).toLowerCase() === "otpauth://") {
    const n = t.slice(10), r = n.indexOf("?");
    if (r < 0) throw new Error("otpauth URI is missing query parameters");
    if (n.slice(0, r).split("/")[0]?.toLowerCase() !== "totp") throw new Error("only otpauth://totp URIs are supported");
    const o = n.indexOf("#", r + 1), a = o >= 0 ? n.slice(r + 1, o) : n.slice(r + 1), s = new URLSearchParams(a), c = s.get("secret");
    if (!c) throw new Error("otpauth URI is missing secret parameter");
    const d = s.get("algorithm"), l = d && d.trim() ? PR(d) : "SHA-1", u = s.get("digits");
    let f = Ig;
    if (u !== null && u.trim() !== "") {
      const w = Number(u.trim());
      if (w !== 6 && w !== 8) throw new Error("TOTP digits must be 6 or 8");
      f = w;
    }
    const p = s.get("period");
    let y = Eg;
    if (p !== null && p.trim() !== "") {
      const w = Number(p.trim());
      if (!Number.isInteger(w) || w < 1 || w > Pg)
        throw new Error(`TOTP period must be between 1 and ${Pg} seconds`);
      y = w;
    }
    return {
      secret: Cg(c),
      algorithm: l,
      digits: f,
      period: y
    };
  }
  return {
    secret: Cg(t),
    algorithm: "SHA-1",
    digits: Ig,
    period: Eg
  };
}
function OR(e) {
  e?.secret.fill(0);
}
function RR(e) {
  const t = Math.floor(e.length / 2);
  return t > 0 ? `${e.slice(0, t)} ${e.slice(t)}` : e;
}
async function Eu(e, t) {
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
const BR = "••••••••";
function Hc(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function KR(e) {
  return Ct(async (t) => {
    const n = [], r = [], i = [];
    try {
      if (t.aborted) throw Hc(t);
      if (e.abortSignal?.aborted) throw Hc(e.abortSignal);
      const o = e.rows.length === 1, a = e.rows.length > 0 && e.rows.every((v) => v.fieldType === "totp"), s = bn(
        a ? "plaintext.totpTitle" : "plaintext.title",
        Re(e.name),
        a ? "plaintext.totpBody" : "plaintext.body"
      ), c = document.createElement("div");
      c.className = "secret-rows";
      const d = Ld();
      d.classList.add("secret-status"), d.setAttribute("role", "status");
      const l = (v) => {
        if (v === null) {
          d.textContent = "";
          return;
        }
        ae(d, v);
      }, u = e.clipboard ?? ((v) => navigator.clipboard.writeText(v)), f = [];
      let p = !1, y = !1;
      const w = /* @__PURE__ */ new Set(), g = (v) => new TextDecoder().decode(v.value);
      for (const v of e.rows) {
        const x = document.createElement("div");
        x.className = "secret-row";
        const m = v.label ?? ne("plaintext.valueLabel"), k = document.createElement("span");
        k.className = "secret-row-label", k.textContent = m;
        const O = document.createElement("div");
        if (O.className = "secret-row-actions", v.fieldType === "totp") {
          const I = document.createElement("div");
          I.className = "secret-row-totp";
          let E = null;
          try {
            E = TR(g(v)), n.push(E);
          } catch {
            E = null;
          } finally {
            v.value.fill(0);
          }
          const _ = It("plaintext.copy");
          if (_.classList.add("secondary", "secret-row-button"), _.setAttribute("aria-label", ne("plaintext.copyRow", { label: m })), E) {
            const S = E, C = document.createElement("span");
            C.className = "secret-row-totp-code";
            const z = document.createElement("span");
            z.className = "secret-row-totp-timer", I.append(C, z);
            let P = null, A = null, R = null, $ = null, L = "", Z = -1;
            i.push(() => {
              P = null, A = null, R = null, $ = null;
            });
            const j = (U) => {
              const N = Math.floor(U / S.period);
              return P && P.counter === N && U < P.expiresAtUnix ? P : A && A.counter === N && U < A.expiresAtUnix ? (P = A, A = null, P) : null;
            }, M = (U, N) => {
              if (p) return;
              U.code !== L && (L = U.code, C.textContent = RR(U.code));
              const V = Math.max(1, U.expiresAtUnix - N);
              V !== Z && (Z = V, z.textContent = ne("plaintext.totpCountdown", { seconds: V }), V <= 5 ? z.classList.add("secret-row-totp-timer-urgent") : z.classList.remove("secret-row-totp-timer-urgent"));
              const Y = U.counter + 1;
              !A && $ !== Y && ($ = Y, Eu(S, U.expiresAtUnix).then(
                (X) => {
                  p || (A = { counter: Y, code: X.code, expiresAtUnix: X.expiresAtUnix });
                },
                () => {
                  $ === Y && ($ = null);
                }
              ));
            }, D = () => {
              if (p) return;
              const U = Math.floor(Date.now() / 1e3), N = j(U);
              if (N) {
                M(N, U);
                return;
              }
              const V = Math.floor(U / S.period);
              R !== V && (R = V, Eu(S, U).then((Y) => {
                p || (P = { counter: V, code: Y.code, expiresAtUnix: Y.expiresAtUnix }, A = null, $ = null, M(P, Math.floor(Date.now() / 1e3)));
              }, () => {
                p || (R === V && (R = null), C.textContent = "", z.textContent = ne("plaintext.totpInvalid"));
              }));
            };
            D(), r.push(setInterval(D, 500));
            let H = !v.prepareCopy;
            f.push({ node: _, reset: () => {
              ae(_, "plaintext.copy"), _.setAttribute("aria-label", ne("plaintext.copyRow", { label: m }));
            } }), _.addEventListener("click", () => {
              if (p || y) return;
              y = !0, _.disabled = !0;
              const U = new AbortController();
              w.add(U);
              const N = () => {
                if (!(U.signal.aborted || p)) {
                  v.prepareCopy && (H = !1);
                  for (const Y of f) Y.reset();
                  ae(_, "plaintext.copied"), _.setAttribute("aria-label", ne("plaintext.copiedRow", { label: m })), l(null);
                }
              };
              let V;
              if (v.prepareCopy && !H)
                V = v.prepareCopy(U.signal).then(() => {
                  U.signal.aborted || p || (H = !0, l(o ? "plaintext.copyReady" : We("plaintext.copyReadyRow", { label: m })));
                });
              else {
                const Y = j(Math.floor(Date.now() / 1e3));
                Y ? V = u(Y.code).then(N) : V = Eu(S, Math.floor(Date.now() / 1e3)).then((X) => {
                  if (!(U.signal.aborted || p))
                    return u(X.code);
                }).then(N);
              }
              V.then(
                () => {
                },
                () => {
                  !U.signal.aborted && !p && l("plaintext.copyFailed");
                }
              ).finally(() => {
                w.delete(U), y = !1, p || (_.disabled = !1);
              });
            });
          } else {
            const S = document.createElement("span");
            S.className = "secret-row-totp-invalid", S.textContent = ne("plaintext.totpInvalid"), I.append(S), _.disabled = !0;
          }
          O.append(_), x.append(k, I, O), c.append(x);
          continue;
        }
        const B = document.createElement("pre");
        B.className = "secret-row-value plaintext";
        let K = o;
        const T = () => {
          if (B.textContent = "", K) {
            B.textContent = g(v), B.classList.remove("secret-row-hidden");
            return;
          }
          const I = document.createElement("span");
          I.setAttribute("aria-hidden", "true"), I.textContent = BR;
          const E = document.createElement("span");
          E.className = "secret-row-spoken", E.textContent = ne("plaintext.hiddenValue"), B.append(I, E), B.classList.add("secret-row-hidden");
        };
        if (T(), !o) {
          const I = It("plaintext.show");
          I.classList.add("secondary", "secret-row-button"), I.setAttribute("aria-label", ne("plaintext.showRow", { label: m })), I.addEventListener("click", () => {
            p || (K = !K, T(), ae(I, K ? "plaintext.hide" : "plaintext.show"), I.setAttribute("aria-label", ne(K ? "plaintext.hideRow" : "plaintext.showRow", { label: m })));
          }), O.append(I);
        }
        const F = It("plaintext.copy");
        F.classList.add("secondary", "secret-row-button"), F.setAttribute("aria-label", ne("plaintext.copyRow", { label: m }));
        let q = !v.prepareCopy;
        f.push({ node: F, reset: () => {
          ae(F, "plaintext.copy"), F.setAttribute("aria-label", ne("plaintext.copyRow", { label: m }));
        } }), F.addEventListener("click", () => {
          if (p || y) return;
          y = !0, F.disabled = !0;
          const I = new AbortController();
          w.add(I), (v.prepareCopy && !q ? v.prepareCopy(I.signal).then(() => {
            I.signal.aborted || p || (q = !0, l(o ? "plaintext.copyReady" : We("plaintext.copyReadyRow", { label: m })));
          }) : u(g(v)).then(() => {
            if (!(I.signal.aborted || p)) {
              v.prepareCopy && (q = !1);
              for (const _ of f) _.reset();
              ae(F, "plaintext.copied"), F.setAttribute("aria-label", ne("plaintext.copiedRow", { label: m })), l(null);
            }
          })).then(
            () => {
            },
            () => {
              !I.signal.aborted && !p && l("plaintext.copyFailed");
            }
          ).finally(() => {
            w.delete(I), y = !1, p || (F.disabled = !1);
          });
        }), O.append(F), x.append(k, B, O), c.append(x);
      }
      const b = It("common.done");
      ge(s.card, c), ge(s.card, d), ge(s.card, b), await new Promise((v, x) => {
        const m = (B) => {
          if (!p) {
            p = !0;
            for (const K of w) K.abort(new Error("operation-superseded"));
            t.removeEventListener("abort", k), e.abortSignal?.removeEventListener("abort", O), B();
          }
        }, k = () => m(() => x(Hc(t))), O = () => m(() => x(Hc(e.abortSignal)));
        t.addEventListener("abort", k, { once: !0 }), e.abortSignal?.addEventListener("abort", O, { once: !0 }), b.addEventListener("click", () => m(v), { once: !0 });
      });
    } finally {
      for (const o of r) clearInterval(o);
      for (const o of i) o();
      for (const o of n) OR(o);
      for (const o of e.rows) o.value.fill(0);
      xl();
    }
  });
}
function Bx(e) {
  const t = xd(e);
  if (t.v !== 1 || !Array.isArray(t.copies) || t.copies.length === 0 || ["record_meta", "dek_nonce", "wrapped_dek"].some((n) => Object.hasOwn(t, n)) || t.scheme !== void 0 && t.scheme !== "machine-aesgcm-v1") throw new Error("protected HD requires an existing base/root wrap");
  for (const n of t.copies) {
    const r = In(n);
    if (r.kind !== "passkey" || r.kdf !== "webauthn-prf-hkdf-sha256" || r.credential_id !== void 0 && (typeof r.credential_id != "string" || r.credential_id.length === 0)) throw new Error("invalid protected HD passkey copy");
    Di(r.prf_salt, [32]), Di(r.nonce, [12]), Di(r.wrapped, [48]);
  }
  return e;
}
function Tg(e) {
  const t = xd(e);
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return se(t);
}
function Kx(e, t, n) {
  const r = In(e);
  Zn(r, ["envelope", "accounts", "expectedAccount0"]);
  const i = In(r.envelope);
  if (Zn(i, ["ciphertext", "nonce", "wrap_meta"]), typeof i.ciphertext != "string" || typeof i.nonce != "string" || typeof i.wrap_meta != "string") throw new Error("invalid protected HD envelope");
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(t)) throw new Error("invalid protected HD name");
  const o = i, a = Ut(o);
  if (a.recordMetadata?.kind !== "hd-seed" || Tg(o.wrap_meta) !== Tg(n)) throw new Error("protected HD result root mismatch");
  const s = fo({ kind: "hd-seed", profile: Qo, accounts: r.accounts });
  if (se(s) !== se(a.recordMetadata)) throw new Error("protected HD result table mismatch");
  const c = In(r.expectedAccount0);
  Zn(c, ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"]);
  const d = ll(s.accounts[0]);
  if (se(c) !== se(d)) throw new Error("protected HD result account0 mismatch");
  return { envelope: { ...o }, accounts: s.accounts, expectedAccount0: d };
}
async function $R(e) {
  e.assertCurrent(), Bx(e.wrapMeta);
  const t = nv(e.words, e.passphrase);
  let n, r, i;
  try {
    const o = us(t.seed);
    e.assertCurrent();
    const a = { kind: "hd-seed", profile: Qo, accounts: o }, s = Kn(e.name, a);
    n = nE(t);
    const c = await Gi(n, e.vmk, s);
    e.assertCurrent();
    const l = { envelope: Zi(c, e.wrapMeta, s), accounts: o, expectedAccount0: ll(o[0]) };
    r = await sn(c, e.vmk, s), e.assertCurrent(), i = Qb(r);
    const u = (p, y) => p.length === y.length && p.every((w, g) => w === y[g]);
    if (!u(i.entropy, t.entropy) || !u(i.seed, t.seed) || i.passphraseRequired !== t.passphraseRequired || se(us(i.seed)) !== se(o)) throw new Error("protected HD creation reopen mismatch");
    const f = Kx(l, e.name, e.wrapMeta);
    return e.assertCurrent(), f;
  } finally {
    n?.fill(0), r?.fill(0), Wu(i), Wu(t);
  }
}
const $x = 21e5;
function Ux(e) {
  try {
    const t = In(e);
    if (Zn(t, ["name", "mode", "wrapMeta"]), typeof t.name != "string" || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(t.name) || t.mode !== "create" && t.mode !== "import") throw new Error("invalid protected HD name/mode");
    return { name: t.name, mode: t.mode, wrapMeta: Bx(t.wrapMeta) };
  } catch {
    throw new h("invalid_payload", "sealHdWallet requires only name, create/import mode and an existing base root");
  }
}
function lo(e) {
  const t = e.deadlineAt - Date.now();
  if (!Number.isSafeInteger(e.deadlineAt) || t <= 0 || t > $x) throw new h("authorization_window_timeout", "protected HD window expired", !0);
  return t;
}
function UR(e) {
  const t = In(e);
  if (Zn(t, ["kind", "name", "mode", "wrapMeta", "deadlineAt"]), t.kind !== "protected-hd-wallet" || typeof t.deadlineAt != "number") throw new h("invalid_payload", "invalid protected HD window request");
  const r = { ...Ux({ name: t.name, mode: t.mode, wrapMeta: t.wrapMeta }), kind: "protected-hd-wallet", deadlineAt: t.deadlineAt };
  return lo(r), Object.freeze(r);
}
function Jd(e, t) {
  try {
    const n = In(e);
    if (Zn(n, ["kind", "envelope", "accounts", "expectedAccount0"]), n.kind !== "sealed-hd-wallet") throw new Error("invalid result kind");
    return lo(t), { kind: "sealed-hd-wallet", ...Kx({ envelope: n.envelope, accounts: n.accounts, expectedAccount0: n.expectedAccount0 }, t.name, t.wrapMeta) };
  } catch (n) {
    throw n instanceof h ? n : new h("authorization_result_invalid", "protected HD result is invalid");
  }
}
async function zR(e, t, n) {
  const r = new AbortController(), i = () => t.reason instanceof Error ? t.reason : new h("authorization_cancelled", "protected HD operation cancelled", !0), o = () => r.abort(i());
  t.addEventListener("abort", o, { once: !0 }), t.aborted && o();
  const a = () => {
    if (r.signal.aborted) throw r.signal.reason;
    lo(e);
  };
  let s, c;
  const d = (l) => c ? Promise.reject(new h("authorization_result_invalid", "protected HD wallet is already being sealed")) : (c = (async () => {
    let u, f, p, y = [];
    try {
      a(), y = li(e.wrapMeta);
      const w = await oa(y, Je(), r.signal);
      u = w.prfOutput, f = w.prfSalt, a(), p = await Wn(e.wrapMeta, {
        kind: "passkey",
        prfOutput: u,
        prfSalt: f,
        ...w.credentialId ? { credentialId: w.credentialId } : {},
        ...w.uv !== void 0 ? { uv: w.uv } : {},
        ...w.authFlags ? { authFlags: w.authFlags } : {}
      }), a();
      const g = await $R({ name: e.name, words: l.words, passphrase: l.passphrase, vmk: p, wrapMeta: e.wrapMeta, assertCurrent: a });
      if (a(), se(g.accounts) !== se(l.reviewedAccounts)) throw new h("authorization_result_invalid", "protected HD reviewed account table changed");
      s = Jd({ kind: "sealed-hd-wallet", ...g }, e);
    } finally {
      u?.fill(0), f?.fill(0), p?.fill(0), y.forEach((w) => w.prfSalt.fill(0)), l.words = "", l.passphrase = "", l.reviewedAccounts = [];
    }
  })(), c);
  try {
    if (a(), await n(e, r.signal, d), c && await c, a(), !s) throw new h("authorization_result_invalid", "protected HD wallet was not sealed");
    return Jd(s, e);
  } catch (l) {
    throw r.abort(l), c && await c.catch(() => {
    }), l;
  } finally {
    t.removeEventListener("abort", o);
  }
}
const HR = [12, 15, 18, 21, 24];
function Of(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean);
}
const LR = new Set(ba);
function MR(e, t = 3) {
  for (let n = Math.min(4, e.length); n >= 1; n -= 1) {
    const r = e.slice(0, n), i = ba.filter((o) => o.startsWith(r));
    if (i.length > 0) return i.slice(0, t);
  }
  return [];
}
function Og(e) {
  const t = Of(e);
  if (t.length === 0) return { ok: !1, reason: "empty" };
  const n = t.findIndex((r) => !LR.has(r));
  return n >= 0 ? { ok: !1, reason: "unknown-word", position: n + 1, word: t[n], suggestions: MR(t[n]) } : HR.includes(t.length) ? JA(t.join(" "), ba) ? { ok: !0, words: t } : { ok: !1, reason: "checksum" } : { ok: !1, reason: "count", count: t.length };
}
function NR(e, t = Math.random) {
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
    for (; l.length < 2; ) l.push(a(s) ?? a(ba));
    const u = [d, ...l];
    for (let f = u.length - 1; f > 0; f -= 1) {
      const p = Math.floor(t() * (f + 1));
      [u[f], u[p]] = [u[p], u[f]];
    }
    return { position: c, options: u, answer: d };
  });
}
const Rg = (e, t) => e.every((n) => t[n.position] === n.answer);
async function DR(e, t) {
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
function FR() {
  const e = new Uint32Array(1);
  return crypto.getRandomValues(e), e[0] / 2 ** 32;
}
function jR(e, t = FR) {
  return NR(e, t);
}
function ce(e, t, n) {
  const r = document.createElement(e);
  return r.className = `${t} dynamic`, n !== void 0 && ae(r, n), r;
}
function zx(e) {
  const t = document.createElement(e);
  return t.className = e === "textarea" ? "field textarea" : "field", t.setAttribute("autocomplete", "off"), t.setAttribute("autocapitalize", "off"), t.setAttribute("autocorrect", "off"), t.setAttribute("spellcheck", "false"), t instanceof HTMLInputElement && (t.type = "password"), t;
}
const Qd = "http://www.w3.org/2000/svg", VR = ["M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0", "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0"], WR = [
  "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
  "M14.084 14.158a3 3 0 0 1-4.242-4.242",
  "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
  "m2 2 20 20"
];
function qR(e) {
  const t = document.createElementNS(Qd, "svg"), n = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true"
  };
  for (const [r, i] of Object.entries(n)) t.setAttribute(r, i);
  for (const r of e ? WR : VR) {
    const i = document.createElementNS(Qd, "path");
    i.setAttribute("d", r), t.append(i);
  }
  return t;
}
function GR(e) {
  const t = document.createElementNS(Qd, "svg");
  for (const [r, i] of Object.entries({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })) t.setAttribute(r, i);
  const n = document.createElementNS(Qd, "path");
  return n.setAttribute("d", e ? "m6 9 6 6 6-6" : "m9 18 6-6-6-6"), t.append(n), t;
}
let ZR = 0;
function Iu(e) {
  const t = ce("div", "hd-field"), n = `hd-passphrase-${++ZR}`, r = ce("label", "hd-field-label", e);
  r.htmlFor = n;
  const i = ce("div", "hd-secret-row"), o = zx("input");
  o.id = n;
  const a = document.createElement("button");
  a.type = "button", a.className = "hd-reveal", a.setAttribute("aria-controls", n);
  const s = ce("span", "hd-reveal-label"), c = (d) => {
    o.type = d ? "text" : "password", a.setAttribute("aria-pressed", String(d)), ae(s, d ? "hd.hideValue" : "hd.showValue"), a.textContent = "", a.append(qR(d), s);
  };
  return a.addEventListener("click", () => c(o.type === "password")), c(!1), i.append(o, a), t.append(r, i), { wrap: t, input: o, toggle: a, hide: () => c(!1) };
}
function YR(e, t, n) {
  return t === "" || !n && t.length < e.length ? "hint" : e === t ? "match" : "mismatch";
}
function Oo(e, ...t) {
  const n = ce("div", `hd-notice hd-notice-${e}`);
  return n.setAttribute("role", e === "error" ? "alert" : "note"), t.forEach((r, i) => n.append(ce("span", i === 0 && t.length > 1 ? "hd-notice-lead" : "hd-notice-text", r))), n;
}
function Pu(e) {
  const t = ce("ol", "hd-stepper");
  return Hx(t, "hd.stepsLabel"), ["hd.stepSetup", "hd.stepBackup", "hd.stepCheck"].forEach((n, r) => {
    const i = r + 1, o = document.createElement("li");
    o.className = i < e ? "done" : i === e ? "current" : "", i === e && o.setAttribute("aria-current", "step");
    const a = document.createElement("span");
    a.className = "hd-step-dot", a.textContent = i < e ? "✓" : String(i);
    const s = document.createElement("span");
    s.className = "hd-step-name", ae(s, n), o.append(a, s), t.append(o);
  }), t;
}
function Hx(e, t) {
  const n = document.createElement("span");
  ae(n, t), e.setAttribute("aria-label", n.textContent ?? "");
}
function Bg(e, t, n) {
  const r = ce("div", "hd-fold"), i = document.createElement("button");
  i.type = "button", i.className = "hd-fold-header";
  const o = ce("span", "hd-fold-chevron");
  o.setAttribute("aria-hidden", "true");
  const a = ce("span", "hd-fold-title", e), s = ce("span", "hd-fold-hint");
  i.append(o, a, s);
  const c = ce("div", "hd-fold-body"), d = () => {
    i.setAttribute("aria-expanded", String(n)), o.textContent = "", o.append(GR(n)), c.hidden = !n, s.hidden = n, ae(s, n ? Re("") : t());
  };
  return i.addEventListener("click", () => {
    n = !n, d();
  }), d(), r.append(i, c), { wrap: r, body: c, refresh: d };
}
function Kg(e, t = {}) {
  const n = ce("ol", "hd-words");
  return Hx(n, "hd.stepBackup"), t.hidden && (n.classList.add("hd-words-hidden"), n.setAttribute("aria-hidden", "true")), e.forEach((r, i) => {
    const o = document.createElement("li");
    t.bad === i && (o.className = "bad");
    const a = document.createElement("span");
    a.className = "hd-word-index", a.textContent = String(i + 1);
    const s = document.createElement("span");
    t.hidden ? ae(s, "hd.hiddenWord") : s.textContent = r, o.append(a, s), n.append(o);
  }), n;
}
function XR(e) {
  const t = ll(e), n = ce("div", "hd-addresses"), r = [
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
function $g(e, t) {
  const n = nv(e, t);
  try {
    return us(n.seed);
  } finally {
    Wu(n);
  }
}
const JR = 250, QR = (e, t, n) => new Promise((r, i) => {
  const o = [];
  let a = [], s = "", c = "", d = "", l = [], u = {}, f = [], p = !1, y = !1, w = 0;
  const g = () => {
    for (const P of o.splice(0)) P();
  }, b = (P, A) => (g(), w += 1, bn(P, A)), v = (P) => {
    if (!p) {
      p = !0, t.removeEventListener("abort", x), g(), a = [], s = "", c = "", d = "";
      for (const A of l)
        A.answer = "", A.options.fill("");
      l = [], u = {}, f = [], xl(), P();
    }
  }, x = () => v(() => i(t.reason instanceof Error ? t.reason : new Error("operation-cancelled")));
  if (t.aborted) {
    x();
    return;
  }
  t.addEventListener("abort", x, { once: !0 });
  const m = "hd.title", k = Re(e.name), O = (P, A, R = !1, $ = !1) => {
    const L = w;
    P.addEventListener("click", () => {
      if (!(p || L !== w || y && !$))
        try {
          A();
        } catch (Z) {
          v(() => i(Z));
        }
    }, { once: R });
  }, B = (P, A, R = "input") => {
    const $ = w;
    P.addEventListener(R, (L) => {
      if (!(p || $ !== w || y))
        try {
          A(L);
        } catch (Z) {
          v(() => i(Z));
        }
    });
  }, K = (P) => {
    const A = It(P);
    return A.classList.add("secondary"), A;
  }, T = () => {
    const P = K("common.cancel");
    return O(P, () => v(() => i(new Error("operation-cancelled"))), !0, !0), P;
  }, F = (P) => {
    o.push(() => {
      P.value = "";
    });
  }, q = (P) => {
    o.push(() => {
      P.textContent = "";
    });
  }, I = (P, A, R, $) => {
    if (y) return;
    y = !0;
    for (const Z of ["input", "textarea", "button"])
      P.querySelectorAll(Z).forEach((j) => {
        j !== A && (j.disabled = !0);
      });
    ae(R, "hd.working"), n($).then(() => v(r), (Z) => v(() => i(Z)));
  }, E = () => {
    const P = () => !!(s || c);
    let A = !1;
    const R = () => YR(s, c, A), $ = () => {
      const U = R();
      return U === "mismatch" ? "hd.passphraseMismatch" : U === "match" ? "hd.passphraseMatch" : s !== c ? "hd.passphraseConfirmPending" : "hd.passphraseHint";
    }, L = Bg("hd.passphraseTitle", () => s !== c ? $() : P() ? "hd.passphraseSet" : "hd.passphraseFolded", P()), Z = Iu("hd.passphraseLabel"), j = Iu("hd.passphraseAgain");
    Z.input.value = s, j.input.value = c;
    for (const U of [Z, j])
      F(U.input), o.push(U.hide);
    const M = ce("p", "hd-hint"), D = () => {
      c === "" && (A = !1);
      const U = R() === "mismatch";
      M.className = `hd-hint dynamic${U ? " hd-error" : R() === "match" ? " hd-ok" : ""}`, M.setAttribute("role", U ? "alert" : "status"), j.input.setAttribute("aria-invalid", String(U)), ae(M, $());
    }, H = () => {
      A = !0, D();
    };
    return B(j.input, H, "blur"), B(j.input, (U) => {
      U.key === "Enter" && H();
    }, "keydown"), O(j.toggle, H), B(j.input, () => {
      A = !1, D();
    }, "focus"), L.body.append(ce("p", "hd-hint", "hd.passphraseBody"), Z.wrap, j.wrap, M), { wrap: L.wrap, fields: [Z, j], refresh: D };
  }, _ = () => {
    const P = b(m, k);
    ge(P.card, Pu(1)), ge(P.card, ce("p", "hd-hint", "hd.generateHint"));
    const A = E(), R = It("hd.generateCta"), $ = () => {
      s = A.fields[0].input.value, c = A.fields[1].input.value, A.refresh(), R.disabled = s !== c;
    };
    A.fields.forEach((L) => B(L.input, $)), A.refresh(), R.disabled = s !== c, O(R, () => {
      if (s === c) {
        if (a.length === 0) {
          const L = new Uint8Array(16);
          try {
            crypto.getRandomValues(L), a = iE(L).split(" ");
          } finally {
            L.fill(0);
          }
        }
        l.length === 0 && (l = jR(a)), S();
      }
    }), ge(P.card, A.wrap), ge(P.card, R), ge(P.card, T());
  }, S = () => {
    const P = b(m, k);
    ge(P.card, Pu(2)), ge(P.card, ce("p", "hd-step-title", We("hd.backupTitle", { count: a.length }))), ge(P.card, ce("p", "hd-hint", "hd.backupBody"));
    const A = ce("div", "hd-backup");
    q(A);
    let R = !1;
    const $ = (j) => {
      A.textContent = "";
      const M = ce("div", "hd-words-frame");
      if (M.append(Kg(a, { hidden: j })), j) {
        const V = ce("div", "hd-reveal-overlay"), Y = K(We("hd.backupShow", { count: a.length }));
        Y.classList.add("hd-inline"), O(Y, () => $(!1)), V.append(Y, ce("span", "hd-reveal-note", "hd.backupScreen")), M.append(V), A.append(M);
        return;
      }
      const D = ce("div", "hd-word-tools"), H = K(R ? "hd.backupCopied" : "hd.backupCopy");
      H.classList.add("hd-inline");
      const U = w;
      O(H, () => {
        DR(a.join(" "), () => !p && U === w).then((V) => {
          !V || p || U !== w || (R = !0, ae(H, "hd.backupCopied"));
        }, () => {
        });
      });
      const N = K("hd.backupHide");
      N.classList.add("hd-inline"), O(N, () => $(!0)), D.append(H, N, ce("span", "hd-hint", "hd.backupClipboard")), A.append(M, D);
    };
    $(!0), ge(P.card, A), s && ge(P.card, Oo("warning", "hd.passphraseBackupReminder")), ge(P.card, Oo("note", "hd.backupAgentNote"));
    const L = K("hd.back");
    O(L, () => {
      u = {}, _();
    }, !0);
    const Z = It("hd.backupDone");
    O(Z, () => C(), !0), ge(P.card, Z), ge(P.card, L), ge(P.card, T());
  }, C = () => {
    const P = b(m, k);
    f = $g(a.join(" "), s), ge(P.card, Pu(3)), ge(P.card, ce("p", "hd-step-title", "hd.checkTitle")), ge(P.card, ce("p", "hd-hint", "hd.checkBody"));
    const A = ce("div", "hd-problem"), R = It("hd.createCta");
    R.classList.add("hd-gated");
    const $ = () => {
      const M = l.find((D) => u[D.position] && u[D.position] !== D.answer);
      A.textContent = "", M && A.append(Oo("error", We("hd.checkWrong", { position: M.position }), We("hd.checkWrongHint", { position: M.position }))), R.disabled = y || !Rg(l, u);
    };
    for (const M of l) {
      const D = ce("div", "hd-quiz");
      D.setAttribute("role", "radiogroup");
      const H = ce("span", "hd-field-label", We("hd.checkWord", { position: M.position }));
      H.id = `hd-quiz-${M.position}`, D.setAttribute("aria-labelledby", H.id), D.append(H);
      const U = M.options.map((N) => {
        const V = document.createElement("button");
        return V.type = "button", V.className = "hd-option", V.setAttribute("role", "radio"), V.setAttribute("aria-checked", "false"), V.textContent = N, O(V, () => {
          u = { ...u, [M.position]: N }, U.forEach((Y) => {
            const X = Y === V;
            Y.setAttribute("aria-checked", String(X)), Y.classList.remove("selected", "wrong"), X && Y.classList.add(N === M.answer ? "selected" : "wrong");
          }), $();
        }), V;
      });
      D.append(...U), q(D), ge(P.card, D);
    }
    $();
    const L = Ld(), Z = K("hd.checkAgain"), j = T();
    O(Z, () => {
      u = {}, f = [], S();
    }, !0), O(R, () => {
      R.disabled || !Rg(l, u) || I(P.card, j, L, { words: a.join(" "), passphrase: s, reviewedAccounts: f });
    }), ge(P.card, A), ge(P.card, ce("p", "hd-hint", "hd.passkeyNote")), ge(P.card, L), ge(P.card, R), ge(P.card, Z), ge(P.card, j);
  }, z = () => {
    const P = b(m, k);
    ge(P.card, ce("p", "hd-hint", "hd.importHint"));
    const A = ce("label", "hd-field"), R = ce("span", "hd-field-label", "hd.importLabel"), $ = zx("textarea");
    $.rows = 3;
    const L = document.createElement("span");
    ae(L, "hd.importPlaceholder"), $.placeholder = L.textContent ?? "", $.value = d, F($), A.append(R, $);
    const Z = ce("div", "hd-import-words"), j = ce("div", "hd-import-verdict"), M = ce("div", "hd-import-passphrase"), D = ce("div", "hd-preview");
    for (const fe of [Z, j, D]) q(fe);
    const H = Bg("hd.importPassphrase", () => "hd.importPassphraseFolded", !!s), U = Iu("hd.passphraseLabel");
    U.input.value = s, F(U.input), o.push(U.hide), H.body.append(U.wrap, ce("p", "hd-hint", "hd.importPassphraseHint")), M.append(H.wrap);
    const N = Ld(), V = It("hd.importCta"), Y = T();
    V.classList.add("hd-gated");
    let X = Og(d), Q = null, de, re = 0;
    o.push(() => {
      de !== void 0 && clearTimeout(de), de = void 0, re += 1, Q = null;
    });
    const Ve = () => X.ok ? { words: tv(X.words.join(" ")), passphrase: s } : null, zt = () => {
      j.textContent = "";
      const fe = Of(d);
      if (Z.textContent = "", fe.length > 0 ? Z.append(Kg(fe, { bad: !X.ok && X.reason === "unknown-word" ? X.position - 1 : void 0 })) : Z.append(ce("p", "hd-hint", "hd.importLocal")), X.ok)
        j.append(ce("p", "hd-hint hd-ok", We("hd.importOk", { count: X.words.length })));
      else if (X.reason === "unknown-word") {
        const Be = Oo(
          "error",
          We("hd.importUnknown", { position: X.position, word: X.word }),
          ...X.suggestions[0] ? [We("hd.importDidYouMean", { word: X.suggestions[0] })] : []
        );
        if (X.suggestions.length > 0) {
          const nt = ce("div", "hd-suggestions"), kt = X.position;
          for (const xt of X.suggestions) {
            const $r = K(We("hd.importUse", { word: xt }));
            $r.classList.add("hd-inline"), O($r, () => {
              d = Of(d).map((rt, Yt) => Yt === kt - 1 ? xt : rt).join(" "), $.value = d, xe();
            }), nt.append($r);
          }
          Be.append(nt);
        }
        j.append(Be);
      } else X.reason === "checksum" ? j.append(Oo("error", We("hd.importChecksum", { count: fe.length }), "hd.importChecksumHint")) : X.reason === "count" && j.append(Oo("error", We("hd.importCount", { count: X.count })));
      M.hidden = !X.ok;
    }, Vt = () => {
      D.textContent = "";
      const fe = Ve();
      if (V.disabled = y || !Q || !fe || Q.words !== fe.words || Q.passphrase !== fe.passphrase, !Q || V.disabled) return;
      const Be = ce("div", "hd-preview-box"), nt = ce("p", "hd-preview-title");
      nt.append(ce("span", "hd-account-index", We("hd.accountIndex", { account: 0 })), ce("span", "", "hd.importPreviewTitle")), Be.append(nt, XR(Q.accounts[0]), ce("p", "hd-hint", "hd.btcTaprootInfo"), ce("p", "hd-hint", "hd.importPreviewHint")), D.append(Be);
    }, cr = () => {
      de !== void 0 && clearTimeout(de), de = void 0, Q = null, re += 1, Vt();
      const fe = Ve();
      if (!fe) return;
      const Be = re, nt = w;
      de = setTimeout(() => {
        if (de = void 0, !(p || nt !== w || Be !== re))
          try {
            const kt = $g(fe.words, fe.passphrase);
            if (p || nt !== w || Be !== re) return;
            Q = { ...fe, accounts: kt }, Vt();
          } catch (kt) {
            v(() => i(kt));
          }
      }, JR);
    }, xe = () => {
      X = Og(d), zt(), cr();
    };
    B($, () => {
      d = $.value, xe();
    }), B(U.input, () => {
      s = U.input.value, cr();
    }), O(V, () => {
      const fe = Ve();
      V.disabled || !fe || !Q || Q.words !== fe.words || Q.passphrase !== fe.passphrase || I(P.card, Y, N, { words: fe.words, passphrase: fe.passphrase, reviewedAccounts: Q.accounts });
    }), xe(), ge(P.card, A), ge(P.card, Z), ge(P.card, j), ge(P.card, M), ge(P.card, D), ge(P.card, ce("p", "hd-hint", "hd.passkeyNote")), ge(P.card, N), ge(P.card, V), ge(P.card, Y);
  };
  try {
    e.mode === "create" ? _() : z();
  } catch (P) {
    v(() => i(P));
  }
}), Lx = `avibe-vault-setup:v1:${pe.buildHash}:`, e8 = `avibe-vault-setup-result:${pe.buildHash}:`, t8 = `avibe-vault-setup-error:${pe.buildHash}:`, n8 = 300 * 1e3, Mn = 300 * 1e3, Ug = 30 * 1e3, r8 = 8 * 1e3, i8 = 5 * 1e3, o8 = 1500, Ie = new w1();
let zg = !1;
function a8(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return (t.locale === "en" || t.locale === "zh") && (t.theme === "light" || t.theme === "dark");
}
function Mx(e) {
  if (!a8(e))
    throw new h("invalid_payload", "appearance must include locale and theme");
  return e;
}
function s8(e) {
  return e == null ? null : Mx(e);
}
function Tl(e) {
  const t = UI(e.locale);
  document.documentElement.setAttribute("data-theme", e.theme), t && LI();
}
function Nx() {
  const e = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  return { locale: _a(), theme: e };
}
function pn(e) {
  if (typeof e != "object" || e === null)
    throw new h("invalid_payload", "request payload must be an object");
  return e;
}
function Dx(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new h("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function Ee(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new h("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function Th(e, t) {
  if (typeof e != "object" || e === null) throw new h("invalid_payload", `${t} must be an object`);
  return e;
}
function c8(e) {
  const t = Th(e, "envelope");
  return {
    ciphertext: Ee(t.ciphertext, "envelope.ciphertext"),
    nonce: Ee(t.nonce, "envelope.nonce"),
    wrap_meta: Ee(t.wrap_meta, "envelope.wrap_meta")
  };
}
function d8(e) {
  const t = Th(e, "material");
  return { name: Ee(t.name, "material.name"), envelope: c8(t.envelope) };
}
function l8(e) {
  const t = e == null ? {} : pn(e);
  return { wrapMeta: Dx(t.wrapMeta, "wrapMeta") };
}
function Fx(e) {
  const t = pn(e), n = !!t.existingProtectedVault;
  if (n && t.rootMetadata !== void 0)
    throw new h("invalid_payload", "vault root metadata cannot be replaced during setup");
  const r = t.registrationSurface;
  if (r !== void 0 && r !== "top-level")
    throw new h("invalid_payload", "invalid setup registration surface");
  return {
    vaultUserHandle: Ee(t.vaultUserHandle, "vaultUserHandle"),
    displayName: Ee(t.displayName, "displayName"),
    existingProtectedVault: n,
    ...r === "top-level" ? { registrationSurface: r } : {},
    authzCreationOptions: t.authzCreationOptions,
    ...t.rootMetadata !== void 0 ? { rootMetadata: t.rootMetadata } : {},
    ...t.policy !== void 0 ? { policy: Ip(t.policy) } : {}
  };
}
const Cu = /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/;
function Ol(e) {
  if (e === void 0) return;
  const t = Ee(e, "preferredCredentialId");
  let n;
  try {
    n = G(t);
  } catch {
    throw new h("invalid_payload", "preferredCredentialId is invalid");
  }
  if (n.byteLength === 0 || n.byteLength > 1023)
    throw new h("invalid_payload", "preferredCredentialId is invalid");
  return t;
}
function Oh(e) {
  if (e === void 0) return;
  const t = pn(e);
  if (!t || Array.isArray(e)) throw new h("invalid_payload", "uiContext must be an object");
  for (const i of Object.keys(t))
    if (i !== "subject" && i !== "keys")
      throw new h("invalid_payload", "uiContext has unknown fields");
  let n;
  if (t.subject !== void 0 && (n = Ee(t.subject, "uiContext.subject"), n.length > 256 || Cu.test(n)))
    throw new h("invalid_payload", "uiContext.subject is invalid");
  let r;
  if (t.keys !== void 0) {
    if (!Array.isArray(t.keys) || t.keys.length > 2)
      throw new h("invalid_payload", "uiContext.keys must have at most 2 entries");
    r = t.keys.map((i, o) => {
      const a = pn(i);
      if (!a || Array.isArray(i)) throw new h("invalid_payload", `uiContext.keys[${o}] must be an object`);
      for (const u of Object.keys(a))
        if (!["credentialId", "label", "providerId", "createdAt"].includes(u))
          throw new h("invalid_payload", `uiContext.keys[${o}] has unknown fields`);
      const s = a.credentialId !== void 0 ? Ol(a.credentialId) : void 0;
      let c;
      if (a.label !== void 0 && (c = Ee(a.label, `uiContext.keys[${o}].label`), c.length > 128 || Cu.test(c)))
        throw new h("invalid_payload", `uiContext.keys[${o}].label is invalid`);
      let d;
      if (a.providerId !== void 0) {
        if (a.providerId !== null && !ux(a.providerId))
          throw new h("invalid_payload", `uiContext.keys[${o}].providerId is invalid`);
        d = a.providerId;
      }
      let l;
      if (a.createdAt !== void 0 && (l = Ee(a.createdAt, `uiContext.keys[${o}].createdAt`), l.length > 64 || Cu.test(l) || !Number.isFinite(Date.parse(l))))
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
function Rh(e) {
  if (!e || typeof e != "object" || Array.isArray(e))
    return { cleanPayload: e };
  const t = e;
  if (!Object.hasOwn(t, "preferredCredentialId") && !Object.hasOwn(t, "uiContext"))
    return { cleanPayload: e };
  const n = Ol(t.preferredCredentialId), r = Oh(t.uiContext), i = {};
  for (const [o, a] of Object.entries(t))
    o === "preferredCredentialId" || o === "uiContext" || (i[o] = a);
  return {
    cleanPayload: i,
    ...n !== void 0 ? { preferredCredentialId: n } : {},
    ...r !== void 0 ? { uiContext: r } : {}
  };
}
function u8(e) {
  const t = pn(e), n = Ol(t.preferredCredentialId), r = Oh(t.uiContext);
  return {
    wrapMeta: Ee(t.wrapMeta, "wrapMeta"),
    ...t.policy !== void 0 ? { policy: Ip(t.policy) } : {},
    ...n !== void 0 ? { preferredCredentialId: n } : {},
    ...r !== void 0 ? { uiContext: r } : {}
  };
}
function f8(e) {
  const t = pn(e);
  if (!Array.isArray(t.items) || t.items.length === 0)
    throw new h("invalid_payload", "approveRelease requires a non-empty items array");
  return { items: t.items.map((n) => G3(n, d8)) };
}
function p8(e) {
  const t = pn(e);
  if (t.operation !== "delete_secret") throw new h("invalid_payload", "deleteAuthzAssertion only supports delete_secret");
  return {
    challengeId: Ee(t.challengeId, "challengeId"),
    operation: "delete_secret",
    secretName: Ee(t.secretName, "secretName"),
    webauthn: t.webauthn
  };
}
function jx() {
  if (typeof crypto.randomUUID == "function") return crypto.randomUUID();
  const e = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(e, (t) => t.toString(16).padStart(2, "0")).join("");
}
async function Hg(e) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(e)));
}
function h8(e) {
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
function y8(e) {
  for (const t of e)
    if (t.aborted) return Fe(t);
  return new Error("operation-superseded");
}
function Rn(e) {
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
async function Lg(e) {
  const t = Rn(e.abortSignals);
  try {
    await Promise.race([
      PI(li(e.wrapMeta), Je(), e.challenge, t.signal).catch((n) => {
        throw t.signal.aborted ? y8(e.abortSignals) : n;
      }),
      ...e.abortSignals.map((n) => h8(n))
    ]);
  } finally {
    t.cleanup();
  }
}
function Rl(e, t) {
  return t ? {
    ...e,
    ...t.copyIndex !== void 0 ? { copyIndex: t.copyIndex } : {},
    ...t.rootSha256 !== void 0 ? { rootSha256: t.rootSha256 } : {},
    ...t.rootUnlockProof !== void 0 ? { rootUnlockProof: t.rootUnlockProof } : {},
    ...t.driftedCopyIndices && t.driftedCopyIndices.length > 0 ? { driftedCopyIndices: t.driftedCopyIndices } : {},
    ...t.driftedDiagnostics && t.driftedDiagnostics.length > 0 ? { driftedDiagnostics: t.driftedDiagnostics } : {}
  } : e;
}
async function Bl(e) {
  let t;
  return await Ct(async (n) => {
    const r = async (a, s) => {
      const c = Rn([n, ...e.abortSignal ? [e.abortSignal] : []]);
      try {
        const d = await hn(
          {
            prompt: Mg(e),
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
          const l = await Ds({
            wrapMeta: e.wrapMeta,
            currentRpId: Je(),
            assertion: {
              prfOutput: G(d.prfOutput),
              prfSalt: G(d.prfSalt),
              ...d.credentialId ? { credentialId: d.credentialId } : {},
              ...d.uv !== void 0 ? { uv: d.uv } : {},
              ...d.authFlags ? { authFlags: d.authFlags } : {}
            },
            abortSignal: c.signal,
            ...e.policy ? { policy: e.policy } : {},
            ...e.onUnlocked ? { onCommitted: e.onUnlocked } : {}
          });
          t = {
            copyIndex: l.copyIndex,
            ...l.rootSha256 !== void 0 ? { rootSha256: l.rootSha256 } : {},
            ...l.rootUnlockProof !== void 0 ? { rootUnlockProof: l.rootUnlockProof } : {},
            ...d.driftedCopyIndices && d.driftedCopyIndices.length > 0 ? { driftedCopyIndices: d.driftedCopyIndices } : {},
            ...d.driftedDiagnostics && d.driftedDiagnostics.length > 0 ? { driftedDiagnostics: d.driftedDiagnostics } : {}
          };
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
        if (!Kh(a)) throw a;
      }
    const o = e.authorizationWindow?.();
    if (o) {
      await r(o);
      return;
    }
    await Ze(kf(Mg(e), "common.continue"), n, void 0, r);
  }), t ?? {};
}
function Mg(e) {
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
function w8(e) {
  if ("kind" in e && e.kind === "protected-display")
    return {
      ...e,
      rows: e.rows.map(({ copyChallenge: n, ...r }) => ({ ...r, ...n ? { copyChallenge: ee(n) } : {} }))
    };
  if ("kind" in e) return e;
  const t = z3(e.prompt);
  return Pk(t), { ...e, prompt: t };
}
function g8(e) {
  const t = pn(e);
  if (!t) throw new h("invalid_payload", "authorization request must be an object");
  if (t.kind === "protected-hd-wallet") return UR(t);
  if (t.kind === "protected-display") {
    for (const o of Object.keys(t))
      if (!["kind", "name", "rows", "wrapMeta", "notAfter"].includes(o)) throw new h("invalid_payload", "display request has unknown fields");
    if (!Array.isArray(t.rows) || t.rows.length < 1 || t.rows.length > Tf)
      throw new h("invalid_payload", "display rows are invalid");
    if (t.notAfter !== void 0 && (typeof t.notAfter != "number" || !Number.isFinite(t.notAfter)))
      throw new h("invalid_payload", "display notAfter is invalid");
    return {
      kind: "protected-display",
      name: Ee(t.name, "name"),
      wrapMeta: Ee(t.wrapMeta, "wrapMeta"),
      ...t.notAfter !== void 0 ? { notAfter: t.notAfter } : {},
      rows: t.rows.map((o) => {
        const a = Th(o, "row");
        for (const s of Object.keys(a))
          if (!["label", "value", "fieldType", "copyChallenge"].includes(s)) throw new h("invalid_payload", "display row has unknown fields");
        if (typeof a.value != "string") throw new h("invalid_payload", "display value must be a string");
        if (a.fieldType !== void 0 && a.fieldType !== "secret" && a.fieldType !== "totp")
          throw new h("invalid_payload", "display fieldType must be secret or totp");
        return {
          ...a.label !== void 0 ? { label: Ee(a.label, "row.label") } : {},
          value: a.value,
          ...a.fieldType !== void 0 ? { fieldType: a.fieldType } : {},
          ...a.copyChallenge !== void 0 ? { copyChallenge: G(Ee(a.copyChallenge, "row.copyChallenge")) } : {}
        };
      })
    };
  }
  if (t.kind === "signing-policy-downgrade") {
    const o = Object.hasOwn(t, "prfProbe") ? ["kind", "context", "prfProbe"] : ["kind", "context"];
    if (Object.keys(t).length !== o.length || !o.every((s) => Object.hasOwn(t, s)))
      throw new h("invalid_payload", "policy authorization request has unknown fields");
    const a = ix(t.context, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    return {
      kind: "signing-policy-downgrade",
      context: a,
      ...Object.hasOwn(t, "prfProbe") ? { prfProbe: Cd(t.prfProbe, a.factors.map((s) => s.credentialId)) } : {}
    };
  }
  if (t.kind === "standard-reveal") {
    const o = Object.hasOwn(t, "prfProbe") ? ["kind", "context", "prfProbe"] : ["kind", "context"];
    if (Object.keys(t).length !== o.length || !o.every((s) => Object.hasOwn(t, s)))
      throw new h("invalid_payload", "standard reveal authorization request has unknown fields");
    const a = ax(t.context, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    return {
      kind: "standard-reveal",
      context: a,
      ...Object.hasOwn(t, "prfProbe") ? { prfProbe: Cd(t.prfProbe, a.factors.map((s) => s.credentialId)) } : {}
    };
  }
  if (t.kind === "standard-upgrade") {
    const o = Object.hasOwn(t, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"];
    if (Object.keys(t).length !== o.length || !o.every((a) => Object.hasOwn(t, a)))
      throw new h("invalid_payload", "standard upgrade authorization request has unknown fields");
    return {
      kind: "standard-upgrade",
      context: dx(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: kg(t.prfUnlock) } : {}
    };
  }
  if (t.kind === "standard-upgrade-key") {
    const o = Object.hasOwn(t, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"];
    if (Object.keys(t).length !== o.length || !o.every((a) => Object.hasOwn(t, a)))
      throw new h("invalid_payload", "standard upgrade key authorization request has unknown fields");
    return {
      kind: "standard-upgrade-key",
      context: d0(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: kg(t.prfUnlock) } : {}
    };
  }
  if (t.kind === "standard-upgrade-key-verify") {
    if (Object.keys(t).length !== 3 || !Object.hasOwn(t, "context") || !Object.hasOwn(t, "stagedEnvelope"))
      throw new h("invalid_payload", "standard upgrade key verify request has unknown fields");
    const o = l0(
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
    const s = Ah(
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
    const s = Ee(t.vaultHost, "vaultHost");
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
      if (typeof t.retriesRemaining != "number" || !Number.isInteger(t.retriesRemaining) || t.retriesRemaining < 0 || t.retriesRemaining > Qn)
        throw new h("invalid_payload", "retriesRemaining is invalid");
      c = t.retriesRemaining;
    }
    let d;
    if (Object.hasOwn(t, "prfSalt")) {
      d = Ee(t.prfSalt, "prfSalt");
      let f;
      try {
        f = G(d);
      } catch {
        throw new h("invalid_payload", "prfSalt is invalid");
      }
      if (f.byteLength !== 32 || ee(f) !== d)
        throw new h("invalid_payload", "prfSalt must be 32 canonical base64 bytes");
    }
    let l;
    if (Object.hasOwn(t, "rejectedCredentialIds")) {
      if (!Array.isArray(t.rejectedCredentialIds) || t.rejectedCredentialIds.length > 10)
        throw new h("invalid_payload", "rejectedCredentialIds is invalid");
      l = t.rejectedCredentialIds.map((f) => {
        const p = Ee(f, "rejectedCredentialId"), y = G(p);
        if (y.byteLength === 0 || y.byteLength > 1023 || ee(y) !== p)
          throw new h("invalid_payload", "rejectedCredentialId is invalid");
        return p;
      });
    }
    const u = _x({
      rotationId: t.rotationId,
      serverNonce: "0".repeat(32),
      vaultUserHandle: t.vaultUserHandle,
      authzRegistrationOptions: t.authzRegistrationOptions,
      ...Object.hasOwn(t, "existingProviderId") ? { existingProviderId: t.existingProviderId } : {},
      ...Object.hasOwn(t, "uiContext") ? { uiContext: t.uiContext } : {}
    });
    try {
      Rp({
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
    const s = Eh(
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
  const r = Ol(t.preferredCredentialId), i = Oh(t.uiContext);
  return Pk(t.prompt), {
    prompt: M3(t.prompt),
    wrapMeta: Ee(t.wrapMeta, "wrapMeta"),
    passkey: n,
    ...t.keepOpen === !0 ? { keepOpen: !0 } : {},
    ...r !== void 0 ? { preferredCredentialId: r } : {},
    ...i !== void 0 ? { uiContext: i } : {}
  };
}
function m8(e) {
  return Qg("authorize", e, Nx());
}
function ya(e) {
  return Array.from(e.entries()).sort((t, n) => t[0] - n[0]).map(([, t]) => t);
}
function Bh(e) {
  return xr(e) ? !0 : e instanceof h ? [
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
function b8(e) {
  if (e === void 0) return;
  if (!Array.isArray(e) || e.length > 16)
    throw new h("authorization_result_invalid", "authorization result driftedDiagnostics is invalid");
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e) {
    const o = ro(i);
    if (!o)
      throw new h("authorization_result_invalid", "authorization result driftedDiagnostics is invalid");
    o.copy_index !== void 0 ? t.set(o.copy_index, o) : n.push(o);
  }
  const r = [...ya(t), ...n];
  return r.length > 0 ? r : void 0;
}
function Ng(e) {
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
  const n = b8(e.driftedDiagnostics), r = Jg(e.authFlags);
  return {
    kind: "unlock",
    prfOutput: Ee(e.prfOutput, "result.prfOutput"),
    prfSalt: Ee(e.prfSalt, "result.prfSalt"),
    ...e.credentialId !== void 0 ? { credentialId: Ee(e.credentialId, "result.credentialId") } : {},
    ...e.uv !== void 0 ? { uv: e.uv } : {},
    ...r ? { authFlags: r } : {},
    ...t && t.length > 0 ? { driftedCopyIndices: t } : {},
    ...n && n.length > 0 ? { driftedDiagnostics: n } : {}
  };
}
function v8(e, t) {
  const n = pn(e);
  if (!n) throw new h("authorization_result_invalid", "authorization result is invalid");
  if ("kind" in t) {
    if (t.kind === "protected-hd-wallet") return Jd(n, t);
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
          prfProbe: II(n.prfProbe)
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
          prfOutput: Ee(n.prfOutput, "result.prfOutput"),
          prfSalt: Ee(n.prfSalt, "result.prfSalt")
        };
      }
      if (n.kind !== "assertion" || !Object.hasOwn(n, "assertion") || Object.keys(n).length !== 2)
        throw new h("authorization_result_invalid", "authorization result kind is invalid");
      return { kind: "assertion", assertion: n.assertion };
    }
    if (t.kind === "standard-upgrade-key-verify") return Ng(n);
    if (t.kind === "passkey-rotate-authorize" || t.kind === "passkey-rotate-verify") {
      if (n.kind !== "passkey-rotate-unlock" || !Object.hasOwn(n, "assertion") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 4)
        throw new h("authorization_result_invalid", "authorization result kind is invalid");
      return {
        kind: "passkey-rotate-unlock",
        assertion: n.assertion,
        prfOutput: Ee(n.prfOutput, "result.prfOutput"),
        prfSalt: Ee(n.prfSalt, "result.prfSalt")
      };
    }
    if (t.kind === "passkey-rotate-create") {
      if (n.kind !== "passkey-rotate-created" || !Object.hasOwn(n, "credentialId") || !Object.hasOwn(n, "registration") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 5 || typeof n.registration != "object" || n.registration === null)
        throw new h("authorization_result_invalid", "authorization result kind is invalid");
      const r = n.prfOutput instanceof Uint8Array ? n.prfOutput : Ee(n.prfOutput, "result.prfOutput"), i = n.prfSalt instanceof Uint8Array ? n.prfSalt : Ee(n.prfSalt, "result.prfSalt");
      return {
        kind: "passkey-rotate-created",
        credentialId: Ee(n.credentialId, "result.credentialId"),
        registration: n.registration,
        prfOutput: r,
        prfSalt: i
      };
    }
    throw new h("authorization_result_invalid", "authorization request kind is invalid");
  }
  return n.kind === "confirmed" ? { kind: "confirmed" } : Ng(n);
}
function hn(e, t, n, r = {}) {
  const { onKeepOpen: i, onExpiredWindow: o, knownTarget: a, onPosted: s, onStep2Message: c } = r;
  Fa(t);
  const d = !!i && (!("kind" in e) || e.kind === "passkey-rotate-authorize"), l = "kind" in e && e.kind === "protected-hd-wallet" ? e : void 0, u = "kind" in e && e.kind === "standard-reveal" ? e : void 0, f = "kind" in e && e.kind === "standard-upgrade" ? e : void 0, p = "kind" in e && e.kind === "standard-upgrade-key" ? e : void 0, y = "kind" in e && e.kind === "standard-upgrade-key-verify" ? e : void 0, w = "kind" in e && e.kind === "passkey-rotate-authorize" ? e : void 0, g = "kind" in e && e.kind === "passkey-rotate-create" ? e : void 0, b = "kind" in e && e.kind === "passkey-rotate-verify" ? e : void 0;
  if (l && lo(l), u && Xn(u.context), f && Cn(f.context), p && ht(p.context.expiresAt), y && ht(y.context.expiresAt, Date.now(), 33e4), w && Zt(w.context.expiresAt), g && (!Number.isFinite(g.expiresAtMs) || g.expiresAtMs <= Date.now()))
    throw new h("context_expired", "passkey rotation expired", !0);
  b && Zt(b.context.expiresAt);
  const v = n ?? jx(), x = `avibe-vault-authorization-${v}`;
  return new Promise((m, k) => {
    let O = null, B = !1, K = null, T = null, F = null, q = null, I = !1, E;
    const _ = /* @__PURE__ */ new Set(), S = /* @__PURE__ */ new Map(), C = [], z = (D) => {
      const H = Array.from(_).sort((N, V) => N - V), U = [
        ...ya(S),
        ...C
      ];
      return new h(
        "passkey_prf_mismatch",
        void 0,
        !1,
        D ?? E,
        {
          ...H.length > 0 ? { driftedCopyIndices: H } : {},
          ...U.length > 0 ? { driftedDiagnostics: U } : {}
        }
      );
    }, P = (D) => {
      if (I && Bh(D)) {
        k(z());
        return;
      }
      if (I && D instanceof h && D.code === "passkey_prf_mismatch" && !D.driftedCopyIndices) {
        k(z(D.diagnostics));
        return;
      }
      k(D);
    }, A = (D) => {
      const H = !!(g && g.interactiveStep2), U = !!(b && b.context.mode !== void 0);
      if (!((H || U) && O && !O.closed)) return !1;
      const N = H ? g.mode ?? "replace" : b.context.mode, V = U ? !0 : D;
      try {
        O.postMessage(
          {
            type: "passkey-rotate-step2-expired",
            build: pe,
            id: v,
            outcome: "unknown",
            flow: N
          },
          window.location.origin
        );
      } catch {
      }
      const Y = O, X = {
        id: v,
        target: Y,
        isOpen: () => !Y.closed,
        dismiss: () => {
          try {
            Y.closed || Y.postMessage(
              { type: "authorization-dismiss", build: pe, id: v },
              window.location.origin
            );
          } catch {
          }
        }
      };
      return M(() => {
        o?.(X), k(
          new h(
            "passkey_rotate_expired",
            "passkey rotation expired",
            !0,
            void 0,
            typeof V == "boolean" ? { madePasskey: V } : void 0
          )
        );
      }, !0), !0;
    }, R = () => {
      const D = Fe(t);
      D instanceof h && (D.code === "passkey_rotate_expired" || D.code === "context_expired") && A(D.madePasskey) || M(() => P(D));
    }, $ = () => M(() => P(new h("authorization_cancelled", "requesting sandbox was unloaded", !0))), L = () => new h("authorization_window_closed", "authorization window was closed", !0), Z = (D) => {
      O = D, T = setInterval(() => {
        !D.closed || F || (F = setTimeout(() => M(() => P(L())), 2500));
      }, 500);
    }, j = (D) => {
      if (D.origin !== window.location.origin) return;
      const H = D.data;
      if (!(!H || H.id !== v || !ci(H.build)) && (!O && n && H.type === "authorization-ready" && D.source && (q && clearTimeout(q), q = null, Z(D.source)), D.source === O)) {
        if (H.type === "authorization-ready") {
          q && clearTimeout(q), q = null;
          try {
            const U = d && (!("kind" in e) || e.kind === "passkey-rotate-authorize") ? { ...e, keepOpen: !0 } : e;
            O?.postMessage(
              {
                type: "authorization-request",
                build: pe,
                id: v,
                request: w8(U)
              },
              window.location.origin
            ), s?.();
          } catch (U) {
            M(() => k(U));
          }
        } else if (H.type === "authorization-approved")
          try {
            const U = v8(H.result, e);
            if (d && i) {
              const N = O, V = {
                id: v,
                target: N,
                isOpen: () => !N.closed,
                dismiss: () => {
                  try {
                    N.closed || N.postMessage({ type: "authorization-dismiss", build: pe, id: v }, window.location.origin);
                  } catch {
                  }
                }
              };
              M(() => {
                i(V), m(U);
              }, !0);
            } else M(() => m(U));
          } catch (U) {
            M(() => k(U));
          }
        else if (H.type === "authorization-unlock-mismatch") {
          if (!("kind" in e) && e.passkey === "unlock") {
            I = !0;
            const U = ro(H.diagnostics);
            E = U;
            const N = U?.copy_index ?? (typeof H.copyIndex == "number" && Number.isInteger(H.copyIndex) && H.copyIndex >= 0 && H.copyIndex < 16 ? H.copyIndex : void 0);
            N !== void 0 ? (_.add(N), U && S.set(N, U)) : U && C.push(U);
          }
        } else if (H.type === "authorization-error") {
          if (H.code === "passkey_rotate_expired" && O && !O.closed && (g && g.interactiveStep2 || b && b.context.mode !== void 0)) {
            const N = O, V = {
              id: v,
              target: N,
              isOpen: () => !N.closed,
              dismiss: () => {
                try {
                  N.closed || N.postMessage(
                    { type: "authorization-dismiss", build: pe, id: v },
                    window.location.origin
                  );
                } catch {
                }
              }
            };
            M(() => {
              o?.(V), k(
                new h(
                  "passkey_rotate_expired",
                  H.message,
                  !!H.retryable,
                  H.diagnostics,
                  typeof H.madePasskey == "boolean" ? { madePasskey: H.madePasskey } : void 0
                )
              );
            }, !0);
            return;
          }
          M(
            () => P(
              new h(
                H.code,
                H.message,
                !!H.retryable,
                H.diagnostics,
                {
                  ...typeof H.madePasskey == "boolean" ? { madePasskey: H.madePasskey } : {},
                  ...H.driftedCopyIndices ? { driftedCopyIndices: H.driftedCopyIndices } : {},
                  ...H.driftedDiagnostics ? { driftedDiagnostics: H.driftedDiagnostics } : {}
                }
              )
            )
          );
        } else if (H.type === "passkey-rotate-step2-created-notice" || H.type === "passkey-rotate-step2-attempt" || H.type === "passkey-rotate-step2-error" || H.type === "passkey-rotate-step2-confirm-legacy-apple" || H.type === "passkey-rotate-step2-revoke") {
          if (!c) {
            H.type === "passkey-rotate-step2-attempt" && (H.prfOutput instanceof Uint8Array && H.prfOutput.fill(0), H.prfSalt instanceof Uint8Array && H.prfSalt.fill(0));
            return;
          }
          const U = () => {
            if (!O) return;
            const N = O;
            return {
              id: v,
              target: N,
              isOpen: () => !N.closed,
              dismiss: () => {
                try {
                  N.closed || N.postMessage(
                    { type: "authorization-dismiss", build: pe, id: v },
                    window.location.origin
                  );
                } catch {
                }
              }
            };
          };
          c(H, {
            post: (N) => {
              try {
                O && !O.closed && O.postMessage({ ...N, build: pe }, window.location.origin);
              } catch {
              }
            },
            resolve: (N, V = !1) => {
              const Y = V ? U() : void 0;
              M(() => {
                Y && i && i(Y), m(N);
              }, V);
            },
            reject: (N, V = !1) => {
              const Y = V ? U() : void 0;
              M(() => {
                Y && o && o(Y), k(N);
              }, V);
            },
            getHandle: U
          });
        }
      }
    }, M = (D, H = !1) => {
      if (!B) {
        B = !0, K && clearTimeout(K), T && clearInterval(T), F && clearTimeout(F), q && clearTimeout(q), window.removeEventListener("message", j), window.removeEventListener("pagehide", $), t?.removeEventListener("abort", R);
        try {
          !H && O && !O.closed && O.close();
        } catch {
        }
        D();
      }
    };
    if (window.addEventListener("message", j), window.addEventListener("pagehide", $, { once: !0 }), n && a) {
      if (a.closed) {
        M(() => k(L()));
        return;
      }
      Z(a), q = setTimeout(() => M(() => k(L())), Ug);
    } else if (n)
      q = setTimeout(() => M(() => k(L())), Ug);
    else {
      const D = window.open(m8(v), x, "popup,width=520,height=760");
      if (!D) {
        M(() => k(new h("authorization_popup_blocked", "authorization window was blocked", !0)));
        return;
      }
      D.focus(), Z(D);
    }
    if (K = setTimeout(
      () => {
        A() || M(
          () => P(new h("authorization_window_timeout", "authorization window timed out", !0))
        );
      },
      l ? lo(l) : u ? Math.min(Mn, Xn(u.context)) : f ? Math.min(Mn, Cn(f.context)) : p ? Math.min(Mn, ht(p.context.expiresAt)) : y ? Math.min(Mn, ht(y.context.expiresAt, Date.now(), 33e4)) : w ? Math.min(Mn, Zt(w.context.expiresAt)) : g ? Math.min(Mn, Math.max(1, g.expiresAtMs - Date.now())) : b ? Math.min(Mn, Zt(b.context.expiresAt)) : Mn
    ), t) {
      if (t.aborted) {
        R();
        return;
      }
      t.addEventListener("abort", R, { once: !0 });
    }
  });
}
function k8(e) {
  return e === 0 ? "context.oneTime" : e % 60 === 0 ? We("context.minutes", { count: e / 60 }) : We("context.seconds", { count: e });
}
function Ks(e, t, n = "access") {
  const r = [];
  e.sessionLabel && r.push({ label: "context.session", value: Re(e.sessionLabel) }), e.command && r.push({ label: "context.command", value: Re(e.command), variant: "command" }), e.egress && r.push({ label: n === "sign" ? "context.signReturns" : "context.egress", value: Re(e.egress) });
  const i = [
    ...e.source?.env?.map((o) => Re(`${ne(n === "sign" ? "context.sourceRequestedName" : "context.sourceEnv")}: ${o}`)) ?? [],
    ...e.source?.tags?.map((o) => Re(`${ne("context.sourceTag")}: ${o}`)) ?? [],
    ...e.source?.skills?.map((o) => Re(`${ne("context.sourceSkill")}: ${o}`)) ?? []
  ];
  return i.length > 0 && r.push({ label: "context.source", values: i, variant: "chips" }), t?.agentFingerprint && r.push({ label: "context.agent", value: Re(t.agentFingerprint), variant: "mono" }), t?.grantId && r.push({ label: "context.grant", value: Re(t.grantId), variant: "mono" }), e.grantTtlSeconds !== void 0 && r.push({ label: "context.agentAccess", value: k8(e.grantTtlSeconds) }), r.push({
    label: "context.secrets",
    values: e.secrets.map(
      (o) => Re(`${o.name} · ${ne(o.kind === "static" ? "context.kindStatic" : "context.kindKeypair")}`)
    ),
    variant: "chips",
    tone: "warning"
  }), { rows: r };
}
function Kh(e) {
  return e instanceof h && e.code === "authorization_window_closed";
}
async function x8(e, t, n, r) {
  let i = !1;
  const o = () => {
    i = !0, r();
  }, a = (s) => i && (s instanceof h && (s.code === "authorization_window_closed" || s.code === "authorization_window_timeout") || s instanceof Error && s.message === "operation-superseded");
  if (!(t?.isOpen() && await Ct(async (c) => {
    const d = Rn([c, n]);
    try {
      return await hn(e, d.signal, t.id, { knownTarget: t.target, onPosted: o }), !0;
    } catch (l) {
      if (a(l)) return !0;
      if (i || !Kh(l)) throw l;
      return !1;
    } finally {
      d.cleanup();
    }
  })))
    try {
      await Ct(async (s) => {
        const c = Rn([s, n]);
        try {
          await Ze(
            { title: "reveal.openWindowTitle", subtitle: Re(e.name), body: e.rows.length === 1 ? "reveal.openWindowBodyOne" : "reveal.openWindowBody", confirmLabel: "reveal.openWindow" },
            c.signal,
            void 0,
            async () => {
              try {
                await hn(e, c.signal, void 0, { onPosted: o });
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
function _8(e) {
  return e instanceof Error && e.message === "vault-locked";
}
function S8(e) {
  return e instanceof Error && e.message === "vault-operation-aborted";
}
function Vx(e, t) {
  return _8(e) ? !0 : S8(e) && fn(t).state === "locked";
}
async function A8(e, t = vt(), n) {
  await lf({ wrapMeta: e, currentRpId: Je(), policy: t, abortSignal: n });
}
async function E8(e, t = vt()) {
  await Ct((n) => A8(e, t, n));
}
async function $h(e) {
  let t;
  try {
    return await Bl({
      ...e,
      passkey: "unlock",
      ...e.abortSignal ? { onUnlocked: (n) => {
        t = n, e.onUnlocked?.(n);
      } } : {}
    });
  } catch (n) {
    throw e.abortSignal ? (t?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), t?.release()) : fn(e.wrapMeta).state === "unlocked" && jt({ broadcast: !0, reason: "manual-lock" }), n;
  } finally {
    e.onUnlocked || t?.release();
  }
}
async function I8(e, t) {
  if (fn(e).state !== "unlocked") {
    if (!e) throw new Error("vault-locked");
    await E8(e);
  }
  return await po(t, { renewOnSuccess: !0, ...e ? { expectedWrapMeta: e } : {} });
}
async function Wx(e) {
  const t = fn(e.bindRoot ? void 0 : e.wrapMeta).state, n = vt(), r = tx({ tier: e.tier, vaultState: t, policy: n });
  let i = !1, o, a;
  const s = async () => {
    const l = e.bindRoot ? ka(e.wrapMeta) : void 0;
    try {
      a = await $h({
        ...e.lockedPrompt,
        wrapMeta: e.wrapMeta,
        policy: n,
        ...e.preferredCredentialId !== void 0 ? { preferredCredentialId: e.preferredCredentialId } : {},
        ...e.uiContext !== void 0 ? { uiContext: e.uiContext } : {},
        ...l ? { abortSignal: l.signal, onUnlocked: (u) => {
          o = u;
        } } : {},
        ...e.keepOpen ? { keepOpen: e.keepOpen } : {},
        parentSurface: e.parentSurface,
        authorizationWindow: e.authorizationWindow
      }), e.onUnlockMeta?.(a), i = !0;
    } finally {
      l?.release();
    }
  }, c = (l) => Rl(l, a), d = async (l, u = !1) => {
    let f = !1;
    try {
      o?.assertCurrent();
      const p = await po(
        async (y, w, g) => {
          const b = await e.buildPrompt(y, w, g);
          return r.confirm && !u && (await Bl({
            ...b,
            wrapMeta: w,
            passkey: l,
            abortSignal: g.signal,
            ...e.keepOpen ? { keepOpen: e.keepOpen } : {},
            parentSurface: e.parentSurface,
            authorizationWindow: e.authorizationWindow
          }), g.assertCurrent()), e.operation(y, w, g);
        },
        {
          renewOnSuccess: r.renewOnSuccess,
          beforeSuccess: e.beforeSuccess,
          ...e.bindRoot ? { expectedWrapMeta: e.wrapMeta } : {}
        }
      );
      return f = !0, p;
    } catch (p) {
      throw !e.bindRoot && i && !f && fn().state === "unlocked" && jt({ broadcast: !0, reason: "manual-lock" }), p;
    }
  };
  try {
    return r.passkey === "unlock" ? (await s(), c(await d("none", !0))) : c(await d(r.passkey === "uv" ? "uv" : "none"));
  } catch (l) {
    if (!e.bindRoot && r.passkey !== "unlock" && Vx(l, e.wrapMeta))
      return await s(), c(await d("none", !0));
    throw e.bindRoot && o?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    o?.release();
  }
}
function De(e, t) {
  if (e instanceof h) return e;
  if (xr(e)) return new h("passkey_cancelled", "passkey-cancelled", !0);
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
function P8(e) {
  return ee(new TextEncoder().encode(JSON.stringify(e))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function C8(e) {
  return Fx(JSON.parse(new TextDecoder().decode(G(e))));
}
function T8(e, t) {
  return Qg("setup", e, Nx(), { req: P8(t) });
}
function Tu(e) {
  const t = pn(e);
  return {
    credentialId: Ee(t.credentialId, "credentialId"),
    ...t.authzRegistration !== void 0 ? { authzRegistration: t.authzRegistration } : {}
  };
}
function Kl(e) {
  return `${e8}${e}`;
}
function $l(e) {
  return `${t8}${e}`;
}
function Dg(e) {
  try {
    localStorage.removeItem(Kl(e)), localStorage.removeItem($l(e));
  } catch {
  }
}
function O8(e, t) {
  try {
    localStorage.setItem(Kl(e), JSON.stringify({ build: pe, result: t })), localStorage.removeItem($l(e));
  } catch {
  }
}
function R8(e, t) {
  try {
    localStorage.setItem(
      $l(e),
      JSON.stringify({ build: pe, code: t.code, message: t.message, retryable: t.retryable })
    ), localStorage.removeItem(Kl(e));
  } catch {
  }
}
function qx(e) {
  if (window.self === window.top)
    return Up({
      rpId: Je(),
      vaultUserHandle: e.vaultUserHandle,
      displayName: e.displayName,
      authzCreationOptions: e.authzCreationOptions
    });
  const t = jx(), n = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${Lx}${t}`);
  let r = null;
  return Dg(t), new Promise((i, o) => {
    let a = !1, s = null, c = null, d = null;
    const l = () => u(() => o(new h("setup_window_closed", "requesting sandbox was unloaded", !0))), u = (w) => {
      if (!a) {
        a = !0, s && clearTimeout(s), c && clearInterval(c), d && clearTimeout(d), window.removeEventListener("visibilitychange", p), window.removeEventListener("focus", p), window.removeEventListener("storage", p), window.removeEventListener("message", y), window.removeEventListener("pagehide", l), n?.close(), Dg(t);
        try {
          r?.close();
        } catch {
        }
        w();
      }
    }, f = () => {
      let w = null, g = null;
      try {
        w = localStorage.getItem(Kl(t)), g = localStorage.getItem($l(t));
      } catch {
        return !1;
      }
      if (w) {
        try {
          const b = pn(JSON.parse(w));
          if (!ci(b.build)) throw new h("sandbox_build_mismatch");
          const v = Tu(b.result);
          u(() => i(v));
        } catch (b) {
          const v = b instanceof Error ? b.message : "stored setup result is invalid";
          u(() => o(new h("setup_storage_invalid", v)));
        }
        return !0;
      }
      if (g) {
        try {
          const b = pn(JSON.parse(g));
          if (!ci(b.build)) throw new h("sandbox_build_mismatch");
          u(
            () => o(new h(Ee(b.code, "code"), Dx(b.message, "message"), !!b.retryable))
          );
        } catch (b) {
          const v = b instanceof Error ? b.message : "stored setup error is invalid";
          u(() => o(new h("setup_storage_invalid", v)));
        }
        return !0;
      }
      return !1;
    }, p = () => {
      f();
    }, y = (w) => {
      if (w.origin !== window.location.origin || w.source !== r) return;
      const g = w.data;
      !g || g.id !== t || !ci(g.build) || (g.type === "setup-created" ? u(() => i(Tu(g.result))) : g.type === "setup-error" && u(() => o(new h(g.code, g.message, !!g.retryable))));
    };
    if (s = setTimeout(() => {
      f() || u(() => o(new h("setup_window_timeout", "setup window timed out", !0)));
    }, n8), c = setInterval(() => {
      !r?.closed || d || f() || (d = setTimeout(() => {
        f() || u(() => o(new h("setup_window_closed", "setup window was closed", !0)));
      }, 2500));
    }, 500), n && (n.onmessage = (w) => {
      const g = w.data;
      !g || g.id !== t || !ci(g.build) || (g.type === "setup-created" ? u(() => i(Tu(g.result))) : g.type === "setup-error" && u(() => o(new h(g.code, g.message, !!g.retryable))));
    }), window.addEventListener("visibilitychange", p), window.addEventListener("focus", p), window.addEventListener("storage", p), window.addEventListener("message", y), window.addEventListener("pagehide", l, { once: !0 }), r = window.open(T8(t, e), "avibe-vault-setup", "popup,width=440,height=620"), !r) {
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
function Fa(e) {
  if (e?.aborted) throw Fe(e);
}
function Uh() {
  const e = window.navigator ?? globalThis.navigator;
  return e ? /iP(?:hone|ad|od)/.test(e.userAgent) || e.platform === "MacIntel" && e.maxTouchPoints > 1 : !1;
}
function Fg(e) {
  return Uh() && Vv(e);
}
async function Gx(e, t, n, r, i = vt()) {
  const o = qu();
  let a, s;
  try {
    Fa(r), a = (await oa([{ credentialId: n.credentialId, prfSalt: o }], t, r)).prfOutput, Fa(r), s = gs();
    const d = await gp(s, [{ kind: "passkey", prfOutput: a, prfSalt: o, credentialId: n.credentialId }]);
    Fa(r);
    let l = bs(d, {
      rpId: t,
      vaultUserHandle: e.vaultUserHandle
    });
    e.rootMetadata && (l = na(l, await ta(s, e.rootMetadata, l)), Fa(r));
    const u = Rv({
      vmk: s,
      wrapMeta: l,
      freshSetup: !e.existingProtectedVault,
      scopeId: pI(e.vaultUserHandle),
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
function B8(e, t, n) {
  return Ct((r) => {
    const i = bn(
      "setup.title",
      "setup.subtitle",
      "setup.iframeBody"
    ), o = It("setup.createPasskey"), a = Ld("setup.ready");
    return ge(i.card, o), ge(i.card, a), new Promise((s, c) => {
      let d = !1, l = "create", u = null, f = e.registrationSurface === "top-level";
      const p = (k) => {
        d || (d = !0, r.removeEventListener("abort", g), xl(), k());
      }, y = (k) => {
        p(() => c(k));
      }, w = (k) => {
        d || (l = "create", u = null, ae(o, "setup.createPasskey"), o.disabled = !1, ae(a, k));
      }, g = () => {
        y(Fe(r));
      }, b = (k) => {
        if (k instanceof h && k.code === "setup_popup_blocked") {
          w("setup.popupBlocked");
          return;
        }
        y(k);
      }, v = () => {
        f = !0, o.disabled = !0, ae(a, "setup.popupPrompt");
        let k;
        try {
          k = qx(e);
        } catch (O) {
          b(O);
          return;
        }
        k.then(
          (O) => {
            d || (u = O, l = "finish", ae(o, "setup.finish"), o.disabled = !1, ae(a, "setup.createdFinish"));
          },
          (O) => {
            b(O);
          }
        );
      }, x = (k) => {
        o.disabled = !0, ae(a, "setup.passkeyPrompt"), Gx(e, t, k, r, n).then(
          (O) => p(() => s(O)),
          (O) => y(O)
        );
      }, m = () => {
        o.disabled = !0, ae(a, "setup.passkeyPrompt");
        let k;
        try {
          k = Up({
            rpId: t,
            vaultUserHandle: e.vaultUserHandle,
            displayName: e.displayName,
            authzCreationOptions: e.authzCreationOptions
          });
        } catch (O) {
          if (Fg(O)) {
            v();
            return;
          }
          y(O);
          return;
        }
        k.then(
          (O) => x(O),
          (O) => {
            if (Fg(O)) {
              v();
              return;
            }
            y(O);
          }
        );
      };
      if (r.aborted) {
        g();
        return;
      }
      r.addEventListener("abort", g, { once: !0 }), o.addEventListener("click", () => {
        if (!(d || o.disabled)) {
          if (l === "finish" && u) {
            x(u);
            return;
          }
          if (f) {
            v();
            return;
          }
          m();
        }
      });
    });
  });
}
async function K8(e) {
  const t = Fx(e);
  try {
    const n = Je(), r = t.policy ?? vt(), i = window.self !== window.top ? await B8(t, n, r) : await Gx(t, n, await qx(t), void 0, r), o = t.policy ? Pp(r) : vt();
    return { ...i, policy: o };
  } catch (n) {
    throw De(n, "setup_failed");
  }
}
function el(e, t, n) {
  const r = e?.keys;
  if (!r || r.length === 0) return {};
  const i = t.find((o) => o.copyIndex === n)?.entry.credentialId;
  if (i) {
    let o;
    try {
      o = G(i);
    } catch {
    }
    if (o) {
      const a = r.find((s) => {
        if (!s.credentialId) return !1;
        try {
          return oe(G(s.credentialId), o);
        } catch {
          return !1;
        }
      });
      if (a) return a;
    }
  }
  return r[n] ?? {};
}
async function $8(e) {
  const t = u8(e);
  try {
    const n = Je(), r = t.policy ?? vt(), i = await Ct(async (a) => {
      if (!t.uiContext) {
        let m;
        if (await Ze(
          {
            title: "unlock.sessionTitle",
            subtitle: We("unlock.sessionSubtitle", {
              minutes: r.windowSeconds / 60
            }),
            body: "unlock.sessionBody",
            confirmLabel: "common.continue"
          },
          a,
          void 0,
          async () => {
            m = await lf({
              wrapMeta: t.wrapMeta,
              currentRpId: n,
              abortSignal: a,
              policy: r,
              ...t.preferredCredentialId ? { preferredCredentialId: t.preferredCredentialId } : {}
            });
          }
        ), !m) throw new Error("vault unlock did not complete");
        return m;
      }
      const s = Ne(t.wrapMeta).copies.length, c = mp(t.wrapMeta), d = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Map();
      let u = !1, f;
      const p = (m, k) => {
        const O = Array.from(d).sort((K, T) => K - T), B = [
          ...ya(l),
          ...k ? [k] : []
        ];
        return new h(
          "passkey_prf_mismatch",
          void 0,
          !1,
          m ?? f,
          {
            ...O.length > 0 ? { driftedCopyIndices: O } : {},
            ...B.length > 0 ? { driftedDiagnostics: B } : {}
          }
        );
      };
      let y = t.preferredCredentialId, w = { kind: "initial" };
      const g = t.uiContext.subject ?? ne("passkeyRotate.vault"), b = new AbortController(), v = setTimeout(
        () => b.abort(new h("authorization_window_timeout", "authorization window timed out", !0)),
        Mn
      ), x = Rn([a, b.signal]);
      try {
        for (; !x.signal.aborted; ) {
          let m, k;
          const O = w.kind === "initial" ? {
            title: "unlock.sessionTitle",
            subtitle: We("unlock.sessionSubtitle", { minutes: r.windowSeconds / 60 }),
            body: "unlock.sessionBody",
            confirmLabel: "common.continue"
          } : w.kind === "open-with-other" ? g0({
            subject: g,
            failedKey: el(t.uiContext, c, w.failedIndex),
            otherKey: el(t.uiContext, c, w.otherIndex)
          }) : m0({ subject: g, only: w.only });
          try {
            await Ze(O, x.signal, void 0, async () => {
              try {
                m = await lf({
                  wrapMeta: t.wrapMeta,
                  currentRpId: n,
                  abortSignal: x.signal,
                  policy: r,
                  ...y ? { preferredCredentialId: y } : {}
                });
              } catch (B) {
                if (xr(B) || B instanceof Error && B.message === "passkey-cancelled") {
                  if (w.kind !== "initial") {
                    k = w;
                    return;
                  }
                  throw B;
                }
                if (B instanceof h && B.code === "passkey_prf_mismatch") {
                  const K = B.diagnostics?.copy_index ?? (s === 1 ? 0 : void 0), T = ro(B.diagnostics);
                  if (K === void 0)
                    throw u ? p(T, T) : B;
                  u = !0, f = T, T && l.set(K, T), d.add(K);
                  const F = c.find(
                    (q) => q.copyIndex !== K && !d.has(q.copyIndex)
                  );
                  F ? (y = F.entry.credentialId, k = { kind: "open-with-other", failedIndex: K, otherIndex: F.copyIndex }) : (y = void 0, k = { kind: "nothing-opens", only: s <= 1 });
                  return;
                }
                throw B;
              }
            });
          } catch (B) {
            throw u && Bh(B) ? p() : B;
          }
          if (m) {
            d.delete(m.copyIndex);
            const B = Array.from(d).sort((T, F) => T - F), K = ya(l);
            return {
              ...m,
              ...B.length > 0 ? { driftedCopyIndices: B } : {},
              ...K.length > 0 ? { driftedDiagnostics: K } : {}
            };
          }
          if (k) {
            w = k;
            continue;
          }
          throw new Error("vault unlock did not complete");
        }
        throw u ? p() : b.signal.aborted ? new h("authorization_window_timeout", "authorization window timed out", !0) : new Error("vault-operation-aborted");
      } finally {
        clearTimeout(v), x.cleanup();
      }
    }), o = t.policy ? Pp(r) : vt();
    return { ...i, policy: o };
  } catch (n) {
    throw De(n, "unlock_failed");
  }
}
async function U8(e) {
  const t = tC(e);
  t.wrapMeta && Op(t.wrapMeta);
  try {
    if (t.kind === "static" && !vt().parentValueSealAllowed)
      throw new h("parent_value_seal_disabled", "parent-value sealing is disabled by policy");
    return await I8(t.wrapMeta, async (n, r) => ({ ...t.kind === "static" ? await W3({ name: t.name, value: t.value, vmk: n, wrapMeta: r }) : await q3({ name: t.name, curve: t.curve, vmk: n, wrapMeta: r }), establishingVmk: Ju() }));
  } catch (n) {
    throw De(n, "seal_failed");
  }
}
async function z8(e, t) {
  try {
    const n = Ux(e), r = t.takeAuthorizationWindow();
    if (!r) throw new h("invalid_payload", "sealHdWallet requires a parent-opened authorization window");
    const i = ka(n.wrapMeta, { surviveAutoLock: !0 });
    let o = !1;
    const a = { ...n, kind: "protected-hd-wallet", deadlineAt: Date.now() + $x };
    try {
      const s = await Ct(async (c) => {
        const d = Rn([c, i.signal]);
        try {
          i.assertCurrent();
          const l = await hn(a, d.signal, r);
          i.assertCurrent();
          const u = Jd(l, a);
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
async function H8(e, t) {
  const n = Rh(e), r = AR(n.cleanPayload);
  let i, o = !1, a;
  try {
    const s = r.items.map((p) => {
      const y = Ut(p.material.envelope);
      if (!yh(y.recordMetadata)) throw new Error("only static protected records can be revealed as plaintext");
      return Mp({ context: p.context, expectedPurpose: "reveal", secret: { name: p.material.name, kind: "static" } }), { item: p, ...y };
    }), c = s[0].vmkWrapMeta;
    if (s.some((p) => p.vmkWrapMeta !== c)) throw new h("invalid_payload", "reveal items must share one VMK context");
    const d = r.items.map((p) => p.context), l = (p) => {
      const { secrets: y, ...w } = p.display;
      return se(w);
    };
    if (d.some((p) => l(p) !== l(d[0])))
      throw new h("invalid_payload", "reveal items must share one request display");
    const u = { ...d[0].display, secrets: d.flatMap((p) => p.display.secrets) }, f = (p) => {
      for (const y of r.items)
        Kd({ context: y.context, rootMetadata: p, expectedPurpose: "reveal" }), Ox(y);
    };
    return await Wx({
      tier: "R2",
      wrapMeta: c,
      ...n.preferredCredentialId !== void 0 ? { preferredCredentialId: n.preferredCredentialId } : {},
      ...n.uiContext !== void 0 ? { uiContext: n.uiContext } : {},
      bindRoot: !0,
      parentSurface: t.latestSurface,
      authorizationWindow: t.takeAuthorizationWindow,
      keepOpen: (p) => {
        i?.dismiss(), i = p;
      },
      onUnlockMeta: (p) => {
        a = p;
      },
      lockedPrompt: {
        title: r.items.length > 1 ? "reveal.showSecretTitle" : "reveal.showConfirmTitle",
        subtitle: Re(r.secret),
        body: r.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: Ks(u),
        label: "common.continue"
      },
      buildPrompt: async (p, y) => (f(await or(y, p)), sa(d), {
        title: r.items.length > 1 ? "reveal.showSecretTitle" : "reveal.showConfirmTitle",
        subtitle: Re(r.secret),
        body: r.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: Ks(u),
        challenge: await Hg(d.map((w) => vl(w)).join(`
`)),
        label: "common.continue"
      }),
      operation: async (p, y, w) => {
        const g = await or(y, p);
        w.assertCurrent(), f(g), sa(d);
        const b = [];
        try {
          for (const O of s)
            b.push(await sn(O.sealed, p, Kn(O.item.material.name, O.recordMetadata))), w.assertCurrent();
          f(g), await _s(d), w.assertCurrent(), f(g);
          const v = i;
          i = void 0;
          const x = vt().strictApprovals, m = [];
          for (const [O, B] of s.entries()) {
            const K = B.item.field ?? r.defaultFieldLabel;
            m.push({
              ...K !== void 0 ? { label: K } : {},
              value: new TextDecoder().decode(b[O]),
              ...B.item.fieldType !== void 0 ? { fieldType: B.item.fieldType } : {},
              ...x ? { copyChallenge: await Hg(`reveal-copy:${B.item.context.requestId}:${B.item.material.name}`) } : {}
            });
          }
          const k = fn().expiresAt;
          await x8({ kind: "protected-display", name: r.secret, rows: m, wrapMeta: y, ...k !== void 0 ? { notAfter: k } : {} }, v, w.signal, () => {
            o = !0;
          });
        } finally {
          for (const v of b) v.fill(0);
        }
        return { completed: !0 };
      }
    });
  } catch (s) {
    if (o && s instanceof Error && ["vault-operation-aborted", "operation-superseded"].includes(s.message))
      return Rl({ completed: !0 }, a);
    throw De(s, "reveal_failed");
  } finally {
    i?.dismiss();
  }
}
async function L8(e, t) {
  try {
    const n = Rh(e), r = U3(n.cleanPayload), { request: i, unpacked: { vmkWrapMeta: o } } = r, a = (s) => {
      const c = i.context.display.sessionLabel;
      if (!s.review && s.display === void 0) throw new h("invalid_payload", "signing request has no reviewable content");
      return {
        title: "sign.title",
        subtitle: Re(i.material.name),
        ...s.review ? { review: s.review, ...c ? { reviewSession: c } : {} } : { body: Re(s.display ?? "") },
        details: Ks(i.context.display, void 0, "sign"),
        label: "sign.confirm"
      };
    };
    if (r.hd || Ai(i.signingContext)) {
      const s = !vt().strictApprovals;
      let c, d, l;
      try {
        if (fn().state !== "unlocked") {
          const f = ka(o);
          try {
            l = await $h({
              title: r.hd ? "hd.unlockTitle" : "unlock.sessionTitle",
              subtitle: Re(i.material.name),
              body: s ? r.hd ? "hd.unlockBody" : "sign.unlockBody" : r.hd ? "hd.unlockBodyStrict" : "unlock.sessionBody",
              label: "common.continue",
              wrapMeta: o,
              policy: vt(),
              abortSignal: f.signal,
              ...n.preferredCredentialId !== void 0 ? { preferredCredentialId: n.preferredCredentialId } : {},
              ...n.uiContext !== void 0 ? { uiContext: n.uiContext } : {},
              onUnlocked: (p) => {
                c = p;
              },
              ...s ? { keepOpen: (p) => {
                d = p;
              } } : {},
              parentSurface: t.latestSurface,
              authorizationWindow: t.takeAuthorizationWindow
            });
          } finally {
            f.release();
          }
        }
        c?.assertCurrent();
        const u = await po(async (f, p, y) => {
          const w = await sg(r, f, p);
          y.assertCurrent();
          const g = s && c !== void 0 && d !== void 0, b = d;
          return d = void 0, await Bl({
            ...a(w),
            wrapMeta: p,
            ...g && b ? { passkey: "none", keptWindow: b } : { passkey: "uv", challenge: new Uint8Array(r.challenge), authorizationWindow: t.takeAuthorizationWindow },
            abortSignal: y.signal,
            parentSurface: t.latestSurface
          }), g && c.assertCurrent(), y.assertCurrent(), cg(r, f, p, y.assertCurrent);
        }, { renewOnSuccess: !1, expectedWrapMeta: o, beforeSuccess: () => _s([i.context]) });
        return Rl(u, l);
      } catch (u) {
        throw c?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), u;
      } finally {
        d?.dismiss(), c?.release();
      }
    }
    return await Wx({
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
        ...a(await sg(r, s, c)),
        challenge: new Uint8Array(r.challenge)
      }),
      operation: (s, c) => cg(r, s, c),
      beforeSuccess: () => _s([i.context])
    });
  } catch (n) {
    throw De(n, "sign_failed");
  }
}
async function M8(e, t) {
  const n = Rh(e), r = f8(n.cleanPayload);
  try {
    const o = Ut(r.items[0].material.envelope).vmkWrapMeta;
    for (const w of r.items) {
      const g = Ut(w.material.envelope);
      if (g.vmkWrapMeta !== o) throw new h("invalid_payload", "approveRelease items must share one VMK context");
      if (!yh(g.recordMetadata)) throw new h("invalid_payload", "approveRelease only supports static protected records");
    }
    const a = nx(r.items), s = fn(o).state, c = vt(), d = tx({ tier: "R2", vaultState: s, policy: c });
    let l = !1, u;
    const f = async () => {
      u = await $h({
        title: "release.title",
        subtitle: We("release.subtitle", { count: r.items.length }),
        details: Ks(a.display, a.recipient),
        label: "release.confirm",
        wrapMeta: o,
        policy: c,
        ...n.preferredCredentialId !== void 0 ? { preferredCredentialId: n.preferredCredentialId } : {},
        ...n.uiContext !== void 0 ? { uiContext: n.uiContext } : {},
        parentSurface: t.latestSurface,
        authorizationWindow: t.takeAuthorizationWindow
      }), l = !0;
    }, p = (w) => Rl(w, u), y = async (w, g = !1) => {
      let b = !1, v;
      try {
        const x = await po(
          async (m, k, O) => {
            const B = await Z3({
              items: r.items,
              vmk: m,
              wrapMeta: k,
              consumeReplayIds: !1,
              onApprovalAccepted: (K) => {
                v = K;
              },
              confirm: (K) => !d.confirm || g ? Promise.resolve() : Bl({
                title: "release.title",
                subtitle: We("release.subtitle", { count: r.items.length }),
                details: Ks(K.display, K.recipient),
                challenge: K.challenge,
                label: "release.confirm",
                wrapMeta: k,
                passkey: w,
                abortSignal: O.signal,
                parentSurface: t.latestSurface,
                authorizationWindow: t.takeAuthorizationWindow
              }).then(() => {
              })
            });
            return O.assertCurrent(), B;
          },
          {
            renewOnSuccess: d.renewOnSuccess,
            beforeSuccess: () => _s(r.items.map((m) => m.context), v)
          }
        );
        return b = !0, x;
      } catch (x) {
        throw l && !b && fn().state === "unlocked" && jt({ broadcast: !0, reason: "manual-lock" }), x;
      }
    };
    try {
      return d.passkey === "unlock" ? (await f(), p(await y("none", !0))) : p(await y(d.passkey === "uv" ? "uv" : "none"));
    } catch (w) {
      if (d.passkey !== "unlock" && Vx(w, o))
        return await f(), p(await y("none", !0));
      throw w;
    }
  } catch (i) {
    throw De(i, "approve_release_failed");
  }
}
async function N8(e, t, n) {
  let r, i;
  if (await Ct(async (o) => {
    wi(e);
    const a = {
      kind: "signing-policy-downgrade",
      context: e,
      ...n ? { prfProbe: n } : {}
    }, s = async (l) => {
      wi(e);
      const u = await hn(a, o, l);
      if (u.kind !== "assertion") throw new h("authorization_result_invalid", "policy assertion is missing");
      if (r = Sf(u.assertion, e), n) {
        if (!u.prfProbe) throw new h("authorization_result_invalid", "policy prfProbe result is missing");
        i = u.prfProbe;
      }
    }, c = t.takeAuthorizationWindow();
    if (c) {
      await s(c);
      return;
    }
    wi(e);
    const d = Gv(e);
    await Ze(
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
  }), !r) throw new h("authorization_result_invalid", "policy assertion is missing");
  return { assertion: Sf(r, e), ...i ? { prfProbe: i } : {} };
}
async function D8(e, t) {
  try {
    const { context: n, prfProbe: r } = nO(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), { assertion: i, prfProbe: o } = await N8(n, t, r);
    return { challengeId: n.challengeId, assertion: i, ...o ? { prfProbe: o } : {} };
  } catch (n) {
    throw De(n, "policy_authorization_failed");
  }
}
async function F8(e, t, n) {
  let r, i;
  if (await Ct(async (o) => {
    Xn(e);
    const a = {
      kind: "standard-reveal",
      context: e,
      ...n ? { prfProbe: n } : {}
    }, s = async (l) => {
      Xn(e);
      const u = await hn(a, o, l);
      if (u.kind !== "assertion") throw new h("authorization_result_invalid", "standard reveal assertion is missing");
      if (r = Af(u.assertion, e), n) {
        if (!u.prfProbe) throw new h("authorization_result_invalid", "standard reveal prfProbe result is missing");
        i = u.prfProbe;
      }
    }, c = t.takeAuthorizationWindow();
    if (c) {
      await s(c);
      return;
    }
    Xn(e);
    const d = Jv(e);
    await Ze(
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
  }), !r) throw new h("authorization_result_invalid", "standard reveal assertion is missing");
  return { assertion: Af(r, e), ...i ? { prfProbe: i } : {} };
}
async function j8(e, t) {
  try {
    const { context: n, prfProbe: r } = uO(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), { assertion: i, prfProbe: o } = await F8(n, t, r);
    return { challengeId: n.challengeId, assertion: i, ...o ? { prfProbe: o } : {} };
  } catch (n) {
    throw De(n, "standard_reveal_authorization_failed");
  }
}
async function V8() {
  try {
    return await CO();
  } catch (e) {
    throw De(e, "standard_upgrade_begin_failed");
  }
}
function Zx(e, t) {
  const n = li(e);
  if (n.length === 0) throw new Error("passkey-not-configured");
  const r = n.filter(
    (c) => typeof c.credentialId == "string" && t.some((d) => d.credentialId === c.credentialId)
  );
  if (r.length === 0)
    throw new h("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = r[0].prfSalt, o = r.filter((c) => oe(c.prfSalt, i)), a = [], s = [];
  for (const c of o) {
    const d = G(c.credentialId);
    if (!a.some((l) => oe(l, d)) && (a.push(d), s.push(c.credentialId), s.length === 2))
      break;
  }
  return {
    credentialId: s[0],
    ...s.length > 1 ? { credentialIds: s } : {},
    prfSalt: ee(i)
  };
}
async function W8(e, t, n, r) {
  $c(e, t);
  const i = TO(e), o = Do(n);
  let a;
  o || (a = Zx(n, t.factors));
  let s;
  const c = a ? void 0 : ka(n);
  let d;
  try {
    if (await Ct(async (u) => {
      const f = Rn([u, i, ...c ? [c.signal] : []]);
      try {
        Cn(t), $c(e, t), c?.assertCurrent();
        const p = {
          kind: "standard-upgrade",
          context: t,
          ...a ? { prfUnlock: a } : {}
        }, y = async (b) => {
          Cn(t), $c(e, t), c?.assertCurrent();
          const v = await hn(p, f.signal, b);
          if (f.signal.aborted) throw Fe(f.signal);
          if ($c(e, t), c?.assertCurrent(), a) {
            if (v.kind !== "standard-upgrade-unlock")
              throw new h("authorization_result_invalid", "standard upgrade unlock assertion is missing");
            const x = rs(v.assertion, t);
            if (await OO(e, n, async () => {
              await Ds({
                wrapMeta: n,
                currentRpId: Je(),
                assertion: {
                  prfOutput: G(v.prfOutput),
                  prfSalt: G(v.prfSalt),
                  ...ki(x)
                },
                abortSignal: f.signal,
                onCommitted: (m) => {
                  d = m;
                }
              });
            }), f.signal.aborted) throw Fe(f.signal);
            d?.assertCurrent(), s = x;
            return;
          }
          if (v.kind !== "assertion")
            throw new h("authorization_result_invalid", "standard upgrade assertion is missing");
          if (!Do(n)) throw new Error("vault-locked");
          s = rs(v.assertion, t);
        }, w = r.takeAuthorizationWindow();
        if (w) {
          await y(w);
          return;
        }
        Cn(t);
        const g = Qv(t);
        await Ze(
          g,
          f.signal,
          (b) => bt({
            uiShowPending: mt,
            parentSurface: () => r.latestSurface(),
            visibilityTarget: b,
            requireParentSurface: !0
          }),
          () => y()
        );
      } finally {
        f.cleanup();
      }
    }), !s) throw new h("authorization_result_invalid", "standard upgrade assertion is missing");
    const l = rs(s, t);
    if (a)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !Do(n)) throw new Error("vault-locked");
    return RO(e, t, n), l;
  } catch (l) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    d?.release(), c?.release();
  }
}
async function q8(e, t) {
  try {
    const n = kO(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await W8(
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
async function G8(e) {
  const t = xO(e);
  try {
    return await po(
      async (n, r) => BO({
        upgradeSessionId: t.upgradeSessionId,
        requestId: t.requestId,
        items: t.items,
        vmk: n,
        wrapMeta: r
      }),
      { expectedWrapMeta: t.wrapMeta, renewOnSuccess: !0 }
    );
  } catch (n) {
    throw lx(t.upgradeSessionId), De(n, "standard_upgrade_complete_failed");
  }
}
function Z8(e) {
  const t = _O(e);
  return lx(t.upgradeSessionId), { cancelled: !0 };
}
async function Y8() {
  try {
    return await CP();
  } catch (e) {
    throw De(e, "standard_upgrade_begin_failed");
  }
}
async function X8(e, t, n, r) {
  Ec(e, t);
  const i = TP(e), o = Do(n);
  let a;
  o || (a = Zx(n, t.factors));
  let s;
  const c = a ? void 0 : ka(n);
  let d;
  try {
    if (await Ct(async (u) => {
      const f = Rn([u, i, ...c ? [c.signal] : []]);
      try {
        ht(t.expiresAt), Ec(e, t), c?.assertCurrent();
        const p = {
          kind: "standard-upgrade-key",
          context: t,
          ...a ? { prfUnlock: a } : {}
        }, y = async (b) => {
          ht(t.expiresAt), Ec(e, t), c?.assertCurrent();
          const v = await hn(p, f.signal, b);
          if (f.signal.aborted) throw Fe(f.signal);
          if (Ec(e, t), c?.assertCurrent(), a) {
            if (v.kind !== "standard-upgrade-unlock")
              throw new h("authorization_result_invalid", "standard upgrade key unlock assertion is missing");
            const x = es(v.assertion, t);
            if (await OP(e, n, async () => {
              await Ds({
                wrapMeta: n,
                currentRpId: Je(),
                assertion: {
                  prfOutput: G(v.prfOutput),
                  prfSalt: G(v.prfSalt),
                  ...ki(x)
                },
                abortSignal: f.signal,
                onCommitted: (m) => {
                  d = m;
                }
              });
            }), f.signal.aborted) throw Fe(f.signal);
            d?.assertCurrent(), s = x;
            return;
          }
          if (v.kind !== "assertion")
            throw new h("authorization_result_invalid", "standard upgrade key assertion is missing");
          if (!Do(n)) throw new Error("vault-locked");
          s = es(v.assertion, t);
        }, w = r.takeAuthorizationWindow();
        if (w) {
          await y(w);
          return;
        }
        ht(t.expiresAt);
        const g = f0(t);
        await Ze(
          g,
          f.signal,
          (b) => bt({
            uiShowPending: mt,
            parentSurface: () => r.latestSurface(),
            visibilityTarget: b,
            requireParentSurface: !0
          }),
          () => y()
        );
      } finally {
        f.cleanup();
      }
    }), !s) throw new h("authorization_result_invalid", "standard upgrade key assertion is missing");
    const l = es(s, t);
    if (a)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !Do(n)) throw new Error("vault-locked");
    return RP(e, t, n), l;
  } catch (l) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    d?.release(), c?.release();
  }
}
async function J8(e, t) {
  try {
    const n = _P(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await X8(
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
async function Q8(e) {
  const t = SP(e);
  try {
    return await po(
      async (n, r) => BP({
        upgradeSessionId: t.upgradeSessionId,
        requestId: t.requestId,
        blindBox: t.blindBox,
        vmk: n,
        wrapMeta: r
      }),
      { expectedWrapMeta: t.wrapMeta, renewOnSuccess: !0 }
    );
  } catch (n) {
    throw u0(t.upgradeSessionId), De(n, "standard_upgrade_complete_failed");
  }
}
function eB(e) {
  const t = AP(e);
  return u0(t.upgradeSessionId), { cancelled: !0 };
}
async function tB(e, t) {
  let n;
  try {
    const { context: r, stagedEnvelope: i } = l0(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), a = Ut(i).vmkWrapMeta;
    return qs(), Ms(), jt({ broadcast: !1, reason: "manual-lock" }), await Ct(async (s) => {
      ht(r.expiresAt, Date.now(), 33e4);
      const c = {
        kind: "standard-upgrade-key-verify",
        context: r,
        stagedEnvelope: i
      }, d = async (f) => {
        ht(r.expiresAt, Date.now(), 33e4);
        const p = await hn(c, s, f);
        if (s.aborted) throw Fe(s);
        if (p.kind !== "unlock")
          throw new h("authorization_result_invalid", "standard upgrade key verification unlock is missing");
        await Ds({
          wrapMeta: a,
          currentRpId: Je(),
          assertion: {
            prfOutput: G(p.prfOutput),
            prfSalt: G(p.prfSalt),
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
      const u = p0(r);
      await Ze(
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
    }), n?.assertCurrent(), await po(
      async (s, c) => $P({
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
let $s = null, to = null, Tn = null, Rf = null;
function Yx(e = !1) {
  const t = to;
  if (to = null, !(!t || !e)) {
    t.handle.dismiss();
    try {
      t.handle.target.closed || t.handle.target.close();
    } catch {
    }
  }
}
function Ea() {
  const e = Rf;
  Rf = null, e?.();
}
function nB(e) {
  Ea(), Rf = uI(e);
}
function zh() {
  Tn && Tn.abort(new h("authorization_cancelled", "passkey rotation superseded", !0));
  const e = new AbortController();
  return Tn = e, e;
}
function Hh(e) {
  Tn === e && (Tn = null);
}
function rB(e) {
  const t = Tn;
  Tn = null, t?.abort(new h("authorization_cancelled", e, !0));
}
function no(e = !0) {
  const t = $s;
  if ($s = null, !!t && (clearTimeout(t.timer), t.cleanup(), e)) {
    t.handle.dismiss();
    try {
      t.handle.target.closed || t.handle.target.close();
    } catch {
    }
  }
}
const Xx = "passkey-rotate-switched-to-revoke";
function iB(e) {
  return e instanceof Error && e.message === Xx;
}
function oB() {
  const e = Tn;
  Tn = null, e?.abort(new Error(Xx));
}
function un(e = "passkey rotation cancelled") {
  rB(e), no(!0), Ea(), Ih(e);
}
function Jx(e, t) {
  if (no(!0), !t.isOpen()) return;
  const n = Ch(e), r = () => no(!0);
  n.addEventListener("abort", r, { once: !0 });
  const i = setTimeout(() => {
    no(!0), Ea(), Ih("passkey rotation handoff timed out");
  }, If);
  $s = {
    rotationId: e,
    handle: t,
    timer: i,
    cleanup: () => n.removeEventListener("abort", r)
  };
}
function aB(e) {
  const t = $s;
  if (t) {
    if (t.rotationId !== e) {
      no(!0);
      return;
    }
    return $s = null, clearTimeout(t.timer), t.cleanup(), t.handle;
  }
}
function Qx(e) {
  const t = Ie.getPinnedParentOrigin();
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
async function sB(e, t) {
  let n, r;
  try {
    const i = Ah(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    Ne(i.wrapMeta).root_meta === void 0 && Qx(i.context.vaultHost), un("passkey rotation superseded"), qs(), Ms(), jt({ broadcast: !0, reason: "manual-lock" });
    const o = dR();
    r = zh(), nB(Tp(i.wrapMeta));
    const a = !Uh();
    let s;
    if (await Ct(
      async (f) => {
        const p = Rn([f, r.signal]);
        try {
          Zt(i.context.expiresAt);
          const y = Ne(i.wrapMeta).copies, w = i.context.mode === "replace" && y.length === 2, g = {
            kind: "passkey-rotate-authorize",
            context: i.context,
            wrapMeta: i.wrapMeta,
            ...i.existingProviderId !== void 0 ? { existingProviderId: i.existingProviderId } : {},
            ...i.uiContext ? { uiContext: i.uiContext } : {},
            ...w ? { twoKey: !0 } : {}
          }, b = async (m) => {
            Zt(i.context.expiresAt);
            const k = await hn(
              g,
              p.signal,
              m,
              a ? {
                onKeepOpen: (O) => {
                  n?.dismiss(), n = O;
                }
              } : {}
            );
            if (p.signal.aborted) throw Fe(p.signal);
            if (k.kind !== "passkey-rotate-unlock")
              throw new h("authorization_result_invalid", "passkey rotation unlock result is missing");
            s = k;
          }, v = t.takeAuthorizationWindow();
          if (v) {
            await b(v);
            return;
          }
          const x = w0(i.context, {
            ...i.existingProviderId !== void 0 ? { existingProviderId: i.existingProviderId } : {},
            ...i.uiContext ? { uiContext: i.uiContext } : {},
            ...w ? { twoKey: !0 } : {}
          });
          await Ze(
            x,
            p.signal,
            (m) => bt({
              uiShowPending: mt,
              parentSurface: () => t.latestSurface(),
              visibilityTarget: m,
              requireParentSurface: !0
            }),
            () => b()
          );
        } finally {
          p.cleanup();
        }
      },
      { preservePasskeyRotateCustody: !0 }
    ), r.signal.aborted) throw Fe(r.signal);
    if (!s)
      throw new h("authorization_result_invalid", "passkey rotation unlock result is missing");
    const c = G(s.prfOutput), d = G(s.prfSalt);
    let l;
    try {
      if (r.signal.aborted) throw Fe(r.signal);
      l = await pR({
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
    if (Ch(i.context.rotationId).addEventListener("abort", () => Ea(), { once: !0 }), n) {
      const f = n;
      n = void 0, Jx(i.context.rotationId, f);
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
    throw r && Tn === r && un("passkey rotation authorize failed"), De(i, "passkey_rotate_authorize_failed");
  } finally {
    r && Hh(r);
  }
}
function jg(e, t, n) {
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
async function cB(e, t) {
  let n, r, i, o, a, s, c = !1, d = !1, l = !1, u = !1, f = !1;
  Yx(!1);
  try {
    n = _x(e), td(n), r = Su(n.rotationId), f = Uc(n.rotationId), i = Ch(n.rotationId), o = aB(n.rotationId);
  } catch (B) {
    throw B instanceof gi || un("passkey rotation create validation failed"), De(B, "passkey_rotate_create_failed");
  }
  const p = r.vaultHost, y = r.expiresAtMs, w = r.prfSalt, g = n.existingProviderId ?? r.existingProviderId, b = r.mode === "replace" && r.oldCopyCount === 2, v = r.mode !== void 0, x = zh();
  let m, k = 0, O = !1;
  try {
    if (await Ct(
      async (F) => {
        const q = new AbortController(), I = () => {
          const _ = Fe(i), S = _ instanceof h && (_.code === "passkey_rotate_expired" || _.code === "context_expired");
          (!O || S) && q.abort(_);
        };
        i.aborted ? I() : i.addEventListener("abort", I, { once: !0 });
        const E = Rn([F, q.signal, x.signal]);
        try {
          td(n);
          const _ = {
            kind: "passkey-rotate-create",
            rotationId: n.rotationId,
            ...r.mode !== void 0 ? { mode: r.mode } : {},
            ...b ? { twoKey: !0 } : {},
            ...r.mode !== void 0 ? { existingProviderId: g } : {},
            ...n.uiContext ? { uiContext: n.uiContext } : {},
            vaultHost: p,
            vaultUserHandle: n.vaultUserHandle,
            authzRegistrationOptions: n.authzRegistrationOptions,
            expiresAtMs: y,
            ...w !== void 0 ? { prfSalt: w } : {},
            ...r.rejectedCredentialIds.length > 0 ? { rejectedCredentialIds: r.rejectedCredentialIds.map((A) => ee(A)) } : {},
            ...v ? { retriesRemaining: r.retriesRemaining, interactiveStep2: !0 } : {}
          }, S = (A, R) => {
            if (!E.signal.aborted) {
              if (A.type === "passkey-rotate-step2-created-notice") {
                f = !0, lR(n.rotationId);
                return;
              }
              if (A.type === "passkey-rotate-step2-revoke") {
                if (!b) return;
                try {
                  Px(n.rotationId);
                } catch ($) {
                  R.reject($);
                  return;
                }
                d = !0, R.resolve({ kind: "passkey-rotate-revoke-chosen" }, !0);
                return;
              }
              if (A.type === "passkey-rotate-step2-confirm-legacy-apple") {
                (async () => {
                  O = !0;
                  try {
                    const $ = await yR({
                      rotationId: n.rotationId,
                      attemptId: A.attemptId,
                      confirmedInTopLevelWindow: !0
                    });
                    if (!$) {
                      O = !1;
                      return;
                    }
                    R.post({ type: "passkey-rotate-step2-done", id: A.id }), R.resolve(
                      {
                        kind: "passkey-rotate-step2-completed",
                        result: $
                      },
                      !0
                    );
                  } catch ($) {
                    if (O = !1, $ instanceof gi) return;
                    if ($ instanceof h && ($.code === "context_expired" || $.code === "passkey_rotate_expired")) {
                      f = !0, R.post({
                        type: "passkey-rotate-step2-expired",
                        id: A.id,
                        outcome: "unknown",
                        flow: r.mode ?? "replace"
                      }), R.reject(
                        new h("passkey_rotate_expired", "passkey rotation expired", !0, void 0, { madePasskey: !0 }),
                        !0
                      );
                      return;
                    }
                    R.reject($);
                  }
                })();
                return;
              }
              if (A.type === "passkey-rotate-step2-error") {
                if (typeof A.attemptId != "number" || A.attemptId <= k) return;
                k = A.attemptId;
                try {
                  const $ = Sg(n), L = fR({
                    rotationId: n.rotationId,
                    attemptId: $.attemptId,
                    code: A.code,
                    ...A.createdCredentialId ? { rejectedCredentialId: A.createdCredentialId } : {},
                    ...A.fromInvalidState ? { fromInvalidState: !0 } : {}
                  });
                  if (f = f || L.madePasskey || !!A.createdCredentialId, L.keptAlive) {
                    const Z = A.code === "passkey_prf_unavailable" ? "unsupported" : A.code === "passkey_same_store_blocked" ? "held" : A.code === "passkey_same_store" || A.code === "passkey_same_store_apple" ? "same-place" : null;
                    R.post({
                      type: "passkey-rotate-step2-feedback",
                      id: A.id,
                      nextAttemptId: $.attemptId + 1,
                      refusal: Z,
                      retriesRemaining: L.retriesRemaining,
                      rejectedCredentialIds: L.rejectedCredentialIds.map((j) => ee(j))
                    });
                  } else
                    R.post({
                      type: "passkey-rotate-step2-expired",
                      id: A.id,
                      outcome: "unknown",
                      flow: r.mode ?? "replace"
                    }), R.reject(
                      new h("passkey_rotate_expired", "passkey creation retry limit reached", !0, void 0, {
                        madePasskey: f
                      }),
                      !0
                    );
                } catch ($) {
                  if ($ instanceof h && $.code === "passkey_rotate_retries_exhausted") {
                    f = f || Uc(n.rotationId) || !!A.createdCredentialId, R.post({
                      type: "passkey-rotate-step2-expired",
                      id: A.id,
                      outcome: "unknown",
                      flow: r.mode ?? "replace"
                    }), R.reject(
                      new h("passkey_rotate_expired", "passkey creation retry limit reached", !0, void 0, {
                        madePasskey: f
                      }),
                      !0
                    );
                    return;
                  }
                  R.reject($);
                }
                return;
              }
              if (A.type === "passkey-rotate-step2-attempt") {
                if (typeof A.attemptId != "number" || A.attemptId <= k) {
                  A.prfOutput instanceof Uint8Array && A.prfOutput.fill(0), A.prfSalt instanceof Uint8Array && A.prfSalt.fill(0);
                  return;
                }
                k = A.attemptId;
                const $ = A.prfOutput instanceof Uint8Array ? A.prfOutput : G(A.prfOutput), L = A.prfSalt instanceof Uint8Array ? A.prfSalt : G(A.prfSalt);
                let Z;
                try {
                  Z = Sg(n);
                } catch (j) {
                  if ($.fill(0), L.fill(0), j instanceof h && j.code === "passkey_rotate_retries_exhausted") {
                    f = !0, R.post({
                      type: "passkey-rotate-step2-expired",
                      id: A.id,
                      outcome: "unknown",
                      flow: r.mode ?? "replace"
                    }), R.reject(
                      new h("passkey_rotate_expired", "passkey creation retry limit reached", !0, void 0, {
                        madePasskey: !0
                      }),
                      !0
                    );
                    return;
                  }
                  j instanceof gi || R.reject(j);
                  return;
                }
                (async () => {
                  O = !0;
                  try {
                    const j = await Ag({
                      rotationId: n.rotationId,
                      serverNonce: n.serverNonce,
                      vaultUserHandle: n.vaultUserHandle,
                      rpId: Je(),
                      createdCredential: { credentialId: A.credentialId },
                      createdRegistration: A.registration,
                      ...n.records !== void 0 ? { records: n.records } : {},
                      ...n.existingProviderId !== void 0 ? { existingProviderId: n.existingProviderId } : {},
                      prfOutput: $,
                      prfSalt: L,
                      claimedAttemptId: Z.attemptId
                    });
                    R.post({ type: "passkey-rotate-step2-done", id: A.id }), R.resolve(
                      {
                        kind: "passkey-rotate-step2-completed",
                        result: { ...j, registration: A.registration }
                      },
                      !0
                    );
                  } catch (j) {
                    if (O = !1, j instanceof yx && qo()) {
                      f = !0;
                      const M = Su(n.rotationId);
                      R.post({
                        type: "passkey-rotate-step2-feedback",
                        id: A.id,
                        nextAttemptId: j.attemptId + 1,
                        refusal: "legacy-apple-unconfirmed",
                        confirmAttemptId: j.attemptId,
                        retriesRemaining: M.retriesRemaining,
                        rejectedCredentialIds: M.rejectedCredentialIds.map((D) => ee(D))
                      });
                      return;
                    }
                    if (j instanceof h && Wo(j.code) && qo()) {
                      f = !0;
                      const M = Su(n.rotationId);
                      R.post({
                        type: "passkey-rotate-step2-feedback",
                        id: A.id,
                        nextAttemptId: Z.attemptId + 1,
                        refusal: j.code === "passkey_prf_unavailable" ? "unsupported" : "same-place",
                        retriesRemaining: M.retriesRemaining,
                        rejectedCredentialIds: M.rejectedCredentialIds.map((D) => ee(D))
                      });
                      return;
                    }
                    if (j instanceof h && Wo(j.code)) {
                      f = !0, R.post({
                        type: "passkey-rotate-step2-expired",
                        id: A.id,
                        outcome: "unknown",
                        flow: r.mode ?? "replace"
                      }), R.reject(
                        new h("passkey_rotate_expired", "passkey creation retry limit reached", !0, void 0, {
                          madePasskey: !0
                        }),
                        !0
                      );
                      return;
                    }
                    if (j instanceof h && (j.code === "context_expired" || j.code === "passkey_rotate_expired")) {
                      f = !0, R.post({
                        type: "passkey-rotate-step2-expired",
                        id: A.id,
                        outcome: "unknown",
                        flow: r.mode ?? "replace"
                      }), R.reject(
                        new h("passkey_rotate_expired", "passkey rotation expired", !0, void 0, { madePasskey: !0 }),
                        !0
                      );
                      return;
                    }
                    R.reject(j);
                  } finally {
                    L.fill(0);
                  }
                })();
              }
            }
          }, C = async (A, R) => {
            td(n);
            let $ = !1;
            try {
              const L = await hn(_, E.signal, A, {
                knownTarget: R,
                onPosted: () => {
                  $ = !0;
                },
                onKeepOpen: (Z) => {
                  a = Z;
                },
                onExpiredWindow: (Z) => {
                  f = f || Uc(n.rotationId), s = Z;
                },
                ...v ? { onStep2Message: S } : {}
              });
              if (L.kind === "passkey-rotate-step2-completed") {
                if (F.aborted) throw Fe(F);
                if (x.signal.aborted) throw Fe(x.signal);
                m = L;
                return;
              }
              if (E.signal.aborted) throw Fe(E.signal);
              if (L.kind !== "passkey-rotate-created" && L.kind !== "passkey-rotate-revoke-chosen")
                throw new h("authorization_result_invalid", "passkey rotation creation result is missing");
              m = L;
            } catch (L) {
              throw R && !$ && Kh(L) ? new Error("waiting-window-gone") : L;
            }
          };
          if (o?.isOpen())
            try {
              await C(o.id, o.target);
              return;
            } catch (A) {
              if (!(A instanceof Error && A.message === "waiting-window-gone")) throw A;
            }
          const z = t.takeAuthorizationWindow();
          if (z) {
            await C(z);
            return;
          }
          const P = sf(p, {
            ...r.mode !== void 0 ? { mode: r.mode } : {},
            ...b ? { twoKey: !0 } : {},
            existingProviderId: g,
            ...n.uiContext ? { uiContext: n.uiContext } : {}
          });
          await Ze(
            P,
            E.signal,
            (A) => bt({
              uiShowPending: mt,
              parentSurface: () => t.latestSurface(),
              visibilityTarget: A,
              requireParentSurface: !0
            }),
            () => C()
          );
        } finally {
          i.removeEventListener("abort", I), E.cleanup();
        }
      },
      { preservePasskeyRotateCustody: !0 }
    ), x.signal.aborted) throw Fe(x.signal);
    if (!m)
      throw new h("authorization_result_invalid", "passkey rotation creation result is missing");
    if (m.kind === "passkey-rotate-revoke-chosen") {
      if (d = !0, a) {
        const F = a;
        a = void 0, Jx(n.rotationId, F);
      }
      return { action: "revoke", rotationId: n.rotationId };
    }
    if (m.kind === "passkey-rotate-step2-completed")
      return c = !0, l = !0, jg(
        m.result,
        m.result.registration,
        m.result.confirmLegacyNotApple
      );
    if (m.kind !== "passkey-rotate-created")
      throw new h("authorization_result_invalid", "passkey rotation creation result is missing");
    const B = m, K = B.prfOutput instanceof Uint8Array ? B.prfOutput : G(B.prfOutput), T = B.prfSalt instanceof Uint8Array ? B.prfSalt : G(B.prfSalt);
    try {
      if (x.signal.aborted) throw Fe(x.signal);
      const F = await Ag({
        rotationId: n.rotationId,
        serverNonce: n.serverNonce,
        vaultUserHandle: n.vaultUserHandle,
        rpId: Je(),
        createdCredential: { credentialId: B.credentialId },
        createdRegistration: B.registration,
        ...n.records !== void 0 ? { records: n.records } : {},
        ...n.existingProviderId !== void 0 ? { existingProviderId: n.existingProviderId } : {},
        prfOutput: K,
        prfSalt: T
      });
      return c = !0, jg(F, B.registration);
    } finally {
      T.fill(0);
    }
  } catch (B) {
    const K = B instanceof h && Wo(B.code) && qo();
    if (B instanceof h && B.code === "passkey_rotate_expired") {
      const T = !!(B.madePasskey || f || Uc(n.rotationId));
      throw un("passkey rotation expired"), s?.isOpen() && (u = !0, to = {
        handle: s,
        flow: r.mode ?? "replace"
      }, s = void 0), new h("passkey_rotate_expired", B.message, !0, void 0, { madePasskey: T });
    }
    throw iB(B) || K ? d = !0 : !c && Tn === x && un("passkey rotation create failed"), De(B, "passkey_rotate_create_failed");
  } finally {
    if (Hh(x), o && !d && !u && !l) {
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
    c && (Ea(), no(!l));
  }
}
async function dB(e, t) {
  let n, r, i;
  try {
    if (qo())
      throw new h("rotation_fresh_sandbox_required", "verify in a fresh sandbox");
    const o = Eh(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    i = o.context.mode, Ne(o.stagedNewWrapMeta).root_meta === void 0 && Qx(o.context.vaultHost), qs(), Ms(), jt({ broadcast: !0, reason: "manual-lock" }), Yx(!1), n = zh();
    let a;
    if (await Ct(
      async (d) => {
        const l = Rn([d, n.signal]);
        try {
          Zt(o.context.expiresAt);
          const u = {
            kind: "passkey-rotate-verify",
            context: o.context,
            stagedNewWrapMeta: o.stagedNewWrapMeta,
            sampleRecord: o.sampleRecord,
            ...o.uiContext ? { uiContext: o.uiContext } : {}
          }, f = async (w) => {
            Zt(o.context.expiresAt);
            const g = await hn(u, l.signal, w, {
              onExpiredWindow: (b) => {
                r = b;
              }
            });
            if (l.signal.aborted) throw Fe(l.signal);
            if (g.kind !== "passkey-rotate-unlock")
              throw new h("authorization_result_invalid", "passkey rotation verification result is missing");
            a = g;
          }, p = t.takeAuthorizationWindow();
          if (p) {
            await f(p);
            return;
          }
          const y = cf(o.context, {
            ...o.uiContext?.newProviderId !== void 0 ? { newProviderId: o.uiContext.newProviderId } : {}
          });
          await Ze(
            y,
            l.signal,
            (w) => bt({
              uiShowPending: mt,
              parentSurface: () => t.latestSurface(),
              visibilityTarget: w,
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
    const s = G(a.prfOutput), c = G(a.prfSalt);
    try {
      if (n.signal.aborted) throw Fe(n.signal);
      return await gR({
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
      throw r?.isOpen() && (to = { handle: r, flow: i }, r = void 0), new h("passkey_rotate_expired", o.message, !0, void 0, { madePasskey: !0 });
    if (r) {
      r.dismiss();
      try {
        r.target.closed || r.target.close();
      } catch {
      }
    }
    throw De(o, "passkey_rotate_verify_failed");
  } finally {
    n && Hh(n);
  }
}
async function lB(e) {
  let t = !1;
  try {
    const n = Sx(e);
    oB(), Px(n.rotationId);
    const r = await wR(n);
    return t = !0, r;
  } catch (n) {
    throw un("passkey rotation revoke failed"), De(n, "passkey_rotate_revoke_failed");
  } finally {
    t && (Ea(), no(!0));
  }
}
function uB() {
  return un("passkey rotation cancelled"), { ok: !0 };
}
async function fB(e) {
  if (qo())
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
  const o = to;
  if (!o || !o.handle.isOpen())
    return to = null, { ok: !0, delivered: !1 };
  try {
    return o.handle.target.postMessage(
      {
        type: "passkey-rotate-step2-expired",
        build: pe,
        id: o.handle.id,
        outcome: r,
        flow: i
      },
      window.location.origin
    ), { ok: !0, delivered: !0 };
  } catch {
    return to = null, { ok: !0, delivered: !1 };
  }
}
async function pB(e) {
  const t = p8(e);
  try {
    const n = await CI(t.webauthn);
    return { challengeId: t.challengeId, assertion: n };
  } catch (n) {
    throw De(n, "delete_authz_failed");
  }
}
function hB() {
  const e = Ff();
  if (e.get("mode") !== "setup") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && Tl({ locale: t, theme: n });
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
    f = C8(u);
  } catch {
    d.disabled = !0, ae(l, "setup.requestInvalid");
    return;
  }
  const p = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${Lx}${r}`), y = (w) => {
    const g = De(w, "setup_create_failed"), b = {
      type: "setup-error",
      build: pe,
      id: r,
      code: g.code,
      message: g.message,
      retryable: g.retryable
    };
    R8(r, g), p?.postMessage(b);
    try {
      window.opener?.postMessage(b, window.location.origin);
    } catch {
    }
    d.disabled = !1, ae(l, Re(g.message));
  };
  d.addEventListener("click", () => {
    d.disabled = !0, ae(l, "setup.passkeyPrompt");
    let w;
    try {
      w = Up({
        rpId: Je(),
        vaultUserHandle: f.vaultUserHandle,
        displayName: f.displayName,
        authzCreationOptions: f.authzCreationOptions
      });
    } catch (g) {
      y(g);
      return;
    }
    w.then((g) => {
      const b = { type: "setup-created", build: pe, id: r, result: g };
      O8(r, g), p?.postMessage(b);
      try {
        window.opener?.postMessage(b, window.location.origin);
      } catch {
      }
      ae(l, "setup.created"), setTimeout(() => window.close(), 250);
    }).catch(y);
  });
}
function yB() {
  const e = Ff();
  if (e.get("mode") !== "authorize") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && Tl({ locale: t, theme: n });
  const r = e.get("id"), o = document.getElementById("page")?.querySelector(".card"), a = o?.querySelector(".body");
  if (!r || !o || !a || (a.classList.add("waiting"), ae(a, window.opener ? "authorize.waiting" : "authorize.waitingLong"), !window.opener)) return;
  const s = () => {
    const m = window.opener;
    if (!m) return [];
    const k = [m];
    try {
      for (let O = 0; O < m.frames.length; O += 1) k.push(m.frames[O]);
    } catch {
    }
    return k;
  };
  let c = null;
  const d = (m) => {
    try {
      c?.postMessage(m, window.location.origin);
    } catch {
    }
  };
  let l = !1, u = !1, f = "none", p = null, y = null, w = null;
  const g = setTimeout(() => ae(a, "authorize.waitingLong"), r8), b = () => {
    if (!l)
      for (const m of u ? c ? [c] : [] : s())
        try {
          m.postMessage({ type: "authorization-ready", build: pe, id: r }, window.location.origin);
        } catch {
        }
  }, v = (m) => {
    if (l) return;
    l = !0, w && clearInterval(w), y && clearTimeout(y), clearTimeout(g), a.classList.remove("waiting"), document.body.classList.add("setup-mode");
    const k = new AbortController(), O = u;
    if (!(!O || (f === "passkey-rotate" ? "kind" in m && m.kind === "passkey-rotate-create" && m.rotationId === p : "kind" in m ? m.kind === "protected-display" : m.passkey === "none" && !m.keepOpen))) {
      d({ type: "authorization-error", build: pe, id: r, code: "authorization_request_invalid", message: "authorization follow-up is not allowed", retryable: !1 }), setTimeout(() => window.close(), 250);
      return;
    }
    const K = !O && ("kind" in m && m.kind === "passkey-rotate-authorize" && m.keepOpen === !0 || !("kind" in m) && m.keepOpen === !0);
    K || window.removeEventListener("message", x);
    const T = (M) => {
      window.removeEventListener("message", x);
      const D = De(M, M instanceof Error && M.message === "operation-cancelled" ? "authorization_cancelled" : "authorization_failed");
      d({
        type: "authorization-error",
        build: pe,
        id: r,
        ...D.toPayload()
      }), setTimeout(() => window.close(), 250);
    }, F = (M, D) => {
      M.then(
        () => {
          try {
            d({ type: "authorization-approved", build: pe, id: r, result: D() }), K ? q() : setTimeout(() => window.close(), 250);
          } catch (H) {
            T(H);
          }
        },
        T
      );
    }, q = () => {
      const M = "kind" in m && m.kind === "passkey-rotate-authorize";
      if (u = !0, f = M ? "passkey-rotate" : "legacy", p = M ? m.context.rotationId : null, l = !1, M) {
        const D = FP(m.context.mode, m.context.vaultHost), H = bn(D.title, D.subtitle);
        H.body.classList.add("waiting"), ae(H.body, D.status), y = setTimeout(() => {
          l = !0, w && clearInterval(w), window.removeEventListener("message", x), H.body.classList.remove("waiting"), window.close();
        }, If);
      } else {
        const D = bn("authorize.continuingTitle", "kind" in m ? Re("") : m.prompt.subtitle);
        D.body.classList.add("waiting"), ae(D.body, "authorize.continuing"), y = setTimeout(() => {
          l = !0, w && clearInterval(w), window.removeEventListener("message", x), D.body.classList.remove("waiting"), ae(D.body, "authorize.continueInAvibe"), setTimeout(() => window.close(), o8);
        }, i8);
      }
      b(), w = setInterval(b, 500);
    };
    if ("kind" in m && m.kind === "protected-display") {
      const M = Math.min(Date.now() + Mn, m.notAfter ?? Number.POSITIVE_INFINITY);
      if (M <= Date.now()) {
        T(new h("authorization_window_timeout", "the unlocked session already ended", !0));
        return;
      }
      const D = () => k.abort(new h("authorization_window_timeout", "secure window display expired", !0)), H = () => {
        Date.now() >= M && D();
      }, U = () => k.abort(new h("authorization_window_closed", "secure window was closed", !0)), N = setTimeout(D, Math.max(0, M - Date.now()));
      window.addEventListener("pagehide", U, { once: !0 });
      for (const Y of ["pageshow", "focus", "visibilitychange"]) window.addEventListener(Y, H);
      const V = KR({
        name: m.name,
        abortSignal: k.signal,
        rows: m.rows.map((Y) => {
          const X = Y.copyChallenge;
          return {
            label: Y.label,
            value: new TextEncoder().encode(Y.value),
            ...Y.fieldType !== void 0 ? { fieldType: Y.fieldType } : {},
            ...X ? {
              prepareCopy: async (Q) => {
                await Lg({ wrapMeta: m.wrapMeta, challenge: X, abortSignals: [Q, k.signal] });
              }
            } : {}
          };
        })
      }).finally(() => {
        clearTimeout(N), window.removeEventListener("pagehide", U);
        for (const Y of ["pageshow", "focus", "visibilitychange"]) window.removeEventListener(Y, H);
      });
      F(V, () => ({ kind: "displayed" }));
      return;
    }
    if ("kind" in m) {
      if (m.kind === "protected-hd-wallet") {
        let U;
        const N = () => k.abort(new h("authorization_cancelled", "protected HD window closed", !0)), V = setTimeout(() => k.abort(new h("authorization_window_timeout", "protected HD window expired", !0)), lo(m));
        window.addEventListener("pagehide", N, { once: !0 });
        const Y = zR(m, k.signal, QR).then((X) => {
          U = X;
        }).catch((X) => {
          throw xr(X) || X instanceof Error && ["operation-cancelled", "passkey-cancelled"].includes(X.message) ? new h("authorization_cancelled", "protected HD operation cancelled", !0) : X;
        }).finally(() => {
          clearTimeout(V), window.removeEventListener("pagehide", N);
        });
        F(Y, () => {
          if (k.signal.aborted) throw Fe(k.signal);
          if (lo(m), !U) throw new h("authorization_result_invalid", "protected HD result is missing");
          return U;
        });
        return;
      }
      if (m.kind === "standard-reveal") {
        let U;
        try {
          U = Xn(m.context);
        } catch (de) {
          T(de);
          return;
        }
        let N, V;
        const Y = Jv(m.context, { hideCancel: window.self === window.top }), X = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), Q = setTimeout(
          () => k.abort(new h("standard_reveal_context_expired", "reveal authorization has expired", !0)),
          U
        );
        window.addEventListener("pagehide", X, { once: !0 }), F(
          Ze(
            Y,
            k.signal,
            (de) => bt({
              uiShowPending: mt,
              visibilityTarget: de,
              requireParentSurface: !0
            }),
            async () => {
              Xn(m.context);
              const de = await pO(m.context, k.signal, m.prfProbe);
              N = de.assertion, V = de.prfProbe;
            }
          ).finally(() => {
            clearTimeout(Q), window.removeEventListener("pagehide", X);
          }),
          () => {
            if (!N) throw new h("authorization_result_invalid", "standard reveal assertion is missing");
            return { kind: "assertion", assertion: N, ...V ? { prfProbe: V } : {} };
          }
        );
        return;
      }
      if (m.kind === "standard-upgrade") {
        let U;
        try {
          U = Cn(m.context);
        } catch (Q) {
          T(Q);
          return;
        }
        let N;
        const V = Qv(m.context, { hideCancel: window.self === window.top }), Y = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), X = setTimeout(
          () => k.abort(new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0)),
          U
        );
        window.addEventListener("pagehide", Y, { once: !0 }), F(
          Ze(
            V,
            k.signal,
            (Q) => bt({
              uiShowPending: mt,
              visibilityTarget: Q,
              requireParentSurface: !0
            }),
            async () => {
              Cn(m.context), N = await AO(m.context, k.signal, m.prfUnlock);
            }
          ).finally(() => {
            clearTimeout(X), window.removeEventListener("pagehide", Y);
          }),
          () => {
            if (!N) throw new h("authorization_result_invalid", "standard upgrade assertion is missing");
            return N;
          }
        );
        return;
      }
      if (m.kind === "standard-upgrade-key") {
        let U;
        try {
          U = ht(m.context.expiresAt);
        } catch (Q) {
          T(Q);
          return;
        }
        let N;
        const V = f0(m.context, { hideCancel: window.self === window.top }), Y = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), X = setTimeout(
          () => k.abort(new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0)),
          U
        );
        window.addEventListener("pagehide", Y, { once: !0 }), F(
          Ze(
            V,
            k.signal,
            (Q) => bt({
              uiShowPending: mt,
              visibilityTarget: Q,
              requireParentSurface: !0
            }),
            async () => {
              ht(m.context.expiresAt), N = await IP(m.context, k.signal, m.prfUnlock);
            }
          ).finally(() => {
            clearTimeout(X), window.removeEventListener("pagehide", Y);
          }),
          () => {
            if (!N) throw new h("authorization_result_invalid", "standard upgrade key assertion is missing");
            return N;
          }
        );
        return;
      }
      if (m.kind === "standard-upgrade-key-verify") {
        let U, N;
        try {
          U = ht(m.context.expiresAt, Date.now(), 33e4), N = Ut(m.stagedEnvelope).vmkWrapMeta;
        } catch (de) {
          T(de);
          return;
        }
        let V;
        const Y = p0(m.context, { hideCancel: window.self === window.top }), X = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), Q = setTimeout(
          () => k.abort(new h("standard_upgrade_context_expired", "upgrade verification has expired", !0)),
          U
        );
        window.addEventListener("pagehide", X, { once: !0 }), F(
          Ze(
            Y,
            k.signal,
            (de) => bt({
              uiShowPending: mt,
              visibilityTarget: de,
              requireParentSurface: !0
            }),
            async () => {
              ht(m.context.expiresAt, Date.now(), 33e4);
              const de = li(N), re = await oa(de, Je(), k.signal);
              try {
                V = {
                  kind: "unlock",
                  prfOutput: ee(re.prfOutput),
                  prfSalt: ee(re.prfSalt),
                  ...re.credentialId ? { credentialId: re.credentialId } : {},
                  ...re.uv !== void 0 ? { uv: re.uv } : {},
                  ...re.authFlags ? { authFlags: re.authFlags } : {}
                };
              } finally {
                re.prfOutput.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(Q), window.removeEventListener("pagehide", X);
          }),
          () => {
            if (!V) throw new h("authorization_result_invalid", "standard upgrade key verification unlock is missing");
            return V;
          }
        );
        return;
      }
      if (m.kind === "passkey-rotate-authorize") {
        let U;
        try {
          U = Zt(m.context.expiresAt);
        } catch (re) {
          T(re);
          return;
        }
        const N = m.context.mode !== void 0;
        let V;
        const Y = w0(m.context, {
          // Always show 「取消」 on two-passkey cards (desktop and phone); only legacy 1-for-1 omits it.
          ...N ? {} : { hideCancel: window.self === window.top },
          ...m.existingProviderId !== void 0 ? { existingProviderId: m.existingProviderId } : {},
          ...m.uiContext ? { uiContext: m.uiContext } : {},
          ...m.twoKey ? { twoKey: !0 } : {}
        }), X = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), Q = setTimeout(
          () => k.abort(new h("context_expired", "passkey rotation expired", !0)),
          U
        );
        window.addEventListener("pagehide", X, { once: !0 }), F(
          (async () => {
            for (; !k.signal.aborted; ) {
              let re = !1;
              if (await Ze(
                Y,
                k.signal,
                (Ve) => bt({
                  uiShowPending: mt,
                  visibilityTarget: Ve,
                  requireParentSurface: !0
                }),
                async () => {
                  const Ve = Zt(m.context.expiresAt), zt = li(m.wrapMeta), Vt = kx(m.context), cr = m.context.factors.length === 1 ? m.context.factors[0].credentialId : void 0;
                  try {
                    const xe = await Ya(
                      zt,
                      Je(),
                      Vt,
                      k.signal,
                      Ve,
                      cr
                    );
                    try {
                      V = {
                        kind: "passkey-rotate-unlock",
                        assertion: xe.assertion,
                        prfOutput: ee(xe.prfOutput),
                        prfSalt: ee(xe.prfSalt)
                      };
                    } finally {
                      xe.prfOutput.fill(0);
                    }
                  } catch (xe) {
                    if (N && (xr(xe) || xe instanceof Error && xe.message === "passkey-cancelled")) {
                      if (Date.now() < Date.parse(m.context.expiresAt)) {
                        re = !0;
                        return;
                      }
                      throw new h("passkey_rotate_expired", "passkey rotation expired", !0, void 0, {
                        madePasskey: !1
                      });
                    }
                    throw xe;
                  }
                }
              ), V) return;
              if (!re)
                throw new h("authorization_result_invalid", "passkey rotation unlock result is missing");
            }
            throw k.signal.reason ?? new h("authorization_cancelled", "passkey rotation cancelled", !0);
          })().finally(() => {
            clearTimeout(Q), window.removeEventListener("pagehide", X);
          }),
          () => {
            if (!V) throw new h("authorization_result_invalid", "passkey rotation unlock result is missing");
            return V;
          }
        );
        return;
      }
      if (m.kind === "passkey-rotate-create") {
        const U = m.expiresAtMs - Date.now();
        if ((!Number.isFinite(U) || U <= 0) && !(m.interactiveStep2 && window.self === window.top)) {
          T(new h("context_expired", "passkey rotation expired", !0));
          return;
        }
        if (m.interactiveStep2 && window.self === window.top) {
          let Q = !1, de = !1, re = !1, Ve = "step2", zt = 1, Vt = m.retriesRemaining ?? Qn, cr, xe, fe = (m.rejectedCredentialIds ?? []).map((ze) => G(ze)), Be = null, nt;
          const kt = (ze, He) => {
            if (c) {
              try {
                if (He && He.length > 0) {
                  c.postMessage(ze, window.location.origin, He);
                  return;
                }
              } catch {
              }
              try {
                c.postMessage(ze, window.location.origin);
              } catch {
              }
            }
          }, xt = () => {
            clearTimeout(nt), window.removeEventListener("message", Xt), window.removeEventListener("pagehide", Ul), Be?.abort(new h("authorization_cancelled", "step 2 cancelled", !0)), Be = null;
            for (const ze of fe) ze.fill(0);
            fe = [];
          }, $r = (ze = "unknown", He = m.mode ?? "replace") => {
            if (re) return;
            Q = !0, de = !1, clearTimeout(nt), Be?.abort(new h("passkey_rotate_expired", "passkey rotation expired", !0)), Be = null;
            for (const ct of fe) ct.fill(0);
            fe = [];
            const yt = ww({ vaultHost: m.vaultHost, outcome: ze, flow: He }), dr = bn(yt.title, yt.subtitle);
            document.body.classList.add("confirming", "compact-confirm"), dr.card.classList.add("confirm-card", "compact-card"), Ro(dr.body, yt.passkeyRotate);
            const Ys = It("passkeyTwoKeys.close");
            Ys.addEventListener("click", () => {
              re = !0, xt(), window.close();
            }), dr.footer.append(Ys);
          }, rt = () => {
            Q || re || $r("unknown", m.mode ?? "replace");
          }, Yt = () => {
            if (Q || re) return;
            if (Date.now() >= m.expiresAtMs) {
              rt();
              return;
            }
            if (Ve === "reencrypting") {
              const ct = bn("passkeyTwoKeys.replaceTitle", Re(m.vaultHost));
              document.body.classList.add("confirming", "compact-confirm"), ct.card.classList.add("confirm-card", "compact-card"), Ro(ct.body, { stage: "two-keys-reencrypting", vaultHost: m.vaultHost });
              return;
            }
            const ze = Ve === "revoke" ? DP(m.vaultHost, {
              ...m.uiContext?.targetKey ? { targetKey: m.uiContext.targetKey } : {},
              ...m.uiContext?.otherKey ? { otherKey: m.uiContext.otherKey } : {}
            }) : sf(m.vaultHost, {
              ...m.mode !== void 0 ? { mode: m.mode } : {},
              ...m.twoKey ? { twoKey: !0 } : {},
              phone: Uh(),
              ...m.existingProviderId !== void 0 ? { existingProviderId: m.existingProviderId } : {},
              ...m.uiContext ? { uiContext: m.uiContext } : {},
              ...cr ? { refusal: cr } : {},
              ...xe !== void 0 ? { confirmAttemptId: xe } : {}
            }), He = bn(ze.title, ze.subtitle);
            document.body.classList.add("confirming", "compact-confirm"), He.card.classList.add("confirm-card", "compact-card"), Ro(He.body, ze.passkeyRotate);
            const yt = It(ze.cancelLabel ?? "common.cancel");
            yt.classList.add("secondary"), yt.disabled = de, yt.addEventListener("click", () => {
              if (!(Q || re || de)) {
                if (Date.now() >= m.expiresAtMs) {
                  rt();
                  return;
                }
                if (Ve === "revoke") {
                  Ve = "step2", Yt();
                  return;
                }
                re = !0, xt(), T(new h("authorization_cancelled", "passkey creation cancelled", !0));
              }
            });
            const dr = It(ze.confirmLabel), Ys = Ve === "step2" && Vt <= 0;
            if (dr.disabled = de || Ys, dr.addEventListener("click", () => {
              if (Q || re || de || Ve === "step2" && Vt <= 0) return;
              if (Date.now() >= m.expiresAtMs) {
                rt();
                return;
              }
              if (Ve === "revoke") {
                de = !0, Ve = "reencrypting", Yt(), d({
                  type: "passkey-rotate-step2-revoke",
                  build: pe,
                  id: r,
                  attemptId: zt
                });
                return;
              }
              const ct = zt;
              de = !0, dr.disabled = !0, yt.disabled = !0;
              const Wt = new AbortController();
              Be = Wt;
              const go = m.prfSalt ? G(m.prfSalt) : qu(), n1 = fe.map((wt) => new Uint8Array(wt));
              (async () => {
                try {
                  const wt = await iw({
                    rpId: Je(),
                    vaultUserHandle: m.vaultUserHandle,
                    displayName: "Avibe Vault",
                    authzCreationOptions: m.authzRegistrationOptions,
                    prfSalt: go,
                    abortSignal: Wt.signal,
                    extraExcludeCredentialIds: n1,
                    onCredentialCreated: (r1) => {
                      d({
                        type: "passkey-rotate-step2-created-notice",
                        build: pe,
                        id: r,
                        attemptId: ct,
                        credentialId: r1
                      });
                    }
                  });
                  if (Q || re || Wt.signal.aborted || Date.now() >= m.expiresAtMs) {
                    wt.prfOutput.fill(0), Date.now() >= m.expiresAtMs && rt();
                    return;
                  }
                  const Pi = wt.prfOutput, Xs = new Uint8Array(wt.prfSalt);
                  try {
                    kt(
                      {
                        type: "passkey-rotate-step2-attempt",
                        build: pe,
                        id: r,
                        attemptId: ct,
                        credentialId: wt.credentialId,
                        registration: wt.authzRegistration,
                        prfOutput: Pi,
                        prfSalt: Xs
                      },
                      [Pi.buffer, Xs.buffer]
                    );
                  } finally {
                    Pi.byteLength > 0 && Pi.fill(0), Xs.byteLength > 0 && Xs.fill(0);
                  }
                } catch (wt) {
                  if (Q || re || Wt.signal.aborted) return;
                  if (Date.now() >= m.expiresAtMs) {
                    rt();
                    return;
                  }
                  if (wt instanceof qc) {
                    d({
                      type: "passkey-rotate-step2-error",
                      build: pe,
                      id: r,
                      attemptId: ct,
                      code: "passkey_prf_unavailable",
                      ...wt.createdCredentialId ? { createdCredentialId: wt.createdCredentialId } : {}
                    });
                    return;
                  }
                  if (BI(wt)) {
                    d({
                      type: "passkey-rotate-step2-error",
                      build: pe,
                      id: r,
                      attemptId: ct,
                      code: "passkey_same_store_blocked",
                      fromInvalidState: !0
                    });
                    return;
                  }
                  if (xr(wt) || wt instanceof Error && wt.message === "passkey-cancelled") {
                    const Pi = RI(wt);
                    d({
                      type: "passkey-rotate-step2-error",
                      build: pe,
                      id: r,
                      attemptId: ct,
                      code: "passkey_cancelled",
                      ...Pi ? { createdCredentialId: Pi } : {}
                    });
                    return;
                  }
                  re = !0, xt(), T(wt);
                } finally {
                  Be === Wt && (Be = null), go.fill(0);
                }
              })();
            }), He.footer.append(yt, dr), ze.quietConfirmLabel && ze.quietConfirmAttemptId !== void 0) {
              if (ze.quietConfirmHint) {
                const go = document.createElement("p");
                go.className = "pk-two-aside dynamic", ae(go, ze.quietConfirmHint), He.footer.append(go);
              }
              const ct = ze.quietConfirmAttemptId, Wt = document.createElement("button");
              Wt.type = "button", Wt.className = "pk-two-quiet-btn dynamic", Wt.disabled = de, ae(Wt, ze.quietConfirmLabel), Wt.addEventListener("click", () => {
                if (!(Q || re || de)) {
                  if (Date.now() >= m.expiresAtMs) {
                    rt();
                    return;
                  }
                  de = !0, Wt.disabled = !0, dr.disabled = !0, yt.disabled = !0, d({
                    type: "passkey-rotate-step2-confirm-legacy-apple",
                    build: pe,
                    id: r,
                    attemptId: ct
                  });
                }
              }), He.footer.append(Wt);
            }
            if (ze.secondaryLinkLabel && Ve === "step2") {
              const ct = document.createElement("button");
              ct.type = "button", ct.className = "pk-two-link dynamic", ct.disabled = de, ae(ct, ze.secondaryLinkLabel), ct.addEventListener("click", () => {
                if (!(Q || re || de)) {
                  if (Date.now() >= m.expiresAtMs) {
                    rt();
                    return;
                  }
                  Ve = "revoke", Yt();
                }
              }), He.footer.append(ct);
            }
          }, Xt = (ze) => {
            if (ze.origin !== window.location.origin || c && ze.source !== c) return;
            const He = ze.data;
            if (!(!He || He.id !== r || !ci(He.build)))
              if (He.type === "passkey-rotate-step2-feedback") {
                if (Q || re) return;
                de = !1, zt = Math.max(zt + 1, He.nextAttemptId), Vt = He.retriesRemaining, cr = He.refusal ?? void 0, xe = He.confirmAttemptId;
                for (const yt of fe) yt.fill(0);
                fe = He.rejectedCredentialIds.map((yt) => G(yt)), Yt();
              } else if (He.type === "passkey-rotate-step2-done") {
                re = !0, xt();
                const yt = bn("passkeyTwoKeys.preparingTitle", Re(m.vaultHost));
                document.body.classList.add("confirming", "compact-confirm"), yt.card.classList.add("confirm-card", "compact-card"), Ro(yt.body, { stage: "two-keys-preparing", vaultHost: m.vaultHost }), setTimeout(() => window.close(), If);
              } else He.type === "passkey-rotate-step2-expired" ? $r(He.outcome, He.flow) : He.type === "authorization-dismiss" && (re = !0, xt(), window.close());
          }, Ul = () => {
            re || (re = !0, xt(), Q || d({
              type: "authorization-error",
              build: pe,
              id: r,
              code: "authorization_window_closed",
              message: "authorization window closed",
              retryable: !0
            }));
          };
          if (window.addEventListener("message", Xt), window.addEventListener("pagehide", Ul, { once: !0 }), !Number.isFinite(U) || U <= 0) {
            rt(), d({
              type: "authorization-error",
              build: pe,
              id: r,
              code: "passkey_rotate_expired",
              message: "passkey rotation expired",
              retryable: !0
            });
            return;
          }
          nt = setTimeout(rt, U), Yt();
          return;
        }
        let N;
        const V = sf(m.vaultHost, {
          hideCancel: window.self === window.top,
          ...m.mode !== void 0 ? { mode: m.mode } : {},
          ...m.twoKey ? { twoKey: !0 } : {},
          ...m.existingProviderId !== void 0 ? { existingProviderId: m.existingProviderId } : {},
          ...m.uiContext ? { uiContext: m.uiContext } : {}
        }), Y = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), X = setTimeout(
          () => k.abort(new h("context_expired", "passkey rotation expired", !0)),
          U
        );
        window.addEventListener("pagehide", Y, { once: !0 }), F(
          Ze(
            V,
            k.signal,
            (Q) => bt({
              uiShowPending: mt,
              visibilityTarget: Q,
              requireParentSurface: !0
            }),
            async () => {
              if (Date.now() >= m.expiresAtMs)
                throw new h("context_expired", "passkey rotation expired", !0);
              const Q = m.prfSalt ? G(m.prfSalt) : qu(), de = (m.rejectedCredentialIds ?? []).map((re) => G(re));
              try {
                const re = await iw({
                  rpId: Je(),
                  vaultUserHandle: m.vaultUserHandle,
                  displayName: "Avibe Vault",
                  authzCreationOptions: m.authzRegistrationOptions,
                  prfSalt: Q,
                  abortSignal: k.signal,
                  extraExcludeCredentialIds: de
                });
                try {
                  N = {
                    kind: "passkey-rotate-created",
                    credentialId: re.credentialId,
                    registration: re.authzRegistration,
                    prfOutput: ee(re.prfOutput),
                    prfSalt: ee(re.prfSalt)
                  };
                } finally {
                  re.prfOutput.fill(0);
                }
              } finally {
                Q.fill(0);
                for (const re of de) re.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(X), window.removeEventListener("pagehide", Y);
          }),
          () => {
            if (!N) throw new h("authorization_result_invalid", "passkey rotation creation result is missing");
            return N;
          }
        );
        return;
      }
      if (m.kind === "passkey-rotate-verify") {
        let U;
        try {
          U = Zt(m.context.expiresAt);
        } catch (xe) {
          T(xe);
          return;
        }
        const N = m.context.mode !== void 0, V = m.context.mode ?? "replace", Y = Date.parse(m.context.expiresAt);
        let X;
        const Q = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0));
        if (!N) {
          const xe = cf(m.context, {
            hideCancel: window.self === window.top,
            ...m.uiContext?.newProviderId !== void 0 ? { newProviderId: m.uiContext.newProviderId } : {}
          }), fe = setTimeout(
            () => k.abort(new h("context_expired", "passkey rotation expired", !0)),
            U
          );
          window.addEventListener("pagehide", Q, { once: !0 }), F(
            Ze(
              xe,
              k.signal,
              (Be) => bt({
                uiShowPending: mt,
                visibilityTarget: Be,
                requireParentSurface: !0
              }),
              async () => {
                const Be = Zt(m.context.expiresAt), nt = li(m.stagedNewWrapMeta), kt = Cf(m.context), xt = await Ya(
                  nt,
                  Je(),
                  kt,
                  k.signal,
                  Be,
                  m.context.factor.credentialId
                );
                try {
                  X = {
                    kind: "passkey-rotate-unlock",
                    assertion: xt.assertion,
                    prfOutput: ee(xt.prfOutput),
                    prfSalt: ee(xt.prfSalt)
                  };
                } finally {
                  xt.prfOutput.fill(0);
                }
              }
            ).finally(() => {
              clearTimeout(fe), window.removeEventListener("pagehide", Q);
            }),
            () => {
              if (!X) throw new h("authorization_result_invalid", "passkey rotation verification result is missing");
              return X;
            }
          );
          return;
        }
        let de = !1, re = !1;
        const Ve = (xe = "unknown", fe = V) => {
          if (re) return;
          de = !0, clearTimeout(Vt);
          const Be = ww({ vaultHost: m.context.vaultHost, outcome: xe, flow: fe }), nt = bn(Be.title, Be.subtitle);
          document.body.classList.add("confirming", "compact-confirm"), nt.card.classList.add("confirm-card", "compact-card"), Ro(nt.body, Be.passkeyRotate);
          const kt = It("passkeyTwoKeys.close");
          kt.addEventListener("click", () => {
            re = !0, window.removeEventListener("message", zt), window.removeEventListener("pagehide", Q), window.close();
          }), nt.footer.append(kt);
        }, zt = (xe) => {
          if (xe.origin !== window.location.origin || c && xe.source !== c) return;
          const fe = xe.data;
          !fe || fe.id !== r || !ci(fe.build) || (fe.type === "passkey-rotate-step2-expired" ? Ve(fe.outcome, fe.flow) : fe.type === "authorization-dismiss" && (re = !0, clearTimeout(Vt), window.removeEventListener("message", zt), window.removeEventListener("pagehide", Q), window.close()));
        };
        window.addEventListener("message", zt), window.addEventListener("pagehide", Q, { once: !0 });
        const Vt = setTimeout(
          () => k.abort(new h("passkey_rotate_expired", "passkey rotation expired", !0, void 0, { madePasskey: !0 })),
          U
        );
        (async () => {
          let xe = 0, fe = !1;
          for (; !k.signal.aborted && !de; ) {
            let Be = !1;
            const nt = cf(m.context, {
              ...m.uiContext?.newProviderId !== void 0 ? { newProviderId: m.uiContext.newProviderId } : {},
              ...fe ? { failed: !0 } : {}
            });
            if (await Ze(
              nt,
              k.signal,
              (kt) => bt({
                uiShowPending: mt,
                visibilityTarget: kt,
                requireParentSurface: !0
              }),
              async () => {
                const kt = Zt(m.context.expiresAt), xt = li(m.stagedNewWrapMeta), $r = Cf(m.context);
                let rt, Yt;
                try {
                  rt = await Ya(
                    xt,
                    Je(),
                    $r,
                    k.signal,
                    kt,
                    m.context.factor.credentialId
                  ), Yt = (await ms(m.stagedNewWrapMeta, {
                    kind: "passkey",
                    prfOutput: rt.prfOutput,
                    prfSalt: rt.prfSalt,
                    ...ki(rt.assertion)
                  })).vmk, Yt.fill(0), Yt = void 0, X = {
                    kind: "passkey-rotate-unlock",
                    assertion: rt.assertion,
                    prfOutput: ee(rt.prfOutput),
                    prfSalt: ee(rt.prfSalt)
                  };
                } catch (Xt) {
                  if (xr(Xt) || Xt instanceof Error && Xt.message === "passkey-cancelled") {
                    if (Date.now() < Y) {
                      Be = !0;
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
                  if (Xt instanceof Error && Xt.message === "passkey-prf-unavailable" || Xt instanceof h && [
                    "passkey_prf_unavailable",
                    "passkey_prf_mismatch",
                    "passkey_wrong_credential",
                    "passkey_uv_missing"
                  ].includes(Xt.code)) {
                    if (xe += 1, xe < Qn && Date.now() < Y) {
                      Be = !0;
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
                  throw Xt;
                } finally {
                  Yt?.fill(0), rt?.prfOutput.fill(0);
                }
              }
            ), X) return;
            if (Be) {
              fe = !0;
              continue;
            }
            throw new h("authorization_result_invalid", "passkey rotation verification result is missing");
          }
          throw k.signal.reason ?? new h("passkey_rotate_expired", "passkey rotation expired", !0, void 0, { madePasskey: !0 });
        })().then(
          () => {
            if (re = !0, clearTimeout(Vt), window.removeEventListener("message", zt), window.removeEventListener("pagehide", Q), !X) {
              T(new h("authorization_result_invalid", "passkey rotation verification result is missing"));
              return;
            }
            d({ type: "authorization-approved", build: pe, id: r, result: X }), setTimeout(() => window.close(), 250);
          },
          (xe) => {
            if (clearTimeout(Vt), xe instanceof h && (xe.code === "passkey_rotate_expired" || xe.code === "context_expired")) {
              Ve("unknown", V), d({
                type: "authorization-error",
                build: pe,
                id: r,
                code: "passkey_rotate_expired",
                message: "passkey rotation expired",
                retryable: !0,
                madePasskey: !0
              });
              return;
            }
            re = !0, window.removeEventListener("message", zt), window.removeEventListener("pagehide", Q), T(xe);
          }
        );
        return;
      }
      if (m.kind !== "signing-policy-downgrade") {
        T(new h("authorization_request_invalid", "authorization request kind is invalid"));
        return;
      }
      try {
        wi(m.context);
      } catch (U) {
        T(U);
        return;
      }
      let M, D;
      const H = Gv(m.context);
      F(
        Ze(
          H,
          k.signal,
          (U) => bt({
            uiShowPending: mt,
            visibilityTarget: U,
            requireParentSurface: !0
          }),
          async () => {
            wi(m.context);
            const U = await iO(m.context, k.signal, m.prfProbe);
            M = U.assertion, D = U.prfProbe;
          }
        ),
        () => {
          if (!M) throw new h("authorization_result_invalid", "policy assertion is missing");
          return { kind: "assertion", assertion: M, ...D ? { prfProbe: D } : {} };
        }
      );
      return;
    }
    if (m.passkey !== "unlock") {
      let M = { kind: "confirmed" };
      const D = async () => {
        if (m.passkey !== "none") {
          if (!m.prompt.challenge) throw new h("invalid_payload", "authorization challenge is missing");
          await Lg({
            wrapMeta: m.wrapMeta,
            challenge: m.prompt.challenge,
            abortSignals: [k.signal]
          });
        }
      };
      F(Ze(kf(m.prompt), k.signal, void 0, D), () => M);
      return;
    }
    let I;
    const E = Ne(m.wrapMeta).copies.length, _ = mp(m.wrapMeta), S = _.map((M) => M.entry), C = /* @__PURE__ */ new Set(), z = /* @__PURE__ */ new Map();
    let P = !1, A;
    const R = (M, D) => {
      const H = Array.from(C).sort((N, V) => N - V), U = [
        ...ya(z),
        ...D ? [D] : []
      ];
      return new h(
        "passkey_prf_mismatch",
        void 0,
        !1,
        M ?? A,
        {
          ...H.length > 0 ? { driftedCopyIndices: H } : {},
          ...U.length > 0 ? { driftedDiagnostics: U } : {}
        }
      );
    };
    let $ = m.preferredCredentialId, L = { kind: "initial" };
    const Z = m.uiContext?.subject ?? (typeof m.prompt.subtitle == "object" && "text" in m.prompt.subtitle ? m.prompt.subtitle.text : ne("passkeyRotate.vault"));
    F((async () => {
      for (; !k.signal.aborted; ) {
        let M;
        const D = L.kind === "initial" ? kf(m.prompt) : L.kind === "open-with-other" ? g0({
          subject: Z,
          failedKey: el(m.uiContext, _, L.failedIndex),
          otherKey: el(m.uiContext, _, L.otherIndex)
        }) : m0({ subject: Z, only: L.only });
        try {
          await Ze(D, k.signal, void 0, async () => {
            let H, U;
            try {
              H = await oa(S, Je(), k.signal, $);
              const N = await ms(m.wrapMeta, {
                kind: "passkey",
                prfOutput: H.prfOutput,
                prfSalt: H.prfSalt,
                ...H.credentialId ? { credentialId: H.credentialId } : {},
                ...H.uv !== void 0 ? { uv: H.uv } : {},
                ...H.authFlags ? { authFlags: H.authFlags } : {}
              });
              U = N.vmk, U.fill(0), U = void 0, C.delete(N.copyIndex);
              const V = Array.from(C).sort((X, Q) => X - Q), Y = ya(z);
              I = {
                kind: "unlock",
                prfOutput: ee(H.prfOutput),
                prfSalt: ee(H.prfSalt),
                ...H.credentialId ? { credentialId: H.credentialId } : {},
                ...H.uv !== void 0 ? { uv: H.uv } : {},
                ...H.authFlags ? { authFlags: H.authFlags } : {},
                ...V.length > 0 ? { driftedCopyIndices: V } : {},
                ...Y.length > 0 ? { driftedDiagnostics: Y } : {}
              };
            } catch (N) {
              if (xr(N) || N instanceof Error && N.message === "passkey-cancelled") {
                if (L.kind !== "initial") {
                  M = L;
                  return;
                }
                throw N;
              }
              if (N instanceof h && N.code === "passkey_prf_mismatch") {
                const V = N.diagnostics?.copy_index ?? (E === 1 ? 0 : void 0), Y = ro(N.diagnostics);
                if (V === void 0)
                  throw P ? R(Y, Y) : N;
                P = !0, A = Y, Y && z.set(V, Y), C.add(V), d({
                  type: "authorization-unlock-mismatch",
                  build: pe,
                  id: r,
                  copyIndex: V,
                  ...Y ? { diagnostics: Y } : {}
                });
                const X = _.find(
                  (Q) => Q.copyIndex !== V && !C.has(Q.copyIndex)
                );
                X ? ($ = X.entry.credentialId, M = { kind: "open-with-other", failedIndex: V, otherIndex: X.copyIndex }) : ($ = void 0, M = { kind: "nothing-opens", only: E <= 1 });
                return;
              }
              throw N;
            } finally {
              U?.fill(0), H?.prfOutput.fill(0);
            }
          });
        } catch (H) {
          throw P && Bh(H) ? R() : H;
        }
        if (I) return;
        if (M) {
          L = M;
          continue;
        }
        throw new h("authorization_failed", "vault unlock did not complete");
      }
      throw P ? R() : new h("authorization_cancelled", "authorization cancelled", !0);
    })(), () => {
      if (!I) throw new h("authorization_result_invalid", "authorization unlock result is missing");
      return I;
    });
  }, x = (m) => {
    if (m.origin !== window.location.origin) return;
    const k = m.data;
    if (!k || k.id !== r || !ci(k.build)) return;
    if (k.type === "authorization-dismiss") {
      u && !l && m.source === c && (l = !0, w && clearInterval(w), y && clearTimeout(y), window.removeEventListener("message", x), window.close());
      return;
    }
    if (k.type !== "authorization-request" || l) return;
    const O = u ? m.source === c ? c : void 0 : s().find((B) => B === m.source);
    if (O) {
      c = O;
      try {
        v(g8(k.request));
      } catch (B) {
        const K = De(B, "authorization_request_invalid");
        d({
          type: "authorization-error",
          build: pe,
          id: r,
          ...K.toPayload()
        });
      }
    }
  };
  window.addEventListener("message", x), b(), w = setInterval(b, 500);
}
function wB() {
  if (window.self !== window.top || Ff().has("mode")) return;
  const e = document.querySelector("#page .body");
  e && ae(e, "sandbox.intro");
}
Ie.register("handshake", (e) => {
  const t = e ?? {}, n = typeof t.expectedBuildHash == "string" ? t.expectedBuildHash : null;
  if (typeof t.parentOrigin != "string" || typeof t.nonce != "string" || t.nonce.length < 16)
    throw new h("invalid_handshake", "handshake must include parentOrigin and nonce");
  if (n !== null && n !== pe.buildHash)
    throw new h("build_hash_mismatch", "sandbox build hash does not match parent expectation");
  const r = s8(t.appearance);
  r && Tl(r);
  const i = zg ? vt() : Pp(t.policy === void 0 ? void 0 : Ip(t.policy));
  return zg = !0, {
    accepted: !0,
    channel: ni,
    version: ri,
    sandboxOrigin: window.location.origin,
    build: pe,
    policy: i
  };
});
Ie.register("set-appearance", (e) => (Tl(Mx(e)), { accepted: !0 }));
Ie.register("status", (e) => {
  const t = l8(e);
  try {
    t.wrapMeta && fn(t.wrapMeta);
    const n = fn(), r = vt();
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
Ie.register("setup", K8);
Ie.register("unlock", $8);
Ie.register("lock", () => (qs(), Ms(), un("vault locked"), { ...jt({ broadcast: !0, reason: "manual-lock" }), policy: vt() }));
Ie.register("seal", U8);
Ie.register("sealHdWallet", z8);
Ie.register("reveal", H8);
Ie.register("sign", L8);
Ie.register("approveRelease", M8);
Ie.register("deleteAuthzAssertion", pB);
Ie.register("authorizeSigningPolicyDowngrade", D8);
Ie.register("authorizeStandardReveal", j8);
Ie.register("beginStandardUpgrade", V8);
Ie.register("authorizeStandardUpgrade", q8);
Ie.register("completeStandardUpgrade", G8);
Ie.register("cancelStandardUpgrade", Z8);
Ie.register("beginStandardUpgradeKey", Y8);
Ie.register("authorizeStandardUpgradeKey", J8);
Ie.register("completeStandardUpgradeKey", Q8);
Ie.register("cancelStandardUpgradeKey", eB);
Ie.register("verifyStandardUpgradeKey", tB);
Ie.register("authorizePasskeyRotate", sB);
Ie.register("createReplacementPasskey", cB);
Ie.register("verifyReplacementPasskey", dB);
Ie.register("revokePasskeyRotate", lB);
Ie.register("cancelPasskeyRotate", uB);
Ie.register("resolvePasskeyRotateExpired", fB);
gl(() => un("vault lifecycle reset"));
YP((e) => {
  e.preservePasskeyRotateCustody || un("superseded by another vault operation");
});
lI((e) => Ie.emit("vault.state", e));
jP((e) => Ie.emit(e));
await g1();
Ie.start();
window.addEventListener("pagehide", () => {
  qs(), Ms(), un("sandbox unloaded"), vI();
});
window.addEventListener("beforeunload", () => {
  un("passkey rotation interrupted by unload");
});
hB();
yB();
wB();
window.self !== window.top && document.body.classList.add("embedded");
const e1 = globalThis.crypto, gB = { webcrypto: e1 }, t1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: gB,
  webcrypto: e1
}, Symbol.toStringTag, { value: "Module" }));
export {
  g8 as decodeAuthorizationRequest,
  w8 as serializeAuthorizationRequest
};
