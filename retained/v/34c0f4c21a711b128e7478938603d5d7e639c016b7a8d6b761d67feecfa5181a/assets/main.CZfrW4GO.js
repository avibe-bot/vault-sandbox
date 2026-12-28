function Og(e) {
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
  const r = Og(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const a = n && `"${n}" `, s = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`, d = a + "expected Uint8Array" + s + ", got " + c;
    throw r ? new RangeError(d) : new TypeError(d);
  }
  return e;
}
function Rg(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new TypeError("Hash must wrapped by utils.createHasher");
  if (Wn(e.outputLen), Wn(e.blockLen), e.outputLen < 1)
    throw new Error('"outputLen" must be >= 1');
  if (e.blockLen < 1)
    throw new Error('"blockLen" must be >= 1');
}
function zo(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function xf(e, t) {
  qn(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new RangeError('"digestInto() output" expected to be of length >=' + n);
}
function Vx(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function Gn(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Pl(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Pn(e, t) {
  return e << 32 - t | e >>> t;
}
function Ds(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const Wx = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function qx(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function Gx(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = qx(e[t]);
  return e;
}
const Eh = Wx ? (e) => e : Gx, Bg = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", Zx = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function Sf(e) {
  if (qn(e), Bg)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += Zx[e[n]];
  return t;
}
const tr = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function Ih(e) {
  if (e >= tr._0 && e <= tr._9)
    return e - tr._0;
  if (e >= tr.A && e <= tr.F)
    return e - (tr.A - 10);
  if (e >= tr.a && e <= tr.f)
    return e - (tr.a - 10);
}
function _f(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  if (Bg)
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
    const a = Ih(e.charCodeAt(o)), s = Ih(e.charCodeAt(o + 1));
    if (a === void 0 || s === void 0) {
      const c = e[o] + e[o + 1];
      throw new RangeError('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = a * 16 + s;
  }
  return r;
}
function Yx(...e) {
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
function Wd(e, t = {}) {
  const n = (i, o) => e(o).update(i).digest(), r = e(void 0);
  return n.outputLen = r.outputLen, n.blockLen = r.blockLen, n.canXOF = r.canXOF, n.create = (i) => e(i), Object.assign(n, t), Object.freeze(n);
}
function Af(e = 32) {
  Wn(e, "bytesLength");
  const t = typeof globalThis == "object" ? globalThis.crypto : null;
  if (typeof t?.getRandomValues != "function")
    throw new Error("crypto.getRandomValues must be defined");
  if (e > 65536)
    throw new RangeError(`"bytesLength" expected <= 65536, got ${e}`);
  return t.getRandomValues(new Uint8Array(e));
}
const Kg = (e) => ({
  // Current NIST hashAlgs suffixes used here fit in one DER subidentifier octet.
  // Larger suffix values would need base-128 OID encoding and a different length byte.
  oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, e])
});
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const be = (e, t, n) => qn(e, t, n), $g = Wn, Y = Sf, qt = (...e) => Yx(...e), qe = (e) => _f(e), Ef = Og, If = (e) => Af(e), qc = /* @__PURE__ */ BigInt(0), xu = /* @__PURE__ */ BigInt(1);
function ci(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function Pf(e) {
  if (typeof e == "bigint") {
    if (!Cc(e))
      throw new RangeError("positive bigint expected, got " + e);
  } else
    $g(e);
  return e;
}
function Gc(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected number, got type=" + typeof e);
  }
  if (!Number.isSafeInteger(e)) {
    const n = t && `"${t}" `;
    throw new RangeError(n + "expected safe integer, got " + e);
  }
}
function Fs(e) {
  const t = Pf(e).toString(16);
  return t.length & 1 ? "0" + t : t;
}
function Ug(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  return e === "" ? qc : BigInt("0x" + e);
}
function Es(e) {
  return Ug(Sf(e));
}
function No(e) {
  return Ug(Sf(Su(qn(e)).reverse()));
}
function Cf(e, t) {
  if (Wn(t), t === 0)
    throw new RangeError("zero length");
  e = Pf(e);
  const n = e.toString(16);
  if (n.length > t * 2)
    throw new RangeError("number too large");
  return _f(n.padStart(t * 2, "0"));
}
function Hg(e, t) {
  return Cf(e, t).reverse();
}
function te(e, t) {
  if (e = be(e), t = be(t), e.length !== t.length)
    return !1;
  let n = 0;
  for (let r = 0; r < e.length; r++)
    n |= e[r] ^ t[r];
  return n === 0;
}
function Su(e) {
  return Uint8Array.from(be(e));
}
function Xx(e) {
  if (typeof e != "string")
    throw new TypeError("ascii string expected, got " + typeof e);
  return Uint8Array.from(e, (t, n) => {
    const r = t.charCodeAt(0);
    if (t.length !== 1 || r > 127)
      throw new RangeError(`string contains non-ASCII character "${e[n]}" with code ${r} at position ${n}`);
    return r;
  });
}
const Cc = (e) => typeof e == "bigint" && qc <= e;
function Jx(e, t, n) {
  return Cc(e) && Cc(t) && Cc(n) && t <= e && e < n;
}
function Zc(e, t, n, r) {
  if (!Jx(t, n, r))
    throw new RangeError("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function Tf(e) {
  if (e < qc)
    throw new Error("expected non-negative bigint, got " + e);
  let t;
  for (t = 0; e > qc; e >>= xu, t += 1)
    ;
  return t;
}
const Of = (e) => (xu << BigInt(e)) - xu;
function Qx(e, t, n) {
  if (Wn(e, "hashLen"), Wn(t, "qByteLen"), typeof n != "function")
    throw new TypeError("hmacFn must be a function");
  const r = (g) => new Uint8Array(g), i = Uint8Array.of(), o = Uint8Array.of(0), a = Uint8Array.of(1), s = 1e3;
  let c = r(e), d = r(e), l = 0;
  const u = () => {
    c.fill(1), d.fill(0), l = 0;
  }, f = (...g) => n(d, qt(c, ...g)), p = (g = i) => {
    d = f(o, g), c = f(), g.length !== 0 && (d = f(a, g), c = f());
  }, y = () => {
    if (l++ >= s)
      throw new Error("drbg: tried max amount of iterations");
    let g = 0;
    const m = [];
    for (; g < t; ) {
      c = f();
      const v = c.slice();
      m.push(v), g += c.length;
    }
    return qt(...m);
  };
  return (g, m) => {
    u(), p(g);
    let v;
    for (; (v = m(y())) === void 0; )
      p();
    return u(), v;
  };
}
function sa(e, t = {}, n = {}) {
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
const Ph = () => {
  throw new Error("not implemented");
}, Zr = "avibe.vault.crypto", Yr = 2, he = {
  sandboxVersion: "0.1.0",
  // Resource hashes are the authority; this source-input identity additionally
  // binds ready/handshake and same-release top-level ceremony pairing.
  buildHash: "34c0f4c21a711b128e7478938603d5d7e639c016b7a8d6b761d67feecfa5181a"
};
function Lg(e) {
  if (!qd(e)) return;
  const { up: t, uv: n, be: r, bs: i } = e;
  if (!(typeof t != "boolean" || typeof n != "boolean" || typeof r != "boolean" || typeof i != "boolean"))
    return { up: t, uv: n, be: r, bs: i };
}
function Ch(e) {
  if (!qd(e)) return;
  const t = Lg(e.auth_flags), { factor_match: n, copy_index: r } = e, i = {};
  return t && (i.auth_flags = t), (n === "matched" || n === "unmatched" || n === "unknown") && (i.factor_match = n), n === "matched" && typeof r == "number" && Number.isInteger(r) && r >= 0 && r < 4294967295 && (i.copy_index = r), t || i.factor_match ? i : void 0;
}
function Th(e) {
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
    const a = Th(t);
    super(a ?? n ?? t), this.code = t, this.retryable = r, a && (this.diagnostics = Ch(i)), t === "passkey_rotate_expired" && typeof o?.madePasskey == "boolean" && (this.madePasskey = o.madePasskey);
  }
  toPayload() {
    const t = Th(this.code), n = t ? Ch(this.diagnostics) : void 0;
    return {
      code: this.code,
      message: t ?? this.message,
      retryable: this.retryable,
      ...n ? { diagnostics: n } : {},
      ...this.code === "passkey_rotate_expired" && typeof this.madePasskey == "boolean" ? { madePasskey: this.madePasskey } : {}
    };
  }
}
function Oh(e) {
  let t;
  try {
    t = new URL(e);
  } catch {
    return !1;
  }
  const n = t.hostname.toLowerCase();
  return n === "localhost" || n === "127.0.0.1" || n === "::1" || n === "[::1]" ? t.protocol === "http:" || t.protocol === "https:" : !!(t.protocol === "https:" && (n === "avibe.bot" || n.endsWith(".avibe.bot")));
}
function e1(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return t.channel === Zr && t.version === Yr && typeof t.id == "string" && t.id.length > 0 && typeof t.op == "string";
}
const t1 = /^[A-Za-z0-9_-]{16,128}$/;
function qd(e) {
  return typeof e == "object" && e !== null;
}
function n1(e) {
  return qd(e) ? e.channel === Zr && e.version === Yr && e.kind === "event" && e.event === "confirm.surface" : !1;
}
class r1 {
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
    if (window.parent === window || t.source !== window.parent || !Oh(t.origin)) return;
    if (n1(t.data)) {
      if (t.origin === this.pinnedParentOrigin && t.source === this.pinnedSource) {
        const c = t.data.surface ?? t.data.payload;
        c !== void 0 && this.recordParentSurfaceEvent(t.data, c);
      }
      return;
    }
    if (!e1(t.data)) return;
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
    if (n.authorizationWindow !== void 0 && (typeof n.authorizationWindow != "string" || !t1.test(n.authorizationWindow))) {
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
      const d = c instanceof h ? c.toPayload() : { code: "internal_error", retryable: !1 };
      this.reply(t.source, { channel: Zr, version: Yr, id: n.id, ok: !1, error: d }), r && this.clearPin();
    } finally {
      this.activeSurfaceSlots.delete(n.id);
    }
  }
  validateInitialHandshake(t, n) {
    if (t.op !== "handshake" || !qd(t.payload)) return null;
    const r = t.payload.parentOrigin, i = t.payload.nonce;
    return typeof r != "string" || r !== n || !Oh(r) || typeof i != "string" || i.length < 16 || i.length > 256 ? null : i;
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
function Rf() {
  return new URLSearchParams((window.location.hash ?? "").slice(1));
}
function zg(e, t, n, r = {}) {
  const i = new URL(window.location.href);
  return he.buildHash !== "dev" && (i.pathname = `/v/${he.buildHash}/index.html`), i.search = "", i.hash = new URLSearchParams({ mode: e, id: t, ...n, ...r }).toString(), i.toString();
}
function _i(e) {
  if (!e || typeof e != "object") return !1;
  const t = e;
  return t.buildHash === he.buildHash && t.sandboxVersion === he.sandboxVersion;
}
async function i1() {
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
class En extends Error {
  constructor(t) {
    let n;
    t instanceof Error ? n = t.message : typeof t == "string" ? n = t : n = "", super(n), this.name = this.constructor.name;
  }
}
class Bn extends En {
}
class Tc extends En {
}
class js extends En {
}
class o1 extends En {
}
class a1 extends En {
}
class s1 extends En {
}
class c1 extends En {
}
class d1 extends En {
}
class l1 extends En {
}
class u1 extends En {
}
class Bf extends En {
}
const f1 = {}, Ng = p1(globalThis, f1);
function p1(e, t) {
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
async function h1() {
  if (Ng !== void 0 && globalThis.crypto !== void 0)
    return globalThis.crypto.subtle;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Dx);
    return e.subtle;
  } catch (e) {
    throw new Bf(e);
  }
}
class Kf {
  constructor() {
    Object.defineProperty(this, "_api", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    });
  }
  async _setup() {
    this._api === void 0 && (this._api = await h1());
  }
}
const Cr = {
  Base: 0,
  Psk: 1,
  Auth: 2,
  AuthPsk: 3
}, Rh = {
  DhkemX25519HkdfSha256: 32
}, Mg = {
  HkdfSha256: 1
}, $f = {
  Aes128Gcm: 1,
  Aes256Gcm: 2,
  ExportOnly: 65535
}, Yc = 8192, y1 = 268435456, Bh = 32, _t = /* @__PURE__ */ new Uint8Array(0), Kn = 0n, oo = 1n, Vs = 2n, w1 = /* @__PURE__ */ new Uint8Array([
  75,
  69,
  77,
  0,
  0
]), Kh = /* @__PURE__ */ new Uint8Array([
  72,
  80,
  75,
  69,
  45,
  118,
  49
]);
function Oc(e) {
  return new Uint8Array(Oe(e));
}
function Oe(e) {
  return e instanceof ArrayBuffer ? e : ArrayBuffer.isView(e) ? new Uint8Array(e.buffer, e.byteOffset, e.byteLength).slice().buffer : new Uint8Array(e).slice().buffer;
}
class g1 extends Kf {
  constructor() {
    super(), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Mg.HkdfSha256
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
    return r.set(Kh, 0), r.set(this._suiteId, 7), r.set(t, 7 + this._suiteId.byteLength), r.set(n, 7 + this._suiteId.byteLength + t.byteLength), r;
  }
  buildLabeledInfo(t, n, r) {
    this._checkInit();
    const i = new Uint8Array(9 + this._suiteId.byteLength + t.byteLength + n.byteLength);
    return i.set(new Uint8Array([0, r]), 0), i.set(Kh, 2), i.set(this._suiteId, 9), i.set(t, 9 + this._suiteId.byteLength), i.set(n, 9 + this._suiteId.byteLength + t.byteLength), i;
  }
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : Oe(t);
    if (r.byteLength !== this.hashSize)
      throw new Bn("The salt length must be the same as the hashSize");
    const i = Oe(n), o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
  async expand(t, n, r) {
    await this._setup();
    const i = Oe(t), o = await this._api.importKey("raw", i, this.algHash, !1, [
      "sign"
    ]), a = new ArrayBuffer(r), s = new Uint8Array(a);
    let c = _t;
    const d = Oc(n), l = new Uint8Array(1);
    if (r > 255 * this.hashSize)
      throw new Error("Entropy limit reached");
    const u = new Uint8Array(this.hashSize + d.length + 1);
    for (let f = 1, p = 0; p < s.length; f++)
      l[0] = f, u.set(c, 0), u.set(d, c.length), u.set(l, c.length + d.length), c = new Uint8Array(await this._api.sign("HMAC", o, u.slice(0, c.length + d.length + 1))), s.length - p >= c.length ? (s.set(c, p), p += c.length) : (s.set(c.slice(0, s.length - p), p), p += s.length - p);
    return a;
  }
  async extractAndExpand(t, n, r, i) {
    await this._setup();
    const o = Oe(n), a = await this._api.importKey("raw", o, "HKDF", !1, ["deriveBits"]);
    return await this._api.deriveBits({
      name: "HKDF",
      hash: this.algHash.hash,
      salt: Oe(t),
      info: Oe(r)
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
class Dg extends g1 {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Mg.HkdfSha256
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
const ba = (e) => typeof e == "object" && e !== null && typeof e.privateKey == "object" && typeof e.publicKey == "object";
function Ua(e, t) {
  if (t <= 0)
    throw new Error("i2Osp: too small size");
  if (e >= 256 ** t)
    throw new Error("i2Osp: too large integer");
  const n = new Uint8Array(t);
  for (let r = 0; r < t && e; r++)
    n[t - (r + 1)] = e % 256, e = Math.floor(e / 256);
  return n;
}
function Ws(e, t) {
  const n = new Uint8Array(e.length + t.length);
  return n.set(e, 0), n.set(t, e.length), n;
}
function $h(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = atob(t), r = new Uint8Array(n.length);
  for (let i = 0; i < n.length; i++)
    r[i] = n.charCodeAt(i);
  return r;
}
async function m1() {
  if (typeof Ng < "u" && globalThis.crypto !== void 0)
    return globalThis.crypto;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Dx);
    return e;
  } catch {
    throw new Error("failed to load Crypto");
  }
}
function b1(e, t) {
  if (e.byteLength !== t.byteLength)
    throw new Error("xor: different length inputs");
  const n = new Uint8Array(e.byteLength);
  for (let r = 0; r < e.byteLength; r++)
    n[r] = e[r] ^ t[r];
  return n;
}
const v1 = /* @__PURE__ */ new Uint8Array([
  101,
  97,
  101,
  95,
  112,
  114,
  107
]), k1 = /* @__PURE__ */ new Uint8Array([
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
function x1(e, t, n) {
  const r = new Uint8Array(e.length + t.length + n.length);
  return r.set(e, 0), r.set(t, e.length), r.set(n, e.length + t.length), r;
}
class S1 {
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
    const i = new Uint8Array(w1);
    i.set(Ua(this.id, 2), 3), this._kdf.init(i);
  }
  async serializePublicKey(t) {
    return await this._prim.serializePublicKey(t);
  }
  async deserializePublicKey(t) {
    return await this._prim.deserializePublicKey(Oe(t));
  }
  async serializePrivateKey(t) {
    return await this._prim.serializePrivateKey(t);
  }
  async deserializePrivateKey(t) {
    return await this._prim.deserializePrivateKey(Oe(t));
  }
  async importKey(t, n, r = !0) {
    return await this._prim.importKey(t, n, r);
  }
  async generateKeyPair() {
    return await this._prim.generateKeyPair();
  }
  async deriveKeyPair(t) {
    const n = Oe(t);
    if (n.byteLength > Yc)
      throw new Bn("Too long ikm");
    return await this._prim.deriveKeyPair(n);
  }
  async encap(t) {
    let n;
    t.ekm === void 0 ? n = await this.generateKeyPair() : ba(t.ekm) ? n = t.ekm : n = await this.deriveKeyPair(t.ekm);
    const r = await this._prim.serializePublicKey(n.publicKey), i = await this._prim.serializePublicKey(t.recipientPublicKey);
    try {
      let o;
      if (t.senderKey === void 0)
        o = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey));
      else {
        const c = ba(t.senderKey) ? t.senderKey.privateKey : t.senderKey, d = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey)), l = new Uint8Array(await this._prim.dh(c, t.recipientPublicKey));
        o = Ws(d, l);
      }
      let a;
      if (t.senderKey === void 0)
        a = Ws(new Uint8Array(r), new Uint8Array(i));
      else {
        const c = ba(t.senderKey) ? t.senderKey.publicKey : await this._prim.derivePublicKey(t.senderKey), d = await this._prim.serializePublicKey(c);
        a = x1(new Uint8Array(r), new Uint8Array(i), new Uint8Array(d));
      }
      const s = await this._generateSharedSecret(o, a);
      return {
        enc: r,
        sharedSecret: s
      };
    } catch (o) {
      throw new o1(o);
    }
  }
  async decap(t) {
    const n = Oe(t.enc), r = await this._prim.deserializePublicKey(n), i = ba(t.recipientKey) ? t.recipientKey.privateKey : t.recipientKey, o = ba(t.recipientKey) ? t.recipientKey.publicKey : await this._prim.derivePublicKey(t.recipientKey), a = await this._prim.serializePublicKey(o);
    try {
      let s;
      if (t.senderPublicKey === void 0)
        s = new Uint8Array(await this._prim.dh(i, r));
      else {
        const d = new Uint8Array(await this._prim.dh(i, r)), l = new Uint8Array(await this._prim.dh(i, t.senderPublicKey));
        s = Ws(d, l);
      }
      let c;
      if (t.senderPublicKey === void 0)
        c = Ws(new Uint8Array(n), new Uint8Array(a));
      else {
        const d = await this._prim.serializePublicKey(t.senderPublicKey);
        c = new Uint8Array(n.byteLength + a.byteLength + d.byteLength), c.set(new Uint8Array(n), 0), c.set(new Uint8Array(a), n.byteLength), c.set(new Uint8Array(d), n.byteLength + a.byteLength);
      }
      return await this._generateSharedSecret(s, c);
    } catch (s) {
      throw new a1(s);
    }
  }
  async _generateSharedSecret(t, n) {
    const r = this._kdf.buildLabeledIkm(v1, t), i = this._kdf.buildLabeledInfo(k1, n, this.secretSize);
    return await this._kdf.extractAndExpand(_t, r, i, this.secretSize);
  }
}
const qs = ["deriveBits"], _1 = /* @__PURE__ */ new Uint8Array([
  100,
  107,
  112,
  95,
  112,
  114,
  107
]), A1 = /* @__PURE__ */ new Uint8Array([115, 107]);
class ao {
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
class E1 {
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
      return Promise.reject(new Tc(n));
    }
  }
  async deserializePublicKey(t) {
    try {
      return await this._importRawKey(Oe(t), !0);
    } catch (n) {
      throw new js(n);
    }
  }
  serializePrivateKey(t) {
    try {
      return Promise.resolve(t.key.buffer);
    } catch (n) {
      return Promise.reject(new Tc(n));
    }
  }
  async deserializePrivateKey(t) {
    try {
      return await this._importRawKey(Oe(t), !1);
    } catch (n) {
      throw new js(n);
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
      throw new js(i);
    }
  }
  async generateKeyPair() {
    try {
      const t = await this._curve.utils.randomSecretKey(), n = new ao(this._algName, t, "private", qs);
      return { publicKey: await this.derivePublicKey(n), privateKey: n };
    } catch (t) {
      throw new Bf(t);
    }
  }
  async deriveKeyPair(t) {
    try {
      const n = Oe(t), r = await this._hkdf.labeledExtract(_t.buffer, _1, new Uint8Array(n)), i = await this._hkdf.labeledExpand(r, A1, _t, this._nSk), o = new ao(this._algName, new Uint8Array(i), "private", qs);
      return {
        privateKey: o,
        publicKey: await this.derivePublicKey(o)
      };
    } catch (n) {
      throw new u1(n);
    }
  }
  derivePublicKey(t) {
    try {
      const n = this._curve.getPublicKey(t.key);
      return Promise.resolve(new ao(this._algName, n, "public"));
    } catch (n) {
      return Promise.reject(new js(n));
    }
  }
  dh(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t.key, n.key).buffer);
    } catch (r) {
      return Promise.reject(new Tc(r));
    }
  }
  _importRawKey(t, n) {
    return new Promise((r, i) => {
      n && t.byteLength !== this._nPk && i(new Error("Invalid length of the key")), !n && t.byteLength !== this._nSk && i(new Error("Invalid length of the key")), r(new ao(this._algName, new Uint8Array(t), n ? "public" : "private", n ? [] : qs));
    });
  }
  _importJWK(t, n) {
    return new Promise((r, i) => {
      t.kty !== "OKP" && i(new Error(`Invalid kty: ${t.kty}`)), t.crv !== this._algName && i(new Error(`Invalid crv: ${t.crv}`)), n ? (typeof t.d < "u" && i(new Error("Invalid key: `d` should not be set")), typeof t.x != "string" && i(new Error("Invalid key: `x` not found")), r(new ao(this._algName, $h(t.x), "public"))) : (typeof t.d != "string" && i(new Error("Invalid key: `d` not found")), r(new ao(this._algName, $h(t.d), "private", qs)));
    });
  }
}
const I1 = ["encrypt", "decrypt"];
function P1(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Xa(e, t = "") {
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new Error(`${n}expected integer >0, got ${e}`);
  }
}
function wr(e, t, n = "") {
  const r = P1(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const a = n && `"${n}" `, s = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(a + "expected Uint8Array" + s + ", got " + c);
  }
  return e;
}
function Xc(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function C1(e, t) {
  wr(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new Error('"digestInto() output" expected to be of length >=' + n);
}
function T1(e) {
  if (typeof e == "bigint") {
    if (!Rc(e))
      throw new Error("positive bigint expected, got " + e);
  } else
    Xa(e);
  return e;
}
function Jc(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
const O1 = /* @__PURE__ */ new Uint32Array([287454020]), R1 = /* @__PURE__ */ new Uint8Array(O1.buffer);
R1[0];
function Cl(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Cn(e, t) {
  return e << 32 - t | e >>> t;
}
const Fg = /* @ts-ignore: to use toHex */ typeof Uint8Array.from([]).toHex == "function" && // @ts-ignore: to use fromHex
typeof Uint8Array.fromHex == "function", B1 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0")), K1 = [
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
function $1(e) {
  if (wr(e), Fg)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += B1[e[n]];
  return t;
}
const nr = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function _u(e) {
  if (e >= nr._0 && e <= nr._9)
    return e - nr._0;
  if (e >= nr.A && e <= nr.F)
    return e - (nr.A - 10);
  if (e >= nr.a && e <= nr.f)
    return e - (nr.a - 10);
}
function U1(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (Fg)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const a = _u(e.charCodeAt(o)), s = _u(e.charCodeAt(o + 1));
    if (a === void 0 || s === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = a * 16 + s;
  }
  return r;
}
function H1(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  let t = Kn;
  for (let n = 0; n < e.length; n++) {
    const r = _u(e.charCodeAt(n));
    if (r === void 0)
      throw new Error('hex string expected, got non-hex character "' + e[n] + '" at index ' + n);
    t = t << 4n | K1[r];
  }
  return t;
}
function L1(e) {
  Xa(e, "numberToBigint");
  let t = e, n = Kn, r = 1n;
  for (; t > 0; )
    t % 2 === 1 && (n += r), t = Math.floor(t / 2), r <<= 1n;
  return n;
}
function Uh(e) {
  return H1($1(Au(wr(e)).reverse()));
}
function z1(e, t) {
  Xa(t), e = T1(e);
  const n = U1(e.toString(16).padStart(t * 2, "0"));
  if (n.length !== t)
    throw new Error("number too large");
  return n;
}
function N1(e, t) {
  return z1(e, t).reverse();
}
function Au(e) {
  return Uint8Array.from(e);
}
function Rc(e) {
  return typeof e == "bigint" && Kn <= e;
}
function M1(e, t, n) {
  return Rc(e) && Rc(t) && Rc(n) && t <= e && e < n;
}
function Hh(e, t, n, r) {
  if (!M1(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function D1(e, t = {}, n = {}) {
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
async function F1(e = 32) {
  const t = await m1(), n = new Uint8Array(e);
  return t.getRandomValues(n), n;
}
function j1(e) {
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
function V1(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash must wrapped by utils.createHasher");
  Xa(e.outputLen), Xa(e.blockLen);
}
function W1(e, t = {}) {
  const n = (o, a) => e(a).update(o).digest(), r = e(void 0), i = Object.assign(n, {
    outputLen: r.outputLen,
    blockLen: r.blockLen,
    create: (o) => e(o),
    ...t
  });
  return Object.freeze(i);
}
let jg = class {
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
    }), V1(t), wr(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), Jc(i);
  }
  update(t) {
    return Xc(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    Xc(this), wr(t, this.outputLen, "output"), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const Vg = (e, t, n) => new jg(e, t).update(n).digest();
Vg.create = (e, t) => new jg(e, t);
function q1(e, t, n) {
  return e & t ^ ~e & n;
}
function G1(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Z1 = class {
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
    }), this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Cl(this.buffer);
  }
  update(t) {
    Xc(this), wr(t);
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
    Xc(this), C1(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, Jc(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, L1(this.length * 8), o), this.process(r, 0);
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
const Tr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), Y1 = /* @__PURE__ */ Uint32Array.from([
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
let X1 = class extends Z1 {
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
      const f = Or[u - 15], p = Or[u - 2], y = Cn(f, 7) ^ Cn(f, 18) ^ f >>> 3, w = Cn(p, 17) ^ Cn(p, 19) ^ p >>> 10;
      Or[u] = w + Or[u - 7] + y + Or[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Cn(s, 6) ^ Cn(s, 11) ^ Cn(s, 25), p = l + f + q1(s, c, d) + Y1[u] + Or[u] | 0, w = (Cn(r, 2) ^ Cn(r, 13) ^ Cn(r, 22)) + G1(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    Jc(Or);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Jc(this.buffer);
  }
}, J1 = class extends X1 {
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
const Q1 = /* @__PURE__ */ W1(
  () => new J1(),
  /* @__PURE__ */ j1(1)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function Wg(e, t) {
  const n = e % t;
  return n >= Kn ? n : t + n;
}
function ln(e, t, n) {
  let r = e;
  for (; t-- > Kn; )
    r *= r, r %= n;
  return r;
}
function e2(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function t2(e) {
  return D1(e, {
    adjustScalarBytes: "function",
    powPminus2: "function"
  }), Object.freeze({ ...e });
}
function n2(e) {
  const t = t2(e), { P: n, type: r, adjustScalarBytes: i, powPminus2: o, randomBytes: a } = t, s = r === "x25519";
  if (!s && r !== "x448")
    throw new Error("invalid type");
  const c = a || F1, d = s ? 255n : 448n, l = s ? 32 : 56, u = s ? 9n : 5n, f = s ? 121665n : 39081n, p = s ? Vs ** 254n : Vs ** 447n, y = s ? 8n * Vs ** 251n - oo : 4n * Vs ** 445n - oo, w = p + y + oo, g = (_) => Wg(_, n), m = v(u);
  function v(_) {
    return N1(g(_), l);
  }
  function x(_) {
    const A = Au(wr(_, l, "uCoordinate"));
    return s && (A[31] &= 127), g(Uh(A));
  }
  function b(_) {
    return Uh(i(Au(wr(_, l, "scalar"))));
  }
  function k(_, A) {
    const O = M(x(A), b(_));
    if (O === Kn)
      throw new Error("invalid private or public key received");
    return v(O);
  }
  function K(_) {
    return k(_, m);
  }
  const $ = K, H = k;
  function R(_, A, O) {
    const U = g(_ * (A - O));
    return A = g(A - U), O = g(O + U), { x_2: A, x_3: O };
  }
  function M(_, A) {
    Hh("u", _, Kn, n), Hh("scalar", A, p, w);
    const O = A, U = _;
    let C = oo, S = Kn, P = _, T = oo, B = Kn;
    for (let L = d - 1n; L >= Kn; L--) {
      const D = O >> L & oo;
      B ^= D, { x_2: C, x_3: P } = R(B, C, P), { x_2: S, x_3: T } = R(B, S, T), B = D;
      const G = C + S, j = g(G * G), N = C - S, V = g(N * N), Z = j - V, ae = P + T, ce = P - T, He = g(ce * G), at = g(ae * N), pt = He + at, Tt = He - at;
      P = g(pt * pt), T = g(U * g(Tt * Tt)), C = g(j * V), S = g(Z * (j + g(f * Z)));
    }
    ({ x_2: C, x_3: P } = R(B, C, P)), { x_2: S, x_3: T } = R(B, S, T);
    const z = o(S);
    return g(C * z);
  }
  const W = {
    secretKey: l,
    publicKey: l,
    seed: l
  }, I = async (_) => (_ === void 0 && (_ = await c(l)), wr(_, W.seed, "seed"), _), E = { randomSecretKey: I };
  return Object.freeze({
    keygen: e2(I, $),
    getSharedSecret: H,
    getPublicKey: $,
    scalarMult: k,
    scalarMultBase: K,
    utils: E,
    GuBytes: m.slice(),
    lengths: W
  });
}
class r2 extends Kf {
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
    }), this._rawKey = Oe(t);
  }
  async seal(t, n, r) {
    await this._setupKey();
    const i = {
      name: "AES-GCM",
      iv: Oe(t),
      additionalData: Oe(r)
    };
    return await this._api.encrypt(i, this._key, Oe(n));
  }
  async open(t, n, r) {
    await this._setupKey();
    const i = {
      name: "AES-GCM",
      iv: Oe(t),
      additionalData: Oe(r)
    };
    return await this._api.decrypt(i, this._key, Oe(n));
  }
  async _setupKey() {
    if (this._key !== void 0)
      return;
    await this._setup();
    const t = await this._importKey(this._rawKey);
    new Uint8Array(this._rawKey).fill(0), this._key = t;
  }
  async _importKey(t) {
    return await this._api.importKey("raw", t, { name: "AES-GCM" }, !0, I1);
  }
}
class i2 {
  constructor() {
    Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: $f.Aes128Gcm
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
    return new r2(t);
  }
}
class o2 extends i2 {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: $f.Aes256Gcm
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
function Lh() {
  return new Promise((e, t) => {
    t(new Bf("Not supported"));
  });
}
const a2 = new Uint8Array([115, 101, 99]);
class Uf {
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
    return await Lh();
  }
  async open(t, n) {
    return await Lh();
  }
  async export(t, n) {
    const r = Oe(t);
    if (r.byteLength > Yc)
      throw new Bn("Too long exporter context");
    try {
      return await this._kdf.labeledExpand(this.exporterSecret, a2, new Uint8Array(r), n);
    } catch (i) {
      throw new s1(i);
    }
  }
}
class s2 extends Uf {
}
class c2 extends Uf {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), this.enc = i;
  }
}
class qg extends Uf {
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
    const n = Ua(t.seq, t.baseNonce.byteLength);
    return b1(t.baseNonce, n).buffer;
  }
  incrementSeq(t) {
    if (t.seq > Number.MAX_SAFE_INTEGER)
      throw new l1("Message limit reached");
    t.seq += 1;
  }
}
var d2 = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, l2 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Bc;
class Gg {
  constructor() {
    Bc.set(this, Promise.resolve());
  }
  async lock() {
    let t;
    const n = new Promise((i) => {
      t = i;
    }), r = d2(this, Bc, "f");
    return l2(this, Bc, n, "f"), await r, t;
  }
}
Bc = /* @__PURE__ */ new WeakMap();
var zh = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, u2 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Pa;
class f2 extends qg {
  constructor() {
    super(...arguments), Pa.set(this, void 0);
  }
  async open(t, n = _t.buffer) {
    u2(this, Pa, zh(this, Pa, "f") ?? new Gg(), "f");
    const r = await zh(this, Pa, "f").lock();
    let i;
    try {
      i = await this._ctx.key.open(this.computeNonce(this._ctx), Oe(t), Oe(n));
    } catch (o) {
      throw new d1(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
Pa = /* @__PURE__ */ new WeakMap();
var Nh = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, p2 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Ca;
class h2 extends qg {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Ca.set(this, void 0), this.enc = i;
  }
  async seal(t, n = _t.buffer) {
    p2(this, Ca, Nh(this, Ca, "f") ?? new Gg(), "f");
    const r = await Nh(this, Ca, "f").lock();
    let i;
    try {
      i = await this._ctx.key.seal(this.computeNonce(this._ctx), Oe(t), Oe(n));
    } catch (o) {
      throw new c1(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
Ca = /* @__PURE__ */ new WeakMap();
const y2 = new Uint8Array([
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
]), w2 = new Uint8Array([101, 120, 112]), g2 = new Uint8Array([
  105,
  110,
  102,
  111,
  95,
  104,
  97,
  115,
  104
]), m2 = new Uint8Array([107, 101, 121]), b2 = new Uint8Array([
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
]), v2 = new Uint8Array([115, 101, 99, 114, 101, 116]), k2 = new Uint8Array([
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
class x2 extends Kf {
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
    this._aead = t.aead, this._suiteId = new Uint8Array(k2), this._suiteId.set(Ua(this._kem.id, 2), 4), this._suiteId.set(Ua(this._kdf.id, 2), 6), this._suiteId.set(Ua(this._aead.id, 2), 8), this._kdf.init(this._suiteId);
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
    const i = r.psk === void 0 ? _t : Oc(r.psk.id), o = await this._kdf.labeledExtract(_t, b2, i), a = r.info === void 0 ? _t : Oc(r.info), s = await this._kdf.labeledExtract(_t, g2, a), c = new Uint8Array(1 + o.byteLength + s.byteLength);
    c.set(new Uint8Array([t]), 0), c.set(new Uint8Array(o), 1), c.set(new Uint8Array(s), 1 + o.byteLength);
    const d = r.psk === void 0 ? _t : Oc(r.psk.key), l = this._kdf.buildLabeledIkm(v2, d), u = this._kdf.buildLabeledInfo(w2, c, this._kdf.hashSize), f = await this._kdf.extractAndExpand(n, l, u, this._kdf.hashSize);
    if (this._aead.id === $f.ExportOnly)
      return { aead: this._aead, exporterSecret: f };
    const p = this._kdf.buildLabeledInfo(m2, c, this._aead.keySize), y = await this._kdf.extractAndExpand(n, l, p, this._aead.keySize), w = this._kdf.buildLabeledInfo(y2, c, this._aead.nonceSize), g = await this._kdf.extractAndExpand(n, l, w, this._aead.nonceSize);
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
    return o.key === void 0 ? new c2(this._api, this._kdf, o.exporterSecret, r) : new h2(this._api, this._kdf, o, r);
  }
  async _keyScheduleR(t, n, r) {
    const i = await this._keySchedule(t, n, r);
    return i.key === void 0 ? new s2(this._api, this._kdf, i.exporterSecret) : new f2(this._api, this._kdf, i);
  }
  _validateInputLength(t) {
    if (t.info !== void 0 && t.info.byteLength > y1)
      throw new Bn("Too long info");
    if (t.psk !== void 0) {
      if (t.psk.key.byteLength < Bh)
        throw new Bn(`PSK must have at least ${Bh} bytes`);
      if (t.psk.key.byteLength > Yc)
        throw new Bn("Too long psk.key");
      if (t.psk.id.byteLength > Yc)
        throw new Bn("Too long psk.id");
    }
  }
}
class S2 extends x2 {
}
let _2 = class extends Dg {
};
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const A2 = 1n, Mh = 2n, E2 = 3n, I2 = 5n, Zg = 0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffedn;
function P2(e) {
  const t = 10n, n = 20n, r = 40n, i = 80n, o = Zg, s = e * e % o * e % o, c = ln(s, Mh, o) * s % o, d = ln(c, A2, o) * e % o, l = ln(d, I2, o) * d % o, u = ln(l, t, o) * l % o, f = ln(u, n, o) * u % o, p = ln(f, r, o) * f % o, y = ln(p, i, o) * p % o, w = ln(y, i, o) * p % o, g = ln(w, t, o) * l % o;
  return { pow_p_5_8: ln(g, Mh, o) * e % o, b2: s };
}
function C2(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const T2 = /* @__PURE__ */ (() => {
  const e = Zg;
  return n2({
    P: e,
    type: "x25519",
    powPminus2: (t) => {
      const { pow_p_5_8: n, b2: r } = P2(t);
      return Wg(ln(n, E2, e) * r, e);
    },
    adjustScalarBytes: C2
  });
})();
class O2 extends Dg {
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : Oe(t), i = Oe(n);
    if (r.byteLength !== this.hashSize)
      return Vg(Q1, new Uint8Array(r), new Uint8Array(i)).buffer;
    const o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
}
class R2 extends E1 {
  constructor(t) {
    super("X25519", 32, T2, t);
  }
  derive(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t, n));
    } catch (r) {
      return Promise.reject(new Tc(r));
    }
  }
}
class B2 extends S1 {
  constructor() {
    const t = new O2();
    super(Rh.DhkemX25519HkdfSha256, new R2(t), t), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Rh.DhkemX25519HkdfSha256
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
function K2(e, t, n) {
  return e & t ^ ~e & n;
}
function $2(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Hf = class {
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
    this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Pl(this.buffer);
  }
  update(t) {
    zo(this), qn(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = Pl(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    zo(this), xf(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, Gn(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const s = Pl(t), c = this.outputLen;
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
]), Gs = /* @__PURE__ */ BigInt(2 ** 32 - 1), Dh = /* @__PURE__ */ BigInt(32);
function U2(e, t = !1) {
  return t ? { h: Number(e & Gs), l: Number(e >> Dh & Gs) } : { h: Number(e >> Dh & Gs) | 0, l: Number(e & Gs) | 0 };
}
function Yg(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: a, l: s } = U2(e[o], t);
    [r[o], i[o]] = [a, s];
  }
  return [r, i];
}
const Fh = (e, t, n) => e >>> n, jh = (e, t, n) => e << 32 - n | t >>> n, so = (e, t, n) => e >>> n | t << 32 - n, co = (e, t, n) => e << 32 - n | t >>> n, Zs = (e, t, n) => e << 64 - n | t >>> n - 32, Ys = (e, t, n) => e >>> n - 32 | t << 64 - n, H2 = (e, t, n) => e << n | t >>> 32 - n, L2 = (e, t, n) => t << n | e >>> 32 - n, z2 = (e, t, n) => t << n - 32 | e >>> 64 - n, N2 = (e, t, n) => e << n - 32 | t >>> 64 - n;
function rr(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const M2 = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), D2 = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, F2 = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), j2 = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, V2 = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), W2 = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, q2 = /* @__PURE__ */ Uint32Array.from([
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
class G2 extends Hf {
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
      const f = Br[u - 15], p = Br[u - 2], y = Pn(f, 7) ^ Pn(f, 18) ^ f >>> 3, w = Pn(p, 17) ^ Pn(p, 19) ^ p >>> 10;
      Br[u] = w + Br[u - 7] + y + Br[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Pn(s, 6) ^ Pn(s, 11) ^ Pn(s, 25), p = l + f + K2(s, c, d) + q2[u] + Br[u] | 0, w = (Pn(r, 2) ^ Pn(r, 13) ^ Pn(r, 22)) + $2(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + w | 0;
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
class Z2 extends G2 {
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
const Xg = Yg([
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
].map((e) => BigInt(e))), Y2 = Xg[0], X2 = Xg[1], Kr = /* @__PURE__ */ new Uint32Array(80), $r = /* @__PURE__ */ new Uint32Array(80);
class J2 extends Hf {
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
      Kr[x] = t.getUint32(n), $r[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const b = Kr[x - 15] | 0, k = $r[x - 15] | 0, K = so(b, k, 1) ^ so(b, k, 8) ^ Fh(b, k, 7), $ = co(b, k, 1) ^ co(b, k, 8) ^ jh(b, k, 7), H = Kr[x - 2] | 0, R = $r[x - 2] | 0, M = so(H, R, 19) ^ Zs(H, R, 61) ^ Fh(H, R, 6), W = co(H, R, 19) ^ Ys(H, R, 61) ^ jh(H, R, 6), I = F2($, W, $r[x - 7], $r[x - 16]), E = j2(I, K, M, Kr[x - 7], Kr[x - 16]);
      Kr[x] = E | 0, $r[x] = I | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: a, Ch: s, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: y, Gh: w, Gl: g, Hh: m, Hl: v } = this;
    for (let x = 0; x < 80; x++) {
      const b = so(u, f, 14) ^ so(u, f, 18) ^ Zs(u, f, 41), k = co(u, f, 14) ^ co(u, f, 18) ^ Ys(u, f, 41), K = u & p ^ ~u & w, $ = f & y ^ ~f & g, H = V2(v, k, $, X2[x], $r[x]), R = W2(H, m, b, K, Y2[x], Kr[x]), M = H | 0, W = so(r, i, 28) ^ Zs(r, i, 34) ^ Zs(r, i, 39), I = co(r, i, 28) ^ Ys(r, i, 34) ^ Ys(r, i, 39), E = r & o ^ r & s ^ o & s, _ = i & a ^ i & c ^ a & c;
      m = w | 0, v = g | 0, w = p | 0, g = y | 0, p = u | 0, y = f | 0, { h: u, l: f } = rr(d | 0, l | 0, R | 0, M | 0), d = s | 0, l = c | 0, s = o | 0, c = a | 0, o = r | 0, a = i | 0;
      const A = M2(M, I, _);
      r = D2(A, R, W, E), i = A | 0;
    }
    ({ h: r, l: i } = rr(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: a } = rr(this.Bh | 0, this.Bl | 0, o | 0, a | 0), { h: s, l: c } = rr(this.Ch | 0, this.Cl | 0, s | 0, c | 0), { h: d, l } = rr(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = rr(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: y } = rr(this.Fh | 0, this.Fl | 0, p | 0, y | 0), { h: w, l: g } = rr(this.Gh | 0, this.Gl | 0, w | 0, g | 0), { h: m, l: v } = rr(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, a, s, c, d, l, u, f, p, y, w, g, m, v);
  }
  roundClean() {
    Gn(Kr, $r);
  }
  destroy() {
    this.destroyed = !0, Gn(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
class Q2 extends J2 {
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
const se = /* @__PURE__ */ Wd(
  () => new Z2(),
  /* @__PURE__ */ Kg(1)
), Eu = /* @__PURE__ */ Wd(
  () => new Q2(),
  /* @__PURE__ */ Kg(3)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const kt = /* @__PURE__ */ BigInt(0), Ye = /* @__PURE__ */ BigInt(1), Ai = /* @__PURE__ */ BigInt(2), Jg = /* @__PURE__ */ BigInt(3), Qg = /* @__PURE__ */ BigInt(4), em = /* @__PURE__ */ BigInt(5), eS = /* @__PURE__ */ BigInt(7), tm = /* @__PURE__ */ BigInt(8), tS = /* @__PURE__ */ BigInt(9), nm = /* @__PURE__ */ BigInt(16);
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
function Vh(e, t) {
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
function Lf(e, t, n) {
  const r = e;
  if (!r.eql(r.sqr(t), n))
    throw new Error("Cannot find square root");
}
function rm(e, t) {
  const n = e, r = (n.ORDER + Ye) / Qg, i = n.pow(t, r);
  return Lf(n, i, t), i;
}
function nS(e, t) {
  const n = e, r = (n.ORDER - em) / tm, i = n.mul(t, Ai), o = n.pow(i, r), a = n.mul(t, o), s = n.mul(n.mul(a, Ai), o), c = n.mul(a, n.sub(s, n.ONE));
  return Lf(n, c, t), c;
}
function rS(e) {
  const t = Gd(e), n = im(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), a = (e + eS) / nm;
  return ((s, c) => {
    const d = s;
    let l = d.pow(c, a), u = d.mul(l, r);
    const f = d.mul(l, i), p = d.mul(l, o), y = d.eql(d.sqr(u), c), w = d.eql(d.sqr(f), c);
    l = d.cmov(l, u, y), u = d.cmov(p, f, w);
    const g = d.eql(d.sqr(u), c), m = d.cmov(l, u, g);
    return Lf(d, m, c), m;
  });
}
function im(e) {
  if (e < Jg)
    throw new Error("sqrt is not defined for small field");
  let t = e - Ye, n = 0;
  for (; t % Ai === kt; )
    t /= Ai, n++;
  let r = Ai;
  const i = Gd(e);
  for (; Wh(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return rm;
  let o = i.pow(r, t);
  const a = (t + Ye) / Ai;
  return function(c, d) {
    const l = c;
    if (l.is0(d))
      return d;
    if (Wh(l, d) !== 1)
      throw new Error("Cannot find square root");
    let u = n, f = l.mul(l.ONE, o), p = l.pow(d, t), y = l.pow(d, a);
    for (; !l.eql(p, l.ONE); ) {
      if (l.is0(p))
        return l.ZERO;
      let w = 1, g = l.sqr(p);
      for (; !l.eql(g, l.ONE); )
        if (w++, g = l.sqr(g), w === u)
          throw new Error("Cannot find square root");
      const m = Ye << BigInt(u - w - 1), v = l.pow(f, m);
      u = w, f = l.sqr(v), p = l.mul(p, f), y = l.mul(y, v);
    }
    return y;
  };
}
function iS(e) {
  return e % Qg === Jg ? rm : e % tm === em ? nS : e % nm === tS ? rS(e) : im(e);
}
const bi = (e, t) => (Xe(e, t) & Ye) === Ye, oS = [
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
function aS(e) {
  const t = {
    ORDER: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = oS.reduce((r, i) => (r[i] = "function", r), t);
  if (sa(e, n), Gc(e.BYTES, "BYTES"), Gc(e.BITS, "BITS"), e.BYTES < 1 || e.BITS < 1)
    throw new Error("invalid field: expected BYTES/BITS > 0");
  if (e.ORDER <= Ye)
    throw new Error("invalid field: expected ORDER > 1, got " + e.ORDER);
  return e;
}
function sS(e, t, n) {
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
function om(e, t, n = !1) {
  const r = e, i = new Array(t.length).fill(n ? r.ZERO : void 0), o = t.reduce((s, c, d) => r.is0(c) ? s : (i[d] = s, r.mul(s, c)), r.ONE), a = r.inv(o);
  return t.reduceRight((s, c, d) => r.is0(c) ? s : (i[d] = r.mul(s, i[d]), r.mul(s, c)), a), i;
}
function Wh(e, t) {
  const n = e, r = (n.ORDER - Ye) / Ai, i = n.pow(t, r), o = n.eql(i, n.ONE), a = n.eql(i, n.ZERO), s = n.eql(i, n.neg(n.ONE));
  if (!o && !a && !s)
    throw new Error("invalid Legendre symbol result");
  return o ? 1 : a ? 0 : -1;
}
function cS(e, t) {
  if (t !== void 0 && $g(t), e <= kt)
    throw new Error("invalid n length: expected positive n, got " + e);
  if (t !== void 0 && t < 1)
    throw new Error("invalid n length: expected positive bit length, got " + t);
  const n = Tf(e);
  if (t !== void 0 && t < n)
    throw new Error(`invalid n length: expected bit length (${n}) >= n.length (${t})`);
  const r = t !== void 0 ? t : n, i = Math.ceil(r / 8);
  return { nBitLength: r, nByteLength: i };
}
const qh = /* @__PURE__ */ new WeakMap();
class am {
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
    const { nBitLength: i, nByteLength: o } = cS(t, r);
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
    return sS(this, t, n);
  }
  div(t, n) {
    return Xe(t * Vh(n, this.ORDER), this.ORDER);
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
    return Vh(t, this.ORDER);
  }
  sqrt(t) {
    let n = qh.get(this);
    return n || qh.set(this, n = iS(this.ORDER)), n(this, t);
  }
  toBytes(t) {
    return this.isLE ? Hg(t, this.BYTES) : Cf(t, this.BYTES);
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
    let c = o ? No(t) : Es(t);
    if (s && (c = Xe(c, a)), !n && !this.isValid(c))
      throw new Error("invalid field element: outside of range 0..ORDER");
    return c;
  }
  // TODO: we don't need it here, move out to separate fn
  invertBatch(t) {
    return om(this, t);
  }
  // We can't move this out because Fp6, Fp12 implement it
  // and it's unclear what to return in there.
  cmov(t, n, r) {
    return ci(r, "condition"), r ? n : t;
  }
}
Object.freeze(am.prototype);
function Gd(e, t = {}) {
  return new am(e, t);
}
function sm(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  if (e <= Ye)
    throw new Error("field order must be greater than 1");
  const t = Tf(e - Ye);
  return Math.ceil(t / 8);
}
function cm(e) {
  const t = sm(e);
  return t + Math.ceil(t / 2);
}
function dm(e, t, n = !1) {
  be(e);
  const r = e.length, i = sm(t), o = Math.max(cm(t), 16);
  if (r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const a = n ? No(e) : Es(e), s = Xe(a, t - Ye) + Ye;
  return n ? Hg(s, i) : Cf(s, i);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Mo = /* @__PURE__ */ BigInt(0), Ei = /* @__PURE__ */ BigInt(1);
function Qc(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function Ha(e, t) {
  const n = om(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function lm(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function Tl(e, t) {
  lm(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = Of(e), a = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: a };
}
function Gh(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: a } = n;
  let s = Number(e & i), c = e >> a;
  s > r && (s -= o, c += Ei);
  const d = t * r, l = d + Math.abs(s) - 1, u = s === 0, f = s < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
const Ol = /* @__PURE__ */ new WeakMap(), um = /* @__PURE__ */ new WeakMap();
function Rl(e) {
  return um.get(e) || 1;
}
function Zh(e) {
  if (e !== Mo)
    throw new Error("invalid wNAF");
}
let fm = class {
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
    for (; n > Mo; )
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
    const { windows: r, windowSize: i } = Tl(n, this.bits), o = [];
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
    const a = Tl(t, this.bits);
    for (let s = 0; s < a.windows; s++) {
      const { nextN: c, offset: d, isZero: l, isNeg: u, isNegF: f, offsetF: p } = Gh(r, s, a);
      r = c, l ? o = o.add(Qc(f, n[p])) : i = i.add(Qc(u, n[d]));
    }
    return Zh(r), { p: i, f: o };
  }
  /**
   * Implements unsafe EC multiplication using precomputed tables
   * and w-ary non-adjacent form.
   * @param acc - accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = Tl(t, this.bits);
    for (let a = 0; a < o.windows && r !== Mo; a++) {
      const { nextN: s, offset: c, isZero: d, isNeg: l } = Gh(r, a, o);
      if (r = s, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return Zh(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = Ol.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), Ol.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = Rl(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = Rl(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    lm(n, this.bits), um.set(t, n), Ol.delete(t);
  }
  hasCache(t) {
    return Rl(t) !== 1;
  }
};
function dS(e, t, n, r) {
  let i = t, o = e.ZERO, a = e.ZERO;
  for (; n > Mo || r > Mo; )
    n & Ei && (o = o.add(i)), r & Ei && (a = a.add(i)), i = i.double(), n >>= Ei, r >>= Ei;
  return { p1: o, p2: a };
}
function Yh(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return aS(t), t;
  } else
    return Gd(e, { isLE: n });
}
function pm(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > Mo))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = Yh(t.p, n.Fp, r), o = Yh(t.n, n.Fn, r), s = ["Gx", "Gy", "a", e === "weierstrass" ? "b" : "d"];
  for (const c of s)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
function zf(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Ur = /* @__PURE__ */ BigInt(0), st = /* @__PURE__ */ BigInt(1), Bl = /* @__PURE__ */ BigInt(2), lS = /* @__PURE__ */ BigInt(8);
function uS(e, t, n, r) {
  const i = e.sqr(n), o = e.sqr(r), a = e.add(e.mul(t.a, i), o), s = e.add(e.ONE, e.mul(t.d, e.mul(i, o)));
  return e.eql(a, s);
}
function fS(e, t = {}) {
  const n = t, r = pm("edwards", e, n, n.FpFnLE), { Fp: i, Fn: o } = r;
  let a = r.CURVE;
  const { h: s } = a;
  sa(n, {}, { uvRatio: "function" });
  const c = Bl << BigInt(o.BYTES * 8) - st, d = (w) => i.create(w), l = n.uvRatio === void 0 ? (w, g) => {
    try {
      return { isValid: !0, value: i.sqrt(i.div(w, g)) };
    } catch {
      return { isValid: !1, value: Ur };
    }
  } : n.uvRatio;
  if (!uS(i, a, a.Gx, a.Gy))
    throw new Error("bad curve params: generator point");
  function u(w, g, m = !1) {
    const v = m ? st : Ur;
    return Zc("coordinate " + w, g, v, c), g;
  }
  function f(w) {
    if (!(w instanceof p))
      throw new Error("EdwardsPoint expected");
  }
  class p {
    // base / generator point
    static BASE = new p(a.Gx, a.Gy, st, d(a.Gx * a.Gy));
    // zero / infinity / identity point
    static ZERO = new p(Ur, st, st, Ur);
    // 0, 1, 1, 0
    // math field
    static Fp = i;
    // scalar field
    static Fn = o;
    X;
    Y;
    Z;
    T;
    constructor(g, m, v, x) {
      this.X = u("x", g), this.Y = u("y", m), this.Z = u("z", v, !0), this.T = u("t", x), Object.freeze(this);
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
      const { x: m, y: v } = g || {};
      return u("x", m), u("y", v), new p(m, v, st, d(m * v));
    }
    // Uses algo from RFC8032 5.1.3.
    static fromBytes(g, m = !1) {
      const v = i.BYTES, { a: x, d: b } = a;
      g = Su(be(g, v, "point")), ci(m, "zip215");
      const k = Su(g), K = g[v - 1];
      k[v - 1] = K & -129;
      const $ = No(k), H = m ? c : i.ORDER;
      Zc("point.y", $, Ur, H);
      const R = d($ * $), M = d(R - st), W = d(b * R - x);
      let { isValid: I, value: E } = l(M, W);
      if (!I)
        throw new Error("bad point: invalid y coordinate");
      const _ = (E & st) === st, A = (K & 128) !== 0;
      if (!m && E === Ur && A)
        throw new Error("bad point: x=0 and x_0=1");
      return A !== _ && (E = d(-E)), p.fromAffine({ x: E, y: $ });
    }
    static fromHex(g, m = !1) {
      return p.fromBytes(qe(g), m);
    }
    get x() {
      return this.toAffine().x;
    }
    get y() {
      return this.toAffine().y;
    }
    precompute(g = 8, m = !0) {
      return y.createCache(this, g), m || this.multiply(Bl), this;
    }
    // Useful in fromAffine() - not for fromBytes(), which always created valid points.
    assertValidity() {
      const g = this, { a: m, d: v } = a;
      if (g.is0())
        throw new Error("bad point: ZERO");
      const { X: x, Y: b, Z: k, T: K } = g, $ = d(x * x), H = d(b * b), R = d(k * k), M = d(R * R), W = d($ * m), I = d(R * d(W + H)), E = d(M + d(v * d($ * H)));
      if (I !== E)
        throw new Error("bad point: equation left != right (1)");
      const _ = d(x * b), A = d(k * K);
      if (_ !== A)
        throw new Error("bad point: equation left != right (2)");
    }
    // Compare one point to another.
    equals(g) {
      f(g);
      const { X: m, Y: v, Z: x } = this, { X: b, Y: k, Z: K } = g, $ = d(m * K), H = d(b * x), R = d(v * K), M = d(k * x);
      return $ === H && R === M;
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
      const { a: g } = a, { X: m, Y: v, Z: x } = this, b = d(m * m), k = d(v * v), K = d(Bl * d(x * x)), $ = d(g * b), H = m + v, R = d(d(H * H) - b - k), M = $ + k, W = M - K, I = $ - k, E = d(R * W), _ = d(M * I), A = d(R * I), O = d(W * M);
      return new p(E, _, O, A);
    }
    // Fast algo for adding 2 Extended Points.
    // https://hyperelliptic.org/EFD/g1p/auto-twisted-extended.html#addition-add-2008-hwcd
    // Cost: 9M + 1*a + 1*d + 7add.
    add(g) {
      f(g);
      const { a: m, d: v } = a, { X: x, Y: b, Z: k, T: K } = this, { X: $, Y: H, Z: R, T: M } = g, W = d(x * $), I = d(b * H), E = d(K * v * M), _ = d(k * R), A = d((x + b) * ($ + H) - W - I), O = _ - E, U = _ + E, C = d(I - m * W), S = d(A * O), P = d(U * C), T = d(A * C), B = d(O * U);
      return new p(S, P, B, T);
    }
    subtract(g) {
      return f(g), this.add(g.negate());
    }
    // Constant-time multiplication.
    multiply(g) {
      if (!o.isValidNot0(g))
        throw new RangeError("invalid scalar: expected 1 <= sc < curve.n");
      const { p: m, f: v } = y.cached(this, g, (x) => Ha(p, x));
      return Ha(p, [m, v])[0];
    }
    // Non-constant-time multiplication. Uses double-and-add algorithm.
    // It's faster, but should only be used when you don't care about
    // an exposed private key e.g. sig verification.
    // Keeps the same subgroup-scalar contract: 0 is allowed for public-scalar callers, but
    // n and larger values are rejected instead of being reduced mod n to the identity point.
    multiplyUnsafe(g) {
      if (!o.isValid(g))
        throw new RangeError("invalid scalar: expected 0 <= sc < curve.n");
      return g === Ur ? p.ZERO : this.is0() || g === st ? this : y.unsafe(this, g, (m) => Ha(p, m));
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
      const m = this;
      let v = g;
      const { X: x, Y: b, Z: k } = m, K = m.is0();
      v == null && (v = K ? lS : i.inv(k));
      const $ = d(x * v), H = d(b * v), R = i.mul(k, v);
      if (K)
        return { x: Ur, y: st };
      if (R !== st)
        throw new Error("invZ was invalid");
      return { x: $, y: H };
    }
    clearCofactor() {
      return s === st ? this : this.multiplyUnsafe(s);
    }
    toBytes() {
      const { x: g, y: m } = this.toAffine(), v = i.toBytes(m);
      return v[v.length - 1] |= g & st ? 128 : 0, v;
    }
    toHex() {
      return Y(this.toBytes());
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const y = new fm(p, o.BITS);
  return o.BITS >= 8 && p.BASE.precompute(8), Object.freeze(p.prototype), Object.freeze(p), p;
}
class pS {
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
    Ph();
  }
  static fromHex(t) {
    Ph();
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
function hS(e, t, n = {}) {
  if (typeof t != "function")
    throw new Error('"hash" function param is required');
  const r = t, i = n;
  sa(i, {}, {
    adjustScalarBytes: "function",
    randomBytes: "function",
    domain: "function",
    prehash: "function",
    zip215: "boolean",
    mapToCurve: "function"
  });
  const { prehash: o } = i, { BASE: a, Fp: s, Fn: c } = e, d = r.outputLen, l = 2 * s.BYTES;
  if (d !== void 0 && (Gc(d, "hash.outputLen"), d !== l))
    throw new Error(`hash.outputLen must be ${l}, got ${d}`);
  const u = i.randomBytes === void 0 ? If : i.randomBytes, f = i.adjustScalarBytes === void 0 ? (I) => I : i.adjustScalarBytes, p = i.domain === void 0 ? (I, E, _) => {
    if (ci(_, "phflag"), E.length || _)
      throw new Error("Contexts/pre-hash are not supported");
    return I;
  } : i.domain;
  function y(I) {
    return c.create(No(I));
  }
  function w(I) {
    const E = $.secretKey;
    be(I, $.secretKey, "secretKey");
    const _ = be(r(I), 2 * E, "hashedSecretKey"), A = f(_.slice(0, E)), O = _.slice(E, 2 * E), U = y(A);
    return { head: A, prefix: O, scalar: U };
  }
  function g(I) {
    const { head: E, prefix: _, scalar: A } = w(I), O = a.multiply(A), U = O.toBytes();
    return { head: E, prefix: _, scalar: A, point: O, pointBytes: U };
  }
  function m(I) {
    return g(I).pointBytes;
  }
  function v(I = Uint8Array.of(), ...E) {
    const _ = qt(...E);
    return y(r(p(_, be(I, void 0, "context"), !!o)));
  }
  function x(I, E, _ = {}) {
    I = be(I, void 0, "message"), o && (I = o(I));
    const { prefix: A, scalar: O, pointBytes: U } = g(E), C = v(_.context, A, I), S = a.multiply(C).toBytes(), P = v(_.context, S, U, I), T = c.create(C + P * O);
    if (!c.isValid(T))
      throw new Error("sign failed: invalid s");
    const B = qt(S, c.toBytes(T));
    return be(B, $.signature, "result");
  }
  const b = {
    zip215: i.zip215
  };
  function k(I, E, _, A = b) {
    const { context: O } = A, U = A.zip215 === void 0 ? !!b.zip215 : A.zip215, C = $.signature;
    I = be(I, C, "signature"), E = be(E, void 0, "message"), _ = be(_, $.publicKey, "publicKey"), U !== void 0 && ci(U, "zip215"), o && (E = o(E));
    const S = C / 2, P = I.subarray(0, S), T = No(I.subarray(S, C));
    let B, z, L;
    try {
      B = e.fromBytes(_, U), z = e.fromBytes(P, U), L = a.multiplyUnsafe(T);
    } catch {
      return !1;
    }
    if (!U && B.isSmallOrder())
      return !1;
    const D = v(O, P, _, E);
    return z.add(B.multiplyUnsafe(D)).subtract(L).clearCofactor().is0();
  }
  const K = s.BYTES, $ = {
    secretKey: K,
    publicKey: K,
    signature: 2 * K,
    seed: K
  };
  function H(I) {
    return I = I === void 0 ? u($.seed) : I, be(I, $.seed, "seed");
  }
  function R(I) {
    return Ef(I) && I.length === $.secretKey;
  }
  function M(I, E) {
    try {
      return !!e.fromBytes(I, E === void 0 ? b.zip215 : E);
    } catch {
      return !1;
    }
  }
  const W = {
    getExtendedPublicKey: g,
    randomSecretKey: H,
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
      const { y: E } = e.fromBytes(I), _ = $.publicKey, A = _ === 32;
      if (!A && _ !== 57)
        throw new Error("only defined for 25519 and 448");
      const O = A ? s.div(st + E, st - E) : s.div(E - st, E + st);
      return s.toBytes(O);
    },
    toMontgomerySecret(I) {
      const E = $.secretKey;
      be(I, E);
      const _ = r(I.subarray(0, E));
      return f(_).subarray(0, E);
    }
  };
  return Object.freeze($), Object.freeze(W), Object.freeze({
    keygen: zf(H, m),
    getPublicKey: m,
    sign: x,
    verify: k,
    utils: W,
    Point: e,
    lengths: $
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const yS = /* @__PURE__ */ BigInt(0), La = /* @__PURE__ */ BigInt(1), Xh = /* @__PURE__ */ BigInt(2), wS = /* @__PURE__ */ BigInt(5), gS = /* @__PURE__ */ BigInt(8), Ja = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffed"), hm = {
  p: Ja,
  n: BigInt("0x1000000000000000000000000000000014def9dea2f79cd65812631a5cf5d3ed"),
  h: gS,
  a: BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec"),
  d: BigInt("0x52036cee2b6ffe738cc740797779e89800700a4d4141d8ab75eb4dca135978a3"),
  Gx: BigInt("0x216936d3cd6e53fec0a4e231fdd6dc5c692cc7609525a7b2c9562d608f25d51a"),
  Gy: BigInt("0x6666666666666666666666666666666666666666666666666666666666666658")
};
function mS(e) {
  const t = BigInt(10), n = BigInt(20), r = BigInt(40), i = BigInt(80), o = Ja, s = e * e % o * e % o, c = Ve(s, Xh, o) * s % o, d = Ve(c, La, o) * e % o, l = Ve(d, wS, o) * d % o, u = Ve(l, t, o) * l % o, f = Ve(u, n, o) * u % o, p = Ve(f, r, o) * f % o, y = Ve(p, i, o) * p % o, w = Ve(y, i, o) * p % o, g = Ve(w, t, o) * l % o;
  return { pow_p_5_8: Ve(g, Xh, o) * e % o, b2: s };
}
function bS(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const Iu = /* @__PURE__ */ BigInt("19681161376707505956807079304988542015446066515923890162744021073123829784752");
function ym(e, t) {
  const n = Ja, r = Xe(t * t * t, n), i = Xe(r * r * t, n), o = mS(e * i).pow_p_5_8;
  let a = Xe(e * r * o, n);
  const s = Xe(t * a * a, n), c = a, d = Xe(a * Iu, n), l = s === e, u = s === Xe(-e, n), f = s === Xe(-e * Iu, n);
  return l && (a = c), (u || f) && (a = d), bi(a, n) && (a = Xe(-a, n)), { isValid: l || u, value: a };
}
const Ii = /* @__PURE__ */ fS(hm, { uvRatio: ym }), vi = Ii.Fp, vS = Ii.Fn;
function kS(e) {
  return hS(Ii, Eu, Object.assign({ adjustScalarBytes: bS, zip215: !0 }, e));
}
const It = /* @__PURE__ */ kS({}), Jh = Iu, xS = /* @__PURE__ */ BigInt("54469307008909316920995813868745141605393597292927456921205312896311721017578"), Qh = (e) => ym(La, e), SS = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"), _S = (e) => vi.create(No(e) & SS);
class zt extends pS {
  // Do NOT change syntax: the following gymnastics is done,
  // because typescript strips comments, which makes bundlers disable tree-shaking.
  // prettier-ignore
  static BASE = new zt(Ii.BASE);
  // prettier-ignore
  static ZERO = new zt(Ii.ZERO);
  // prettier-ignore
  static Fp = vi;
  // prettier-ignore
  static Fn = vS;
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
    const { a: n, d: r } = hm, i = Ja, o = (b) => vi.create(b), a = _S(t);
    if (!te(vi.toBytes(a), t) || bi(a, i))
      throw new Error("invalid ristretto255 encoding 1");
    const s = o(a * a), c = o(La + n * s), d = o(La - n * s), l = o(c * c), u = o(d * d), f = o(n * r * l - u), { isValid: p, value: y } = Qh(o(f * u)), w = o(y * d), g = o(y * w * f);
    let m = o((a + a) * w);
    bi(m, i) && (m = o(-m));
    const v = o(c * g), x = o(m * v);
    if (!p || bi(x, i) || v === yS)
      throw new Error("invalid ristretto255 encoding 2");
    return new zt(new Ii(m, v, La, x));
  }
  /**
   * Converts ristretto-encoded string to ristretto point.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-decode).
   * @param hex - Ristretto-encoded 32 bytes. Not every 32-byte string is valid ristretto encoding
   */
  static fromHex(t) {
    return zt.fromBytes(_f(t));
  }
  /**
   * Encodes ristretto point to Uint8Array.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-encode).
   */
  toBytes() {
    let { X: t, Y: n, Z: r, T: i } = this.ep;
    const o = Ja, a = (g) => vi.create(g), s = a(a(r + n) * a(r - n)), c = a(t * n), d = a(c * c), { value: l } = Qh(a(s * d)), u = a(l * s), f = a(l * c), p = a(u * f * i);
    let y;
    if (bi(i * p, o)) {
      let g = a(n * Jh), m = a(t * Jh);
      t = g, n = m, y = a(u * xS);
    } else
      y = f;
    bi(t * p, o) && (n = a(-n));
    let w = a((r - n) * y);
    return bi(w, o) && (w = a(-w)), vi.toBytes(w);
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
class ey {
  oHash;
  iHash;
  blockLen;
  outputLen;
  canXOF = !1;
  finished = !1;
  destroyed = !1;
  constructor(t, n) {
    if (Rg(t), qn(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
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
    return zo(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    zo(this), xf(t, this), this.finished = !0;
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
const Pu = /* @__PURE__ */ (() => {
  const e = ((t, n, r) => new ey(t, n).update(r).digest());
  return e.create = (t, n) => new ey(t, n), e;
})();
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const ty = (e, t) => (e + (e >= 0 ? t : -t) / wm) / t;
function AS(e, t, n) {
  Zc("scalar", e, $n, n);
  const [[r, i], [o, a]] = t, s = ty(a * e, n), c = ty(-i * e, n);
  let d = e - s * r - c * o, l = -s * i - c * a;
  const u = d < $n, f = l < $n;
  u && (d = -d), f && (l = -l);
  const p = Of(Math.ceil(Tf(n) / 2)) + ti;
  if (d < $n || d >= p || l < $n || l >= p)
    throw new Error("splitScalar (endomorphism): failed for k");
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function Cu(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function Kl(e, t) {
  sa(e);
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return ci(n.lowS, "lowS"), ci(n.prehash, "prehash"), n.format !== void 0 && Cu(n.format), n;
}
let ES = class extends Error {
  constructor(t = "") {
    super(t);
  }
};
const pn = {
  // asn.1 DER encoding utils
  Err: ES,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = pn;
      if (Gc(e, "tag"), e < 0 || e > 255)
        throw new n("tlv.encode: wrong tag");
      if (typeof t != "string")
        throw new TypeError('"data" expected string, got type=' + typeof t);
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = Fs(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? Fs(i.length / 2 | 128) : "";
      return Fs(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = pn;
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
      const { Err: t } = pn;
      if (Pf(e), e < $n)
        throw new t("integer: negative integers are not allowed");
      let n = Fs(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = pn;
      if (e.length < 1)
        throw new t("invalid signature integer: empty");
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e.length > 1 && e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return Es(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = pn, i = be(e, void 0, "signature"), { v: o, l: a } = r.decode(48, i);
    if (a.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: s, l: c } = r.decode(2, o), { v: d, l } = r.decode(2, c);
    if (l.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(s), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = pn, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
};
Object.freeze(pn._tlv);
Object.freeze(pn._int);
Object.freeze(pn);
const $n = /* @__PURE__ */ BigInt(0), ti = /* @__PURE__ */ BigInt(1), wm = /* @__PURE__ */ BigInt(2), Xs = /* @__PURE__ */ BigInt(3), IS = /* @__PURE__ */ BigInt(4);
function PS(e, t = {}) {
  const n = pm("weierstrass", e, t), r = n.Fp, i = n.Fn;
  let o = n.CURVE;
  const { h: a, n: s } = o;
  sa(t, {}, {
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
  const l = mm(r, i);
  function u() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function f(W, I, E) {
    if (d && I.is0())
      return Uint8Array.of(0);
    const { x: _, y: A } = I.toAffine(), O = r.toBytes(_);
    if (ci(E, "isCompressed"), E) {
      u();
      const U = !r.isOdd(A);
      return qt(gm(U), O);
    } else
      return qt(Uint8Array.of(4), O, r.toBytes(A));
  }
  function p(W) {
    be(W, void 0, "Point");
    const { publicKey: I, publicKeyUncompressed: E } = l, _ = W.length, A = W[0], O = W.subarray(1);
    if (d && _ === 1 && A === 0)
      return { x: r.ZERO, y: r.ZERO };
    if (_ === I && (A === 2 || A === 3)) {
      const U = r.fromBytes(O);
      if (!r.isValid(U))
        throw new Error("bad point: is not on curve, wrong x");
      const C = g(U);
      let S;
      try {
        S = r.sqrt(C);
      } catch (B) {
        const z = B instanceof Error ? ": " + B.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + z);
      }
      u();
      const P = r.isOdd(S);
      return (A & 1) === 1 !== P && (S = r.neg(S)), { x: U, y: S };
    } else if (_ === E && A === 4) {
      const U = r.BYTES, C = r.fromBytes(O.subarray(0, U)), S = r.fromBytes(O.subarray(U, U * 2));
      if (!m(C, S))
        throw new Error("bad point: is not on curve");
      return { x: C, y: S };
    } else
      throw new Error(`bad point: got length ${_}, expected compressed=${I} or uncompressed=${E}`);
  }
  const y = t.toBytes === void 0 ? f : t.toBytes, w = t.fromBytes === void 0 ? p : t.fromBytes;
  function g(W) {
    const I = r.sqr(W), E = r.mul(I, W);
    return r.add(r.add(E, r.mul(W, o.a)), o.b);
  }
  function m(W, I) {
    const E = r.sqr(I), _ = g(W);
    return r.eql(E, _);
  }
  if (!m(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const v = r.mul(r.pow(o.a, Xs), IS), x = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(v, x)))
    throw new Error("bad curve params: a or b");
  function b(W, I, E = !1) {
    if (!r.isValid(I) || E && r.is0(I))
      throw new Error(`bad point coordinate ${W}`);
    return I;
  }
  function k(W) {
    if (!(W instanceof H))
      throw new Error("Weierstrass Point expected");
  }
  function K(W) {
    if (!c || !c.basises)
      throw new Error("no endo");
    return AS(W, c.basises, i.ORDER);
  }
  function $(W, I, E, _, A) {
    return E = new H(r.mul(E.X, W), E.Y, E.Z), I = Qc(_, I), E = Qc(A, E), I.add(E);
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
      if (I instanceof H)
        throw new Error("projective point not allowed");
      return r.is0(E) && r.is0(_) ? H.ZERO : new H(E, _, r.ONE);
    }
    static fromBytes(I) {
      const E = H.fromAffine(w(be(I, void 0, "point")));
      return E.assertValidity(), E;
    }
    static fromHex(I) {
      return H.fromBytes(qe(I));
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
      return M.createCache(this, I), E || this.multiply(Xs), this;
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
      const { X: E, Y: _, Z: A } = this, { X: O, Y: U, Z: C } = I, S = r.eql(r.mul(E, C), r.mul(O, A)), P = r.eql(r.mul(_, C), r.mul(U, A));
      return S && P;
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
      const { a: I, b: E } = o, _ = r.mul(E, Xs), { X: A, Y: O, Z: U } = this;
      let C = r.ZERO, S = r.ZERO, P = r.ZERO, T = r.mul(A, A), B = r.mul(O, O), z = r.mul(U, U), L = r.mul(A, O);
      return L = r.add(L, L), P = r.mul(A, U), P = r.add(P, P), C = r.mul(I, P), S = r.mul(_, z), S = r.add(C, S), C = r.sub(B, S), S = r.add(B, S), S = r.mul(C, S), C = r.mul(L, C), P = r.mul(_, P), z = r.mul(I, z), L = r.sub(T, z), L = r.mul(I, L), L = r.add(L, P), P = r.add(T, T), T = r.add(P, T), T = r.add(T, z), T = r.mul(T, L), S = r.add(S, T), z = r.mul(O, U), z = r.add(z, z), T = r.mul(z, L), C = r.sub(C, T), P = r.mul(z, B), P = r.add(P, P), P = r.add(P, P), new H(C, S, P);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(I) {
      k(I);
      const { X: E, Y: _, Z: A } = this, { X: O, Y: U, Z: C } = I;
      let S = r.ZERO, P = r.ZERO, T = r.ZERO;
      const B = o.a, z = r.mul(o.b, Xs);
      let L = r.mul(E, O), D = r.mul(_, U), G = r.mul(A, C), j = r.add(E, _), N = r.add(O, U);
      j = r.mul(j, N), N = r.add(L, D), j = r.sub(j, N), N = r.add(E, A);
      let V = r.add(O, C);
      return N = r.mul(N, V), V = r.add(L, G), N = r.sub(N, V), V = r.add(_, A), S = r.add(U, C), V = r.mul(V, S), S = r.add(D, G), V = r.sub(V, S), T = r.mul(B, N), S = r.mul(z, G), T = r.add(S, T), S = r.sub(D, T), T = r.add(D, T), P = r.mul(S, T), D = r.add(L, L), D = r.add(D, L), G = r.mul(B, G), N = r.mul(z, N), D = r.add(D, G), G = r.sub(L, G), G = r.mul(B, G), N = r.add(N, G), L = r.mul(D, N), P = r.add(P, L), L = r.mul(V, N), S = r.mul(j, S), S = r.sub(S, L), L = r.mul(j, D), T = r.mul(V, T), T = r.add(T, L), new H(S, P, T);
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
      const { endo: E } = t;
      if (!i.isValidNot0(I))
        throw new RangeError("invalid scalar: out of range");
      let _, A;
      const O = (U) => M.cached(this, U, (C) => Ha(H, C));
      if (E) {
        const { k1neg: U, k1: C, k2neg: S, k2: P } = K(I), { p: T, f: B } = O(C), { p: z, f: L } = O(P);
        A = B.add(L), _ = $(E.beta, T, z, U, S);
      } else {
        const { p: U, f: C } = O(I);
        _ = U, A = C;
      }
      return Ha(H, [_, A])[0];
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
        return H.ZERO;
      if (A === ti)
        return _;
      if (M.hasCache(this))
        return this.multiply(A);
      if (E) {
        const { k1neg: O, k1: U, k2neg: C, k2: S } = K(A), { p1: P, p2: T } = dS(H, _, U, S);
        return $(E.beta, P, T, O, C);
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
      const { X: A, Y: O, Z: U } = E;
      if (r.eql(U, r.ONE))
        return { x: A, y: O };
      const C = E.is0();
      _ == null && (_ = C ? r.ONE : r.inv(U));
      const S = r.mul(A, _), P = r.mul(O, _), T = r.mul(U, _);
      if (C)
        return { x: r.ZERO, y: r.ZERO };
      if (!r.eql(T, r.ONE))
        throw new Error("invZ was invalid");
      return { x: S, y: P };
    }
    /**
     * Checks whether Point is free of torsion elements (is in prime subgroup).
     * Always torsion-free for cofactor=1 curves.
     */
    isTorsionFree() {
      const { isTorsionFree: I } = t;
      return a === ti ? !0 : I ? I(H, this) : M.unsafe(this, s).is0();
    }
    clearCofactor() {
      const { clearCofactor: I } = t;
      return a === ti ? this : I ? I(H, this) : this.multiplyUnsafe(a);
    }
    isSmallOrder() {
      return a === ti ? this.is0() : this.clearCofactor().is0();
    }
    toBytes(I = !0) {
      return ci(I, "isCompressed"), this.assertValidity(), y(H, this, I);
    }
    toHex(I = !0) {
      return Y(this.toBytes(I));
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const R = i.BITS, M = new fm(H, t.endo ? Math.ceil(R / 2) : R);
  return R >= 8 && H.BASE.precompute(8), Object.freeze(H.prototype), Object.freeze(H), H;
}
function gm(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function mm(e, t) {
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
function CS(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes === void 0 ? If : t.randomBytes, i = Object.assign(mm(e.Fp, n), {
    seed: Math.max(cm(n.ORDER), 16)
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
      const m = p.length;
      return y === !0 && m !== w || y === !1 && m !== g ? !1 : !!e.fromBytes(p);
    } catch {
      return !1;
    }
  }
  function s(p) {
    return p = p === void 0 ? r(i.seed) : p, dm(be(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, y = !0) {
    return e.BASE.multiply(n.fromBytes(p)).toBytes(y);
  }
  function d(p) {
    const { secretKey: y, publicKey: w, publicKeyUncompressed: g } = i, m = n._lengths;
    if (!Ef(p))
      return;
    const v = be(p, void 0, "key").length, x = v === w || v === g, b = v === y || !!m?.includes(v);
    if (!(x && b))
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
  }, f = zf(s, c);
  return Object.freeze(u), Object.freeze(i), Object.freeze({ getPublicKey: c, getSharedSecret: l, keygen: f, Point: e, utils: u, lengths: i });
}
function TS(e, t, n = {}) {
  const r = t;
  Rg(r), sa(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  }), n = Object.assign({}, n);
  const i = n.randomBytes === void 0 ? If : n.randomBytes, o = n.hmac === void 0 ? (A, O) => Pu(r, A, O) : n.hmac, { Fp: a, Fn: s } = e, { ORDER: c, BITS: d } = s, { keygen: l, getPublicKey: u, getSharedSecret: f, utils: p, lengths: y } = CS(e, n), w = {
    prehash: !0,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !0,
    format: "compact",
    extraEntropy: !1
  }, g = c * wm + ti < a.ORDER;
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
    if (g)
      throw new Error('"recovered" sig type is not supported for cofactor >2 curves');
  }
  function b(A, O) {
    Cu(O);
    const U = y.signature, C = O === "compact" ? U : O === "recovered" ? U + 1 : void 0;
    return be(A, C);
  }
  class k {
    r;
    s;
    recovery;
    constructor(O, U, C) {
      if (this.r = v("r", O), this.s = v("s", U), C != null) {
        if (x(), ![0, 1, 2, 3].includes(C))
          throw new Error("invalid recovery id");
        this.recovery = C;
      }
      Object.freeze(this);
    }
    static fromBytes(O, U = w.format) {
      b(O, U);
      let C;
      if (U === "der") {
        const { r: B, s: z } = pn.toSig(be(O));
        return new k(B, z);
      }
      U === "recovered" && (C = O[0], U = "compact", O = O.subarray(1));
      const S = y.signature / 2, P = O.subarray(0, S), T = O.subarray(S, S * 2);
      return new k(s.fromBytes(P), s.fromBytes(T), C);
    }
    static fromHex(O, U) {
      return this.fromBytes(qe(O), U);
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
      const { r: U, s: C } = this, S = this.assertRecovery(), P = S === 2 || S === 3 ? U + c : U;
      if (!a.isValid(P))
        throw new Error("invalid recovery id: sig.r+curve.n != R.x");
      const T = a.toBytes(P), B = e.fromBytes(qt(gm((S & 1) === 0), T)), z = s.inv(P), L = $(be(O, void 0, "msgHash")), D = s.create(-L * z), G = s.create(C * z), j = e.BASE.multiplyUnsafe(D).add(B.multiplyUnsafe(G));
      if (j.is0())
        throw new Error("invalid recovery: point at infinify");
      return j.assertValidity(), j;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return m(this.s);
    }
    toBytes(O = w.format) {
      if (Cu(O), O === "der")
        return qe(pn.hexFromSig(this));
      const { r: U, s: C } = this, S = s.toBytes(U), P = s.toBytes(C);
      return O === "recovered" ? (x(), qt(Uint8Array.of(this.assertRecovery()), S, P)) : qt(S, P);
    }
    toHex(O) {
      return Y(this.toBytes(O));
    }
  }
  Object.freeze(k.prototype), Object.freeze(k);
  const K = n.bits2int === void 0 ? function(O) {
    if (O.length > 8192)
      throw new Error("input is too large");
    const U = Es(O), C = O.length * 8 - d;
    return C > 0 ? U >> BigInt(C) : U;
  } : n.bits2int, $ = n.bits2int_modN === void 0 ? function(O) {
    return s.create(K(O));
  } : n.bits2int_modN, H = Of(d);
  function R(A) {
    return Zc("num < 2^" + d, A, $n, H), s.toBytes(A);
  }
  function M(A, O) {
    return be(A, void 0, "message"), O ? be(r(A), void 0, "prehashed message") : A;
  }
  function W(A, O, U) {
    const { lowS: C, prehash: S, extraEntropy: P } = Kl(U, w);
    A = M(A, S);
    const T = $(A), B = s.fromBytes(O);
    if (!s.isValidNot0(B))
      throw new Error("invalid private key");
    const z = [R(B), R(T)];
    if (P != null && P !== !1) {
      const j = P === !0 ? i(y.secretKey) : P;
      z.push(be(j, void 0, "extraEntropy"));
    }
    const L = qt(...z), D = T;
    function G(j) {
      const N = K(j);
      if (!s.isValidNot0(N))
        return;
      const V = s.inv(N), Z = e.BASE.multiply(N).toAffine(), ae = s.create(Z.x);
      if (ae === $n)
        return;
      const ce = s.create(V * s.create(D + ae * B));
      if (ce === $n)
        return;
      let He = (Z.x === ae ? 0 : 2) | Number(Z.y & ti), at = ce;
      return C && m(ce) && (at = s.neg(ce), He ^= 1), new k(ae, at, g ? void 0 : He);
    }
    return { seed: L, k2sig: G };
  }
  function I(A, O, U = {}) {
    const { seed: C, k2sig: S } = W(A, O, U);
    return Qx(r.outputLen, s.BYTES, o)(C, S).toBytes(U.format);
  }
  function E(A, O, U, C = {}) {
    const { lowS: S, prehash: P, format: T } = Kl(C, w);
    if (U = be(U, void 0, "publicKey"), O = M(O, P), !Ef(A)) {
      const B = A instanceof k ? ", use sig.toBytes()" : "";
      throw new Error("verify expects Uint8Array signature" + B);
    }
    b(A, T);
    try {
      const B = k.fromBytes(A, T), z = e.fromBytes(U);
      if (S && B.hasHighS())
        return !1;
      const { r: L, s: D } = B, G = $(O), j = s.inv(D), N = s.create(G * j), V = s.create(L * j), Z = e.BASE.multiplyUnsafe(N).add(z.multiplyUnsafe(V));
      return Z.is0() ? !1 : s.create(Z.x) === L;
    } catch {
      return !1;
    }
  }
  function _(A, O, U = {}) {
    const { prehash: C } = Kl(U, w);
    return O = M(O, C), k.fromBytes(A, "recovered").recoverPublicKey(O).toBytes();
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
const Zd = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, OS = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, RS = /* @__PURE__ */ BigInt(0), Tu = /* @__PURE__ */ BigInt(2);
function BS(e) {
  const t = Zd.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), a = BigInt(23), s = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = Ve(l, n, t) * l % t, f = Ve(u, n, t) * l % t, p = Ve(f, Tu, t) * d % t, y = Ve(p, i, t) * p % t, w = Ve(y, o, t) * y % t, g = Ve(w, s, t) * w % t, m = Ve(g, c, t) * g % t, v = Ve(m, s, t) * w % t, x = Ve(v, n, t) * l % t, b = Ve(x, a, t) * y % t, k = Ve(b, r, t) * d % t, K = Ve(k, Tu, t);
  if (!ed.eql(ed.sqr(K), e))
    throw new Error("Cannot find square root");
  return K;
}
const ed = Gd(Zd.p, { sqrt: BS }), Ji = /* @__PURE__ */ PS(Zd, {
  Fp: ed,
  endo: OS
}), _e = /* @__PURE__ */ TS(Ji, se), ny = {};
function td(e, ...t) {
  let n = ny[e];
  if (n === void 0) {
    const r = se(Xx(e));
    n = qt(r, r), ny[e] = n;
  }
  return se(qt(n, ...t));
}
const Yd = (e) => e.toBytes(!0).slice(1), Xd = (e) => e % Tu === RS;
function bm(e) {
  const { Fn: t, BASE: n } = Ji, r = t.fromBytes(e), i = n.multiply(r);
  return { scalar: Xd(i.y) ? r : t.neg(r), bytes: Yd(i) };
}
function vm(e) {
  const t = ed;
  if (!t.isValidNot0(e))
    throw new Error("invalid x: Fail if x ≥ p");
  const n = t.create(e * e), r = t.create(n * e + BigInt(7));
  let i = t.sqrt(r);
  Xd(i) || (i = t.neg(i));
  const o = Ji.fromAffine({ x: e, y: i });
  return o.assertValidity(), o;
}
const Io = Es;
function km(...e) {
  return Ji.Fn.create(Io(td("BIP0340/challenge", ...e)));
}
function ry(e) {
  return bm(e).bytes;
}
function KS(e, t, n = Af(32)) {
  const { Fn: r, BASE: i } = Ji, o = be(e, void 0, "message"), { bytes: a, scalar: s } = bm(t), c = be(n, 32, "auxRand"), d = r.toBytes(s ^ Io(td("BIP0340/aux", c))), l = td("BIP0340/nonce", d, a, o), u = r.create(Io(l));
  if (u === 0n)
    throw new Error("sign failed: k is zero");
  const f = i.multiply(u), p = Xd(f.y) ? u : r.neg(u), y = Yd(f), w = km(y, a, o), g = new Uint8Array(64);
  if (g.set(y, 0), g.set(r.toBytes(r.create(p + w * s)), 32), !xm(g, o, a))
    throw new Error("sign: Invalid signature produced");
  return g;
}
function xm(e, t, n) {
  const { Fp: r, Fn: i, BASE: o } = Ji, a = be(e, 64, "signature"), s = be(t, void 0, "message"), c = be(n, 32, "publicKey");
  try {
    const d = vm(Io(c)), l = Io(a.subarray(0, 32));
    if (!r.isValidNot0(l))
      return !1;
    const u = Io(a.subarray(32, 64));
    if (!i.isValidNot0(u))
      return !1;
    const f = km(i.toBytes(l), Yd(d), s), p = o.multiplyUnsafe(u).add(d.multiplyUnsafe(i.neg(f))), { x: y, y: w } = p.toAffine();
    return !(p.is0() || !Xd(w) || y !== l);
  } catch {
    return !1;
  }
}
const qr = /* @__PURE__ */ (() => {
  const n = (r) => (r = r === void 0 ? Af(48) : r, dm(r, Zd.n));
  return Object.freeze({
    keygen: zf(n, ry),
    getPublicKey: ry,
    sign: KS,
    verify: xm,
    Point: Ji,
    utils: Object.freeze({
      randomSecretKey: n,
      taggedHash: td,
      lift_x: vm,
      pointToBytes: Yd
    }),
    lengths: Object.freeze({
      secretKey: 32,
      publicKey: 32,
      publicKeyHasPrefix: !1,
      signature: 64,
      seed: 48
    })
  });
})(), $S = /* @__PURE__ */ Uint8Array.from([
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
]), Sm = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), US = Sm.map((e) => (9 * e + 5) % 16), _m = /* @__PURE__ */ (() => {
  const n = [[Sm], [US]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => $S[o]));
  return n;
})(), Am = _m[0], Em = _m[1], Im = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), HS = /* @__PURE__ */ Am.map((e, t) => e.map((n) => Im[t][n])), LS = /* @__PURE__ */ Em.map((e, t) => e.map((n) => Im[t][n])), zS = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), NS = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function iy(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const Js = /* @__PURE__ */ new Uint32Array(16);
class MS extends Hf {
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
    let r = this.h0 | 0, i = r, o = this.h1 | 0, a = o, s = this.h2 | 0, c = s, d = this.h3 | 0, l = d, u = this.h4 | 0, f = u;
    for (let p = 0; p < 5; p++) {
      const y = 4 - p, w = zS[p], g = NS[p], m = Am[p], v = Em[p], x = HS[p], b = LS[p];
      for (let k = 0; k < 16; k++) {
        const K = Ds(r + iy(p, o, s, d) + Js[m[k]] + w, x[k]) + u | 0;
        r = u, u = d, d = Ds(s, 10) | 0, s = o, o = K;
      }
      for (let k = 0; k < 16; k++) {
        const K = Ds(i + iy(y, a, c, l) + Js[v[k]] + g, b[k]) + f | 0;
        i = f, f = l, l = Ds(c, 10) | 0, c = a, a = K;
      }
    }
    this.set(this.h1 + s + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + a | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    Gn(Js);
  }
  destroy() {
    this.destroyed = !0, Gn(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const Nf = /* @__PURE__ */ Wd(() => new MS()), DS = BigInt(0), va = BigInt(1), FS = BigInt(2), jS = BigInt(7), VS = BigInt(256), WS = BigInt(113), Pm = [], Cm = [], Tm = [];
for (let e = 0, t = va, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], Pm.push(2 * (5 * r + n)), Cm.push((e + 1) * (e + 2) / 2 % 64);
  let i = DS;
  for (let o = 0; o < 7; o++)
    t = (t << va ^ (t >> jS) * WS) % VS, t & FS && (i ^= va << (va << BigInt(o)) - va);
  Tm.push(i);
}
const Om = Yg(Tm, !0), qS = Om[0], GS = Om[1], oy = (e, t, n) => n > 32 ? z2(e, t, n) : H2(e, t, n), ay = (e, t, n) => n > 32 ? N2(e, t, n) : L2(e, t, n);
function ZS(e, t = 24) {
  if (Wn(t, "rounds"), t < 1 || t > 24)
    throw new Error('"rounds" expected integer 1..24');
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let a = 0; a < 10; a++)
      n[a] = e[a] ^ e[a + 10] ^ e[a + 20] ^ e[a + 30] ^ e[a + 40];
    for (let a = 0; a < 10; a += 2) {
      const s = (a + 8) % 10, c = (a + 2) % 10, d = n[c], l = n[c + 1], u = oy(d, l, 1) ^ n[s], f = ay(d, l, 1) ^ n[s + 1];
      for (let p = 0; p < 50; p += 10)
        e[a + p] ^= u, e[a + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let a = 0; a < 24; a++) {
      const s = Cm[a], c = oy(i, o, s), d = ay(i, o, s), l = Pm[a];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let a = 0; a < 50; a += 10) {
      const s = e[a], c = e[a + 1], d = e[a + 2], l = e[a + 3];
      e[a] ^= ~e[a + 2] & e[a + 4], e[a + 1] ^= ~e[a + 3] & e[a + 5], e[a + 2] ^= ~e[a + 4] & e[a + 6], e[a + 3] ^= ~e[a + 5] & e[a + 7], e[a + 4] ^= ~e[a + 6] & e[a + 8], e[a + 5] ^= ~e[a + 7] & e[a + 9], e[a + 6] ^= ~e[a + 8] & s, e[a + 7] ^= ~e[a + 9] & c, e[a + 8] ^= ~s & d, e[a + 9] ^= ~c & l;
    }
    e[0] ^= qS[r], e[1] ^= GS[r];
  }
  Gn(n);
}
let YS = class Rm {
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
    this.state = new Uint8Array(200), this.state32 = Vx(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    Eh(this.state32), ZS(this.state32, this.rounds), Eh(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    zo(this), qn(t);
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
    zo(this, !1), qn(t), this.finish();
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
    if (xf(t, this), this.finished)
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
    return t ||= new Rm(n, r, i, a, o), t.blockLen = n, t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = a, t.canXOF = this.canXOF, t.destroyed = this.destroyed, t;
  }
};
const XS = (e, t, n, r = {}) => Wd(() => new YS(t, e, n), r), nd = /* @__PURE__ */ XS(1, 136, 32), JS = 1024 * 1024, Bm = Object.getPrototypeOf(Uint8Array.prototype), QS = Object.getOwnPropertyDescriptor(Bm, Symbol.toStringTag).get, e_ = Object.getOwnPropertyDescriptor(Bm, "byteLength").get, t_ = Uint8Array.prototype.set;
function Km(e) {
  if (!Number.isSafeInteger(e) || e < 0) throw new Error("exact message byte length is invalid");
  if (e > JS) throw new Error("exact message exceeds the 1 MiB decoded limit");
}
function $m(e) {
  const t = e.startsWith("0x") ? 2 : 0;
  Km(Math.ceil((e.length - t) / 2));
}
function Mf(e) {
  if (typeof e == "string")
    return $m(e), qe(e.startsWith("0x") ? e.slice(2) : e);
  if (QS.call(e) !== "Uint8Array") throw new TypeError("exact message must be hex or Uint8Array");
  const t = e_.call(e);
  Km(t);
  const n = new Uint8Array(t);
  return t_.call(n, e), n;
}
const lo = typeof globalThis == "object" && "crypto" in globalThis ? globalThis.crypto : void 0;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function Jd(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Ou(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function Nt(e, ...t) {
  if (!Jd(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Um(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  Ou(e.outputLen), Ou(e.blockLen);
}
function rd(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function n_(e, t) {
  Nt(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function di(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Po(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Tn(e, t) {
  return e << 32 - t | e >>> t;
}
function Qs(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const Hm = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", r_ = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function Hi(e) {
  if (Nt(e), Hm)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += r_[e[n]];
  return t;
}
const ir = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function sy(e) {
  if (e >= ir._0 && e <= ir._9)
    return e - ir._0;
  if (e >= ir.A && e <= ir.F)
    return e - (ir.A - 10);
  if (e >= ir.a && e <= ir.f)
    return e - (ir.a - 10);
}
function Qa(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (Hm)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const a = sy(e.charCodeAt(o)), s = sy(e.charCodeAt(o + 1));
    if (a === void 0 || s === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = a * 16 + s;
  }
  return r;
}
function Lm(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Df(e) {
  return typeof e == "string" && (e = Lm(e)), Nt(e), e;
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
let zm = class {
};
function Ff(e) {
  const t = (r) => e().update(Df(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
function Nm(e = 32) {
  if (lo && typeof lo.getRandomValues == "function")
    return lo.getRandomValues(new Uint8Array(e));
  if (lo && typeof lo.randomBytes == "function")
    return Uint8Array.from(lo.randomBytes(e));
  throw new Error("crypto.getRandomValues must be defined");
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const jf = /* @__PURE__ */ BigInt(0), Ru = /* @__PURE__ */ BigInt(1);
function id(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}"`;
    throw new Error(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function Pi(e, t, n = "") {
  const r = Jd(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const a = n && `"${n}" `, s = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(a + "expected Uint8Array" + s + ", got " + c);
  }
  return e;
}
function ec(e) {
  const t = e.toString(16);
  return t.length & 1 ? "0" + t : t;
}
function Mm(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  return e === "" ? jf : BigInt("0x" + e);
}
function Qd(e) {
  return Mm(Hi(e));
}
function Dm(e) {
  return Nt(e), Mm(Hi(Uint8Array.from(e).reverse()));
}
function Vf(e, t) {
  return Qa(e.toString(16).padStart(t * 2, "0"));
}
function Fm(e, t) {
  return Vf(e, t).reverse();
}
function Ot(e, t, n) {
  let r;
  if (typeof t == "string")
    try {
      r = Qa(t);
    } catch (i) {
      throw new Error(e + " must be hex string or Uint8Array, cause: " + i);
    }
  else if (Jd(t))
    r = Uint8Array.from(t);
  else
    throw new Error(e + " must be hex string or Uint8Array");
  return r.length, r;
}
const $l = (e) => typeof e == "bigint" && jf <= e;
function i_(e, t, n) {
  return $l(e) && $l(t) && $l(n) && t <= e && e < n;
}
function o_(e, t, n, r) {
  if (!i_(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function jm(e) {
  let t;
  for (t = 0; e > jf; e >>= Ru, t += 1)
    ;
  return t;
}
const Is = (e) => (Ru << BigInt(e)) - Ru;
function a_(e, t, n) {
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
    return Wt(...y);
  };
  return (p, y) => {
    c(), l(p);
    let w;
    for (; !(w = y(u())); )
      l();
    return c(), w;
  };
}
function Wf(e, t, n = {}) {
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
function cy(e) {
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
const Kt = BigInt(0), Pt = BigInt(1), Ci = /* @__PURE__ */ BigInt(2), Vm = /* @__PURE__ */ BigInt(3), Wm = /* @__PURE__ */ BigInt(4), qm = /* @__PURE__ */ BigInt(5), s_ = /* @__PURE__ */ BigInt(7), Gm = /* @__PURE__ */ BigInt(8), c_ = /* @__PURE__ */ BigInt(9), Zm = /* @__PURE__ */ BigInt(16);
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
function dy(e, t) {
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
function qf(e, t, n) {
  if (!e.eql(e.sqr(t), n))
    throw new Error("Cannot find square root");
}
function Ym(e, t) {
  const n = (e.ORDER + Pt) / Wm, r = e.pow(t, n);
  return qf(e, r, t), r;
}
function d_(e, t) {
  const n = (e.ORDER - qm) / Gm, r = e.mul(t, Ci), i = e.pow(r, n), o = e.mul(t, i), a = e.mul(e.mul(o, Ci), i), s = e.mul(o, e.sub(a, e.ONE));
  return qf(e, s, t), s;
}
function l_(e) {
  const t = Ps(e), n = Xm(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), a = (e + s_) / Zm;
  return (s, c) => {
    let d = s.pow(c, a), l = s.mul(d, r);
    const u = s.mul(d, i), f = s.mul(d, o), p = s.eql(s.sqr(l), c), y = s.eql(s.sqr(u), c);
    d = s.cmov(d, l, p), l = s.cmov(f, u, y);
    const w = s.eql(s.sqr(l), c), g = s.cmov(d, l, w);
    return qf(s, g, c), g;
  };
}
function Xm(e) {
  if (e < Vm)
    throw new Error("sqrt is not defined for small field");
  let t = e - Pt, n = 0;
  for (; t % Ci === Kt; )
    t /= Ci, n++;
  let r = Ci;
  const i = Ps(e);
  for (; ly(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return Ym;
  let o = i.pow(r, t);
  const a = (t + Pt) / Ci;
  return function(c, d) {
    if (c.is0(d))
      return d;
    if (ly(c, d) !== 1)
      throw new Error("Cannot find square root");
    let l = n, u = c.mul(c.ONE, o), f = c.pow(d, t), p = c.pow(d, a);
    for (; !c.eql(f, c.ONE); ) {
      if (c.is0(f))
        return c.ZERO;
      let y = 1, w = c.sqr(f);
      for (; !c.eql(w, c.ONE); )
        if (y++, w = c.sqr(w), y === l)
          throw new Error("Cannot find square root");
      const g = Pt << BigInt(l - y - 1), m = c.pow(u, g);
      l = y, u = c.sqr(m), f = c.mul(f, u), p = c.mul(p, m);
    }
    return p;
  };
}
function u_(e) {
  return e % Wm === Vm ? Ym : e % Gm === qm ? d_ : e % Zm === c_ ? l_(e) : Xm(e);
}
const f_ = [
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
function p_(e) {
  const t = {
    ORDER: "bigint",
    MASK: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = f_.reduce((r, i) => (r[i] = "function", r), t);
  return Wf(e, n), e;
}
function h_(e, t, n) {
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
function Jm(e, t, n = !1) {
  const r = new Array(t.length).fill(n ? e.ZERO : void 0), i = t.reduce((a, s, c) => e.is0(s) ? a : (r[c] = a, e.mul(a, s)), e.ONE), o = e.inv(i);
  return t.reduceRight((a, s, c) => e.is0(s) ? a : (r[c] = e.mul(a, r[c]), e.mul(a, s)), o), r;
}
function ly(e, t) {
  const n = (e.ORDER - Pt) / Ci, r = e.pow(t, n), i = e.eql(r, e.ONE), o = e.eql(r, e.ZERO), a = e.eql(r, e.neg(e.ONE));
  if (!i && !o && !a)
    throw new Error("invalid Legendre symbol result");
  return i ? 1 : o ? 0 : -1;
}
function Qm(e, t) {
  t !== void 0 && Ou(t);
  const n = t !== void 0 ? t : e.toString(2).length, r = Math.ceil(n / 8);
  return { nBitLength: n, nByteLength: r };
}
function Ps(e, t, n = !1, r = {}) {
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
  const { nBitLength: c, nByteLength: d } = Qm(e, i);
  if (d > 2048)
    throw new Error("invalid field: expected ORDER of <= 2048 bytes");
  let l;
  const u = Object.freeze({
    ORDER: e,
    isLE: n,
    BITS: c,
    BYTES: d,
    MASK: Is(c),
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
    pow: (f, p) => h_(u, f, p),
    div: (f, p) => Vt(f * dy(p, e), e),
    // Same as above, but doesn't normalize
    sqrN: (f) => f * f,
    addN: (f, p) => f + p,
    subN: (f, p) => f - p,
    mulN: (f, p) => f * p,
    inv: (f) => dy(f, e),
    sqrt: o || ((f) => (l || (l = u_(e)), l(u, f))),
    toBytes: (f) => n ? Fm(f, d) : Vf(f, d),
    fromBytes: (f, p = !0) => {
      if (s) {
        if (!s.includes(f.length) || f.length > d)
          throw new Error("Field.fromBytes: expected " + s + " bytes, got " + f.length);
        const w = new Uint8Array(d);
        w.set(f, n ? 0 : w.length - f.length), f = w;
      }
      if (f.length !== d)
        throw new Error("Field.fromBytes: expected " + d + " bytes, got " + f.length);
      let y = n ? Dm(f) : Qd(f);
      if (a && (y = Vt(y, e)), !p && !u.isValid(y))
        throw new Error("invalid field element: outside of range 0..ORDER");
      return y;
    },
    // TODO: we don't need it here, move out to separate fn
    invertBatch: (f) => Jm(u, f),
    // We can't move this out because Fp6, Fp12 implement it
    // and it's unclear what to return in there.
    cmov: (f, p, y) => y ? p : f
  });
  return Object.freeze(u);
}
function eb(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  const t = e.toString(2).length;
  return Math.ceil(t / 8);
}
function tb(e) {
  const t = eb(e);
  return t + Math.ceil(t / 2);
}
function y_(e, t, n = !1) {
  const r = e.length, i = eb(t), o = tb(t);
  if (r < 16 || r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const a = n ? Dm(e) : Qd(e), s = Vt(a, t - Pt) + Pt;
  return n ? Fm(s, i) : Vf(s, i);
}
function w_(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), a = Number(n >> i & o), s = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, a, r), e.setUint32(t + d, s, r);
}
function g_(e, t, n) {
  return e & t ^ ~e & n;
}
function m_(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Gf = class extends zm {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Po(this.buffer);
  }
  update(t) {
    rd(this), t = Df(t), Nt(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = Po(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    rd(this), n_(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, di(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    w_(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const s = Po(t), c = this.outputLen;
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
]), tc = /* @__PURE__ */ BigInt(2 ** 32 - 1), uy = /* @__PURE__ */ BigInt(32);
function b_(e, t = !1) {
  return t ? { h: Number(e & tc), l: Number(e >> uy & tc) } : { h: Number(e >> uy & tc) | 0, l: Number(e & tc) | 0 };
}
function v_(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: a, l: s } = b_(e[o], t);
    [r[o], i[o]] = [a, s];
  }
  return [r, i];
}
const fy = (e, t, n) => e >>> n, py = (e, t, n) => e << 32 - n | t >>> n, uo = (e, t, n) => e >>> n | t << 32 - n, fo = (e, t, n) => e << 32 - n | t >>> n, nc = (e, t, n) => e << 64 - n | t >>> n - 32, rc = (e, t, n) => e >>> n - 32 | t << 64 - n;
function or(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const k_ = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), x_ = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, S_ = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), __ = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, A_ = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), E_ = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, I_ = /* @__PURE__ */ Uint32Array.from([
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
let P_ = class extends Gf {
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
      const f = Lr[u - 15], p = Lr[u - 2], y = Tn(f, 7) ^ Tn(f, 18) ^ f >>> 3, w = Tn(p, 17) ^ Tn(p, 19) ^ p >>> 10;
      Lr[u] = w + Lr[u - 7] + y + Lr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Tn(s, 6) ^ Tn(s, 11) ^ Tn(s, 25), p = l + f + g_(s, c, d) + I_[u] + Lr[u] | 0, w = (Tn(r, 2) ^ Tn(r, 13) ^ Tn(r, 22)) + m_(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + w | 0;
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
const nb = v_([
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
].map((e) => BigInt(e))), C_ = nb[0], T_ = nb[1], zr = /* @__PURE__ */ new Uint32Array(80), Nr = /* @__PURE__ */ new Uint32Array(80);
let O_ = class extends Gf {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = yt[0] | 0, this.Al = yt[1] | 0, this.Bh = yt[2] | 0, this.Bl = yt[3] | 0, this.Ch = yt[4] | 0, this.Cl = yt[5] | 0, this.Dh = yt[6] | 0, this.Dl = yt[7] | 0, this.Eh = yt[8] | 0, this.El = yt[9] | 0, this.Fh = yt[10] | 0, this.Fl = yt[11] | 0, this.Gh = yt[12] | 0, this.Gl = yt[13] | 0, this.Hh = yt[14] | 0, this.Hl = yt[15] | 0;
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
      zr[x] = t.getUint32(n), Nr[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const b = zr[x - 15] | 0, k = Nr[x - 15] | 0, K = uo(b, k, 1) ^ uo(b, k, 8) ^ fy(b, k, 7), $ = fo(b, k, 1) ^ fo(b, k, 8) ^ py(b, k, 7), H = zr[x - 2] | 0, R = Nr[x - 2] | 0, M = uo(H, R, 19) ^ nc(H, R, 61) ^ fy(H, R, 6), W = fo(H, R, 19) ^ rc(H, R, 61) ^ py(H, R, 6), I = S_($, W, Nr[x - 7], Nr[x - 16]), E = __(I, K, M, zr[x - 7], zr[x - 16]);
      zr[x] = E | 0, Nr[x] = I | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: a, Ch: s, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: y, Gh: w, Gl: g, Hh: m, Hl: v } = this;
    for (let x = 0; x < 80; x++) {
      const b = uo(u, f, 14) ^ uo(u, f, 18) ^ nc(u, f, 41), k = fo(u, f, 14) ^ fo(u, f, 18) ^ rc(u, f, 41), K = u & p ^ ~u & w, $ = f & y ^ ~f & g, H = A_(v, k, $, T_[x], Nr[x]), R = E_(H, m, b, K, C_[x], zr[x]), M = H | 0, W = uo(r, i, 28) ^ nc(r, i, 34) ^ nc(r, i, 39), I = fo(r, i, 28) ^ rc(r, i, 34) ^ rc(r, i, 39), E = r & o ^ r & s ^ o & s, _ = i & a ^ i & c ^ a & c;
      m = w | 0, v = g | 0, w = p | 0, g = y | 0, p = u | 0, y = f | 0, { h: u, l: f } = or(d | 0, l | 0, R | 0, M | 0), d = s | 0, l = c | 0, s = o | 0, c = a | 0, o = r | 0, a = i | 0;
      const A = k_(M, I, _);
      r = x_(A, R, W, E), i = A | 0;
    }
    ({ h: r, l: i } = or(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: a } = or(this.Bh | 0, this.Bl | 0, o | 0, a | 0), { h: s, l: c } = or(this.Ch | 0, this.Cl | 0, s | 0, c | 0), { h: d, l } = or(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = or(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: y } = or(this.Fh | 0, this.Fl | 0, p | 0, y | 0), { h: w, l: g } = or(this.Gh | 0, this.Gl | 0, w | 0, g | 0), { h: m, l: v } = or(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, a, s, c, d, l, u, f, p, y, w, g, m, v);
  }
  roundClean() {
    di(zr, Nr);
  }
  destroy() {
    di(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
};
const Zf = /* @__PURE__ */ Ff(() => new P_()), hy = /* @__PURE__ */ Ff(() => new O_());
let rb = class extends zm {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, Um(t);
    const r = Df(n);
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
    return rd(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    rd(this), Nt(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const od = (e, t, n) => new rb(e, t).update(n).digest();
od.create = (e, t) => new rb(e, t);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Do = BigInt(0), Ti = BigInt(1);
function ad(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function Ul(e, t) {
  const n = Jm(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function ib(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function Hl(e, t) {
  ib(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = Is(e), a = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: a };
}
function yy(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: a } = n;
  let s = Number(e & i), c = e >> a;
  s > r && (s -= o, c += Ti);
  const d = t * r, l = d + Math.abs(s) - 1, u = s === 0, f = s < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
function R_(e, t) {
  if (!Array.isArray(e))
    throw new Error("array expected");
  e.forEach((n, r) => {
    if (!(n instanceof t))
      throw new Error("invalid point at index " + r);
  });
}
function B_(e, t) {
  if (!Array.isArray(e))
    throw new Error("array of scalars expected");
  e.forEach((n, r) => {
    if (!t.isValid(n))
      throw new Error("invalid scalar at index " + r);
  });
}
const Ll = /* @__PURE__ */ new WeakMap(), ob = /* @__PURE__ */ new WeakMap();
function zl(e) {
  return ob.get(e) || 1;
}
function wy(e) {
  if (e !== Do)
    throw new Error("invalid wNAF");
}
class K_ {
  // Parametrized with a given Point class (not individual point)
  constructor(t, n) {
    this.BASE = t.BASE, this.ZERO = t.ZERO, this.Fn = t.Fn, this.bits = n;
  }
  // non-const time multiplication ladder
  _unsafeLadder(t, n, r = this.ZERO) {
    let i = t;
    for (; n > Do; )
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
    const { windows: r, windowSize: i } = Hl(n, this.bits), o = [];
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
    const a = Hl(t, this.bits);
    for (let s = 0; s < a.windows; s++) {
      const { nextN: c, offset: d, isZero: l, isNeg: u, isNegF: f, offsetF: p } = yy(r, s, a);
      r = c, l ? o = o.add(ad(f, n[p])) : i = i.add(ad(u, n[d]));
    }
    return wy(r), { p: i, f: o };
  }
  /**
   * Implements ec unsafe (non const-time) multiplication using precomputed tables and w-ary non-adjacent form.
   * @param acc accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = Hl(t, this.bits);
    for (let a = 0; a < o.windows && r !== Do; a++) {
      const { nextN: s, offset: c, isZero: d, isNeg: l } = yy(r, a, o);
      if (r = s, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return wy(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = Ll.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), Ll.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = zl(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = zl(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    ib(n, this.bits), ob.set(t, n), Ll.delete(t);
  }
  hasCache(t) {
    return zl(t) !== 1;
  }
}
function $_(e, t, n, r) {
  let i = t, o = e.ZERO, a = e.ZERO;
  for (; n > Do || r > Do; )
    n & Ti && (o = o.add(i)), r & Ti && (a = a.add(i)), i = i.double(), n >>= Ti, r >>= Ti;
  return { p1: o, p2: a };
}
function U_(e, t, n, r) {
  R_(n, e), B_(r, t);
  const i = n.length, o = r.length;
  if (i !== o)
    throw new Error("arrays of points and scalars must have equal length");
  const a = e.ZERO, s = jm(BigInt(i));
  let c = 1;
  s > 12 ? c = s - 3 : s > 4 ? c = s - 2 : s > 0 && (c = 2);
  const d = Is(c), l = new Array(Number(d) + 1).fill(a), u = Math.floor((t.BITS - 1) / c) * c;
  let f = a;
  for (let p = u; p >= 0; p -= c) {
    l.fill(a);
    for (let w = 0; w < o; w++) {
      const g = r[w], m = Number(g >> BigInt(p) & d);
      l[m] = l[m].add(n[w]);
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
function gy(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return p_(t), t;
  } else
    return Ps(e, { isLE: n });
}
function H_(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > Do))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = gy(t.p, n.Fp, r), o = gy(t.n, n.Fn, r), s = ["Gx", "Gy", "a", "b"];
  for (const c of s)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const my = (e, t) => (e + (e >= 0 ? t : -t) / ab) / t;
function L_(e, t, n) {
  const [[r, i], [o, a]] = t, s = my(a * e, n), c = my(-i * e, n);
  let d = e - s * r - c * o, l = -s * i - c * a;
  const u = d < hr, f = l < hr;
  u && (d = -d), f && (l = -l);
  const p = Is(Math.ceil(jm(n) / 2)) + Co;
  if (d < hr || d >= p || l < hr || l >= p)
    throw new Error("splitScalar (endomorphism): failed, k=" + e);
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function Bu(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function Nl(e, t) {
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return id(n.lowS, "lowS"), id(n.prehash, "prehash"), n.format !== void 0 && Bu(n.format), n;
}
class z_ extends Error {
  constructor(t = "") {
    super(t);
  }
}
const ur = {
  // asn.1 DER encoding utils
  Err: z_,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = ur;
      if (e < 0 || e > 256)
        throw new n("tlv.encode: wrong tag");
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = ec(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? ec(i.length / 2 | 128) : "";
      return ec(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = ur;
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
      const { Err: t } = ur;
      if (e < hr)
        throw new t("integer: negative integers are not allowed");
      let n = ec(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = ur;
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return Qd(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = ur, i = Ot("signature", e), { v: o, l: a } = r.decode(48, i);
    if (a.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: s, l: c } = r.decode(2, o), { v: d, l } = r.decode(2, c);
    if (l.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(s), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = ur, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
}, hr = BigInt(0), Co = BigInt(1), ab = BigInt(2), ic = BigInt(3), N_ = BigInt(4);
function ko(e, t) {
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
function M_(e, t = {}) {
  const n = H_("weierstrass", e, t), { Fp: r, Fn: i } = n;
  let o = n.CURVE;
  const { h: a, n: s } = o;
  Wf(t, {}, {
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
  const d = cb(r, i);
  function l() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function u(I, E, _) {
    const { x: A, y: O } = E.toAffine(), U = r.toBytes(A);
    if (id(_, "isCompressed"), _) {
      l();
      const C = !r.isOdd(O);
      return Wt(sb(C), U);
    } else
      return Wt(Uint8Array.of(4), U, r.toBytes(O));
  }
  function f(I) {
    Pi(I, void 0, "Point");
    const { publicKey: E, publicKeyUncompressed: _ } = d, A = I.length, O = I[0], U = I.subarray(1);
    if (A === E && (O === 2 || O === 3)) {
      const C = r.fromBytes(U);
      if (!r.isValid(C))
        throw new Error("bad point: is not on curve, wrong x");
      const S = w(C);
      let P;
      try {
        P = r.sqrt(S);
      } catch (z) {
        const L = z instanceof Error ? ": " + z.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + L);
      }
      l();
      const T = r.isOdd(P);
      return (O & 1) === 1 !== T && (P = r.neg(P)), { x: C, y: P };
    } else if (A === _ && O === 4) {
      const C = r.BYTES, S = r.fromBytes(U.subarray(0, C)), P = r.fromBytes(U.subarray(C, C * 2));
      if (!g(S, P))
        throw new Error("bad point: is not on curve");
      return { x: S, y: P };
    } else
      throw new Error(`bad point: got length ${A}, expected compressed=${E} or uncompressed=${_}`);
  }
  const p = t.toBytes || u, y = t.fromBytes || f;
  function w(I) {
    const E = r.sqr(I), _ = r.mul(E, I);
    return r.add(r.add(_, r.mul(I, o.a)), o.b);
  }
  function g(I, E) {
    const _ = r.sqr(E), A = w(I);
    return r.eql(_, A);
  }
  if (!g(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const m = r.mul(r.pow(o.a, ic), N_), v = r.mul(r.sqr(o.b), BigInt(27));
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
    return L_(I, c.basises, i.ORDER);
  }
  const K = cy((I, E) => {
    const { X: _, Y: A, Z: O } = I;
    if (r.eql(O, r.ONE))
      return { x: _, y: A };
    const U = I.is0();
    E == null && (E = U ? r.ONE : r.inv(O));
    const C = r.mul(_, E), S = r.mul(A, E), P = r.mul(O, E);
    if (U)
      return { x: r.ZERO, y: r.ZERO };
    if (!r.eql(P, r.ONE))
      throw new Error("invZ was invalid");
    return { x: C, y: S };
  }), $ = cy((I) => {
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
  function H(I, E, _, A, O) {
    return _ = new R(r.mul(_.X, I), _.Y, _.Z), E = ad(A, E), _ = ad(O, _), E.add(_);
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
      const _ = R.fromAffine(y(Pi(E, void 0, "point")));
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
      return W.createCache(this, E), _ || this.multiply(ic), this;
    }
    // TODO: return `this`
    /** A point on curve is valid if it conforms to equation. */
    assertValidity() {
      $(this);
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
      const { X: _, Y: A, Z: O } = this, { X: U, Y: C, Z: S } = E, P = r.eql(r.mul(_, S), r.mul(U, O)), T = r.eql(r.mul(A, S), r.mul(C, O));
      return P && T;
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
      const { a: E, b: _ } = o, A = r.mul(_, ic), { X: O, Y: U, Z: C } = this;
      let S = r.ZERO, P = r.ZERO, T = r.ZERO, B = r.mul(O, O), z = r.mul(U, U), L = r.mul(C, C), D = r.mul(O, U);
      return D = r.add(D, D), T = r.mul(O, C), T = r.add(T, T), S = r.mul(E, T), P = r.mul(A, L), P = r.add(S, P), S = r.sub(z, P), P = r.add(z, P), P = r.mul(S, P), S = r.mul(D, S), T = r.mul(A, T), L = r.mul(E, L), D = r.sub(B, L), D = r.mul(E, D), D = r.add(D, T), T = r.add(B, B), B = r.add(T, B), B = r.add(B, L), B = r.mul(B, D), P = r.add(P, B), L = r.mul(U, C), L = r.add(L, L), B = r.mul(L, D), S = r.sub(S, B), T = r.mul(L, z), T = r.add(T, T), T = r.add(T, T), new R(S, P, T);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(E) {
      b(E);
      const { X: _, Y: A, Z: O } = this, { X: U, Y: C, Z: S } = E;
      let P = r.ZERO, T = r.ZERO, B = r.ZERO;
      const z = o.a, L = r.mul(o.b, ic);
      let D = r.mul(_, U), G = r.mul(A, C), j = r.mul(O, S), N = r.add(_, A), V = r.add(U, C);
      N = r.mul(N, V), V = r.add(D, G), N = r.sub(N, V), V = r.add(_, O);
      let Z = r.add(U, S);
      return V = r.mul(V, Z), Z = r.add(D, j), V = r.sub(V, Z), Z = r.add(A, O), P = r.add(C, S), Z = r.mul(Z, P), P = r.add(G, j), Z = r.sub(Z, P), B = r.mul(z, V), P = r.mul(L, j), B = r.add(P, B), P = r.sub(G, B), B = r.add(G, B), T = r.mul(P, B), G = r.add(D, D), G = r.add(G, D), j = r.mul(z, j), V = r.mul(L, V), G = r.add(G, j), j = r.sub(D, j), j = r.mul(z, j), V = r.add(V, j), D = r.mul(G, V), T = r.add(T, D), D = r.mul(Z, V), P = r.mul(N, P), P = r.sub(P, D), D = r.mul(N, G), B = r.mul(Z, B), B = r.add(B, D), new R(P, T, B);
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
      const U = (C) => W.cached(this, C, (S) => Ul(R, S));
      if (_) {
        const { k1neg: C, k1: S, k2neg: P, k2: T } = k(E), { p: B, f: z } = U(S), { p: L, f: D } = U(T);
        O = z.add(D), A = H(_.beta, B, L, C, P);
      } else {
        const { p: C, f: S } = U(E);
        A = C, O = S;
      }
      return Ul(R, [A, O])[0];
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
      if (E === hr || A.is0())
        return R.ZERO;
      if (E === Co)
        return A;
      if (W.hasCache(this))
        return this.multiply(E);
      if (_) {
        const { k1neg: O, k1: U, k2neg: C, k2: S } = k(E), { p1: P, p2: T } = $_(R, A, U, S);
        return H(_.beta, P, T, O, C);
      } else
        return W.unsafe(A, E);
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
      return K(this, E);
    }
    /**
     * Checks whether Point is free of torsion elements (is in prime subgroup).
     * Always torsion-free for cofactor=1 curves.
     */
    isTorsionFree() {
      const { isTorsionFree: E } = t;
      return a === Co ? !0 : E ? E(R, this) : W.unsafe(this, s).is0();
    }
    clearCofactor() {
      const { clearCofactor: E } = t;
      return a === Co ? this : E ? E(R, this) : this.multiplyUnsafe(a);
    }
    isSmallOrder() {
      return this.multiplyUnsafe(a).is0();
    }
    toBytes(E = !0) {
      return id(E, "isCompressed"), this.assertValidity(), p(R, this, E);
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
      return Ul(R, E);
    }
    static msm(E, _) {
      return U_(R, i, E, _);
    }
    static fromPrivateKey(E) {
      return R.BASE.multiply(ko(i, E));
    }
  }
  R.BASE = new R(o.Gx, o.Gy, r.ONE), R.ZERO = new R(r.ZERO, r.ONE, r.ZERO), R.Fp = r, R.Fn = i;
  const M = i.BITS, W = new K_(R, t.endo ? Math.ceil(M / 2) : M);
  return R.BASE.precompute(8), R;
}
function sb(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function cb(e, t) {
  return {
    secretKey: t.BYTES,
    publicKey: 1 + e.BYTES,
    publicKeyUncompressed: 1 + 2 * e.BYTES,
    publicKeyHasPrefix: !0,
    signature: 2 * t.BYTES
  };
}
function D_(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes || Nm, i = Object.assign(cb(e.Fp, n), { seed: tb(n.ORDER) });
  function o(p) {
    try {
      return !!ko(n, p);
    } catch {
      return !1;
    }
  }
  function a(p, y) {
    const { publicKey: w, publicKeyUncompressed: g } = i;
    try {
      const m = p.length;
      return y === !0 && m !== w || y === !1 && m !== g ? !1 : !!e.fromBytes(p);
    } catch {
      return !1;
    }
  }
  function s(p = r(i.seed)) {
    return y_(Pi(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, y = !0) {
    return e.BASE.multiply(ko(n, p)).toBytes(y);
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
    const m = Ot("key", p).length;
    return m === w || m === g;
  }
  function u(p, y, w = !0) {
    if (l(p) === !0)
      throw new Error("first arg must be private key");
    if (l(y) === !1)
      throw new Error("second arg must be public key");
    const g = ko(n, p);
    return e.fromHex(y).multiply(g).toBytes(w);
  }
  return Object.freeze({ getPublicKey: c, getSharedSecret: u, keygen: d, Point: e, utils: {
    isValidSecretKey: o,
    isValidPublicKey: a,
    randomSecretKey: s,
    // TODO: remove
    isValidPrivateKey: o,
    randomPrivateKey: s,
    normPrivateKeyToScalar: (p) => ko(n, p),
    precompute(p = 8, y = e.BASE) {
      return y.precompute(p, !1);
    }
  }, lengths: i });
}
function F_(e, t, n = {}) {
  Um(t), Wf(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  });
  const r = n.randomBytes || Nm, i = n.hmac || ((_, ...A) => od(t, _, Wt(...A))), { Fp: o, Fn: a } = e, { ORDER: s, BITS: c } = a, { keygen: d, getPublicKey: l, getSharedSecret: u, utils: f, lengths: p } = D_(e, n), y = {
    prehash: !1,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !1,
    format: void 0,
    //'compact' as ECDSASigFormat,
    extraEntropy: !1
  }, w = "compact";
  function g(_) {
    const A = s >> Co;
    return _ > A;
  }
  function m(_, A) {
    if (!a.isValidNot0(A))
      throw new Error(`invalid signature ${_}: out of range 1..Point.Fn.ORDER`);
    return A;
  }
  function v(_, A) {
    Bu(A);
    const O = p.signature, U = A === "compact" ? O : A === "recovered" ? O + 1 : void 0;
    return Pi(_, U, `${A} signature`);
  }
  class x {
    constructor(A, O, U) {
      this.r = m("r", A), this.s = m("s", O), U != null && (this.recovery = U), Object.freeze(this);
    }
    static fromBytes(A, O = w) {
      v(A, O);
      let U;
      if (O === "der") {
        const { r: T, s: B } = ur.toSig(Pi(A));
        return new x(T, B);
      }
      O === "recovered" && (U = A[0], O = "compact", A = A.subarray(1));
      const C = a.BYTES, S = A.subarray(0, C), P = A.subarray(C, C * 2);
      return new x(a.fromBytes(S), a.fromBytes(P), U);
    }
    static fromHex(A, O) {
      return this.fromBytes(Qa(A), O);
    }
    addRecoveryBit(A) {
      return new x(this.r, this.s, A);
    }
    recoverPublicKey(A) {
      const O = o.ORDER, { r: U, s: C, recovery: S } = this;
      if (S == null || ![0, 1, 2, 3].includes(S))
        throw new Error("recovery id invalid");
      if (s * ab < O && S > 1)
        throw new Error("recovery id is ambiguous for h>1 curve");
      const T = S === 2 || S === 3 ? U + s : U;
      if (!o.isValid(T))
        throw new Error("recovery id 2 or 3 invalid");
      const B = o.toBytes(T), z = e.fromBytes(Wt(sb((S & 1) === 0), B)), L = a.inv(T), D = k(Ot("msgHash", A)), G = a.create(-D * L), j = a.create(C * L), N = e.BASE.multiplyUnsafe(G).add(z.multiplyUnsafe(j));
      if (N.is0())
        throw new Error("point at infinify");
      return N.assertValidity(), N;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return g(this.s);
    }
    toBytes(A = w) {
      if (Bu(A), A === "der")
        return Qa(ur.hexFromSig(this));
      const O = a.toBytes(this.r), U = a.toBytes(this.s);
      if (A === "recovered") {
        if (this.recovery == null)
          throw new Error("recovery bit must be present");
        return Wt(Uint8Array.of(this.recovery), O, U);
      }
      return Wt(O, U);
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
    const O = Qd(A), U = A.length * 8 - c;
    return U > 0 ? O >> BigInt(U) : O;
  }, k = n.bits2int_modN || function(A) {
    return a.create(b(A));
  }, K = Is(c);
  function $(_) {
    return o_("num < 2^" + c, _, hr, K), a.toBytes(_);
  }
  function H(_, A) {
    return Pi(_, void 0, "message"), A ? Pi(t(_), void 0, "prehashed message") : _;
  }
  function R(_, A, O) {
    if (["recovered", "canonical"].some((G) => G in O))
      throw new Error("sign() legacy options not supported");
    const { lowS: U, prehash: C, extraEntropy: S } = Nl(O, y);
    _ = H(_, C);
    const P = k(_), T = ko(a, A), B = [$(T), $(P)];
    if (S != null && S !== !1) {
      const G = S === !0 ? r(p.secretKey) : S;
      B.push(Ot("extraEntropy", G));
    }
    const z = Wt(...B), L = P;
    function D(G) {
      const j = b(G);
      if (!a.isValidNot0(j))
        return;
      const N = a.inv(j), V = e.BASE.multiply(j).toAffine(), Z = a.create(V.x);
      if (Z === hr)
        return;
      const ae = a.create(N * a.create(L + Z * T));
      if (ae === hr)
        return;
      let ce = (V.x === Z ? 0 : 2) | Number(V.y & Co), He = ae;
      return U && g(ae) && (He = a.neg(ae), ce ^= 1), new x(Z, He, ce);
    }
    return { seed: z, k2sig: D };
  }
  function M(_, A, O = {}) {
    _ = Ot("message", _);
    const { seed: U, k2sig: C } = R(_, A, O);
    return a_(t.outputLen, a.BYTES, i)(U, C);
  }
  function W(_) {
    let A;
    const O = typeof _ == "string" || Jd(_), U = !O && _ !== null && typeof _ == "object" && typeof _.r == "bigint" && typeof _.s == "bigint";
    if (!O && !U)
      throw new Error("invalid signature, expected Uint8Array, hex string or Signature instance");
    if (U)
      A = new x(_.r, _.s);
    else if (O) {
      try {
        A = x.fromBytes(Ot("sig", _), "der");
      } catch (C) {
        if (!(C instanceof ur.Err))
          throw C;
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
  function I(_, A, O, U = {}) {
    const { lowS: C, prehash: S, format: P } = Nl(U, y);
    if (O = Ot("publicKey", O), A = H(Ot("message", A), S), "strict" in U)
      throw new Error("options.strict was renamed to lowS");
    const T = P === void 0 ? W(_) : x.fromBytes(Ot("sig", _), P);
    if (T === !1)
      return !1;
    try {
      const B = e.fromBytes(O);
      if (C && T.hasHighS())
        return !1;
      const { r: z, s: L } = T, D = k(A), G = a.inv(L), j = a.create(D * G), N = a.create(z * G), V = e.BASE.multiplyUnsafe(j).add(B.multiplyUnsafe(N));
      return V.is0() ? !1 : a.create(V.x) === z;
    } catch {
      return !1;
    }
  }
  function E(_, A, O = {}) {
    const { prehash: U } = Nl(O, y);
    return A = H(A, U), x.fromBytes(_, "recovered").recoverPublicKey(A).toBytes();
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
function j_(e) {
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
function V_(e) {
  const { CURVE: t, curveOpts: n } = j_(e), r = {
    hmac: e.hmac,
    randomBytes: e.randomBytes,
    lowS: e.lowS,
    bits2int: e.bits2int,
    bits2int_modN: e.bits2int_modN
  };
  return { CURVE: t, curveOpts: n, hash: e.hash, ecdsaOpts: r };
}
function W_(e, t) {
  const n = t.Point;
  return Object.assign({}, t, {
    ProjectivePoint: n,
    CURVE: Object.assign({}, e, Qm(n.Fn.ORDER, n.Fn.BITS))
  });
}
function q_(e) {
  const { CURVE: t, curveOpts: n, hash: r, ecdsaOpts: i } = V_(e), o = M_(t, n), a = F_(o, r, i);
  return W_(e, a);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function G_(e, t) {
  const n = (r) => q_({ ...e, hash: r });
  return { ...n(t), create: n };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Yf = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, Z_ = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, by = /* @__PURE__ */ BigInt(2);
function Y_(e) {
  const t = Yf.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), a = BigInt(23), s = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = Dt(l, n, t) * l % t, f = Dt(u, n, t) * l % t, p = Dt(f, by, t) * d % t, y = Dt(p, i, t) * p % t, w = Dt(y, o, t) * y % t, g = Dt(w, s, t) * w % t, m = Dt(g, c, t) * g % t, v = Dt(m, s, t) * w % t, x = Dt(v, n, t) * l % t, b = Dt(x, a, t) * y % t, k = Dt(b, r, t) * d % t, K = Dt(k, by, t);
  if (!Ku.eql(Ku.sqr(K), e))
    throw new Error("Cannot find square root");
  return K;
}
const Ku = Ps(Yf.p, { sqrt: Y_ }), cr = G_({ ...Yf, Fp: Ku, lowS: !0, endo: Z_ }, Zf), X_ = /* @__PURE__ */ Uint8Array.from([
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
]), db = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), J_ = db.map((e) => (9 * e + 5) % 16), lb = /* @__PURE__ */ (() => {
  const n = [[db], [J_]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => X_[o]));
  return n;
})(), ub = lb[0], fb = lb[1], pb = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), Q_ = /* @__PURE__ */ ub.map((e, t) => e.map((n) => pb[t][n])), eA = /* @__PURE__ */ fb.map((e, t) => e.map((n) => pb[t][n])), tA = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), nA = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function vy(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const oc = /* @__PURE__ */ new Uint32Array(16);
class rA extends Gf {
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
      oc[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, a = o, s = this.h2 | 0, c = s, d = this.h3 | 0, l = d, u = this.h4 | 0, f = u;
    for (let p = 0; p < 5; p++) {
      const y = 4 - p, w = tA[p], g = nA[p], m = ub[p], v = fb[p], x = Q_[p], b = eA[p];
      for (let k = 0; k < 16; k++) {
        const K = Qs(r + vy(p, o, s, d) + oc[m[k]] + w, x[k]) + u | 0;
        r = u, u = d, d = Qs(s, 10) | 0, s = o, o = K;
      }
      for (let k = 0; k < 16; k++) {
        const K = Qs(i + vy(y, a, c, l) + oc[v[k]] + g, b[k]) + f | 0;
        i = f, f = l, l = Qs(c, 10) | 0, c = a, a = K;
      }
    }
    this.set(this.h1 + s + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + a | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    di(oc);
  }
  destroy() {
    this.destroyed = !0, di(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const iA = /* @__PURE__ */ Ff(() => new rA());
/*! scure-base - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function es(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function hb(e, t) {
  return Array.isArray(t) ? t.length === 0 ? !0 : e ? t.every((n) => typeof n == "string") : t.every((n) => Number.isSafeInteger(n)) : !1;
}
function yb(e) {
  if (typeof e != "function")
    throw new Error("function expected");
  return !0;
}
function Fo(e, t) {
  if (typeof t != "string")
    throw new Error(`${e}: string expected`);
  return !0;
}
function ca(e) {
  if (!Number.isSafeInteger(e))
    throw new Error(`invalid integer: ${e}`);
}
function sd(e) {
  if (!Array.isArray(e))
    throw new Error("array expected");
}
function cd(e, t) {
  if (!hb(!0, t))
    throw new Error(`${e}: array of strings expected`);
}
function Xf(e, t) {
  if (!hb(!1, t))
    throw new Error(`${e}: array of numbers expected`);
}
// @__NO_SIDE_EFFECTS__
function el(...e) {
  const t = (o) => o, n = (o, a) => (s) => o(a(s)), r = e.map((o) => o.encode).reduceRight(n, t), i = e.map((o) => o.decode).reduce(n, t);
  return { encode: r, decode: i };
}
// @__NO_SIDE_EFFECTS__
function Jf(e) {
  const t = typeof e == "string" ? e.split("") : e, n = t.length;
  cd("alphabet", t);
  const r = new Map(t.map((i, o) => [i, o]));
  return {
    encode: (i) => (sd(i), i.map((o) => {
      if (!Number.isSafeInteger(o) || o < 0 || o >= n)
        throw new Error(`alphabet.encode: digit index outside alphabet "${o}". Allowed: ${e}`);
      return t[o];
    })),
    decode: (i) => (sd(i), i.map((o) => {
      Fo("alphabet.decode", o);
      const a = r.get(o);
      if (a === void 0)
        throw new Error(`Unknown letter: "${o}". Allowed: ${e}`);
      return a;
    }))
  };
}
// @__NO_SIDE_EFFECTS__
function Qf(e = "") {
  return Fo("join", e), {
    encode: (t) => (cd("join.decode", t), t.join(e)),
    decode: (t) => (Fo("join.decode", t), t.split(e))
  };
}
// @__NO_SIDE_EFFECTS__
function oA(e, t = "=") {
  return ca(e), Fo("padding", t), {
    encode(n) {
      for (cd("padding.encode", n); n.length * e % 8; )
        n.push(t);
      return n;
    },
    decode(n) {
      cd("padding.decode", n);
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
function $u(e, t, n) {
  if (t < 2)
    throw new Error(`convertRadix: invalid from=${t}, base cannot be less than 2`);
  if (n < 2)
    throw new Error(`convertRadix: invalid to=${n}, base cannot be less than 2`);
  if (sd(e), !e.length)
    return [];
  let r = 0;
  const i = [], o = Array.from(e, (s) => {
    if (ca(s), s < 0 || s >= t)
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
const wb = (e, t) => t === 0 ? e : wb(t, e % t), dd = /* @__NO_SIDE_EFFECTS__ */ (e, t) => e + (t - wb(e, t)), Kc = /* @__PURE__ */ (() => {
  let e = [];
  for (let t = 0; t < 40; t++)
    e.push(2 ** t);
  return e;
})();
function ld(e, t, n, r) {
  if (sd(e), t <= 0 || t > 32)
    throw new Error(`convertRadix2: wrong from=${t}`);
  if (n <= 0 || n > 32)
    throw new Error(`convertRadix2: wrong to=${n}`);
  if (/* @__PURE__ */ dd(t, n) > 32)
    throw new Error(`convertRadix2: carry overflow from=${t} to=${n} carryBits=${/* @__PURE__ */ dd(t, n)}`);
  let i = 0, o = 0;
  const a = Kc[t], s = Kc[n] - 1, c = [];
  for (const d of e) {
    if (ca(d), d >= a)
      throw new Error(`convertRadix2: invalid data word=${d} from=${t}`);
    if (i = i << t | d, o + t > 32)
      throw new Error(`convertRadix2: carry overflow pos=${o} from=${t}`);
    for (o += t; o >= n; o -= n)
      c.push((i >> o - n & s) >>> 0);
    const l = Kc[o];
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
function gb(e) {
  ca(e);
  const t = 2 ** 8;
  return {
    encode: (n) => {
      if (!es(n))
        throw new Error("radix.encode input should be Uint8Array");
      return $u(Array.from(n), t, e);
    },
    decode: (n) => (Xf("radix.decode", n), Uint8Array.from($u(n, e, t)))
  };
}
// @__NO_SIDE_EFFECTS__
function mb(e, t = !1) {
  if (ca(e), e <= 0 || e > 32)
    throw new Error("radix2: bits should be in (0..32]");
  if (/* @__PURE__ */ dd(8, e) > 32 || /* @__PURE__ */ dd(e, 8) > 32)
    throw new Error("radix2: carry overflow");
  return {
    encode: (n) => {
      if (!es(n))
        throw new Error("radix2.encode input should be Uint8Array");
      return ld(Array.from(n), 8, e, !t);
    },
    decode: (n) => (Xf("radix2.decode", n), Uint8Array.from(ld(n, e, 8, t)))
  };
}
function ky(e) {
  return yb(e), function(...t) {
    try {
      return e.apply(null, t);
    } catch {
    }
  };
}
function bb(e, t) {
  return ca(e), yb(t), {
    encode(n) {
      if (!es(n))
        throw new Error("checksum.encode: input should be Uint8Array");
      const r = t(n).slice(0, e), i = new Uint8Array(n.length + e);
      return i.set(n), i.set(r, n.length), i;
    },
    decode(n) {
      if (!es(n))
        throw new Error("checksum.decode: input should be Uint8Array");
      const r = n.slice(0, -e), i = n.slice(-e), o = t(r).slice(0, e);
      for (let a = 0; a < e; a++)
        if (o[a] !== i[a])
          throw new Error("Invalid checksum");
      return r;
    }
  };
}
const ac = {
  alphabet: Jf,
  chain: el,
  checksum: bb,
  convertRadix: $u,
  convertRadix2: ld,
  radix: gb,
  radix2: mb,
  join: Qf,
  padding: oA
}, aA = /* @__NO_SIDE_EFFECTS__ */ (e) => /* @__PURE__ */ el(/* @__PURE__ */ gb(58), /* @__PURE__ */ Jf(e), /* @__PURE__ */ Qf("")), vb = /* @__PURE__ */ aA("123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"), kb = (e) => /* @__PURE__ */ el(bb(4, (t) => e(e(t))), vb), sA = kb, Uu = /* @__PURE__ */ el(/* @__PURE__ */ Jf("qpzry9x8gf2tvdw0s3jn54khce6mua7l"), /* @__PURE__ */ Qf("")), xy = [996825010, 642813549, 513874426, 1027748829, 705979059];
function ka(e) {
  const t = e >> 25;
  let n = (e & 33554431) << 5;
  for (let r = 0; r < xy.length; r++)
    (t >> r & 1) === 1 && (n ^= xy[r]);
  return n;
}
function Sy(e, t, n = 1) {
  const r = e.length;
  let i = 1;
  for (let o = 0; o < r; o++) {
    const a = e.charCodeAt(o);
    if (a < 33 || a > 126)
      throw new Error(`Invalid prefix (${e})`);
    i = ka(i) ^ a >> 5;
  }
  i = ka(i);
  for (let o = 0; o < r; o++)
    i = ka(i) ^ e.charCodeAt(o) & 31;
  for (let o of t)
    i = ka(i) ^ o;
  for (let o = 0; o < 6; o++)
    i = ka(i);
  return i ^= n, Uu.encode(ld([i % Kc[30]], 30, 5, !1));
}
// @__NO_SIDE_EFFECTS__
function xb(e) {
  const t = e === "bech32" ? 1 : 734539939, n = /* @__PURE__ */ mb(5), r = n.decode, i = n.encode, o = ky(r);
  function a(u, f, p = 90) {
    Fo("bech32.encode prefix", u), es(f) && (f = Array.from(f)), Xf("bech32.encode", f);
    const y = u.length;
    if (y === 0)
      throw new TypeError(`Invalid prefix length ${y}`);
    const w = y + 7 + f.length;
    if (p !== !1 && w > p)
      throw new TypeError(`Length ${w} exceeds limit ${p}`);
    const g = u.toLowerCase(), m = Sy(g, f, t);
    return `${g}1${Uu.encode(f)}${m}`;
  }
  function s(u, f = 90) {
    Fo("bech32.decode input", u);
    const p = u.length;
    if (p < 8 || f !== !1 && p > f)
      throw new TypeError(`invalid string length: ${p} (${u}). Expected (8..${f})`);
    const y = u.toLowerCase();
    if (u !== y && u !== u.toUpperCase())
      throw new Error("String must be lowercase or uppercase");
    const w = y.lastIndexOf("1");
    if (w === 0 || w === -1)
      throw new Error('Letter "1" must be present between prefix and data only');
    const g = y.slice(0, w), m = y.slice(w + 1);
    if (m.length < 6)
      throw new Error("Data must be at least 6 characters long");
    const v = Uu.decode(m).slice(0, -6), x = Sy(g, v, t);
    if (!m.endsWith(x))
      throw new Error(`Invalid checksum in ${u}: expected "${x}"`);
    return { prefix: g, words: v };
  }
  const c = ky(s);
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
const _y = /* @__PURE__ */ xb("bech32"), Ay = /* @__PURE__ */ xb("bech32m");
/*! scure-bip32 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const sc = cr.ProjectivePoint, Ml = kb(Zf);
function Ey(e) {
  Nt(e);
  const t = e.length === 0 ? "0" : Hi(e);
  return BigInt("0x" + t);
}
function cA(e) {
  if (typeof e != "bigint")
    throw new Error("bigint expected");
  return Qa(e.toString(16).padStart(64, "0"));
}
const dA = Lm("Bitcoin seed"), Dl = { private: 76066276, public: 76067358 }, Fl = 2147483648, lA = (e) => iA(Zf(e)), uA = (e) => Po(e).getUint32(0, !1), cc = (e) => {
  if (!Number.isSafeInteger(e) || e < 0 || e > 2 ** 32 - 1)
    throw new Error("invalid number, should be from 0 to 2**32-1, got " + e);
  const t = new Uint8Array(4);
  return Po(t).setUint32(0, e, !1), t;
};
class Xr {
  get fingerprint() {
    if (!this.pubHash)
      throw new Error("No publicKey set!");
    return uA(this.pubHash);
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
    return Ml.encode(this.serialize(this.versions.private, Wt(new Uint8Array([0]), t)));
  }
  get publicExtendedKey() {
    if (!this.pubKey)
      throw new Error("No public key");
    return Ml.encode(this.serialize(this.versions.public, this.pubKey));
  }
  static fromMasterSeed(t, n = Dl) {
    if (Nt(t), 8 * t.length < 128 || 8 * t.length > 512)
      throw new Error("HDKey: seed length must be between 128 and 512 bits; 256 bits is advised, got " + t.length);
    const r = od(hy, dA, t);
    return new Xr({
      versions: n,
      chainCode: r.slice(32),
      privateKey: r.slice(0, 32)
    });
  }
  static fromExtendedKey(t, n = Dl) {
    const r = Ml.decode(t), i = Po(r), o = i.getUint32(0, !1), a = {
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
    if (this.versions = t.versions || Dl, this.depth = t.depth || 0, this.chainCode = t.chainCode || null, this.index = t.index || 0, this.parentFingerprint = t.parentFingerprint || 0, !this.depth && (this.parentFingerprint || this.index))
      throw new Error("HDKey: zero depth with non-zero index/parent fingerprint");
    if (t.publicKey && t.privateKey)
      throw new Error("HDKey: publicKey and privateKey at same time.");
    if (t.privateKey) {
      if (!cr.utils.isValidPrivateKey(t.privateKey))
        throw new Error("Invalid private key");
      this.privKey = typeof t.privateKey == "bigint" ? t.privateKey : Ey(t.privateKey), this.privKeyBytes = cA(this.privKey), this.pubKey = cr.getPublicKey(t.privateKey, !0);
    } else if (t.publicKey)
      this.pubKey = sc.fromHex(t.publicKey).toRawBytes(!0);
    else
      throw new Error("HDKey: no public or private key provided");
    this.pubHash = lA(this.pubKey);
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
      if (!Number.isSafeInteger(s) || s >= Fl)
        throw new Error("Invalid index");
      o[2] === "'" && (s += Fl), r = r.deriveChild(s);
    }
    return r;
  }
  deriveChild(t) {
    if (!this.pubKey || !this.chainCode)
      throw new Error("No publicKey or chainCode set");
    let n = cc(t);
    if (t >= Fl) {
      const s = this.privateKey;
      if (!s)
        throw new Error("Could not derive hardened child key");
      n = Wt(new Uint8Array([0]), s, n);
    } else
      n = Wt(this.pubKey, n);
    const r = od(hy, this.chainCode, n), i = Ey(r.slice(0, 32)), o = r.slice(32);
    if (!cr.utils.isValidPrivateKey(i))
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
        const s = Vt(this.privKey + i, cr.CURVE.n);
        if (!cr.utils.isValidPrivateKey(s))
          throw new Error("The tweak was out of range or the resulted private key is invalid");
        a.privateKey = s;
      } else {
        const s = sc.fromHex(this.pubKey).add(sc.fromPrivateKey(i));
        if (s.equals(sc.ZERO))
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
    return Nt(t, 32), cr.sign(t, this.privKey).toCompactRawBytes();
  }
  verify(t, n) {
    if (Nt(t, 32), Nt(n, 64), !this.publicKey)
      throw new Error("No publicKey set!");
    let r;
    try {
      r = cr.Signature.fromCompact(n);
    } catch {
      return !1;
    }
    return cr.verify(r, t, this.publicKey);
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
    return Nt(n, 33), Wt(cc(t), new Uint8Array([this.depth]), cc(this.parentFingerprint), cc(this.index), this.chainCode, n);
  }
}
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function fA(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function za(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function da(e, ...t) {
  if (!fA(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Sb(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  za(e.outputLen), za(e.blockLen);
}
function ud(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function pA(e, t) {
  da(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function Wi(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function $c(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function On(e, t) {
  return e << 32 - t | e >>> t;
}
function _b(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function ep(e) {
  return typeof e == "string" && (e = _b(e)), da(e), e;
}
function Iy(e) {
  return typeof e == "string" && (e = _b(e)), da(e), e;
}
function hA(e, t) {
  if (t !== void 0 && {}.toString.call(t) !== "[object Object]")
    throw new Error("options should be object or undefined");
  return Object.assign(e, t);
}
let Ab = class {
};
function Eb(e) {
  const t = (r) => e().update(ep(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
class Ib extends Ab {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, Sb(t);
    const r = ep(n);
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
    this.oHash.update(o), Wi(o);
  }
  update(t) {
    return ud(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    ud(this), da(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const Pb = (e, t, n) => new Ib(e, t).update(n).digest();
Pb.create = (e, t) => new Ib(e, t);
function yA(e, t, n, r) {
  Sb(e);
  const i = hA({ dkLen: 32, asyncTick: 10 }, r), { c: o, dkLen: a, asyncTick: s } = i;
  if (za(o), za(a), za(s), o < 1)
    throw new Error("iterations (c) should be >= 1");
  const c = Iy(t), d = Iy(n), l = new Uint8Array(a), u = Pb.create(e, c), f = u._cloneInto().update(d);
  return { c: o, dkLen: a, asyncTick: s, DK: l, PRF: u, PRFSalt: f };
}
function wA(e, t, n, r, i) {
  return e.destroy(), t.destroy(), r && r.destroy(), Wi(i), n;
}
function gA(e, t, n, r) {
  const { c: i, dkLen: o, DK: a, PRF: s, PRFSalt: c } = yA(e, t, n, r);
  let d;
  const l = new Uint8Array(4), u = $c(l), f = new Uint8Array(s.outputLen);
  for (let p = 1, y = 0; y < o; p++, y += s.outputLen) {
    const w = a.subarray(y, y + s.outputLen);
    u.setInt32(0, p, !1), (d = c._cloneInto(d)).update(l).digestInto(f), w.set(f.subarray(0, w.length));
    for (let g = 1; g < i; g++) {
      s._cloneInto(d).update(f).digestInto(f);
      for (let m = 0; m < w.length; m++)
        w[m] ^= f[m];
    }
  }
  return wA(s, c, a, d, f);
}
function mA(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), a = Number(n >> i & o), s = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, a, r), e.setUint32(t + d, s, r);
}
function bA(e, t, n) {
  return e & t ^ ~e & n;
}
function vA(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Cb = class extends Ab {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = $c(this.buffer);
  }
  update(t) {
    ud(this), t = ep(t), da(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = $c(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    ud(this), pA(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, Wi(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    mA(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const s = $c(t), c = this.outputLen;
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
]), dc = /* @__PURE__ */ BigInt(2 ** 32 - 1), Py = /* @__PURE__ */ BigInt(32);
function kA(e, t = !1) {
  return t ? { h: Number(e & dc), l: Number(e >> Py & dc) } : { h: Number(e >> Py & dc) | 0, l: Number(e & dc) | 0 };
}
function xA(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: a, l: s } = kA(e[o], t);
    [r[o], i[o]] = [a, s];
  }
  return [r, i];
}
const Cy = (e, t, n) => e >>> n, Ty = (e, t, n) => e << 32 - n | t >>> n, po = (e, t, n) => e >>> n | t << 32 - n, ho = (e, t, n) => e << 32 - n | t >>> n, lc = (e, t, n) => e << 64 - n | t >>> n - 32, uc = (e, t, n) => e >>> n - 32 | t << 64 - n;
function ar(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const SA = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), _A = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, AA = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), EA = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, IA = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), PA = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, CA = /* @__PURE__ */ Uint32Array.from([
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
let TA = class extends Cb {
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
      const f = Dr[u - 15], p = Dr[u - 2], y = On(f, 7) ^ On(f, 18) ^ f >>> 3, w = On(p, 17) ^ On(p, 19) ^ p >>> 10;
      Dr[u] = w + Dr[u - 7] + y + Dr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = On(s, 6) ^ On(s, 11) ^ On(s, 25), p = l + f + bA(s, c, d) + CA[u] + Dr[u] | 0, w = (On(r, 2) ^ On(r, 13) ^ On(r, 22)) + vA(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    Wi(Dr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Wi(this.buffer);
  }
};
const Tb = xA([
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
].map((e) => BigInt(e))), OA = Tb[0], RA = Tb[1], Fr = /* @__PURE__ */ new Uint32Array(80), jr = /* @__PURE__ */ new Uint32Array(80);
class BA extends Cb {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = wt[0] | 0, this.Al = wt[1] | 0, this.Bh = wt[2] | 0, this.Bl = wt[3] | 0, this.Ch = wt[4] | 0, this.Cl = wt[5] | 0, this.Dh = wt[6] | 0, this.Dl = wt[7] | 0, this.Eh = wt[8] | 0, this.El = wt[9] | 0, this.Fh = wt[10] | 0, this.Fl = wt[11] | 0, this.Gh = wt[12] | 0, this.Gl = wt[13] | 0, this.Hh = wt[14] | 0, this.Hl = wt[15] | 0;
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
      Fr[x] = t.getUint32(n), jr[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const b = Fr[x - 15] | 0, k = jr[x - 15] | 0, K = po(b, k, 1) ^ po(b, k, 8) ^ Cy(b, k, 7), $ = ho(b, k, 1) ^ ho(b, k, 8) ^ Ty(b, k, 7), H = Fr[x - 2] | 0, R = jr[x - 2] | 0, M = po(H, R, 19) ^ lc(H, R, 61) ^ Cy(H, R, 6), W = ho(H, R, 19) ^ uc(H, R, 61) ^ Ty(H, R, 6), I = AA($, W, jr[x - 7], jr[x - 16]), E = EA(I, K, M, Fr[x - 7], Fr[x - 16]);
      Fr[x] = E | 0, jr[x] = I | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: a, Ch: s, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: y, Gh: w, Gl: g, Hh: m, Hl: v } = this;
    for (let x = 0; x < 80; x++) {
      const b = po(u, f, 14) ^ po(u, f, 18) ^ lc(u, f, 41), k = ho(u, f, 14) ^ ho(u, f, 18) ^ uc(u, f, 41), K = u & p ^ ~u & w, $ = f & y ^ ~f & g, H = IA(v, k, $, RA[x], jr[x]), R = PA(H, m, b, K, OA[x], Fr[x]), M = H | 0, W = po(r, i, 28) ^ lc(r, i, 34) ^ lc(r, i, 39), I = ho(r, i, 28) ^ uc(r, i, 34) ^ uc(r, i, 39), E = r & o ^ r & s ^ o & s, _ = i & a ^ i & c ^ a & c;
      m = w | 0, v = g | 0, w = p | 0, g = y | 0, p = u | 0, y = f | 0, { h: u, l: f } = ar(d | 0, l | 0, R | 0, M | 0), d = s | 0, l = c | 0, s = o | 0, c = a | 0, o = r | 0, a = i | 0;
      const A = SA(M, I, _);
      r = _A(A, R, W, E), i = A | 0;
    }
    ({ h: r, l: i } = ar(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: a } = ar(this.Bh | 0, this.Bl | 0, o | 0, a | 0), { h: s, l: c } = ar(this.Ch | 0, this.Cl | 0, s | 0, c | 0), { h: d, l } = ar(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = ar(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: y } = ar(this.Fh | 0, this.Fl | 0, p | 0, y | 0), { h: w, l: g } = ar(this.Gh | 0, this.Gl | 0, w | 0, g | 0), { h: m, l: v } = ar(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, a, s, c, d, l, u, f, p, y, w, g, m, v);
  }
  roundClean() {
    Wi(Fr, jr);
  }
  destroy() {
    Wi(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
const KA = /* @__PURE__ */ Eb(() => new TA()), $A = /* @__PURE__ */ Eb(() => new BA());
/*! scure-bip39 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const UA = (e) => e[0] === "あいこくしん";
function Ob(e) {
  if (typeof e != "string")
    throw new TypeError("invalid mnemonic type: " + typeof e);
  return e.normalize("NFKD");
}
function Rb(e) {
  const t = Ob(e), n = t.split(" ");
  if (![12, 15, 18, 21, 24].includes(n.length))
    throw new Error("Invalid mnemonic");
  return { nfkd: t, words: n };
}
function Bb(e) {
  da(e, 16, 20, 24, 28, 32);
}
const HA = (e) => {
  const t = 8 - e.length / 4;
  return new Uint8Array([KA(e)[0] >> t << t]);
};
function Kb(e) {
  if (!Array.isArray(e) || e.length !== 2048 || typeof e[0] != "string")
    throw new Error("Wordlist: expected array of 2048 strings");
  return e.forEach((t) => {
    if (typeof t != "string")
      throw new Error("wordlist: non-string element: " + t);
  }), ac.chain(ac.checksum(1, HA), ac.radix2(11, !0), ac.alphabet(e));
}
function $b(e, t) {
  const { words: n } = Rb(e), r = Kb(t).decode(n);
  return Bb(r), r;
}
function LA(e, t) {
  return Bb(e), Kb(t).encode(e).join(UA(t) ? "　" : " ");
}
function zA(e, t) {
  try {
    $b(e, t);
  } catch {
    return !1;
  }
  return !0;
}
const NA = (e) => Ob("mnemonic" + e);
function MA(e, t = "") {
  return gA($A, Rb(e).nfkd, NA(t), { c: 2048, dkLen: 64 });
}
const la = `abandon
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
`), jo = "bitcoin-address-types-v1", _r = 20, Ub = new TextEncoder().encode(`avibe:protected-hd-wallet:v1
`), Oi = new TextEncoder().encode(`avibe:protected-hd-seed-only:v1
`), Hb = [16, 20, 24, 28, 32], DA = ["account", "evm", "bitcoin", "bitcoin_p2pkh", "bitcoin_p2wpkh", "solana"];
function kn(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new Error("invalid protected HD object");
  return e;
}
function Mn(e, t) {
  if (Object.keys(e).length !== t.length || t.some((n) => !Object.hasOwn(e, n))) throw new Error("invalid protected HD fields");
}
function tp(e) {
  if (typeof e != "number" || !Number.isInteger(e) || e < 0 || e >= _r) throw new Error("invalid protected HD account");
  return e;
}
function Lb(e) {
  const t = kn(e), n = tp(t.account);
  if (t.chain === "bitcoin") {
    if (Mn(t, ["chain", "account", "address_type"]), t.address_type !== "p2pkh" && t.address_type !== "p2wpkh" && t.address_type !== "p2tr") throw new Error("invalid protected HD Bitcoin address type");
    return { chain: "bitcoin", account: n, address_type: t.address_type };
  }
  if (Mn(t, ["chain", "account"]), t.chain !== "evm" && t.chain !== "solana") throw new Error("invalid protected HD chain");
  return { chain: t.chain, account: n };
}
function ts(e, t, n = "p2tr") {
  if (tp(t), e === "evm") return `m/44'/60'/0'/0/${t}`;
  if (e === "bitcoin") {
    const r = n === "p2pkh" ? 44 : n === "p2wpkh" ? 84 : n === "p2tr" ? 86 : void 0;
    if (r === void 0) throw new Error("invalid protected HD Bitcoin address type");
    return `m/${r}'/0'/0'/0/${t}`;
  }
  if (e === "solana") return `m/44'/501'/${t}'/0'`;
  throw new Error("invalid protected HD chain");
}
function pr(e, t = !1) {
  if (typeof e != "string" || !(t ? /^[0-9a-f]{64}$/ : /^(02|03)[0-9a-f]{64}$/).test(e)) throw new Error("invalid protected HD public key");
  const n = qe(e);
  if (t ? !It.utils.isValidPublicKey(n, !1) : !_e.utils.isValidPublicKey(n)) throw new Error("invalid protected HD public key");
  return e;
}
function Qi(e) {
  const t = kn(e);
  if (Mn(t, ["kind", "profile", "accounts"]), t.kind !== "hd-seed" || t.profile !== jo || !Array.isArray(t.accounts) || t.accounts.length !== _r) throw new Error("invalid protected HD profile/table");
  return { kind: "hd-seed", profile: jo, accounts: t.accounts.map((n, r) => {
    const i = kn(n);
    if (Mn(i, DA), tp(i.account) !== r) throw new Error("protected HD accounts must be ordered 0..19");
    return { account: r, evm: pr(i.evm), bitcoin: pr(i.bitcoin), solana: pr(i.solana, !0), bitcoin_p2pkh: pr(i.bitcoin_p2pkh), bitcoin_p2wpkh: pr(i.bitcoin_p2wpkh) };
  }) };
}
function FA(e) {
  if (!Hb.includes(e.entropy.length) || e.seed.length !== 64 || typeof e.passphraseRequired != "boolean") throw new Error("invalid protected HD payload");
  const t = new Uint8Array(95 + e.entropy.length);
  return t.set(Ub), t[29] = e.entropy.length, t.set(e.entropy, 30), t.set(e.seed, 30 + e.entropy.length), t[t.length - 1] = Number(e.passphraseRequired), t;
}
function zb(e) {
  const t = e[29];
  if (!Hb.includes(t) || e.length !== 95 + t || Ub.some((n, r) => n !== e[r]) || ![0, 1].includes(e[e.length - 1])) throw new Error("invalid protected HD payload");
  return { entropy: e.slice(30, 30 + t), seed: e.slice(30 + t, 94 + t), passphraseRequired: e[e.length - 1] === 1 };
}
function jA(e) {
  if (e.length !== 64) throw new Error("invalid protected HD seed-only payload");
  const t = new Uint8Array(Oi.length + 64);
  return t.set(Oi), t.set(e, Oi.length), t;
}
function Nb(e) {
  if (e.length === Oi.length + 64 && Oi.every((n, r) => n === e[r]))
    return e.slice(Oi.length, Oi.length + 64);
  const t = zb(e);
  return t.entropy.fill(0), t.seed;
}
function Hu(e) {
  e?.entropy.fill(0), e?.seed.fill(0);
}
function Mb(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean).join(" ");
}
function VA(e) {
  return LA(e, la);
}
function Db(e, t) {
  const n = Mb(e), r = $b(n, la);
  try {
    return { entropy: r, seed: MA(n, t), passphraseRequired: t.normalize("NFKD").length > 0 };
  } catch (i) {
    throw r.fill(0), i;
  }
}
function Fb(e, t) {
  let n = Pu(Eu, new TextEncoder().encode("ed25519 seed"), e);
  try {
    for (const r of [44, 501, t, 0]) {
      const i = new Uint8Array(37);
      i.set(n.subarray(0, 32), 1), new DataView(i.buffer).setUint32(33, 2147483648 + r, !1);
      let o;
      try {
        o = Pu(Eu, n.subarray(32), i);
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
function WA(e, t, n) {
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
function Oy(e, t, n) {
  const r = Lb(t);
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  if (r.chain !== "solana") return WA(e, ts(r.chain, r.account, r.chain === "bitcoin" ? r.address_type : void 0), n);
  const i = Fb(e, r.account);
  try {
    return n(i);
  } finally {
    i.fill(0);
  }
}
function ns(e) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const t = Xr.fromMasterSeed(e);
  try {
    return Array.from({ length: _r }, (n, r) => {
      const i = (a) => {
        const s = t.derive(a);
        try {
          if (!s.publicKey) throw new Error("protected HD derivation failed");
          return Y(s.publicKey);
        } finally {
          s.wipePrivateData();
        }
      }, o = Fb(e, r);
      try {
        return { account: r, evm: i(ts("evm", r)), bitcoin: i(ts("bitcoin", r)), solana: Y(It.getPublicKey(o)), bitcoin_p2pkh: i(`m/44'/0'/0'/0/${r}`), bitcoin_p2wpkh: i(`m/84'/0'/0'/0/${r}`) };
      } finally {
        o.fill(0);
      }
    });
  } finally {
    t.wipePrivateData();
  }
}
function tl(e) {
  const t = qe(pr(e.evm)), n = Y(nd(_e.Point.fromBytes(t).toBytes(!1).slice(1)).slice(-20)), r = Y(nd(new TextEncoder().encode(n))), i = (d) => Nf(se(qe(pr(d)))), o = qe(pr(e.bitcoin)).slice(1), a = BigInt(`0x${Y(qr.utils.taggedHash("TapTweak", o))}`);
  if (a >= _e.Point.Fn.ORDER) throw new Error("invalid protected HD Taproot tweak");
  const s = _e.Point.fromBytes(new Uint8Array([2, ...o])), c = a === 0n ? s : s.add(_e.Point.BASE.multiply(a));
  if (c.equals(_e.Point.ZERO)) throw new Error("invalid protected HD Taproot output");
  return {
    eth: "0x" + [...n].map((d, l) => parseInt(r[l], 16) >= 8 ? d.toUpperCase() : d).join(""),
    btc_legacy: sA(se).encode(new Uint8Array([0, ...i(e.bitcoin_p2pkh)])),
    btc_segwit: _y.encode("bc", [0, ..._y.toWords(i(e.bitcoin_p2wpkh))]),
    btc_taproot: Ay.encode("bc", [1, ...Ay.toWords(c.toBytes(!0).slice(1))]),
    solana: vb.encode(qe(pr(e.solana, !0)))
  };
}
function np(e) {
  const t = JSON.stringify([e.ciphertext, e.nonce, e.wrap_meta]).replace(/[\u007f-\uffff]/g, (n) => "\\u" + n.charCodeAt(0).toString(16).padStart(4, "0"));
  return Y(se(new TextEncoder().encode(t)));
}
function fd(e) {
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
  return r(t, 1), kn(t);
}
function Ri(e, t) {
  if (typeof e != "string" || e.length > Math.ceil(Math.max(...t) / 3) * 4 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) throw new Error("invalid protected HD base64");
  const n = Uint8Array.from(atob(e), (r) => r.charCodeAt(0));
  if (!t.includes(n.length) || btoa(String.fromCharCode(...n)) !== e) throw new Error("invalid protected HD field length/encoding");
  return n;
}
function qA(e, t) {
  if (t.v !== 1 || t.scheme !== "machine-aesgcm-v1") throw new Error("invalid protected HD envelope version/scheme");
  Ri(e.nonce, [12]), Ri(e.ciphertext, [112, 127, 131, 135, 139, 143]), Ri(t.dek_nonce, [12]), Ri(t.wrapped_dek, [48]);
}
const Ry = { '"': 34, "\\": 92, "/": 47, b: 8, f: 12, n: 10, r: 13, t: 9 };
function GA(e) {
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
          if (!Object.hasOwn(Ry, u)) return !1;
          l = Ry[u];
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
const Vo = "hpke-x25519-hkdfsha256-aes256gcm-v1", jb = "avault:blind-box:v1", ZA = "avault:blind-box:aad:v1", rs = "machine-aesgcm-v1", nl = 1, YA = 2, XA = "avault:passkey-probe-salt:v1\0", JA = "avault:passkey-probe-fp:v1\0", rl = "ecdsa-secp256k1-recoverable", is = "ed25519", pd = "ecdsa-secp256k1-der", rp = "schnorr-secp256k1-bip340", os = "schnorr-secp256k1-bip341-keypath", Ae = 32, Dn = 12, Zn = 32, QA = "avault:protected-vmk:kek-passkey:v1", eE = "avibe:vault:root-unlock-proof-key:v1", tE = `avibe:vault:root-unlock-proof:v1
`, nE = /^[A-Za-z_][A-Za-z0-9_]*$/, rE = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/, iE = "avault:protected-root-meta:v1", oE = new TextEncoder(), aE = new TextDecoder();
function ip(e) {
  switch (e) {
    case is:
    case rl:
    case pd:
    case rp:
    case os:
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
function op(e) {
  if (ip(e), e === is) throw new Error("Ed25519 requires exact-message signing, not a digest");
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
function ot(e) {
  const t = we(e), n = new ArrayBuffer(t.byteLength);
  return new Uint8Array(n).set(t), t.fill(0), n;
}
function Ne(e) {
  return oE.encode(e);
}
function as(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(as).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${as(t[n])}`).join(",")}}`;
}
function xn(e) {
  const t = new Uint8Array(e);
  return crypto.getRandomValues(t), t;
}
function J(e) {
  const t = we(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return t.fill(0), btoa(n);
}
function q(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = t.padEnd(Math.ceil(t.length / 4) * 4, "=");
  return Uint8Array.from(atob(n), (r) => r.charCodeAt(0));
}
function Gt(e) {
  return qe(e.startsWith("0x") ? e.slice(2) : e);
}
function By(e) {
  return /^(0x)?[0-9a-fA-F]+$/.test(e) && (e.startsWith("0x"), e.length % 2 === 0) ? Gt(e) : q(e);
}
function sE(e) {
  return Y(we(e));
}
function ua(e, t = "bytes") {
  return we(e, t);
}
function ye(e, t, n) {
  if (e.length !== t)
    throw new Error(`${n} must be ${t} bytes`);
}
function mn(e) {
  e && new Uint8Array(e).fill(0);
}
async function ss(e, t, n, r) {
  let i, o, a, s;
  try {
    i = ot(e), o = ot(t), a = ot(n), s = r ? ot(r) : void 0;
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
    mn(i), mn(o), mn(a), mn(s);
  }
}
async function Cs(e, t, n, r) {
  let i, o, a, s;
  try {
    i = ot(e), o = ot(t), a = ot(n), s = r ? ot(r) : void 0;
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
    mn(i), mn(o), mn(a), mn(s);
  }
}
async function cE(e, t, n, r) {
  let i, o, a;
  try {
    i = ot(e), o = ot(t), a = ot(n);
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
    mn(i), mn(o), mn(a);
  }
}
async function Vb(e, t) {
  const n = we(e, "passkey PRF output");
  try {
    const r = we(t, "passkey PRF salt");
    try {
      if (n.length === 0)
        throw new Error("passkey PRF output is empty");
      return ye(r, Zn, "passkey PRF salt"), await cE(n, r, Ne(QA), Ae);
    } finally {
      r.fill(0);
    }
  } finally {
    n.fill(0);
  }
}
function cs() {
  return xn(Ae);
}
function Lu() {
  return xn(Zn);
}
function il(e) {
  const t = we(e, "passkey PRF salt");
  try {
    return ye(t, Zn, "passkey PRF salt"), { prf: { eval: { first: ot(t) } } };
  } finally {
    t.fill(0);
  }
}
function De(e) {
  const t = typeof e == "string" ? JSON.parse(e) : e;
  if (t?.v !== nl || !Array.isArray(t.copies))
    throw new Error("invalid protected wrap_meta");
  return t;
}
async function Na(e, t, n) {
  let r, i, o;
  try {
    r = we(e, "VMK"), ye(r, Ae, "VMK");
    const a = (n?.forbiddenNonces ?? []).map((d) => we(d, "forbidden nonce"));
    let s = xn(Dn);
    if (a.some((d) => te(d, s)) && (s = xn(Dn)), a.some((d) => te(d, s)))
      throw new Error("fresh passkey copy nonce collided with forbidden nonce");
    o = we(t.prfSalt, "passkey PRF salt"), ye(o, Zn, "passkey PRF salt"), i = await Vb(t.prfOutput, o);
    const c = await ss(i, s, r);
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
async function ap(e, t) {
  const n = we(e, "VMK");
  try {
    if (ye(n, Ae, "VMK"), t.length === 0)
      throw new Error("at least one protected unlock factor is required");
    if (t.length > YA)
      throw new Error("too many protected unlock factors");
    if (t.length > 1) {
      const o = we(t[0].prfSalt, "passkey PRF salt");
      ye(o, Zn, "passkey PRF salt");
      const a = [];
      for (const s of t) {
        const c = we(s.prfSalt, "passkey PRF salt");
        if (ye(c, Zn, "passkey PRF salt"), !te(c, o))
          throw new Error("mismatched passkey PRF salt across copies");
        if (s.credentialId !== void 0) {
          const d = q(s.credentialId);
          if (d.length === 0) throw new Error("invalid passkey credential_id");
          if (a.some((l) => te(l, d)))
            throw new Error("duplicate passkey credential_id across copies");
          a.push(d);
        }
      }
    }
    const r = [], i = [];
    for (const o of t) {
      const a = await Na(n, o, { forbiddenNonces: i });
      i.push(q(a.nonce)), r.push(a);
    }
    return JSON.stringify({ v: nl, copies: r });
  } finally {
    n.fill(0);
  }
}
class Wb extends Error {
  constructor() {
    super("passkey copy authentication failed"), this.name = "CopyDecryptAuthError";
  }
}
async function dE(e, t) {
  const n = q(e.prf_salt);
  if (t.prfSalt && J(t.prfSalt) !== e.prf_salt)
    throw n.fill(0), new Error("passkey PRF salt does not match copy");
  const r = q(e.nonce), i = q(e.wrapped), o = await Vb(t.prfOutput, n);
  try {
    return await Cs(o, r, i);
  } catch (a) {
    throw typeof a == "object" && a !== null && a.name === "OperationError" ? new Wb() : a;
  } finally {
    o.fill(0), n.fill(0);
  }
}
function ol(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  if (t.kind !== "passkey" || typeof t.prf_salt != "string" || typeof t.nonce != "string" || typeof t.wrapped != "string")
    return !1;
  try {
    return !(q(t.prf_salt).length !== Zn || q(t.nonce).length !== Dn || q(t.wrapped).length !== Ae + 16 || t.credential_id !== void 0 && t.credential_id !== null && t.credential_id !== "" && (typeof t.credential_id != "string" || q(t.credential_id).length === 0));
  } catch {
    return !1;
  }
}
function lE(e) {
  if (!ol(e)) return !1;
  const t = e;
  return !(t.credential_id !== void 0 && (typeof t.credential_id != "string" || t.credential_id.length === 0));
}
function uE(e, t) {
  if (e.length <= 1) return !1;
  const n = e[t];
  if (!ol(n)) return !0;
  const r = q(n.prf_salt), i = [q(n.nonce)], o = typeof n.credential_id == "string" && n.credential_id.length > 0, a = o ? [q(n.credential_id)] : [];
  for (let s = 0; s < e.length; s++) {
    if (s === t) continue;
    const c = e[s];
    if (!lE(c)) return !0;
    const d = q(c.prf_salt);
    if (!te(d, r)) return !0;
    const l = q(c.nonce);
    if (i.some((u) => te(u, l))) return !0;
    if (i.push(l), c.credential_id !== void 0) {
      const u = q(c.credential_id);
      if (a.some((f) => te(f, u))) return !0;
      a.push(u);
    } else
      return !0;
  }
  return !o;
}
function Ky(e, t) {
  if (!(typeof e.credential_id != "string" || e.credential_id.length === 0 || !t.credentialId && t.credentialIdBytes === void 0))
    try {
      const n = q(e.credential_id), r = t.credentialIdBytes !== void 0 ? we(t.credentialIdBytes, "credentialId") : q(t.credentialId);
      return n.length === 0 || r.length === 0 ? void 0 : te(r, n);
    } catch {
      return;
    }
}
async function al(e, t) {
  const n = De(e), r = [], i = [], o = [];
  for (const [d, l] of n.copies.entries())
    typeof l != "object" || l === null || l.kind !== "passkey" || (Ky(l, t) === !0 ? r.push(d) : l.credential_id ? o.push(d) : i.push(d));
  let a = !1, s = null, c = !1;
  for (const d of [...r, ...i, ...o]) {
    const l = n.copies[d];
    try {
      const u = await dE(l, t);
      try {
        return ye(u, Ae, "VMK"), {
          vmk: u,
          copyIndex: d,
          ...typeof l.credential_id == "string" && l.credential_id.length > 0 ? { credentialId: l.credential_id } : {},
          otherCopyCorrupt: uE(n.copies, d)
        };
      } catch (f) {
        throw u.fill(0), f;
      }
    } catch (u) {
      if (u instanceof Wb && ol(l)) {
        a = !0;
        const f = Ky(l, t);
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
async function Ln(e, t) {
  return (await al(e, t)).vmk;
}
function qb(e, t) {
  const n = we(e, "passkey probe salt");
  let r;
  try {
    ye(n, Zn, "passkey probe salt");
    const i = Ne(XA), o = new Uint8Array(i.length + n.length);
    let a;
    try {
      o.set(i, 0), o.set(n, i.length), a = se(o);
    } finally {
      o.fill(0);
    }
    if (t !== void 0 && (r = we(t, "VMK PRF salt"), ye(r, Zn, "VMK PRF salt"), te(n, r) || te(a, r)))
      throw a.fill(0), new Error("passkey probe salt collides with VMK PRF salt");
    return a;
  } finally {
    n.fill(0), r?.fill(0);
  }
}
function fE(e, t, n) {
  const r = typeof e == "string" ? q(e) : we(e, "credentialId"), i = we(t, "evalProbe"), o = we(n, "prfProbeOut"), a = Ne(JA);
  let s;
  try {
    if (r.length === 0 || r.length > 4294967295)
      throw new Error("credentialId must be non-empty");
    if (ye(i, Zn, "evalProbe"), o.length === 0)
      throw new Error("prfProbeOut must be non-empty");
    s = new Uint8Array(a.length + 4 + r.length + i.length + o.length);
    let c = 0;
    return s.set(a, c), c += a.length, new DataView(s.buffer, s.byteOffset + c, 4).setUint32(0, r.length, !1), c += 4, s.set(r, c), c += r.length, s.set(i, c), c += i.length, s.set(o, c), Y(se(s));
  } finally {
    s?.fill(0), o.fill(0), i.fill(0);
  }
}
function pE(e, t, n, r) {
  try {
    if (typeof e != "string" || !/^[0-9a-f]{64}$/.test(e))
      return !1;
    const i = fE(t, n, r);
    return te(qe(i), qe(e));
  } finally {
    r instanceof Uint8Array && r.fill(0);
  }
}
function yr(e) {
  const t = [];
  for (const n of De(e).copies)
    ol(n) && t.push({
      prfSalt: q(n.prf_salt),
      ...typeof n.credential_id == "string" && n.credential_id.length > 0 ? { credentialId: n.credential_id } : {}
    });
  return t;
}
function Gb(e) {
  const t = { ...De(e) };
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return Y(se(Ne(as(t))));
}
async function Zb(e, t) {
  if (typeof t != "string" || !/^[0-9a-f]{64}$/.test(t))
    throw new Error("rootSha256 must be 64 lowercase hex characters");
  const n = we(e, "VMK");
  try {
    ye(n, Ae, "VMK");
    const r = await crypto.subtle.importKey("raw", ot(n), "HKDF", !1, ["deriveKey"]), i = await crypto.subtle.deriveKey(
      {
        name: "HKDF",
        hash: "SHA-256",
        salt: new Uint8Array(0),
        info: Ne(eE)
      },
      r,
      { name: "HMAC", hash: "SHA-256", length: 256 },
      !1,
      ["sign"]
    ), o = await crypto.subtle.sign("HMAC", i, ot(Ne(tE + t)));
    return new Uint8Array(o);
  } finally {
    n.fill(0);
  }
}
async function hE(e, t) {
  const n = Gb(t);
  let r;
  try {
    return r = await Zb(e, n), { rootSha256: n, rootUnlockProof: Y(r) };
  } finally {
    r?.fill(0);
  }
}
async function yE(e, t) {
  const n = Gb(t);
  let r;
  try {
    return r = await Zb(e, n), { rootSha256: n, rollbackClearCommitment: Y(se(r)) };
  } finally {
    r?.fill(0);
  }
}
function ds(e, t) {
  const n = De(e);
  return JSON.stringify({
    ...n,
    rp_id: t.rpId,
    vault_user_handle: t.vaultUserHandle
  });
}
function sp(e) {
  const t = De(e);
  return delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, JSON.stringify(t);
}
function cp(e) {
  if (e.kind === "hd-seed") {
    if (e.publicKey !== void 0 || e.curve !== void 0 || !e.hd) throw new Error("invalid protected HD context");
    return Qi(e.hd);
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
    return t === "ed25519" && fp(e.publicKey), {
      kind: "keypair",
      public_key: e.publicKey.toLowerCase(),
      ...t === "ed25519" ? { curve: t } : {}
    };
  }
  throw new Error("unsupported protected record kind");
}
function wE(e) {
  if (e === void 0) return;
  if (typeof e != "object" || e === null)
    throw new Error("protected record metadata is invalid");
  const t = e;
  if (t.kind === "hd-seed") return Qi(t);
  if (t.curve !== void 0 && t.curve !== "ed25519")
    throw new Error("protected record metadata curve is invalid");
  if (t.kind === "static") {
    if (t.curve !== void 0) throw new Error("static protected records cannot carry a curve");
    return { kind: "static" };
  }
  if (t.kind === "keypair")
    return cp({ kind: "keypair", publicKey: t.public_key, curve: t.curve });
  throw new Error("protected record metadata kind is invalid");
}
function In(e, t) {
  return t?.kind === "hd-seed" ? { name: e, kind: "hd-seed", hd: Qi(t) } : {
    name: e,
    ...t ? { kind: t.kind } : {},
    ...t?.public_key ? { publicKey: t.public_key } : {},
    ...t?.curve ? { curve: t.curve } : {}
  };
}
function sl(e) {
  return Ne(
    as({
      domain: "avault:protected-record:aad:v2",
      name: e.kind === "keypair" || e.kind === "hd-seed" ? ni(e.name) : xr(e.name),
      scheme: e.scheme ?? rs,
      version: e.version ?? nl,
      record: cp(e) ?? null
    })
  );
}
async function Li(e, t, n) {
  const r = we(t, "VMK"), i = xn(Ae);
  let o;
  try {
    ye(r, Ae, "VMK"), o = we(e, "value");
    const a = sl(n), s = xn(Dn), c = await ss(i, s, o, a), d = xn(Dn), l = await ss(r, d, i, a);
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
async function dp(e, t, n) {
  const r = we(t, "VMK");
  try {
    ye(r, Ae, "VMK");
    const i = await Cs(
      r,
      q(e.dek_nonce),
      q(e.wrapped_dek),
      sl(n)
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
async function gE(e, t, n, r) {
  let i, o, a;
  try {
    i = we(t, "old VMK"), o = we(n, "new VMK"), ye(i, Ae, "old VMK"), ye(o, Ae, "new VMK");
    const s = q(e.dek_nonce);
    ye(s, Dn, "DEK nonce");
    const c = q(e.wrapped_dek);
    ye(c, Ae + 16, "wrapped DEK");
    const d = sl(r);
    a = await Cs(i, s, c, d), ye(a, Ae, "DEK");
    let l = xn(Dn);
    if (te(l, s) && (l = xn(Dn)), te(l, s))
      throw new Error("fresh DEK nonce collided with previous nonce");
    const u = await ss(o, l, a, d);
    return {
      dek_nonce: J(l),
      wrapped_dek: J(u)
    };
  } finally {
    a?.fill(0), i?.fill(0), o?.fill(0);
  }
}
async function Yt(e, t, n) {
  const r = await dp(e, t, n);
  try {
    return await Cs(
      r,
      q(e.nonce),
      q(e.ciphertext),
      sl(n)
    );
  } finally {
    r.fill(0);
  }
}
function zi(e, t, n) {
  const r = De(t);
  if ("dek_nonce" in r || "wrapped_dek" in r)
    throw new Error("vmk wrap_meta must not already carry a wrapped DEK");
  if ("scheme" in r && r.scheme !== rs)
    throw new Error("protected wrap_meta has unsupported scheme");
  const i = n ? cp(n) : void 0;
  return {
    ciphertext: e.ciphertext,
    nonce: e.nonce,
    wrap_meta: JSON.stringify({
      ...r,
      scheme: rs,
      ...i ? { record_meta: i } : {},
      dek_nonce: e.dek_nonce,
      wrapped_dek: e.wrapped_dek
    })
  };
}
function Ct(e) {
  const t = GA(e.wrap_meta), n = De(t ? fd(e.wrap_meta) : e.wrap_meta);
  if (n.record_meta?.kind === "hd-seed") {
    const c = t ? n : fd(e.wrap_meta);
    qA(e, c);
  }
  const { dek_nonce: r, wrapped_dek: i, record_meta: o, ...a } = n;
  if (typeof r != "string" || typeof i != "string")
    throw new Error("protected record wrap_meta is missing the wrapped DEK");
  const s = wE(o);
  return {
    sealed: { ciphertext: e.ciphertext, nonce: e.nonce, dek_nonce: r, wrapped_dek: i },
    vmkWrapMeta: JSON.stringify(a),
    ...s ? { recordMetadata: s } : {}
  };
}
function Yb(e) {
  const t = { ...De(e) };
  return delete t.root_meta, delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, delete t.scheme, Ne(as({ domain: iE, vault: t }));
}
async function Wo(e, t, n, r) {
  const i = (r?.forbiddenNonces ?? []).map((s) => we(s, "forbidden root_meta nonce"));
  let o = xn(Dn);
  for (let s = 0; s < 8 && i.some((c) => te(c, o)); s++)
    o = xn(Dn);
  if (i.some((s) => te(s, o)))
    throw new Error("fresh root_meta nonce collided with forbidden nonce");
  const a = Ne(JSON.stringify(t));
  try {
    const s = await ss(e, o, a, Yb(n));
    return { v: 1, nonce: J(o), ciphertext: J(s) };
  } finally {
    a.fill(0);
  }
}
async function Yn(e, t) {
  const n = De(e).root_meta;
  if (!n) return null;
  if (n.v !== 1 || typeof n.nonce != "string" || typeof n.ciphertext != "string")
    throw new Error("invalid protected root metadata");
  const r = await Cs(t, q(n.nonce), q(n.ciphertext), Yb(e));
  try {
    const i = JSON.parse(aE.decode(r));
    if (typeof i != "object" || i === null) throw new Error("invalid protected root metadata");
    return i;
  } finally {
    r.fill(0);
  }
}
function qo(e, t) {
  const n = De(e);
  return JSON.stringify({ ...n, root_meta: t });
}
function Xb() {
  return new S2({
    kem: new B2(),
    kdf: new _2(),
    aead: new o2()
  });
}
function lp(e) {
  return q(typeof e == "string" ? e : e.public_key);
}
async function Jb(e) {
  const t = await crypto.subtle.digest("SHA-256", ot(e));
  return Y(new Uint8Array(t));
}
async function mE(e) {
  return Jb(lp(e));
}
function bE(e) {
  if (!e.fingerprint)
    throw new Error("protected DEK release requires a pinned avault public key fingerprint");
  return e;
}
async function vE(e) {
  const t = bE(e), n = lp(t);
  if (ye(n, Ae, "avault public key"), await Jb(n) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  return t;
}
async function kE(e, t, n) {
  const r = Xb(), i = lp(t);
  if (ye(i, Ae, "avault public key"), typeof t != "string" && t.fingerprint && await mE(t) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  const o = await r.kem.deserializePublicKey(i), a = typeof e == "string" ? Ne(e) : we(e, "plaintext");
  try {
    const s = await r.seal(
      { recipientPublicKey: o, info: Ne(jb) },
      a,
      tv(n)
    );
    return {
      scheme: Vo,
      enc: J(new Uint8Array(s.enc)),
      ct: J(new Uint8Array(s.ct))
    };
  } finally {
    a.fill(0);
  }
}
async function Qb() {
  const e = Xb(), t = await e.kem.generateKeyPair();
  let n = t.privateKey;
  const r = new Uint8Array(await e.kem.serializePublicKey(t.publicKey));
  ye(r, Ae, "standard upgrade public key");
  const i = J(r), o = Y(new Uint8Array(await crypto.subtle.digest("SHA-256", ot(r)))), a = async (s, c) => {
    if (!n)
      throw new Error("standard upgrade keypair has been destroyed");
    if (s.scheme !== Vo)
      throw new Error("unsupported blind-box scheme");
    const d = q(s.enc), l = q(s.ct), u = await e.open(
      {
        recipientKey: n,
        enc: ot(d),
        info: Ne(jb)
      },
      ot(l),
      ot(tv(c))
    );
    return new Uint8Array(u);
  };
  return {
    publicKeyB64: i,
    publicKeySha256: o,
    async openRaw(s, c, d) {
      const l = await CE(c, d, r);
      return a(s, l);
    },
    async openKeypairRaw(s, c, d, l, u) {
      const f = await OE(
        c,
        d,
        l,
        u,
        r
      );
      return a(s, f);
    },
    async openHdSeedRaw(s, c, d, l) {
      const u = await BE(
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
  if (typeof e != "string" || !nE.test(e))
    throw new Error("vault secret name must match ^[A-Za-z_][A-Za-z0-9_]*$");
  return e;
}
function xr(e) {
  if (typeof e != "string" || !rE.test(e))
    throw new Error("vault record name must match ^[A-Za-z_][A-Za-z0-9_]*(\\.[a-z][a-z0-9_]{0,63})?$");
  return e;
}
function hn(e, t) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error(`${t} is required`);
  return e;
}
function up(e) {
  const t = typeof e == "string" ? Gt(e) : we(e, "digest");
  return ye(t, Ae, "digest"), t;
}
function xE(e) {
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
function hd(e, t) {
  if (typeof e == "number" && (!Number.isSafeInteger(e) || e < 0))
    throw new Error(`${t} out of bounds`);
  const n = typeof e == "bigint" ? e : BigInt(e);
  if (n < 0n || n > 0xffffffffffffffffn)
    throw new Error(`${t} out of bounds`);
  return n;
}
function ev(e, t) {
  const n = hd(e, t), r = new Uint8Array(8);
  return new DataView(r.buffer).setBigUint64(0, n, !1), r;
}
function SE(e) {
  return ev(e, "approval expiry");
}
function $y(e) {
  const t = we(e.nonce, "approval nonce");
  if (t.length < 16 || t.length > 128)
    throw new Error("approval nonce must be 16..128 bytes");
  return { approvalNonce: t, approvalExpiresAtUnix: hd(e.expiresAtUnix, "approval expiry") };
}
function jt(e, t) {
  const n = we(t);
  if (n.length > 4294967295)
    throw new Error("blind-box AAD field is too large");
  e.push(n.length >>> 24 & 255, n.length >>> 16 & 255, n.length >>> 8 & 255, n.length & 255), e.push(...n);
}
function _E(e) {
  switch (e.purpose) {
    case "seal":
      return AE(e.name);
    case "standard-reveal":
      return {
        purpose: "standard-reveal",
        name: xr(e.name),
        requestId: hn(e.requestId, "request id"),
        operationHash: Jr(e.operationHash)
      };
    case "standard-upgrade-keypair":
      return {
        purpose: "standard-upgrade-keypair",
        name: ni(e.name),
        requestId: hn(e.requestId, "request id"),
        curve: Ar(e.curve),
        operationHash: Jr(e.operationHash)
      };
    case "standard-upgrade-hd-seed":
      return {
        purpose: "standard-upgrade-hd-seed",
        name: ni(e.name),
        requestId: hn(e.requestId, "request id"),
        operationHash: Jr(e.operationHash)
      };
    case "agent-deliver": {
      const t = $y({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-deliver",
        name: xr(e.name),
        grantId: hn(e.grantId, "grant id"),
        ttlSecs: hd(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: Jr(e.operationHash)
      };
    }
    case "agent-sign": {
      op(e.signScheme);
      const t = $y({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-sign",
        name: ni(e.name),
        grantId: hn(e.grantId, "grant id"),
        signScheme: e.signScheme,
        digest: up(e.digest),
        ttlSecs: hd(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: Jr(e.operationHash)
      };
    }
    default:
      throw new Error("unsupported blind-box context purpose");
  }
}
function AE(e) {
  return { purpose: "seal", name: xr(e) };
}
async function EE(e) {
  const t = Jr(e.operationHash), n = await IE(e.name, e.ttlSecs);
  if (Y(t) !== Y(n))
    throw new Error("operation hash does not match release operation fields");
}
async function cl(e) {
  const t = [];
  for (const n of e)
    jt(t, typeof n == "string" ? Ne(n) : we(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new Uint8Array(t)));
}
async function IE(e, t) {
  return cl(["agent-deliver", xr(e), ev(t, "ttl seconds")]);
}
async function PE(e, t, n) {
  const r = typeof n == "string" ? q(n) : we(n, "recipient public key");
  return ye(r, Ae, "recipient public key"), cl([
    "standard-reveal",
    hn(e, "request id"),
    xr(t),
    r
  ]);
}
async function CE(e, t, n) {
  const r = xr(t), i = hn(e, "request id");
  return {
    purpose: "standard-reveal",
    name: r,
    requestId: i,
    operationHash: await PE(
      i,
      r,
      n
    )
  };
}
async function TE(e, t, n, r, i) {
  const o = Ar(n), a = ri(r, "expected public key");
  ye(a, o === "ed25519" ? 32 : 33, "expected public key");
  const s = typeof i == "string" ? q(i) : we(i, "recipient public key");
  return ye(s, Ae, "recipient public key"), cl([
    "standard-upgrade-keypair",
    hn(e, "request id"),
    ni(t),
    o,
    a,
    s
  ]);
}
async function OE(e, t, n, r, i) {
  const o = ni(t), a = hn(e, "request id"), s = Ar(n);
  return {
    purpose: "standard-upgrade-keypair",
    name: o,
    requestId: a,
    curve: s,
    operationHash: await TE(
      a,
      o,
      s,
      r,
      i
    )
  };
}
async function RE(e, t, n, r) {
  const i = ri(n.evm, "expected account0 evm public key"), o = ri(n.bitcoin, "expected account0 bitcoin public key"), a = ri(n.solana, "expected account0 solana public key");
  ye(i, 33, "expected account0 evm public key"), ye(o, 33, "expected account0 bitcoin public key"), ye(a, 32, "expected account0 solana public key");
  const s = typeof r == "string" ? q(r) : we(r, "recipient public key");
  return ye(s, Ae, "recipient public key"), cl([
    "standard-upgrade-hd-seed",
    hn(e, "request id"),
    ni(t),
    "hd-seed",
    i,
    o,
    a,
    s
  ]);
}
async function BE(e, t, n, r) {
  const i = ni(t), o = hn(e, "request id");
  return {
    purpose: "standard-upgrade-hd-seed",
    name: i,
    requestId: o,
    operationHash: await RE(
      o,
      i,
      n,
      r
    )
  };
}
function tv(e) {
  const t = _E(e), n = t.purpose === "agent-deliver" || t.purpose === "agent-sign" ? t : null, r = t.purpose === "standard-reveal" || t.purpose === "standard-upgrade-keypair" || t.purpose === "standard-upgrade-hd-seed" ? t : null, i = new Uint8Array(), o = [...Ne(ZA)];
  return jt(o, Ne(t.purpose)), jt(o, Ne(t.name)), jt(o, Ne(rs)), jt(o, new Uint8Array([nl])), jt(o, n ? Ne(n.grantId) : r ? Ne(r.requestId) : i), jt(o, i), jt(
    o,
    t.purpose === "agent-sign" ? Ne(t.signScheme) : t.purpose === "standard-upgrade-keypair" ? Ne(t.curve) : t.purpose === "standard-upgrade-hd-seed" ? Ne("hd-seed") : i
  ), jt(o, t.purpose === "agent-sign" ? up(t.digest) : i), jt(o, n ? we(n.approvalNonce, "approval nonce") : i), jt(o, n ? SE(n.approvalExpiresAtUnix) : i), jt(
    o,
    n ? Jr(n.operationHash) : r ? Jr(r.operationHash) : i
  ), new Uint8Array(o);
}
async function KE(e, t, n, r, i) {
  if (r.kind !== void 0 && r.kind !== "static")
    throw new Error("protected DEK release requires a static protected record");
  if (xr(r.name) !== xr(i.name))
    throw new Error("protected DEK release context name does not match record name");
  await EE(i);
  const o = await vE(n), a = await dp(e, t, r);
  try {
    return await kE(a, o, i);
  } finally {
    a.fill(0);
  }
}
function $E(e = "secp256k1") {
  if (Ar(e) === "ed25519") {
    const n = It.utils.randomSecretKey();
    try {
      return { privateKey: n, publicKey: Y(It.getPublicKey(n)) };
    } catch (r) {
      throw n.fill(0), r;
    }
  }
  const t = _e.utils.randomSecretKey();
  return { privateKey: t, publicKey: Y(_e.getPublicKey(t, !0)) };
}
function Uy(e) {
  return Gt(e.toString(16).padStart(Ae * 2, "0"));
}
function ls(e, t, n, r = {}) {
  if (op(n), !r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((a) => a !== "schnorrAuxRand"))
    throw new Error("unsupported signing option; script trees are not supported");
  const i = xE(e);
  let o;
  try {
    const a = up(t);
    if (n === rl) {
      const s = _e.sign(a, i, { prehash: !1, lowS: !0, format: "recovered" });
      return {
        scheme: n,
        signature: Y(s.slice(1)),
        recovery_id: s[0] ?? null
      };
    }
    if (n === pd)
      return {
        scheme: n,
        signature: Y(_e.sign(a, i, { prehash: !1, lowS: !0, format: "der" })),
        recovery_id: null
      };
    if (n === rp) {
      o = r.schnorrAuxRand !== void 0 ? ri(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(Ae)), ye(o, Ae, "schnorr aux randomness");
      const s = qr.sign(a, i, o);
      if (!qr.verify(s, a, qr.getPublicKey(i))) throw new Error("signing self-verification failed");
      return { scheme: n, signature: Y(s), recovery_id: null };
    }
    if (n === os) {
      const s = _e.getPublicKey(i, !0), c = pp(s.slice(1));
      let d = BigInt(`0x${Y(i)}`);
      s[0] === 3 && (d = Ta - d);
      const l = BigInt(`0x${Y(qr.utils.taggedHash("TapTweak", s.slice(1)))}`);
      if (l >= Ta) throw new Error("invalid taproot tweak");
      let u = (d + l) % Ta;
      if (u === 0n) throw new Error("invalid taproot signing key");
      let f = Uy(u);
      try {
        c.toBytes(!0)[0] === 3 && (u = Ta - u, f.fill(0), f = Uy(u)), o = r.schnorrAuxRand !== void 0 ? ri(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(Ae)), ye(o, Ae, "schnorr aux randomness");
        const p = qr.sign(a, f, o);
        if (!qr.verify(p, a, c.toBytes(!0).slice(1))) throw new Error("Taproot signing self-verification failed");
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
async function UE(e, t, n, r, i, o = {}) {
  if (n.kind !== "keypair" || !n.publicKey)
    throw new Error("protected signing requires a keypair protected record");
  if (op(i), Ar(n.curve) !== "secp256k1") throw new Error("digest signing requires a secp256k1 protected record");
  const a = await Yt(e, t, n);
  try {
    if (Y(_e.getPublicKey(a, !0)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return ls(a, r, i, o);
  } finally {
    a.fill(0);
  }
}
function yd(e, t) {
  const n = Mf(t), r = ri(e, "Ed25519 seed");
  try {
    ye(r, Ae, "Ed25519 seed");
    const i = It.sign(n, r);
    if (!It.verify(i, n, It.getPublicKey(r), { zip215: !1 }))
      throw new Error("Ed25519 signing self-verification failed");
    return { scheme: is, signature: Y(i), recovery_id: null };
  } finally {
    r.fill(0);
  }
}
function fp(e) {
  if (!/^[0-9a-fA-F]{64}$/.test(e)) throw new Error("expected a 32-byte Ed25519 public key");
  const t = Gt(e);
  if (!It.utils.isValidPublicKey(t, !1)) throw new Error("invalid Ed25519 public key");
  return t;
}
async function HE(e, t, n, r) {
  if (n.kind !== "keypair" || n.curve !== "ed25519" || !n.publicKey)
    throw new Error("exact-message signing requires an Ed25519 keypair protected record");
  const i = Mf(r);
  if (i.length === 0) throw new Error("protected Ed25519 message must not be empty");
  fp(n.publicKey);
  const o = await Yt(e, t, n);
  try {
    if (ye(o, Ae, "Ed25519 seed"), Y(It.getPublicKey(o)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return yd(o, i);
  } finally {
    o.fill(0);
  }
}
function wd(e) {
  return ov(fp(e));
}
function nv(e) {
  const t = e.rootMetadata?.daemon?.verificationKeys?.find(
    (n) => n.alg === "ed25519" && n.keyId === e.keyId
  );
  if (!t)
    throw new Error("daemon verification key is not pinned");
  return It.verify(By(e.signature), Ne(e.message), By(t.publicKey));
}
function rv(e) {
  const t = Gt(e.trim());
  if (t.length === 33 && (t[0] === 2 || t[0] === 3) && _e.utils.isValidPublicKey(t))
    return t;
  if (t.length === 65 && t[0] === 4 && _e.utils.isValidPublicKey(t))
    return _e.Point.fromBytes(t).toBytes(!0);
  throw new Error("expected a valid secp256k1 public key");
}
const LE = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", zE = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", NE = 1, ME = 734539939, Ta = BigInt("0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141");
function DE(e) {
  return Nf(se(e));
}
function iv(e) {
  const t = se(se(e)).slice(0, 4), n = new Uint8Array(e.length + t.length);
  return n.set(e), n.set(t, e.length), ov(n);
}
function ov(e) {
  let t = BigInt(`0x${Y(e)}`), n = "";
  for (; t > 0n; ) {
    const i = Number(t % 58n);
    t /= 58n, n = LE[i] + n;
  }
  let r = 0;
  for (const i of e) {
    if (i !== 0) break;
    r += 1;
  }
  return "1".repeat(r) + n;
}
function FE(e) {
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
function jE(e) {
  return [...e].map((t) => t.charCodeAt(0) >>> 5).concat([0], [...e].map((t) => t.charCodeAt(0) & 31));
}
function VE(e, t, n) {
  const r = jE(e).concat(t), i = FE(r.concat([0, 0, 0, 0, 0, 0])) ^ n;
  return [0, 1, 2, 3, 4, 5].map((o) => i >>> 5 * (5 - o) & 31);
}
function WE(e, t, n) {
  let r = 0, i = 0;
  const o = [], a = (1 << n) - 1;
  for (const s of e)
    for (r = r << t | s, i += t; i >= n; )
      i -= n, o.push(r >>> i & a);
  return i && o.push(r << n - i & a), o;
}
function zu(e, t, n) {
  const r = t === 0 ? NE : ME, i = [t].concat(WE(n, 8, 5));
  return `${e}1${i.concat(VE(e, i, r)).map((o) => zE[o]).join("")}`;
}
function av(e) {
  const t = e.toLowerCase(), n = Y(nd(Ne(t)));
  return [...t].map((r, i) => /[a-f]/.test(r) && Number.parseInt(n[i], 16) >= 8 ? r.toUpperCase() : r).join("");
}
function pp(e) {
  const t = BigInt(`0x${Y(qr.utils.taggedHash("TapTweak", e))}`);
  if (t >= Ta) throw new Error("invalid taproot tweak");
  const n = _e.Point.fromBytes(new Uint8Array([2, ...e])), r = t === 0n ? n : n.add(_e.Point.BASE.multiply(t));
  if (r.equals(_e.Point.ZERO)) throw new Error("invalid taproot output key");
  return r;
}
function sv(e) {
  return pp(rv(e).slice(1)).toBytes(!0).slice(1);
}
function ii(e) {
  const t = rv(e), n = _e.Point.fromBytes(t), r = n.toBytes(!1).slice(1), i = nd(r), o = DE(t), a = new Uint8Array(21);
  a[0] = 0, a.set(o, 1);
  const s = n.toBytes(!1).slice(1, 33), c = pp(s);
  return {
    eth: `0x${av(Y(i.slice(-20)))}`,
    btc_legacy: iv(a),
    btc_segwit: zu("bc", 0, o),
    btc_taproot: zu("bc", 1, c.toBytes(!1).slice(1, 33))
  };
}
const hp = {
  windowSeconds: 600,
  strictApprovals: !1,
  parentValueSealAllowed: !0
};
let Nu = { ...hp };
function qE(e) {
  return e === 300 || e === 600 || e === 1800 ? e : hp.windowSeconds;
}
function GE(e, t) {
  if (e === 300 || e === 600 || e === 1800) return e;
  throw new h("invalid_payload", `${t}.windowSeconds must be 300, 600, or 1800`);
}
function yp(e, t = "policy") {
  if (typeof e != "object" || e === null) throw new h("invalid_payload", `${t} must be an object`);
  const n = e;
  if (typeof n.strictApprovals != "boolean") throw new h("invalid_payload", `${t}.strictApprovals must be a boolean`);
  if (typeof n.parentValueSealAllowed != "boolean")
    throw new h("invalid_payload", `${t}.parentValueSealAllowed must be a boolean`);
  return {
    windowSeconds: GE(n.windowSeconds, t),
    strictApprovals: n.strictApprovals,
    parentValueSealAllowed: n.parentValueSealAllowed
  };
}
function ZE(e) {
  if (typeof e != "object" || e === null) return { ...hp };
  const t = e;
  return {
    windowSeconds: qE(t.windowSeconds),
    strictApprovals: t.strictApprovals === !0,
    parentValueSealAllowed: t.parentValueSealAllowed !== !1
  };
}
function wp(e) {
  return Nu = ZE(e), Nu;
}
function ft() {
  return { ...Nu };
}
const YE = "avibe-vault-lock:v1:", X = {
  vmk: null,
  wrapMeta: null,
  freshSetup: !1,
  scopeId: null
};
let gr = null, Go = null, Ni = null, us = null, Mu = null, Sr = 0;
const gd = /* @__PURE__ */ new Set(), Ma = /* @__PURE__ */ new Set();
let xo = 0, cv = null;
const Du = /* @__PURE__ */ new Set();
function dl(e) {
  return Du.add(e), () => {
    Du.delete(e);
  };
}
function dv(e) {
  for (const t of Du)
    try {
      t(e);
    } catch {
    }
}
function XE(e) {
  cv = e;
}
function Hy() {
  return X.vmk ? "unlocked" : X.wrapMeta ? "locked" : "needs-setup";
}
function lv(e) {
  cv?.({
    state: Hy(),
    ...gr !== null && Hy() === "unlocked" ? { expiresAt: gr } : {},
    reason: e
  });
}
function gp() {
  Ni !== null && (clearTimeout(Ni), Ni = null);
}
function Zo() {
  us?.close(), us = null, Mu = null;
}
function JE(e) {
  const t = { scopeId: e };
  Ma.add(t), ll(e);
  let n = !1;
  return () => {
    n || (n = !0, Ma.delete(t), !X.vmk && Rt.size === 0 && Ma.size === 0 && Zo());
  };
}
function uv(e) {
  const t = new TextEncoder().encode(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return btoa(n).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function QE(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619) >>> 0;
  return t.toString(16).padStart(8, "0");
}
function mp(e) {
  const t = De(e);
  return typeof t.vault_user_handle == "string" && t.vault_user_handle.length > 0 ? uv(t.vault_user_handle) : `wrap-${QE(e)}`;
}
function eI(e) {
  return uv(e);
}
function ll(e) {
  if (typeof window > "u" || typeof BroadcastChannel > "u" || !e) {
    Zo();
    return;
  }
  const t = `${YE}${e}`;
  Mu !== t && (Zo(), Mu = t, us = new BroadcastChannel(t), us.onmessage = (n) => {
    const r = n.data;
    r?.type === "lock" && r.scopeId === e && Ht({ broadcast: !1, reason: "manual-lock" });
  });
}
function tI() {
  X.scopeId && (ll(X.scopeId), us?.postMessage({ type: "lock", scopeId: X.scopeId }));
}
function Un() {
  return new Error("vault-operation-aborted");
}
function fv(e = {}) {
  Sr += 1;
  for (const t of gd)
    t.abort(Un());
  gd.clear();
  for (const [t, n] of Rt)
    e.preserveAutoLockOperations && n.surviveAutoLock || (t.abort(Un()), Rt.delete(t));
}
function At(e) {
  const t = { ...De(e) };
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
function To(e) {
  return fs(), !X.vmk || !X.wrapMeta ? !1 : li(X.wrapMeta, e);
}
const Rt = /* @__PURE__ */ new Map();
function pv(e) {
  if (Rt.size === 0) return;
  const t = At(e);
  for (const [n, r] of Rt)
    zn(r.root, t) || n.abort(Un());
}
function fa(e, t = {}) {
  fs();
  const n = At(e);
  if (X.wrapMeta && !zn(At(X.wrapMeta), n) || (tn(e), !X.wrapMeta || !zn(At(X.wrapMeta), n))) throw Un();
  for (const d of Rt.keys()) d.abort(Un());
  Rt.clear();
  const r = ++xo, i = Sr, o = t.surviveAutoLock === !0, a = o ? Ly() : Fu(), s = Ly(), c = new AbortController();
  return Rt.set(c, { root: n, surviveAutoLock: o }), ll(X.scopeId), {
    freshSetup: a,
    signal: c.signal,
    assertCurrent: () => {
      if (fs(), c.signal.aborted || r !== xo || !o && i !== Sr || !o && a !== Fu() || !X.wrapMeta || !zn(At(X.wrapMeta), n)) throw Un();
    },
    lockIfCurrent: (d = {}) => c.signal.aborted || r !== xo ? !1 : hv(i, n, d),
    release: (d = {}) => {
      const l = !d.completed && !c.signal.aborted && r === xo && s && !X.vmk && X.freshSetup && X.wrapMeta !== null && zn(At(X.wrapMeta), n);
      Rt.delete(c), c.abort(Un()), l && yv(), !X.vmk && Rt.size === 0 && Ma.size === 0 && Zo();
    }
  };
}
function hv(e, t, n = {}) {
  return e !== Sr || !X.vmk || !X.wrapMeta || !zn(At(X.wrapMeta), t) ? !1 : (Ht(n), !0);
}
function yv() {
  X.wrapMeta = null, X.freshSetup = !1, X.scopeId = null;
}
function nI(e = {}) {
  X.vmk?.fill(0), X.vmk = null, gr = null, Go = null, gp(), !e.preserveLockChannel && Ma.size === 0 && Zo(), X.freshSetup && !e.preserveFreshSetupRoot && yv();
}
function rI() {
  return gr !== null && Date.now() >= gr;
}
function fs() {
  return X.vmk && rI() ? (Ht({ broadcast: !1, reason: "auto-lock" }), !1) : X.vmk !== null;
}
function wv(e) {
  const t = setTimeout(() => {
    Ni !== t || Go !== e || e.epoch !== Sr || !X.vmk || (Ni = null, Ht({ broadcast: !1, reason: "auto-lock" }));
  }, Math.max(0, e.expiresAt - Date.now()));
  Ni = t;
}
function gv(e, t = ft()) {
  if (!X.vmk)
    throw new Error("vault VMK is not loaded");
  const n = t.windowSeconds * 1e3;
  return gr = Date.now() + n, Go = { epoch: Sr, expiresAt: gr, pendingCommits: 0 }, gp(), wv(Go), lv(e), gr;
}
function iI() {
  const e = Go;
  if (!X.vmk || !e) return () => {
  };
  e.pendingCommits += 1, gp();
  let t = !1;
  return () => {
    if (!t && (t = !0, e.pendingCommits -= 1, !(Go !== e || e.epoch !== Sr || !X.vmk || e.pendingCommits !== 0 || Ni !== null))) {
      if (e.expiresAt <= Date.now()) {
        Ht({ broadcast: !1, reason: "auto-lock" });
        return;
      }
      wv(e);
    }
  };
}
function oI(e) {
  if (e instanceof h && e.retryable) return !0;
  const t = e instanceof Error ? e.message : String(e);
  return t === "operation-cancelled" || t === "operation-superseded" || t === "passkey-cancelled" || t === "vault-operation-aborted";
}
function aI(e) {
  if (e.signal.aborted || e.epoch !== Sr || !X.vmk)
    throw Un();
}
async function eo(e, t = {}) {
  if (!fs() || !X.vmk || !X.wrapMeta)
    throw new Error("vault-locked");
  const n = X.wrapMeta, r = t.expectedWrapMeta === void 0 ? void 0 : At(t.expectedWrapMeta);
  if (r !== void 0 && !zn(At(n), r)) throw Un();
  const i = new Uint8Array(X.vmk), o = Sr, a = xo, s = new AbortController();
  gd.add(s), r !== void 0 && Rt.set(s, { root: r, surviveAutoLock: !1 });
  const c = {
    epoch: o,
    signal: s.signal,
    assertCurrent: () => aI(c)
  };
  let d = null;
  try {
    c.assertCurrent();
    const l = await e(i, n, c);
    return c.assertCurrent(), t.renewOnSuccess !== !1 && gv("renew"), c.assertCurrent(), t.beforeSuccess && (d = iI(), await t.beforeSuccess(), c.assertCurrent(), d(), d = null), l;
  } catch (l) {
    throw oI(l) || (r !== void 0 ? !s.signal.aborted && a === xo && hv(o, r, { broadcast: !0, reason: "manual-lock" }) : Ht({ broadcast: !0, reason: "manual-lock" })), l;
  } finally {
    d?.(), gd.delete(s), Rt.delete(s), i.fill(0);
  }
}
function Fu() {
  return X.vmk !== null && X.freshSetup;
}
function Ly() {
  return X.freshSetup && X.wrapMeta !== null;
}
function mv(e) {
  fv(), dv({ kind: "commit", wrapMeta: e.wrapMeta }), X.vmk?.fill(0), X.vmk = e.vmk, X.wrapMeta = e.wrapMeta, X.freshSetup = e.freshSetup, X.scopeId = e.scopeId, ll(e.scopeId);
  const t = { state: "unlocked", expiresAt: gv("unlock", e.policy) };
  if (e.onCommitted) {
    const n = fa(e.wrapMeta);
    try {
      e.onCommitted(n);
    } catch (r) {
      throw n.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), n.release(), r;
    }
  }
  return t;
}
function bv(e, t) {
  e.broadcast && tI();
  const n = e.reason === "auto-lock", r = n && X.freshSetup && [...Rt.values()].some((i) => i.surviveAutoLock);
  return fv({ preserveAutoLockOperations: n }), dv(t), nI({
    preserveFreshSetupRoot: r,
    preserveLockChannel: n && Rt.size > 0
  }), lv(e.reason ?? "manual-lock"), { state: "locked" };
}
function Ht(e = {}) {
  return bv(e, { kind: e.reason === "unload" ? "unload" : "lock" });
}
function tn(e) {
  fs();
  const t = e ? sp(e) : void 0;
  if (t && pv(t), X.vmk)
    return {
      state: "unlocked",
      expiresAt: gr ?? void 0,
      ...X.freshSetup ? { freshSetup: !0 } : {}
    };
  if (t) {
    const n = X.wrapMeta !== null && zn(At(X.wrapMeta), At(t));
    X.freshSetup && !n && (X.freshSetup = !1), X.wrapMeta = t, X.scopeId = mp(t);
  }
  return X.wrapMeta ? { state: "locked" } : { state: "needs-setup" };
}
function bp(e) {
  const t = sp(e), n = mp(t), r = X.wrapMeta !== null && zn(At(X.wrapMeta), At(t));
  return pv(t), X.freshSetup && !r && (X.freshSetup = !1), X.vmk && !r && bv({ broadcast: !1, reason: "manual-lock" }, { kind: "root-switch", wrapMeta: t }), X.wrapMeta = t, X.scopeId = n, { wrapMeta: t, scopeId: n };
}
function sI() {
  Ht({ broadcast: !1, reason: "unload" }), Zo();
}
const fc = "Avibe Vault", zy = "avibe-vault";
function qi(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function Xt(e) {
  const t = new ArrayBuffer(e.byteLength);
  return new Uint8Array(t).set(e), t;
}
function vv() {
  return Xt(crypto.getRandomValues(new Uint8Array(32)));
}
function kv(e) {
  try {
    return q(e);
  } catch {
    return null;
  }
}
function ul(e, t) {
  if (e instanceof ArrayBuffer || ArrayBuffer.isView(e))
    return Xt(ua(e));
  if (typeof e == "string") {
    const n = kv(e);
    return Xt(n ?? new TextEncoder().encode(e));
  }
  if (Array.isArray(e))
    return Xt(Uint8Array.from(e));
  throw new Error("webauthn bytes are missing");
}
function jl(e) {
  if (typeof e != "object" || e === null || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null)
    throw new Error("invalid webauthn creation options object");
  return e;
}
function cI(e) {
  if (typeof e != "string" || e.length === 0 || e.length > 88 || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(e) || /[+/]/.test(e) && /[-_]/.test(e))
    throw new Error("invalid webauthn user.id encoding");
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = kv(t);
  if (!n || n.byteLength === 0 || n.byteLength > 64)
    throw new Error("webauthn user.id must be 1-64 bytes");
  const r = J(n);
  if (t !== r && t !== r.replace(/=+$/, ""))
    throw new Error("invalid webauthn user.id encoding");
  return Xt(n);
}
function dI(e) {
  const t = ul(e);
  if (t.byteLength === 0 || t.byteLength > 64)
    throw new Error("vault user handle must be 1-64 bytes");
  return t;
}
function md(e) {
  if (Array.isArray(e))
    return e.map((t) => {
      const n = qi(t);
      if (!n || n.type !== "public-key")
        throw new Error("invalid WebAuthn credential descriptor");
      return {
        type: "public-key",
        id: ul(n.id),
        ...Array.isArray(n.transports) ? { transports: n.transports } : {}
      };
    });
}
function Ny(e) {
  return !Array.isArray(e) || e.length === 0 ? [
    { type: "public-key", alg: -7 },
    { type: "public-key", alg: -257 }
  ] : e.map((t) => {
    const n = qi(t);
    if (!n || n.type !== "public-key" || typeof n.alg != "number")
      throw new Error("invalid WebAuthn pubKeyCredParams");
    return { type: "public-key", alg: n.alg };
  });
}
function My(e) {
  return {
    ...qi(e) ?? {},
    residentKey: "required",
    userVerification: "required"
  };
}
function Dy(e) {
  if (e === "none" || e === "indirect" || e === "direct" || e === "enterprise") return e;
}
function Fy(e, t) {
  const n = qi(e) ?? {}, r = qi(n.prf) ?? {};
  return {
    ...n,
    prf: t ? { ...r, eval: { first: Xt(t) } } : r
  };
}
function Ze() {
  return window.location.hostname;
}
function vp(e) {
  const t = e.authzCreationOptions === void 0 ? void 0 : jl(e.authzCreationOptions), n = t && Object.prototype.hasOwnProperty.call(t, "webauthn") ? jl(t.webauthn) : t, r = typeof t?.challenge_id == "string" ? t.challenge_id : void 0, i = qi(n?.rp), o = typeof i?.id == "string" ? i.id : void 0;
  if (o && o !== e.rpId)
    throw new Error("webauthn rp_id does not match sandbox host");
  if (!n)
    return {
      options: {
        rp: { name: fc, id: e.rpId },
        user: {
          id: dI(e.vaultUserHandle),
          name: e.vaultUserHandle || zy,
          displayName: e.displayName || fc
        },
        challenge: vv(),
        pubKeyCredParams: Ny(void 0),
        authenticatorSelection: My(void 0),
        extensions: Fy(void 0, e.prfSalt)
      }
    };
  const a = jl(n.user);
  return {
    options: {
      rp: {
        name: typeof i?.name == "string" ? i.name : fc,
        id: e.rpId
      },
      user: {
        id: cI(a.id),
        name: typeof a.name == "string" ? a.name : e.vaultUserHandle || zy,
        displayName: typeof a.displayName == "string" ? a.displayName : e.displayName || fc
      },
      challenge: ul(n.challenge),
      pubKeyCredParams: Ny(n.pubKeyCredParams),
      authenticatorSelection: My(n.authenticatorSelection),
      extensions: Fy(n.extensions, e.prfSalt),
      ...md(n.excludeCredentials) ? { excludeCredentials: md(n.excludeCredentials) } : {},
      ...typeof n.timeout == "number" ? { timeout: n.timeout } : {},
      ...Dy(n.attestation) ? { attestation: Dy(n.attestation) } : {}
    },
    ...r ? { challengeId: r } : {}
  };
}
function kp(e, t) {
  try {
    const n = q(e), r = q(t);
    return n.byteLength > 0 && te(n, r);
  } catch {
    return !1;
  }
}
function lI(e) {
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
function xv(e, t) {
  const n = e.filter(lI);
  if (n.length === 0) throw new Error("passkey-not-configured");
  if (t !== void 0) {
    const a = n.find(
      (s) => s.credentialId !== void 0 && kp(s.credentialId, t)
    );
    if (!a)
      throw new Error("passkey-preferred-credential-not-found");
    return {
      prfSalt: a.prfSalt,
      allowCredentials: [
        {
          type: "public-key",
          id: Xt(q(a.credentialId))
        }
      ]
    };
  }
  const r = n[0].prfSalt, i = [], o = [];
  for (const a of n) {
    if (!te(a.prfSalt, r) || !a.credentialId) continue;
    const s = q(a.credentialId);
    i.some((c) => te(c, s)) || (i.push(s), o.push({
      type: "public-key",
      id: Xt(s)
    }));
  }
  return {
    prfSalt: r,
    ...o.length > 0 ? { allowCredentials: o } : {}
  };
}
function uI(e, t, n) {
  const r = {
    challenge: Xt(n),
    rpId: t,
    userVerification: "required"
  }, i = e.filter((o) => o.credentialId).map((o) => ({ type: "public-key", id: Xt(q(o.credentialId)) }));
  return i.length > 0 && (r.allowCredentials = i), r;
}
function fI(e, t = Ze()) {
  const n = qi(e);
  if (!n) throw new Error("webauthn assertion options are missing");
  const r = typeof n.rpId == "string" ? n.rpId : typeof n.rp_id == "string" ? n.rp_id : void 0;
  if (r && r !== t)
    throw new Error("webauthn rpId does not match sandbox host");
  return {
    challenge: ul(n.challenge),
    rpId: t,
    userVerification: "required",
    ...md(n.allowCredentials) ? { allowCredentials: md(n.allowCredentials) } : {},
    ...typeof n.timeout == "number" ? { timeout: n.timeout } : {}
  };
}
function xp(e, t) {
  return {
    publicKey: e,
    ...t ? { signal: t } : {}
  };
}
function Sv(e) {
  return {
    id: e.id,
    rawId: J(e.rawId),
    type: e.type
  };
}
function _v(e) {
  const t = e.response, n = typeof t.getTransports == "function" ? t.getTransports() : [];
  return {
    ...Sv(e),
    response: {
      clientDataJSON: J(t.clientDataJSON),
      attestationObject: J(t.attestationObject),
      transports: n
    }
  };
}
function pa(e) {
  const t = e.response;
  return {
    ...Sv(e),
    response: {
      clientDataJSON: J(t.clientDataJSON),
      authenticatorData: J(t.authenticatorData),
      signature: J(t.signature),
      userHandle: t.userHandle ? J(t.userHandle) : null
    }
  };
}
function Av(e) {
  const n = (typeof e?.getClientExtensionResults == "function" ? e.getClientExtensionResults() : void 0)?.prf?.results?.first;
  if (!n) return null;
  const r = ua(n, "passkey PRF output");
  return r.byteLength === 0 ? null : r;
}
function Ev(e) {
  const t = Av(e);
  if (!t) throw new Error("passkey-prf-unavailable");
  return t;
}
const pI = /^[0-9a-f]{64}$/;
function Uc(e, t, n, r) {
  if (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e))
    throw new h("invalid_payload", `${r} must be canonical base64`);
  const i = q(e);
  if (i.byteLength < t || i.byteLength > n || J(i) !== e)
    throw new h("invalid_payload", `${r} length or padding is invalid`);
  return i;
}
function ju(e, t) {
  if (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null)
    throw new h("invalid_payload", `${t} must be a plain object`);
  return e;
}
function bd(e, t) {
  const n = ju(e, "prfProbe"), r = Object.keys(n), i = ["probeSalt", "expectedByCredential"], o = ["probeSalt", "expectedByCredential", "vmkPrfSalt"];
  if (i.some((f) => !Object.hasOwn(n, f)) || r.some((f) => !o.includes(f)))
    throw new h("invalid_payload", "prfProbe has missing or unexpected fields");
  const a = Uc(n.probeSalt, 32, 32, "prfProbe.probeSalt");
  let s;
  n.vmkPrfSalt !== void 0 && (s = Uc(n.vmkPrfSalt, 32, 32, "prfProbe.vmkPrfSalt"));
  let c;
  try {
    c = qb(a, s);
  } catch {
    throw new h("invalid_payload", "prfProbe salt collides with VMK PRF salt");
  } finally {
    a.fill(0), s?.fill(0), c?.fill(0);
  }
  const d = ju(n.expectedByCredential, "prfProbe.expectedByCredential"), l = Object.entries(d);
  if (l.length > 32)
    throw new h("invalid_payload", "prfProbe.expectedByCredential exceeds bound");
  const u = {};
  for (const [f, p] of l) {
    if (Uc(f, 1, 1023, "prfProbe credentialId"), !t.some((y) => kp(y, f)))
      throw new h("invalid_payload", "prfProbe credentialId is not in authorized factors");
    if (typeof p != "string" || !pI.test(p))
      throw new h("invalid_payload", "prfProbe fingerprint must be 64 lowercase hex characters");
    u[f] = p;
  }
  return {
    probeSalt: n.probeSalt,
    expectedByCredential: u,
    ...n.vmkPrfSalt !== void 0 ? { vmkPrfSalt: n.vmkPrfSalt } : {}
  };
}
function Iv(e) {
  return qb(
    q(e.probeSalt),
    e.vmkPrfSalt ? q(e.vmkPrfSalt) : void 0
  );
}
function Pv(e, t, n, r) {
  const i = Tv(e) ?? Gi(t).authFlags;
  if (i?.uv === !1)
    throw new h("passkey_uv_missing", void 0, !1, {
      auth_flags: i,
      factor_match: "matched"
    });
  const o = Object.entries(n.expectedByCredential).find(
    ([c]) => kp(c, t.rawId)
  );
  if (!o)
    return { status: "skipped", credentialId: t.rawId };
  const a = Av(e);
  return a ? { status: pE(o[1], t.rawId, r, a) ? "matched" : "drifted", credentialId: t.rawId } : { status: "unavailable", credentialId: t.rawId };
}
function hI(e) {
  const t = ju(e, "prfProbeResult");
  if (Object.keys(t).length !== 2 || !Object.hasOwn(t, "status") || !Object.hasOwn(t, "credentialId"))
    throw new h("authorization_result_invalid", "prfProbe result shape is invalid");
  const { status: n, credentialId: r } = t;
  if (n !== "matched" && n !== "drifted" && n !== "unavailable" && n !== "skipped")
    throw new h("authorization_result_invalid", "prfProbe status is invalid");
  return Uc(r, 1, 1023, "prfProbeResult.credentialId"), { status: n, credentialId: r };
}
function Cv(e) {
  if (e.byteLength < 33) return;
  const t = e[32];
  return { up: (t & 1) !== 0, uv: (t & 4) !== 0, be: (t & 8) !== 0, bs: (t & 16) !== 0 };
}
function Tv(e) {
  try {
    const t = e.response.authenticatorData;
    return !(t instanceof ArrayBuffer) && !ArrayBuffer.isView(t) ? void 0 : Cv(ua(t));
  } catch {
    return;
  }
}
function Gi(e) {
  const t = e.rawId;
  try {
    const n = e.response.authenticatorData, r = typeof n == "string" ? Cv(q(n)) : void 0;
    return { credentialId: t, ...r ? { authFlags: r, uv: r.uv } : {} };
  } catch {
    return { credentialId: t };
  }
}
async function Yo(e, t, n, r) {
  const i = xv(e, r), o = {
    challenge: vv(),
    rpId: t,
    userVerification: "required",
    extensions: il(i.prfSalt),
    ...i.allowCredentials ? { allowCredentials: i.allowCredentials } : {}
  }, a = await navigator.credentials.get(
    xp(o, n)
  );
  if (!a) throw new Error("passkey-cancelled");
  const s = Ev(a);
  try {
    const c = J(a.rawId), d = Tv(a);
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
async function vd(e, t, n, r, i, o) {
  const a = xv(e, o), s = {
    challenge: Xt(n),
    rpId: t,
    userVerification: "required",
    extensions: il(a.prfSalt),
    ...a.allowCredentials ? { allowCredentials: a.allowCredentials } : {}
  };
  i !== void 0 && (s.timeout = i);
  const c = await navigator.credentials.get(
    xp(s, r)
  );
  if (!c) throw new Error("passkey-cancelled");
  const d = pa(c);
  return {
    prfOutput: Ev(c),
    prfSalt: a.prfSalt,
    ...Gi(d),
    assertion: d
  };
}
async function yI(e, t, n, r) {
  const i = xp(uI(e, t, n), r);
  let o;
  try {
    o = await navigator.credentials.get(i);
  } catch (a) {
    throw new Error(Oo(a) ? "passkey-cancelled" : "passkey-verification-failed");
  }
  if (!o) throw new Error("passkey-cancelled");
}
async function wI(e) {
  const t = await navigator.credentials.get({
    publicKey: fI(e)
  });
  if (!t) throw new Error("passkey-cancelled");
  return pa(t);
}
const gI = /ancestor|not the same as its|cross-?origin|different origin/i;
function Sp(e) {
  return typeof e?.name == "string" ? e.name : "";
}
function mI(e) {
  return e instanceof Error || typeof e?.message == "string" ? e.message : typeof e == "string" ? e : "";
}
function Ov(e) {
  const t = Sp(e);
  return t === "SecurityError" || t === "NotSupportedError" || gI.test(mI(e));
}
function Oo(e) {
  return Sp(e) === "NotAllowedError" && !Ov(e);
}
function Rv(e) {
  return Sp(e) === "InvalidStateError";
}
function _p(e) {
  const { options: t, challengeId: n } = vp(e);
  return navigator.credentials.create({
    publicKey: t
  }).then((i) => {
    if (!i) throw new Error("passkey-cancelled");
    const o = J(i.rawId), a = _v(i), s = e.authzCreationOptions !== void 0;
    return {
      credentialId: o,
      ...s ? { authzRegistration: n ? { challenge_id: n, credential: a } : a } : {}
    };
  });
}
class Hc extends h {
  createdCredentialId;
  constructor(t) {
    super("passkey_prf_unavailable", "passkey-prf-unavailable"), this.name = "PasskeyPrfUnavailableError", t && (this.createdCredentialId = t);
  }
}
class Bv extends h {
  fromInvalidState = !0;
  constructor() {
    super("passkey_same_store_blocked", "a passkey for this vault already exists in this authenticator"), this.name = "PasskeyInvalidStateError";
  }
}
function bI(e) {
  if (typeof e != "object" || e === null) return;
  const t = e.createdCredentialId;
  return typeof t == "string" && t.length > 0 ? t : void 0;
}
function vI(e) {
  return e instanceof Bv || typeof e == "object" && e !== null && e.fromInvalidState === !0 || Rv(e);
}
function kI(e, t) {
  if (!t || t.length === 0) return;
  const n = [...e.excludeCredentials ?? []], r = n.map((i) => ua(i.id, "excludeCredentials.id"));
  for (const i of t)
    !(i instanceof Uint8Array) || i.byteLength === 0 || r.some((o) => te(o, i)) || (r.push(new Uint8Array(i)), n.push({ type: "public-key", id: Xt(i) }));
  n.length > 0 && (e.excludeCredentials = n);
}
async function jy(e) {
  const { options: t, challengeId: n } = vp({
    rpId: e.rpId,
    vaultUserHandle: e.vaultUserHandle,
    displayName: e.displayName,
    authzCreationOptions: e.authzCreationOptions,
    prfSalt: e.prfSalt
  });
  kI(t, e.extraExcludeCredentialIds);
  let r;
  try {
    r = await navigator.credentials.create({
      publicKey: t,
      ...e.abortSignal ? { signal: e.abortSignal } : {}
    });
  } catch (d) {
    throw Rv(d) ? new Bv() : d;
  }
  if (!r) throw new Error("passkey-cancelled");
  const i = J(r.rawId);
  e.onCredentialCreated?.(i);
  const o = _v(r), a = n ? { challenge_id: n, credential: o } : o, s = typeof r.getClientExtensionResults == "function" ? r.getClientExtensionResults() : void 0, c = s?.prf?.results?.first;
  if (c) {
    const d = ua(c, "passkey PRF output");
    if (d.byteLength === 0) throw new Hc(i);
    return { credentialId: i, authzRegistration: a, prfOutput: d, prfSalt: e.prfSalt };
  }
  if (s?.prf?.enabled === !1)
    throw new Hc(i);
  try {
    const d = await Yo([{ credentialId: i, prfSalt: e.prfSalt }], e.rpId, e.abortSignal);
    return { credentialId: i, authzRegistration: a, prfOutput: d.prfOutput, prfSalt: d.prfSalt };
  } catch (d) {
    throw d instanceof Error && d.message === "passkey-prf-unavailable" ? new Hc(i) : (d instanceof Error && (d.createdCredentialId = i), d);
  }
}
const Vu = {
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
let kd = "en";
function xI(e) {
  return e === "zh" ? "zh" : "en";
}
function SI(e) {
  const t = xI(e);
  return t === kd ? !1 : (kd = t, !0);
}
function ha() {
  return kd;
}
function _I(e) {
  return typeof e == "string" && Object.hasOwn(Vu.en, e);
}
function Q(e, t = {}) {
  const n = Vu[kd], r = Vu.en;
  return (n[e] ?? r[e] ?? e).replace(/\{\{(\w+)\}\}/g, (o, a) => String(t[a] ?? ""));
}
function AI(e) {
  return JSON.stringify(e ?? {});
}
function Vy(e) {
  if (!e) return {};
  try {
    const t = JSON.parse(e);
    return typeof t == "object" && t !== null ? t : {};
  } catch {
    return {};
  }
}
function le(e, t, n) {
  e.dataset.i18nKey = t, e.dataset.i18nParams = AI(n), e.textContent = Q(t, n);
}
function Re(e, t) {
  delete e.dataset.i18nKey, delete e.dataset.i18nParams, e.textContent = t;
}
function EI(e = document) {
  e.querySelectorAll("[data-i18n-key]").forEach((t) => {
    const n = t.dataset.i18nKey;
    n && (t.textContent = Q(n, Vy(t.dataset.i18nParams)));
  }), e.querySelectorAll("[data-i18n-placeholder-key]").forEach((t) => {
    const n = t.dataset.i18nPlaceholderKey;
    n && (t.placeholder = Q(n, Vy(t.dataset.i18nPlaceholderParams)));
  });
}
function Kv(e) {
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
  return typeof t == "string" ? Re(a, t) : le(a, t.key, t.params), o.append(a), r.append(i, o), r;
}
function pc(e, t) {
  const n = Hn("p", t);
  return le(n, e), n;
}
function II(e, t) {
  Re(e, "");
  const { target: n } = t, r = Hn("div", "review policy-downgrade-review");
  r.append(n.protection === "standard" ? pc("policyDowngrade.standardWarning", "review-warning") : pc("policyDowngrade.protectedNotice", "review-info"));
  const i = Hn("div", "review-summary");
  i.append(
    Ft("policyDowngrade.setting", { key: "policyDowngrade.settingValue" }, "word"),
    Ft("policyDowngrade.key", n.name),
    Ft("policyDowngrade.tier", { key: n.protection === "standard" ? "policyDowngrade.standard" : "policyDowngrade.protected" }, "word")
  ), n.account !== null && i.append(
    Ft("policyDowngrade.account", n.accountName !== null ? { key: "policyDowngrade.accountNamed", params: { index: n.account, name: n.accountName } } : { key: "policyDowngrade.accountUnnamed", params: { index: n.account } }, "word"),
    Ft("policyDowngrade.appliesTo", { key: "policyDowngrade.appliesToValue" }, "word")
  ), r.append(i, pc("policyDowngrade.onlyPolicy", "confirmation-note"));
  const o = Hn("details", "review-details"), a = Hn("summary", "review-details-toggle");
  le(a, "policyDowngrade.details");
  const s = Hn("div", "review-details-body"), c = [
    ["eth", "policyDowngrade.eth"],
    ["btc_legacy", "policyDowngrade.btcLegacy"],
    ["btc_segwit", "policyDowngrade.btcSegwit"],
    ["btc_taproot", "policyDowngrade.btcTaproot"],
    ["solana", "policyDowngrade.solana"]
  ];
  s.append(pc("policyDowngrade.serverFacts", "confirmation-note"));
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
const $v = {
  sol: { symbol: "SOL", baseUnit: "lamports", decimals: 9 },
  eth: { symbol: "ETH", baseUnit: "wei", decimals: 18 },
  btc: { symbol: "BTC", baseUnit: "sats", decimals: 8 }
}, Ap = /^(?:0|[1-9][0-9]*)$/;
function Uv(e, t) {
  if (t === 0) return e;
  const n = e.padStart(t + 1, "0"), r = n.slice(-t).replace(/0+$/, "");
  return `${n.slice(0, -t)}${r ? `.${r}` : ""}`;
}
function Wy(e, t, n) {
  const { symbol: r, baseUnit: i, decimals: o } = $v[t];
  if (!Ap.test(e) || n === "base") return `${e} ${i}`;
  const a = `${Uv(e, o)} ${r}`;
  return n === "symbol" ? a : `${a} (${e} ${i})`;
}
const PI = 253402300799n;
function CI(e) {
  if (!Ap.test(e) || e.length > 12 || BigInt(e) > PI) return null;
  const t = new Date(Number(e) * 1e3).toISOString(), n = t.slice(17, 19);
  return `${t.slice(0, 10)} ${t.slice(11, 16)}${n === "00" ? "" : `:${n}`} UTC`;
}
const xd = 8, Sd = 6, qy = 28;
function Gy(e, t) {
  if (!t || e.length <= xd + Sd + 2) {
    const r = me("span", "review-mono");
    return Re(r, e), r;
  }
  const n = me("button", "review-mono review-elided");
  return n.type = "button", n.setAttribute("aria-expanded", "false"), n.title = e, Re(n, `${e.slice(0, xd)}…${e.slice(-Sd)}`), n.addEventListener("click", () => {
    n.getAttribute("aria-expanded") !== "true" && (n.setAttribute("aria-expanded", "true"), Re(n, e));
  }), n;
}
function me(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
const TI = "http://www.w3.org/2000/svg";
function hc(e, t) {
  const n = document.createElementNS(TI, e);
  for (const [r, i] of Object.entries(t)) n.setAttribute(r, i);
  return n;
}
function Zy() {
  const e = hc("svg", {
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
    hc("path", { d: "M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" }),
    hc("path", { d: "M12 9v4.5" }),
    hc("path", { d: "M12 17h.01" })
  ), e;
}
function OI(e) {
  if (!e.notes?.length) return null;
  const t = me("span", "review-notes");
  for (const n of e.notes) {
    const r = me("span", "review-note");
    typeof n == "string" ? le(r, n) : le(r, n.key, { count: n.count }), t.append(r);
  }
  return t;
}
function Vl(e, t = "review-label") {
  const n = me(e.heading ? "p" : "span", t), r = {
    ...e.index === void 0 ? {} : { index: e.index },
    ...e.name === void 0 ? {} : { name: e.name }
  };
  return le(n, e.label, Object.keys(r).length > 0 ? r : void 0), n;
}
function RI(e, t) {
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
function yc(e, t = !1) {
  if (e.heading) return Vl(e, "review-subheading");
  const n = me("div", e.raw ? "review-field review-field-raw" : "review-field"), r = OI(e);
  if (e.raw) {
    const c = me("div", "review-raw-head"), d = me("pre", "review-raw");
    return Re(d, e.value), c.append(Vl(e)), r && c.append(r), c.append(RI(d, e.value)), n.append(c, d), n;
  }
  const i = me("div", "review-value"), o = e.decimals !== void 0 && Ap.test(e.value) ? Uv(e.value, e.decimals) : null, a = e.time ? CI(e.value) : null, s = t && e.shownAs ? 0 : e.native ? Wy(e.value, e.native, e.unit).length : o !== null || e.time ? qy + 1 : t && e.elide && e.value.length > xd + Sd + 2 ? xd + Sd + 1 : e.value.length;
  if (t && e.to === void 0 && s + (e.secondary?.length ?? 0) <= qy && n.classList.add("review-field-inline"), t && e.shownAs) {
    const c = me("span", "review-word");
    le(c, e.shownAs), i.append(c);
  } else if (e.native) {
    const c = me("span", "review-mono");
    Re(c, Wy(e.value, e.native, e.unit)), i.append(c);
  } else if (o !== null) {
    const c = me("span", "review-mono");
    Re(c, o);
    const d = me("span", "review-exact");
    le(d, "review.amount.baseUnitsDecimals", { value: e.value, count: e.decimals }), i.append(c, d);
  } else if (e.time) {
    const c = me("span", "review-mono");
    Re(c, a ?? e.value);
    const d = me("span", "review-exact");
    a === null ? le(d, "review.time.noDate") : le(d, "review.time.raw", { value: e.value }), i.append(c, d);
  } else
    i.append(Gy(e.value, t && e.elide === !0));
  if (e.secondary !== void 0) {
    const c = me("span", "review-mono review-secondary");
    Re(c, e.secondary), i.append(c);
  }
  if (e.to !== void 0) {
    const c = me("span", "review-arrow");
    Re(c, "→"), i.append(c, Gy(e.to, t));
  }
  return r && i.append(r), n.append(Vl(e), i), n;
}
function Yy(e, t, n) {
  const r = me("section", "review-group"), i = me("h2", "review-group-title");
  return le(i, e, t === void 0 ? void 0 : { index: t }), r.append(i, ...n), r;
}
function BI(e, t, n = {}) {
  Re(e, "");
  const r = me("div", "review"), i = me("div", "review-heading"), o = me("p", "review-kind");
  if (le(o, t.kind), i.append(o), n.session) {
    const l = me("p", "review-session"), u = me("span", "review-session-label");
    le(u, "context.session");
    const f = me("span", "review-session-value");
    Re(f, n.session), l.append(u, f), i.append(l);
  }
  r.append(i);
  for (const l of t.warnings ?? []) {
    const u = me("p", "review-warning"), f = me("span", "review-warning-text");
    le(f, l), u.append(Zy(), f), r.append(u);
  }
  if (t.undecoded) {
    const l = me("p", "review-notice"), u = me("span", "review-notice-text");
    le(u, "sign.blindNotice"), l.append(Zy(), u), r.append(l);
  }
  const a = me("div", "review-summary");
  a.append(...t.summary.map((l) => yc(l, !0)), yc(t.signer, !0)), r.append(a);
  const s = me("details", "review-details"), c = me("summary", "review-details-toggle");
  le(c, "review.details");
  const d = me("div", "review-details-body");
  t.details.forEach((l, u) => {
    const f = l.fields.map((p) => yc(p));
    d.append(Yy(l.title, l.index, u === 0 ? [yc(t.signer), ...f] : f));
  }), n.rows && d.append(Yy("review.group.request", void 0, [n.rows])), s.append(c, d), r.append(s), e.append(r);
}
function rt(e) {
  throw new Error(`signing review is malformed: ${e}`);
}
function _d(e, t, n) {
  (typeof e != "object" || e === null || Array.isArray(e)) && rt(`${n} must be an object`);
  const r = e;
  for (const i of Object.keys(r)) t.includes(i) || rt(`${n}.${i} is not a review field`);
  return r;
}
function Bi(e, t, n) {
  return (!_I(e) || !e.startsWith(`${t}.`)) && rt(`${n} must be a ${t} translation key`), e;
}
function Wu(e, t) {
  if (e !== void 0)
    return (typeof e != "number" || !Number.isSafeInteger(e) || e < 0) && rt(`${t} must be a non-negative integer`), e;
}
function Oa(e, t) {
  return Array.isArray(e) || rt(`${t} must be a list`), e;
}
const KI = 4096, $I = /^[A-Za-z_][A-Za-z0-9_]{0,63} \([a-z][a-z0-9[\]]{0,31}\)$/;
function Wl(e, t) {
  const n = _d(e, ["label", "index", "name", "value", "native", "unit", "decimals", "time", "to", "secondary", "elide", "shownAs", "notes", "raw", "heading"], t), r = Wu(n.index, `${t}.index`);
  n.name !== void 0 && (typeof n.name != "string" || (n.label === "review.field.typedField" ? n.name.length > KI : !$I.test(n.name))) && rt(`${t}.name is not a valid field name`), typeof n.value != "string" && rt(`${t}.value must be a string`), n.native !== void 0 && !Object.hasOwn($v, n.native) && rt(`${t}.native is not a native currency`), n.unit !== void 0 && (n.native === void 0 || n.unit !== "symbol" && n.unit !== "base") && rt(`${t}.unit is not a unit of its currency`), n.decimals !== void 0 && (typeof n.decimals != "number" || !Number.isInteger(n.decimals) || n.decimals < 0 || n.decimals > 255 || n.native !== void 0) && rt(`${t}.decimals must be an encoded decimal count`), n.time !== void 0 && (n.time !== "unix-seconds" || n.native !== void 0 || n.decimals !== void 0) && rt(`${t}.time is not a time form`), n.to !== void 0 && typeof n.to != "string" && rt(`${t}.to must be a string`), n.secondary !== void 0 && typeof n.secondary != "string" && rt(`${t}.secondary must be a string`), n.elide !== void 0 && typeof n.elide != "boolean" && rt(`${t}.elide must be a boolean`);
  const i = n.shownAs === void 0 ? void 0 : Bi(n.shownAs, "review.value", `${t}.shownAs`);
  n.raw !== void 0 && typeof n.raw != "boolean" && rt(`${t}.raw must be a boolean`), n.heading !== void 0 && typeof n.heading != "boolean" && rt(`${t}.heading must be a boolean`), n.heading && (n.value !== "" || n.native !== void 0 || n.decimals !== void 0 || n.time !== void 0 || n.notes !== void 0 || n.raw !== void 0 || n.to !== void 0 || n.secondary !== void 0 || n.elide !== void 0 || i !== void 0) && rt(`${t} is a heading and cannot carry a value`);
  const o = n.notes === void 0 ? void 0 : Oa(n.notes, `${t}.notes`).map((a, s) => {
    const c = `${t}.notes[${s}]`;
    if (typeof a == "string") return Bi(a, "review.note", c);
    const d = _d(a, ["key", "count"], c), l = Wu(d.count, `${c}.count`);
    return l === void 0 && rt(`${c}.count is required`), { key: Bi(d.key, "review.note", `${c}.key`), count: l };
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
function Hv(e) {
  const t = _d(e, ["kind", "signer", "summary", "undecoded", "warnings", "details"], "review");
  typeof t.undecoded != "boolean" && rt("review.undecoded must be a boolean");
  const n = t.warnings === void 0 ? void 0 : Oa(t.warnings, "review.warnings").map((r, i) => Bi(r, "review.warning", `review.warnings[${i}]`));
  return {
    kind: Bi(t.kind, "review.kind", "review.kind"),
    signer: Wl(t.signer, "review.signer"),
    summary: Oa(t.summary, "review.summary").map((r, i) => Wl(r, `review.summary[${i}]`)),
    undecoded: t.undecoded,
    ...n === void 0 ? {} : { warnings: n },
    details: Oa(t.details, "review.details").map((r, i) => {
      const o = `review.details[${i}]`, a = _d(r, ["title", "index", "fields"], o), s = Wu(a.index, `${o}.index`);
      return {
        title: Bi(a.title, "review.group", `${o}.title`),
        ...s === void 0 ? {} : { index: s },
        fields: Oa(a.fields, `${o}.fields`).map((c, d) => Wl(c, `${o}.fields[${d}]`))
      };
    })
  };
}
function Lv(e, t = {}) {
  return {
    title: "standardReveal.title",
    subtitle: { text: "" },
    confirmLabel: "standardReveal.confirm",
    standardReveal: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function UI(e, t) {
  Re(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  if (r.className = "compact-secret-name", Re(r, t.target.name), n.append(r), t.target.fields.length > 1 || t.target.fields.length === 1 && t.target.fields[0] !== "value") {
    const o = document.createElement("div");
    o.className = "compact-fields";
    for (const a of t.target.fields) {
      const s = document.createElement("span");
      s.className = "compact-field-chip", Re(s, a), o.append(s);
    }
    n.append(o);
  }
  e.append(n);
}
function zv(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgrade: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function HI(e, t) {
  Re(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  r.className = "compact-secret-name", Re(r, t.target.name), n.append(r);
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
const LI = 512, Nv = "avibe-vault-signed-context-replay:v2", zI = "avibe-vault-signed-context-replay:v2", NI = "avibe-vault-signed-context-replay:v2", bn = /* @__PURE__ */ new Map();
let Xy = !1, Ra = null;
function un(e) {
  return typeof e == "object" && e !== null;
}
function lr(e, t) {
  if (typeof e != "string" || e.length === 0) throw new h("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function xa(e, t) {
  if (e !== void 0) {
    if (typeof e != "string") throw new h("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function ql(e, t) {
  if (e !== void 0) {
    if (!Array.isArray(e) || !e.every((n) => typeof n == "string"))
      throw new h("invalid_payload", `${t} must be a string array`);
    return e;
  }
}
function MI(e, t) {
  if (e !== "static" && e !== "keypair") throw new h("invalid_payload", `${t} must be static or keypair`);
  return e;
}
function DI(e) {
  if (e !== "agent-deliver" && e !== "sign" && e !== "reveal")
    throw new h("invalid_payload", "context purpose is invalid");
  return e;
}
function qu(e, t) {
  if (typeof e != "number" || !Number.isSafeInteger(e) || e < 0)
    throw new h("invalid_payload", `${t} must be a non-negative integer`);
  return e;
}
function FI(e, t) {
  if (!Array.isArray(e) || e.length < 16 || e.length > 128 || !e.every((n) => Number.isInteger(n) && n >= 0 && n <= 255))
    throw new h("invalid_payload", `${t} must contain 16..128 byte integers`);
  return e;
}
function Ep(e, t) {
  if (!un(e)) throw new h(t, "agent delivery context.release must be an object");
  return {
    name: lr(e.name, "context.release.name"),
    ttlSecs: qu(e.ttlSecs, "context.release.ttlSecs"),
    approvalNonce: FI(e.approvalNonce, "context.release.approvalNonce"),
    approvalExpiresAtUnix: qu(e.approvalExpiresAtUnix, "context.release.approvalExpiresAtUnix"),
    operationHash: lr(e.operationHash, "context.release.operationHash")
  };
}
function re(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(re).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${re(t[n])}`).join(",")}}`;
}
function Ip(e) {
  const t = un(e) ? e : null;
  if (!t) throw new h("invalid_payload", "context must be an object");
  if (t.v !== 2) throw new h("invalid_payload", "context version must be 2");
  const n = DI(t.purpose);
  lr(t.requestId, "context.requestId"), t.grantId !== void 0 && xa(t.grantId, "context.grantId");
  const r = un(t.display) ? t.display : null;
  if (!r) throw new h("invalid_payload", "context.display must be an object");
  if (!Array.isArray(r.secrets) || r.secrets.length === 0)
    throw new h("invalid_payload", "context.display.secrets must be a non-empty array");
  r.secrets.forEach((c, d) => {
    if (!un(c)) throw new h("invalid_payload", `context.display.secrets[${d}] must be an object`);
    lr(c.name, `context.display.secrets[${d}].name`), MI(c.kind, `context.display.secrets[${d}].kind`);
  }), r.sessionLabel !== void 0 && xa(r.sessionLabel, "context.display.sessionLabel"), r.command !== void 0 && xa(r.command, "context.display.command"), r.egress !== void 0 && xa(r.egress, "context.display.egress");
  const i = r.source;
  if (i !== void 0) {
    if (!un(i)) throw new h("invalid_payload", "context.display.source must be an object");
    i.env !== void 0 && ql(i.env, "context.display.source.env"), i.tags !== void 0 && ql(i.tags, "context.display.source.tags"), i.skills !== void 0 && ql(i.skills, "context.display.source.skills");
  }
  r.grantTtlSeconds !== void 0 && qu(r.grantTtlSeconds, "context.display.grantTtlSeconds");
  const o = un(t.signature) ? t.signature : null;
  if (!o) throw new h("invalid_payload", "context.signature must be an object");
  if (o.alg !== "ed25519") throw new h("invalid_payload", "context signature alg must be ed25519");
  lr(o.keyId, "context.signature.keyId"), lr(o.value, "context.signature.value");
  const a = t.agent;
  if (a !== void 0) {
    if (!un(a)) throw new h("invalid_payload", "context.agent must be an object");
    const c = un(a.publicKey) ? a.publicKey : null;
    if (!c) throw new h("invalid_payload", "context.agent.publicKey must be an object");
    lr(c.public_key, "context.agent.publicKey.public_key"), c.fingerprint !== void 0 && xa(c.fingerprint, "context.agent.publicKey.fingerprint"), lr(a.fingerprint, "context.agent.fingerprint");
  }
  const s = t.release;
  if (n === "agent-deliver") {
    const c = Ep(s, "invalid_payload");
    if (r.grantTtlSeconds === void 0)
      throw new h("invalid_payload", "agent delivery context must display its release TTL");
    if (r.grantTtlSeconds !== c.ttlSecs)
      throw new h("invalid_payload", "signed release TTL does not match display TTL");
  } else if (s !== void 0 && !un(s))
    throw new h("invalid_payload", "context.release must be an object");
  return lr(t.expiresAt, "context.expiresAt"), t;
}
function fl(e) {
  const { signature: t, ...n } = e;
  return re(n);
}
function Pp(e) {
  if (e.context.purpose !== e.expectedPurpose)
    throw new h("invalid_context", `${e.expectedPurpose} context has the wrong purpose`);
  if (!e.context.display.secrets.some(
    (n) => n.name === e.secret.name && n.kind === e.secret.kind
  )) {
    const n = e.secret.kind === "keypair" ? "key" : "secret";
    throw new h("invalid_context", `${e.expectedPurpose} context does not cover the requested ${n}`);
  }
}
function Ad(e) {
  if (e.expectedPurpose && e.context.purpose !== e.expectedPurpose)
    throw new h("invalid_context", "signed context purpose does not match operation");
  const t = e.now ?? Date.now(), n = Date.parse(e.context.expiresAt);
  if (!Number.isFinite(n) || n <= t)
    throw new h("context_expired", "signed context is expired", !0);
  if (!nv({
    rootMetadata: e.rootMetadata,
    keyId: e.context.signature.keyId,
    signature: e.context.signature.value,
    message: fl(e.context)
  })) throw new h("invalid_context_signature", "signed context signature is invalid");
  if (e.context.purpose === "agent-deliver" && Ep(e.context.release, "invalid_context").approvalExpiresAtUnix * 1e3 <= t)
    throw new h("context_expired", "signed release approval is expired", !0);
}
function Cp(e) {
  for (const [t, n] of bn)
    n <= e && bn.delete(t);
}
function jI() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function Xo() {
  return typeof window < "u";
}
function Tp() {
  return new h("context_replay_state_unavailable", "signed context replay state is unavailable", !0);
}
function Mv(e) {
  const t = jI();
  if (!t && e && Xo()) throw Tp();
  return t;
}
function Dv(e, t) {
  const n = /* @__PURE__ */ new Map();
  if (!un(e) || e.version !== 2 || !Array.isArray(e.entries)) return n;
  for (const r of e.entries) {
    if (!Array.isArray(r) || r.length !== 2) continue;
    const [i, o] = r;
    typeof i != "string" || i.length === 0 || typeof o != "number" || !Number.isFinite(o) || o > t && n.set(i, Math.max(n.get(i) ?? 0, o));
  }
  return n;
}
function Op(e = Date.now(), t = !1) {
  Cp(e);
  const n = Mv(t);
  if (n)
    try {
      n.setItem(Nv, JSON.stringify({ version: 2, entries: [...bn] }));
    } catch {
      if (t && Xo()) throw Tp();
    }
}
function Fv(e, t = Date.now(), n = !0) {
  for (const [r, i] of e)
    i > t && bn.set(r, Math.max(bn.get(r) ?? 0, i));
  n && Op(t);
}
function Rp() {
  if (!(Ra || typeof BroadcastChannel > "u"))
    try {
      Ra = new BroadcastChannel(zI), Ra.addEventListener("message", (e) => {
        const t = un(e.data) ? e.data : null;
        !t || t.type !== "signed-context-consumed" || Fv(Dv({ version: 2, entries: t.entries }, Date.now()));
      });
    } catch {
      Ra = null;
    }
}
function VI(e = Date.now()) {
  Xy || (Rp(), jv(e, Xo()), Xy = !0);
}
function jv(e = Date.now(), t = !1) {
  Rp();
  const n = Mv(t);
  if (n)
    try {
      Fv(Dv(JSON.parse(n.getItem(Nv) ?? "null"), e), e, !1), Cp(e);
    } catch {
      if (t && Xo()) throw Tp();
      Op(e);
    }
}
function WI(e) {
  Rp();
  try {
    Ra?.postMessage({ type: "signed-context-consumed", entries: e });
  } catch {
  }
}
function qI() {
  const t = globalThis.navigator?.locks;
  return !t || typeof t != "object" || typeof t.request != "function" ? null : t;
}
async function GI(e) {
  const t = qI();
  if (t) return await t.request(NI, { mode: "exclusive" }, e);
  if (typeof window < "u")
    throw new h("context_replay_lock_unavailable", "signed context replay lock is unavailable", !0);
  return await e();
}
function Vv(e, t) {
  VI(t);
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const i = Date.parse(r.expiresAt);
    if (!Number.isFinite(i) || i <= t)
      throw new h("context_expired", "signed context is expired", !0);
    n.set(r.requestId, Math.max(n.get(r.requestId) ?? 0, i));
  }
  Cp(t);
  for (const r of n.keys())
    if (bn.has(r))
      throw new h("context_replayed", "signed context requestId was already used", !0);
  if (bn.size + n.size > LI)
    throw new h("context_replay_cache_full", "signed context replay cache is full", !0);
  return n;
}
function Jo(e, t = Date.now()) {
  Vv(e, t);
}
async function ps(e, t = Date.now()) {
  const n = [...e];
  await GI(() => {
    jv(t, Xo());
    const r = Vv(n, t), i = /* @__PURE__ */ new Map();
    for (const o of r.keys()) i.set(o, bn.get(o));
    for (const [o, a] of r) bn.set(o, a);
    try {
      Op(t, Xo());
    } catch (o) {
      for (const [a, s] of i)
        s === void 0 ? bn.delete(a) : bn.set(a, s);
      throw o;
    }
    WI([...r]);
  });
}
async function ZI(e, t) {
  if (e.purpose !== "agent-deliver") throw new h("invalid_context", "context is not an agent delivery");
  if (!e.grantId) throw new h("invalid_context", "agent delivery context is missing grantId");
  const n = Ep(e.release, "invalid_context");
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
function YI(e) {
  if (!e.agent) throw new h("invalid_context", "agent delivery context is missing agent key");
  if (e.agent.publicKey.fingerprint && e.agent.publicKey.fingerprint !== e.agent.fingerprint)
    throw new h("invalid_context", "agent public key fingerprint mismatch");
  return { ...e.agent.publicKey, fingerprint: e.agent.fingerprint };
}
async function XI(e) {
  const t = e.map((n) => fl(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(re(t))));
}
function Jy(e) {
  return re(e.display);
}
function Bp(e, t) {
  try {
    const n = Lb(e.context.release?.derivation), r = t.accounts[n.account], i = n.chain === "bitcoin" ? n.address_type : void 0, o = i === "p2pkh" ? r.bitcoin_p2pkh : i === "p2wpkh" ? r.bitcoin_p2wpkh : r[n.chain], a = e.signingContext.kind, s = i === "p2tr" ? e.scheme === "schnorr-secp256k1-bip341-keypath" && a === "bitcoin-taproot-keypath-v1" : e.scheme === "ecdsa-secp256k1-der" && a === (i === "p2pkh" ? "bitcoin-p2pkh-v1" : "bitcoin-p2wpkh-v1");
    if (n.chain === "bitcoin" ? !s : n.chain === "solana" ? e.scheme !== "ed25519" || a !== "solana-transaction-v1" : e.scheme !== "ecdsa-secp256k1-recoverable" || a !== "evm-transaction" && a !== "eip-712-typed-data") throw new Error("protected HD chain/scheme/context mismatch");
    const c = e.context.release?.signingKey;
    if (!c || typeof c != "object" || Array.isArray(c)) throw new Error("missing protected HD signing key binding");
    const d = c;
    if (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || d.public_key !== o || e.context.release?.publicKey !== o || typeof d.envelope_sha256 != "string" || !/^[0-9a-f]{64}$/.test(d.envelope_sha256) || d.envelope_sha256 !== np(e.material.envelope)) throw new Error("protected HD signing identity mismatch");
    return {
      selection: n,
      publicKey: o,
      path: ts(n.chain, n.account, i),
      ...i && i !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: r.bitcoin_p2pkh, p2wpkh: r.bitcoin_p2wpkh, p2tr: r.bitcoin } } : {}
    };
  } catch {
    throw new h("invalid_sign_binding", "protected HD signing requires the exact signed selection/key/envelope binding");
  }
}
async function pl(e, t) {
  if (e.context.kind !== "hd-seed") throw new Error("protected HD custody requires HD metadata");
  const n = await Yt(e.sealed, e.vmk, e.context);
  let r;
  try {
    return r = Nb(n), Oy(r, e.identity.selection, (i) => {
      const o = Y(e.identity.selection.chain === "solana" ? It.getPublicKey(i) : _e.getPublicKey(i, !0));
      if (o !== e.identity.publicKey) throw new h("invalid_sign_binding", "protected HD seed does not match the selected authenticated public key");
      const a = e.identity.selection, s = e.identity.bitcoinReturnKeys;
      if (a.chain === "bitcoin" && a.address_type !== "p2tr") {
        if (!s || s[a.address_type] !== o) throw new h("invalid_sign_binding", "protected HD Bitcoin return identity is missing");
        for (const c of ["p2pkh", "p2wpkh", "p2tr"])
          c !== a.address_type && Oy(r, { chain: "bitcoin", account: a.account, address_type: c }, (d) => {
            if (Y(_e.getPublicKey(d, !0)) !== s[c]) throw new h("invalid_sign_binding", "protected HD seed does not match an authenticated Bitcoin sibling point");
          });
      }
      return t(i);
    });
  } finally {
    n.fill(0), r?.fill(0);
  }
}
async function JI(e) {
  return pl(e, (t) => e.payload.kind === "message" ? yd(t, e.payload.messageHex) : ls(t, e.payload.digest, e.request.scheme));
}
const Qy = "vault-standard-upgrade-key", QI = `avibe:vault:standard-upgrade-key:v1
`, ew = "vault-standard-upgrade-key-verify", eP = "avibe:vault-standard-upgrade:key-proof:v1\0", Ki = 131072, tP = 300 * 1e3, Gu = /^[A-Za-z0-9_-]{1,80}$/, hs = /^[0-9a-f]{64}$/, nP = /^(02|03)[0-9a-f]{64}$/, rP = /^[0-9a-f]{64}$/, iP = /[\u0000-\u001f\u007f]/, Da = /^[A-Za-z_][A-Za-z0-9_]*$/, oP = /^hd:([0-9]|1[0-9]):(evm|btc:p2pkh|btc:p2wpkh|btc:p2tr|solana)$/;
let $e = null;
const Qo = /* @__PURE__ */ new Map();
let ui = 0;
function mi(e) {
  if (!e.controller.signal.aborted) return;
  const t = e.controller.signal.reason;
  throw t instanceof h ? t : new h("authorization_cancelled", "upgrade key session cancelled", !0);
}
function Jt(e, t = "upgrade key session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new h("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    $e === e && ($e = null), Qo.get(e.id) === e && Qo.delete(e.id);
  }
}
function Kp(e = "upgrade key session cancelled") {
  for (const t of [...Qo.values()])
    Jt(t, e);
}
dl((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    let n = !1;
    $e && ($e.unlockingWrapMeta === null || !li($e.unlockingWrapMeta, e.wrapMeta)) && (n = !0, Jt($e, "vault root changed"));
    for (const r of [...Qo.values()])
      (!r.authorized || !li(r.authorized.wrapMeta, e.wrapMeta)) && (n = !0, Jt(r, "vault root changed"));
    n && (ui += 1);
    return;
  }
  ui += 1;
  const t = e.kind === "unload" ? "sandbox unloaded" : "vault locked";
  $e && Jt($e, t), Kp(t);
});
function ee(e) {
  throw new h("standard_upgrade_context_invalid", e);
}
function ut(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && ee(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && ee(`${n} has missing or unknown fields`), r;
}
function Fa(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || iP.test(e)) && ee(`${t} must be a valid nonempty label`), e;
}
function yn(e, t) {
  return (typeof e != "string" || !Gu.test(e)) && ee(`${t} is not a valid ID`), e;
}
function wn(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && ee("noncanonical base64");
  const r = q(e);
  return (r.length < t || r.length > n || J(r) !== e) && ee("base64 length or padding is invalid"), r;
}
function Zu(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function ja(e, t) {
  return (typeof e != "string" || !nP.test(e)) && ee(`${t} must be 66 lowercase hex compressed secp256k1`), _e.utils.isValidPublicKey(qe(e)) || ee(`${t} is not a valid secp256k1 point`), e;
}
function Ed(e, t) {
  return (typeof e != "string" || !rP.test(e)) && ee(`${t} must be 64 lowercase hex ed25519`), It.utils.isValidPublicKey(qe(e), !1) || ee(`${t} is not a valid ed25519 point`), e;
}
function Wv(e) {
  const t = Fa(e, "expiresAt", 32), n = Date.parse(t);
  return (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(t) || !Number.isFinite(n) || new Date(n).toISOString() !== t) && ee("upgrade expiry must be an exact UTC millisecond date"), t;
}
function fr(e, t) {
  const n = t.length;
  e.push(n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255);
  for (let r = 0; r < n; r += 1) e.push(t[r]);
}
function qv(e) {
  const t = new TextEncoder(), n = [];
  return fr(n, t.encode(e.ciphertext)), fr(n, t.encode(e.nonce)), fr(n, t.encode(e.wrap_meta)), Y(se(new Uint8Array(n)));
}
function aP(e) {
  return e === "local:secp256k1:ecdsa" || e === "local:secp256k1:taproot" || e === "local:ed25519" || e === "hd:0:evm" || e === "hd:0:btc:p2pkh" || e === "hd:0:btc:p2wpkh" || e === "hd:0:btc:p2tr" || e === "hd:0:solana" ? !0 : !!/^hd:([1-9]|1[0-9]):(evm|btc:p2tr|solana)$/.exec(e);
}
function sP(e) {
  if (e.mode === "keypair-secp256k1") {
    const n = ii(ja(e.expectedPublicKey, "context.expectedPublicKey"));
    return { eth: n.eth, btc_taproot: n.btc_taproot };
  }
  if (e.mode === "keypair-ed25519")
    return { solana: wd(Ed(e.expectedPublicKey, "context.expectedPublicKey")) };
  (!e.expectedAccounts || e.expectedAccounts.length !== _r) && ee("context.expectedAccounts must have 20 accounts");
  const t = tl(e.expectedAccounts[0]);
  return { eth: t.eth, btc_taproot: t.btc_taproot, solana: t.solana };
}
function Gv(e, t) {
  const n = Ct(e);
  if (q(e.nonce).length !== 12)
    throw new h("upgrade_self_verify_failed", "staged envelope nonce must be 12 bytes");
  const i = q(e.ciphertext);
  if (i.length < 16)
    throw new h("upgrade_self_verify_failed", "staged envelope ciphertext is too short");
  const o = In(t.name, n.recordMetadata);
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
  const a = Qi(n.recordMetadata);
  for (let s = 0; s < _r; s += 1) {
    const c = a.accounts[s], d = t.expectedAccounts[s];
    if (c.evm !== d.evm || c.bitcoin !== d.bitcoin || c.bitcoin_p2pkh !== d.bitcoin_p2pkh || c.bitcoin_p2wpkh !== d.bitcoin_p2wpkh || c.solana !== d.solana)
      throw new h("upgrade_self_verify_failed", `staged envelope HD metadata disagrees at account ${s}`);
  }
  return n;
}
function Gl(e) {
  Gu.test(e.verifyChallengeId) || ee("invalid verifyChallengeId for proof message"), Gu.test(e.secretId) || ee("invalid secretId for proof message"), Da.test(e.name) || ee("invalid secret name for proof message"), hs.test(e.proofNonceHex) || ee("invalid proofNonce for proof message"), hs.test(e.actualEnvelopeSha256Hex) || ee("invalid envelope digest for proof message"), aP(e.slot) || ee("invalid slot for proof message");
  const t = new TextEncoder(), n = t.encode(eP), r = Array.from(n);
  return fr(r, t.encode(e.verifyChallengeId)), fr(r, t.encode(e.secretId)), fr(r, t.encode(e.name)), fr(r, qe(e.proofNonceHex)), fr(r, qe(e.actualEnvelopeSha256Hex)), fr(r, t.encode(e.slot)), new Uint8Array(r);
}
function cP(e, t) {
  if (e === "keypair-secp256k1") return ["local:secp256k1:ecdsa", "local:secp256k1:taproot"];
  if (e === "keypair-ed25519") return ["local:ed25519"];
  const n = t ?? 1;
  (!Number.isInteger(n) || n < 1 || n > _r) && ee("enabledAccountCount must be an integer between 1 and 20");
  const r = ["hd:0:evm", "hd:0:btc:p2pkh", "hd:0:btc:p2wpkh", "hd:0:btc:p2tr", "hd:0:solana"];
  if (n > 1) {
    const i = n - 1;
    r.push(`hd:${i}:evm`, `hd:${i}:btc:p2tr`, `hd:${i}:solana`);
  }
  return r;
}
function dP(e) {
  return QI + re(e);
}
function $p(e) {
  return se(new TextEncoder().encode(dP(e)));
}
function dt(e, t = Date.now(), n = 15e4) {
  const r = Date.parse(e) - t;
  if (Number.isFinite(r) || ee("invalid upgrade expiry"), r <= 0) throw new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (r > n) throw new h("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return r;
}
function Zv(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > Ki) && ee("upgrade key context exceeds its size bound"), on(e);
    const i = ut(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== Qy) && ee("unsupported upgrade key context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && ee("upgrade origin or RP does not match this sandbox");
    const o = Wv(i.expiresAt);
    wn(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !hs.test(i.recipientPublicKeySha256)) && ee("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const a = i.target;
    (!a || typeof a != "object" || Array.isArray(a)) && ee("target must be an object");
    const s = a.mode;
    let c;
    if (s === "keypair-secp256k1") {
      const p = ut(a, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target"), y = yn(p.secretId, "target.secretId"), w = Fa(p.name, "target.name", 256);
      Da.test(w) || ee("target.name must be a valid vault secret name");
      const g = ja(p.expectedPublicKey, "target.expectedPublicKey"), m = ii(g);
      (!m.eth || !m.btc_legacy || !m.btc_segwit || !m.btc_taproot) && ee("derived secp256k1 addresses are incomplete");
      const v = ut(p.addresses, ["eth", "btc_legacy", "btc_segwit", "btc_taproot"], "target.addresses");
      (v.eth !== m.eth || v.btc_legacy !== m.btc_legacy || v.btc_segwit !== m.btc_segwit || v.btc_taproot !== m.btc_taproot) && ee("target.addresses disagree with derived secp256k1 addresses"), c = {
        secretId: y,
        name: w,
        mode: s,
        expectedPublicKey: g,
        addresses: {
          eth: m.eth,
          btc_legacy: m.btc_legacy,
          btc_segwit: m.btc_segwit,
          btc_taproot: m.btc_taproot
        }
      };
    } else if (s === "keypair-ed25519") {
      const p = ut(a, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target"), y = yn(p.secretId, "target.secretId"), w = Fa(p.name, "target.name", 256);
      Da.test(w) || ee("target.name must be a valid vault secret name");
      const g = Ed(p.expectedPublicKey, "target.expectedPublicKey"), m = wd(g);
      ut(p.addresses, ["solana"], "target.addresses").solana !== m && ee("target.addresses.solana disagrees with derived ed25519 address"), c = { secretId: y, name: w, mode: s, expectedPublicKey: g, addresses: { solana: m } };
    } else if (s === "hd-seed") {
      const p = ut(
        a,
        ["secretId", "name", "mode", "enabledAccountCount", "expectedAccount0", "account0Addresses"],
        "target"
      ), y = yn(p.secretId, "target.secretId"), w = Fa(p.name, "target.name", 256);
      Da.test(w) || ee("target.name must be a valid vault secret name"), (typeof p.enabledAccountCount != "number" || !Number.isInteger(p.enabledAccountCount) || p.enabledAccountCount < 1 || p.enabledAccountCount > _r) && ee("target.enabledAccountCount must be an integer 1..20");
      const g = ut(p.expectedAccount0, ["evm", "bitcoin", "solana"], "target.expectedAccount0"), m = ja(g.evm, "target.expectedAccount0.evm"), v = ja(g.bitcoin, "target.expectedAccount0.bitcoin"), x = Ed(g.solana, "target.expectedAccount0.solana"), b = ii(m).eth, k = ii(v).btc_taproot;
      (!b || !k) && ee("derived account-0 addresses are incomplete");
      const K = wd(x), $ = ut(p.account0Addresses, ["eth", "btc_taproot", "solana"], "target.account0Addresses");
      ($.eth !== b || $.btc_taproot !== k || $.solana !== K) && ee("target.account0Addresses disagree with derived account-0 addresses"), c = {
        secretId: y,
        name: w,
        mode: s,
        enabledAccountCount: p.enabledAccountCount,
        expectedAccount0: { evm: m, bitcoin: v, solana: x },
        account0Addresses: { eth: b, btc_taproot: k, solana: K }
      };
    } else
      ee("unsupported upgrade key mode");
    (!Array.isArray(i.factors) || i.factors.length === 0) && ee("upgrade factors must be nonempty");
    const d = /* @__PURE__ */ new Set();
    let l = "";
    const u = i.factors.map((p) => {
      const y = ut(p, ["factorId", "credentialId"], "factor"), w = yn(y.factorId, "factorId");
      wn(y.credentialId, 1, 1023);
      const g = y.credentialId;
      return (w <= l || d.has(g)) && ee("upgrade factors must have unique credentials and sorted unique IDs"), l = w, d.add(g), { factorId: w, credentialId: g };
    }), f = {
      v: 1,
      purpose: Qy,
      challengeId: yn(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: c,
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: u
    };
    return new TextEncoder().encode(re(f)).length > Ki && ee("upgrade key context exceeds its UTF-8 size bound"), dt(f.expiresAt, n), f;
  } catch (r) {
    if (r instanceof h) throw r;
    ee("upgrade key context is not canonical JSON");
  }
}
function lP(e, t, n = Date.now()) {
  const r = ut(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = yn(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new h("invalid_payload", "wrapMeta must be a non-empty string");
  const o = Zv(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function uP(e) {
  const t = ut(e, ["upgradeSessionId", "requestId", "wrapMeta", "blindBox"], "payload"), n = yn(t.upgradeSessionId, "upgradeSessionId"), r = yn(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new h("invalid_payload", "wrapMeta must be a non-empty string");
  const i = ut(t.blindBox, ["scheme", "enc", "ct"], "blindBox");
  if (i.scheme !== Vo)
    throw new h("invalid_payload", "blindBox has unsupported scheme");
  return wn(i.enc, 32, 32), wn(i.ct, 16, 1024), {
    upgradeSessionId: n,
    requestId: r,
    wrapMeta: t.wrapMeta,
    blindBox: { scheme: Vo, enc: i.enc, ct: i.ct }
  };
}
function fP(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new h("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new h("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: yn(t.upgradeSessionId, "upgradeSessionId") };
}
function Yv(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > Ki) && ee("verify payload exceeds size bound"), on(e);
    const i = ut(e, ["context", "stagedEnvelope"], "payload"), o = ut(i.stagedEnvelope, ["ciphertext", "nonce", "wrap_meta"], "stagedEnvelope");
    (typeof o.ciphertext != "string" || o.ciphertext.length === 0 || typeof o.nonce != "string" || o.nonce.length === 0 || typeof o.wrap_meta != "string" || o.wrap_meta.length === 0) && ee("stagedEnvelope fields must be non-empty strings");
    const a = {
      ciphertext: o.ciphertext,
      nonce: o.nonce,
      wrap_meta: o.wrap_meta
    }, s = i.context;
    (!s || typeof s != "object" || Array.isArray(s)) && ee("context must be an object");
    const c = s.mode;
    c !== "keypair-secp256k1" && c !== "keypair-ed25519" && c !== "hd-seed" && ee("unsupported verify key mode");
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
    ], l = c === "hd-seed" ? ["expectedAccounts", "enabledAccountCount"] : ["expectedPublicKey"], u = ut(s, [...d, ...l], "context");
    (u.v !== 1 || u.purpose !== ew) && ee("unsupported verify context version or purpose"), (u.origin !== t.origin || u.rpId !== t.hostname) && ee("verify origin or RP does not match this sandbox");
    const f = yn(u.verifyChallengeId, "context.verifyChallengeId"), p = yn(u.secretId, "context.secretId"), y = Fa(u.name, "context.name", 256);
    Da.test(y) || ee("context.name must be a valid vault secret name"), (typeof u.proofNonce != "string" || !hs.test(u.proofNonce)) && ee("context.proofNonce must be 64 lowercase hex characters"), (typeof u.stagedEnvelopeSha256 != "string" || !hs.test(u.stagedEnvelopeSha256)) && ee("context.stagedEnvelopeSha256 must be 64 lowercase hex characters");
    const w = Wv(u.expiresAt);
    if (dt(w, n, 33e4), qv(a) !== u.stagedEnvelopeSha256)
      throw new h("upgrade_self_verify_failed", "staged envelope digest does not match context");
    let m, v, x;
    c === "keypair-secp256k1" ? m = ja(u.expectedPublicKey, "context.expectedPublicKey") : c === "keypair-ed25519" ? m = Ed(u.expectedPublicKey, "context.expectedPublicKey") : ((typeof u.enabledAccountCount != "number" || !Number.isInteger(u.enabledAccountCount) || u.enabledAccountCount < 1 || u.enabledAccountCount > _r) && ee("context.enabledAccountCount must be an integer 1..20"), x = u.enabledAccountCount, v = Qi({ kind: "hd-seed", profile: jo, accounts: u.expectedAccounts }).accounts);
    const b = cP(c, x), k = u.slots;
    (!Array.isArray(k) || k.length !== b.length || !b.every(($, H) => k[H] === $)) && ee("context.slots do not match the closed verification slot allowlist for this key");
    const K = {
      v: 1,
      purpose: ew,
      verifyChallengeId: f,
      secretId: p,
      name: y,
      mode: c,
      proofNonce: u.proofNonce,
      stagedEnvelopeSha256: u.stagedEnvelopeSha256,
      expiresAt: w,
      rpId: u.rpId,
      origin: u.origin,
      slots: [...b],
      ...m !== void 0 ? { expectedPublicKey: m } : {},
      ...v !== void 0 ? { expectedAccounts: v } : {},
      ...x !== void 0 ? { enabledAccountCount: x } : {}
    };
    return Gv(a, K), {
      context: K,
      stagedEnvelope: a
    };
  } catch (r) {
    if (r instanceof h) throw r;
    ee("verify payload is not canonical JSON");
  }
}
function pP(e) {
  const t = dt(e.expiresAt), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  return {
    challenge: new Uint8Array($p(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(wn(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function Va(e, t) {
  try {
    const n = ut(e, ["id", "rawId", "type", "response"], "assertion"), r = wn(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== Zu(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && ee("assertion does not identify a frozen factor");
    const i = ut(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = wn(i.clientDataJSON, 1, Ki), a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (a.type !== "webauthn.get" || a.challenge !== Zu($p(t)) || a.origin !== t.origin || a.crossOrigin !== void 0 && a.crossOrigin !== !1) && ee("assertion client data does not bind this upgrade key context");
    const s = wn(i.authenticatorData, 37, Ki), c = se(new TextEncoder().encode(t.rpId));
    return ((s[32] & 5) !== 5 || !s.slice(0, 32).every((d, l) => d === c[l])) && ee("assertion RP or UP/UV flags are invalid"), wn(i.signature, 1, Ki), i.userHandle !== null && wn(i.userHandle, 0, Ki), dt(t.expiresAt), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof h && n.code !== "standard_upgrade_context_invalid" ? n : new h("authorization_result_invalid", "invalid standard upgrade key assertion");
  }
}
async function hP(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const c = await navigator.credentials.get({
      publicKey: pP(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!c) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: Va(pa(c), e) };
  }
  const r = n.credentialIds ?? [n.credentialId];
  if (r.some((c) => !e.factors.some((d) => d.credentialId === c)))
    throw new h("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = dt(e.expiresAt), o = Math.min(12e4, Math.floor(i));
  if (o <= 0) throw new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const a = wn(n.prfSalt, 16, 128), s = await vd(
    r.map((c) => ({ credentialId: c, prfSalt: a })),
    e.rpId,
    $p(e),
    t,
    o
  );
  try {
    if (t.aborted) throw t.reason;
    return {
      kind: "standard-upgrade-unlock",
      assertion: Va(s.assertion, e),
      prfOutput: J(s.prfOutput),
      prfSalt: J(s.prfSalt)
    };
  } finally {
    s.prfOutput.fill(0), a.fill(0);
  }
}
function yP() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upgk_${Zu(e)}`;
}
function Ts() {
  ui += 1, $e && Jt($e, "vault locked"), Kp("vault locked");
}
async function wP(e = Date.now()) {
  const t = ++ui;
  $e && Jt($e, "upgrade key session superseded");
  const n = await Qb();
  if (ui !== t)
    throw n.destroy(), new h("upgrade_session_invalid", "sandbox upgrade key session was invalidated during initialization", !0);
  $e && Jt($e, "upgrade key session superseded");
  const r = yP();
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
function Os(e, t = Date.now()) {
  if (!$e || $e.id !== e)
    throw new h("upgrade_session_invalid", "no active sandbox upgrade key session matches this id");
  if (t - $e.createdAt > tP)
    throw ui += 1, Jt($e, "upgrade key session expired"), new h("upgrade_session_expired", "sandbox upgrade key session expired", !0);
  return $e;
}
function gP(e, t = Date.now()) {
  return Os(e, t).controller.signal;
}
async function mP(e, t, n, r = Date.now()) {
  const i = Os(e, r);
  i.unlockingWrapMeta = t;
  try {
    return await n();
  } finally {
    i.unlockingWrapMeta = null;
  }
}
function wc(e, t, n = Date.now()) {
  const r = Os(e, n);
  if (r.authorized !== null)
    throw new h("upgrade_session_used", "this sandbox upgrade key session was already authorized");
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new h(
      "upgrade_recipient_key_mismatch",
      "upgrade key context recipientPublicKeySha256 does not match this sandbox session key"
    );
}
function bP(e, t, n, r = Date.now()) {
  const i = Os(e, r);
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
async function vP(e) {
  const t = Os(e.upgradeSessionId, e.now);
  $e = null, Qo.set(t.id, t);
  try {
    mi(t);
    const n = t.authorized;
    if (!n)
      throw new h("upgrade_session_unauthorized", "sandbox upgrade key session has not been authorized");
    if (!li(e.wrapMeta, n.wrapMeta))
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
        ), mi(t), i.length !== 32 || !_e.utils.isValidSecretKey(i))
          throw new h("upgrade_self_verify_failed", "reboxed secp256k1 key material is invalid");
        const l = Y(_e.getPublicKey(i, !0));
        if (l !== r.expectedPublicKey)
          throw new h("upgrade_self_verify_failed", "reboxed secp256k1 public key mismatch");
        const u = { name: r.name, kind: "keypair", publicKey: l }, f = await Li(i, e.vmk, u);
        mi(t);
        const p = zi(f, e.wrapMeta, u);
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
          throw new h("upgrade_self_verify_failed", "reboxed ed25519 key material has invalid length");
        const l = Y(It.getPublicKey(i));
        if (l !== r.expectedPublicKey)
          throw new h("upgrade_self_verify_failed", "reboxed ed25519 public key mismatch");
        const u = { name: r.name, kind: "keypair", publicKey: l, curve: "ed25519" }, f = await Li(i, e.vmk, u);
        mi(t);
        const p = zi(f, e.wrapMeta, u);
        return { name: r.name, mode: r.mode, envelope: p };
      }
      if (i = await t.keypair.openHdSeedRaw(
        e.blindBox,
        e.requestId,
        r.name,
        r.expectedAccount0
      ), mi(t), i.length !== 64)
        throw new h("upgrade_self_verify_failed", "reboxed HD seed has invalid length");
      const a = ns(i);
      if (a[0].evm !== r.expectedAccount0.evm || a[0].bitcoin !== r.expectedAccount0.bitcoin || a[0].solana !== r.expectedAccount0.solana)
        throw new h("upgrade_self_verify_failed", "reboxed HD seed account-0 public keys mismatch");
      o = jA(i);
      const s = {
        name: r.name,
        kind: "hd-seed",
        hd: { kind: "hd-seed", profile: jo, accounts: a }
      }, c = await Li(o, e.vmk, s);
      mi(t);
      const d = zi(c, e.wrapMeta, s);
      return { name: r.name, mode: r.mode, envelope: d };
    } finally {
      i?.fill(0), o?.fill(0);
    }
  } finally {
    Jt(t, "upgrade key session completed");
  }
}
function Xv(e) {
  if (e === void 0) {
    ui += 1, $e && Jt($e, "upgrade key session cancelled"), Kp("upgrade key session cancelled");
    return;
  }
  const t = $e && $e.id === e ? $e : null, n = Qo.get(e) ?? null;
  !t && !n || (ui += 1, t && Jt(t, "upgrade key session cancelled"), n && n !== t && Jt(n, "upgrade key session cancelled"));
}
function kP(e) {
  const t = oP.exec(e);
  t || ee(`invalid HD verification slot: ${e}`);
  const n = Number(t[1]), r = t[2];
  return r === "evm" ? { derivation: { chain: "evm", account: n }, scheme: "ecdsa-secp256k1-recoverable" } : r === "solana" ? { derivation: { chain: "solana", account: n }, scheme: "ed25519" } : r === "btc:p2pkh" ? { derivation: { chain: "bitcoin", account: n, address_type: "p2pkh" }, scheme: "ecdsa-secp256k1-der" } : r === "btc:p2wpkh" ? { derivation: { chain: "bitcoin", account: n, address_type: "p2wpkh" }, scheme: "ecdsa-secp256k1-der" } : { derivation: { chain: "bitcoin", account: n, address_type: "p2tr" }, scheme: "schnorr-secp256k1-bip341-keypath" };
}
async function xP(e) {
  const { context: t, stagedEnvelope: n, vmk: r, activeWrapMeta: i } = e, o = qv(n);
  if (o !== t.stagedEnvelopeSha256)
    throw new h("upgrade_self_verify_failed", "staged envelope digest mismatch");
  const a = Gv(n, t);
  if (!li(a.vmkWrapMeta, i))
    throw new h("upgrade_root_mismatch", "staged envelope root disagrees with freshly unlocked Passkey root");
  const s = In(t.name, a.recordMetadata);
  if (t.mode === "keypair-secp256k1") {
    const p = await Yt(a.sealed, r, s);
    try {
      if (p.length !== 32 || !_e.utils.isValidSecretKey(p))
        throw new h("upgrade_self_verify_failed", "reopened secp256k1 scalar is invalid");
      if (Y(_e.getPublicKey(p, !0)) !== t.expectedPublicKey)
        throw new h("upgrade_self_verify_failed", "reopened secp256k1 public key disagrees with stored key");
      const w = {};
      for (const g of t.slots) {
        g !== "local:secp256k1:ecdsa" && g !== "local:secp256k1:taproot" && ee(`unsupported secp256k1 verification slot ${g}`);
        const m = Gl({
          verifyChallengeId: t.verifyChallengeId,
          secretId: t.secretId,
          name: t.name,
          proofNonceHex: t.proofNonce,
          actualEnvelopeSha256Hex: o,
          slot: g
        }), v = Y(se(m)), x = g === "local:secp256k1:ecdsa" ? "ecdsa-secp256k1-recoverable" : "schnorr-secp256k1-bip341-keypath";
        w[g] = ls(p, v, x);
      }
      return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: w };
    } finally {
      p.fill(0);
    }
  }
  if (t.mode === "keypair-ed25519") {
    const p = await Yt(a.sealed, r, s);
    try {
      if (p.length !== 32)
        throw new h("upgrade_self_verify_failed", "reopened ed25519 seed has invalid length");
      if (Y(It.getPublicKey(p)) !== t.expectedPublicKey)
        throw new h("upgrade_self_verify_failed", "reopened ed25519 public key disagrees with stored key");
      const w = {};
      for (const g of t.slots) {
        g !== "local:ed25519" && ee(`unsupported ed25519 verification slot ${g}`);
        const m = Gl({
          verifyChallengeId: t.verifyChallengeId,
          secretId: t.secretId,
          name: t.name,
          proofNonceHex: t.proofNonce,
          actualEnvelopeSha256Hex: o,
          slot: g
        });
        w[g] = yd(p, Y(m));
      }
      return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: w };
    } finally {
      p.fill(0);
    }
  }
  const c = t.expectedAccounts;
  if (!c)
    throw new h("upgrade_self_verify_failed", "staged envelope metadata is not an HD wallet");
  const d = Qi(a.recordMetadata), l = await Yt(a.sealed, r, s);
  let u;
  try {
    u = Nb(l);
    const p = ns(u);
    for (let y = 0; y < _r; y += 1) {
      const w = p[y], g = d.accounts[y], m = c[y];
      if (w.evm !== g.evm || w.bitcoin !== g.bitcoin || w.bitcoin_p2pkh !== g.bitcoin_p2pkh || w.bitcoin_p2wpkh !== g.bitcoin_p2wpkh || w.solana !== g.solana || w.evm !== m.evm || w.bitcoin !== m.bitcoin || w.bitcoin_p2pkh !== m.bitcoin_p2pkh || w.bitcoin_p2wpkh !== m.bitcoin_p2wpkh || w.solana !== m.solana)
        throw new h("upgrade_self_verify_failed", `reopened HD seed disagrees at account ${y}`);
    }
  } finally {
    l.fill(0), u?.fill(0);
  }
  np(n);
  const f = {};
  for (const p of t.slots) {
    const { derivation: y, scheme: w } = kP(p), g = d.accounts[y.account], m = y.chain === "bitcoin" ? y.address_type : void 0, v = m === "p2pkh" ? g.bitcoin_p2pkh : m === "p2wpkh" ? g.bitcoin_p2wpkh : g[y.chain], x = {
      selection: y,
      publicKey: v,
      path: ts(y.chain, y.account, m),
      ...m && m !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: g.bitcoin_p2pkh, p2wpkh: g.bitcoin_p2wpkh, p2tr: g.bitcoin } } : {}
    }, b = Gl({
      verifyChallengeId: t.verifyChallengeId,
      secretId: t.secretId,
      name: t.name,
      proofNonceHex: t.proofNonce,
      actualEnvelopeSha256Hex: o,
      slot: p
    });
    f[p] = await pl(
      { sealed: a.sealed, vmk: r, context: s, identity: x },
      (k) => w === "ed25519" ? yd(k, Y(b)) : ls(k, Y(se(b)), w)
    );
  }
  return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: f };
}
function SP(e) {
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
function _P(e) {
  return {
    name: e.name,
    mode: e.mode,
    ...e.enabledAccountCount !== void 0 ? { enabledAccountCount: e.enabledAccountCount } : {},
    addresses: sP(e)
  };
}
function Jv(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgradeKey: SP(e),
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function Qv(e, t = {}) {
  return {
    title: "standardUpgradeKey.verifyTitle",
    subtitle: "standardUpgradeKey.verifySubtitle",
    confirmLabel: "standardUpgradeKey.verifyConfirm",
    standardUpgradeKey: _P(e),
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function Zl(e, t, n) {
  const r = document.createElement("div");
  r.className = "compact-address-row";
  const i = document.createElement("span");
  i.className = "compact-address-label", Re(i, t);
  const o = document.createElement("span");
  o.className = "compact-address-value", Re(o, n), r.append(i, o), e.append(r);
}
function AP(e, t) {
  Re(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  r.className = "compact-secret-name", Re(r, t.name), n.append(r);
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
  a.className = "compact-address-list", t.addresses.eth && Zl(a, "ETH", t.addresses.eth), t.addresses.btc_taproot && Zl(a, "BTC", t.addresses.btc_taproot), t.addresses.solana && Zl(a, "SOL", t.addresses.solana), n.append(a), e.append(n);
}
const ys = "苹果「密码」", ws = "Apple Passwords";
function fi(e, t) {
  if (e !== void 0) {
    if (e === null || e === "unknown") return null;
    switch (e) {
      case "apple_passwords":
        return t === "zh" ? ys : ws;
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
function ea(e) {
  return typeof e != "string" || e.length === 0 ? !1 : Number.isFinite(Date.parse(e));
}
function EP(e, t) {
  return !ea(e) || !ea(t) ? !1 : new Date(e).toDateString() === new Date(t).toDateString();
}
function Yu(e, t, n = Date.now()) {
  const r = new Date(e), i = n - r.getTime() > 365 * 864e5, o = t === "zh" ? "zh-CN" : "en-US", a = new Intl.DateTimeFormat(o, {
    month: "long",
    day: "numeric",
    ...i ? { year: "numeric" } : {}
  }).format(r);
  return t === "zh" ? a.replace(/\d+/g, " $& ").trim() : a;
}
function Id(e, t) {
  const n = t === "zh" ? "zh-CN" : "en-US";
  return new Intl.DateTimeFormat(n, { hour: "numeric", minute: "2-digit" }).format(new Date(e));
}
function Pd(e, t, n) {
  if (!t) return !1;
  const r = fi(e.providerId, n), i = fi(t.providerId, n);
  return r || i || !ea(e.createdAt) || !ea(t.createdAt) ? !1 : EP(e.createdAt, t.createdAt);
}
const IP = /^(?=[A-Za-z0-9])/, PP = /(?<=[A-Za-z0-9])$/;
function ta(e) {
  return e.replace(IP, " ").replace(PP, " ");
}
function Cd(e, t) {
  if (!e || e.providerId === void 0)
    return t === "zh" ? ys : ws;
  const n = fi(e.providerId, t);
  return n ? t === "zh" ? ta(n) : n : null;
}
function Lc(e) {
  return !e || e.providerId === void 0 || e.providerId === "apple_passwords";
}
function e0(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "现有通行密钥" : "your existing passkey";
  const i = fi(e.providerId, t);
  if (i) return i;
  if (!ea(e.createdAt))
    return t === "zh" ? "现有通行密钥" : "your existing passkey";
  const o = Yu(e.createdAt, t, r);
  return t === "zh" ? `${Pd(e, n, t) ? `${o} ${Id(e.createdAt, t)} ` : o}建的通行密钥` : Pd(e, n, t) ? `passkey created ${o} at ${Id(e.createdAt, t)}` : `passkey created ${o}`;
}
function t0(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "另一把通行密钥" : "the other passkey";
  const i = fi(e.providerId, t);
  if (i) return t === "zh" ? ta(i) : i;
  const o = e0(e, t, n, r);
  return t === "zh" ? `「${o}」` : `the ${o}`;
}
function tw(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "旧通行密钥" : "the old passkey";
  const i = fi(e.providerId, t);
  return i ? t === "zh" ? `存在${ta(i)}里的那把` : `the passkey in ${i}` : t0(e, t, n, r);
}
function Up(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "另一把" : "the other passkey";
  const i = fi(e.providerId, t);
  return i ? t === "zh" ? ta(i) : i : ea(e.createdAt) ? t === "zh" ? Pd(e, n, t) ? ` ${Id(e.createdAt, t)} 那把` : ta(`${Yu(e.createdAt, t, r)}那把`) : Pd(e, n, t) ? `the ${Id(e.createdAt, t)} passkey` : `the ${Yu(e.createdAt, t, r)} passkey` : t === "zh" ? "另一把" : "the other passkey";
}
function na(e, t) {
  return Ce(`${Q("passkeyTwoKeys.step", { step: e })} · ${t}`);
}
function n0(e, t = {}) {
  if (e.mode === "add") {
    const n = t.uiContext?.firstKey ?? (t.existingProviderId !== void 0 ? { providerId: t.existingProviderId === null ? void 0 : t.existingProviderId } : void 0);
    return {
      title: "passkeyTwoKeys.addTitle",
      subtitle: na(1, e.vaultHost),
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
    const n = ha(), r = t.twoKey ?? !!t.uiContext?.otherKey, i = t.uiContext?.targetKey, o = r ? t.uiContext?.otherKey ?? (t.existingProviderId !== void 0 ? { providerId: t.existingProviderId === null ? void 0 : t.existingProviderId } : void 0) : null, a = r ? Fe("passkeyTwoKeys.replaceStep1ConfirmTwo", {
      otherShort: Up(o ?? void 0, n, i)
    }) : "passkeyTwoKeys.replaceStep1ConfirmOne";
    return {
      title: "passkeyTwoKeys.replaceTitle",
      subtitle: na(1, e.vaultHost),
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
function Xu(e, t = {}) {
  if (t.mode === "add") {
    const n = t.uiContext?.firstKey ?? (t.existingProviderId !== void 0 ? { providerId: t.existingProviderId === null ? void 0 : t.existingProviderId } : void 0), r = t.refusal === "legacy-apple-unconfirmed" && t.confirmAttemptId !== void 0;
    return {
      title: "passkeyTwoKeys.addStep2Title",
      subtitle: na(2, e),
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
      subtitle: na(2, e),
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
function CP(e, t = {}) {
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
function r0(e, t = {}) {
  return e.mode === "add" ? {
    title: "passkeyTwoKeys.addStep3Title",
    subtitle: na(3, e.vaultHost),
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
    subtitle: na(3, e.vaultHost),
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
function nw(e) {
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
function i0(e) {
  const t = ha(), n = e.failedKey.label && e.failedKey.label.length > 0 ? e.failedKey.label : e0(e.failedKey, t, e.otherKey), r = e.otherKey.label && e.otherKey.label.length > 0 ? t === "zh" ? ta(e.otherKey.label) : e.otherKey.label : Up(e.otherKey, t, e.failedKey);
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
function o0(e) {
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
function TP() {
  return {
    title: "passkeyRotate.tap2Title",
    subtitle: "passkeyRotate.tap2Step",
    status: "passkeyRotate.tap2Waiting"
  };
}
function gc(e, t, n) {
  const r = document.createElement("div");
  r.className = "compact-fact-row";
  const i = document.createElement("dt");
  i.className = "compact-fact-label", le(i, t);
  const o = document.createElement("dd");
  o.className = "raw" in n && n.mono ? "compact-fact-value compact-fact-mono" : "compact-fact-value", "raw" in n ? Re(o, n.raw) : le(o, n.key, n.params), r.append(i, o), e.append(r);
}
function Ke(e, t) {
  const n = document.createElement("p");
  return t && (n.className = t), "raw" in e ? Re(n, e.raw) : le(n, e.key, e.params), n;
}
function rw(e, t) {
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
function iw(e, t, n) {
  const r = ha(), i = Cd(t, r);
  if (Lc(t)) {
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
function ow(e, t, n) {
  const r = ha(), i = Cd(n.stays, r), o = document.createElement("p");
  if (o.className = "pk-two-alert", o.setAttribute("role", "alert"), t === "held") {
    le(o, "passkeyTwoKeys.refusedHeld"), e.append(o);
    return;
  }
  if (t === "unsupported") {
    le(o, "passkeyTwoKeys.refusedUnsupported"), e.append(o), e.append(Ke({ key: "passkeyTwoKeys.refusedUnsupportedAside" }, "pk-two-aside"));
    return;
  }
  if (t === "legacy-apple-unconfirmed") {
    const s = r === "zh" ? ys : ws;
    le(
      o,
      n.mode === "add" ? "passkeyTwoKeys.legacyAppleErrorAdd" : "passkeyTwoKeys.legacyAppleErrorReplace"
    ), e.append(o), e.append(Ke({ key: "passkeyTwoKeys.refusedLeftBehind", params: { place: s } }, "pk-two-aside"));
    return;
  }
  const a = i ?? (r === "zh" ? ys : ws);
  le(
    o,
    n.mode === "add" ? "passkeyTwoKeys.refusedSamePlaceAdd" : "passkeyTwoKeys.refusedSamePlaceReplace",
    { taken: a }
  ), e.append(o), e.append(
    Ke({ key: "passkeyTwoKeys.refusedLeftBehind", params: { place: a.trimStart() } }, "pk-two-aside")
  );
}
function aw(e, t) {
  const n = document.createElement("div");
  n.className = "pk-two-busy", n.setAttribute("role", "status");
  const r = document.createElement("span");
  r.className = "pk-two-spinner", r.setAttribute("aria-hidden", "true");
  const i = document.createElement("span");
  le(i, t), n.append(r, i), e.append(n);
}
function vo(e, t) {
  if (Re(e, ""), t.stage === "authorize" || t.stage === "create" || t.stage === "verify") {
    const i = document.createElement("dl");
    i.className = "compact-facts", gc(i, "passkeyRotate.vault", { raw: t.vaultHost, mono: !0 }), t.stage === "authorize" ? gc(i, "passkeyRotate.tap1ProtectedItems", {
      key: t.protectedCount === 1 ? "passkeyRotate.tap1ProtectedCountOne" : "passkeyRotate.tap1ProtectedCountMany",
      params: { count: t.protectedCount }
    }) : t.stage === "create" ? gc(i, "passkeyRotate.tap2OldPasskey", {
      key: "passkeyRotate.tap2OldPasskeyValue"
    }) : gc(i, "passkeyRotate.tap3AfterVerify", {
      key: "passkeyRotate.tap3AfterVerifyValue"
    }), e.append(i);
    return;
  }
  const n = document.createElement("div");
  n.className = "pk-two-body";
  const r = ha();
  if (t.stage === "two-keys-add-step1") {
    n.append(Ke({ key: "passkeyTwoKeys.addStep1Body" }));
    const i = Cd(t.firstKey, r), o = Lc(t.firstKey);
    if (i) {
      const a = o ? r === "zh" ? " 1Password " : "1Password" : r === "zh" ? ys : ws;
      n.append(Ke({ key: "passkeyTwoKeys.addStep1Separate", params: { suggested: a, taken: i } }));
    } else
      n.append(Ke({ key: "passkeyTwoKeys.addStep1SeparateUnknown" }));
    o && rw(n, t.placesOpen), e.append(n);
    return;
  }
  if (t.stage === "two-keys-add-step2") {
    iw(n, t.firstKey, t.phone), Lc(t.firstKey) && rw(n, t.placesOpen), t.refusal && ow(n, t.refusal, { mode: "add", stays: t.firstKey }), e.append(n);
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
    const i = tw(t.targetKey, r, t.otherKey);
    if (n.append(Ke({ key: "passkeyTwoKeys.replaceStep1Lead", params: { oldKey: i } }, "pk-two-lead")), t.twoKey) {
      const o = Up(t.otherKey ?? void 0, r, t.targetKey).trim();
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
      const i = Cd(t.otherKey ?? void 0, r);
      i && !Lc(t.otherKey ?? void 0) ? n.append(Ke({ key: "passkeyTwoKeys.replaceStep2OtherWhere", params: { taken: i } })) : iw(n, t.otherKey ?? void 0, t.phone);
    }
    t.refusal && ow(n, t.refusal, { mode: "replace", stays: t.otherKey ?? void 0 }), e.append(n);
    return;
  }
  if (t.stage === "two-keys-revoke") {
    const i = tw(t.targetKey, r, t.otherKey), o = t0(t.otherKey, r, t.targetKey);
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
    aw(n, "passkeyTwoKeys.preparingBusy"), e.append(n);
    return;
  }
  if (t.stage === "two-keys-reencrypting") {
    aw(n, "passkeyTwoKeys.reencryptingBusy"), e.append(n);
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
let Hp = null, Lp = 0;
function OP(e) {
  Hp = e;
}
function mt() {
  return Date.now() < Lp;
}
function RP() {
  Lp = Date.now() + 150, Hp?.("ui.show");
}
function BP() {
  Lp = 0, Hp?.("ui.hide");
}
function KP() {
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
function a0(e) {
  e.querySelectorAll(".dynamic").forEach((t) => t.remove());
}
function Ce(e) {
  return { text: e };
}
function Fe(e, t) {
  return { key: e, params: t };
}
function ne(e, t) {
  if (typeof t == "string") {
    le(e, t);
    return;
  }
  if ("text" in t) {
    Re(e, t.text);
    return;
  }
  le(e, t.key, t.params);
}
function fn(e, t, n) {
  const r = KP();
  return document.body.classList.add("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm"), RP(), r.card.classList.remove("confirm-card"), r.card.classList.remove("compact-card"), ne(r.title, e), ne(r.subtitle, t), n ? ne(r.body, n) : Re(r.body, ""), a0(r.card), r;
}
function hl() {
  document.body.classList.remove("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm");
  const e = document.getElementById("page")?.querySelector(".card");
  e && (e.classList.remove("confirm-card"), e.classList.remove("compact-card"), a0(e)), BP();
}
function fe(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic"), (e.querySelector(".card-scroll") ?? e).append(t);
}
function sw(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic");
  const n = e.querySelector(".card-footer");
  if (!n) throw new Error("sandbox confirmation footer is unavailable");
  n.append(t);
}
function $P(e) {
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
function s0(e) {
  const t = document.createElement("div");
  t.className = "confirmation-details";
  for (const n of e.rows) {
    const r = document.createElement("div");
    r.className = "detail-row";
    const i = document.createElement("span");
    i.className = "detail-label", ne(i, n.label), r.append(i, $P(n)), t.append(r);
  }
  return t;
}
function UP(e, t, n) {
  if (Re(e, ""), e.append(s0(t)), n) {
    const r = document.createElement("p");
    r.className = "confirmation-note", ne(r, n), e.append(r);
  }
}
function vt(e) {
  const t = document.createElement("button");
  return t.type = "button", t.className = "action dynamic", ne(t, e), t;
}
function Td(e = Ce("")) {
  const t = document.createElement("p");
  return t.className = "setup-status dynamic", ne(t, e), t;
}
let mc = null;
const Ju = /* @__PURE__ */ new Set();
function HP(e) {
  return Ju.add(e), () => Ju.delete(e);
}
function c0() {
  return new Error("operation-superseded");
}
function LP(e) {
  const t = e.reason;
  return t instanceof Error ? t : c0();
}
function xt(e, t = {}) {
  for (const r of Ju) r(t);
  mc?.abort(c0());
  const n = new AbortController();
  return mc = n, Promise.resolve().then(() => e(n.signal)).finally(() => {
    mc === n && (mc = null);
  });
}
function We(e, t, n, r) {
  const i = fn(e.title, e.subtitle, e.review ? void 0 : e.body);
  document.body.classList.add("confirming"), i.card.classList.add("confirm-card"), e.compact && (document.body.classList.add("compact-confirm"), i.card.classList.add("compact-card")), e.standardReveal ? UI(i.body, e.standardReveal) : e.standardUpgrade ? HI(i.body, e.standardUpgrade) : e.standardUpgradeKey ? AP(i.body, e.standardUpgradeKey) : e.passkeyRotate ? vo(i.body, e.passkeyRotate) : e.policyDowngrade ? II(i.body, e.policyDowngrade) : e.review ? BI(i.body, e.review, {
    session: e.reviewSession,
    rows: e.details && s0(e.details)
  }) : e.details && UP(i.body, e.details, e.body);
  const o = vt(e.confirmLabel), a = e.hideCancel ? null : vt("common.cancel");
  return a && (a.classList.add("secondary"), sw(i.card, a)), sw(i.card, o), o.disabled = !0, new Promise((s, c) => {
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
      y(() => c(LP(t)));
    }, p = (w) => {
      w.key === "Escape" && y(() => c(new Error("operation-cancelled")));
    }, y = (w) => {
      d || (d = !0, clearTimeout(u), l?.dispose(), t.removeEventListener("abort", f), e.hideCancel && typeof window < "u" && typeof window.removeEventListener == "function" && window.removeEventListener("keydown", p), hl(), w());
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
function Od(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function zP(e) {
  return new Promise((t, n) => {
    const r = () => n(Od(e));
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function Yl(e) {
  if (e?.aborted) throw Od(e);
}
async function Qu(e) {
  const t = bp(e.wrapMeta), n = yr(t.wrapMeta);
  let r;
  try {
    const i = await Promise.race([
      Yo(n, e.currentRpId, e.abortSignal, e.preferredCredentialId).then(
        (o) => {
          if (e.abortSignal?.aborted)
            throw o.prfOutput.fill(0), Od(e.abortSignal);
          return o;
        },
        (o) => {
          throw e.abortSignal?.aborted ? Od(e.abortSignal) : o;
        }
      ),
      ...e.abortSignal ? [zP(e.abortSignal)] : []
    ]);
    return r = i.prfOutput, await Rs({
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
async function Rs(e) {
  const t = bp(e.wrapMeta);
  let n;
  try {
    Yl(e.abortSignal);
    const r = await al(t.wrapMeta, {
      kind: "passkey",
      prfOutput: e.assertion.prfOutput,
      prfSalt: e.assertion.prfSalt,
      ...e.assertion.credentialId ? { credentialId: e.assertion.credentialId } : {},
      ...e.assertion.uv !== void 0 ? { uv: e.assertion.uv } : {},
      ...e.assertion.authFlags ? { authFlags: e.assertion.authFlags } : {}
    });
    n = r.vmk, Yl(e.abortSignal);
    const { rootSha256: i, rootUnlockProof: o } = await hE(n, t.wrapMeta);
    Yl(e.abortSignal);
    const a = mv({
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
function NP(e) {
  if (typeof e != "object" || e === null)
    throw new h("invalid_payload", "request payload must be an object");
  return e;
}
function MP(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new h("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function cw(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new h("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function DP(e) {
  const t = NP(e), n = t.kind === "keypair" ? "keypair" : t.kind === "static" ? "static" : null;
  if (!n) throw new h("invalid_payload", "kind must be static or keypair");
  const r = cw(t.name, "name");
  if (t.rootMetadata !== void 0) throw new h("invalid_payload", "seal cannot set vault root metadata");
  const i = MP(t.wrapMeta, "wrapMeta");
  if (n === "static") {
    if (t.curve !== void 0) throw new h("invalid_payload", "static seal cannot carry a curve");
    if (t.inputMode !== "parent-value")
      throw new h("invalid_payload", "static seal inputMode must be parent-value");
    return {
      name: r,
      kind: "static",
      inputMode: "parent-value",
      value: cw(t.value, "value"),
      wrapMeta: i
    };
  }
  if (t.inputMode !== void 0)
    throw new h("invalid_payload", "keypair seal is generate-only and does not accept inputMode");
  if (t.value !== void 0)
    throw new h("invalid_payload", "keypair seal cannot accept parent-provided private key material");
  let o;
  try {
    o = Ar(t.curve);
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
const FP = "1.2.3";
let an = class ef extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof ef ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof ef && n.cause.docsPath || n.docsPath, o = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...i ? [`Docs: https://abitype.dev${i}`] : [],
      ...r ? [`Details: ${r}`] : [],
      `Version: abitype@${FP}`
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
const d0 = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, l0 = /^u?int(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/, u0 = /^\(.+?\).*?$/, dw = /^tuple(?<array>(\[(\d*)\])*)$/;
function tf(e) {
  let t = e.type;
  if (dw.test(e.type) && "components" in e) {
    t = "(";
    const n = e.components.length;
    for (let i = 0; i < n; i++) {
      const o = e.components[i];
      t += tf(o), i < n - 1 && (t += ", ");
    }
    const r = Er(dw, e.type);
    return t += `)${r?.array || ""}`, tf({
      ...e,
      type: t
    });
  }
  return "indexed" in e && e.indexed && (t = `${t} indexed`), e.name ? `${t} ${e.name}` : t;
}
function Sa(e) {
  let t = "";
  const n = e.length;
  for (let r = 0; r < n; r++) {
    const i = e[r];
    t += tf(i), r !== n - 1 && (t += ", ");
  }
  return t;
}
function jP(e) {
  return e.type === "function" ? `function ${e.name}(${Sa(e.inputs)})${e.stateMutability && e.stateMutability !== "nonpayable" ? ` ${e.stateMutability}` : ""}${e.outputs?.length ? ` returns (${Sa(e.outputs)})` : ""}` : e.type === "event" ? `event ${e.name}(${Sa(e.inputs)})` : e.type === "error" ? `error ${e.name}(${Sa(e.inputs)})` : e.type === "constructor" ? `constructor(${Sa(e.inputs)})${e.stateMutability === "payable" ? " payable" : ""}` : e.type === "fallback" ? `fallback() external${e.stateMutability === "payable" ? " payable" : ""}` : "receive() external payable";
}
const f0 = /^error (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function VP(e) {
  return f0.test(e);
}
function WP(e) {
  return Er(f0, e);
}
const p0 = /^event (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function qP(e) {
  return p0.test(e);
}
function GP(e) {
  return Er(p0, e);
}
const h0 = /^function (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)(?: (?<scope>external|public{1}))?(?: (?<stateMutability>pure|view|nonpayable|payable{1}))?(?: returns\s?\((?<returns>.*?)\))?$/;
function ZP(e) {
  return h0.test(e);
}
function YP(e) {
  return Er(h0, e);
}
const y0 = /^struct (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*) \{(?<properties>.*?)\}$/;
function w0(e) {
  return y0.test(e);
}
function XP(e) {
  return Er(y0, e);
}
const g0 = /^constructor\((?<parameters>.*?)\)(?:\s(?<stateMutability>payable{1}))?$/;
function JP(e) {
  return g0.test(e);
}
function QP(e) {
  return Er(g0, e);
}
const m0 = /^fallback\(\) external(?:\s(?<stateMutability>payable{1}))?$/;
function eC(e) {
  return m0.test(e);
}
function tC(e) {
  return Er(m0, e);
}
const nC = /^receive\(\) external payable$/;
function rC(e) {
  return nC.test(e);
}
const iC = /* @__PURE__ */ new Set(["indexed"]), nf = /* @__PURE__ */ new Set([
  "calldata",
  "memory",
  "storage"
]);
class oC extends an {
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
class aC extends an {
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
class sC extends an {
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
class cC extends an {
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
class dC extends an {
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
class lC extends an {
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
class uC extends an {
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
class ya extends an {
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
class fC extends an {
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
class pC extends an {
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
class hC extends an {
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
class yC extends an {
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
function wC(e, t, n) {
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
const Xl = /* @__PURE__ */ new Map([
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
function gC(e, t = {}) {
  if (ZP(e))
    return mC(e, t);
  if (qP(e))
    return bC(e, t);
  if (VP(e))
    return vC(e, t);
  if (JP(e))
    return kC(e, t);
  if (eC(e))
    return xC(e);
  if (rC(e))
    return {
      type: "receive",
      stateMutability: "payable"
    };
  throw new fC({ signature: e });
}
function mC(e, t = {}) {
  const n = YP(e);
  if (!n)
    throw new ya({ signature: e, type: "function" });
  const r = gn(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(Zi(r[s], {
      modifiers: nf,
      structs: t,
      type: "function"
    }));
  const a = [];
  if (n.returns) {
    const s = gn(n.returns), c = s.length;
    for (let d = 0; d < c; d++)
      a.push(Zi(s[d], {
        modifiers: nf,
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
function bC(e, t = {}) {
  const n = GP(e);
  if (!n)
    throw new ya({ signature: e, type: "event" });
  const r = gn(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(Zi(r[a], {
      modifiers: iC,
      structs: t,
      type: "event"
    }));
  return { name: n.name, type: "event", inputs: i };
}
function vC(e, t = {}) {
  const n = WP(e);
  if (!n)
    throw new ya({ signature: e, type: "error" });
  const r = gn(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(Zi(r[a], { structs: t, type: "error" }));
  return { name: n.name, type: "error", inputs: i };
}
function kC(e, t = {}) {
  const n = QP(e);
  if (!n)
    throw new ya({ signature: e, type: "constructor" });
  const r = gn(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(Zi(r[a], { structs: t, type: "constructor" }));
  return {
    type: "constructor",
    stateMutability: n.stateMutability ?? "nonpayable",
    inputs: i
  };
}
function xC(e) {
  const t = tC(e);
  if (!t)
    throw new ya({ signature: e, type: "fallback" });
  return {
    type: "fallback",
    stateMutability: t.stateMutability ?? "nonpayable"
  };
}
const SC = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*(?:\spayable)?)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, _C = /^\((?<type>.+?)\)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, AC = /^u?int$/;
function Zi(e, t) {
  const n = wC(e, t?.type, t?.structs);
  if (Xl.has(n))
    return Xl.get(n);
  const r = u0.test(e), i = Er(r ? _C : SC, e);
  if (!i)
    throw new sC({ param: e });
  if (i.name && IC(i.name))
    throw new cC({ param: e, name: i.name });
  const o = i.name ? { name: i.name } : {}, a = i.modifier === "indexed" ? { indexed: !0 } : {}, s = t?.structs ?? {};
  let c, d = {};
  if (r) {
    c = "tuple";
    const u = gn(i.type), f = [], p = u.length;
    for (let y = 0; y < p; y++)
      f.push(Zi(u[y], { structs: s }));
    d = { components: f };
  } else if (i.type in s)
    c = "tuple", d = { components: s[i.type] };
  else if (AC.test(i.type))
    c = `${i.type}256`;
  else if (i.type === "address payable")
    c = "address";
  else if (c = i.type, t?.type !== "struct" && !b0(c))
    throw new aC({ type: c });
  if (i.modifier) {
    if (!t?.modifiers?.has?.(i.modifier))
      throw new dC({
        param: e,
        type: t?.type,
        modifier: i.modifier
      });
    if (nf.has(i.modifier) && !PC(c, !!i.array))
      throw new lC({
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
  return Xl.set(n, l), l;
}
function gn(e, t = [], n = "", r = 0) {
  const i = e.trim().length;
  for (let o = 0; o < i; o++) {
    const a = e[o], s = e.slice(o + 1);
    switch (a) {
      case ",":
        return r === 0 ? gn(s, [...t, n.trim()]) : gn(s, t, `${n}${a}`, r);
      case "(":
        return gn(s, t, `${n}${a}`, r + 1);
      case ")":
        return gn(s, t, `${n}${a}`, r - 1);
      default:
        return gn(s, t, `${n}${a}`, r);
    }
  }
  if (n === "")
    return t;
  if (r !== 0)
    throw new yC({ current: n, depth: r });
  return t.push(n.trim()), t;
}
function b0(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || d0.test(e) || l0.test(e);
}
const EC = /^(?:after|alias|anonymous|apply|auto|byte|calldata|case|catch|constant|copyof|default|defined|error|event|external|false|final|function|immutable|implements|in|indexed|inline|internal|let|mapping|match|memory|mutable|null|of|override|partial|private|promise|public|pure|reference|relocatable|return|returns|sizeof|static|storage|struct|super|supports|switch|this|true|try|typedef|typeof|var|view|virtual)$/;
function IC(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || e === "tuple" || d0.test(e) || l0.test(e) || EC.test(e);
}
function PC(e, t) {
  return t || e === "bytes" || e === "string" || e === "tuple";
}
function CC(e) {
  const t = {}, n = e.length;
  for (let a = 0; a < n; a++) {
    const s = e[a];
    if (!w0(s))
      continue;
    const c = XP(s);
    if (!c)
      throw new ya({ signature: s, type: "struct" });
    const d = c.properties.split(";"), l = [], u = d.length;
    for (let f = 0; f < u; f++) {
      const y = d[f].trim();
      if (!y)
        continue;
      const w = Zi(y, {
        type: "struct"
      });
      l.push(w);
    }
    if (!l.length)
      throw new pC({ signature: s });
    t[c.name] = l;
  }
  const r = {}, i = Object.entries(t), o = i.length;
  for (let a = 0; a < o; a++) {
    const [s, c] = i[a];
    r[s] = v0(c, t);
  }
  return r;
}
const TC = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*)(?<array>(?:\[\d*?\])+?)?$/;
function v0(e = [], t = {}, n = /* @__PURE__ */ new Set()) {
  const r = [], i = e.length;
  for (let o = 0; o < i; o++) {
    const a = e[o];
    if (u0.test(a.type))
      r.push(a);
    else {
      const c = Er(TC, a.type);
      if (!c?.type)
        throw new uC({ abiParameter: a });
      const { array: d, type: l } = c;
      if (l in t) {
        if (n.has(l))
          throw new hC({ type: l });
        r.push({
          ...a,
          type: `tuple${d ?? ""}`,
          components: v0(t[l], t, /* @__PURE__ */ new Set([...n, l]))
        });
      } else if (b0(l))
        r.push(a);
      else
        throw new oC({ type: l });
    }
  }
  return r;
}
function OC(e) {
  const t = CC(e), n = [], r = e.length;
  for (let i = 0; i < r; i++) {
    const o = e[i];
    w0(o) || n.push(gC(o, t));
  }
  return n;
}
function k0(e, { includeName: t = !1 } = {}) {
  return e ? e.map((n) => RC(n, { includeName: t })).join(t ? ", " : ",") : "";
}
function RC(e, { includeName: t }) {
  return e.type.startsWith("tuple") ? `(${k0(e.components, { includeName: t })})${e.type.slice(5)}` : e.type + (t && e.name ? ` ${e.name}` : "");
}
function Bs(e, { strict: t = !0 } = {}) {
  return !e || typeof e != "string" ? !1 : t ? /^0x[0-9a-fA-F]*$/.test(e) : e.startsWith("0x");
}
function Qe(e) {
  return Bs(e, { strict: !1 }) ? Math.ceil((e.length - 2) / 2) : e.length;
}
const x0 = "2.54.6";
let Jl = {
  getDocsUrl: ({ docsBaseUrl: e, docsPath: t = "", docsSlug: n }) => t ? `${e ?? "https://viem.sh"}${t}${n ? `#${n}` : ""}` : void 0,
  version: `viem@${x0}`
};
class ue extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof ue ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof ue && n.cause.docsPath || n.docsPath, o = Jl.getDocsUrl?.({ ...n, docsPath: i }), a = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...o ? [`Docs: ${o}`] : [],
      ...r ? [`Details: ${r}`] : [],
      ...Jl.version ? [`Version: ${Jl.version}`] : []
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
    }), this.details = r, this.docsPath = i, this.metaMessages = n.metaMessages, this.name = n.name ?? this.name, this.shortMessage = t, this.version = x0;
  }
  walk(t) {
    return S0(this, t);
  }
}
function S0(e, t) {
  return t?.(e) ? e : e && typeof e == "object" && "cause" in e && e.cause !== void 0 ? S0(e.cause, t) : t ? null : e;
}
class BC extends ue {
  constructor({ data: t, params: n, size: r }) {
    super([`Data size of ${r} bytes is too small for given parameters.`].join(`
`), {
      metaMessages: [
        `Params: (${k0(n, { includeName: !0 })})`,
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
class KC extends ue {
  constructor({ cause: t } = {}) {
    super('Cannot decode zero data ("0x") with ABI parameters.', {
      name: "AbiDecodingZeroDataError",
      cause: t
    });
  }
}
class $C extends ue {
  constructor({ expectedLength: t, givenLength: n, type: r }) {
    super([
      `ABI encoding array length mismatch for type ${r}.`,
      `Expected length: ${t}`,
      `Given length: ${n}`
    ].join(`
`), { name: "AbiEncodingArrayLengthMismatchError" });
  }
}
class UC extends ue {
  constructor({ expectedSize: t, value: n }) {
    super(`Size of bytes "${n}" (bytes${Qe(n)}) does not match expected size (bytes${t}).`, { name: "AbiEncodingBytesSizeMismatchError" });
  }
}
class HC extends ue {
  constructor({ expectedLength: t, givenLength: n }) {
    super([
      "ABI encoding params/values length mismatch.",
      `Expected length (params): ${t}`,
      `Given length (values): ${n}`
    ].join(`
`), { name: "AbiEncodingLengthMismatchError" });
  }
}
class LC extends ue {
  constructor({ expectedSize: t, givenSize: n }) {
    super(`Expected bytes${t}, got bytes${n}.`, {
      name: "BytesSizeMismatchError"
    });
  }
}
class zC extends ue {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid encoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiEncodingType" });
  }
}
class NC extends ue {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid decoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiDecodingType" });
  }
}
class MC extends ue {
  constructor(t) {
    super([`Value "${t}" is not a valid array.`].join(`
`), {
      name: "InvalidArrayError"
    });
  }
}
class _0 extends ue {
  constructor({ offset: t, position: n, size: r }) {
    super(`Slice ${n === "start" ? "starting" : "ending"} at offset "${t}" is out-of-bounds (size: ${r}).`, { name: "SliceOffsetOutOfBoundsError" });
  }
}
class A0 extends ue {
  constructor({ size: t, targetSize: n, type: r }) {
    super(`${r.charAt(0).toUpperCase()}${r.slice(1).toLowerCase()} size (${t}) exceeds padding size (${n}).`, { name: "SizeExceedsPaddingSizeError" });
  }
}
function wa(e, { dir: t, size: n = 32 } = {}) {
  return typeof e == "string" ? oi(e, { dir: t, size: n }) : DC(e, { dir: t, size: n });
}
function oi(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  const r = e.replace("0x", "");
  if (r.length > n * 2)
    throw new A0({
      size: Math.ceil(r.length / 2),
      targetSize: n,
      type: "hex"
    });
  return `0x${r[t === "right" ? "padEnd" : "padStart"](n * 2, "0")}`;
}
function DC(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  if (e.length > n)
    throw new A0({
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
class zp extends ue {
  constructor({ max: t, min: n, signed: r, size: i, value: o }) {
    super(`Number "${o}" is not in safe ${i ? `${i * 8}-bit ${r ? "signed" : "unsigned"} ` : ""}integer range ${t ? `(${n} to ${t})` : `(above ${n})`}`, { name: "IntegerOutOfRangeError" });
  }
}
class FC extends ue {
  constructor(t) {
    super(`Bytes value "${t}" is not a valid boolean. The bytes array must contain a single byte of either a 0 or 1 value.`, {
      name: "InvalidBytesBooleanError"
    });
  }
}
class jC extends ue {
  constructor({ givenSize: t, maxSize: n }) {
    super(`Size cannot exceed ${n} bytes. Given size: ${t} bytes.`, { name: "SizeOverflowError" });
  }
}
function gs(e, { dir: t = "left" } = {}) {
  let n = typeof e == "string" ? e.replace("0x", "") : e, r = 0;
  for (let i = 0; i < n.length - 1 && n[t === "left" ? i : n.length - i - 1].toString() === "0"; i++)
    r++;
  return n = t === "left" ? n.slice(r) : n.slice(0, n.length - r), typeof e == "string" ? (n.length === 1 && t === "right" && (n = `${n}0`), `0x${n.length % 2 === 1 ? `0${n}` : n}`) : n;
}
function Qn(e, { size: t }) {
  if (Qe(e) > t)
    throw new jC({
      givenSize: Qe(e),
      maxSize: t
    });
}
function E0(e, t = {}) {
  const { signed: n } = t;
  t.size && Qn(e, { size: t.size });
  const r = BigInt(e);
  if (!n)
    return r;
  const i = (e.length - 2) / 2, o = (1n << BigInt(i) * 8n - 1n) - 1n;
  return r <= o ? r : r - BigInt(`0x${"f".padStart(i * 2, "f")}`) - 1n;
}
function Np(e, t = {}) {
  const n = E0(e, t), r = Number(n);
  if (!Number.isSafeInteger(r))
    throw new zp({
      max: `${Number.MAX_SAFE_INTEGER}`,
      min: `${Number.MIN_SAFE_INTEGER}`,
      signed: t.signed,
      size: t.size,
      value: `${n}n`
    });
  return r;
}
const VC = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function ms(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? de(e, t) : typeof e == "string" ? P0(e, t) : typeof e == "boolean" ? I0(e, t) : Ut(e, t);
}
function I0(e, t = {}) {
  const n = `0x${Number(e)}`;
  return typeof t.size == "number" ? (Qn(n, { size: t.size }), wa(n, { size: t.size })) : n;
}
function Ut(e, t = {}) {
  let n = "";
  for (let i = 0; i < e.length; i++)
    n += VC[e[i]];
  const r = `0x${n}`;
  return typeof t.size == "number" ? (Qn(r, { size: t.size }), wa(r, { dir: "right", size: t.size })) : r;
}
function de(e, t = {}) {
  const { signed: n, size: r } = t, i = BigInt(e);
  let o;
  r ? n ? o = (1n << BigInt(r) * 8n - 1n) - 1n : o = 2n ** (BigInt(r) * 8n) - 1n : typeof e == "number" && (o = BigInt(Number.MAX_SAFE_INTEGER));
  const a = typeof o == "bigint" && n ? -o - 1n : 0;
  if (o && i > o || i < a) {
    const c = typeof e == "bigint" ? "n" : "";
    throw new zp({
      max: o ? `${o}${c}` : void 0,
      min: `${a}${c}`,
      signed: n,
      size: r,
      value: `${e}${c}`
    });
  }
  const s = `0x${(n && i < 0 ? (1n << BigInt(r * 8)) + BigInt(i) : i).toString(16)}`;
  return r ? wa(s, { size: r }) : s;
}
const WC = /* @__PURE__ */ new TextEncoder();
function P0(e, t = {}) {
  const n = WC.encode(e);
  return Ut(n, t);
}
const qC = /* @__PURE__ */ new TextEncoder();
function Mp(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? ZC(e, t) : typeof e == "boolean" ? GC(e, t) : Bs(e) ? pi(e, t) : C0(e, t);
}
function GC(e, t = {}) {
  const n = new Uint8Array(1);
  return n[0] = Number(e), typeof t.size == "number" ? (Qn(n, { size: t.size }), wa(n, { size: t.size })) : n;
}
const sr = {
  zero: 48,
  nine: 57,
  A: 65,
  F: 70,
  a: 97,
  f: 102
};
function lw(e) {
  if (e >= sr.zero && e <= sr.nine)
    return e - sr.zero;
  if (e >= sr.A && e <= sr.F)
    return e - (sr.A - 10);
  if (e >= sr.a && e <= sr.f)
    return e - (sr.a - 10);
}
function pi(e, t = {}) {
  let n = e;
  t.size && (Qn(n, { size: t.size }), n = wa(n, { dir: "right", size: t.size }));
  let r = n.slice(2);
  r.length % 2 && (r = `0${r}`);
  const i = r.length / 2, o = new Uint8Array(i);
  for (let a = 0, s = 0; a < i; a++) {
    const c = lw(r.charCodeAt(s++)), d = lw(r.charCodeAt(s++));
    if (c === void 0 || d === void 0)
      throw new ue(`Invalid byte sequence ("${r[s - 2]}${r[s - 1]}" in "${r}").`);
    o[a] = c * 16 + d;
  }
  return o;
}
function ZC(e, t) {
  const n = de(e, t);
  return pi(n);
}
function C0(e, t = {}) {
  const n = qC.encode(e);
  return typeof t.size == "number" ? (Qn(n, { size: t.size }), wa(n, { dir: "right", size: t.size })) : n;
}
const bc = /* @__PURE__ */ BigInt(2 ** 32 - 1), uw = /* @__PURE__ */ BigInt(32);
function YC(e, t = !1) {
  return t ? { h: Number(e & bc), l: Number(e >> uw & bc) } : { h: Number(e >> uw & bc) | 0, l: Number(e & bc) | 0 };
}
function XC(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: a, l: s } = YC(e[o], t);
    [r[o], i[o]] = [a, s];
  }
  return [r, i];
}
const JC = (e, t, n) => e << n | t >>> 32 - n, QC = (e, t, n) => t << n | e >>> 32 - n, eT = (e, t, n) => t << n - 32 | e >>> 64 - n, tT = (e, t, n) => e << n - 32 | t >>> 64 - n;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function nT(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function fw(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function bs(e, ...t) {
  if (!nT(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Rd(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function T0(e, t) {
  bs(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function rT(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function vs(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Ql(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Rn(e, t) {
  return e << 32 - t | e >>> t;
}
const iT = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function oT(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function aT(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = oT(e[t]);
  return e;
}
const pw = iT ? (e) => e : aT;
function sT(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Dp(e) {
  return typeof e == "string" && (e = sT(e)), bs(e), e;
}
class O0 {
}
function R0(e) {
  const t = (r) => e().update(Dp(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
const cT = BigInt(0), _a = BigInt(1), dT = BigInt(2), lT = BigInt(7), uT = BigInt(256), fT = BigInt(113), B0 = [], K0 = [], $0 = [];
for (let e = 0, t = _a, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], B0.push(2 * (5 * r + n)), K0.push((e + 1) * (e + 2) / 2 % 64);
  let i = cT;
  for (let o = 0; o < 7; o++)
    t = (t << _a ^ (t >> lT) * fT) % uT, t & dT && (i ^= _a << (_a << /* @__PURE__ */ BigInt(o)) - _a);
  $0.push(i);
}
const U0 = XC($0, !0), pT = U0[0], hT = U0[1], hw = (e, t, n) => n > 32 ? eT(e, t, n) : JC(e, t, n), yw = (e, t, n) => n > 32 ? tT(e, t, n) : QC(e, t, n);
function yT(e, t = 24) {
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let a = 0; a < 10; a++)
      n[a] = e[a] ^ e[a + 10] ^ e[a + 20] ^ e[a + 30] ^ e[a + 40];
    for (let a = 0; a < 10; a += 2) {
      const s = (a + 8) % 10, c = (a + 2) % 10, d = n[c], l = n[c + 1], u = hw(d, l, 1) ^ n[s], f = yw(d, l, 1) ^ n[s + 1];
      for (let p = 0; p < 50; p += 10)
        e[a + p] ^= u, e[a + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let a = 0; a < 24; a++) {
      const s = K0[a], c = hw(i, o, s), d = yw(i, o, s), l = B0[a];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let a = 0; a < 50; a += 10) {
      for (let s = 0; s < 10; s++)
        n[s] = e[a + s];
      for (let s = 0; s < 10; s++)
        e[a + s] ^= ~n[(s + 2) % 10] & n[(s + 4) % 10];
    }
    e[0] ^= pT[r], e[1] ^= hT[r];
  }
  vs(n);
}
class Fp extends O0 {
  // NOTE: we accept arguments in bytes instead of bits here.
  constructor(t, n, r, i = !1, o = 24) {
    if (super(), this.pos = 0, this.posOut = 0, this.finished = !1, this.destroyed = !1, this.enableXOF = !1, this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.rounds = o, fw(r), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = rT(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    pw(this.state32), yT(this.state32, this.rounds), pw(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    Rd(this), t = Dp(t), bs(t);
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
    Rd(this, !1), bs(t), this.finish();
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
    return fw(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (T0(t, this), this.finished)
      throw new Error("digest() was already called");
    return this.writeInto(t), this.destroy(), t;
  }
  digest() {
    return this.digestInto(new Uint8Array(this.outputLen));
  }
  destroy() {
    this.destroyed = !0, vs(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: a } = this;
    return t || (t = new Fp(n, r, i, a, o)), t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = a, t.destroyed = this.destroyed, t;
  }
}
const wT = (e, t, n) => R0(() => new Fp(t, e, n)), gT = wT(1, 136, 256 / 8);
function Nn(e, t) {
  const n = t || "hex", r = gT(Bs(e, { strict: !1 }) ? Mp(e) : e);
  return n === "bytes" ? r : ms(r);
}
const mT = (e) => Nn(Mp(e));
function bT(e) {
  return mT(e);
}
function vT(e) {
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
const kT = (e) => {
  const t = typeof e == "string" ? e : jP(e);
  return vT(t);
};
function xT(e) {
  return bT(kT(e));
}
class to extends ue {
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
class H0 extends Map {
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
const eu = /* @__PURE__ */ new H0(8192);
function L0(e, t) {
  if (eu.has(`${e}.${t}`))
    return eu.get(`${e}.${t}`);
  const n = e.substring(2).toLowerCase(), r = Nn(C0(n), "bytes"), i = n.split("");
  for (let a = 0; a < 40; a += 2)
    r[a >> 1] >> 4 >= 8 && i[a] && (i[a] = i[a].toUpperCase()), (r[a >> 1] & 15) >= 8 && i[a + 1] && (i[a + 1] = i[a + 1].toUpperCase());
  const o = `0x${i.join("")}`;
  return eu.set(`${e}.${t}`, o), o;
}
const ST = /^0x[a-fA-F0-9]{40}$/, tu = /* @__PURE__ */ new H0(8192);
function no(e, t) {
  const { strict: n = !0 } = t ?? {}, r = `${e}.${n}`;
  if (tu.has(r))
    return tu.get(r);
  const i = ST.test(e) ? e.toLowerCase() === e ? !0 : n ? L0(e) === e : !0 : !1;
  return tu.set(r, i), i;
}
function _T(e) {
  return typeof e[0] == "string" ? An(e) : AT(e);
}
function AT(e) {
  let t = 0;
  for (const i of e)
    t += i.length;
  const n = new Uint8Array(t);
  let r = 0;
  for (const i of e)
    n.set(i, r), r += i.length;
  return n;
}
function An(e) {
  return `0x${e.reduce((t, n) => t + n.replace("0x", ""), "")}`;
}
function jp(e, t, n, { strict: r } = {}) {
  return Bs(e, { strict: !1 }) ? D0(e, t, n, {
    strict: r
  }) : M0(e, t, n, {
    strict: r
  });
}
function z0(e, t) {
  if (typeof t == "number" && t > 0 && t > Qe(e) - 1)
    throw new _0({
      offset: t,
      position: "start",
      size: Qe(e)
    });
}
function N0(e, t, n) {
  if (typeof t == "number" && typeof n == "number" && Qe(e) !== n - t)
    throw new _0({
      offset: n,
      position: "end",
      size: Qe(e)
    });
}
function M0(e, t, n, { strict: r } = {}) {
  z0(e, t);
  const i = e.slice(t, n);
  return r && N0(i, t, n), i;
}
function D0(e, t, n, { strict: r } = {}) {
  z0(e, t);
  const i = `0x${e.replace("0x", "").slice((t ?? 0) * 2, (n ?? e.length) * 2)}`;
  return r && N0(i, t, n), i;
}
const ET = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, F0 = /^(u?int)(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/;
function Vp(e, t) {
  if (e.length !== t.length)
    throw new HC({
      expectedLength: e.length,
      givenLength: t.length
    });
  const n = IT({
    params: e,
    values: t
  });
  return qp(n);
}
function IT({ params: e, values: t }) {
  const n = [];
  for (let r = 0; r < e.length; r++)
    n.push(Wp({ param: e[r], value: t[r] }));
  return n;
}
function Wp({ param: e, value: t }) {
  const n = yl(e.type);
  if (n) {
    const [r, i] = n;
    return CT(t, { length: r, param: { ...e, type: i } });
  }
  if (e.type === "tuple")
    return KT(t, {
      param: e
    });
  if (e.type === "address")
    return PT(t);
  if (e.type === "bool")
    return OT(t);
  if (e.type.startsWith("uint") || e.type.startsWith("int")) {
    const r = e.type.startsWith("int"), [, , i = "256"] = F0.exec(e.type) ?? [];
    return RT(t, {
      signed: r,
      size: Number(i)
    });
  }
  if (e.type.startsWith("bytes"))
    return TT(t, { param: e });
  if (e.type === "string")
    return BT(t);
  throw new zC(e.type, {
    docsPath: "/docs/contract/encodeAbiParameters"
  });
}
function qp(e) {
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
  return An([...n, ...r]);
}
function PT(e) {
  if (!no(e))
    throw new to({ address: e });
  return { dynamic: !1, encoded: oi(e.toLowerCase()) };
}
function CT(e, { length: t, param: n }) {
  const r = t === null;
  if (!Array.isArray(e))
    throw new MC(e);
  if (!r && e.length !== t)
    throw new $C({
      expectedLength: t,
      givenLength: e.length,
      type: `${n.type}[${t}]`
    });
  let i = e.length === 0 && rf(n);
  const o = [];
  for (let a = 0; a < e.length; a++) {
    const s = Wp({ param: n, value: e[a] });
    s.dynamic && (i = !0), o.push(s);
  }
  if (r || i) {
    const a = qp(o);
    if (r) {
      const s = de(o.length, { size: 32 });
      return {
        dynamic: !0,
        encoded: An([s, a])
      };
    }
    if (i)
      return { dynamic: !0, encoded: a };
  }
  return {
    dynamic: !1,
    encoded: An(o.map(({ encoded: a }) => a))
  };
}
function TT(e, { param: t }) {
  const [, n] = t.type.split("bytes"), r = Qe(e);
  if (!n) {
    let i = e;
    return r % 32 !== 0 && (i = oi(i, {
      dir: "right",
      size: Math.ceil((e.length - 2) / 2 / 32) * 32
    })), {
      dynamic: !0,
      encoded: An([
        oi(de(r, { size: 32 })),
        i
      ])
    };
  }
  if (r !== Number.parseInt(n, 10))
    throw new UC({
      expectedSize: Number.parseInt(n, 10),
      value: e
    });
  return { dynamic: !1, encoded: oi(e, { dir: "right" }) };
}
function OT(e) {
  if (typeof e != "boolean")
    throw new ue(`Invalid boolean value: "${e}" (type: ${typeof e}). Expected: \`true\` or \`false\`.`);
  return { dynamic: !1, encoded: oi(I0(e)) };
}
function RT(e, { signed: t, size: n = 256 }) {
  if (typeof n == "number") {
    const r = 2n ** (BigInt(n) - (t ? 1n : 0n)) - 1n, i = t ? -r - 1n : 0n;
    if (e > r || e < i)
      throw new zp({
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
function BT(e) {
  const t = P0(e), n = Math.ceil(Qe(t) / 32), r = [];
  for (let i = 0; i < n; i++)
    r.push(oi(jp(t, i * 32, (i + 1) * 32), {
      dir: "right"
    }));
  return {
    dynamic: !0,
    encoded: An([
      oi(de(Qe(t), { size: 32 })),
      ...r
    ])
  };
}
function KT(e, { param: t }) {
  let n = !1;
  const r = [];
  for (let i = 0; i < t.components.length; i++) {
    const o = t.components[i], a = Array.isArray(e) ? i : o.name, s = Wp({
      param: o,
      value: e[a]
    });
    r.push(s), s.dynamic && (n = !0);
  }
  return {
    dynamic: n,
    encoded: n ? qp(r) : An(r.map(({ encoded: i }) => i))
  };
}
function yl(e) {
  const t = e.match(/^(.*)\[(\d+)?\]$/);
  return t ? (
    // Return `null` if the array is dynamic.
    [t[2] ? Number(t[2]) : null, t[1]]
  ) : void 0;
}
function rf(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components.some(rf);
  const n = yl(t);
  return n ? rf({ ...e, type: n[1] }) : !1;
}
const $T = (e) => jp(xT(e), 0, 4);
class ww extends ue {
  constructor({ offset: t }) {
    super(`Offset \`${t}\` cannot be negative.`, {
      name: "NegativeOffsetError"
    });
  }
}
class UT extends ue {
  constructor({ length: t, position: n }) {
    super(`Position \`${n}\` is out of bounds (\`0 < position < ${t}\`).`, { name: "PositionOutOfBoundsError" });
  }
}
class HT extends ue {
  constructor({ count: t, limit: n }) {
    super(`Recursive read limit of \`${n}\` exceeded (recursive read count: \`${t}\`).`, { name: "RecursiveReadLimitExceededError" });
  }
}
const LT = {
  bytes: new Uint8Array(),
  dataView: new DataView(new ArrayBuffer(0)),
  position: 0,
  positionReadCount: /* @__PURE__ */ new Map(),
  recursiveReadCount: 0,
  recursiveReadLimit: Number.POSITIVE_INFINITY,
  assertReadLimit() {
    if (this.recursiveReadCount >= this.recursiveReadLimit)
      throw new HT({
        count: this.recursiveReadCount + 1,
        limit: this.recursiveReadLimit
      });
  },
  assertPosition(e) {
    if (e < 0 || e > this.bytes.length - 1)
      throw new UT({
        length: this.bytes.length,
        position: e
      });
  },
  decrementPosition(e) {
    if (e < 0)
      throw new ww({ offset: e });
    const t = this.position - e;
    this.assertPosition(t), this.position = t;
  },
  getReadCount(e) {
    return this.positionReadCount.get(e || this.position) || 0;
  },
  incrementPosition(e) {
    if (e < 0)
      throw new ww({ offset: e });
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
function Gp(e, { recursiveReadLimit: t = 8192 } = {}) {
  const n = Object.create(LT);
  return n.bytes = e, n.dataView = new DataView(e.buffer ?? e, e.byteOffset, e.byteLength), n.positionReadCount = /* @__PURE__ */ new Map(), n.recursiveReadLimit = t, n;
}
function zT(e, t = {}) {
  typeof t.size < "u" && Qn(e, { size: t.size });
  const n = Ut(e, t);
  return E0(n, t);
}
function NT(e, t = {}) {
  let n = e;
  if (typeof t.size < "u" && (Qn(n, { size: t.size }), n = gs(n)), n.length > 1 || n[0] > 1)
    throw new FC(n);
  return !!n[0];
}
function mr(e, t = {}) {
  typeof t.size < "u" && Qn(e, { size: t.size });
  const n = Ut(e, t);
  return Np(n, t);
}
function MT(e, t = {}) {
  let n = e;
  return typeof t.size < "u" && (Qn(n, { size: t.size }), n = gs(n, { dir: "right" })), new TextDecoder().decode(n);
}
function DT(e, t) {
  const n = typeof t == "string" ? pi(t) : t, r = Gp(n);
  if (Qe(n) === 0 && e.length > 0)
    throw new KC();
  if (Qe(t) && Qe(t) < 32)
    throw new BC({
      data: typeof t == "string" ? t : Ut(t),
      params: e,
      size: Qe(t)
    });
  let i = 0;
  const o = [];
  for (let a = 0; a < e.length; ++a) {
    const s = e[a];
    i < n.length && r.setPosition(i);
    const [c, d] = Ro(r, s, {
      staticPosition: 0
    });
    i += d, o.push(c);
  }
  return o;
}
function Ro(e, t, { staticPosition: n }) {
  const r = yl(t.type);
  if (r) {
    const [i, o] = r;
    return jT(e, { ...t, type: o }, { length: i, staticPosition: n });
  }
  if (t.type === "tuple")
    return GT(e, t, { staticPosition: n });
  if (t.type === "address")
    return FT(e);
  if (t.type === "bool")
    return VT(e);
  if (t.type.startsWith("bytes"))
    return WT(e, t, { staticPosition: n });
  if (t.type.startsWith("uint") || t.type.startsWith("int"))
    return qT(e, t);
  if (t.type === "string")
    return ZT(e, { staticPosition: n });
  throw new NC(t.type, {
    docsPath: "/docs/contract/decodeAbiParameters"
  });
}
const gw = 32, of = 32;
function FT(e) {
  const t = e.readBytes(32);
  return [L0(Ut(M0(t, -20))), 32];
}
function jT(e, t, { length: n, staticPosition: r }) {
  if (n === null) {
    const a = mr(e.readBytes(of)), s = r + a, c = s + gw;
    e.setPosition(s);
    const d = mr(e.readBytes(gw)), l = ks(t);
    let u = 0;
    const f = [];
    for (let p = 0; p < d; ++p) {
      e.setPosition(c + (l ? p * 32 : u));
      const [y, w] = Ro(e, t, {
        staticPosition: c
      });
      u += w, f.push(y), w === 0 && (e.assertReadLimit(), e._touch());
    }
    return e.setPosition(r + 32), [f, 32];
  }
  if (ks(t)) {
    const a = mr(e.readBytes(of)), s = r + a, c = [];
    for (let d = 0; d < n; ++d) {
      e.setPosition(s + d * 32);
      const [l] = Ro(e, t, {
        staticPosition: s
      });
      c.push(l);
    }
    return e.setPosition(r + 32), [c, 32];
  }
  let i = 0;
  const o = [];
  for (let a = 0; a < n; ++a) {
    const [s, c] = Ro(e, t, {
      staticPosition: r + i
    });
    i += c, o.push(s), c === 0 && (e.assertReadLimit(), e._touch());
  }
  return [o, i];
}
function VT(e) {
  return [NT(e.readBytes(32), { size: 32 }), 32];
}
function WT(e, t, { staticPosition: n }) {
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
function qT(e, t) {
  const n = t.type.startsWith("int"), r = Number.parseInt(t.type.split("int")[1] || "256", 10), i = e.readBytes(32);
  return [
    r > 48 ? zT(i, { signed: n }) : mr(i, { signed: n }),
    32
  ];
}
function GT(e, t, { staticPosition: n }) {
  const r = t.components.length === 0 || t.components.some(({ name: a }) => !a), i = r ? [] : {};
  let o = 0;
  if (ks(t)) {
    const a = mr(e.readBytes(of)), s = n + a;
    for (let c = 0; c < t.components.length; ++c) {
      const d = t.components[c];
      e.setPosition(s + o);
      const [l, u] = Ro(e, d, {
        staticPosition: s
      });
      o += u, i[r ? c : d?.name] = l;
    }
    return e.setPosition(n + 32), [i, 32];
  }
  for (let a = 0; a < t.components.length; ++a) {
    const s = t.components[a], [c, d] = Ro(e, s, {
      staticPosition: n
    });
    i[r ? a : s?.name] = c, o += d;
  }
  return [i, o];
}
function ZT(e, { staticPosition: t }) {
  const n = mr(e.readBytes(32)), r = t + n;
  e.setPosition(r);
  const i = mr(e.readBytes(32));
  if (i === 0)
    return e.setPosition(t + 32), ["", 32];
  const o = e.readBytes(i, 32), a = MT(gs(o));
  return e.setPosition(t + 32), [a, 32];
}
function ks(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components?.some(ks);
  const n = yl(e.type);
  return !!(n && ks({ ...e, type: n[1] }));
}
const YT = (e, t, n) => JSON.stringify(e, (r, i) => typeof i == "bigint" ? i.toString() : i, n), XT = {
  ether: -9,
  wei: 9
};
function JT(e, t) {
  let n = e.toString();
  const r = n.startsWith("-");
  r && (n = n.slice(1)), n = n.padStart(t, "0");
  let [i, o] = [
    n.slice(0, n.length - t),
    n.slice(n.length - t)
  ];
  return o = o.replace(/(0+)$/, ""), `${r ? "-" : ""}${i || "0"}${o ? `.${o}` : ""}`;
}
function af(e, t = "wei") {
  return JT(e, XT[t]);
}
function QT(e) {
  const t = Object.entries(e).map(([r, i]) => i === void 0 || i === !1 ? null : [r, i]).filter(Boolean), n = t.reduce((r, [i]) => Math.max(r, i.length), 0);
  return t.map(([r, i]) => `  ${`${r}:`.padEnd(n + 1)}  ${i}`).join(`
`);
}
class e5 extends ue {
  constructor({ transaction: t }) {
    super("Cannot infer a transaction type from provided transaction.", {
      metaMessages: [
        "Provided Transaction:",
        "{",
        QT(t),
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
class t5 extends ue {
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
class n5 extends ue {
  constructor({ storageKey: t }) {
    super(`Size for storage key "${t}" is invalid. Expected 32 bytes. Got ${Math.floor((t.length - 2) / 2)} bytes.`, { name: "InvalidStorageKeySizeError" });
  }
}
function ra(e, t = "hex") {
  const n = j0(e), r = Gp(new Uint8Array(n.length));
  return n.encode(r), t === "hex" ? Ut(r.bytes) : r.bytes;
}
function j0(e) {
  return Array.isArray(e) ? r5(e.map((t) => j0(t))) : i5(e);
}
function r5(e) {
  const t = e.reduce((i, o) => i + o.length, 0), n = V0(t);
  return {
    length: t <= 55 ? 1 + t : 1 + n + t,
    encode(i) {
      t <= 55 ? i.pushByte(192 + t) : (i.pushByte(247 + n), n === 1 ? i.pushUint8(t) : n === 2 ? i.pushUint16(t) : n === 3 ? i.pushUint24(t) : i.pushUint32(t));
      for (const { encode: o } of e)
        o(i);
    }
  };
}
function i5(e) {
  const t = typeof e == "string" ? pi(e) : e, n = V0(t.length);
  return {
    length: t.length === 1 && t[0] < 128 ? 1 : t.length <= 55 ? 1 + t.length : 1 + n + t.length,
    encode(i) {
      t.length === 1 && t[0] < 128 ? i.pushBytes(t) : t.length <= 55 ? (i.pushByte(128 + t.length), i.pushBytes(t)) : (i.pushByte(183 + n), n === 1 ? i.pushUint8(t.length) : n === 2 ? i.pushUint16(t.length) : n === 3 ? i.pushUint24(t.length) : i.pushUint32(t.length), i.pushBytes(t));
    }
  };
}
function V0(e) {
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
class wl extends ue {
  constructor({ cause: t, maxFeePerGas: n } = {}) {
    super(`The fee cap (\`maxFeePerGas\`${n ? ` = ${af(n)} gwei` : ""}) cannot be higher than the maximum allowed value (2^256-1).`, {
      cause: t,
      name: "FeeCapTooHighError"
    });
  }
}
Object.defineProperty(wl, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max fee per gas higher than 2\^256-1|fee cap higher than 2\^256-1/
});
class W0 extends ue {
  constructor({ cause: t, maxPriorityFeePerGas: n, maxFeePerGas: r } = {}) {
    super([
      `The provided tip (\`maxPriorityFeePerGas\`${n ? ` = ${af(n)} gwei` : ""}) cannot be higher than the fee cap (\`maxFeePerGas\`${r ? ` = ${af(r)} gwei` : ""}).`
    ].join(`
`), {
      cause: t,
      name: "TipAboveFeeCapError"
    });
  }
}
Object.defineProperty(W0, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max priority fee per gas higher than max fee per gas|tip higher than fee cap/
});
const Zp = 2n ** 256n - 1n;
function q0(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((o) => pi(o)) : e.blobs, i = [];
  for (const o of r)
    i.push(Uint8Array.from(t.blobToKzgCommitment(o)));
  return n === "bytes" ? i : i.map((o) => Ut(o));
}
function G0(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((a) => pi(a)) : e.blobs, i = typeof e.commitments[0] == "string" ? e.commitments.map((a) => pi(a)) : e.commitments, o = [];
  for (let a = 0; a < r.length; a++) {
    const s = r[a], c = i[a];
    o.push(Uint8Array.from(t.computeBlobKzgProof(s, c)));
  }
  return n === "bytes" ? o : o.map((a) => Ut(a));
}
function o5(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), a = Number(n >> i & o), s = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, a, r), e.setUint32(t + d, s, r);
}
function a5(e, t, n) {
  return e & t ^ ~e & n;
}
function s5(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
class c5 extends O0 {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Ql(this.buffer);
  }
  update(t) {
    Rd(this), t = Dp(t), bs(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = Ql(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    Rd(this), T0(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, vs(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    o5(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const s = Ql(t), c = this.outputLen;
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
]), d5 = /* @__PURE__ */ Uint32Array.from([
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
class l5 extends c5 {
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
      const f = Wr[u - 15], p = Wr[u - 2], y = Rn(f, 7) ^ Rn(f, 18) ^ f >>> 3, w = Rn(p, 17) ^ Rn(p, 19) ^ p >>> 10;
      Wr[u] = w + Wr[u - 7] + y + Wr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Rn(s, 6) ^ Rn(s, 11) ^ Rn(s, 25), p = l + f + a5(s, c, d) + d5[u] + Wr[u] | 0, w = (Rn(r, 2) ^ Rn(r, 13) ^ Rn(r, 22)) + s5(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    vs(Wr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), vs(this.buffer);
  }
}
const u5 = /* @__PURE__ */ R0(() => new l5()), f5 = u5;
function p5(e, t) {
  return f5(Bs(e, { strict: !1 }) ? Mp(e) : e);
}
function h5(e) {
  const { commitment: t, version: n = 1 } = e, r = e.to ?? (typeof t == "string" ? "hex" : "bytes"), i = p5(t);
  return i.set([n], 0), r === "bytes" ? i : Ut(i);
}
function y5(e) {
  const { commitments: t, version: n } = e, r = e.to ?? (typeof t[0] == "string" ? "hex" : "bytes"), i = [];
  for (const o of t)
    i.push(h5({
      commitment: o,
      to: r,
      version: n
    }));
  return i;
}
const mw = 6, Z0 = 32, Yp = 4096, Y0 = Z0 * Yp, bw = Y0 * mw - // terminator byte (0x80).
1 - // zero byte (0x00) appended to each field element.
1 * Yp * mw, X0 = 1;
class w5 extends ue {
  constructor({ maxSize: t, size: n }) {
    super("Blob size is too large.", {
      metaMessages: [`Max: ${t} bytes`, `Given: ${n} bytes`],
      name: "BlobSizeTooLargeError"
    });
  }
}
class J0 extends ue {
  constructor() {
    super("Blob data must not be empty.", { name: "EmptyBlobError" });
  }
}
class g5 extends ue {
  constructor({ hash: t, size: n }) {
    super(`Versioned hash "${t}" size is invalid.`, {
      metaMessages: ["Expected: 32", `Received: ${n}`],
      name: "InvalidVersionedHashSizeError"
    });
  }
}
class m5 extends ue {
  constructor({ hash: t, version: n }) {
    super(`Versioned hash "${t}" version is invalid.`, {
      metaMessages: [
        `Expected: ${X0}`,
        `Received: ${n}`
      ],
      name: "InvalidVersionedHashVersionError"
    });
  }
}
function b5(e) {
  const t = e.to ?? (typeof e.data == "string" ? "hex" : "bytes"), n = typeof e.data == "string" ? pi(e.data) : e.data, r = Qe(n);
  if (!r)
    throw new J0();
  if (r > bw)
    throw new w5({
      maxSize: bw,
      size: r
    });
  const i = [];
  let o = !0, a = 0;
  for (; o; ) {
    const s = Gp(new Uint8Array(Y0));
    let c = 0;
    for (; c < Yp; ) {
      const d = n.slice(a, a + (Z0 - 1));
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
function v5(e) {
  const { data: t, kzg: n, to: r } = e, i = e.blobs ?? b5({ data: t, to: r }), o = e.commitments ?? q0({ blobs: i, kzg: n, to: r }), a = e.proofs ?? G0({ blobs: i, commitments: o, kzg: n, to: r }), s = [];
  for (let c = 0; c < i.length; c++)
    s.push({
      blob: i[c],
      commitment: o[c],
      proof: a[c]
    });
  return s;
}
function k5(e) {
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
  throw new e5({ transaction: e });
}
class gl extends ue {
  constructor({ chainId: t }) {
    super(typeof t == "number" ? `Chain ID "${t}" is invalid.` : "Chain ID is invalid.", { name: "InvalidChainIdError" });
  }
}
function x5(e) {
  const { authorizationList: t } = e;
  if (t)
    for (const n of t) {
      const { chainId: r } = n, i = n.address;
      if (!no(i))
        throw new to({ address: i });
      if (r < 0)
        throw new gl({ chainId: r });
    }
  Xp(e);
}
function S5(e) {
  const { blobVersionedHashes: t } = e;
  if (t) {
    if (t.length === 0)
      throw new J0();
    for (const n of t) {
      const r = Qe(n), i = Np(jp(n, 0, 1));
      if (r !== 32)
        throw new g5({ hash: n, size: r });
      if (i !== X0)
        throw new m5({
          hash: n,
          version: i
        });
    }
  }
  Xp(e);
}
function Xp(e) {
  const { chainId: t, maxPriorityFeePerGas: n, maxFeePerGas: r, to: i } = e;
  if (t <= 0)
    throw new gl({ chainId: t });
  if (i && !no(i))
    throw new to({ address: i });
  if (r && r > Zp)
    throw new wl({ maxFeePerGas: r });
  if (n && r && n > r)
    throw new W0({ maxFeePerGas: r, maxPriorityFeePerGas: n });
}
function _5(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (t <= 0)
    throw new gl({ chainId: t });
  if (o && !no(o))
    throw new to({ address: o });
  if (n || i)
    throw new ue("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid EIP-2930 Transaction attribute.");
  if (r && r > Zp)
    throw new wl({ maxFeePerGas: r });
}
function A5(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (o && !no(o))
    throw new to({ address: o });
  if (typeof t < "u" && t <= 0)
    throw new gl({ chainId: t });
  if (n || i)
    throw new ue("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid Legacy Transaction attribute.");
  if (r && r > Zp)
    throw new wl({ maxFeePerGas: r });
}
function ml(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const { address: r, storageKeys: i } = e[n];
    for (let o = 0; o < i.length; o++)
      if (i[o].length - 2 !== 64)
        throw new n5({ storageKey: i[o] });
    if (!no(r, { strict: !1 }))
      throw new to({ address: r });
    t.push([r, i]);
  }
  return t;
}
function E5(e, t) {
  const n = k5(e);
  return n === "eip1559" ? C5(e, t) : n === "eip2930" ? T5(e, t) : n === "eip4844" ? P5(e, t) : n === "eip7702" ? I5(e, t) : O5(e);
}
function I5(e, t) {
  const { authorizationList: n, chainId: r, gas: i, nonce: o, to: a, value: s, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  x5(e);
  const f = ml(l), p = R5(n);
  return An([
    "0x04",
    ra([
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
      ...Ks(e, t)
    ])
  ]);
}
function P5(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: a, maxFeePerBlobGas: s, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  S5(e);
  let f = e.blobVersionedHashes, p = e.sidecars;
  if (e.blobs && (typeof f > "u" || typeof p > "u")) {
    const x = typeof e.blobs[0] == "string" ? e.blobs : e.blobs.map((K) => Ut(K)), b = e.kzg, k = q0({
      blobs: x,
      kzg: b
    });
    if (typeof f > "u" && (f = y5({
      commitments: k
    })), typeof p > "u") {
      const K = G0({ blobs: x, commitments: k, kzg: b });
      p = v5({ blobs: x, commitments: k, proofs: K });
    }
  }
  const y = ml(l), w = [
    de(n),
    i ? de(i) : "0x",
    d ? de(d) : "0x",
    c ? de(c) : "0x",
    r ? de(r) : "0x",
    o ?? "0x",
    a ? de(a) : "0x",
    u ?? "0x",
    y,
    s ? de(s) : "0x",
    f ?? [],
    ...Ks(e, t)
  ], g = [], m = [], v = [];
  if (p)
    for (let x = 0; x < p.length; x++) {
      const { blob: b, commitment: k, proof: K } = p[x];
      g.push(b), m.push(k), v.push(K);
    }
  return An([
    "0x03",
    // If sidecars are enabled, envelope turns into a "wrapper":
    ra(p ? [w, g, m, v] : w)
  ]);
}
function C5(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: a, maxFeePerGas: s, maxPriorityFeePerGas: c, accessList: d, data: l } = e;
  Xp(e);
  const u = ml(d), f = [
    de(n),
    i ? de(i) : "0x",
    c ? de(c) : "0x",
    s ? de(s) : "0x",
    r ? de(r) : "0x",
    o ?? "0x",
    a ? de(a) : "0x",
    l ?? "0x",
    u,
    ...Ks(e, t)
  ];
  return An([
    "0x02",
    ra(f)
  ]);
}
function T5(e, t) {
  const { chainId: n, gas: r, data: i, nonce: o, to: a, value: s, accessList: c, gasPrice: d } = e;
  _5(e);
  const l = ml(c), u = [
    de(n),
    o ? de(o) : "0x",
    d ? de(d) : "0x",
    r ? de(r) : "0x",
    a ?? "0x",
    s ? de(s) : "0x",
    i ?? "0x",
    l,
    ...Ks(e, t)
  ];
  return An([
    "0x01",
    ra(u)
  ]);
}
function O5(e, t) {
  const { chainId: n = 0, gas: r, data: i, nonce: o, to: a, value: s, gasPrice: c } = e;
  A5(e);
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
  ]), ra(d);
}
function Ks(e, t) {
  const n = t ?? e, { v: r, yParity: i } = n;
  if (typeof n.r > "u")
    return [];
  if (typeof n.s > "u")
    return [];
  if (typeof r > "u" && typeof i > "u")
    return [];
  const o = gs(n.r), a = gs(n.s);
  return [typeof i == "number" ? i ? de(1) : "0x" : r === 0n ? "0x" : r === 1n ? de(1) : r === 27n ? "0x" : de(1), o === "0x00" ? "0x" : o, a === "0x00" ? "0x" : a];
}
function R5(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (const n of e) {
    const { chainId: r, nonce: i, ...o } = n, a = n.address;
    t.push([
      r ? ms(r) : "0x",
      a,
      i ? ms(i) : "0x",
      ...Ks({}, o)
    ]);
  }
  return t;
}
class B5 extends ue {
  constructor({ domain: t }) {
    super(`Invalid domain "${YT(t)}".`, {
      metaMessages: ["Must be a valid EIP-712 domain."]
    });
  }
}
class K5 extends ue {
  constructor({ primaryType: t, types: n }) {
    super(`Invalid primary type \`${t}\` must be one of \`${JSON.stringify(Object.keys(n))}\`.`, {
      docsPath: "/api/glossary/Errors#typeddatainvalidprimarytypeerror",
      metaMessages: ["Check that the primary type is a key in `types`."]
    });
  }
}
class $5 extends ue {
  constructor({ type: t }) {
    super(`Struct type "${t}" is invalid.`, {
      metaMessages: ["Struct type must not be a Solidity type."],
      name: "InvalidStructTypeError"
    });
  }
}
function U5(e) {
  const { domain: t, message: n, primaryType: r, types: i } = e, o = (a, s) => {
    for (const c of a) {
      const { name: d, type: l } = c, u = s[d], f = l.match(F0);
      if (f && (typeof u == "number" || typeof u == "bigint")) {
        const [w, g, m] = f;
        de(u, {
          signed: g === "int",
          size: Number.parseInt(m, 10) / 8
        });
      }
      if (l === "address" && typeof u == "string" && !no(u))
        throw new to({ address: u });
      const p = l.match(ET);
      if (p) {
        const [w, g] = p;
        if (g && Qe(u) !== Number.parseInt(g, 10))
          throw new LC({
            expectedSize: Number.parseInt(g, 10),
            givenSize: Qe(u)
          });
      }
      const y = i[l];
      y && (H5(l), o(y, u));
    }
  };
  if (i.EIP712Domain && t) {
    if (typeof t != "object")
      throw new B5({ domain: t });
    o(i.EIP712Domain, t);
  }
  if (r !== "EIP712Domain")
    if (i[r])
      o(i[r], n);
    else
      throw new K5({ primaryType: r, types: i });
}
function Q0({ domain: e }) {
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
function H5(e) {
  if (e === "address" || e === "bool" || e === "string" || e.startsWith("bytes") || e.startsWith("uint") || e.startsWith("int"))
    throw new $5({ type: e });
}
function L5(e) {
  const { domain: t = {}, message: n, primaryType: r } = e, i = {
    EIP712Domain: Q0({ domain: t }),
    ...e.types
  };
  U5({
    domain: t,
    message: n,
    primaryType: r,
    types: i
  });
  const o = ["0x1901"];
  return t && o.push(z5({
    domain: t,
    types: i
  })), r !== "EIP712Domain" && o.push(ek({
    data: n,
    primaryType: r,
    types: i
  })), Nn(_T(o));
}
function z5({ domain: e, types: t }) {
  return ek({
    data: e,
    primaryType: "EIP712Domain",
    types: t
  });
}
function ek({ data: e, primaryType: t, types: n }) {
  const r = tk({
    data: e,
    primaryType: t,
    types: n
  });
  return Nn(r);
}
function tk({ data: e, primaryType: t, types: n }) {
  const r = [{ type: "bytes32" }], i = [N5({ primaryType: t, types: n })];
  for (const o of n[t]) {
    const [a, s] = rk({
      types: n,
      name: o.name,
      type: o.type,
      value: e[o.name]
    });
    r.push(a), i.push(s);
  }
  return Vp(r, i);
}
function N5({ primaryType: e, types: t }) {
  const n = ms(M5({ primaryType: e, types: t }));
  return Nn(n);
}
function M5({ primaryType: e, types: t }) {
  let n = "";
  const r = nk({ primaryType: e, types: t });
  r.delete(e);
  const i = [e, ...Array.from(r).sort()];
  for (const o of i)
    n += `${o}(${t[o].map(({ name: a, type: s }) => `${s} ${a}`).join(",")})`;
  return n;
}
function nk({ primaryType: e, types: t }, n = /* @__PURE__ */ new Set()) {
  const i = e.match(/^\w*/u)?.[0];
  if (n.has(i) || t[i] === void 0)
    return n;
  n.add(i);
  for (const o of t[i])
    nk({ primaryType: o.type, types: t }, n);
  return n;
}
function rk({ types: e, name: t, type: n, value: r }) {
  if (e[n] !== void 0)
    return [
      { type: "bytes32" },
      Nn(tk({ data: r, primaryType: n, types: e }))
    ];
  if (n === "bytes")
    return [{ type: "bytes32" }, Nn(r)];
  if (n === "string")
    return [{ type: "bytes32" }, Nn(ms(r))];
  if (n.lastIndexOf("]") === n.length - 1) {
    const i = n.slice(0, n.lastIndexOf("[")), o = r.map((a) => rk({
      name: t,
      type: i,
      types: e,
      value: a
    }));
    return [
      { type: "bytes32" },
      Nn(Vp(o.map(([a]) => a), o.map(([, a]) => a)))
    ];
  }
  return [{ type: n }, r];
}
function D5(e) {
  const t = D0(e, 0, 1);
  if (t === "0x04")
    return "eip7702";
  if (t === "0x03")
    return "eip4844";
  if (t === "0x02")
    return "eip1559";
  if (t === "0x01")
    return "eip2930";
  if (t !== "0x" && Np(t) >= 192)
    return "legacy";
  throw new t5({ serializedType: t });
}
const vw = "bitcoin-taproot-keypath-v1", kw = "bip341-sighash-default-keypath", ik = ["bitcoin", "testnet", "signet", "regtest"], ia = 21000000n * 100000000n, ok = 137, ak = /^[0-9a-f]+$/, F5 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", j5 = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", V5 = 734539939, W5 = 1;
function ge(e) {
  throw new h("invalid_payload", e);
}
function xw(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && ge(`${t} must be an object`), e;
}
function Sw(e, t, n) {
  const r = Object.keys(e).filter((o) => !t.includes(o));
  r.length > 0 && ge(`${n} carries unsupported fields: ${r.sort().join(", ")}`);
  const i = t.filter((o) => !(o in e));
  i.length > 0 && ge(`${n} is missing required fields: ${i.join(", ")}`);
}
function zc(e, t, n) {
  return (typeof e != "string" || n !== void 0 && e.length !== n || e.length === 0 || !ak.test(e)) && ge(`${t} must be lowercase hexadecimal${n === void 0 ? "" : ` of length ${n}`}`), e;
}
function q5(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < n || e > r) && ge(`${t} must be an integer in ${n}..${r}`), e;
}
function ze(...e) {
  const t = new Uint8Array(e.reduce((r, i) => r + i.length, 0));
  let n = 0;
  for (const r of e)
    t.set(r, n), n += r.length;
  return t;
}
function yo(e, t, n, r) {
  return t + n > e.length && ge(`transaction is truncated while reading ${r}`), [e.slice(t, t + n), t + n];
}
function vc(e, t, n) {
  t >= e.length && ge(`transaction is truncated before ${n}`);
  const r = e[t];
  return r >= 253 && ge(`${n} must use a single-byte CompactSize`), [r, t + 1];
}
function nu(e) {
  return ((e[0] ?? 0) | (e[1] ?? 0) << 8 | (e[2] ?? 0) << 16 | (e[3] ?? 0) << 24) >>> 0;
}
function G5(e) {
  let t = 0n;
  for (let n = 0; n < 8; n += 1) t |= BigInt(e[n] ?? 0) << BigInt(n * 8);
  return t;
}
function St(e) {
  return new Uint8Array([e & 255, e >>> 8 & 255, e >>> 16 & 255, e >>> 24 & 255]);
}
function Bd(e) {
  const t = new Uint8Array(8);
  let n = e;
  for (let r = 0; r < 8; r += 1)
    t[r] = Number(n & 0xffn), n >>= 8n;
  return t;
}
function sk(e) {
  if (e.length === 25 && e[0] === 118 && e[1] === 169 && e[2] === 20 && e[23] === 136 && e[24] === 172) return "p2pkh";
  if (e.length === 23 && e[0] === 169 && e[1] === 20 && e[22] === 135) return "p2sh";
  if (e.length === 22 && e[0] === 0 && e[1] === 20) return "p2wpkh";
  if (e.length === 34 && e[0] === 0 && e[1] === 32) return "p2wsh";
  if (e.length === 34 && e[0] === 81 && e[1] === 32) return "p2tr";
  ge("transaction output uses an unsupported script template");
}
function ck(e) {
  (e.length === 0 || e.length % 2 || e.length > ok * 2 || !ak.test(e)) && ge("unsignedTransaction must be lowercase hex, without 0x or whitespace, and at most 137 bytes");
  const t = Uint8Array.from(e.match(/../g), ($) => Number.parseInt($, 16));
  (t.length < 4 || t[0] !== 2 || t[1] !== 0 || t[2] !== 0 || t[3] !== 0) && ge("transaction version must be exactly 2");
  let n = 4;
  const [r, i] = vc(t, n, "input count");
  n = i, r !== 1 && ge("transaction must contain exactly one input");
  const [o, a] = yo(t, n, 32, "outpoint hash");
  n = a, o.every(($) => $ === 0) && ge("outpoint hash must not be null");
  const [s, c] = yo(t, n, 4, "outpoint index");
  n = c;
  const d = nu(s), [l, u] = vc(t, n, "scriptSig length");
  n = u, l !== 0 && ge("scriptSig must be empty");
  const [f, p] = yo(t, n, 4, "sequence");
  n = p;
  const y = nu(f);
  y !== 4294967293 && y !== 4294967294 && y !== 4294967295 && ge("sequence must be 0xfffffffd, 0xfffffffe, or 0xffffffff");
  const [w, g] = vc(t, n, "output count");
  n = g, w !== 1 && w !== 2 && ge("transaction must contain one or two outputs");
  const m = [], v = { p2pkh: 546n, p2sh: 540n, p2wpkh: 294n, p2wsh: 330n, p2tr: 330n };
  for (let $ = 0; $ < w; $ += 1) {
    const [H, R] = yo(t, n, 8, `output ${$} amount`);
    n = R;
    const M = G5(H);
    (M < 1n || M > ia) && ge(`output ${$} amount is outside the Bitcoin money range`);
    const [W, I] = vc(t, n, `output ${$} script length`);
    n = I;
    const [E, _] = yo(t, n, W, `output ${$} script`);
    n = _;
    const A = sk(E);
    W !== { p2pkh: 25, p2sh: 23, p2wpkh: 22, p2wsh: 34, p2tr: 34 }[A] && ge(`output ${$} script length is not canonical for ${A}`), M < v[A] && ge(`output ${$} is below the V1 ${A} dust floor`), m.push({ amountSats: M, scriptPubKey: E, kind: A });
  }
  const [x, b] = yo(t, n, 4, "locktime");
  n = b;
  const k = nu(x);
  k !== 0 && ge("locktime must be exactly zero"), n !== t.length && ge("transaction has trailing bytes");
  const K = m.reduce(($, H) => $ + H.amountSats, 0n);
  return (K < 1n || K > ia) && ge("output total is outside the Bitcoin money range"), { raw: t, prevoutHashLe: o, prevoutIndex: d, sequence: y, outputs: m, locktime: k };
}
function Z5(e, t) {
  const n = se(new TextEncoder().encode(e));
  return se(ze(n, n, t));
}
function Y5(e, t, n) {
  const r = ze(e.prevoutHashLe, St(e.prevoutIndex)), i = ze(new Uint8Array([n.length]), n), o = e.outputs.map((s) => ze(Bd(s.amountSats), new Uint8Array([s.scriptPubKey.length]), s.scriptPubKey)), a = ze(
    new Uint8Array([0, 0]),
    St(2),
    St(e.locktime),
    se(r),
    se(Bd(t)),
    se(i),
    se(St(e.sequence)),
    se(ze(...o)),
    new Uint8Array([0]),
    St(0)
  );
  return Z5("TapSighash", a);
}
function X5(e) {
  return BigInt(`0x${Y(e)}`);
}
function sf(e) {
  return Nf(se(e));
}
function _w(e, t) {
  const n = ze(new Uint8Array([e]), t), r = se(se(n)).slice(0, 4), i = ze(n, r);
  let o = X5(i), a = "";
  for (; o > 0n; ) {
    const s = Number(o % 58n);
    a = F5[s] + a, o /= 58n;
  }
  for (const s of i) {
    if (s !== 0) break;
    a = `1${a}`;
  }
  return a;
}
function J5(e, t, n) {
  let r = 0, i = 0;
  const o = [], a = (1 << n) - 1;
  for (const s of e)
    for (r = r << t | s, i += t; i >= n; )
      i -= n, o.push(r >> i & a);
  return i > 0 && o.push(r << n - i & a), o;
}
function Q5(e) {
  const t = [996825010, 642813549, 513874426, 1027748829, 705979059];
  let n = 1;
  for (const r of e) {
    const i = n >>> 25;
    n = (n & 33554431) << 5 ^ r;
    for (let o = 0; o < 5; o += 1) i >>> o & 1 && (n ^= t[o]);
  }
  return n >>> 0;
}
function ru(e, t, n) {
  const r = e === "bitcoin" ? "bc" : e === "regtest" ? "bcrt" : "tb", i = [t, ...J5(n, 8, 5)], o = [...r].map((d) => d.charCodeAt(0) >> 5).concat([0], [...r].map((d) => d.charCodeAt(0) & 31)), a = t === 0 ? W5 : V5, s = Q5(o.concat(i, [0, 0, 0, 0, 0, 0])) ^ a, c = Array.from({ length: 6 }, (d, l) => s >>> 5 * (5 - l) & 31);
  return `${r}1${i.concat(c).map((d) => j5[d]).join("")}`;
}
function xs(e, t) {
  const n = sk(t), r = e === "bitcoin";
  return n === "p2pkh" ? _w(r ? 0 : 111, t.slice(3, 23)) : n === "p2sh" ? _w(r ? 5 : 196, t.slice(2, 22)) : n === "p2wpkh" || n === "p2wsh" ? ru(e, 0, t.slice(2)) : ru(e, 1, t.slice(2));
}
function e6(e) {
  const t = sf(e), n = ze(new Uint8Array([0, 20]), t);
  return [
    ze(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    n,
    ze(new Uint8Array([169, 20]), sf(n), new Uint8Array([135]))
  ];
}
function Bo(e, t) {
  return e.length === t.length && e.every((n, r) => n === t[r]);
}
function kc(e) {
  const t = e / 100000000n, n = e % 100000000n;
  return n === 0n ? `${t}.00000000` : `${t}.${n.toString().padStart(8, "0")}`;
}
function dk(e, t) {
  const n = e / BigInt(t), r = e % BigInt(t);
  if (r === 0n) return `${n.toString()} sat/vB`;
  const i = (r * 10000n / BigInt(t)).toString().padStart(4, "0").replace(/0+$/, "");
  return `${n.toString()}.${i} sat/vB`;
}
function lk(e) {
  return Y(se(se(e.raw)).slice().reverse());
}
function t6(e, t) {
  const n = t.transaction, r = Q("bitcoin.network", { network: e.network }), i = [
    Q("bitcoin.title"),
    ...t.highFeeWarning ? [Q("bitcoin.highFeeWarning"), ""] : [],
    r,
    Q("bitcoin.networkWarning"),
    Q("bitcoin.input", { txid: Y(n.prevoutHashLe.slice().reverse()), vout: n.prevoutIndex }),
    Q("bitcoin.inputAmount", { sats: e.prevout.amountSats, btc: kc(BigInt(e.prevout.amountSats)) }),
    Q("bitcoin.outputs")
  ];
  return n.outputs.forEach((o, a) => {
    const s = t.sameKeyOutputIndexes.includes(a);
    i.push(Q("bitcoin.output", {
      index: a + 1,
      address: xs(e.network, o.scriptPubKey),
      sats: o.amountSats.toString(),
      btc: kc(o.amountSats),
      role: Q(s ? "bitcoin.sameKeyReturn" : "bitcoin.recipient")
    }));
  }), i.push(
    Q("bitcoin.fee", { sats: t.feeSats.toString(), btc: kc(t.feeSats), rate: dk(t.feeSats, t.signedVsize) }),
    Q("bitcoin.vsize", { vsize: t.signedVsize }),
    Q(n.sequence === 4294967293 ? "bitcoin.rbfSignals" : "bitcoin.rbfDoesNotSignal"),
    Q("bitcoin.netLeaving", { sats: t.netLeavingSats.toString(), btc: kc(t.netLeavingSats) }),
    Q("bitcoin.unsignedTxid", { txid: lk(n) }),
    Q("bitcoin.outputKey", { key: Y(t.outputKeyXOnly) })
  ), i.join(`
`);
}
function n6(e, t) {
  const n = xw(e, "signingContext");
  Sw(n, ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"], "bitcoin signingContext"), n.kind !== vw && ge("unsupported Bitcoin signing_context kind"), (typeof n.network != "string" || !ik.includes(n.network)) && ge("bitcoin signing_context network is invalid");
  const r = zc(n.unsignedTransaction, "unsignedTransaction");
  r.length > ok * 2 && ge("unsignedTransaction exceeds the 137-byte V1 limit");
  const i = xw(n.prevout, "signingContext.prevout");
  Sw(i, ["amountSats", "scriptPubKey"], "signingContext.prevout");
  const o = q5(i.amountSats, "prevout.amountSats", 1, Number(ia)), a = zc(i.scriptPubKey, "prevout.scriptPubKey", 68);
  a.startsWith("5120") || ge("prevout.scriptPubKey must be a lowercase P2TR output key script"), n.digestAlgorithm !== kw && ge("unsupported Bitcoin digest algorithm");
  const s = zc(n.digest, "signingContext.digest", 64);
  return s !== t && ge("Bitcoin signing_context digest must match the sign request digest exactly"), {
    kind: vw,
    network: n.network,
    unsignedTransaction: r,
    prevout: { amountSats: o, scriptPubKey: a },
    digestAlgorithm: kw,
    digest: s
  };
}
function uk(e, t, n) {
  const r = n6(e, t), i = ck(r.unsignedTransaction), o = Uint8Array.from(r.prevout.scriptPubKey.match(/../g), (m) => Number.parseInt(m, 16)), a = o.slice(2);
  let s;
  if (n !== void 0) {
    const m = zc(n, "signing public key", 66);
    s = Uint8Array.from(m.match(/../g), (x) => Number.parseInt(x, 16)), s[0] !== 2 && s[0] !== 3 && ge("signing public key must be compressed secp256k1");
    const v = sv(m);
    Bo(a, v) || ge("prevout.scriptPubKey does not bind to the signing key's BIP86 output key");
  }
  if (s)
    for (const m of i.outputs)
      e6(s).some((v) => Bo(v, m.scriptPubKey)) && ge("transaction sends to a same-key legacy or SegWit-v0 address this workflow cannot spend");
  const c = i.outputs.flatMap((m, v) => Bo(m.scriptPubKey, o) ? [v] : []);
  c.length > 1 && ge("transaction may contain at most one same-key P2TR return output");
  const d = i.outputs.reduce((m, v) => m + v.amountSats, 0n), l = BigInt(r.prevout.amountSats) - d;
  l <= 0n && ge("transaction fee must be positive");
  const u = i.raw.length * 4 + 68, f = Math.ceil(u / 4);
  l > 10000n * BigInt(f) && ge("transaction fee rate exceeds the 10,000 sat/vB V1 safety ceiling");
  const p = Y(Y5(i, BigInt(r.prevout.amountSats), o));
  p !== r.digest && ge("Bitcoin signing_context digest does not match the independently computed BIP341 digest");
  const y = c.reduce((m, v) => m + i.outputs[v].amountSats, 0n), w = l > 100n * BigInt(f) || l * 100n > BigInt(r.prevout.amountSats) * 2n, g = BigInt(r.prevout.amountSats) - y;
  return {
    digest: p,
    display: t6(r, {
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
      spendingAddress: xs(r.network, o),
      inputTxid: Y(i.prevoutHashLe.slice().reverse()),
      inputVout: i.prevoutIndex,
      inputAmountSats: BigInt(r.prevout.amountSats),
      outputs: i.outputs.map((m, v) => ({
        address: xs(r.network, m.scriptPubKey),
        amountSats: m.amountSats,
        sameKey: c.includes(v)
      })),
      feeSats: l,
      feeRate: dk(l, f),
      signedVsize: f,
      netLeavingSats: g,
      highFeeWarning: w,
      sequence: i.sequence,
      signalsRbf: i.sequence === 4294967293,
      locktime: i.locktime,
      unsignedTxid: lk(i),
      ...n !== void 0 ? { internalKeyXOnly: n.slice(2).toLowerCase() } : {},
      outputKeyXOnly: Y(a),
      unsignedTransaction: r.unsignedTransaction,
      prevoutScriptPubKey: r.prevout.scriptPubKey
    },
    transaction: i,
    outputKeyXOnly: a
  };
}
const Aw = `avault-agent-operation:v1
`;
function wo(e) {
  if (typeof e != "object" || e === null || Array.isArray(e)) throw new Error("signing context is malformed");
  return e;
}
function Ew(e) {
  return e.startsWith("0x") ? e.toLowerCase() : `0x${e.toLowerCase()}`;
}
function iu(e, t) {
  const n = Ew(e), r = Ew(t);
  if (n !== r)
    throw new Error("signing digest does not match verified context");
  return r.slice(2);
}
function Nc(e) {
  return typeof e == "bigint" ? e.toString() : typeof e == "string" || typeof e == "number" || typeof e == "boolean" ? String(e) : e == null ? "" : Ko(e);
}
function Ko(e) {
  if (typeof e == "bigint") return JSON.stringify(e.toString());
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(Ko).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${Ko(t[n])}`).join(",")}}`;
}
const r6 = OC([
  "function approve(address spender,uint256 amount)",
  // A common extension, not an EIP-20 method: the amount is added to the current allowance.
  "function increaseAllowance(address spender,uint256 addedValue)",
  "function transfer(address to,uint256 amount)",
  "function transferFrom(address from,address to,uint256 amount)",
  "function permit(address owner,address spender,uint256 value,uint256 deadline,uint8 v,bytes32 r,bytes32 s)",
  "function setApprovalForAll(address operator,bool approved)",
  "function safeTransferFrom(address from,address to,uint256 tokenId)",
  "function safeTransferFrom(address from,address to,uint256 tokenId,bytes data)"
]), i6 = {
  approve: "ERC-20/ERC-721 approve",
  increaseAllowance: "ERC-20 increaseAllowance (extension)",
  transfer: "ERC-20 transfer",
  transferFrom: "ERC-20/ERC-721 transferFrom",
  permit: "ERC-20 permit",
  setApprovalForAll: "ERC-721 setApprovalForAll",
  safeTransferFrom: "ERC-721 safeTransferFrom",
  safeTransferFromWithData: "ERC-721 safeTransferFrom"
}, o6 = new Map(
  r6.map((e) => {
    const t = e.name === "safeTransferFrom" && e.inputs.length === 4 ? "safeTransferFromWithData" : e.name;
    return [$T(e), { call: t, item: e }];
  })
);
function a6(e) {
  return `${e.name}(${e.inputs.map((t) => t.type).join(",")})`;
}
function s6(e) {
  if (e == null || e === "" || e === "0x") return "0x";
  if (typeof e != "string" || !/^0x[0-9a-fA-F]*$/.test(e) || e.length % 2 !== 0)
    throw new Error("EVM transaction calldata is malformed");
  return e.toLowerCase();
}
const c6 = /* @__PURE__ */ new Set([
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
]), d6 = /* @__PURE__ */ new Set(["domain", "types", "primaryType", "message"]);
function ou(e, t, n) {
  const r = Object.keys(e).filter((i) => !t.has(i));
  if (r.length > 0)
    throw new Error(`${n} carries unsupported field: ${r.sort().join(", ")}`);
}
function fk(e) {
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
function l6(e, t) {
  if (t.chainId === void 0 || t.chainId === null || t.chainId === "")
    throw new Error("EVM transaction chain id is required");
  if (String(t.chainId) !== String(e.chainId))
    throw new Error("EVM transaction chain id mismatch");
}
function u6(e) {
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
function f6(e) {
  if (e.length < 10) return null;
  const t = o6.get(e.slice(0, 10));
  if (!t) return null;
  let n;
  try {
    if (n = DT(t.item.inputs, `0x${e.slice(10)}`), Vp(t.item.inputs, n).toLowerCase() !== `0x${e.slice(10)}`) return null;
  } catch {
    return null;
  }
  return {
    call: t.call,
    signature: a6(t.item),
    arguments: t.item.inputs.map((r, i) => ({
      name: r.name ?? `arg${i}`,
      type: r.type,
      value: Nc(n[i])
    }))
  };
}
function p6(e, t, n) {
  const r = fk(e), i = s6(e.data), o = (c) => (t[c] === void 0 ? 0n : t[c]).toString(), a = e.to === void 0 || e.to === null || e.to === "" ? null : String(e.to), s = a === null ? null : f6(i);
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
function h6(e) {
  const t = [Q("evm.title", { chainId: e.chainId })];
  if (e.blindSigning && t.push(Q("sign.blindNotice")), t.push(
    Q("evm.type", { type: e.type }),
    e.to === null ? Q("evm.contractCreation") : Q("evm.to", { to: e.to }),
    Q("evm.value", { value: e.value }),
    Q("evm.nonce", { value: e.nonce }),
    Q("evm.gas", { value: e.gas })
  ), e.gasPrice !== void 0 && t.push(Q("evm.gasPrice", { value: e.gasPrice })), e.maxFeePerGas !== void 0 && t.push(Q("evm.maxFeePerGas", { value: e.maxFeePerGas })), e.maxPriorityFeePerGas !== void 0 && t.push(Q("evm.maxPriorityFeePerGas", { value: e.maxPriorityFeePerGas })), e.decoded) {
    t.push(Q("evm.call", { call: `${i6[e.decoded.call]} ${e.decoded.signature}` }));
    for (const n of e.decoded.arguments) t.push(`  ${n.name} (${n.type}): ${n.value}`);
  }
  return t.push(
    e.selector === null ? Q("evm.selectorNone") : Q("evm.selector", { selector: e.selector }),
    e.calldata === "0x" ? Q("evm.calldataNone") : Q("evm.calldata", { bytes: e.calldataBytes, calldata: e.calldata })
  ), t.join(`
`);
}
function y6(e) {
  on(e);
  const t = wo(e), n = {
    "evm-transaction": ["kind", "chainId", "unsignedTransaction", "digestAlgorithm", "digest"],
    "eip-712-typed-data": ["kind", "typedData", "digestAlgorithm", "digest"],
    "avault-agent-operation": ["kind", "canonicalPreimage", "digestAlgorithm", "digest"],
    "bitcoin-taproot-keypath-v1": ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"]
  }, r = Object.hasOwn(n, e.kind) ? n[e.kind] : void 0;
  if (!r) throw new Error("unsupported signing context");
  if (ou(t, new Set(r), "signing context"), typeof e.digest != "string" || !/^(?:0x)?[0-9a-fA-F]{64}$/.test(e.digest))
    throw new Error("signing context digest must be 32 bytes");
  switch (e.kind) {
    case "evm-transaction": {
      if (e.digestAlgorithm !== "keccak256") throw new Error("unsupported EVM digest algorithm");
      const i = wo(e.unsignedTransaction);
      ou(i, c6, "EVM transaction"), l6(e, i), fk(i);
      const o = u6(i), a = E5(o), s = iu(e.digest, Nn(a)), c = p6(i, o, a);
      if (D5(a) !== c.type) throw new Error("EVM transaction type does not match its serialization");
      return {
        digest: s,
        challenge: Gt(s),
        display: h6(c),
        evm: c
      };
    }
    case "eip-712-typed-data": {
      if (e.digestAlgorithm !== "eip712") throw new Error("unsupported EIP-712 digest algorithm");
      const i = wo(e.typedData);
      ou(i, d6, "EIP-712 typed data");
      const o = wo(i.domain);
      if (o.chainId === void 0 || o.verifyingContract === void 0)
        throw new Error("EIP-712 domain must include chainId and verifyingContract");
      const a = iu(e.digest, L5(i));
      return {
        digest: a,
        challenge: Gt(a),
        display: [
          "EIP-712 typed data",
          `domain.chainId: ${Nc(o.chainId)}`,
          `domain.verifyingContract: ${Nc(o.verifyingContract)}`,
          `domain: ${Ko(o)}`,
          `types: ${Ko(wo(i.types))}`,
          `primaryType: ${Nc(i.primaryType)}`,
          `message: ${Ko(wo(i.message))}`
        ].join(`
`),
        typedData: i
      };
    }
    case "avault-agent-operation": {
      if (e.digestAlgorithm !== "avault-operation-hash-v1") throw new Error("unsupported avault digest algorithm");
      if (typeof e.canonicalPreimage != "string" || !e.canonicalPreimage.startsWith(Aw) || e.canonicalPreimage.slice(Aw.length).trim().length === 0)
        throw new Error("canonical preimage must start with avault-agent-operation:v1\\n followed by operation text; recreate the request");
      const i = iu(e.digest, sE(se(new TextEncoder().encode(e.canonicalPreimage))));
      return {
        digest: i,
        challenge: Gt(i),
        display: ["Avault agent operation", e.canonicalPreimage].join(`
`)
      };
    }
    case "bitcoin-taproot-keypath-v1": {
      const i = uk(e, e.digest);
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
function Mc(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const t = e.messageHex;
  if (typeof t == "string")
    try {
      $m(t);
    } catch {
      throw new h("invalid_payload", "signing messageHex exceeds the 1 MiB decoded limit");
    }
}
function bl(e) {
  if (Mc(e), on(e), !e || typeof e != "object" || Array.isArray(e)) throw new h("invalid_payload", "Solana signing context must be an object");
  const t = e;
  if (t.kind !== "solana-transaction-v1" || Object.keys(t).some((n) => n !== "kind" && n !== "messageHex") || typeof t.messageHex != "string" || t.messageHex.length === 0 || t.messageHex.length % 2 !== 0 || !/^[0-9a-f]+$/.test(t.messageHex))
    throw new h("invalid_payload", "Solana context requires only kind and nonempty lowercase even messageHex; no digest alias");
  return { kind: "solana-transaction-v1", messageHex: t.messageHex };
}
function w6(e, t, n) {
  if (n.kind !== "keypair" || !n.publicKey) throw new Error("protected signing requires a keypair protected record");
  const r = Ar(n.curve);
  if (e === is || t.kind === "solana-transaction-v1" || r === "ed25519") {
    if (e !== is || t.kind !== "solana-transaction-v1" || r !== "ed25519")
      throw new h("invalid_payload", "Ed25519 signing requires an Ed25519 record, ed25519 scheme and Solana context together");
    bl(t);
  }
}
const $s = 1048576, g6 = ["bitcoin-p2pkh-v1", "bitcoin-p2wpkh-v1"];
function Et(e, t, n, r) {
  if (typeof e != "string" || e.length === 0 || e.length > t * 2 || e.length % 2 || r !== void 0 && e.length !== r * 2) throw new h("invalid_payload", `${n} has an invalid hexadecimal size`);
  for (let i = 0; i < e.length; i++) {
    const o = e.charCodeAt(i);
    if (!(o >= 48 && o <= 57) && !(o >= 97 && o <= 102)) throw new h("invalid_payload", `${n} must be lowercase hexadecimal`);
  }
  return e;
}
const Iw = 524288, m6 = 4718592, b6 = 2162688;
function Ge(e) {
  throw new h("invalid_payload", `Bitcoin resource limit: ${e}`);
}
function Pe(e, t) {
  if (!(!e || typeof e != "object"))
    return Object.getOwnPropertyDescriptor(e, t)?.value;
}
function Kd(e, t) {
  return !!e && typeof e == "object" && Object.hasOwn(e, t);
}
function v6(e) {
  return g6.includes(Pe(e, "kind")) || Kd(Pe(e, "prevout"), "parentTransaction");
}
function pk(e, t) {
  if (!e || typeof e != "object") return;
  const n = Pe(e, "prevout");
  Kd(n, "parentTransaction") && (Et(Pe(n, "parentTransaction"), $s, "parentTransaction"), t.set(n, "parentTransaction"));
  const r = Pe(e, "unsignedTransaction");
  r !== void 0 && Et(r, 137, "unsignedTransaction");
  const i = Pe(e, "digest");
  i !== void 0 && Et(i, 32, "digest", 32);
  const o = Pe(n, "txid");
  o !== void 0 && Et(o, 32, "parent txid", 32);
  const a = Pe(n, "scriptPubKey");
  a !== void 0 && Et(a, 25, "prevout script");
}
function Jp(e, t, n, r = 2) {
  let i = 0, o = 0, a = 0, s = 0, c = 0;
  const d = /* @__PURE__ */ new Set();
  function l(p, y = !1) {
    i += p, y || (o += p), (i > n || o > Iw) && Ge("canonical byte budget exceeded");
  }
  function u(p, y = !1) {
    p.length > (y ? $s * 2 : Iw) && Ge("string size exceeded"), l(2);
    for (let w = 0; w < p.length; w++) {
      const g = p.charCodeAt(w);
      let m;
      if (g === 34 || g === 92 || g === 8 || g === 9 || g === 10 || g === 12 || g === 13) m = 2;
      else if (g < 32) m = 6;
      else if (g < 128) m = 1;
      else if (g < 2048) m = 2;
      else if (g >= 55296 && g <= 56319) {
        const v = p.charCodeAt(++w);
        v >= 56320 && v <= 57343 || Ge("unpaired Unicode surrogate"), m = 4;
      } else
        g >= 56320 && g <= 57343 && Ge("unpaired Unicode surrogate"), m = 3;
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
    (++a > 4096 || p.depth > 16) && Ge("node/depth budget exceeded");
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
      Number.isSafeInteger(y) || Ge("numbers must be safe integers"), l(String(y).length);
      continue;
    }
    if (typeof y == "string") {
      p.proof && (++s > r || (c += y.length) > 4194304) && Ge("proof-copy budget exceeded"), u(y, p.proof);
      continue;
    }
    (!y || typeof y != "object") && Ge("only JSON values are permitted"), d.has(y) && Ge("cyclic structure");
    const w = Array.isArray(y);
    !w && Object.getPrototypeOf(y) !== Object.prototype && Object.getPrototypeOf(y) !== null && Ge("only plain JSON objects are permitted"), w && y.length > 2048 && Ge("array size/shape exceeded"), d.add(y), f.push({ exit: y });
    const g = Reflect.ownKeys(y);
    if (w) {
      g.length !== y.length + 1 && Ge("array size/shape exceeded"), l(2 + Math.max(0, y.length - 1));
      for (let m = y.length - 1; m >= 0; m--) {
        const v = Object.getOwnPropertyDescriptor(y, String(m));
        (!v || !("value" in v) || !v.enumerable) && Ge("array accessors/holes are not JSON"), f.push({ value: v.value, depth: p.depth + 1 });
      }
    } else {
      g.length > 128 && Ge("object field budget exceeded");
      const m = [];
      for (const v of g) {
        typeof v != "string" && Ge("symbol fields are not JSON");
        const x = Object.getOwnPropertyDescriptor(y, v);
        (!("value" in x) || !x.enumerable) && Ge("accessor/nonenumerable fields are not JSON"), m.push([v, x.value]);
      }
      l(2 + Math.max(0, m.length - 1));
      for (const [v, x] of m) {
        u(v), l(1), v === "parentTransaction" && t.get(y) !== v && Ge("additional embedded proof copy");
        const b = t.get(y) === v;
        b && typeof x != "string" && Ge("proof must be a string"), f.push({ value: x, depth: p.depth + 1, proof: b });
      }
    }
  }
}
function hk(e) {
  const t = /* @__PURE__ */ new Map();
  pk(e, t), Jp(e, t, Pe(e, "kind") === "bitcoin-p2wpkh-v1" ? 4096 : b6);
}
function k6(e) {
  const t = Pe(Pe(e, "context"), "release"), n = Pe(e, "delivery"), r = Pe(Pe(n, "operation_context"), "release"), i = [Pe(e, "signingContext"), Pe(e, "signing_context"), Pe(t, "signingContext"), Pe(n, "signing_context"), Pe(r, "signingContext")];
  if (!i.some(v6)) return;
  Kd(e, "signingContext") && Kd(e, "signing_context") && Ge("multiple direct context aliases");
  const o = /* @__PURE__ */ new Map();
  for (const s of i) pk(s, o);
  const a = Pe(Pe(e, "material"), "envelope");
  if (a && typeof a == "object") {
    const s = Reflect.ownKeys(a);
    s.length > 128 && Ge("material envelope field budget exceeded");
    for (const c of s) {
      const d = Object.getOwnPropertyDescriptor(a, c)?.value;
      typeof d == "string" && d.length > 262144 && Ge("material envelope string exceeded");
    }
  }
  Jp(e, o, m6);
  for (const s of i) s !== void 0 && hk(s);
}
const x6 = ["review.kind.bitcoinLegacyTransfer", "review.kind.bitcoinNativeTransfer"], S6 = 2621440;
function yk(e) {
  const t = Pe(e, "review");
  if (!x6.includes(Pe(t, "kind"))) return;
  const n = Pe(t, "details"), r = /* @__PURE__ */ new Map();
  if (Array.isArray(n) && n.length <= 16)
    for (let i = 0; i < n.length; i++) {
      const o = Pe(Pe(n, String(i)), "fields");
      if (!(!Array.isArray(o) || o.length > 512))
        for (let a = 0; a < o.length; a++) {
          const s = Pe(o, String(a));
          Pe(s, "label") === "review.field.parentTransaction" && (Et(Pe(s, "value"), $s, "parentTransaction"), r.set(s, "value"));
        }
    }
  Jp(e, r, S6, 1);
}
function hi(e) {
  if (!e || typeof e != "object") return !1;
  const t = e.kind;
  return t === "bitcoin-p2pkh-v1" || t === "bitcoin-p2wpkh-v1";
}
function Ee(e) {
  throw new h("invalid_payload", e);
}
function Pw(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && Ee(`${t} must be an object`), e;
}
function Cw(e, t, n) {
  (Object.keys(e).length !== t.length || t.some((r) => !Object.hasOwn(e, r))) && Ee(`${n} has unsupported or missing fields`);
}
function Tw(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < t || e > n) && Ee(`${r} is outside its integer range`), e;
}
function So(e) {
  return se(se(e));
}
function cf(e) {
  return Y(So(e).reverse());
}
function Qp(e) {
  Et(e, 33, "selected public key", 33), /^(02|03)/.test(e) || Ee("selected public key must be compressed secp256k1");
  const t = qe(e);
  try {
    _e.Point.fromBytes(t).assertValidity();
  } catch {
    Ee("selected public key is not a secp256k1 point");
  }
  return t;
}
function xc(e) {
  const t = sf(Qp(e));
  return {
    p2pkh: ze(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    p2wpkh: ze(new Uint8Array([0, 20]), t),
    p2tr: ze(new Uint8Array([81, 32]), sv(e))
  };
}
function _6(e) {
  const t = Et(e, $s, "parentTransaction"), n = qe(t);
  let r = 0;
  function i(f) {
    (!Number.isSafeInteger(f) || f < 0 || f > n.length - r) && Ee("funding transaction is truncated");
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
    return (y === 253 && w < 253n || y === 254 && w < 65536n || y === 255 && w < 4294967296n) && Ee(`funding ${p} has a nonminimal CompactSize`), (w > BigInt(Number.MAX_SAFE_INTEGER) || w > BigInt(f)) && Ee(`funding ${p} exceeds its bound`), Number(w);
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
    l += p, (p > ia || l > ia) && Ee("funding output amount/total exceeds the Bitcoin money range");
    const y = i(a(1e4, "output script length"));
    d.push({ amountSats: p, scriptPubKey: y });
  }
  i(4), r !== n.length && Ee("funding transaction has trailing bytes or witnesses");
  const u = So(n);
  return { raw: n, outputs: d, hash: u, txid: Y(u.slice().reverse()) };
}
function A6(e, t) {
  hk(e);
  const n = Pw(e, "Bitcoin signingContext"), r = Pw(n.prevout, "Bitcoin prevout");
  Object.hasOwn(r, "parentTransaction") && Et(r.parentTransaction, $s, "parentTransaction"), Cw(n, ["kind", "addressType", "network", "unsignedTransaction", "prevout", "sighashType", "digestAlgorithm", "digest"], "Bitcoin signingContext");
  const i = n.kind === "bitcoin-p2pkh-v1";
  return (!i && n.kind !== "bitcoin-p2wpkh-v1" || n.addressType !== (i ? "p2pkh" : "p2wpkh") || n.digestAlgorithm !== (i ? "bitcoin-legacy-sighash-all" : "bitcoin-bip143-sighash-all") || n.sighashType !== 1) && Ee("Bitcoin context kind/type/algorithm/SIGHASH_ALL mismatch"), ik.includes(n.network) || Ee("Bitcoin network is invalid"), Et(n.unsignedTransaction, 137, "unsignedTransaction"), Et(n.digest, 32, "digest", 32), n.digest !== t && Ee("Bitcoin context digest differs from request digest"), Cw(r, i ? ["parentTransaction", "txid", "vout", "amountSats", "scriptPubKey"] : ["amountSats", "scriptPubKey"], "Bitcoin prevout"), Tw(r.amountSats, 1, Number(ia), "prevout amount"), Et(r.scriptPubKey, i ? 25 : 22, "prevout script", i ? 25 : 22), i && (Et(r.txid, 32, "parent txid", 32), Tw(r.vout, 0, 4294967295, "prevout vout")), n;
}
function E6(e) {
  return ze(...e.outputs.map((t) => ze(Bd(t.amountSats), new Uint8Array([t.scriptPubKey.length]), t.scriptPubKey)));
}
function I6(e, t, n, r) {
  t !== "p2pkh" && t !== "p2wpkh" && Ee("unsupported ECDSA Bitcoin type");
  const i = ze(e.prevoutHashLe, St(e.prevoutIndex)), o = ze(new Uint8Array([r.length]), r), a = E6(e), s = t === "p2pkh" ? ze(St(2), new Uint8Array([1]), i, o, St(e.sequence), new Uint8Array([e.outputs.length]), a, St(e.locktime), St(1)) : ze(St(2), So(i), So(St(e.sequence)), i, o, Bd(n), St(e.sequence), So(a), St(e.locktime), St(1));
  return Y(So(s));
}
function P6(e, t) {
  return e === "p2pkh" ? { min: t + 44, max: t + 107 } : { min: Math.ceil((4 * t + 47) / 4), max: Math.ceil((4 * t + 110) / 4) };
}
function wk(e, t, n) {
  const r = 100n * e / BigInt(n), i = (100n * e + BigInt(t) - 1n) / BigInt(t), o = (a) => `${a / 100n}.${(a % 100n).toString().padStart(2, "0")}`;
  return { lo100: r, hi100: i, lower: o(r), upper: o(i) };
}
function gk(e, t, n) {
  return e <= 0n && Ee("transaction fee must be positive"), e > 10000n * BigInt(n) && Ee("transaction fee exceeds the conservative 10,000 sat/vB ceiling"), e > 100n * BigInt(n) || 100n * e > 2n * t;
}
function mk(e, t, n, r) {
  const i = A6(e, t), o = ck(i.unsignedTransaction), a = xc(n), s = a[i.addressType];
  let c;
  if (i.kind === "bitcoin-p2pkh-v1") {
    const v = i.prevout;
    c = _6(v.parentTransaction), (!Bo(o.prevoutHashLe, c.hash) || v.txid !== c.txid || v.vout !== o.prevoutIndex || v.vout >= c.outputs.length) && Ee("Legacy parent txid/outpoint/vout mismatch");
    const x = c.outputs[v.vout];
    (x.amountSats <= 0n || x.amountSats !== BigInt(v.amountSats) || Y(x.scriptPubKey) !== v.scriptPubKey) && Ee("Legacy selected parent amount/script mismatch");
  }
  i.prevout.scriptPubKey !== Y(s) && Ee("prevout script does not match the selected key/type");
  const d = I6(o, i.addressType, BigInt(i.prevout.amountSats), a.p2pkh);
  d !== i.digest && Ee("Bitcoin digest differs from independently computed SIGHASH_ALL");
  const l = r ?? { p2pkh: n, p2wpkh: n, p2tr: n };
  l[i.addressType] !== n && Ee("selected BTC purpose point differs from selected key");
  const u = r ? [xc(l.p2pkh).p2pkh, xc(l.p2wpkh).p2wpkh, xc(l.p2tr).p2tr] : Object.values(a), f = o.outputs.flatMap((v, x) => u.some((b) => Bo(b, v.scriptPubKey)) ? [x] : []);
  f.length > 1 && Ee("transaction must not have more than one same-key/account return OUTPUT");
  const p = BigInt(i.prevout.amountSats), y = p - o.outputs.reduce((v, x) => v + x.amountSats, 0n), w = P6(i.addressType, o.raw.length), g = gk(y, p, w.min), m = f.length ? o.outputs[f[0]].amountSats : 0n;
  return {
    context: i,
    transaction: o,
    digest: d,
    publicKey: n,
    facts: {
      network: i.network,
      addressType: i.addressType,
      spendingAddress: xs(i.network, s),
      inputTxid: Y(o.prevoutHashLe.slice().reverse()),
      inputVout: o.prevoutIndex,
      inputAmountSats: p,
      prevoutScriptPubKey: i.prevout.scriptPubKey,
      scriptCode: Y(a.p2pkh),
      serializedScriptCode: `19${Y(a.p2pkh)}`,
      outputs: o.outputs.map((v, x) => ({ index: x, address: xs(i.network, v.scriptPubKey), kind: v.kind, amountSats: v.amountSats, scriptPubKey: Y(v.scriptPubKey), returned: f.includes(x) })),
      feeSats: y,
      vsize: w,
      rate: wk(y, w.min, w.max),
      highFeeWarning: g,
      returnedSats: m,
      netLeavingSats: p - m,
      sequence: o.sequence,
      signalsRbf: o.sequence === 4294967293,
      locktime: o.locktime,
      unsignedTransaction: i.unsignedTransaction,
      unsignedTemplateHash: cf(o.raw),
      ...c ? { parent: { transaction: i.kind === "bitcoin-p2pkh-v1" ? i.prevout.parentTransaction : "", txid: c.txid, byteLength: c.raw.length } } : {}
    }
  };
}
function C6(e, t, n) {
  const r = Et(e, 71, "DER signature");
  r.length < 16 && Ee("DER signature must be 8..71 bytes"), Et(t, 32, "digest", 32);
  const i = Qp(n), o = qe(r);
  try {
    const a = _e.Signature.fromBytes(o, "der");
    (a.r <= 0n || a.s <= 0n || a.hasHighS() || !Bo(a.toBytes("der"), o) || !_e.verify(o, qe(t), i, { prehash: !1, lowS: !0, format: "der" })) && Ee("invalid strict low-S DER signature for selected point/digest");
  } catch {
    Ee("invalid strict low-S DER signature for selected point/digest");
  }
  return o;
}
function T6(e, t, n, r, i) {
  const o = mk(e, t, n, i), a = C6(r, o.digest, n), s = o.transaction, c = Qp(n), d = ze(a, new Uint8Array([1]));
  let l, u;
  if (o.context.addressType === "p2pkh") {
    const y = ze(new Uint8Array([d.length]), d, new Uint8Array([33]), c);
    l = ze(s.raw.subarray(0, 41), new Uint8Array([y.length]), y, s.raw.subarray(42)), u = 4 * l.length, l.length !== s.raw.length + a.length + 36 && Ee("Legacy signed size closure failed");
  } else {
    const y = ze(new Uint8Array([2, d.length]), d, new Uint8Array([33]), c);
    l = ze(s.raw.subarray(0, 4), new Uint8Array([0, 1]), s.raw.subarray(4, s.raw.length - 4), y, s.raw.subarray(s.raw.length - 4)), u = 3 * s.raw.length + l.length, u !== 4 * s.raw.length + a.length + 39 && Ee("Native signed weight closure failed");
  }
  const f = Math.ceil(u / 4);
  (f < o.facts.vsize.min || f > o.facts.vsize.max) && Ee("signed vsize is outside its conservative range");
  const p = gk(o.facts.feeSats, o.facts.inputAmountSats, f);
  return {
    signature: Y(a),
    signedTransaction: Y(l),
    weight: u,
    vsize: f,
    txid: cf(o.context.addressType === "p2wpkh" ? s.raw : l),
    wtxid: cf(l),
    feeSats: o.facts.feeSats,
    rate: wk(o.facts.feeSats, f, f),
    highFeeWarning: p || o.facts.highFeeWarning
  };
}
const Dc = Object.freeze({
  // The source now includes authenticated fresh-UV/key proof and one-sign local
  // closure for BOTH new kinds. Release/pin registry enablement remains separate.
  ordinaryInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  hdInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  ecdsaReturnTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"])
});
function O6(e = Dc) {
  return ["p2pkh", "p2wpkh", "p2tr"].every((t) => e.ordinaryInputTypes.includes(t));
}
const bk = "11111111111111111111111111111111", vk = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", R6 = "SysvarRecentB1ockHashes11111111111111111111", B6 = 2, K6 = 4, $6 = 3, U6 = 12;
function br(e) {
  return { decoded: null, undecodedReason: e };
}
function kk(e, t) {
  let n = 0n;
  for (let r = 7; r >= 0; r -= 1) n = n << 8n | BigInt(e[t + r]);
  return n.toString();
}
function eh(e) {
  const t = [];
  for (const n of e) {
    if (n.source !== "static") return null;
    t.push(n.address);
  }
  return t;
}
function H6(e, t) {
  const n = t.length >= 4 ? (t[0] | t[1] << 8 | t[2] << 16 | t[3] << 24) >>> 0 : -1;
  return n === B6 && t.length === 12 ? L6(e, t) : n === K6 && t.length === 4 ? z6(e) : br("unsupported_instruction");
}
function L6(e, t) {
  if (e.length !== 2) return br("unsupported_instruction");
  const n = eh(e);
  if (!n) return br("unresolved_account");
  const [r, i] = n;
  return { decoded: { kind: "system-transfer", source: r, destination: i, lamports: kk(t, 4) }, undecodedReason: null };
}
function z6(e) {
  if (e.length !== 3) return br("unsupported_instruction");
  const t = eh(e);
  if (!t) return br("unresolved_account");
  const [n, r, i] = t;
  return r !== R6 ? br("unsupported_instruction") : { decoded: { kind: "system-advance-nonce", nonceAccount: n, recentBlockhashesSysvar: r, nonceAuthority: i }, undecodedReason: null };
}
function N6(e, t) {
  const n = t.length === 9 && t[0] === $6 && e.length === 3, r = t.length === 10 && t[0] === U6 && e.length === 4;
  if (!n && !r) return br("unsupported_instruction");
  const i = eh(e);
  if (!i) return br("unresolved_account");
  const o = kk(t, 1);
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
function M6(e, t, n) {
  return e === bk ? H6(t, n) : e === vk ? N6(t, n) : br("unsupported_program");
}
const D6 = 32, au = 512, Aa = 256, Ow = 8, xk = 3, Sk = /* @__PURE__ */ new Map([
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
]), _k = /* @__PURE__ */ new Set(["1", "10", "8453", "42161", "11155111", "11155420", "84532", "421614"]);
function Ak(e) {
  return Sk.has(e) ? [] : ["review.note.unknownChain"];
}
function Ek(e) {
  const t = Sk.get(e);
  return t === void 0 ? e : `${e} · ${t}`;
}
function $d(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Ik(e) {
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
    const n = Ik(t);
    return n === null ? JSON.stringify(t) ?? String(t) : n.toString();
  }
  return typeof t == "string" ? t : JSON.stringify(t) ?? String(t);
}
class Rw extends Error {
}
function Ud(e, t, n, r, i, o) {
  if (i > D6) {
    o.omitted += 1;
    return;
  }
  const a = e[t];
  if (a !== void 0) {
    if (!Object.hasOwn(e, t) || !Array.isArray(a) || n === null || n === void 0) throw new Rw(r);
    const s = Object(n), c = new Set(a.map((d) => d.name));
    for (const d of a) Ud(e, d.type, s[d.name], r ? `${r}.${d.name}` : d.name, i + 1, o);
    if (typeof n == "object")
      for (const d of Object.keys(n)) c.has(d) || o.uncovered.push(r ? `${r}.${d}` : d);
    return;
  }
  if (t !== "bytes" && t !== "string" && t.endsWith("]")) {
    if (!Array.isArray(n)) throw new Rw(r);
    const s = t.slice(0, t.lastIndexOf("["));
    n.length === 0 && o.covered.push({ path: r, type: t, value: "[]" }), n.forEach((c, d) => Ud(e, s, c, `${r}[${d}]`, i + 1, o));
    return;
  }
  o.covered.push({ path: r, type: t, value: ai(t, n) });
}
function F6(e, t) {
  const n = /* @__PURE__ */ new Set(), r = (i) => {
    const o = /^\w*/.exec(i)[0];
    if (!(n.has(o) || !e[o])) {
      n.add(o);
      for (const a of e[o]) r(a.type);
    }
  };
  return r(t), n;
}
const Pk = [["token", "address"], ["amount", "uint160"], ["expiration", "uint48"], ["nonce", "uint48"]], Ck = [["token", "address"], ["amount", "uint256"]], j6 = { primaryType: "Permit", types: { Permit: [["owner", "address"], ["spender", "address"], ["value", "uint256"], ["nonce", "uint256"], ["deadline", "uint256"]] } }, V6 = { primaryType: "PermitSingle", types: { PermitSingle: [["details", "PermitDetails"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: Pk } }, W6 = { primaryType: "PermitBatch", types: { PermitBatch: [["details", "PermitDetails[]"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: Pk } }, q6 = {
  primaryType: "PermitTransferFrom",
  types: { PermitTransferFrom: [["permitted", "TokenPermissions"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: Ck }
}, G6 = {
  primaryType: "PermitBatchTransferFrom",
  types: { PermitBatchTransferFrom: [["permitted", "TokenPermissions[]"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: Ck }
};
function Ea(e, t, n) {
  if (t !== n.primaryType) return !1;
  const r = F6(e, t), i = Object.keys(n.types);
  return r.size !== i.length || !i.every((o) => r.has(o)) ? !1 : i.every((o) => {
    const a = e[o], s = n.types[o];
    return Array.isArray(a) && a.length === s.length && a.every((c, d) => c.name === s[d][0] && c.type === s[d][1]);
  });
}
const Bw = (1n << 256n) - 1n, Z6 = (1n << 160n) - 1n;
function su(e, t, n, r, i) {
  const o = Ik(t), a = o === n;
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
function cu(e, t, n) {
  return { label: e, value: ai("uint256", t), time: "unix-seconds", notes: [n] };
}
function Kw(e) {
  const t = e.filter((o) => o.isMax), n = e.filter((o) => !o.isMax), r = n.slice(0, Math.max(0, xk - t.length)), i = n.length - r.length;
  return {
    rows: [
      ...[...t, ...r].flatMap((o) => o.rows()),
      ...i > 0 ? [{ label: "review.field.moreTokens", value: "", notes: [{ key: "review.note.moreEntriesInDetails", count: i }] }] : []
    ],
    maxima: t.length
  };
}
function $w(e, t, n, r) {
  return t.maxima <= xk ? [e, ...t.rows, r] : [
    e,
    { label: "review.field.maxEntries", value: String(t.maxima), notes: [{ key: "review.note.ofEntries", count: n }] },
    r,
    ...t.rows
  ];
}
function Y6(e, t, n) {
  const r = ["review.warning.tokenAuthorization"];
  if (Ea(e, t, j6)) {
    const a = su("review.field.permitAmount", n.value, Bw, "review.value.unlimited");
    return {
      kind: "review.kind.erc2612Permit",
      warnings: a.isMax ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: [
        { label: "review.field.spender", value: ki(n.spender), elide: !0 },
        a.field,
        cu("review.field.permitDeadline", n.deadline, "review.note.permitDeadline")
      ],
      identity: [
        { label: "review.field.permitOwner", value: ki(n.owner), elide: !0 },
        { label: "review.field.permitNonce", value: ai("uint256", n.nonce) }
      ]
    };
  }
  const i = Ea(e, t, V6);
  if (i || Ea(e, t, W6)) {
    const a = i ? [n.details] : Array.isArray(n.details) ? n.details : [], s = Kw(a.map((c, d) => {
      const l = $d(c) ? c : {}, u = su("review.field.permitTokenAmount", l.amount, Z6, "review.value.unlimited", d + 1);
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
      summary: $w(
        { label: "review.field.spender", value: ki(n.spender), elide: !0 },
        s,
        a.length,
        cu("review.field.signatureDeadline", n.sigDeadline, "review.note.signatureDeadline")
      ),
      identity: []
    };
  }
  const o = Ea(e, t, q6);
  if (o || Ea(e, t, G6)) {
    const a = o ? [n.permitted] : Array.isArray(n.permitted) ? n.permitted : [], s = Kw(a.map((c, d) => {
      const l = $d(c) ? c : {}, u = su("review.field.permitTokenAmount", l.amount, Bw, "review.value.maximumOneTime", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [u.field, { label: "review.field.permitToken", index: d + 1, value: ki(l.token), elide: !0 }]
      };
    }));
    return {
      kind: "review.kind.permit2Transfer",
      warnings: s.maxima > 0 ? ["review.warning.oneTimeTransfer", "review.warning.maximumOneTimeTransfer"] : ["review.warning.oneTimeTransfer"],
      summary: $w(
        // The Permit2 contract signs msg.sender as the spender; this is the value in the message.
        { label: "review.field.spender", value: ki(n.spender), elide: !0 },
        s,
        a.length,
        cu("review.field.permitDeadline", n.deadline, "review.note.signatureDeadline")
      ),
      identity: [{ label: "review.field.permitNonce", value: ai("uint256", n.nonce) }]
    };
  }
  return null;
}
function Tk(e) {
  return e.length <= au ? { name: e } : { name: `${e.slice(0, au / 2)} … ${e.slice(-au / 4)}`, notes: ["review.note.pathShortened"] };
}
function du(e) {
  const { name: t, notes: n } = Tk(`${e.path} (${e.type})`);
  return { label: "review.field.typedField", name: t, value: e.value, ...n ? { notes: n } : {} };
}
function X6(e, t) {
  const n = e, r = $d(n.domain) ? n.domain : {}, i = n.types, o = {
    EIP712Domain: Q0({ domain: r }),
    ...i
  }, a = ii(t.publicKey).eth;
  if (!a) throw new Error("EIP-712 review requires a secp256k1 signing key");
  const s = { covered: [], uncovered: [], omitted: 0 };
  Ud(o, "EIP712Domain", r, "domain", 0, s);
  const c = s.covered, d = s.uncovered, l = new Set(o.EIP712Domain.map(($) => $.name)), u = ($, H) => {
    if (!Object.hasOwn(r, $)) return [];
    const R = l.has($), M = o.EIP712Domain.find((I) => I.name === $), W = R && M ? ai(M.type, r[$]) : ki(r[$]);
    return [{
      label: H,
      value: $ === "chainId" ? Ek(W) : W,
      notes: [...$ === "chainId" ? Ak(W) : [], ...R ? [] : ["review.note.notInTypedHash"]]
    }];
  }, f = n.primaryType !== "EIP712Domain", p = $d(n.message) ? n.message : {}, y = { covered: [], uncovered: d, omitted: 0 };
  f ? Ud(o, n.primaryType, n.message, "", 0, y) : n.message !== void 0 && d.push("message");
  const w = y.covered, g = s.omitted + y.omitted;
  let m = null;
  try {
    m = f ? Y6(o, n.primaryType, p) : null;
  } catch {
    m = null;
  }
  const v = w.slice(0, Ow).map(($) => $.type === "address" ? { ...du($), elide: !0 } : du($)), x = Math.max(0, w.length - Ow) + g;
  x > 0 && v.push({ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInstructionsInDetails", count: x }] });
  const b = ($, H = 0) => {
    const R = Math.max(0, $.length - Aa) + H;
    return [
      ...$.slice(0, Aa).map(du),
      ...R > 0 ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: R }] }] : []
    ];
  }, k = JSON.stringify(n, null, 2), K = [
    { title: "review.group.typedDomain", fields: b(c, s.omitted) },
    ...f ? [{ title: "review.group.typedMessage", fields: b(w, y.omitted) }] : [],
    ...d.length > 0 ? [{
      title: "review.group.notInTypedHash",
      fields: [
        ...d.slice(0, Aa).map(($) => {
          const H = Tk($);
          return { label: "review.field.typedField", name: H.name, value: "", notes: ["review.note.notInTypedHash", ...H.notes ?? []] };
        }),
        ...d.length > Aa ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: d.length - Aa }] }] : []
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
      ...u("verifyingContract", "review.field.verifyingContract").map(($) => ({ ...$, elide: !0 })),
      { label: "review.field.primaryType", value: n.primaryType, ...f ? {} : { notes: ["review.note.messageNotHashed"] } },
      ...m ? m.identity : []
    ],
    // Every hashed value is shown; nothing is blind.
    undecoded: !1,
    ...m ? { warnings: m.warnings } : {},
    details: K
  };
}
const Uw = 3, Hw = 3, J6 = 3;
function Ok(e) {
  return e === bk ? ["review.note.systemProgram"] : e === vk ? ["review.note.tokenProgram"] : [];
}
function Us(e) {
  return e.length / 2;
}
function Rk(e) {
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
function Q6(e) {
  return e.kind === "spl-transfer-checked" ? "TransferChecked" : "Transfer";
}
function Lw(e) {
  return {
    label: "review.field.undecodedInstruction",
    value: e.programId,
    notes: [{ key: "review.note.dataBytes", count: Us(e.dataHex) }, "review.note.notDecoded"]
  };
}
function e3(e, t) {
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
function zw(e) {
  return e === 0 ? [] : [{ label: "review.field.durableNonce", value: "", ...e > 1 ? { notes: [{ key: "review.note.nonceAdvances", count: e }] } : {} }];
}
function t3(e) {
  const t = Rk(e).map((r) => r.label === "review.field.amount" ? r : { ...r, elide: !0 }), n = ["review.field.amount", "review.field.to", "review.field.toTokenAccount", "review.field.mint", "review.field.from", "review.field.fromTokenAccount"];
  return [...t].sort((r, i) => n.indexOf(r.label) - n.indexOf(i.label));
}
const Hd = (e) => e.kind !== "system-advance-nonce";
function n3(e) {
  if (e.instructions.length === 1) {
    const [a] = e.instructions;
    return a.decoded ? Hd(a.decoded) ? t3(a.decoded) : zw(1) : [{ ...Lw(a), elide: !0 }];
  }
  let t = 0, n = 0, r = 0;
  const i = e.instructions.flatMap((a) => {
    const s = a.decoded;
    return s && Hd(s) ? (t += 1, t <= Uw ? e3(s, t) : []) : s ? (n += 1, []) : (r += 1, r <= Hw ? [{ ...Lw(a), elide: !0 }] : []);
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
    ...o("review.field.moreTransfers", "review.note.moreInDetails", t, Uw),
    ...o("review.field.moreUndecoded", "review.note.moreInstructionsInDetails", r, Hw),
    ...zw(n)
  ];
}
function r3(e) {
  return Hd(e) ? [
    { label: "review.field.instruction", value: Q6(e) },
    ...Rk(e),
    ...e.kind === "system-transfer" ? [] : [{ label: "review.field.authority", value: e.authority }]
  ] : [
    { label: "review.field.instruction", value: "AdvanceNonceAccount" },
    { label: "review.field.nonceAccount", value: e.nonceAccount },
    { label: "review.field.recentBlockhashesSysvar", value: e.recentBlockhashesSysvar },
    { label: "review.field.nonceAuthority", value: e.nonceAuthority }
  ];
}
function i3(e) {
  return e.map((t) => t.index).join(", ");
}
function o3(e) {
  const t = e.decoded, n = {
    label: "review.field.data",
    value: e.dataHex,
    notes: [{ key: "review.note.bytes", count: Us(e.dataHex) }, ...t ? [] : ["review.note.notDecoded"]]
  };
  return {
    title: "review.group.instruction",
    index: e.index + 1,
    fields: [
      { label: "review.field.program", value: e.programId, notes: Ok(e.programId) },
      ...t ? r3(t) : [],
      { label: "review.field.accountIndexes", value: i3(e.accounts) },
      n
    ]
  };
}
function a3(e) {
  const t = e.instructions.length === 1 ? e.instructions[0].decoded : null;
  return {
    kind: !t || !Hd(t) ? "review.kind.solanaTransaction" : t.kind === "system-transfer" ? "review.kind.solanaSystemTransfer" : "review.kind.solanaTokenTransfer",
    signer: { label: "review.field.signingKey", value: e.expectedSigner.address, elide: !0 },
    summary: n3(e),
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
            ...Ok(n.address)
          ]
        }))
      },
      ...e.instructions.map(o3),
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
function df(e) {
  return _k.has(e.chainId) ? { label: "review.field.value", value: e.value, native: "eth" } : { label: "review.field.value", value: e.value, notes: ["review.note.wei"] };
}
function Bk(e) {
  return e.to === null ? { label: "review.field.contract", value: "", notes: ["review.note.contractCreation"] } : { label: "review.field.contract", value: e.to };
}
function Kk(e) {
  return (e.decoded?.arguments ?? []).map((t, n) => ({
    label: "review.field.argument",
    index: n + 1,
    name: `${t.name} (${t.type})`,
    value: t.value
  }));
}
function s3(e) {
  if (e.decoded) {
    const n = { label: "review.field.call", value: e.decoded.signature }, r = Kk(e).map((i) => i.name?.endsWith(" (address)") ? { ...i, elide: !0 } : i);
    return r.length <= J6 ? [n, ...r] : [{ ...n, notes: [{ key: "review.note.argumentsInDetails", count: r.length }] }];
  }
  if (e.calldata === "0x") return [];
  const t = [{ key: "review.note.dataBytes", count: e.calldataBytes }, "review.note.notDecoded"];
  return e.to === null || e.selector === null ? [{ label: "review.field.initCode", value: "", notes: t }] : [{ label: "review.field.selector", value: e.selector, notes: t }];
}
const Nw = ((1n << 256n) - 1n).toString();
function c3(e) {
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
    const i = r.value === Nw;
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
    const i = r.value === Nw;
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
function d3(e) {
  const t = { label: "review.field.chainId", value: Ek(e.chainId), notes: Ak(e.chainId) };
  if (e.to !== null && e.calldata === "0x")
    return { kind: "review.kind.evmTransaction", summary: [_k.has(e.chainId) ? { label: "review.field.nativeTransfer", value: e.value, native: "eth", unit: "symbol", to: e.to } : { label: "review.field.nativeTransfer", value: e.value, notes: ["review.note.wei"], to: e.to }, t] };
  const n = c3(e);
  return n ? {
    kind: n.kind,
    ...n.warnings ? { warnings: n.warnings } : {},
    // The native value the transaction carries, as encoded, never assumed to be zero.
    summary: [...n.lead, { label: "review.field.tokenContract", value: e.to, elide: !0 }, df(e), t]
  } : { kind: "review.kind.evmTransaction", summary: [{ ...Bk(e), elide: !0 }, df(e), ...s3(e), t] };
}
function l3(e, t) {
  const n = ii(t.publicKey).eth;
  if (!n) throw new Error("EVM review requires a secp256k1 signing key");
  const r = (s, c) => c === void 0 ? [] : [{ label: s, value: c, notes: ["review.note.wei"] }], { kind: i, summary: o, warnings: a } = d3(e);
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
          Bk(e),
          df(e),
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
          ...Kk(e)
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
            notes: [{ key: "review.note.bytes", count: Us(e.unsignedTransactionHex) - 1 }],
            raw: !0
          },
          { label: "review.field.digest", value: `0x${t.digest}` }
        ]
      }
    ]
  };
}
function $k(e, t) {
  return [...e.filter((n) => !t(n)), ...e.filter(t)];
}
function u3(e, t) {
  const n = (a) => a.toString(), r = { label: "review.field.network", value: e.network, notes: ["review.note.requesterNetwork"] }, i = $k(e.outputs, (a) => a.sameKey).map((a) => a.sameKey ? { label: "review.field.returnToKey", value: n(a.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(a.amountSats), native: "btc", unit: "symbol", to: a.address }), o = e.outputs.filter((a) => !a.sameKey).map((a) => ({ label: "review.field.recipientAddress", value: a.address }));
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
            notes: [{ key: "review.note.bytes", count: Us(e.unsignedTransaction) }],
            raw: !0
          },
          { label: "review.field.prevoutScript", value: e.prevoutScriptPubKey }
        ]
      }
    ]
  };
}
const Mw = {
  p2pkh: "review.note.scriptP2pkh",
  p2sh: "review.note.scriptP2sh",
  p2wpkh: "review.note.scriptP2wpkh",
  p2wsh: "review.note.scriptP2wsh",
  p2tr: "review.note.scriptP2tr"
};
function f3(e, t) {
  const n = (f) => f.toString(), r = t.boundary.kind === "account", i = e.addressType === "p2pkh", o = `${e.rate.lower} – ${e.rate.upper} sat/vB`, a = r ? "review.field.returnToAccount" : "review.field.returnToKey", s = r ? "review.field.netLeavingAccount" : "review.field.netLeaving", c = r ? "review.note.sameAccountReturn" : "review.note.sameKeyReturn", d = $k(e.outputs, (f) => f.returned).map((f) => f.returned ? { label: a, value: n(f.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(f.amountSats), native: "btc", unit: "symbol", to: f.address }), l = e.outputs.filter((f) => !f.returned).map((f) => ({ label: "review.field.recipientAddress", value: f.address })), u = i ? ["review.note.legacyAmountFromParent", "review.note.legacyNoAmountField"] : ["review.note.nativeAmountSupplied", "review.note.nativeFormOnly"];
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
          { label: "review.field.addressType", value: e.addressType, notes: [Mw[e.addressType]] },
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
              notes: [Mw[f.kind], f.returned ? c : "review.note.recipient"]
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
            notes: [{ key: "review.note.bytes", count: Us(e.unsignedTransaction) }],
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
const p3 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function Ba(e) {
  let t = 0;
  for (; t < e.length && e[t] === 0; ) t += 1;
  let n = 0n;
  for (const i of e) n = n << 8n | BigInt(i);
  let r = "";
  for (; n > 0n; )
    r = p3[Number(n % 58n)] + r, n /= 58n;
  return "1".repeat(t) + r;
}
class Uk extends Error {
  code;
  constructor(t, n) {
    super(n), this.name = "SolanaMessageError", this.code = t;
  }
}
const Sc = 1232, Dw = 64, Ia = 32, h3 = 32, Fw = 128, jw = 256;
function it(e, t) {
  throw new Uk(e, t);
}
function Vw(e) {
  let t = "";
  for (const n of e) t += n.toString(16).padStart(2, "0");
  return t;
}
function y3(e) {
  return e < 128 ? 1 : e < 16384 ? 2 : 3;
}
function w3(e, t, n = "compact-u16") {
  let r = 0;
  for (let i = 0; ; i += 1) {
    t + i >= e.length && it("truncated", `message ends inside ${n}`);
    const o = e[t + i];
    o === 0 && i !== 0 && it("invalid_compact_u16", `${n} is not minimally encoded`);
    const a = (o & 128) === 0;
    if (i === 2 && !a && it("invalid_compact_u16", `${n} is longer than three bytes`), r |= (o & 127) << 7 * i, r > 65535 && it("invalid_compact_u16", `${n} exceeds 65535`), a) return { value: r, length: i + 1 };
  }
}
class g3 {
  bytes;
  offset = 0;
  constructor(t) {
    this.bytes = t;
  }
  get remaining() {
    return this.bytes.length - this.offset;
  }
  u8(t) {
    return this.remaining < 1 && it("truncated", `message ends before ${t}`), this.bytes[this.offset++];
  }
  take(t, n) {
    this.remaining < t && it("truncated", `message ends inside ${n}`);
    const r = this.bytes.subarray(this.offset, this.offset + t);
    return this.offset += t, r;
  }
  compactU16(t) {
    const { value: n, length: r } = w3(this.bytes, this.offset, t);
    return this.offset += r, n;
  }
}
function Hk(e) {
  if (typeof e == "object" && e !== null) {
    for (const t of Object.values(e)) Hk(t);
    Object.freeze(e);
  }
  return e;
}
function m3(e, t) {
  e instanceof Uint8Array || it("invalid_input", "message must be a byte array"), (!(t instanceof Uint8Array) || t.length !== Ia) && it("invalid_input", "expected public key must be 32 bytes"), e.length > Sc - 1 - Dw && it("packet_too_large", `message of ${e.length} bytes cannot fit a ${Sc}-byte transaction`);
  const n = new Uint8Array(e), r = Ba(new Uint8Array(t)), i = new g3(n), o = i.u8("message prefix");
  let a = "legacy", s = o;
  if ((o & Fw) !== 0) {
    const R = o & ~Fw;
    R !== 0 && it("unsupported_version", `Solana message version ${R} is not supported`), a = "v0", s = i.u8("required signature count");
  }
  const c = i.u8("read-only signed account count"), d = i.u8("read-only unsigned account count"), l = i.compactU16("account key count"), u = i.take(l * Ia, "account keys"), f = Array.from({ length: l }, (R, M) => Ba(u.subarray(M * Ia, (M + 1) * Ia))), p = Ba(i.take(h3, "recent blockhash")), y = [];
  for (let R = i.compactU16("instruction count"); R > 0; R -= 1) {
    const M = i.u8("instruction program id index"), W = i.take(i.compactU16("instruction account count"), "instruction account indexes"), I = i.take(i.compactU16("instruction data length"), "instruction data");
    y.push({ programIdIndex: M, accountIndexes: W, data: I });
  }
  const w = [];
  if (a === "v0")
    for (let R = i.compactU16("address table lookup count"); R > 0; R -= 1) {
      const M = i.take(Ia, "address table key"), W = i.take(i.compactU16("writable lookup index count"), "writable lookup indexes"), I = i.take(i.compactU16("read-only lookup index count"), "read-only lookup indexes");
      w.push({ accountKey: M, writableIndexes: W, readonlyIndexes: I });
    }
  i.remaining !== 0 && it("trailing_bytes", `${i.remaining} bytes follow the message`), s + d > l && it("invalid_header", "header counts more signed and read-only unsigned accounts than the message carries"), c >= s && it("invalid_header", "header leaves no writable signer to pay the fee");
  let g = 0, m = 0;
  for (const R of w)
    R.writableIndexes.length + R.readonlyIndexes.length === 0 && it("invalid_address_table_lookup", "an address table lookup loads no account"), g += R.writableIndexes.length, m += R.readonlyIndexes.length;
  const v = l + g + m;
  v > jw && it("invalid_address_table_lookup", `message addresses ${v} accounts; the limit is ${jw}`);
  for (const R of y) {
    (R.programIdIndex === 0 || R.programIdIndex >= l) && it("invalid_program_id_index", `instruction program id index ${R.programIdIndex} is not a static non-payer key`);
    for (const M of R.accountIndexes)
      M >= v && it("invalid_account_index", `instruction account index ${M} is outside the message's ${v} accounts`);
  }
  const x = y3(s) + s * Dw + n.length;
  x > Sc && it("packet_too_large", `signed transaction would be ${x} bytes; the limit is ${Sc}`);
  const b = f.indexOf(r);
  (b === -1 || b >= s) && it("signer_not_required", "the expected key is not a required signer of this message");
  const k = f.map((R, M) => ({
    index: M,
    address: R,
    signer: M < s,
    writable: M < s ? M < s - c : M < l - d
  })), K = w.map((R) => ({
    accountKey: Ba(R.accountKey),
    writableIndexes: Array.from(R.writableIndexes),
    readonlyIndexes: Array.from(R.readonlyIndexes)
  })), $ = (R) => {
    if (R < l) return { source: "static", ...k[R] };
    const M = R - l < g;
    let W = R - l - (M ? 0 : g);
    for (const [I, E] of K.entries()) {
      const _ = M ? E.writableIndexes : E.readonlyIndexes;
      if (W < _.length)
        return { source: "lookup", index: R, lookupIndex: I, accountKey: E.accountKey, tableIndex: _[W], writable: M };
      W -= _.length;
    }
    throw new Error("account index was validated against the lookup tables");
  }, H = y.map((R, M) => {
    const W = f[R.programIdIndex], I = Array.from(R.accountIndexes, $);
    return {
      index: M,
      programIdIndex: R.programIdIndex,
      programId: W,
      accounts: I,
      dataHex: Vw(R.data),
      ...M6(W, I, R.data)
    };
  });
  return Hk({
    version: a,
    messageHex: Vw(n),
    messageLength: n.length,
    transactionLength: x,
    header: { numRequiredSignatures: s, numReadonlySignedAccounts: c, numReadonlyUnsignedAccounts: d },
    feePayer: f[0],
    expectedSigner: { index: b, address: r, isFeePayer: b === 0 },
    staticAccountKeys: k,
    recentBlockhash: p,
    instructions: H,
    addressTableLookups: K,
    hasUndecodedContent: K.length > 0 || H.some((R) => R.decoded === null)
  });
}
function Gr(e, t) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new h("invalid_payload", `${t} must be an object`);
  return e;
}
function _c(e, t) {
  if (typeof e != "string" || e.length === 0) throw new h("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function $i(e, t, n) {
  if (Object.keys(e).some((r) => !t.includes(r)))
    throw new h("invalid_payload", `${n} carries unsupported fields; script trees are not supported`);
}
function th(e) {
  if (e && typeof e == "object") {
    for (const t of Object.values(e)) th(t);
    Object.freeze(e);
  }
  return e;
}
function nh(e, t) {
  if (Mc(e), t && typeof t == "object") {
    const n = t.release;
    Mc(n), n && typeof n == "object" && Mc(n.signingContext);
  }
}
function Lk(e) {
  const t = Gr(e, "sign request");
  k6(t), nh(t.signingContext, t.context), on(t);
  const n = Gr(structuredClone(t), "sign request");
  $i(n, ["material", "scheme", "signingContext", "context"], "sign request");
  const r = Gr(n.material, "material");
  $i(r, ["name", "envelope"], "material");
  const i = Gr(r.envelope, "envelope");
  $i(i, ["ciphertext", "nonce", "wrap_meta"], "envelope");
  const o = Ip(n.context);
  $i(Gr(o, "context"), ["v", "purpose", "requestId", "grantId", "display", "release", "agent", "expiresAt", "signature"], "sign context");
  let a;
  try {
    a = ip(n.scheme);
  } catch {
    throw new h("invalid_payload", "unsupported signing scheme");
  }
  const s = Gr(n.signingContext, "signingContext");
  return s.kind === "solana-transaction-v1" && bl(s), th({
    material: {
      name: _c(r.name, "material.name"),
      envelope: {
        ciphertext: _c(i.ciphertext, "envelope.ciphertext"),
        nonce: _c(i.nonce, "envelope.nonce"),
        wrap_meta: _c(i.wrap_meta, "envelope.wrap_meta")
      }
    },
    scheme: a,
    signingContext: s,
    context: o
  });
}
function gt() {
  throw new h("invalid_sign_binding", "signing approval is missing or does not match its signed binding; update Avibe and recreate the request");
}
function lf(e, t, n) {
  nh(e.signingContext, e.context), Pp({ context: e.context, expectedPurpose: "sign", secret: { name: e.material.name, kind: "keypair" } });
  const r = e.context.release;
  (!r || Array.isArray(r)) && gt();
  const i = t.kind === "message";
  !i && (t.kind !== "digest" || !/^[0-9a-f]{64}$/.test(t.digest)) && gt();
  const o = Ct(e.material.envelope).recordMetadata, a = o?.kind === "hd-seed" ? Bp(e, o) : void 0;
  a && a.publicKey !== n && gt();
  const s = hi(e.signingContext);
  if ($i(r, ["name", "scheme", i ? "messageHex" : "digest", "publicKey", "signingContext", ...a || s ? ["signingKey"] : [], ...a ? ["derivation"] : [], ...s ? ["sandboxCohort"] : []], "sign context.release"), s && hi(e.signingContext)) {
    const c = a ? Dc.hdInputTypes : Dc.ordinaryInputTypes;
    ["p2pkh", "p2wpkh", "p2tr"].every((f) => c.includes(f) && Dc.ecdsaReturnTypes.includes(f)) || gt();
    const d = Gr(r.signingKey, "sign context.release.signingKey");
    $i(d, ["secret_id", "public_key", "envelope_sha256"], "sign context.release.signingKey");
    const l = Gr(r.sandboxCohort, "sign context.release.sandboxCohort");
    $i(l, ["buildHash", "manifestHash"], "sign context.release.sandboxCohort"), (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || !/^(02|03)[0-9a-f]{64}$/.test(n) || d.public_key !== n || r.publicKey !== n || d.envelope_sha256 !== np(e.material.envelope) || Object.keys(l).length !== 2 || l.buildHash !== he.buildHash || typeof l.manifestHash != "string" || !/^sha256-[A-Za-z0-9+/]{43}=$/.test(l.manifestHash)) && gt();
    const u = l.manifestHash.slice(7);
    J(q(u)) !== u && gt(), a && (a.selection.chain !== "bitcoin" || a.selection.address_type !== e.signingContext.addressType) && gt();
  }
  if (i) {
    const c = bl(e.signingContext);
    (t.messageHex !== c.messageHex || r.messageHex !== t.messageHex || e.scheme !== "ed25519" || !/^[0-9a-f]{64}$/.test(n) || r.publicKey !== n) && gt();
  } else (e.scheme === "ed25519" || e.signingContext.kind === "solana-transaction-v1" || r.digest !== t.digest) && gt();
  (r.name !== e.material.name || r.scheme !== e.scheme || typeof r.publicKey != "string" || r.publicKey.toLowerCase() !== n.toLowerCase() || !r.signingContext || re(r.signingContext) !== re(e.signingContext)) && gt();
}
function b3(e) {
  return nh(e.signingContext, e.context), se(new TextEncoder().encode(fl(e.context)));
}
function Ww(e, t) {
  if (ip(e), e === "ed25519") throw new Error("Ed25519 exact-message signing is reviewed structurally and has no prose description");
  if (!/^(02|03)[0-9a-fA-F]{64}$/.test(t)) throw new Error("signing public key must be compressed secp256k1");
  return e === rp ? `BIP340 raw Schnorr (untweaked internal key)
internal key: ${t.slice(2).toLowerCase()}` : e === os ? Q("bitcoin.signingIdentity", { key: t.slice(2).toLowerCase() }) : `${e === rl ? "ECDSA secp256k1 recoverable" : "ECDSA secp256k1 DER"}
public key: ${t.toLowerCase()}`;
}
function v3(e, t) {
  const n = bl(e.signingContext);
  lf(e, { kind: "message", messageHex: n.messageHex }, t);
  let r;
  try {
    r = m3(Mf(n.messageHex), Gt(t));
  } catch (i) {
    throw i instanceof Uk ? new h("invalid_payload", `Solana message cannot be signed (${i.code}): ${i.message}`) : i;
  }
  return r.messageHex !== n.messageHex && gt(), { payload: { kind: "message", messageHex: r.messageHex }, review: a3(r) };
}
function k3(e, t, n) {
  const r = e.signingContext;
  if (r.kind === "solana-transaction-v1" && gt(), hi(r)) {
    if (e.scheme !== pd) throw new h("invalid_payload", "Legacy/Native Bitcoin contexts require the DER ECDSA scheme");
    const a = mk(r, r.digest, t, n?.bitcoinReturnKeys);
    return lf(e, { kind: "digest", digest: a.digest }, t), {
      payload: { kind: "digest", digest: a.digest },
      display: Ww(e.scheme, t),
      review: f3(a.facts, {
        scheme: e.scheme,
        digest: a.digest,
        publicKey: t,
        boundary: n ? { kind: "account", index: n.selection.account, path: n.path } : { kind: "key" }
      })
    };
  }
  let i = y6(r);
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    if (e.scheme !== os)
      throw new h("invalid_payload", "Bitcoin Taproot contexts require the BIP341 key-path signing scheme");
  } else {
    if (e.scheme === os)
      throw new h("invalid_payload", "the BIP341 key-path signing scheme requires a Bitcoin Taproot context");
    if (r.kind !== "avault-agent-operation" && e.scheme !== rl && e.scheme !== pd)
      throw new h("invalid_payload", "EVM signing contexts require an ECDSA scheme");
  }
  let o;
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    const a = uk(r, i.digest, t);
    i = { digest: a.digest, challenge: i.challenge, display: a.display }, o = a.facts;
  }
  return lf(e, { kind: "digest", digest: i.digest }, t), {
    payload: { kind: "digest", digest: i.digest },
    display: `${Ww(e.scheme, t)}
scheme: ${e.scheme}
${i.display}`,
    ...i.evm ? { review: l3(i.evm, { publicKey: t, scheme: e.scheme, digest: i.digest }) } : {},
    ...o ? { review: u3(o, { scheme: e.scheme, digest: i.digest }) } : {},
    ...x3(i.typedData, { publicKey: t, scheme: e.scheme, digest: i.digest })
  };
}
function x3(e, t) {
  if (e === void 0) return {};
  try {
    const n = X6(e, t);
    return Hv(JSON.parse(JSON.stringify(n))), { review: n };
  } catch {
    return {};
  }
}
function zk(e) {
  const t = Ct(e.material.envelope), n = In(e.material.name, t.recordMetadata), r = t.recordMetadata?.kind === "hd-seed" ? Bp(e, t.recordMetadata) : void 0, i = r ? {
    name: e.material.name,
    kind: "keypair",
    publicKey: r.publicKey,
    ...r.selection.chain === "solana" ? { curve: "ed25519" } : {}
  } : n;
  w6(e.scheme, e.signingContext, i);
  const o = i.publicKey, a = e.signingContext.kind === "solana-transaction-v1" ? v3(e, o) : k3(e, o, r);
  if (r && !hi(e.signingContext)) {
    const s = `#${r.selection.account} · ${r.path}${r.selection.chain === "bitcoin" ? " · Taproot" : ""}`;
    if (a.review) {
      const c = [{ label: "review.field.walletAccount", value: s }];
      a.review = { ...a.review, summary: [...a.review.summary, ...c], details: [{ title: "review.group.hdAccount", fields: c }, ...a.review.details] };
    } else if (typeof a.display == "string") {
      const c = ii(r.publicKey).eth;
      (!c || r.selection.chain !== "evm") && gt(), a.display = `${Q("review.field.walletAccount")}: ${s}
${Q("review.field.signingAddress")}: ${c}

${a.display}`;
    }
  }
  return { unpacked: t, recordContext: n, content: a, ...r ? { hd: r } : {} };
}
function S3(e) {
  const t = Lk(e), { unpacked: n, recordContext: r, content: i } = zk(t), o = b3(t);
  return th({ request: t, verified: i, unpacked: n, recordContext: r, challenge: [...o], ...n.recordMetadata?.kind === "hd-seed" ? { hd: Bp(t, n.recordMetadata) } : {} });
}
async function Nk(e, t, n, r = !0) {
  const i = Lk(e.request), o = zk(i);
  (!e.verified || re(e.verified.payload) !== re(o.content.payload)) && gt();
  const a = await Yn(n, t);
  return Ad({ context: i.context, rootMetadata: a, expectedPurpose: "sign" }), Jo([i.context]), r && (o.hd ? await pl({ sealed: o.unpacked.sealed, vmk: t, context: o.recordContext, identity: o.hd }, () => {
  }) : hi(i.signingContext) && await Mk(o, t, () => {
  })), { request: i, ...o };
}
async function qw(e, t, n) {
  return (await Nk(e, t, n)).content;
}
async function Mk(e, t, n) {
  const { recordContext: r } = e;
  (r.kind !== "keypair" || !r.publicKey || r.curve === "ed25519") && gt();
  const i = await Yt(e.unpacked.sealed, t, r);
  try {
    return Y(_e.getPublicKey(i, !0)) !== r.publicKey && gt(), n(i);
  } finally {
    i.fill(0);
  }
}
async function Gw(e, t, n, r) {
  const i = await Nk(e, t, n, !hi(e.request.signingContext)), { request: o, content: a, unpacked: s, recordContext: c, hd: d } = i;
  if (hi(o.signingContext)) {
    if (!r || a.payload.kind !== "digest") throw new h("invalid_sign_binding", "new Bitcoin signing requires the current scoped authorization lease");
    const l = d?.publicKey ?? c.publicKey, u = a.payload.digest, f = (p) => {
      r(), Jo([o.context]);
      const y = ls(p, u, o.scheme);
      return T6(o.signingContext, u, l, y.signature, d?.bitcoinReturnKeys), r(), y;
    };
    return d ? pl({ sealed: s.sealed, vmk: t, context: c, identity: d }, f) : Mk(i, t, f);
  }
  return d ? JI({ request: o, sealed: s.sealed, vmk: t, context: c, identity: d, payload: a.payload }) : a.payload.kind === "message" ? HE(s.sealed, t, c, a.payload.messageHex) : UE(s.sealed, t, c, a.payload.digest, o.scheme);
}
function uf(e, t = e.label) {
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
function _3(e) {
  const { challenge: t, ...n } = e;
  return {
    ...n,
    ...t ? { challenge: J(t) } : {}
  };
}
function ff(e, t) {
  if (typeof e != "object" || e === null) throw new h("invalid_payload", `${t} must be an object`);
  return e;
}
function Ui(e, t) {
  if (typeof e == "string" && e.length > 0) return e;
  if (typeof e != "object" || e === null) throw new h("invalid_payload", `${t} must be a text spec`);
  const n = e;
  if (typeof n.text == "string") return Ce(n.text);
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
function A3(e) {
  const t = ff(e, "details");
  if (!Array.isArray(t.rows)) throw new h("invalid_payload", "details must contain rows");
  const n = [];
  for (const [r, i] of t.rows.entries()) {
    const o = ff(i, `details.rows[${r}]`), a = o.variant;
    if (a !== void 0 && a !== "text" && a !== "command" && a !== "mono" && a !== "chips")
      throw new h("invalid_payload", `details.rows[${r}].variant is invalid`);
    const s = Ui(o.label, `details.rows[${r}].label`);
    if (a === "chips") {
      if (!Array.isArray(o.values)) throw new h("invalid_payload", `details.rows[${r}].values must be an array`);
      const c = o.tone;
      if (c !== void 0 && c !== "default" && c !== "warning")
        throw new h("invalid_payload", `details.rows[${r}].tone is invalid`);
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
function E3(e) {
  try {
    return Hv(e);
  } catch (t) {
    throw new h("invalid_payload", t instanceof Error ? t.message : "signing review is malformed");
  }
}
function I3(e) {
  const t = ff(e, "authorization prompt");
  if (t.challenge !== void 0 && (typeof t.challenge != "string" || t.challenge.length === 0))
    throw new h("invalid_payload", "prompt.challenge must be a non-empty string");
  if (t.reviewSession !== void 0 && typeof t.reviewSession != "string")
    throw new h("invalid_payload", "prompt.reviewSession must be a string");
  const n = t.challenge === void 0 ? void 0 : q(t.challenge);
  return {
    title: Ui(t.title, "prompt.title"),
    subtitle: Ui(t.subtitle, "prompt.subtitle"),
    ...t.body !== void 0 ? { body: Ui(t.body, "prompt.body") } : {},
    ...t.details !== void 0 ? { details: A3(t.details) } : {},
    ...t.review !== void 0 ? { review: E3(t.review) } : {},
    ...t.reviewSession !== void 0 ? { reviewSession: t.reviewSession } : {},
    ...n ? { challenge: n } : {},
    label: Ui(t.label, "prompt.label")
  };
}
const Zw = 320, Yw = 220, P3 = 6e4, C3 = 1e3;
function T3(e, t = {}) {
  if (e.uiShowPending) return { ok: !1, code: "sandbox_not_visible", detail: "ui show is still pending" };
  if (!e.documentVisible) return { ok: !1, code: "sandbox_not_visible", detail: "document is not visible" };
  if ((t.requireFocus ?? !0) && !e.documentFocused)
    return { ok: !1, code: "sandbox_not_visible", detail: "document is not focused" };
  if (e.frameWidth < Zw || e.frameHeight < Yw)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is too small" };
  if (!e.visibleByIntersectionObserver || e.intersectionRatio < 0.99)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is not fully visible" };
  const n = [];
  if (e.embedded) {
    const r = e.parent;
    r ? (r.ageMs > P3 && n.push("parent frame visibility is stale"), (r.frameWidth < Zw || r.frameHeight < Yw) && n.push("parent frame is too small"), (!r.visibleByIntersectionObserver || r.intersectionRatio < 0.99) && n.push("parent frame is not fully visible"), (r.opacity < 0.99 || !r.pointerEvents) && n.push("parent frame is visually occluded")) : n.push("parent frame visibility is not attested");
  }
  return n.length > 0 ? { ok: !0, warnings: n } : { ok: !0 };
}
function Xw(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function xi(e) {
  if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
  if (typeof e != "string" || e.trim() === "") return;
  const t = Number(e);
  return Number.isFinite(t) ? t : void 0;
}
function go(e) {
  const t = xi(e);
  if (t !== void 0) return t;
  if (typeof e != "string" || e.trim() === "") return;
  const n = Date.parse(e);
  return Number.isFinite(n) ? n : void 0;
}
function lu(e) {
  return typeof e == "boolean" ? e : void 0;
}
function O3(e) {
  if (typeof e == "boolean") return e;
  if (typeof e == "string")
    return e.toLowerCase() !== "none";
}
function R3(e) {
  if (!e) return;
  const t = Xw(e.value);
  if (!t) return;
  const n = Xw(t.frame) ?? t, r = xi(n.frameWidth) ?? xi(n.width), i = xi(n.frameHeight) ?? xi(n.height), o = xi(n.intersectionRatio), a = lu(n.visibleByIntersectionObserver) ?? lu(n.isVisible) ?? lu(n.visible), s = xi(n.opacity), c = O3(n.pointerEvents), d = go(t.sampledAt) ?? go(t.measuredAt) ?? go(t.timestamp) ?? go(n.sampledAt) ?? go(n.measuredAt) ?? go(n.timestamp);
  if (r === void 0 || i === void 0 || o === void 0 || a === void 0 || s === void 0 || c === void 0 || d === void 0)
    return;
  const l = Date.now();
  if (!(d > l + C3))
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
    parent: R3(e.parentSurface?.())
  }), c = (y) => {
    const w = s(), g = T3(w, { requireFocus: y });
    if (!g.ok) throw new h(g.code, g.detail, !0);
    if (e.requireParentSurface && w.embedded && (g.warnings?.length ?? 0) > 0)
      throw new h("sandbox_not_visible", g.warnings[0], !0);
    for (const m of g.warnings ?? []) console.warn(`[vault-sandbox] Confirm surface advisory: ${m}`);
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
function Dk(e) {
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
async function B3(e) {
  let t = new TextEncoder().encode(e.value);
  try {
    const n = { name: e.name, kind: "static" }, r = await Li(t, e.vmk, n);
    return { envelope: zi(r, e.wrapMeta, n) };
  } finally {
    t?.fill(0), t = void 0;
  }
}
async function K3(e) {
  const t = Ar(e.curve), n = $E(t);
  let r = n.privateKey;
  try {
    const i = {
      name: e.name,
      kind: "keypair",
      publicKey: n.publicKey,
      ...t === "ed25519" ? { curve: t } : {}
    }, o = await Li(r, e.vmk, i);
    return {
      envelope: zi(o, e.wrapMeta, i),
      publicKey: n.publicKey,
      addresses: t === "ed25519" ? { solana: wd(n.publicKey) } : ii(n.publicKey)
    };
  } finally {
    r?.fill(0), r = void 0;
  }
}
function rh(e) {
  return (e?.kind ?? "static") === "static";
}
function $3(e, t) {
  if (typeof e != "object" || e === null) throw new h("invalid_payload", "approveRelease item must be an object");
  const n = e;
  return {
    material: t(n.material),
    context: Ip(n.context)
  };
}
function Fk(e) {
  const t = e[0]?.context.display;
  if (!t) throw new h("invalid_payload", "approveRelease requires at least one item");
  if (e[0].context.purpose !== "agent-deliver") throw new h("invalid_context", "approveRelease only accepts agent-deliver contexts");
  const n = Jy(e[0].context), r = Jw(e[0].context);
  for (const a of e) {
    if (a.context.purpose !== "agent-deliver") throw new h("invalid_context", "approveRelease only accepts agent-deliver contexts");
    if (Jy(a.context) !== n)
      throw new h("invalid_context", "approveRelease batch contexts must share one signed display block");
    if (Jw(a.context) !== r)
      throw new h("invalid_context", "approveRelease batch contexts must share one signed recipient");
  }
  const i = new Set(t.secrets.map((a) => `${a.name}:${a.kind}`));
  for (const a of e) {
    const { recordMetadata: s } = Ct(a.material.envelope), c = s?.kind ?? "static";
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
function Jw(e) {
  if (!e.grantId) throw new h("invalid_context", "agent delivery context is missing grantId");
  if (!e.agent) throw new h("invalid_context", "agent delivery context is missing agent key");
  return re({ agent: e.agent, grantId: e.grantId });
}
async function U3(e) {
  if (e.items.length === 0) throw new h("invalid_payload", "approveRelease requires at least one item");
  const t = Fk(e.items), n = await Yn(e.wrapMeta, e.vmk), r = e.items.map((s) => s.context);
  for (const s of e.items)
    Ad({
      context: s.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: e.now
    });
  Jo(r, e.now);
  const i = await XI(r);
  await e.confirm({
    ...t,
    challenge: i
  });
  const o = e.now ?? Date.now();
  for (const s of e.items)
    Ad({
      context: s.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: o
    });
  e.onApprovalAccepted?.(o), Jo(r, o);
  const a = [];
  for (const s of e.items) {
    const { sealed: c, recordMetadata: d } = Ct(s.material.envelope);
    if (!rh(d)) throw new h("invalid_payload", "approveRelease requires static protected records");
    a.push(
      await KE(
        c,
        e.vmk,
        YI(s.context),
        In(s.material.name, d),
        await ZI(s.context, s.material.name)
      )
    );
  }
  return e.consumeReplayIds !== !1 && await ps(r, o), { blindBoxes: a };
}
const Qw = "vault-signing-policy-downgrade", H3 = `avibe:vault:signing-policy-downgrade:v1
`, _o = 65536, L3 = /^[A-Za-z0-9_-]{1,80}$/, eg = ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"];
function pe(e) {
  throw new h("policy_context_invalid", e);
}
function Si(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && pe(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && pe(`${n} has missing or unknown fields`), r;
}
function pf(e, t) {
  return (typeof e != "string" || e.length === 0) && pe(`${t} must be a nonempty string`), e;
}
function uu(e, t) {
  return (typeof e != "string" || !L3.test(e)) && pe(`${t} is not a valid ID`), e;
}
function Qr(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && pe("noncanonical policy base64");
  const r = q(e);
  return (r.length < t || r.length > n || J(r) !== e) && pe("policy base64 length or padding is invalid"), r;
}
const z3 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function N3(e) {
  let t = 0n;
  for (const i of e) {
    const o = z3.indexOf(i);
    o < 0 && pe("invalid Base58 address"), t = t * 58n + BigInt(o);
  }
  const n = [];
  for (; t > 0n; )
    n.push(Number(t & 255n)), t >>= 8n;
  const r = /^1*/.exec(e)[0].length;
  return Uint8Array.from([...new Array(r).fill(0), ...n.reverse()]);
}
const tg = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
function ng(e, t, n) {
  (!e.startsWith(`bc1${tg[t]}`) || e.length !== (n === 20 ? 42 : 62)) && pe("invalid mainnet witness address");
  const r = [...e.slice(4, -6)].map((c) => {
    const d = tg.indexOf(c);
    return d < 0 && pe("invalid Bech32 address character"), d;
  });
  let i = 0, o = 0;
  const a = [];
  for (const c of r)
    i = (i << 5 | c) & 65535, o += 5, o >= 8 && (o -= 8, a.push(i >>> o & 255));
  (o >= 5 || (i & (1 << o) - 1) !== 0 || a.length !== n) && pe("noncanonical witness address padding");
  const s = Uint8Array.from(a);
  return zu("bc", t, s) !== e && pe("invalid witness address checksum"), s;
}
function M3(e, t) {
  if (e === null) return null;
  const n = pf(e, `addresses.${t}`);
  if (n.length > 128 && pe("policy address is too long"), t === "eth")
    (!/^0x[0-9a-fA-F]{40}$/.test(n) || `0x${av(n.slice(2))}` !== n) && pe("noncanonical EIP-55 address");
  else if (t === "btc_segwit") ng(n, 0, 20);
  else if (t === "btc_taproot") ng(n, 1, 32);
  else {
    const r = N3(n);
    t === "solana" ? (r.length !== 32 || Ba(r) !== n) && pe("noncanonical Solana address") : (r.length !== 25 || r[0] !== 0 || iv(r.slice(0, 21)) !== n) && pe("invalid mainnet P2PKH address");
  }
  return n;
}
function D3(e) {
  return H3 + re(e);
}
function jk(e) {
  return se(new TextEncoder().encode(D3(e)));
}
function si(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || pe("invalid policy expiry"), n <= 0) throw new h("policy_context_expired", "policy context has expired", !0);
  if (n > 15e4) throw new h("policy_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function Vk(e, t, n = Date.now(), r) {
  try {
    const i = JSON.stringify(e);
    (i === void 0 || i.length > _o) && pe("policy context exceeds its size bound"), on(e);
    const o = Si(e, ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "change", "factors"], "context");
    (o.v !== 1 || o.purpose !== Qw) && pe("unsupported policy context version or purpose"), (o.origin !== t.origin || o.rpId !== t.hostname) && pe("policy origin or RP does not match this sandbox");
    const a = pf(o.expiresAt, "expiresAt"), s = Date.parse(a);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(a) || !Number.isFinite(s) || new Date(s).toISOString() !== a) && pe("policy expiry must be an exact UTC millisecond date"), Qr(o.nonce, 32, 32);
    const c = Si(o.target, ["secretId", "name", "protection", "signerKind", "account", "accountName", "addresses", "identitySha256"], "target");
    c.protection !== "standard" && c.protection !== "protected" && pe("invalid protection tier"), c.signerKind !== "local" && c.signerKind !== "hd-seed" && pe("unsupported signer kind"), (typeof c.identitySha256 != "string" || !/^[0-9a-f]{64}$/.test(c.identitySha256)) && pe("invalid identity digest");
    const d = Si(c.addresses, eg, "addresses"), l = Object.fromEntries(eg.map((g) => [g, M3(d[g], g)]));
    if (c.signerKind === "hd-seed")
      (c.protection !== "standard" || typeof c.account != "number" || !Number.isSafeInteger(c.account) || c.account < 0 || c.account > 19) && pe("invalid shared HD account"), c.accountName !== null && (typeof c.accountName != "string" || [...c.accountName].length < 1 || [...c.accountName].length > 80) && pe("invalid HD account name"), (l.eth === null || l.btc_taproot === null || l.solana === null || l.btc_legacy !== null || l.btc_segwit !== null) && pe("invalid shared HD address set");
    else {
      (c.account !== null || c.accountName !== null) && pe("ordinary keys cannot carry an HD account");
      const g = l.eth !== null && l.btc_legacy !== null && l.btc_segwit !== null && l.btc_taproot !== null && l.solana === null, m = l.solana !== null && l.eth === null && l.btc_legacy === null && l.btc_segwit === null && l.btc_taproot === null;
      !g && !m && pe("invalid ordinary key address set"), g && c.protection === "protected" && !O6(r) && pe("this sandbox build does not support every protected Bitcoin address type");
    }
    const u = Si(o.change, ["field", "from", "to", "revision"], "change");
    (u.field !== "always_ask" || u.from !== !0 || u.to !== !1 || typeof u.revision != "string" || !/^(?:legacy|[0-9a-f]{32})$/.test(u.revision)) && pe("only true-to-false always_ask changes are supported"), (!Array.isArray(o.factors) || o.factors.length === 0) && pe("policy factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const y = o.factors.map((g) => {
      const m = Si(g, ["factorId", "credentialId"], "factor"), v = uu(m.factorId, "factorId");
      Qr(m.credentialId, 1, 1023);
      const x = m.credentialId;
      return (v <= p || f.has(x)) && pe("policy factors must have unique credentials and sorted unique IDs"), p = v, f.add(x), { factorId: v, credentialId: x };
    }), w = {
      v: 1,
      purpose: Qw,
      challengeId: uu(o.challengeId, "challengeId"),
      nonce: o.nonce,
      expiresAt: a,
      rpId: o.rpId,
      origin: o.origin,
      target: {
        secretId: uu(c.secretId, "secretId"),
        name: pf(c.name, "name"),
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
    return new TextEncoder().encode(re(w)).length > _o && pe("policy context exceeds its UTF-8 size bound"), si(w, n), w;
  } catch (i) {
    if (i instanceof h) throw i;
    pe("policy context is not canonical JSON");
  }
}
function F3(e, t) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && pe("payload must be an object");
  const n = e, r = Object.keys(n), i = Object.hasOwn(n, "prfProbe"), o = i ? ["context", "prfProbe"] : ["context"];
  (r.length !== o.length || !o.every((c) => Object.hasOwn(n, c))) && pe("payload has missing or unknown fields");
  const a = Vk(n.context, t);
  if (!i) return { context: a };
  const s = bd(
    n.prfProbe,
    a.factors.map((c) => c.credentialId)
  );
  return { context: a, prfProbe: s };
}
function j3(e, t) {
  const n = si(e), r = Math.min(12e4, Math.floor(n));
  if (r <= 0) throw new h("policy_context_expired", "policy context has expired", !0);
  return {
    challenge: new Uint8Array(jk(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: r,
    allowCredentials: e.factors.map((o) => ({ type: "public-key", id: new Uint8Array(Qr(o.credentialId, 1, 1023)).buffer }))
  };
}
function rg(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function hf(e, t) {
  try {
    const n = Si(e, ["id", "rawId", "type", "response"], "assertion"), r = Qr(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== rg(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && pe("assertion does not identify a frozen factor");
    const i = Si(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Qr(i.clientDataJSON, 1, _o), a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (a.type !== "webauthn.get" || a.challenge !== rg(jk(t)) || a.origin !== t.origin || a.crossOrigin !== void 0 && a.crossOrigin !== !1) && pe("assertion client data does not bind this policy context");
    const s = Qr(i.authenticatorData, 37, _o), c = se(new TextEncoder().encode(t.rpId));
    return ((s[32] & 5) !== 5 || !s.slice(0, 32).every((d, l) => d === c[l])) && pe("assertion RP or UP/UV flags are invalid"), Qr(i.signature, 1, _o), i.userHandle !== null && Qr(i.userHandle, 0, _o), si(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof h && n.code !== "policy_context_invalid" ? n : new h("authorization_result_invalid", "invalid policy assertion");
  }
}
async function V3(e, t, n) {
  if (t.aborted) throw t.reason;
  const r = n ? Iv(n) : void 0;
  try {
    const i = j3(e);
    r && (i.extensions = il(r));
    const o = await navigator.credentials.get({ publicKey: i, signal: t });
    if (t.aborted) throw t.reason;
    if (!o) throw new Error("passkey-cancelled");
    const a = pa(o);
    let s;
    return n && r && (s = Pv(o, a, n, r)), { assertion: hf(a, e), ...s ? { prfProbe: s } : {} };
  } finally {
    r?.fill(0);
  }
}
const ig = "vault-standard-reveal", W3 = `avibe:vault:standard-reveal:v1
`, Ao = 65536, q3 = 128, G3 = /^[A-Za-z0-9_-]{1,80}$/, Z3 = /^[0-9a-f]{64}$/, Y3 = /[\u0000-\u001f\u007f]/;
function je(e) {
  throw new h("standard_reveal_context_invalid", e);
}
function Wa(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && je(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && je(`${n} has missing or unknown fields`), r;
}
function fu(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || Y3.test(e)) && je(`${t} must be a valid nonempty label`), e;
}
function pu(e, t) {
  return (typeof e != "string" || !G3.test(e)) && je(`${t} is not a valid ID`), e;
}
function ei(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && je("noncanonical base64");
  const r = q(e);
  return (r.length < t || r.length > n || J(r) !== e) && je("base64 length or padding is invalid"), r;
}
function X3(e) {
  return W3 + re(e);
}
function Wk(e) {
  return se(new TextEncoder().encode(X3(e)));
}
function Fn(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || je("invalid reveal expiry"), n <= 0) throw new h("standard_reveal_context_expired", "reveal authorization has expired", !0);
  if (n > 15e4) throw new h("standard_reveal_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function qk(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > Ao) && je("reveal context exceeds its size bound"), on(e);
    const i = Wa(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== ig) && je("unsupported reveal context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && je("reveal origin or RP does not match this sandbox");
    const o = fu(i.expiresAt, "expiresAt", 32), a = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(a) || new Date(a).toISOString() !== o) && je("reveal expiry must be an exact UTC millisecond date"), ei(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !Z3.test(i.recipientPublicKeySha256)) && je("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const s = Wa(i.target, ["secretId", "name", "fields"], "target"), c = pu(s.secretId, "target.secretId"), d = fu(s.name, "target.name", 256);
    (!Array.isArray(s.fields) || s.fields.length === 0 || s.fields.length > q3) && je("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = s.fields.map((g, m) => {
      const v = fu(g, `target.fields[${m}]`, 128);
      return v <= l && je("target.fields must be strictly sorted and unique"), l = v, v;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && je("reveal factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const y = i.factors.map((g) => {
      const m = Wa(g, ["factorId", "credentialId"], "factor"), v = pu(m.factorId, "factorId");
      ei(m.credentialId, 1, 1023);
      const x = m.credentialId;
      return (v <= p || f.has(x)) && je("reveal factors must have unique credentials and sorted unique IDs"), p = v, f.add(x), { factorId: v, credentialId: x };
    }), w = {
      v: 1,
      purpose: ig,
      challengeId: pu(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: y
    };
    return new TextEncoder().encode(re(w)).length > Ao && je("reveal context exceeds its UTF-8 size bound"), Fn(w, n), w;
  } catch (r) {
    if (r instanceof h) throw r;
    je("reveal context is not canonical JSON");
  }
}
function J3(e, t) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && je("payload must be an object");
  const n = e, r = Object.keys(n), i = Object.hasOwn(n, "prfProbe"), o = i ? ["context", "prfProbe"] : ["context"];
  (r.length !== o.length || !o.every((c) => Object.hasOwn(n, c))) && je("payload has missing or unknown fields");
  const a = qk(n.context, t);
  if (!i) return { context: a };
  const s = bd(
    n.prfProbe,
    a.factors.map((c) => c.credentialId)
  );
  return { context: a, prfProbe: s };
}
function Q3(e, t) {
  const n = Fn(e), r = Math.min(12e4, Math.floor(n));
  if (r <= 0) throw new h("standard_reveal_context_expired", "reveal authorization has expired", !0);
  return {
    challenge: new Uint8Array(Wk(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: r,
    allowCredentials: e.factors.map((o) => ({
      type: "public-key",
      id: new Uint8Array(ei(o.credentialId, 1, 1023)).buffer
    }))
  };
}
function og(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function yf(e, t) {
  try {
    const n = Wa(e, ["id", "rawId", "type", "response"], "assertion"), r = ei(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== og(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && je("assertion does not identify a frozen factor");
    const i = Wa(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = ei(i.clientDataJSON, 1, Ao), a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (a.type !== "webauthn.get" || a.challenge !== og(Wk(t)) || a.origin !== t.origin || a.crossOrigin !== void 0 && a.crossOrigin !== !1) && je("assertion client data does not bind this reveal context");
    const s = ei(i.authenticatorData, 37, Ao), c = se(new TextEncoder().encode(t.rpId));
    return ((s[32] & 5) !== 5 || !s.slice(0, 32).every((d, l) => d === c[l])) && je("assertion RP or UP/UV flags are invalid"), ei(i.signature, 1, Ao), i.userHandle !== null && ei(i.userHandle, 0, Ao), Fn(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof h && n.code !== "standard_reveal_context_invalid" ? n : new h("authorization_result_invalid", "invalid standard reveal assertion");
  }
}
async function eO(e, t, n) {
  if (t.aborted) throw t.reason;
  const r = n ? Iv(n) : void 0;
  try {
    const i = Q3(e);
    r && (i.extensions = il(r));
    const o = await navigator.credentials.get({ publicKey: i, signal: t });
    if (t.aborted) throw t.reason;
    if (!o) throw new Error("passkey-cancelled");
    const a = pa(o);
    let s;
    return n && r && (s = Pv(o, a, n, r)), { assertion: yf(a, e), ...s ? { prfProbe: s } : {} };
  } finally {
    r?.fill(0);
  }
}
const ag = "vault-standard-upgrade", tO = `avibe:vault:standard-upgrade:v1
`, Eo = 65536, Gk = 128, nO = 300 * 1e3, rO = /^[A-Za-z0-9_-]{1,80}$/, iO = /^[0-9a-f]{64}$/, oO = /[\u0000-\u001f\u007f]/, aO = /^[A-Za-z_][A-Za-z0-9_]*$/, Zk = /^[a-z][a-z0-9_]{0,63}$/;
let Je = null;
const oa = /* @__PURE__ */ new Map();
let yi = 0;
function mo(e) {
  if (!e.controller.signal.aborted) return;
  const t = e.controller.signal.reason;
  throw t instanceof h ? t : new h("authorization_cancelled", "upgrade session cancelled", !0);
}
function vr(e, t = "upgrade session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new h("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    Je === e && (Je = null), oa.get(e.id) === e && oa.delete(e.id);
  }
}
function ih(e = "upgrade session cancelled") {
  for (const t of [...oa.values()])
    vr(t, e);
}
dl((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    let n = !1;
    Je && (Je.unlockingWrapMeta === null || !li(Je.unlockingWrapMeta, e.wrapMeta)) && (n = !0, vr(Je, "vault root changed"));
    for (const r of [...oa.values()])
      (!r.authorized || !li(r.authorized.wrapMeta, e.wrapMeta)) && (n = !0, vr(r, "vault root changed"));
    n && (yi += 1);
    return;
  }
  yi += 1;
  const t = e.kind === "unload" ? "sandbox unloaded" : "vault locked";
  Je && vr(Je, t), ih(t);
});
function Te(e) {
  throw new h("standard_upgrade_context_invalid", e);
}
function jn(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Te(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Te(`${n} has missing or unknown fields`), r;
}
function qa(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || oO.test(e)) && Te(`${t} must be a valid nonempty label`), e;
}
function Mi(e, t) {
  return (typeof e != "string" || !rO.test(e)) && Te(`${t} is not a valid ID`), e;
}
function Bt(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Te("noncanonical base64");
  const r = q(e);
  return (r.length < t || r.length > n || J(r) !== e) && Te("base64 length or padding is invalid"), r;
}
function sO(e) {
  return tO + re(e);
}
function oh(e) {
  return se(new TextEncoder().encode(sO(e)));
}
function Sn(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || Te("invalid upgrade expiry"), n <= 0) throw new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (n > 15e4) throw new h("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function Yk(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > Eo) && Te("upgrade context exceeds its size bound"), on(e);
    const i = jn(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== ag) && Te("unsupported upgrade context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Te("upgrade origin or RP does not match this sandbox");
    const o = qa(i.expiresAt, "expiresAt", 32), a = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(a) || new Date(a).toISOString() !== o) && Te("upgrade expiry must be an exact UTC millisecond date"), Bt(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !iO.test(i.recipientPublicKeySha256)) && Te("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const s = jn(i.target, ["secretId", "name", "fields"], "target"), c = Mi(s.secretId, "target.secretId"), d = qa(s.name, "target.name", 256);
    aO.test(d) || Te("target.name must be a valid vault secret name"), (!Array.isArray(s.fields) || s.fields.length === 0 || s.fields.length > Gk) && Te("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = s.fields.map((g, m) => {
      const v = qa(g, `target.fields[${m}]`, 64);
      return Zk.test(v) || Te(`target.fields[${m}] is not a valid field name`), v <= l && Te("target.fields must be strictly sorted and unique"), l = v, v;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && Te("upgrade factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const y = i.factors.map((g) => {
      const m = jn(g, ["factorId", "credentialId"], "factor"), v = Mi(m.factorId, "factorId");
      Bt(m.credentialId, 1, 1023);
      const x = m.credentialId;
      return (v <= p || f.has(x)) && Te("upgrade factors must have unique credentials and sorted unique IDs"), p = v, f.add(x), { factorId: v, credentialId: x };
    }), w = {
      v: 1,
      purpose: ag,
      challengeId: Mi(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: y
    };
    return new TextEncoder().encode(re(w)).length > Eo && Te("upgrade context exceeds its UTF-8 size bound"), Sn(w, n), w;
  } catch (r) {
    if (r instanceof h) throw r;
    Te("upgrade context is not canonical JSON");
  }
}
function cO(e, t, n = Date.now()) {
  const r = jn(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = Mi(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new h("invalid_payload", "wrapMeta must be a non-empty string");
  const o = Yk(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function dO(e) {
  const t = jn(e, ["upgradeSessionId", "requestId", "wrapMeta", "items"], "payload"), n = Mi(t.upgradeSessionId, "upgradeSessionId"), r = Mi(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new h("invalid_payload", "wrapMeta must be a non-empty string");
  if (!Array.isArray(t.items) || t.items.length === 0 || t.items.length > Gk)
    throw new h("invalid_payload", "items must contain 1 to 128 blind-box entries");
  const i = t.items.map((o, a) => {
    const s = jn(o, ["field", "name", "blindBox"], `items[${a}]`), c = qa(s.field, `items[${a}].field`, 64);
    Zk.test(c) || Te(`items[${a}].field is invalid`);
    const d = qa(s.name, `items[${a}].name`, 320), l = jn(s.blindBox, ["scheme", "enc", "ct"], `items[${a}].blindBox`);
    if (l.scheme !== Vo)
      throw new h("invalid_payload", `items[${a}].blindBox has unsupported scheme`);
    return Bt(l.enc, 32, 32), Bt(l.ct, 16, 1024 * 1024), {
      field: c,
      name: d,
      blindBox: {
        scheme: Vo,
        enc: l.enc,
        ct: l.ct
      }
    };
  });
  return { upgradeSessionId: n, requestId: r, wrapMeta: t.wrapMeta, items: i };
}
function lO(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new h("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new h("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: Mi(t.upgradeSessionId, "upgradeSessionId") };
}
function sg(e) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Te("prfUnlock must be an object");
  const t = e, n = Object.hasOwn(t, "credentialIds"), r = jn(e, n ? ["credentialId", "credentialIds", "prfSalt"] : ["credentialId", "prfSalt"], "prfUnlock");
  Bt(r.credentialId, 1, 1023), Bt(r.prfSalt, 16, 128);
  let i;
  if (n) {
    (!Array.isArray(r.credentialIds) || r.credentialIds.length === 0 || r.credentialIds.length > 2) && Te("prfUnlock.credentialIds must contain 1 or 2 credentials");
    const o = /* @__PURE__ */ new Set();
    i = r.credentialIds.map((a) => {
      Bt(a, 1, 1023);
      const s = a;
      return o.has(s) && Te("duplicate credentialId in prfUnlock.credentialIds"), o.add(s), s;
    }), o.has(r.credentialId) || Te("prfUnlock.credentialId must appear in credentialIds");
  }
  return {
    credentialId: r.credentialId,
    ...i ? { credentialIds: i } : {},
    prfSalt: r.prfSalt
  };
}
function wf(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function uO(e) {
  const t = Sn(e), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  return {
    challenge: new Uint8Array(oh(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(Bt(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function Ga(e, t) {
  try {
    const n = jn(e, ["id", "rawId", "type", "response"], "assertion"), r = Bt(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== wf(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Te("assertion does not identify a frozen factor");
    const i = jn(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Bt(i.clientDataJSON, 1, Eo), a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (a.type !== "webauthn.get" || a.challenge !== wf(oh(t)) || a.origin !== t.origin || a.crossOrigin !== void 0 && a.crossOrigin !== !1) && Te("assertion client data does not bind this upgrade context");
    const s = Bt(i.authenticatorData, 37, Eo), c = se(new TextEncoder().encode(t.rpId));
    return ((s[32] & 5) !== 5 || !s.slice(0, 32).every((d, l) => d === c[l])) && Te("assertion RP or UP/UV flags are invalid"), Bt(i.signature, 1, Eo), i.userHandle !== null && Bt(i.userHandle, 0, Eo), Sn(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof h && n.code !== "standard_upgrade_context_invalid" ? n : new h("authorization_result_invalid", "invalid standard upgrade assertion");
  }
}
async function fO(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const c = await navigator.credentials.get({
      publicKey: uO(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!c) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: Ga(pa(c), e) };
  }
  const r = n.credentialIds ?? [n.credentialId];
  if (r.some((c) => !e.factors.some((d) => d.credentialId === c)))
    throw new h("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = Sn(e), o = Math.min(12e4, Math.floor(i));
  if (o <= 0) throw new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const a = Bt(n.prfSalt, 16, 128), s = await vd(
    r.map((c) => ({ credentialId: c, prfSalt: a })),
    e.rpId,
    oh(e),
    t,
    o
  );
  try {
    if (t.aborted) throw t.reason;
    return {
      kind: "standard-upgrade-unlock",
      assertion: Ga(s.assertion, e),
      prfOutput: J(s.prfOutput),
      prfSalt: J(s.prfSalt)
    };
  } finally {
    s.prfOutput.fill(0), a.fill(0);
  }
}
function pO(e, t) {
  if (e.length !== t.length) return !1;
  let n = 0;
  for (let r = 0; r < e.length; r += 1) n |= e[r] ^ t[r];
  return n === 0;
}
async function hO(e) {
  const t = { name: e.name, kind: "static" }, n = await Li(e.plaintext, e.vmk, t), r = zi(n, e.wrapMeta, t), i = e.transformEnvelopeForTest ? e.transformEnvelopeForTest(r) : r;
  let o;
  try {
    const a = Ct(i);
    if (o = await Yt(
      a.sealed,
      e.vmk,
      In(e.name, a.recordMetadata)
    ), !pO(o, e.plaintext))
      throw new h("upgrade_self_verify_failed", "sealed envelope failed byte-for-byte self-verification");
    return i;
  } catch (a) {
    throw a instanceof h && a.code === "upgrade_self_verify_failed" ? a : new h("upgrade_self_verify_failed", "sealed envelope could not be reopened for self-verification");
  } finally {
    o?.fill(0);
  }
}
function yO() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upg_${wf(e)}`;
}
function Ld(e = "upgrade session cancelled") {
  Je && vr(Je, e);
}
function Hs() {
  yi += 1, Ld("vault locked"), ih("vault locked");
}
async function wO(e = Date.now()) {
  const t = ++yi;
  Ld("upgrade session superseded");
  const n = await Qb();
  if (yi !== t)
    throw n.destroy(), new h("upgrade_session_invalid", "sandbox upgrade session was invalidated during initialization", !0);
  Ld("upgrade session superseded");
  const r = yO();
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
function Ls(e, t = Date.now()) {
  if (!Je || Je.id !== e)
    throw new h("upgrade_session_invalid", "no active sandbox upgrade session matches this id");
  if (t - Je.createdAt > nO)
    throw yi += 1, vr(Je, "upgrade session expired"), new h("upgrade_session_expired", "sandbox upgrade session expired", !0);
  return Je;
}
function gO(e, t = Date.now()) {
  return Ls(e, t).controller.signal;
}
async function mO(e, t, n, r = Date.now()) {
  const i = Ls(e, r);
  i.unlockingWrapMeta = t;
  try {
    return await n();
  } finally {
    i.unlockingWrapMeta = null;
  }
}
function Ac(e, t, n = Date.now()) {
  const r = Ls(e, n);
  if (r.authorized !== null)
    throw new h("upgrade_session_used", "this sandbox upgrade session was already authorized");
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new h(
      "upgrade_recipient_key_mismatch",
      "upgrade context recipientPublicKeySha256 does not match this sandbox session key"
    );
}
function bO(e, t, n, r = Date.now()) {
  const i = Ls(e, r);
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
async function vO(e) {
  const t = Ls(e.upgradeSessionId, e.now);
  Je = null, oa.set(t.id, t);
  try {
    mo(t);
    const n = t.authorized;
    if (!n)
      throw new h("upgrade_session_unauthorized", "sandbox upgrade session has not been authorized");
    if (!li(e.wrapMeta, n.wrapMeta))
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
      mo(t);
      let d;
      try {
        try {
          d = await t.keypair.openRaw(c.blindBox, e.requestId, c.name);
        } catch (u) {
          throw mo(t), u;
        }
        mo(t);
        const l = await hO({
          name: c.name,
          plaintext: d,
          vmk: e.vmk,
          wrapMeta: e.wrapMeta,
          ...e.transformEnvelopeForTest ? { transformEnvelopeForTest: (u) => e.transformEnvelopeForTest(u, c) } : {}
        });
        mo(t), s.push({ field: c.field, name: c.name, envelope: l });
      } finally {
        d?.fill(0);
      }
    }
    return mo(t), { envelopes: s };
  } finally {
    vr(t, "upgrade session completed");
  }
}
function Xk(e) {
  if (e === void 0) {
    yi += 1, Ld("upgrade session cancelled"), ih("upgrade session cancelled");
    return;
  }
  const t = Je && Je.id === e ? Je : null, n = oa.get(e) ?? null;
  !t && !n || (yi += 1, t && vr(t, "upgrade session cancelled"), n && n !== t && vr(n, "upgrade session cancelled"));
}
const kO = /* @__PURE__ */ new Set([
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
function Jk(e) {
  return typeof e == "string" && kO.has(e);
}
const xO = {
  "fbfc3007-154e-4ecc-8c0b-6e020557d7bd": { providerId: "apple_passwords", synced: !0 },
  "dd4ec289-e01d-41c9-bb89-70fa845d4bf2": { providerId: "apple_passwords", synced: !0 },
  "bada5566-a7aa-401f-bd96-45619a55120d": { providerId: "1password", synced: !0 },
  "d548826e-79b4-db40-a3d8-11116f7e8349": { providerId: "bitwarden", synced: !0 },
  "531126d6-e717-415c-9320-3d9aa6981239": { providerId: "dashlane", synced: !0 },
  "50726f74-6f6e-5061-7373-50726f746f6e": { providerId: "proton_pass", synced: !0 },
  "fdb141b2-5d84-443e-8a35-4698c205a502": { providerId: "keepassxc", synced: !1 },
  "ea9b8d66-4d01-1d21-3ce4-b6b48cb575d4": { providerId: "google_password_manager", synced: !0 },
  "adce0002-35bc-c60a-648b-0b25f1f05503": { providerId: "chrome_mac", synced: !1 }
}, SO = /* @__PURE__ */ new Set([
  "apple_passwords",
  "1password",
  "bitwarden",
  "dashlane",
  "proton_pass",
  "google_password_manager"
]), _O = /* @__PURE__ */ new Set(["usb", "nfc", "ble"]), AO = 16, EO = 128 * 1024, IO = new TextDecoder("utf-8", { fatal: !0 });
function Fc(e, t) {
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
function Ka(e, t, n) {
  if (n > AO) throw new Error("CBOR nesting exceeds bound");
  const { major: r, arg: i, next: o } = Fc(e, t);
  if (r === 0 || r === 1 || r === 7)
    return o;
  if (r === 2 || r === 3) {
    if (o + i > e.length) throw new Error("truncated CBOR string");
    return o + i;
  }
  if (r === 4) {
    let a = o;
    for (let s = 0; s < i; s++) a = Ka(e, a, n + 1);
    return a;
  }
  if (r === 5) {
    let a = o;
    for (let s = 0; s < i; s++)
      a = Ka(e, a, n + 1), a = Ka(e, a, n + 1);
    return a;
  }
  if (r === 6)
    return Ka(e, o, n + 1);
  throw new Error("invalid CBOR major type");
}
function PO(e) {
  const t = typeof e == "string" ? q(e) : ua(e, "attestationObject");
  if (t.byteLength === 0 || t.byteLength > EO)
    throw new Error("attestationObject length out of bounds");
  const n = Fc(t, 0);
  if (n.major !== 5) throw new Error("attestationObject must be a definite-length CBOR map");
  let r = n.next, i;
  const o = /* @__PURE__ */ new Set();
  for (let a = 0; a < n.arg; a++) {
    const s = Fc(t, r);
    if (s.major !== 3)
      throw new Error("attestationObject map key must be a UTF-8 text string");
    if (s.next + s.arg > t.length) throw new Error("truncated CBOR map key");
    const c = IO.decode(t.subarray(s.next, s.next + s.arg));
    if (o.has(c)) throw new Error(`duplicate key in attestationObject: ${c}`);
    if (o.add(c), r = s.next + s.arg, c === "authData") {
      const d = Fc(t, r);
      if (d.major !== 2 || d.next + d.arg > t.length)
        throw new Error("attestationObject authData must be a definite byte string");
      i = t.slice(d.next, d.next + d.arg), r = d.next + d.arg;
    } else
      r = Ka(t, r, 1);
  }
  if (r !== t.length) throw new Error("trailing bytes in attestationObject");
  if (!i) throw new Error("attestationObject missing authData");
  return i;
}
function CO(e) {
  if (e.byteLength !== 16) throw new Error("AAGUID must be 16 bytes");
  const t = Array.from(e, (n) => n.toString(16).padStart(2, "0")).join("");
  return `${t.slice(0, 8)}-${t.slice(8, 12)}-${t.slice(12, 16)}-${t.slice(16, 20)}-${t.slice(20, 32)}`;
}
function TO(e) {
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
  return { aaguid: CO(e.subarray(37, 53)), authFlags: n };
}
function OO(e) {
  const t = PO(e);
  return TO(t);
}
function RO(e) {
  const t = e.aaguid.toLowerCase(), n = xO[t];
  if (n)
    return {
      aaguid: t,
      providerId: n.providerId,
      independence: "verified",
      synced: n.synced
    };
  const r = (e.transports ?? []).map((a) => String(a).toLowerCase()), i = r.some((a) => _O.has(a)), o = r.includes("internal");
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
function BO(e) {
  const t = e.response, n = t?.attestationObject;
  if (typeof n != "string" || n.length === 0)
    throw new h("authorization_result_invalid", "registration attestationObject is missing");
  const r = Array.isArray(t.transports) ? t.transports.filter((a) => typeof a == "string") : [];
  let i;
  try {
    i = OO(n);
  } catch {
    throw new h("authorization_result_invalid", "registration attestationObject is malformed");
  }
  return {
    ...RO({
      aaguid: i.aaguid,
      be: i.authFlags.be,
      transports: r
    }),
    authFlags: i.authFlags
  };
}
function KO(e) {
  const t = "credential" in e && e.credential ? e.credential : e;
  return BO(t);
}
function $O(e, t, n) {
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
  if (e && SO.has(e) && e === t.providerId)
    throw new h(
      "passkey_same_store",
      "second passkey cannot be stored in the same synced password manager"
    );
  return t;
}
const zd = "vault-passkey-rotate-authorize", UO = `avibe:vault:passkey-rotate:v1
`, Qk = "vault-passkey-rotate-verify", HO = `avibe:vault:passkey-rotate-verify:v1
`, LO = `avibe:vault:passkey-rotate-context:v1
`, zO = "avibe:vault:passkey-rotate-proof:v1", NO = "avibe:vault:passkey-rotate-proof:v2", MO = "avibe:vault:passkey-rotate-proof-key:v1", ex = 300 * 1e3, gf = 30 * 1e3, kr = 5, tx = "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945", DO = /* @__PURE__ */ new Set([
  "passkey_same_store_blocked",
  "passkey_same_store_apple",
  "passkey_same_store",
  "passkey_prf_unavailable",
  "passkey_legacy_apple_unconfirmed",
  "passkey_cancelled"
]);
function $o(e) {
  return DO.has(e);
}
class Uo extends h {
  constructor() {
    super("rotation_session_invalid", "passkey creation is already in progress", !0), this.name = "PasskeyRotateConcurrentCreateError";
  }
}
class nx extends h {
  attemptId;
  constructor(t) {
    super(
      "passkey_legacy_apple_unconfirmed",
      "legacy passkey storage location is unknown; owner confirmation required before saving in Apple Passwords"
    ), this.name = "PasskeyRotateLegacyAppleUnconfirmedError", this.attemptId = t;
  }
}
const Xn = new TextEncoder(), $t = 65536, FO = 4096, rx = 4 * 1024 * 1024, jc = /^[0-9a-f]{64}$/, Di = /^[A-Za-z0-9_-]{16,128}$/, cg = /^[A-Za-z0-9_-]{1,128}$/, jO = /^[A-Za-z_][A-Za-z0-9_]*$/, Ss = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/, ix = /^[a-z][a-z0-9_]{0,63}$/, mf = /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/;
function F(e) {
  throw new h("invalid_payload", e);
}
function Ir(e) {
  try {
    return e();
  } catch (t) {
    if (t instanceof h) throw t;
    F("invalid passkey rotation payload");
  }
}
function oe(e, t, n) {
  return (typeof e != "string" || !e.length || e.length > t || mf.test(e) || n && !n.test(e)) && F("invalid passkey rotation field"), e;
}
function Fi(e) {
  return (!e || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && F("expected a plain object"), e;
}
function et(e, t, n = []) {
  const r = Fi(e);
  return (t.some((i) => !Object.hasOwn(r, i)) || Object.keys(r).some((i) => !t.includes(i) && !n.includes(i))) && F("missing or unexpected rotation fields"), r;
}
function wi(e, t = $t) {
  let n = t;
  function r(o, a) {
    if ((a > 16 || --n < 0) && F("rotation JSON exceeds bounds"), typeof o == "string")
      n -= o.length, (n < 0 || mf.test(o)) && F("invalid rotation string");
    else if (o && typeof o == "object") {
      Array.isArray(o) ? (o.length > n || Object.keys(o).length !== o.length) && F("invalid rotation array") : Fi(o);
      for (const [s, c] of Object.entries(o))
        n -= s.length, (mf.test(s) || ["__proto__", "prototype", "constructor"].includes(s)) && F("unsafe rotation field"), r(c, a + 1);
    }
  }
  r(e, 0), on(e);
  const i = JSON.stringify(e);
  return Xn.encode(i).length > t && F("rotation JSON exceeds byte limit"), JSON.parse(i);
}
function Vn(e) {
  (e.length > $t || Xn.encode(e).length > $t) && F("rotation JSON exceeds byte limit");
  const t = Fi(wi(JSON.parse(e))), n = (r) => r.replace(/"(?:[^"\\]|\\.)*"/g, "").split(":").length;
  return n(e) !== n(JSON.stringify(t)) && F("duplicate rotation field"), t;
}
function Me(e, t, n = t) {
  const r = oe(e, Math.ceil(n / 3) * 4), i = q(r);
  return (i.length < t || i.length > n || J(i) !== r) && F("invalid base64 field"), i;
}
function dg(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function Yi(e, t) {
  try {
    const n = q(e), r = q(t);
    return n.length > 0 && te(n, r);
  } catch {
    return !1;
  }
}
function ah(e) {
  const t = oe(e, 88, /^[a-zA-Z0-9+/_-]+={0,2}$/);
  /[+/]/.test(t) && /[-_]/.test(t) && F("mixed user handle alphabets");
  const n = q(t), r = t.replace(/-/g, "+").replace(/_/g, "/"), i = J(n);
  return (!n.length || n.length > 64 || r !== i && r !== i.replace(/=+$/, "")) && F("invalid user handle"), n;
}
function vl(e) {
  return e == null || Jk(e) || F("invalid existingProviderId"), e;
}
function hu(e) {
  if (e == null) return e;
  const t = et(e, [], ["providerId", "createdAt"]), n = vl(t.providerId), r = t.createdAt !== void 0 ? oe(t.createdAt, 64) : void 0;
  return r !== void 0 && !Number.isFinite(Date.parse(r)) && F("invalid uiContext createdAt"), {
    ...n !== void 0 ? { providerId: n } : {},
    ...r !== void 0 ? { createdAt: r } : {}
  };
}
function sh(e) {
  if (e === void 0) return;
  const t = et(e, [], ["firstKey", "targetKey", "otherKey", "newProviderId"]), n = t.firstKey !== void 0 ? hu(t.firstKey) : void 0;
  n === null && F("uiContext.firstKey cannot be null");
  const r = t.targetKey !== void 0 ? hu(t.targetKey) : void 0;
  r === null && F("uiContext.targetKey cannot be null");
  const i = hu(t.otherKey), o = vl(t.newProviderId);
  return {
    ...n !== void 0 ? { firstKey: n } : {},
    ...r !== void 0 ? { targetKey: r } : {},
    ...i !== void 0 ? { otherKey: i } : {},
    ...o !== void 0 ? { newProviderId: o } : {}
  };
}
function VO(e) {
  if (e !== void 0) {
    if (e === "add" || e === "replace") return e;
    F("invalid rotation mode");
  }
}
function WO(e) {
  const t = et(wi(e), ["daemon"]), { verificationKeys: n } = et(t.daemon, ["verificationKeys"]);
  (!Array.isArray(n) || !n.length || n.length > 32) && F("invalid daemon keys");
  const r = /* @__PURE__ */ new Set();
  for (const i of n) {
    const o = et(i, ["alg", "keyId", "publicKey"]), a = oe(o.keyId, 256);
    (o.alg !== "ed25519" || r.has(a)) && F("invalid daemon key"), r.add(a);
    const s = oe(o.publicKey, 66), c = /^(?:0x)?[a-fA-F0-9]{64}$/.test(s) ? qe(s.replace(/^0x/, "")) : Me(s, 32), d = It.Point.fromBytes(c);
    (d.isSmallOrder() || !d.isTorsionFree()) && F("invalid daemon key point");
  }
  return t;
}
function ch(e) {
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
function dh(e) {
  try {
    return ch(e).copy;
  } catch {
    return null;
  }
}
function ox(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const t = e.credential_id;
  if (!(typeof t != "string" || !t.length))
    try {
      return Me(t, 1, 1023), t;
    } catch {
      return;
    }
}
function lh(e, t, n) {
  if (et(e, ["v", "copies"], ["rp_id", "vault_user_handle", "root_meta", ...t ? [] : ["scheme"]]), e.scheme !== void 0 && e.scheme !== rs && F("unexpected wrap scheme"), (e.copies.length < n.minCopies || e.copies.length > n.maxCopies) && F(
    `rotation requires ${n.minCopies === n.maxCopies ? n.minCopies : `${n.minCopies}-${n.maxCopies}`} VMK copies`
  ), e.rp_id !== void 0 && oe(e.rp_id, 253), e.vault_user_handle !== void 0 && (n.requireEncodedHandle ?? t ? ah(e.vault_user_handle) : oe(e.vault_user_handle, 256)), e.root_meta !== void 0) {
    const r = et(e.root_meta, ["v", "nonce", "ciphertext"]);
    r.v !== 1 && F("invalid root metadata box"), Me(r.nonce, 12), Me(r.ciphertext, 16, $t);
  }
}
function Za(e, t, n = {}) {
  const r = De(Vn(e)), i = n.minCopies ?? 1, o = n.maxCopies ?? 1;
  lh(r, t, {
    minCopies: i,
    maxCopies: o,
    ...n.requireEncodedHandle !== void 0 ? { requireEncodedHandle: n.requireEncodedHandle } : {}
  });
  let a;
  const s = [], c = [];
  for (const d of r.copies) {
    const { credBytes: l, nonceBytes: u, saltBytes: f } = ch(d);
    a ? te(f, a) || F("mismatched passkey PRF salt across copies") : a = f, s.some((p) => te(p, l)) && F("duplicate credential_id in rotation root"), c.some((p) => te(p, u)) && F("duplicate nonce in rotation root"), s.push(l), c.push(u);
  }
  return r;
}
function ax(e, t) {
  const n = De(Vn(e));
  lh(n, !1, { minCopies: 2, maxCopies: 2 });
  let r = -1, i = null;
  for (let c = 0; c < n.copies.length; c++) {
    const d = dh(n.copies[c]);
    if (d && d.credential_id === t) {
      r = c, i = d;
      break;
    }
  }
  (r < 0 || !i) && F("authorizing factor does not match a valid copy in 2-key root");
  const o = n.copies[1 - r], a = ox(o), s = a && !Yi(a, t) ? a : void 0;
  return {
    meta: n,
    authorizingCopyIndex: r,
    authorizingCopy: i,
    ...s ? { discardedTargetCredentialId: s } : {}
  };
}
function Nd(e, t) {
  if (t === null)
    return oe(e, 321, Ss);
  if (oe(t, 64, ix), e.includes(".")) {
    const r = oe(e, 321, Ss);
    return r.endsWith(`.${t}`) || F("record field does not match dotted record name"), r;
  }
  return `${oe(e, 256, jO)}.${t}`;
}
function kl(e) {
  (!Array.isArray(e) || e.length > FO) && F("rotation records must be a bounded array");
  const t = /* @__PURE__ */ new Set(), n = [];
  for (const r of e) {
    const i = et(r, ["record_key", "name", "field", "dek_nonce", "wrapped_dek"], ["record_meta"]), o = oe(i.record_key, 256);
    t.has(o) && F("duplicate record_key in rotation records"), t.add(o);
    const a = i.field === null ? null : oe(i.field, 64, ix), s = oe(i.name, 321, Ss), c = Nd(s, a);
    Me(i.dek_nonce, 12), Me(i.wrapped_dek, 48);
    let d;
    if (i.record_meta === void 0 || i.record_meta === null)
      d = i.record_meta;
    else {
      const l = wi(i.record_meta, $t);
      In(c, l), d = l;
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
function sx(e) {
  return [...e].map((t) => ({
    record_key: t.record_key,
    name: t.name,
    field: t.field,
    dek_nonce: t.dek_nonce,
    wrapped_dek: t.wrapped_dek
  })).sort((t, n) => t.record_key < n.record_key ? -1 : t.record_key > n.record_key ? 1 : 0);
}
function qO(e) {
  const t = sx(e);
  return Y(se(Xn.encode(re(t))));
}
function vn(e) {
  return Ir(() => {
    const t = De(Vn(e));
    for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
    return Y(se(Xn.encode(re(t))));
  });
}
function uh(e) {
  const { daemonSignature: t, ...n } = e;
  return re(n);
}
function cx(e) {
  return se(Xn.encode(UO + uh(e)));
}
function dx(e) {
  return se(Xn.encode(HO + uh(e)));
}
async function Md(e, {
  rotationId: t,
  serverNonce: n,
  newWrapMeta: r,
  mode: i,
  rewrappedDigest: o
}) {
  e.length !== 32 && F("invalid VMK length");
  const a = Ir(() => {
    Vn(r);
    const l = sp(r), u = De(l), f = i === void 0 ? 1 : 2, p = i === "add" ? 2 : 1, y = i === void 0 || i === "replace" && u.copies.length === 1;
    return Za(l, !0, { minCopies: p, maxCopies: f, requireEncodedHandle: y });
  });
  let s;
  i === "replace" ? (oe(o, 64, jc), s = re({
    domain: NO,
    mode: i,
    rotationId: t,
    serverNonce: n,
    newWrapMeta: a,
    rewrappedDigest: o
  })) : (o !== void 0 && F("rewrappedDigest is only valid for replace mode"), s = re({
    domain: zO,
    rotationId: t,
    serverNonce: n,
    newWrapMeta: a
  }));
  const c = await crypto.subtle.importKey("raw", e, "HKDF", !1, ["deriveKey"]), d = await crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(0), info: Xn.encode(MO) },
    c,
    { name: "HMAC", hash: "SHA-256", length: 256 },
    !1,
    ["sign"]
  );
  return Y(new Uint8Array(await crypto.subtle.sign("HMAC", d, Xn.encode(s))));
}
function fh(e, t = Date.now()) {
  if (!Number.isFinite(t) || !Number.isFinite(e) || e <= t)
    throw new h("context_expired", "passkey rotation expired", !0);
}
function Zt(e, t = Date.now(), n = ex) {
  const r = Date.parse(e);
  return fh(r, t), Math.min(n, r - t);
}
function lx(e, t, n, r) {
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
    ...n === zd ? ["factors"] : ["serverNonce", "newRootSha256", "factor"]
  ], [
    "daemonSignature",
    "mode",
    ...n === Qk ? ["rewrappedDigest"] : []
  ]), o = VO(i.mode);
  (i.v !== 1 || i.purpose !== n || oe(i.rpId, 253) !== t.hostname || oe(i.origin, 512) !== t.origin) && F("rotation purpose, version, origin or RP mismatch"), oe(i.vaultHost, 256), oe(i.rotationId, 128, Di), oe(i.challengeId, 128, cg), Di.test(oe(i.nonce, 128)) || Me(i.nonce, 32);
  const a = Date.parse(oe(i.expiresAt, 32));
  (!Number.isFinite(a) || new Date(a).toISOString() !== i.expiresAt) && F("invalid rotation expiry"), fh(a, r);
  const s = o === void 0 ? 1 : 0;
  if ((typeof i.protectedCount != "number" || !Number.isSafeInteger(i.protectedCount) || i.protectedCount < s) && F("invalid rotation protectedCount"), oe(i.oldRootSha256, 64, jc), i.daemonSignature !== void 0) {
    const d = et(i.daemonSignature, ["alg", "keyId", "value"]);
    d.alg !== "ed25519" && F("invalid daemon signature algorithm"), oe(d.keyId, 256), oe(d.value, 130);
  }
  function c(d) {
    const l = et(d, ["factorId", "credentialId"]);
    return oe(l.factorId, 128, cg), Me(l.credentialId, 1, 1023), l.credentialId;
  }
  return n === zd ? ((!Array.isArray(i.factors) || !i.factors.length || i.factors.length > 32) && F("invalid factor set"), (new Set(i.factors.map(c)).size !== i.factors.length || new Set(i.factors.map((d) => d.factorId)).size !== i.factors.length) && F("duplicate rotation factor")) : (c(i.factor), oe(i.serverNonce, 128, Di), oe(i.newRootSha256, 64, jc) === i.oldRootSha256 && F("rotation requires a different root"), o === "replace" ? (oe(i.rewrappedDigest, 64, jc), i.protectedCount === 0 && i.rewrappedDigest !== tx && F("empty replace rotation must carry empty rewrappedDigest")) : i.rewrappedDigest !== void 0 && F("rewrappedDigest is only valid in replace mode")), i;
}
function GO(e) {
  const t = et(e, ["name", "ciphertext", "nonce", "wrap_meta"]), n = {
    name: oe(t.name, 321, Ss),
    ciphertext: oe(t.ciphertext, 15e5),
    nonce: oe(t.nonce, 16),
    wrap_meta: oe(t.wrap_meta, $t)
  };
  return Me(n.nonce, 12), Me(n.ciphertext, 16, 1024 * 1024 + 16), n;
}
function ZO(e) {
  const t = et(e, ["name", "ciphertext", "nonce", "wrap_meta"], ["record_key"]), n = {
    name: oe(t.name, 321, Ss),
    ciphertext: oe(t.ciphertext, 15e5),
    nonce: oe(t.nonce, 16),
    wrap_meta: oe(t.wrap_meta, $t),
    ...t.record_key !== void 0 ? { record_key: oe(t.record_key, 256) } : {}
  };
  return Me(n.nonce, 12), Me(n.ciphertext, 16, 1024 * 1024 + 16), n;
}
function ph(e, t, n = Date.now()) {
  return Ir(() => {
    const r = et(e, ["context", "wrapMeta"], ["existingProviderId", "uiContext"]), i = lx(r.context, t, zd, n);
    i.mode === void 0 && (Object.hasOwn(r, "existingProviderId") || Object.hasOwn(r, "uiContext")) && F("existingProviderId and uiContext are not valid on legacy rotation");
    const o = vl(r.existingProviderId), a = sh(r.uiContext), s = oe(r.wrapMeta, $t), c = De(Vn(s));
    let d;
    if (i.mode === "replace" && c.copies.length === 2) {
      i.factors.length !== 1 && F("2-key replace requires exactly one authorizing surviving factor");
      const l = i.factors[0].credentialId;
      d = ax(s, l).meta;
    } else {
      const l = i.mode === "replace" ? 2 : 1;
      d = Za(s, !1, { minCopies: 1, maxCopies: l }), i.factors.some((u) => u.credentialId === d.copies[0].credential_id) || F("old rotation root mismatch");
    }
    return (d.rp_id !== void 0 && d.rp_id !== t.hostname || vn(s) !== i.oldRootSha256) && F("old rotation root mismatch"), {
      context: i,
      wrapMeta: s,
      ...o !== void 0 ? { existingProviderId: o } : {},
      ...a !== void 0 ? { uiContext: a } : {}
    };
  });
}
function ux(e) {
  return Ir(() => {
    const t = et(
      e,
      ["rotationId", "serverNonce", "vaultUserHandle", "authzRegistrationOptions"],
      ["records", "existingProviderId", "uiContext"]
    ), n = oe(t.rotationId, 128, Di), r = oe(t.serverNonce, 128, Di), i = oe(t.vaultUserHandle, 88);
    ah(i);
    const o = Fi(wi(t.authzRegistrationOptions, $t)), a = vl(t.existingProviderId), s = sh(t.uiContext), c = t.records !== void 0 ? kl(wi(t.records, rx)) : void 0;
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
function hh(e, t, n = Date.now()) {
  return Ir(() => {
    const r = et(e, ["context", "stagedNewWrapMeta", "sampleRecord"], ["uiContext"]), i = lx(r.context, t, Qk, n);
    i.mode === void 0 && Object.hasOwn(r, "uiContext") && F("uiContext is not valid on legacy rotation");
    const o = sh(r.uiContext), a = i.mode, s = oe(r.stagedNewWrapMeta, $t), c = a === "add" ? 2 : 1, d = a === void 0 ? 1 : 2, l = De(Vn(s)), u = a === void 0 || a === "replace" && l.copies.length === 1, f = Za(s, !0, { minCopies: c, maxCopies: d, requireEncodedHandle: u });
    if ((f.rp_id !== t.hostname || vn(s) !== i.newRootSha256) && F("staged rotation root mismatch"), a === "add" ? f.copies[1].credential_id !== i.factor.credentialId && F("staged add root second copy does not match verification factor") : a === "replace" ? f.copies.some((m) => m.credential_id === i.factor.credentialId) || F("staged replace root does not contain verification factor") : f.copies[0].credential_id !== i.factor.credentialId && F("staged rotation root mismatch"), i.protectedCount === 0)
      return r.sampleRecord !== null && F("sampleRecord must be null when protectedCount is 0"), { context: i, stagedNewWrapMeta: s, sampleRecord: null, ...o !== void 0 ? { uiContext: o } : {} };
    r.sampleRecord === null && F("sampleRecord is required when protectedCount > 0");
    const p = GO(r.sampleRecord), y = Vn(p.wrap_meta), w = Ct(p);
    Me(w.sealed.dek_nonce, 12), Me(w.sealed.wrapped_dek, 48);
    const g = vn(w.vmkWrapMeta);
    if (a === "replace") {
      let m;
      g === i.newRootSha256 ? m = Za(w.vmkWrapMeta, !1, {
        minCopies: 1,
        maxCopies: 2,
        requireEncodedHandle: f.copies.length === 1
      }) : g === i.oldRootSha256 ? (m = De(Vn(w.vmkWrapMeta)), lh(m, !1, { minCopies: 1, maxCopies: 2 }), m.copies.some((v) => {
        const x = dh(v);
        return x !== null && x.credential_id === i.factor.credentialId;
      }) && F("invalid replace rotation sample or root transition")) : F("invalid replace rotation sample or root transition"), (m.rp_id && m.rp_id !== t.hostname || m.root_meta && !f.root_meta || re(y.record_meta) !== re(w.recordMetadata)) && F("invalid replace rotation sample or root transition");
    } else {
      const m = Za(w.vmkWrapMeta, !1, { minCopies: 1, maxCopies: a === void 0 ? 1 : 2 });
      a === "add" ? (g !== i.oldRootSha256 || m.copies.length !== 1 || m.rp_id && m.rp_id !== t.hostname || m.root_meta && !f.root_meta || m.copies[0].credential_id !== f.copies[0].credential_id || m.copies[0].credential_id === i.factor.credentialId || re(y.record_meta) !== re(w.recordMetadata)) && F("invalid add rotation sample or root transition") : (g !== i.oldRootSha256 || m.rp_id && m.rp_id !== t.hostname || m.root_meta && !f.root_meta || m.copies[0].credential_id === i.factor.credentialId || re(y.record_meta) !== re(w.recordMetadata)) && F("invalid rotation sample or root transition");
    }
    return { context: i, stagedNewWrapMeta: s, sampleRecord: p, ...o !== void 0 ? { uiContext: o } : {} };
  });
}
function fx(e) {
  return Ir(() => {
    const t = et(e, ["rotationId", "records"], ["sampleRecord", "vaultUserHandle"]), n = oe(t.rotationId, 128, Di), r = kl(wi(t.records, rx)), i = t.sampleRecord === void 0 || t.sampleRecord === null ? t.sampleRecord : ZO(t.sampleRecord), o = t.vaultUserHandle !== void 0 ? oe(t.vaultUserHandle, 256) : void 0;
    return {
      rotationId: n,
      records: r,
      ...i !== void 0 ? { sampleRecord: i } : {},
      ...o !== void 0 ? { vaultUserHandle: o } : {}
    };
  });
}
function px(e) {
  return globalThis.location ?? { hostname: e.rpId, origin: e.origin };
}
function hx(e, t, n) {
  try {
    const r = wi(e, $t * 4);
    et(r, ["type", "id", "rawId", "response"]);
    const i = et(r.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"]), o = Vn(new TextDecoder("utf-8", { fatal: !0 }).decode(Me(i.clientDataJSON, 1, $t))), a = t.purpose === zd ? cx(t) : dx(t), s = Me(i.authenticatorData, 37, $t);
    return (r.type !== "public-key" || r.rawId !== n || r.id !== dg(Me(n, 1, 1023)) || o.type !== "webauthn.get" || o.origin !== t.origin || o.challenge !== dg(a) || (s[32] & 5) !== 5 || !te(s.subarray(0, 32), se(Xn.encode(t.rpId)))) && F("rotation assertion binding mismatch"), Me(i.signature, 1, $t), i.userHandle !== null && Me(i.userHandle, 1, 64), r;
  } catch {
    throw new h("authorization_result_invalid", "invalid passkey rotation assertion");
  }
}
async function yx(e, t, n) {
  const r = e.daemonSignature;
  try {
    const i = await Yn(t, n);
    if (!i && !r) return null;
    if (i && r && nv({
      rootMetadata: WO(i),
      keyId: r.keyId,
      signature: r.value,
      message: LO + uh(e)
    })) return i;
  } catch {
  }
  throw new h("context_signature_invalid", "rotation daemon signature is invalid");
}
let ke = null, aa = 0;
function YO() {
  return aa;
}
function zs(e) {
  const t = e.pendingCandidate;
  t && (e.pendingCandidate = null, t.prfOutput.fill(0), t.prfSalt.fill(0));
}
function Ya(e, t) {
  e.madePasskey = !0;
  try {
    const n = q(t);
    if (n.length === 0 || e.rejectedCredentialIds.some((r) => te(r, n))) return;
    e.rejectedCredentialIds.push(n);
  } catch {
  }
}
function Qt(e, t, n = "authorization_cancelled") {
  const r = e.madePasskey || e.rejectedCredentialIds.length > 0 || e.pendingCandidate !== null;
  ke === e && (ke = null), clearTimeout(e.timer), e.activeCreateAttemptId = null, zs(e), e.oldVmk?.fill(0), e.oldVmk = null, e.authorizingPrfOutput?.fill(0), e.authorizingPrfOutput = null, e.oldPrfSalt?.fill(0), e.oldPrfSalt = null;
  for (const i of e.rejectedCredentialIds) i.fill(0);
  e.rejectedCredentialIds = [], e.controller.abort(
    n === "passkey_rotate_expired" ? new h("passkey_rotate_expired", t, !0, void 0, { madePasskey: r }) : new h(n, t, !0)
  );
}
function yh(e = "passkey rotation cancelled") {
  ++aa, ke && Qt(ke, e);
}
dl(() => yh("vault lifecycle reset"));
function Ho() {
  return ke !== null;
}
function ct(e, t = Date.now()) {
  if (ke !== e || e.controller.signal.aborted)
    throw new h("authorization_cancelled", "passkey rotation cancelled", !0);
  if (!Number.isFinite(t) || t >= e.expiresAtMs)
    throw Qt(e, "passkey rotation expired"), new h("context_expired", "passkey rotation expired", !0);
}
function wh(e, t, n = Date.now()) {
  if (ct(e, n), e.phase !== "creating" || e.activeCreateAttemptId !== t)
    throw new h("authorization_cancelled", "passkey creation attempt was superseded", !0);
}
function ro(e, t) {
  const n = ke;
  if (!n || n.rotationId !== e || n.phase !== "authorized")
    throw new h("rotation_session_invalid", "no matching authorized rotation", !0);
  return ct(n, t), n;
}
function gh(e) {
  return ro(e).controller.signal;
}
function yu(e, t = Date.now()) {
  const n = ro(e, t), r = (n.mode === "add" || n.mode === "replace" && n.oldCopyCount === 2) && n.oldPrfSalt ? J(n.oldPrfSalt) : void 0;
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
function Ec(e) {
  return !ke || ke.rotationId !== e ? !1 : ke.madePasskey || ke.rejectedCredentialIds.length > 0 || ke.pendingCandidate !== null;
}
function XO(e) {
  !ke || ke.rotationId !== e || (ke.madePasskey = !0);
}
function ji(e, t) {
  const n = Ir(() => ah(t)), r = e.oldVaultUserHandle;
  let i;
  if (r)
    try {
      i = q(r);
    } catch {
    }
  if (r && (r === t || te(Xn.encode(r), n)) || i && te(i, n) || e.oldUserId && te(q(e.oldUserId), n))
    throw new h("rotation_user_handle_reused", "replacement requires a distinct user handle");
}
function JO(e) {
  const t = oe(e, 1368, /^[A-Za-z0-9+/_-]+={0,2}$/);
  /[+/]/.test(t) && /[-_]/.test(t) && F("mixed excludeCredentials id alphabets");
  const n = q(t), r = t.replace(/-/g, "+").replace(/_/g, "/"), i = J(n);
  return (!n.length || n.length > 1023 || r !== i && r !== i.replace(/=+$/, "")) && F("invalid excludeCredentials id encoding"), n;
}
function Vc(e, t) {
  const n = ro(e.rotationId, t);
  n.mode === void 0 && (e.records !== void 0 || e.existingProviderId !== void 0) && F("legacy rotation does not accept records or existingProviderId"), n.mode !== "replace" && e.records !== void 0 && F("records are only accepted in replace mode"), n.existingProviderId !== null && e.existingProviderId !== void 0 && e.existingProviderId !== n.existingProviderId && F("existingProviderId mismatch between authorize and create"), (n.mode === "add" || n.mode === "replace" && n.oldCopyCount === 2) && n.oldVaultUserHandle || ji(n, e.vaultUserHandle);
  const i = e.authzRegistrationOptions, o = Object.hasOwn(i, "webauthn") ? Fi(i.webauthn) : i;
  if (ji(n, oe(Fi(o.user).id, 88)), n.mode === "add" || n.mode === "replace" && n.oldCopyCount === 2) {
    const a = o.excludeCredentials;
    (!Array.isArray(a) || a.length !== 1) && F("excludeCredentials must contain strictly the single surviving/existing credential");
    const s = Fi(a[0]);
    s.type !== "public-key" && F("excludeCredentials entry must have type public-key");
    const c = Ir(() => JO(s.id)), d = q(n.oldCredentialId);
    te(c, d) || F("excludeCredentials id must match the surviving/existing credential");
  } else if (n.mode === "replace" && n.oldCopyCount === 1) {
    const a = o.excludeCredentials;
    a !== void 0 && (!Array.isArray(a) || a.length !== 0) && F("1-key replace must not exclude existing credentials");
  }
}
function lg(e, t = Date.now()) {
  if (ke && ke.rotationId === e.rotationId && ke.phase === "creating")
    throw new Uo();
  const n = ro(e.rotationId, t);
  if (n.pendingCandidate && (Ya(n, n.pendingCandidate.credentialId), zs(n)), Vc(e, t), n.createAttemptCount >= kr)
    throw Qt(n, "passkey rotation max retries reached", "passkey_rotate_expired"), new h("passkey_rotate_retries_exhausted", "maximum passkey creation attempts reached");
  return n.phase = "creating", n.createAttemptCount += 1, n.lastAttemptId += 1, n.activeCreateAttemptId = n.lastAttemptId, {
    attemptId: n.lastAttemptId,
    retriesRemaining: kr - n.createAttemptCount,
    rejectedCredentialIds: n.rejectedCredentialIds.map((r) => new Uint8Array(r))
  };
}
function QO(e) {
  const t = e.now ?? Date.now(), n = ke;
  if (!n || n.rotationId !== e.rotationId || n.phase !== "creating" || n.activeCreateAttemptId !== e.attemptId)
    throw new h("rotation_session_invalid", "no matching in-progress rotation create attempt", !0);
  ct(n, t), e.code !== "passkey_same_store_blocked" && e.rejectedCredentialId && Ya(n, e.rejectedCredentialId);
  const r = n.madePasskey || n.rejectedCredentialIds.length > 0 || n.pendingCandidate !== null, i = Math.max(0, kr - n.createAttemptCount);
  return $o(e.code) && i > 0 ? (n.phase = "authorized", n.activeCreateAttemptId = null, {
    keptAlive: !0,
    attemptId: e.attemptId,
    retriesRemaining: i,
    rejectedCredentialIds: n.rejectedCredentialIds.map((o) => new Uint8Array(o)),
    restartRequired: !1,
    madePasskey: r
  }) : (Qt(
    n,
    $o(e.code) ? "passkey creation retry limit reached" : "passkey rotation create failed",
    $o(e.code) ? "passkey_rotate_expired" : "authorization_cancelled"
  ), {
    keptAlive: !1,
    attemptId: e.attemptId,
    retriesRemaining: 0,
    rejectedCredentialIds: [],
    restartRequired: !1,
    madePasskey: r
  });
}
function wx(e, t = Date.now()) {
  const n = ke;
  !n || n.rotationId !== e || (zs(n), n.lastAttemptId += 1, n.activeCreateAttemptId = null, n.phase === "creating" && (ct(n, t), n.phase = "authorized"));
}
async function eR(e) {
  if (e.expectedGeneration !== void 0 && e.expectedGeneration !== aa)
    throw new h("authorization_cancelled", "passkey rotation cancelled", !0);
  const t = e.now ?? Date.now(), { context: n, wrapMeta: r, existingProviderId: i } = ph(
    {
      context: e.context,
      wrapMeta: e.wrapMeta,
      ...e.existingProviderId !== void 0 ? { existingProviderId: e.existingProviderId } : {}
    },
    px(e.context),
    t
  ), o = De(Vn(r)), a = o.copies.length;
  let s, c = 0, d, l;
  if (n.mode === "replace" && a === 2) {
    const m = n.factors[0].credentialId, v = ax(r, m);
    s = v.meta, c = v.authorizingCopyIndex, d = v.authorizingCopy, l = v.discardedTargetCredentialId;
  } else
    s = o, d = ch(s.copies[0]).copy;
  const u = d.credential_id, f = hx(e.assertion, n, u), p = n.mode === "add" || n.mode === "replace" && a === 2, y = {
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
    expiresAtMs: Math.min(t + ex, Date.parse(n.expiresAt))
  }, w = new Uint8Array(e.prfOutput), g = ke;
  ++aa, ke = y, g && Qt(g, "rotation superseded");
  try {
    ct(y, e.now), y.timer = setTimeout(
      () => Qt(y, "passkey rotation expired", "passkey_rotate_expired"),
      y.expiresAtMs - (e.now ?? Date.now())
    );
    let m;
    if (a === 2) {
      const v = await al(r, {
        kind: "passkey",
        prfOutput: w,
        prfSalt: e.prfSalt,
        ...Gi(f)
      }), x = dh(o.copies[v.copyIndex]);
      if ((!x || x.credential_id !== u) && (v.vmk.fill(0), F("authenticated passkey copy does not match authorizing factor")), y.authorizingCopyIndex = v.copyIndex, y.authorizingCopy = { ...x }, y.authorizingCopyNonce = x.nonce, p && (y.oldPrfSalt?.fill(0), y.oldPrfSalt = q(x.prf_salt)), n.mode === "replace") {
        const b = ox(o.copies[1 - v.copyIndex]);
        y.discardedTargetCredentialId = b && !Yi(b, u) ? b : void 0;
      }
      m = v.vmk;
    } else
      m = await Ln(r, {
        kind: "passkey",
        prfOutput: w,
        prfSalt: e.prfSalt,
        ...Gi(f)
      });
    return y.oldVmk = m, ct(y, e.now), y.existingRootMeta = await yx(n, r, m), ct(y, e.now), y.phase = "authorized", { rotationId: n.rotationId, challengeId: n.challengeId, assertion: f };
  } catch (m) {
    throw Qt(y, "rotation authorization failed"), m;
  } finally {
    w.fill(0);
  }
}
async function gx(e, t, n, r, i, o) {
  if (r.protectedCount === 0)
    return e.length !== 0 && F("records must be empty when protectedCount is 0"), { rewrappedRecords: [], rewrappedDigest: tx };
  e.length < r.protectedCount && F("rotation records count is smaller than protectedCount");
  const a = [];
  for (const d of e) {
    const l = Nd(d.name, d.field), u = In(l, d.record_meta ?? void 0), f = await gE(
      { dek_nonce: d.dek_nonce, wrapped_dek: d.wrapped_dek },
      t,
      n,
      u
    );
    o ? o() : ct(r, i), a.push({
      record_key: d.record_key,
      name: d.name,
      field: d.field,
      dek_nonce: f.dek_nonce,
      wrapped_dek: f.wrapped_dek
    });
  }
  const s = sx(a), c = qO(s);
  return { rewrappedRecords: s, rewrappedDigest: c };
}
function tR(e, t) {
  const n = "credential" in e && e.credential ? e.credential : e;
  if (typeof n.rawId != "string" || !Yi(n.rawId, t))
    throw new h("authorization_result_invalid", "registration rawId does not match created credentialId");
  return KO(e);
}
async function mx(e) {
  const { session: t, attemptId: n, rotationId: r, serverNonce: i, vaultUserHandle: o, rpId: a, credentialId: s, prfOutput: c, prfSalt: d, provider: l, now: u } = e, f = () => wh(t, n, u), p = t.oldVmk;
  let y, w, g;
  try {
    if (t.mode === "add") {
      if (e.records !== void 0 && F("add mode does not accept records"), (!t.oldPrfSalt || !t.authorizingPrfOutput || t.oldCopyCount !== 1) && F("add session state is incomplete"), (d.length !== 32 || !te(d, t.oldPrfSalt)) && F("add passkey must use the existing shared prf_salt"), te(c, t.authorizingPrfOutput))
        throw new h("passkey_same_store", "second passkey returned identical PRF output");
      const R = { ...t.authorizingCopy }, M = q(R.nonce), W = await Na(
        p,
        { kind: "passkey", prfOutput: c, prfSalt: t.oldPrfSalt, credentialId: s },
        { forbiddenNonces: [M] }
      );
      f();
      const I = JSON.stringify({ v: 1, copies: [R, W] }), E = t.oldVaultUserHandle ?? o;
      t.oldVaultUserHandle || ji(t, E);
      let _ = ds(I, { rpId: a, vaultUserHandle: E });
      if (t.existingRootMeta) {
        const O = await Wo(p, t.existingRootMeta, _, {
          forbiddenNonces: t.oldRootMetaNonce ? [q(t.oldRootMetaNonce)] : void 0
        });
        f(), _ = qo(_, O);
        const U = await Yn(_, p);
        f(), re(U) !== re(t.existingRootMeta) && F("add metadata did not authenticate");
      }
      y = await Ln(_, {
        kind: "passkey",
        prfOutput: t.authorizingPrfOutput,
        prfSalt: t.oldPrfSalt,
        credentialId: R.credential_id
      }), f(), te(y, p) || F("existing copy VMK self-test failed"), y.fill(0), y = void 0, w = await Ln(_, {
        kind: "passkey",
        prfOutput: c,
        prfSalt: t.oldPrfSalt,
        credentialId: s
      }), f(), te(w, p) || F("new copy VMK self-test failed"), w.fill(0), w = void 0, vn(_) === vn(t.oldWrapMeta) && F("add rotation did not produce a new root");
      const A = await Md(p, { rotationId: r, serverNonce: i, newWrapMeta: _, mode: "add" });
      return f(), {
        rotationId: r,
        newWrapMeta: _,
        tag1: A,
        provider: l
      };
    }
    const m = e.records !== void 0 ? kl(e.records) : [];
    g = cs(), te(g, p) && (g.fill(0), g = cs()), te(g, p) && F("fresh VMK collided with old VMK");
    const v = t.oldCopyCount === 2;
    let x, b;
    if (v) {
      if ((!t.oldPrfSalt || !t.authorizingPrfOutput) && F("2-key replace session state is incomplete"), (d.length !== 32 || !te(d, t.oldPrfSalt)) && F("2-key replace must keep the existing shared prf_salt"), te(c, t.authorizingPrfOutput))
        throw new h("passkey_same_store", "replacement passkey returned identical PRF output to surviving passkey");
      const R = q(t.authorizingCopyNonce), M = await Na(
        g,
        {
          kind: "passkey",
          prfOutput: t.authorizingPrfOutput,
          prfSalt: t.oldPrfSalt,
          credentialId: t.oldCredentialId
        },
        { forbiddenNonces: [R] }
      );
      f();
      const W = q(M.nonce);
      te(W, R) && F("surviving copy nonce did not change during VMK renewal");
      const I = await Na(
        g,
        { kind: "passkey", prfOutput: c, prfSalt: t.oldPrfSalt, credentialId: s },
        { forbiddenNonces: [R, W] }
      );
      f(), x = JSON.stringify({ v: 1, copies: [M, I] }), b = t.oldVaultUserHandle ?? o, t.oldVaultUserHandle || ji(t, b);
    } else {
      ji(t, o);
      const R = q(t.authorizingCopy.prf_salt);
      (d.length !== 32 || te(d, R)) && F("1-key replace requires a fresh 32-byte prf_salt"), x = await ap(g, [{ kind: "passkey", prfOutput: c, prfSalt: d, credentialId: s }]), f(), b = o;
    }
    let k = ds(x, { rpId: a, vaultUserHandle: b });
    if (t.existingRootMeta) {
      const R = await Wo(g, t.existingRootMeta, k, {
        forbiddenNonces: t.oldRootMetaNonce ? [q(t.oldRootMetaNonce)] : void 0
      });
      f(), k = qo(k, R);
      const M = await Yn(k, g);
      f(), re(M) !== re(t.existingRootMeta) && F("replacement metadata did not authenticate");
    }
    v && (y = await Ln(k, {
      kind: "passkey",
      prfOutput: t.authorizingPrfOutput,
      prfSalt: t.oldPrfSalt,
      credentialId: t.oldCredentialId
    }), f(), te(y, g) || F("surviving copy VMK_new self-test failed"), y.fill(0), y = void 0), w = await Ln(k, {
      kind: "passkey",
      prfOutput: c,
      prfSalt: v ? t.oldPrfSalt : d,
      credentialId: s
    }), f(), te(w, g) || F("new copy VMK_new self-test failed"), w.fill(0), w = void 0, vn(k) === vn(t.oldWrapMeta) && F("replace rotation did not produce a new root");
    const { rewrappedRecords: K, rewrappedDigest: $ } = await gx(
      m,
      p,
      g,
      t,
      u,
      f
    ), H = await Md(g, {
      rotationId: r,
      serverNonce: i,
      newWrapMeta: k,
      mode: "replace",
      rewrappedDigest: $
    });
    return f(), {
      rotationId: r,
      newWrapMeta: k,
      rewrappedRecords: K,
      rewrappedDigest: $,
      tag1: H,
      provider: l
    };
  } finally {
    g?.fill(0), y?.fill(0), w?.fill(0);
  }
}
async function ug(e) {
  const { rotationId: t, serverNonce: n, vaultUserHandle: r, rpId: i, prfOutput: o, prfSalt: a, now: s } = e, c = e.claimedAttemptId === void 0 && ke?.phase === "authorized" ? ke : null;
  let d = null, l = 0, u = !1, f = !1, p;
  try {
    if (e.claimedAttemptId !== void 0) {
      const k = ke;
      if (!k || k.rotationId !== t || k.phase !== "creating" || k.activeCreateAttemptId !== e.claimedAttemptId)
        throw new h("rotation_session_invalid", "no matching in-progress rotation create attempt", !0);
      ct(k, s), d = k, l = e.claimedAttemptId;
    } else {
      if (ke && ke.rotationId === t && ke.phase === "creating")
        throw new Uo();
      const k = ro(t, s);
      if (k.pendingCandidate && (Ya(k, k.pendingCandidate.credentialId), zs(k)), k.createAttemptCount >= kr)
        throw Qt(k, "passkey rotation max retries reached"), new h("passkey_rotate_retries_exhausted", "maximum passkey creation attempts reached");
      k.phase = "creating", k.createAttemptCount += 1, k.lastAttemptId += 1, k.activeCreateAttemptId = k.lastAttemptId, d = k, l = k.lastAttemptId;
    }
    const y = () => wh(d, l, s), w = d.oldVmk;
    oe(n, 128, Di);
    const g = e.createdCredential.credentialId;
    Ir(() => Me(g, 1, 1023)), i !== d.rpId && F("replacement RP mismatch"), (Yi(d.oldCredentialId, g) || d.discardedTargetCredentialId !== void 0 && Yi(d.discardedTargetCredentialId, g)) && F("replacement credential matches an existing credential"), d.existingProviderId !== null && e.existingProviderId !== void 0 && e.existingProviderId !== d.existingProviderId && F("existingProviderId mismatch between authorize and create");
    const m = e.existingProviderId ?? d.existingProviderId;
    if (d.mode === void 0) {
      (e.records !== void 0 || e.existingProviderId !== void 0) && F("legacy rotation does not accept records or existingProviderId"), ji(d, r);
      const k = d.existingRootMeta, K = { kind: "passkey", prfOutput: o, prfSalt: a, credentialId: g }, $ = await ap(w, [K]);
      y();
      let H = ds($, { rpId: i, vaultUserHandle: r });
      if (k) {
        const M = await Wo(w, k, H, {
          forbiddenNonces: d.oldRootMetaNonce ? [q(d.oldRootMetaNonce)] : void 0
        });
        y(), H = qo(H, M);
        const W = await Yn(H, w);
        y(), re(W) !== re(k) && F("replacement metadata did not authenticate");
      }
      p = await Ln(H, K), y(), te(p, w) || F("replacement VMK did not authenticate"), p.fill(0), p = void 0;
      const R = await Md(w, { rotationId: t, serverNonce: n, newWrapMeta: H });
      return y(), { rotationId: t, newWrapMeta: H, tag1: R };
    }
    if (!e.createdRegistration)
      throw new h("authorization_result_invalid", "createdRegistration is required for explicit passkey rotation");
    const v = d.mode === "add" || d.mode === "replace" && d.oldCopyCount === 2;
    d.mode === "add" ? (e.records !== void 0 && F("add mode does not accept records"), (!d.oldPrfSalt || !d.authorizingPrfOutput || d.oldCopyCount !== 1) && F("add session state is incomplete"), (a.length !== 32 || !te(a, d.oldPrfSalt)) && F("add passkey must use the existing shared prf_salt")) : v && ((!d.oldPrfSalt || !d.authorizingPrfOutput) && F("2-key replace session state is incomplete"), (a.length !== 32 || !te(a, d.oldPrfSalt)) && F("2-key replace must keep the existing shared prf_salt"));
    const x = tR(e.createdRegistration, g);
    let b = x;
    if (v) {
      if (te(o, d.authorizingPrfOutput))
        throw Ya(d, g), d.createAttemptCount < kr && (d.phase = "authorized", d.activeCreateAttemptId = null, u = !0), new h("passkey_same_store", "second passkey returned identical PRF output");
      try {
        b = $O(m, x, {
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
          ...e.records !== void 0 ? { records: kl(e.records) } : {},
          provider: x
        }, d.phase = "authorized", d.activeCreateAttemptId = null, u = !0, f = !0, new nx(l)) : (k instanceof h && (k.code === "passkey_same_store_apple" || k.code === "passkey_same_store") && (Ya(d, g), d.createAttemptCount < kr && (d.phase = "authorized", d.activeCreateAttemptId = null, u = !0)), k);
      }
    }
    return await mx({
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
      provider: b,
      now: s
    });
  } finally {
    d !== null && d.activeCreateAttemptId === l && !u ? Qt(d, "rotation creation finished") : d === null && c && !u && Qt(c, "rotation creation finished"), p?.fill(0), f || o.fill(0);
  }
}
async function nR(e) {
  const t = e.now ?? Date.now();
  if (ke && ke.rotationId === e.rotationId && ke.phase === "creating")
    throw new Uo();
  const n = ro(e.rotationId, t), r = n.pendingCandidate;
  if (!r || r.attemptId !== e.attemptId)
    return null;
  n.pendingCandidate = null, n.phase = "creating", n.lastAttemptId += 1;
  const i = n.lastAttemptId;
  n.activeCreateAttemptId = i;
  try {
    return wh(n, i, t), (Yi(n.oldCredentialId, r.credentialId) || n.discardedTargetCredentialId !== void 0 && Yi(n.discardedTargetCredentialId, r.credentialId)) && F("replacement credential matches an existing credential"), {
      ...await mx({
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
async function rR(e) {
  const t = ke?.phase === "authorized" ? ke : null;
  let n, r, i;
  try {
    const o = fx({
      rotationId: e.rotationId,
      records: e.records,
      ...e.sampleRecord !== void 0 ? { sampleRecord: e.sampleRecord } : {},
      ...e.vaultUserHandle !== void 0 ? { vaultUserHandle: e.vaultUserHandle } : {}
    }), a = ro(o.rotationId, e.now);
    if (zs(a), a.mode !== "replace" || a.oldCopyCount !== 2 || !a.authorizingPrfOutput || !a.oldPrfSalt)
      throw new h("rotation_session_invalid", "revoke requires an authorized 2-key replace session");
    a.phase = "revoking";
    const s = a.oldVmk;
    a.protectedCount === 0 ? o.sampleRecord !== void 0 && o.sampleRecord !== null && F("sampleRecord must be null when protectedCount is 0") : o.sampleRecord || F("sampleRecord is required for revoke self-test when protectedCount > 0"), n = cs(), te(n, s) && (n.fill(0), n = cs()), te(n, s) && F("fresh VMK collided with old VMK");
    const c = q(a.authorizingCopyNonce), d = await Na(
      n,
      {
        kind: "passkey",
        prfOutput: a.authorizingPrfOutput,
        prfSalt: a.oldPrfSalt,
        credentialId: a.oldCredentialId
      },
      { forbiddenNonces: [c] }
    );
    ct(a, e.now), te(q(d.nonce), c) && F("surviving copy nonce did not change during revoke VMK renewal");
    const l = JSON.stringify({ v: 1, copies: [d] }), u = a.oldVaultUserHandle ?? o.vaultUserHandle;
    let f = u ? ds(l, { rpId: a.rpId, vaultUserHandle: u }) : JSON.stringify({ ...De(l), rp_id: a.rpId });
    const p = a.oldRootMetaNonce ? q(a.oldRootMetaNonce) : void 0;
    let y, w;
    if (a.existingRootMeta) {
      y = await Wo(n, a.existingRootMeta, f, {
        forbiddenNonces: p ? [p] : void 0
      }), ct(a, e.now), f = qo(f, y);
      const x = await Yn(f, n);
      ct(a, e.now), re(x) !== re(a.existingRootMeta) && F("revoke metadata did not authenticate");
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
      w = await Wo(s, a.existingRootMeta, b, {
        forbiddenNonces: k
      }), ct(a, e.now);
      const K = qo(JSON.stringify(b), w);
      r = await Ln(K, {
        kind: "passkey",
        prfOutput: a.authorizingPrfOutput,
        prfSalt: a.oldPrfSalt,
        credentialId: a.oldCredentialId
      }), ct(a, e.now), te(r, s) || F("revoke rollback survivor copy did not unwrap old VMK");
      const $ = await Yn(K, r);
      r.fill(0), r = void 0, ct(a, e.now), re($) !== re(a.existingRootMeta) && F("revoke rollback metadata did not authenticate");
    }
    r = await Ln(f, {
      kind: "passkey",
      prfOutput: a.authorizingPrfOutput,
      prfSalt: a.oldPrfSalt,
      credentialId: a.oldCredentialId
    }), ct(a, e.now), te(r, n) || F("surviving copy revoke VMK_new self-test failed"), r.fill(0), r = void 0, vn(f) === vn(a.oldWrapMeta) && F("revoke did not produce a new root");
    const { rewrappedRecords: g, rewrappedDigest: m } = await gx(
      o.records,
      s,
      n,
      a,
      e.now
    );
    if (a.protectedCount > 0 && o.sampleRecord) {
      const x = o.sampleRecord, b = Ct(x);
      vn(b.vmkWrapMeta) !== vn(a.oldWrapMeta) && F("revoke sampleRecord does not match old root");
      let k;
      x.record_key !== void 0 ? k = o.records.find((H) => H.record_key === x.record_key) : k = o.records.find(
        (H) => Nd(H.name, H.field) === x.name && H.dek_nonce === b.sealed.dek_nonce && H.wrapped_dek === b.sealed.wrapped_dek
      ), k || F("revoke sampleRecord does not match any rewrapped record"), (k.dek_nonce !== b.sealed.dek_nonce || k.wrapped_dek !== b.sealed.wrapped_dek || Nd(k.name, k.field) !== x.name) && F("revoke sampleRecord metadata mismatch");
      const K = g.find((H) => H.record_key === k.record_key);
      K || F("revoke rewrapped record missing for sampleRecord");
      const $ = In(x.name, b.recordMetadata);
      i = await Yt(
        {
          ciphertext: x.ciphertext,
          nonce: x.nonce,
          dek_nonce: K.dek_nonce,
          wrapped_dek: K.wrapped_dek
        },
        n,
        $
      ), ct(a, e.now), i.fill(0), i = void 0;
    }
    const { rollbackClearCommitment: v } = await yE(n, f);
    return ct(a, e.now), {
      rotation_id: a.rotationId,
      new_wrap_meta: f,
      rewrapped_records: g,
      rewrapped_digest: m,
      rollback_clear_commitment: v,
      ...w ? { rollback_root_meta: w } : {}
    };
  } finally {
    t && Qt(t, "rotation revoke finished"), i?.fill(0), r?.fill(0), n?.fill(0);
  }
}
async function iR(e) {
  if (Ho())
    throw new h("rotation_fresh_sandbox_required", "verify in a fresh sandbox");
  const t = aa, { context: n, stagedNewWrapMeta: r, sampleRecord: i } = hh({
    context: e.context,
    stagedNewWrapMeta: e.stagedNewWrapMeta,
    sampleRecord: e.sampleRecord
  }, px(e.context), e.now), o = hx(e.assertion, n, n.factor.credentialId), a = () => {
    if (t !== aa) throw new h("authorization_cancelled", "rotation verification cancelled", !0);
    fh(Date.parse(n.expiresAt), e.now);
  }, s = new Uint8Array(e.prfOutput);
  let c, d;
  try {
    if (c = await Ln(r, { kind: "passkey", prfOutput: s, prfSalt: e.prfSalt, ...Gi(o) }), a(), await yx(n, r, c), a(), i !== null) {
      const g = Ct(i), m = In(i.name, g.recordMetadata);
      if (n.mode === "replace") {
        d = await Yt(g.sealed, c, m);
        try {
          a();
        } finally {
          d.fill(0), d = void 0;
        }
      } else {
        const v = await dp(g.sealed, c, m);
        try {
          a();
        } finally {
          v.fill(0);
        }
      }
    }
    const { rotationId: l, challengeId: u, serverNonce: f, mode: p, rewrappedDigest: y } = n, w = await Md(c, {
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
function Wc(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new h("invalid_payload", "reveal material must be an object");
  return e;
}
function Ic(e) {
  if (typeof e != "string" || e.length === 0) throw new h("invalid_payload", "reveal material requires nonempty strings");
  return e;
}
function Dd(e) {
  return e && typeof e == "object" && (Object.values(e).forEach(Dd), Object.freeze(e)), e;
}
function oR(e) {
  const t = { ciphertext: e.ciphertext, nonce: e.nonce, wrap_meta: e.wrap_meta };
  return on(t), Y(se(new TextEncoder().encode(re(t))));
}
function bx(e) {
  Pp({ context: e.context, expectedPurpose: "reveal", secret: { name: e.material.name, kind: "static" } });
  const t = e.context.release, n = t?.envelopeHash;
  if (!t || t.name !== e.material.name || !n || typeof n != "object" || Array.isArray(n))
    throw new h("invalid_reveal_binding", "reveal approval does not bind this envelope");
  const r = n;
  if (Object.keys(r).length !== 2 || r.alg !== "sha256" || typeof r.digest != "string" || !/^[0-9a-f]{64}$/.test(r.digest) || r.digest !== oR(e.material.envelope))
    throw new h("invalid_reveal_binding", "reveal approval does not bind this envelope");
}
const aR = /* @__PURE__ */ new Set(["material", "context", "fieldType"]), sR = /* @__PURE__ */ new Set(["name", "envelope", "kind"]), cR = /* @__PURE__ */ new Set(["ciphertext", "nonce", "wrap_meta"]);
function wu(e, t, n) {
  for (const r of Object.keys(e))
    if (!t.has(r)) throw new h("invalid_payload", `${n} has unknown fields`);
}
function dR(e) {
  on(e);
  const t = Wc(structuredClone(e));
  wu(t, aR, "reveal request");
  const n = Wc(t.material);
  if (wu(n, sR, "reveal material"), n.kind !== void 0 && n.kind !== null && n.kind !== "static")
    throw new h("invalid_payload", "reveal material kind must be static");
  const r = Wc(n.envelope);
  wu(r, cR, "reveal envelope");
  let i;
  if (t.fieldType !== void 0) {
    if (t.fieldType !== "secret" && t.fieldType !== "totp")
      throw new h("invalid_payload", "reveal fieldType must be secret or totp");
    i = t.fieldType;
  }
  const o = Dd({
    material: { name: Ic(n.name), envelope: {
      ciphertext: Ic(r.ciphertext),
      nonce: Ic(r.nonce),
      wrap_meta: Ic(r.wrap_meta)
    } },
    context: Ip(t.context),
    ...i !== void 0 ? { fieldType: i } : {}
  });
  return bx(o), o;
}
const bf = 128, lR = /^[A-Za-z_][A-Za-z0-9_]*$/, vx = /^[a-z][a-z0-9_]{0,63}$/;
function uR(e) {
  const t = e.indexOf("."), n = t < 0 ? e : e.slice(0, t), r = t < 0 ? null : e.slice(t + 1);
  if (!lR.test(n) || r !== null && !vx.test(r))
    throw new h("invalid_payload", "reveal record name is invalid");
  return { secret: n, field: r };
}
function fR(e) {
  on(e);
  const t = Wc(e), n = !Object.hasOwn(t, "items");
  if (!n) {
    for (const c of Object.keys(t))
      if (c !== "items" && c !== "defaultFieldLabel") throw new h("invalid_payload", "reveal request has unknown fields");
  }
  const r = n ? [t] : t.items;
  if (!Array.isArray(r) || r.length < 1 || r.length > bf)
    throw new h("invalid_payload", `reveal items must hold 1 to ${bf} fields`);
  const i = n ? void 0 : t.defaultFieldLabel;
  if (i !== void 0 && (typeof i != "string" || !vx.test(i)))
    throw new h("invalid_payload", "reveal defaultFieldLabel is invalid");
  const o = /* @__PURE__ */ new Set();
  let a;
  const s = r.map((c) => {
    const d = dR(c), l = uR(d.material.name);
    if (a !== void 0 && l.secret !== a) throw new h("invalid_payload", "reveal items must belong to one secret");
    if (o.has(d.material.name)) throw new h("invalid_payload", "reveal items must be distinct fields");
    return a = l.secret, o.add(d.material.name), Dd({ ...d, field: l.field });
  });
  return Dd({ secret: a, items: s, ...i !== void 0 ? { defaultFieldLabel: i } : {} });
}
const fg = 30, pg = 6, hg = 300, pR = 512, hR = 4096;
function yR(e) {
  const t = e.trim().toUpperCase();
  if (t === "SHA1" || t === "SHA-1") return "SHA-1";
  if (t === "SHA256" || t === "SHA-256") return "SHA-256";
  if (t === "SHA512" || t === "SHA-512") return "SHA-512";
  throw new Error("unsupported TOTP algorithm");
}
function wR(e) {
  return e >= 65 && e <= 90 ? e - 65 : e >= 97 && e <= 122 ? e - 97 : e >= 50 && e <= 55 ? e - 50 + 26 : -1;
}
function yg(e) {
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
      const u = wR(l);
      if (u < 0) throw new Error("invalid Base32 character in TOTP secret");
      t.push(u);
    }
    if (t.length === 0) throw new Error("TOTP Base32 secret is empty");
    const r = t.length % 8;
    if (r === 1 || r === 3 || r === 6) throw new Error("invalid Base32 length");
    const i = Math.floor(t.length * 5 / 8);
    if (i === 0) throw new Error("TOTP Base32 secret decoded to zero bytes");
    if (i > pR) throw new Error("TOTP secret exceeds maximum length");
    const o = new Uint8Array(i);
    let a = 0, s = 0, c = 0;
    for (let d = 0; d < t.length; d += 1)
      s = s << 5 | t[d], c += 5, c >= 8 && (c -= 8, o[a++] = s >>> c & 255);
    return o.subarray(0, a);
  } finally {
    t.fill(0);
  }
}
function gR(e) {
  if (e.length > hR) throw new Error("TOTP seed input exceeds maximum length");
  const t = e.trim();
  if (!t) throw new Error("TOTP seed input is empty");
  if (t.slice(0, 10).toLowerCase() === "otpauth://") {
    const n = t.slice(10), r = n.indexOf("?");
    if (r < 0) throw new Error("otpauth URI is missing query parameters");
    if (n.slice(0, r).split("/")[0]?.toLowerCase() !== "totp") throw new Error("only otpauth://totp URIs are supported");
    const o = n.indexOf("#", r + 1), a = o >= 0 ? n.slice(r + 1, o) : n.slice(r + 1), s = new URLSearchParams(a), c = s.get("secret");
    if (!c) throw new Error("otpauth URI is missing secret parameter");
    const d = s.get("algorithm"), l = d && d.trim() ? yR(d) : "SHA-1", u = s.get("digits");
    let f = pg;
    if (u !== null && u.trim() !== "") {
      const w = Number(u.trim());
      if (w !== 6 && w !== 8) throw new Error("TOTP digits must be 6 or 8");
      f = w;
    }
    const p = s.get("period");
    let y = fg;
    if (p !== null && p.trim() !== "") {
      const w = Number(p.trim());
      if (!Number.isInteger(w) || w < 1 || w > hg)
        throw new Error(`TOTP period must be between 1 and ${hg} seconds`);
      y = w;
    }
    return {
      secret: yg(c),
      algorithm: l,
      digits: f,
      period: y
    };
  }
  return {
    secret: yg(t),
    algorithm: "SHA-1",
    digits: pg,
    period: fg
  };
}
function mR(e) {
  e?.secret.fill(0);
}
function bR(e) {
  const t = Math.floor(e.length / 2);
  return t > 0 ? `${e.slice(0, t)} ${e.slice(t)}` : e;
}
async function gu(e, t) {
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
const vR = "••••••••";
function Pc(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function kR(e) {
  return xt(async (t) => {
    const n = [], r = [], i = [];
    try {
      if (t.aborted) throw Pc(t);
      if (e.abortSignal?.aborted) throw Pc(e.abortSignal);
      const o = e.rows.length === 1, a = e.rows.length > 0 && e.rows.every((v) => v.fieldType === "totp"), s = fn(
        a ? "plaintext.totpTitle" : "plaintext.title",
        Ce(e.name),
        a ? "plaintext.totpBody" : "plaintext.body"
      ), c = document.createElement("div");
      c.className = "secret-rows";
      const d = Td();
      d.classList.add("secret-status"), d.setAttribute("role", "status");
      const l = (v) => {
        if (v === null) {
          d.textContent = "";
          return;
        }
        ne(d, v);
      }, u = e.clipboard ?? ((v) => navigator.clipboard.writeText(v)), f = [];
      let p = !1, y = !1;
      const w = /* @__PURE__ */ new Set(), g = (v) => new TextDecoder().decode(v.value);
      for (const v of e.rows) {
        const x = document.createElement("div");
        x.className = "secret-row";
        const b = v.label ?? Q("plaintext.valueLabel"), k = document.createElement("span");
        k.className = "secret-row-label", k.textContent = b;
        const K = document.createElement("div");
        if (K.className = "secret-row-actions", v.fieldType === "totp") {
          const I = document.createElement("div");
          I.className = "secret-row-totp";
          let E = null;
          try {
            E = gR(g(v)), n.push(E);
          } catch {
            E = null;
          } finally {
            v.value.fill(0);
          }
          const _ = vt("plaintext.copy");
          if (_.classList.add("secondary", "secret-row-button"), _.setAttribute("aria-label", Q("plaintext.copyRow", { label: b })), E) {
            const A = E, O = document.createElement("span");
            O.className = "secret-row-totp-code";
            const U = document.createElement("span");
            U.className = "secret-row-totp-timer", I.append(O, U);
            let C = null, S = null, P = null, T = null, B = "", z = -1;
            i.push(() => {
              C = null, S = null, P = null, T = null;
            });
            const L = (N) => {
              const V = Math.floor(N / A.period);
              return C && C.counter === V && N < C.expiresAtUnix ? C : S && S.counter === V && N < S.expiresAtUnix ? (C = S, S = null, C) : null;
            }, D = (N, V) => {
              if (p) return;
              N.code !== B && (B = N.code, O.textContent = bR(N.code));
              const Z = Math.max(1, N.expiresAtUnix - V);
              Z !== z && (z = Z, U.textContent = Q("plaintext.totpCountdown", { seconds: Z }), Z <= 5 ? U.classList.add("secret-row-totp-timer-urgent") : U.classList.remove("secret-row-totp-timer-urgent"));
              const ae = N.counter + 1;
              !S && T !== ae && (T = ae, gu(A, N.expiresAtUnix).then(
                (ce) => {
                  p || (S = { counter: ae, code: ce.code, expiresAtUnix: ce.expiresAtUnix });
                },
                () => {
                  T === ae && (T = null);
                }
              ));
            }, G = () => {
              if (p) return;
              const N = Math.floor(Date.now() / 1e3), V = L(N);
              if (V) {
                D(V, N);
                return;
              }
              const Z = Math.floor(N / A.period);
              P !== Z && (P = Z, gu(A, N).then((ae) => {
                p || (C = { counter: Z, code: ae.code, expiresAtUnix: ae.expiresAtUnix }, S = null, T = null, D(C, Math.floor(Date.now() / 1e3)));
              }, () => {
                p || (P === Z && (P = null), O.textContent = "", U.textContent = Q("plaintext.totpInvalid"));
              }));
            };
            G(), r.push(setInterval(G, 500));
            let j = !v.prepareCopy;
            f.push({ node: _, reset: () => {
              ne(_, "plaintext.copy"), _.setAttribute("aria-label", Q("plaintext.copyRow", { label: b }));
            } }), _.addEventListener("click", () => {
              if (p || y) return;
              y = !0, _.disabled = !0;
              const N = new AbortController();
              w.add(N);
              const V = () => {
                if (!(N.signal.aborted || p)) {
                  v.prepareCopy && (j = !1);
                  for (const ae of f) ae.reset();
                  ne(_, "plaintext.copied"), _.setAttribute("aria-label", Q("plaintext.copiedRow", { label: b })), l(null);
                }
              };
              let Z;
              if (v.prepareCopy && !j)
                Z = v.prepareCopy(N.signal).then(() => {
                  N.signal.aborted || p || (j = !0, l(o ? "plaintext.copyReady" : Fe("plaintext.copyReadyRow", { label: b })));
                });
              else {
                const ae = L(Math.floor(Date.now() / 1e3));
                ae ? Z = u(ae.code).then(V) : Z = gu(A, Math.floor(Date.now() / 1e3)).then((ce) => {
                  if (!(N.signal.aborted || p))
                    return u(ce.code);
                }).then(V);
              }
              Z.then(
                () => {
                },
                () => {
                  !N.signal.aborted && !p && l("plaintext.copyFailed");
                }
              ).finally(() => {
                w.delete(N), y = !1, p || (_.disabled = !1);
              });
            });
          } else {
            const A = document.createElement("span");
            A.className = "secret-row-totp-invalid", A.textContent = Q("plaintext.totpInvalid"), I.append(A), _.disabled = !0;
          }
          K.append(_), x.append(k, I, K), c.append(x);
          continue;
        }
        const $ = document.createElement("pre");
        $.className = "secret-row-value plaintext";
        let H = o;
        const R = () => {
          if ($.textContent = "", H) {
            $.textContent = g(v), $.classList.remove("secret-row-hidden");
            return;
          }
          const I = document.createElement("span");
          I.setAttribute("aria-hidden", "true"), I.textContent = vR;
          const E = document.createElement("span");
          E.className = "secret-row-spoken", E.textContent = Q("plaintext.hiddenValue"), $.append(I, E), $.classList.add("secret-row-hidden");
        };
        if (R(), !o) {
          const I = vt("plaintext.show");
          I.classList.add("secondary", "secret-row-button"), I.setAttribute("aria-label", Q("plaintext.showRow", { label: b })), I.addEventListener("click", () => {
            p || (H = !H, R(), ne(I, H ? "plaintext.hide" : "plaintext.show"), I.setAttribute("aria-label", Q(H ? "plaintext.hideRow" : "plaintext.showRow", { label: b })));
          }), K.append(I);
        }
        const M = vt("plaintext.copy");
        M.classList.add("secondary", "secret-row-button"), M.setAttribute("aria-label", Q("plaintext.copyRow", { label: b }));
        let W = !v.prepareCopy;
        f.push({ node: M, reset: () => {
          ne(M, "plaintext.copy"), M.setAttribute("aria-label", Q("plaintext.copyRow", { label: b }));
        } }), M.addEventListener("click", () => {
          if (p || y) return;
          y = !0, M.disabled = !0;
          const I = new AbortController();
          w.add(I), (v.prepareCopy && !W ? v.prepareCopy(I.signal).then(() => {
            I.signal.aborted || p || (W = !0, l(o ? "plaintext.copyReady" : Fe("plaintext.copyReadyRow", { label: b })));
          }) : u(g(v)).then(() => {
            if (!(I.signal.aborted || p)) {
              v.prepareCopy && (W = !1);
              for (const _ of f) _.reset();
              ne(M, "plaintext.copied"), M.setAttribute("aria-label", Q("plaintext.copiedRow", { label: b })), l(null);
            }
          })).then(
            () => {
            },
            () => {
              !I.signal.aborted && !p && l("plaintext.copyFailed");
            }
          ).finally(() => {
            w.delete(I), y = !1, p || (M.disabled = !1);
          });
        }), K.append(M), x.append(k, $, K), c.append(x);
      }
      const m = vt("common.done");
      fe(s.card, c), fe(s.card, d), fe(s.card, m), await new Promise((v, x) => {
        const b = ($) => {
          if (!p) {
            p = !0;
            for (const H of w) H.abort(new Error("operation-superseded"));
            t.removeEventListener("abort", k), e.abortSignal?.removeEventListener("abort", K), $();
          }
        }, k = () => b(() => x(Pc(t))), K = () => b(() => x(Pc(e.abortSignal)));
        t.addEventListener("abort", k, { once: !0 }), e.abortSignal?.addEventListener("abort", K, { once: !0 }), m.addEventListener("click", () => b(v), { once: !0 });
      });
    } finally {
      for (const o of r) clearInterval(o);
      for (const o of i) o();
      for (const o of n) mR(o);
      for (const o of e.rows) o.value.fill(0);
      hl();
    }
  });
}
function kx(e) {
  const t = fd(e);
  if (t.v !== 1 || !Array.isArray(t.copies) || t.copies.length === 0 || ["record_meta", "dek_nonce", "wrapped_dek"].some((n) => Object.hasOwn(t, n)) || t.scheme !== void 0 && t.scheme !== "machine-aesgcm-v1") throw new Error("protected HD requires an existing base/root wrap");
  for (const n of t.copies) {
    const r = kn(n);
    if (r.kind !== "passkey" || r.kdf !== "webauthn-prf-hkdf-sha256" || r.credential_id !== void 0 && (typeof r.credential_id != "string" || r.credential_id.length === 0)) throw new Error("invalid protected HD passkey copy");
    Ri(r.prf_salt, [32]), Ri(r.nonce, [12]), Ri(r.wrapped, [48]);
  }
  return e;
}
function wg(e) {
  const t = fd(e);
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return re(t);
}
function xx(e, t, n) {
  const r = kn(e);
  Mn(r, ["envelope", "accounts", "expectedAccount0"]);
  const i = kn(r.envelope);
  if (Mn(i, ["ciphertext", "nonce", "wrap_meta"]), typeof i.ciphertext != "string" || typeof i.nonce != "string" || typeof i.wrap_meta != "string") throw new Error("invalid protected HD envelope");
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(t)) throw new Error("invalid protected HD name");
  const o = i, a = Ct(o);
  if (a.recordMetadata?.kind !== "hd-seed" || wg(o.wrap_meta) !== wg(n)) throw new Error("protected HD result root mismatch");
  const s = Qi({ kind: "hd-seed", profile: jo, accounts: r.accounts });
  if (re(s) !== re(a.recordMetadata)) throw new Error("protected HD result table mismatch");
  const c = kn(r.expectedAccount0);
  Mn(c, ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"]);
  const d = tl(s.accounts[0]);
  if (re(c) !== re(d)) throw new Error("protected HD result account0 mismatch");
  return { envelope: { ...o }, accounts: s.accounts, expectedAccount0: d };
}
async function xR(e) {
  e.assertCurrent(), kx(e.wrapMeta);
  const t = Db(e.words, e.passphrase);
  let n, r, i;
  try {
    const o = ns(t.seed);
    e.assertCurrent();
    const a = { kind: "hd-seed", profile: jo, accounts: o }, s = In(e.name, a);
    n = FA(t);
    const c = await Li(n, e.vmk, s);
    e.assertCurrent();
    const l = { envelope: zi(c, e.wrapMeta, s), accounts: o, expectedAccount0: tl(o[0]) };
    r = await Yt(c, e.vmk, s), e.assertCurrent(), i = zb(r);
    const u = (p, y) => p.length === y.length && p.every((w, g) => w === y[g]);
    if (!u(i.entropy, t.entropy) || !u(i.seed, t.seed) || i.passphraseRequired !== t.passphraseRequired || re(ns(i.seed)) !== re(o)) throw new Error("protected HD creation reopen mismatch");
    const f = xx(l, e.name, e.wrapMeta);
    return e.assertCurrent(), f;
  } finally {
    n?.fill(0), r?.fill(0), Hu(i), Hu(t);
  }
}
const Sx = 21e5;
function _x(e) {
  try {
    const t = kn(e);
    if (Mn(t, ["name", "mode", "wrapMeta"]), typeof t.name != "string" || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(t.name) || t.mode !== "create" && t.mode !== "import") throw new Error("invalid protected HD name/mode");
    return { name: t.name, mode: t.mode, wrapMeta: kx(t.wrapMeta) };
  } catch {
    throw new h("invalid_payload", "sealHdWallet requires only name, create/import mode and an existing base root");
  }
}
function Xi(e) {
  const t = e.deadlineAt - Date.now();
  if (!Number.isSafeInteger(e.deadlineAt) || t <= 0 || t > Sx) throw new h("authorization_window_timeout", "protected HD window expired", !0);
  return t;
}
function SR(e) {
  const t = kn(e);
  if (Mn(t, ["kind", "name", "mode", "wrapMeta", "deadlineAt"]), t.kind !== "protected-hd-wallet" || typeof t.deadlineAt != "number") throw new h("invalid_payload", "invalid protected HD window request");
  const r = { ..._x({ name: t.name, mode: t.mode, wrapMeta: t.wrapMeta }), kind: "protected-hd-wallet", deadlineAt: t.deadlineAt };
  return Xi(r), Object.freeze(r);
}
function Fd(e, t) {
  try {
    const n = kn(e);
    if (Mn(n, ["kind", "envelope", "accounts", "expectedAccount0"]), n.kind !== "sealed-hd-wallet") throw new Error("invalid result kind");
    return Xi(t), { kind: "sealed-hd-wallet", ...xx({ envelope: n.envelope, accounts: n.accounts, expectedAccount0: n.expectedAccount0 }, t.name, t.wrapMeta) };
  } catch (n) {
    throw n instanceof h ? n : new h("authorization_result_invalid", "protected HD result is invalid");
  }
}
async function _R(e, t, n) {
  const r = new AbortController(), i = () => t.reason instanceof Error ? t.reason : new h("authorization_cancelled", "protected HD operation cancelled", !0), o = () => r.abort(i());
  t.addEventListener("abort", o, { once: !0 }), t.aborted && o();
  const a = () => {
    if (r.signal.aborted) throw r.signal.reason;
    Xi(e);
  };
  let s, c;
  const d = (l) => c ? Promise.reject(new h("authorization_result_invalid", "protected HD wallet is already being sealed")) : (c = (async () => {
    let u, f, p, y = [];
    try {
      a(), y = yr(e.wrapMeta);
      const w = await Yo(y, Ze(), r.signal);
      u = w.prfOutput, f = w.prfSalt, a(), p = await Ln(e.wrapMeta, {
        kind: "passkey",
        prfOutput: u,
        prfSalt: f,
        ...w.credentialId ? { credentialId: w.credentialId } : {},
        ...w.uv !== void 0 ? { uv: w.uv } : {},
        ...w.authFlags ? { authFlags: w.authFlags } : {}
      }), a();
      const g = await xR({ name: e.name, words: l.words, passphrase: l.passphrase, vmk: p, wrapMeta: e.wrapMeta, assertCurrent: a });
      if (a(), re(g.accounts) !== re(l.reviewedAccounts)) throw new h("authorization_result_invalid", "protected HD reviewed account table changed");
      s = Fd({ kind: "sealed-hd-wallet", ...g }, e);
    } finally {
      u?.fill(0), f?.fill(0), p?.fill(0), y.forEach((w) => w.prfSalt.fill(0)), l.words = "", l.passphrase = "", l.reviewedAccounts = [];
    }
  })(), c);
  try {
    if (a(), await n(e, r.signal, d), c && await c, a(), !s) throw new h("authorization_result_invalid", "protected HD wallet was not sealed");
    return Fd(s, e);
  } catch (l) {
    throw r.abort(l), c && await c.catch(() => {
    }), l;
  } finally {
    t.removeEventListener("abort", o);
  }
}
const AR = [12, 15, 18, 21, 24];
function vf(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean);
}
const ER = new Set(la);
function IR(e, t = 3) {
  for (let n = Math.min(4, e.length); n >= 1; n -= 1) {
    const r = e.slice(0, n), i = la.filter((o) => o.startsWith(r));
    if (i.length > 0) return i.slice(0, t);
  }
  return [];
}
function gg(e) {
  const t = vf(e);
  if (t.length === 0) return { ok: !1, reason: "empty" };
  const n = t.findIndex((r) => !ER.has(r));
  return n >= 0 ? { ok: !1, reason: "unknown-word", position: n + 1, word: t[n], suggestions: IR(t[n]) } : AR.includes(t.length) ? zA(t.join(" "), la) ? { ok: !0, words: t } : { ok: !1, reason: "checksum" } : { ok: !1, reason: "count", count: t.length };
}
function PR(e, t = Math.random) {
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
    for (; l.length < 2; ) l.push(a(s) ?? a(la));
    const u = [d, ...l];
    for (let f = u.length - 1; f > 0; f -= 1) {
      const p = Math.floor(t() * (f + 1));
      [u[f], u[p]] = [u[p], u[f]];
    }
    return { position: c, options: u, answer: d };
  });
}
const mg = (e, t) => e.every((n) => t[n.position] === n.answer);
async function CR(e, t) {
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
function TR() {
  const e = new Uint32Array(1);
  return crypto.getRandomValues(e), e[0] / 2 ** 32;
}
function OR(e, t = TR) {
  return PR(e, t);
}
function ie(e, t, n) {
  const r = document.createElement(e);
  return r.className = `${t} dynamic`, n !== void 0 && ne(r, n), r;
}
function Ax(e) {
  const t = document.createElement(e);
  return t.className = e === "textarea" ? "field textarea" : "field", t.setAttribute("autocomplete", "off"), t.setAttribute("autocapitalize", "off"), t.setAttribute("autocorrect", "off"), t.setAttribute("spellcheck", "false"), t instanceof HTMLInputElement && (t.type = "password"), t;
}
const jd = "http://www.w3.org/2000/svg", RR = ["M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0", "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0"], BR = [
  "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
  "M14.084 14.158a3 3 0 0 1-4.242-4.242",
  "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
  "m2 2 20 20"
];
function KR(e) {
  const t = document.createElementNS(jd, "svg"), n = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true"
  };
  for (const [r, i] of Object.entries(n)) t.setAttribute(r, i);
  for (const r of e ? BR : RR) {
    const i = document.createElementNS(jd, "path");
    i.setAttribute("d", r), t.append(i);
  }
  return t;
}
function $R(e) {
  const t = document.createElementNS(jd, "svg");
  for (const [r, i] of Object.entries({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })) t.setAttribute(r, i);
  const n = document.createElementNS(jd, "path");
  return n.setAttribute("d", e ? "m6 9 6 6 6-6" : "m9 18 6-6-6-6"), t.append(n), t;
}
let UR = 0;
function mu(e) {
  const t = ie("div", "hd-field"), n = `hd-passphrase-${++UR}`, r = ie("label", "hd-field-label", e);
  r.htmlFor = n;
  const i = ie("div", "hd-secret-row"), o = Ax("input");
  o.id = n;
  const a = document.createElement("button");
  a.type = "button", a.className = "hd-reveal", a.setAttribute("aria-controls", n);
  const s = ie("span", "hd-reveal-label"), c = (d) => {
    o.type = d ? "text" : "password", a.setAttribute("aria-pressed", String(d)), ne(s, d ? "hd.hideValue" : "hd.showValue"), a.textContent = "", a.append(KR(d), s);
  };
  return a.addEventListener("click", () => c(o.type === "password")), c(!1), i.append(o, a), t.append(r, i), { wrap: t, input: o, toggle: a, hide: () => c(!1) };
}
function HR(e, t, n) {
  return t === "" || !n && t.length < e.length ? "hint" : e === t ? "match" : "mismatch";
}
function bo(e, ...t) {
  const n = ie("div", `hd-notice hd-notice-${e}`);
  return n.setAttribute("role", e === "error" ? "alert" : "note"), t.forEach((r, i) => n.append(ie("span", i === 0 && t.length > 1 ? "hd-notice-lead" : "hd-notice-text", r))), n;
}
function bu(e) {
  const t = ie("ol", "hd-stepper");
  return Ex(t, "hd.stepsLabel"), ["hd.stepSetup", "hd.stepBackup", "hd.stepCheck"].forEach((n, r) => {
    const i = r + 1, o = document.createElement("li");
    o.className = i < e ? "done" : i === e ? "current" : "", i === e && o.setAttribute("aria-current", "step");
    const a = document.createElement("span");
    a.className = "hd-step-dot", a.textContent = i < e ? "✓" : String(i);
    const s = document.createElement("span");
    s.className = "hd-step-name", ne(s, n), o.append(a, s), t.append(o);
  }), t;
}
function Ex(e, t) {
  const n = document.createElement("span");
  ne(n, t), e.setAttribute("aria-label", n.textContent ?? "");
}
function bg(e, t, n) {
  const r = ie("div", "hd-fold"), i = document.createElement("button");
  i.type = "button", i.className = "hd-fold-header";
  const o = ie("span", "hd-fold-chevron");
  o.setAttribute("aria-hidden", "true");
  const a = ie("span", "hd-fold-title", e), s = ie("span", "hd-fold-hint");
  i.append(o, a, s);
  const c = ie("div", "hd-fold-body"), d = () => {
    i.setAttribute("aria-expanded", String(n)), o.textContent = "", o.append($R(n)), c.hidden = !n, s.hidden = n, ne(s, n ? Ce("") : t());
  };
  return i.addEventListener("click", () => {
    n = !n, d();
  }), d(), r.append(i, c), { wrap: r, body: c, refresh: d };
}
function vg(e, t = {}) {
  const n = ie("ol", "hd-words");
  return Ex(n, "hd.stepBackup"), t.hidden && (n.classList.add("hd-words-hidden"), n.setAttribute("aria-hidden", "true")), e.forEach((r, i) => {
    const o = document.createElement("li");
    t.bad === i && (o.className = "bad");
    const a = document.createElement("span");
    a.className = "hd-word-index", a.textContent = String(i + 1);
    const s = document.createElement("span");
    t.hidden ? ne(s, "hd.hiddenWord") : s.textContent = r, o.append(a, s), n.append(o);
  }), n;
}
function LR(e) {
  const t = tl(e), n = ie("div", "hd-addresses"), r = [
    ["hd.reviewEvm", t.eth],
    ["hd.reviewBitcoin", t.btc_taproot],
    ["hd.reviewSolana", t.solana]
  ];
  for (const [i, o] of r) {
    const a = document.createElement("div");
    a.className = "hd-address";
    const s = document.createElement("span");
    s.className = "hd-address-label", ne(s, i);
    const c = document.createElement("span");
    c.className = "hd-address-value", c.textContent = o, a.append(s, c), n.append(a);
  }
  return n;
}
function kg(e, t) {
  const n = Db(e, t);
  try {
    return ns(n.seed);
  } finally {
    Hu(n);
  }
}
const zR = 250, NR = (e, t, n) => new Promise((r, i) => {
  const o = [];
  let a = [], s = "", c = "", d = "", l = [], u = {}, f = [], p = !1, y = !1, w = 0;
  const g = () => {
    for (const C of o.splice(0)) C();
  }, m = (C, S) => (g(), w += 1, fn(C, S)), v = (C) => {
    if (!p) {
      p = !0, t.removeEventListener("abort", x), g(), a = [], s = "", c = "", d = "";
      for (const S of l)
        S.answer = "", S.options.fill("");
      l = [], u = {}, f = [], hl(), C();
    }
  }, x = () => v(() => i(t.reason instanceof Error ? t.reason : new Error("operation-cancelled")));
  if (t.aborted) {
    x();
    return;
  }
  t.addEventListener("abort", x, { once: !0 });
  const b = "hd.title", k = Ce(e.name), K = (C, S, P = !1, T = !1) => {
    const B = w;
    C.addEventListener("click", () => {
      if (!(p || B !== w || y && !T))
        try {
          S();
        } catch (z) {
          v(() => i(z));
        }
    }, { once: P });
  }, $ = (C, S, P = "input") => {
    const T = w;
    C.addEventListener(P, (B) => {
      if (!(p || T !== w || y))
        try {
          S(B);
        } catch (z) {
          v(() => i(z));
        }
    });
  }, H = (C) => {
    const S = vt(C);
    return S.classList.add("secondary"), S;
  }, R = () => {
    const C = H("common.cancel");
    return K(C, () => v(() => i(new Error("operation-cancelled"))), !0, !0), C;
  }, M = (C) => {
    o.push(() => {
      C.value = "";
    });
  }, W = (C) => {
    o.push(() => {
      C.textContent = "";
    });
  }, I = (C, S, P, T) => {
    if (y) return;
    y = !0;
    for (const z of ["input", "textarea", "button"])
      C.querySelectorAll(z).forEach((L) => {
        L !== S && (L.disabled = !0);
      });
    ne(P, "hd.working"), n(T).then(() => v(r), (z) => v(() => i(z)));
  }, E = () => {
    const C = () => !!(s || c);
    let S = !1;
    const P = () => HR(s, c, S), T = () => {
      const N = P();
      return N === "mismatch" ? "hd.passphraseMismatch" : N === "match" ? "hd.passphraseMatch" : s !== c ? "hd.passphraseConfirmPending" : "hd.passphraseHint";
    }, B = bg("hd.passphraseTitle", () => s !== c ? T() : C() ? "hd.passphraseSet" : "hd.passphraseFolded", C()), z = mu("hd.passphraseLabel"), L = mu("hd.passphraseAgain");
    z.input.value = s, L.input.value = c;
    for (const N of [z, L])
      M(N.input), o.push(N.hide);
    const D = ie("p", "hd-hint"), G = () => {
      c === "" && (S = !1);
      const N = P() === "mismatch";
      D.className = `hd-hint dynamic${N ? " hd-error" : P() === "match" ? " hd-ok" : ""}`, D.setAttribute("role", N ? "alert" : "status"), L.input.setAttribute("aria-invalid", String(N)), ne(D, T());
    }, j = () => {
      S = !0, G();
    };
    return $(L.input, j, "blur"), $(L.input, (N) => {
      N.key === "Enter" && j();
    }, "keydown"), K(L.toggle, j), $(L.input, () => {
      S = !1, G();
    }, "focus"), B.body.append(ie("p", "hd-hint", "hd.passphraseBody"), z.wrap, L.wrap, D), { wrap: B.wrap, fields: [z, L], refresh: G };
  }, _ = () => {
    const C = m(b, k);
    fe(C.card, bu(1)), fe(C.card, ie("p", "hd-hint", "hd.generateHint"));
    const S = E(), P = vt("hd.generateCta"), T = () => {
      s = S.fields[0].input.value, c = S.fields[1].input.value, S.refresh(), P.disabled = s !== c;
    };
    S.fields.forEach((B) => $(B.input, T)), S.refresh(), P.disabled = s !== c, K(P, () => {
      if (s === c) {
        if (a.length === 0) {
          const B = new Uint8Array(16);
          try {
            crypto.getRandomValues(B), a = VA(B).split(" ");
          } finally {
            B.fill(0);
          }
        }
        l.length === 0 && (l = OR(a)), A();
      }
    }), fe(C.card, S.wrap), fe(C.card, P), fe(C.card, R());
  }, A = () => {
    const C = m(b, k);
    fe(C.card, bu(2)), fe(C.card, ie("p", "hd-step-title", Fe("hd.backupTitle", { count: a.length }))), fe(C.card, ie("p", "hd-hint", "hd.backupBody"));
    const S = ie("div", "hd-backup");
    W(S);
    let P = !1;
    const T = (L) => {
      S.textContent = "";
      const D = ie("div", "hd-words-frame");
      if (D.append(vg(a, { hidden: L })), L) {
        const Z = ie("div", "hd-reveal-overlay"), ae = H(Fe("hd.backupShow", { count: a.length }));
        ae.classList.add("hd-inline"), K(ae, () => T(!1)), Z.append(ae, ie("span", "hd-reveal-note", "hd.backupScreen")), D.append(Z), S.append(D);
        return;
      }
      const G = ie("div", "hd-word-tools"), j = H(P ? "hd.backupCopied" : "hd.backupCopy");
      j.classList.add("hd-inline");
      const N = w;
      K(j, () => {
        CR(a.join(" "), () => !p && N === w).then((Z) => {
          !Z || p || N !== w || (P = !0, ne(j, "hd.backupCopied"));
        }, () => {
        });
      });
      const V = H("hd.backupHide");
      V.classList.add("hd-inline"), K(V, () => T(!0)), G.append(j, V, ie("span", "hd-hint", "hd.backupClipboard")), S.append(D, G);
    };
    T(!0), fe(C.card, S), s && fe(C.card, bo("warning", "hd.passphraseBackupReminder")), fe(C.card, bo("note", "hd.backupAgentNote"));
    const B = H("hd.back");
    K(B, () => {
      u = {}, _();
    }, !0);
    const z = vt("hd.backupDone");
    K(z, () => O(), !0), fe(C.card, z), fe(C.card, B), fe(C.card, R());
  }, O = () => {
    const C = m(b, k);
    f = kg(a.join(" "), s), fe(C.card, bu(3)), fe(C.card, ie("p", "hd-step-title", "hd.checkTitle")), fe(C.card, ie("p", "hd-hint", "hd.checkBody"));
    const S = ie("div", "hd-problem"), P = vt("hd.createCta");
    P.classList.add("hd-gated");
    const T = () => {
      const D = l.find((G) => u[G.position] && u[G.position] !== G.answer);
      S.textContent = "", D && S.append(bo("error", Fe("hd.checkWrong", { position: D.position }), Fe("hd.checkWrongHint", { position: D.position }))), P.disabled = y || !mg(l, u);
    };
    for (const D of l) {
      const G = ie("div", "hd-quiz");
      G.setAttribute("role", "radiogroup");
      const j = ie("span", "hd-field-label", Fe("hd.checkWord", { position: D.position }));
      j.id = `hd-quiz-${D.position}`, G.setAttribute("aria-labelledby", j.id), G.append(j);
      const N = D.options.map((V) => {
        const Z = document.createElement("button");
        return Z.type = "button", Z.className = "hd-option", Z.setAttribute("role", "radio"), Z.setAttribute("aria-checked", "false"), Z.textContent = V, K(Z, () => {
          u = { ...u, [D.position]: V }, N.forEach((ae) => {
            const ce = ae === Z;
            ae.setAttribute("aria-checked", String(ce)), ae.classList.remove("selected", "wrong"), ce && ae.classList.add(V === D.answer ? "selected" : "wrong");
          }), T();
        }), Z;
      });
      G.append(...N), W(G), fe(C.card, G);
    }
    T();
    const B = Td(), z = H("hd.checkAgain"), L = R();
    K(z, () => {
      u = {}, f = [], A();
    }, !0), K(P, () => {
      P.disabled || !mg(l, u) || I(C.card, L, B, { words: a.join(" "), passphrase: s, reviewedAccounts: f });
    }), fe(C.card, S), fe(C.card, ie("p", "hd-hint", "hd.passkeyNote")), fe(C.card, B), fe(C.card, P), fe(C.card, z), fe(C.card, L);
  }, U = () => {
    const C = m(b, k);
    fe(C.card, ie("p", "hd-hint", "hd.importHint"));
    const S = ie("label", "hd-field"), P = ie("span", "hd-field-label", "hd.importLabel"), T = Ax("textarea");
    T.rows = 3;
    const B = document.createElement("span");
    ne(B, "hd.importPlaceholder"), T.placeholder = B.textContent ?? "", T.value = d, M(T), S.append(P, T);
    const z = ie("div", "hd-import-words"), L = ie("div", "hd-import-verdict"), D = ie("div", "hd-import-passphrase"), G = ie("div", "hd-preview");
    for (const Be of [z, L, G]) W(Be);
    const j = bg("hd.importPassphrase", () => "hd.importPassphraseFolded", !!s), N = mu("hd.passphraseLabel");
    N.input.value = s, M(N.input), o.push(N.hide), j.body.append(N.wrap, ie("p", "hd-hint", "hd.importPassphraseHint")), D.append(j.wrap);
    const V = Td(), Z = vt("hd.importCta"), ae = R();
    Z.classList.add("hd-gated");
    let ce = gg(d), He = null, at, pt = 0;
    o.push(() => {
      at !== void 0 && clearTimeout(at), at = void 0, pt += 1, He = null;
    });
    const Tt = () => ce.ok ? { words: Mb(ce.words.join(" ")), passphrase: s } : null, Il = () => {
      L.textContent = "";
      const Be = vf(d);
      if (z.textContent = "", Be.length > 0 ? z.append(vg(Be, { bad: !ce.ok && ce.reason === "unknown-word" ? ce.position - 1 : void 0 })) : z.append(ie("p", "hd-hint", "hd.importLocal")), ce.ok)
        L.append(ie("p", "hd-hint hd-ok", Fe("hd.importOk", { count: ce.words.length })));
      else if (ce.reason === "unknown-word") {
        const sn = bo(
          "error",
          Fe("hd.importUnknown", { position: ce.position, word: ce.word }),
          ...ce.suggestions[0] ? [Fe("hd.importDidYouMean", { word: ce.suggestions[0] })] : []
        );
        if (ce.suggestions.length > 0) {
          const cn = ie("div", "hd-suggestions"), Pr = ce.position;
          for (const Ie of ce.suggestions) {
            const Se = H(Fe("hd.importUse", { word: Ie }));
            Se.classList.add("hd-inline"), K(Se, () => {
              d = vf(d).map((tt, dn) => dn === Pr - 1 ? Ie : tt).join(" "), T.value = d, Mt();
            }), cn.append(Se);
          }
          sn.append(cn);
        }
        L.append(sn);
      } else ce.reason === "checksum" ? L.append(bo("error", Fe("hd.importChecksum", { count: Be.length }), "hd.importChecksumHint")) : ce.reason === "count" && L.append(bo("error", Fe("hd.importCount", { count: ce.count })));
      D.hidden = !ce.ok;
    }, er = () => {
      G.textContent = "";
      const Be = Tt();
      if (Z.disabled = y || !He || !Be || He.words !== Be.words || He.passphrase !== Be.passphrase, !He || Z.disabled) return;
      const sn = ie("div", "hd-preview-box"), cn = ie("p", "hd-preview-title");
      cn.append(ie("span", "hd-account-index", Fe("hd.accountIndex", { account: 0 })), ie("span", "", "hd.importPreviewTitle")), sn.append(cn, LR(He.accounts[0]), ie("p", "hd-hint", "hd.btcTaprootInfo"), ie("p", "hd-hint", "hd.importPreviewHint")), G.append(sn);
    }, ma = () => {
      at !== void 0 && clearTimeout(at), at = void 0, He = null, pt += 1, er();
      const Be = Tt();
      if (!Be) return;
      const sn = pt, cn = w;
      at = setTimeout(() => {
        if (at = void 0, !(p || cn !== w || sn !== pt))
          try {
            const Pr = kg(Be.words, Be.passphrase);
            if (p || cn !== w || sn !== pt) return;
            He = { ...Be, accounts: Pr }, er();
          } catch (Pr) {
            v(() => i(Pr));
          }
      }, zR);
    }, Mt = () => {
      ce = gg(d), Il(), ma();
    };
    $(T, () => {
      d = T.value, Mt();
    }), $(N.input, () => {
      s = N.input.value, ma();
    }), K(Z, () => {
      const Be = Tt();
      Z.disabled || !Be || !He || He.words !== Be.words || He.passphrase !== Be.passphrase || I(C.card, ae, V, { words: Be.words, passphrase: Be.passphrase, reviewedAccounts: He.accounts });
    }), Mt(), fe(C.card, S), fe(C.card, z), fe(C.card, L), fe(C.card, D), fe(C.card, G), fe(C.card, ie("p", "hd-hint", "hd.passkeyNote")), fe(C.card, V), fe(C.card, Z), fe(C.card, ae);
  };
  try {
    e.mode === "create" ? _() : U();
  } catch (C) {
    v(() => i(C));
  }
}), Ix = `avibe-vault-setup:v1:${he.buildHash}:`, MR = `avibe-vault-setup-result:${he.buildHash}:`, DR = `avibe-vault-setup-error:${he.buildHash}:`, FR = 300 * 1e3, dr = 300 * 1e3, xg = 30 * 1e3, jR = 8 * 1e3, VR = 5 * 1e3, WR = 1500, xe = new r1();
let Sg = !1;
function qR(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return (t.locale === "en" || t.locale === "zh") && (t.theme === "light" || t.theme === "dark");
}
function Px(e) {
  if (!qR(e))
    throw new h("invalid_payload", "appearance must include locale and theme");
  return e;
}
function GR(e) {
  return e == null ? null : Px(e);
}
function xl(e) {
  const t = SI(e.locale);
  document.documentElement.setAttribute("data-theme", e.theme), t && EI();
}
function Cx() {
  const e = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  return { locale: ha(), theme: e };
}
function nn(e) {
  if (typeof e != "object" || e === null)
    throw new h("invalid_payload", "request payload must be an object");
  return e;
}
function Tx(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new h("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function ve(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new h("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function mh(e, t) {
  if (typeof e != "object" || e === null) throw new h("invalid_payload", `${t} must be an object`);
  return e;
}
function ZR(e) {
  const t = mh(e, "envelope");
  return {
    ciphertext: ve(t.ciphertext, "envelope.ciphertext"),
    nonce: ve(t.nonce, "envelope.nonce"),
    wrap_meta: ve(t.wrap_meta, "envelope.wrap_meta")
  };
}
function YR(e) {
  const t = mh(e, "material");
  return { name: ve(t.name, "material.name"), envelope: ZR(t.envelope) };
}
function XR(e) {
  const t = e == null ? {} : nn(e);
  return { wrapMeta: Tx(t.wrapMeta, "wrapMeta") };
}
function Ox(e) {
  const t = nn(e), n = !!t.existingProtectedVault;
  if (n && t.rootMetadata !== void 0)
    throw new h("invalid_payload", "vault root metadata cannot be replaced during setup");
  const r = t.registrationSurface;
  if (r !== void 0 && r !== "top-level")
    throw new h("invalid_payload", "invalid setup registration surface");
  return {
    vaultUserHandle: ve(t.vaultUserHandle, "vaultUserHandle"),
    displayName: ve(t.displayName, "displayName"),
    existingProtectedVault: n,
    ...r === "top-level" ? { registrationSurface: r } : {},
    authzCreationOptions: t.authzCreationOptions,
    ...t.rootMetadata !== void 0 ? { rootMetadata: t.rootMetadata } : {},
    ...t.policy !== void 0 ? { policy: yp(t.policy) } : {}
  };
}
const vu = /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/;
function Sl(e) {
  if (e === void 0) return;
  const t = ve(e, "preferredCredentialId");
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
function bh(e) {
  if (e === void 0) return;
  const t = nn(e);
  if (!t || Array.isArray(e)) throw new h("invalid_payload", "uiContext must be an object");
  for (const i of Object.keys(t))
    if (i !== "subject" && i !== "keys")
      throw new h("invalid_payload", "uiContext has unknown fields");
  let n;
  if (t.subject !== void 0 && (n = ve(t.subject, "uiContext.subject"), n.length > 256 || vu.test(n)))
    throw new h("invalid_payload", "uiContext.subject is invalid");
  let r;
  if (t.keys !== void 0) {
    if (!Array.isArray(t.keys) || t.keys.length > 2)
      throw new h("invalid_payload", "uiContext.keys must have at most 2 entries");
    r = t.keys.map((i, o) => {
      const a = nn(i);
      if (!a || Array.isArray(i)) throw new h("invalid_payload", `uiContext.keys[${o}] must be an object`);
      for (const u of Object.keys(a))
        if (!["credentialId", "label", "providerId", "createdAt"].includes(u))
          throw new h("invalid_payload", `uiContext.keys[${o}] has unknown fields`);
      const s = a.credentialId !== void 0 ? Sl(a.credentialId) : void 0;
      let c;
      if (a.label !== void 0 && (c = ve(a.label, `uiContext.keys[${o}].label`), c.length > 128 || vu.test(c)))
        throw new h("invalid_payload", `uiContext.keys[${o}].label is invalid`);
      let d;
      if (a.providerId !== void 0) {
        if (a.providerId !== null && !Jk(a.providerId))
          throw new h("invalid_payload", `uiContext.keys[${o}].providerId is invalid`);
        d = a.providerId;
      }
      let l;
      if (a.createdAt !== void 0 && (l = ve(a.createdAt, `uiContext.keys[${o}].createdAt`), l.length > 64 || vu.test(l) || !Number.isFinite(Date.parse(l))))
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
function vh(e) {
  if (!e || typeof e != "object" || Array.isArray(e))
    return { cleanPayload: e };
  const t = e;
  if (!Object.hasOwn(t, "preferredCredentialId") && !Object.hasOwn(t, "uiContext"))
    return { cleanPayload: e };
  const n = Sl(t.preferredCredentialId), r = bh(t.uiContext), i = {};
  for (const [o, a] of Object.entries(t))
    o === "preferredCredentialId" || o === "uiContext" || (i[o] = a);
  return {
    cleanPayload: i,
    ...n !== void 0 ? { preferredCredentialId: n } : {},
    ...r !== void 0 ? { uiContext: r } : {}
  };
}
function JR(e) {
  const t = nn(e), n = Sl(t.preferredCredentialId), r = bh(t.uiContext);
  return {
    wrapMeta: ve(t.wrapMeta, "wrapMeta"),
    ...t.policy !== void 0 ? { policy: yp(t.policy) } : {},
    ...n !== void 0 ? { preferredCredentialId: n } : {},
    ...r !== void 0 ? { uiContext: r } : {}
  };
}
function QR(e) {
  const t = nn(e);
  if (!Array.isArray(t.items) || t.items.length === 0)
    throw new h("invalid_payload", "approveRelease requires a non-empty items array");
  return { items: t.items.map((n) => $3(n, YR)) };
}
function e8(e) {
  const t = nn(e);
  if (t.operation !== "delete_secret") throw new h("invalid_payload", "deleteAuthzAssertion only supports delete_secret");
  return {
    challengeId: ve(t.challengeId, "challengeId"),
    operation: "delete_secret",
    secretName: ve(t.secretName, "secretName"),
    webauthn: t.webauthn
  };
}
function Rx() {
  if (typeof crypto.randomUUID == "function") return crypto.randomUUID();
  const e = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(e, (t) => t.toString(16).padStart(2, "0")).join("");
}
async function _g(e) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(e)));
}
function t8(e) {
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
function n8(e) {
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
async function Ag(e) {
  const t = Jn(e.abortSignals);
  try {
    await Promise.race([
      yI(yr(e.wrapMeta), Ze(), e.challenge, t.signal).catch((n) => {
        throw t.signal.aborted ? n8(e.abortSignals) : n;
      }),
      ...e.abortSignals.map((n) => t8(n))
    ]);
  } finally {
    t.cleanup();
  }
}
async function _l(e) {
  let t;
  return await xt(async (n) => {
    const r = async (a, s) => {
      const c = Jn([n, ...e.abortSignal ? [e.abortSignal] : []]);
      try {
        const d = await rn(
          {
            prompt: Eg(e),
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
          await Rs({
            wrapMeta: e.wrapMeta,
            currentRpId: Ze(),
            assertion: {
              prfOutput: q(d.prfOutput),
              prfSalt: q(d.prfSalt),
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
        if (!kh(a)) throw a;
      }
    const o = e.authorizationWindow?.();
    if (o) {
      await r(o);
      return;
    }
    await We(uf(Eg(e), "common.continue"), n, void 0, r);
  }), t && t.length > 0 ? { driftedCopyIndices: t } : {};
}
function Eg(e) {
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
function r8(e) {
  if ("kind" in e && e.kind === "protected-display")
    return {
      ...e,
      rows: e.rows.map(({ copyChallenge: n, ...r }) => ({ ...r, ...n ? { copyChallenge: J(n) } : {} }))
    };
  if ("kind" in e) return e;
  const t = _3(e.prompt);
  return yk(t), { ...e, prompt: t };
}
function i8(e) {
  const t = nn(e);
  if (!t) throw new h("invalid_payload", "authorization request must be an object");
  if (t.kind === "protected-hd-wallet") return SR(t);
  if (t.kind === "protected-display") {
    for (const o of Object.keys(t))
      if (!["kind", "name", "rows", "wrapMeta", "notAfter"].includes(o)) throw new h("invalid_payload", "display request has unknown fields");
    if (!Array.isArray(t.rows) || t.rows.length < 1 || t.rows.length > bf)
      throw new h("invalid_payload", "display rows are invalid");
    if (t.notAfter !== void 0 && (typeof t.notAfter != "number" || !Number.isFinite(t.notAfter)))
      throw new h("invalid_payload", "display notAfter is invalid");
    return {
      kind: "protected-display",
      name: ve(t.name, "name"),
      wrapMeta: ve(t.wrapMeta, "wrapMeta"),
      ...t.notAfter !== void 0 ? { notAfter: t.notAfter } : {},
      rows: t.rows.map((o) => {
        const a = mh(o, "row");
        for (const s of Object.keys(a))
          if (!["label", "value", "fieldType", "copyChallenge"].includes(s)) throw new h("invalid_payload", "display row has unknown fields");
        if (typeof a.value != "string") throw new h("invalid_payload", "display value must be a string");
        if (a.fieldType !== void 0 && a.fieldType !== "secret" && a.fieldType !== "totp")
          throw new h("invalid_payload", "display fieldType must be secret or totp");
        return {
          ...a.label !== void 0 ? { label: ve(a.label, "row.label") } : {},
          value: a.value,
          ...a.fieldType !== void 0 ? { fieldType: a.fieldType } : {},
          ...a.copyChallenge !== void 0 ? { copyChallenge: q(ve(a.copyChallenge, "row.copyChallenge")) } : {}
        };
      })
    };
  }
  if (t.kind === "signing-policy-downgrade") {
    const o = Object.hasOwn(t, "prfProbe") ? ["kind", "context", "prfProbe"] : ["kind", "context"];
    if (Object.keys(t).length !== o.length || !o.every((s) => Object.hasOwn(t, s)))
      throw new h("invalid_payload", "policy authorization request has unknown fields");
    const a = Vk(t.context, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    return {
      kind: "signing-policy-downgrade",
      context: a,
      ...Object.hasOwn(t, "prfProbe") ? { prfProbe: bd(t.prfProbe, a.factors.map((s) => s.credentialId)) } : {}
    };
  }
  if (t.kind === "standard-reveal") {
    const o = Object.hasOwn(t, "prfProbe") ? ["kind", "context", "prfProbe"] : ["kind", "context"];
    if (Object.keys(t).length !== o.length || !o.every((s) => Object.hasOwn(t, s)))
      throw new h("invalid_payload", "standard reveal authorization request has unknown fields");
    const a = qk(t.context, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    return {
      kind: "standard-reveal",
      context: a,
      ...Object.hasOwn(t, "prfProbe") ? { prfProbe: bd(t.prfProbe, a.factors.map((s) => s.credentialId)) } : {}
    };
  }
  if (t.kind === "standard-upgrade") {
    const o = Object.hasOwn(t, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"];
    if (Object.keys(t).length !== o.length || !o.every((a) => Object.hasOwn(t, a)))
      throw new h("invalid_payload", "standard upgrade authorization request has unknown fields");
    return {
      kind: "standard-upgrade",
      context: Yk(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: sg(t.prfUnlock) } : {}
    };
  }
  if (t.kind === "standard-upgrade-key") {
    const o = Object.hasOwn(t, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"];
    if (Object.keys(t).length !== o.length || !o.every((a) => Object.hasOwn(t, a)))
      throw new h("invalid_payload", "standard upgrade key authorization request has unknown fields");
    return {
      kind: "standard-upgrade-key",
      context: Zv(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: sg(t.prfUnlock) } : {}
    };
  }
  if (t.kind === "standard-upgrade-key-verify") {
    if (Object.keys(t).length !== 3 || !Object.hasOwn(t, "context") || !Object.hasOwn(t, "stagedEnvelope"))
      throw new h("invalid_payload", "standard upgrade key verify request has unknown fields");
    const o = Yv(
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
    const s = ph(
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
    const s = ve(t.vaultHost, "vaultHost");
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
      if (typeof t.retriesRemaining != "number" || !Number.isInteger(t.retriesRemaining) || t.retriesRemaining < 0 || t.retriesRemaining > kr)
        throw new h("invalid_payload", "retriesRemaining is invalid");
      c = t.retriesRemaining;
    }
    let d;
    if (Object.hasOwn(t, "prfSalt")) {
      d = ve(t.prfSalt, "prfSalt");
      let f;
      try {
        f = q(d);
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
        const p = ve(f, "rejectedCredentialId"), y = q(p);
        if (y.byteLength === 0 || y.byteLength > 1023 || J(y) !== p)
          throw new h("invalid_payload", "rejectedCredentialId is invalid");
        return p;
      });
    }
    const u = ux({
      rotationId: t.rotationId,
      serverNonce: "0".repeat(32),
      vaultUserHandle: t.vaultUserHandle,
      authzRegistrationOptions: t.authzRegistrationOptions,
      ...Object.hasOwn(t, "existingProviderId") ? { existingProviderId: t.existingProviderId } : {},
      ...Object.hasOwn(t, "uiContext") ? { uiContext: t.uiContext } : {}
    });
    try {
      vp({
        rpId: Ze(),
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
    const s = hh(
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
  const r = Sl(t.preferredCredentialId), i = bh(t.uiContext);
  return yk(t.prompt), {
    prompt: I3(t.prompt),
    wrapMeta: ve(t.wrapMeta, "wrapMeta"),
    passkey: n,
    ...t.keepOpen === !0 ? { keepOpen: !0 } : {},
    ...r !== void 0 ? { preferredCredentialId: r } : {},
    ...i !== void 0 ? { uiContext: i } : {}
  };
}
function o8(e) {
  return zg("authorize", e, Cx());
}
function Ig(e) {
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
  const n = Lg(e.authFlags);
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
function a8(e, t) {
  const n = nn(e);
  if (!n) throw new h("authorization_result_invalid", "authorization result is invalid");
  if ("kind" in t) {
    if (t.kind === "protected-hd-wallet") return Fd(n, t);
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
          prfProbe: hI(n.prfProbe)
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
          prfOutput: ve(n.prfOutput, "result.prfOutput"),
          prfSalt: ve(n.prfSalt, "result.prfSalt")
        };
      }
      if (n.kind !== "assertion" || !Object.hasOwn(n, "assertion") || Object.keys(n).length !== 2)
        throw new h("authorization_result_invalid", "authorization result kind is invalid");
      return { kind: "assertion", assertion: n.assertion };
    }
    if (t.kind === "standard-upgrade-key-verify") return Ig(n);
    if (t.kind === "passkey-rotate-authorize" || t.kind === "passkey-rotate-verify") {
      if (n.kind !== "passkey-rotate-unlock" || !Object.hasOwn(n, "assertion") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 4)
        throw new h("authorization_result_invalid", "authorization result kind is invalid");
      return {
        kind: "passkey-rotate-unlock",
        assertion: n.assertion,
        prfOutput: ve(n.prfOutput, "result.prfOutput"),
        prfSalt: ve(n.prfSalt, "result.prfSalt")
      };
    }
    if (t.kind === "passkey-rotate-create") {
      if (n.kind !== "passkey-rotate-created" || !Object.hasOwn(n, "credentialId") || !Object.hasOwn(n, "registration") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 5 || typeof n.registration != "object" || n.registration === null)
        throw new h("authorization_result_invalid", "authorization result kind is invalid");
      const r = n.prfOutput instanceof Uint8Array ? n.prfOutput : ve(n.prfOutput, "result.prfOutput"), i = n.prfSalt instanceof Uint8Array ? n.prfSalt : ve(n.prfSalt, "result.prfSalt");
      return {
        kind: "passkey-rotate-created",
        credentialId: ve(n.credentialId, "result.credentialId"),
        registration: n.registration,
        prfOutput: r,
        prfSalt: i
      };
    }
    throw new h("authorization_result_invalid", "authorization request kind is invalid");
  }
  return n.kind === "confirmed" ? { kind: "confirmed" } : Ig(n);
}
function rn(e, t, n, r = {}) {
  const { onKeepOpen: i, onExpiredWindow: o, knownTarget: a, onPosted: s, onStep2Message: c } = r;
  $a(t);
  const d = !!i && (!("kind" in e) || e.kind === "passkey-rotate-authorize"), l = "kind" in e && e.kind === "protected-hd-wallet" ? e : void 0, u = "kind" in e && e.kind === "standard-reveal" ? e : void 0, f = "kind" in e && e.kind === "standard-upgrade" ? e : void 0, p = "kind" in e && e.kind === "standard-upgrade-key" ? e : void 0, y = "kind" in e && e.kind === "standard-upgrade-key-verify" ? e : void 0, w = "kind" in e && e.kind === "passkey-rotate-authorize" ? e : void 0, g = "kind" in e && e.kind === "passkey-rotate-create" ? e : void 0, m = "kind" in e && e.kind === "passkey-rotate-verify" ? e : void 0;
  if (l && Xi(l), u && Fn(u.context), f && Sn(f.context), p && dt(p.context.expiresAt), y && dt(y.context.expiresAt, Date.now(), 33e4), w && Zt(w.context.expiresAt), g && (!Number.isFinite(g.expiresAtMs) || g.expiresAtMs <= Date.now()))
    throw new h("context_expired", "passkey rotation expired", !0);
  m && Zt(m.context.expiresAt);
  const v = n ?? Rx(), x = `avibe-vault-authorization-${v}`;
  return new Promise((b, k) => {
    let K = null, $ = !1, H = null, R = null, M = null, W = null;
    const I = (S) => {
      if (!(g && g.interactiveStep2 && K && !K.closed)) return !1;
      const P = g.mode ?? "replace";
      try {
        K.postMessage(
          {
            type: "passkey-rotate-step2-expired",
            build: he,
            id: v,
            outcome: "unknown",
            flow: P
          },
          window.location.origin
        );
      } catch {
      }
      const T = K, B = {
        id: v,
        target: T,
        isOpen: () => !T.closed,
        dismiss: () => {
          try {
            T.closed || T.postMessage(
              { type: "authorization-dismiss", build: he, id: v },
              window.location.origin
            );
          } catch {
          }
        }
      };
      return C(() => {
        o?.(B), k(
          new h(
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
      S instanceof h && (S.code === "passkey_rotate_expired" || S.code === "context_expired") && I(S.madePasskey) || C(() => k(S));
    }, _ = () => C(() => k(new h("authorization_cancelled", "requesting sandbox was unloaded", !0))), A = () => new h("authorization_window_closed", "authorization window was closed", !0), O = (S) => {
      K = S, R = setInterval(() => {
        !S.closed || M || (M = setTimeout(() => C(() => k(A())), 2500));
      }, 500);
    }, U = (S) => {
      if (S.origin !== window.location.origin) return;
      const P = S.data;
      if (!(!P || P.id !== v || !_i(P.build)) && (!K && n && P.type === "authorization-ready" && S.source && (W && clearTimeout(W), W = null, O(S.source)), S.source === K)) {
        if (P.type === "authorization-ready") {
          W && clearTimeout(W), W = null;
          try {
            const T = d && (!("kind" in e) || e.kind === "passkey-rotate-authorize") ? { ...e, keepOpen: !0 } : e;
            K?.postMessage(
              {
                type: "authorization-request",
                build: he,
                id: v,
                request: r8(T)
              },
              window.location.origin
            ), s?.();
          } catch (T) {
            C(() => k(T));
          }
        } else if (P.type === "authorization-approved")
          try {
            const T = a8(P.result, e);
            if (d && i) {
              const B = K, z = {
                id: v,
                target: B,
                isOpen: () => !B.closed,
                dismiss: () => {
                  try {
                    B.closed || B.postMessage({ type: "authorization-dismiss", build: he, id: v }, window.location.origin);
                  } catch {
                  }
                }
              };
              C(() => {
                i(z), b(T);
              }, !0);
            } else C(() => b(T));
          } catch (T) {
            C(() => k(T));
          }
        else if (P.type === "authorization-error")
          C(() => k(new h(P.code, P.message, !!P.retryable, P.diagnostics)));
        else if (c && (P.type === "passkey-rotate-step2-created-notice" || P.type === "passkey-rotate-step2-attempt" || P.type === "passkey-rotate-step2-error" || P.type === "passkey-rotate-step2-confirm-legacy-apple" || P.type === "passkey-rotate-step2-revoke")) {
          const T = () => {
            if (!K) return;
            const B = K;
            return {
              id: v,
              target: B,
              isOpen: () => !B.closed,
              dismiss: () => {
                try {
                  B.closed || B.postMessage(
                    { type: "authorization-dismiss", build: he, id: v },
                    window.location.origin
                  );
                } catch {
                }
              }
            };
          };
          c(P, {
            post: (B) => {
              try {
                K && !K.closed && K.postMessage({ ...B, build: he }, window.location.origin);
              } catch {
              }
            },
            resolve: (B, z = !1) => {
              const L = z ? T() : void 0;
              C(() => {
                L && i && i(L), b(B);
              }, z);
            },
            reject: (B, z = !1) => {
              const L = z ? T() : void 0;
              C(() => {
                L && o && o(L), k(B);
              }, z);
            },
            getHandle: T
          });
        }
      }
    }, C = (S, P = !1) => {
      if (!$) {
        $ = !0, H && clearTimeout(H), R && clearInterval(R), M && clearTimeout(M), W && clearTimeout(W), window.removeEventListener("message", U), window.removeEventListener("pagehide", _), t?.removeEventListener("abort", E);
        try {
          !P && K && !K.closed && K.close();
        } catch {
        }
        S();
      }
    };
    if (window.addEventListener("message", U), window.addEventListener("pagehide", _, { once: !0 }), n && a) {
      if (a.closed) {
        C(() => k(A()));
        return;
      }
      O(a), W = setTimeout(() => C(() => k(A())), xg);
    } else if (n)
      W = setTimeout(() => C(() => k(A())), xg);
    else {
      const S = window.open(o8(v), x, "popup,width=520,height=760");
      if (!S) {
        C(() => k(new h("authorization_popup_blocked", "authorization window was blocked", !0)));
        return;
      }
      S.focus(), O(S);
    }
    if (H = setTimeout(
      () => {
        I() || C(() => k(new h("authorization_window_timeout", "authorization window timed out", !0)));
      },
      l ? Xi(l) : u ? Math.min(dr, Fn(u.context)) : f ? Math.min(dr, Sn(f.context)) : p ? Math.min(dr, dt(p.context.expiresAt)) : y ? Math.min(dr, dt(y.context.expiresAt, Date.now(), 33e4)) : w ? Math.min(dr, Zt(w.context.expiresAt)) : g ? Math.min(dr, Math.max(1, g.expiresAtMs - Date.now())) : m ? Math.min(dr, Zt(m.context.expiresAt)) : dr
    ), t) {
      if (t.aborted) {
        E();
        return;
      }
      t.addEventListener("abort", E, { once: !0 });
    }
  });
}
function s8(e) {
  return e === 0 ? "context.oneTime" : e % 60 === 0 ? Fe("context.minutes", { count: e / 60 }) : Fe("context.seconds", { count: e });
}
function _s(e, t, n = "access") {
  const r = [];
  e.sessionLabel && r.push({ label: "context.session", value: Ce(e.sessionLabel) }), e.command && r.push({ label: "context.command", value: Ce(e.command), variant: "command" }), e.egress && r.push({ label: n === "sign" ? "context.signReturns" : "context.egress", value: Ce(e.egress) });
  const i = [
    ...e.source?.env?.map((o) => Ce(`${Q(n === "sign" ? "context.sourceRequestedName" : "context.sourceEnv")}: ${o}`)) ?? [],
    ...e.source?.tags?.map((o) => Ce(`${Q("context.sourceTag")}: ${o}`)) ?? [],
    ...e.source?.skills?.map((o) => Ce(`${Q("context.sourceSkill")}: ${o}`)) ?? []
  ];
  return i.length > 0 && r.push({ label: "context.source", values: i, variant: "chips" }), t?.agentFingerprint && r.push({ label: "context.agent", value: Ce(t.agentFingerprint), variant: "mono" }), t?.grantId && r.push({ label: "context.grant", value: Ce(t.grantId), variant: "mono" }), e.grantTtlSeconds !== void 0 && r.push({ label: "context.agentAccess", value: s8(e.grantTtlSeconds) }), r.push({
    label: "context.secrets",
    values: e.secrets.map(
      (o) => Ce(`${o.name} · ${Q(o.kind === "static" ? "context.kindStatic" : "context.kindKeypair")}`)
    ),
    variant: "chips",
    tone: "warning"
  }), { rows: r };
}
function kh(e) {
  return e instanceof h && e.code === "authorization_window_closed";
}
async function c8(e, t, n, r) {
  let i = !1;
  const o = () => {
    i = !0, r();
  }, a = (s) => i && (s instanceof h && (s.code === "authorization_window_closed" || s.code === "authorization_window_timeout") || s instanceof Error && s.message === "operation-superseded");
  if (!(t?.isOpen() && await xt(async (c) => {
    const d = Jn([c, n]);
    try {
      return await rn(e, d.signal, t.id, { knownTarget: t.target, onPosted: o }), !0;
    } catch (l) {
      if (a(l)) return !0;
      if (i || !kh(l)) throw l;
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
function d8(e) {
  return e instanceof Error && e.message === "vault-locked";
}
function l8(e) {
  return e instanceof Error && e.message === "vault-operation-aborted";
}
function Bx(e, t) {
  return d8(e) ? !0 : l8(e) && tn(t).state === "locked";
}
async function u8(e, t = ft(), n) {
  await Qu({ wrapMeta: e, currentRpId: Ze(), policy: t, abortSignal: n });
}
async function f8(e, t = ft()) {
  await xt((n) => u8(e, t, n));
}
async function xh(e) {
  let t;
  try {
    return await _l({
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
async function p8(e, t) {
  if (tn(e).state !== "unlocked") {
    if (!e) throw new Error("vault-locked");
    await f8(e);
  }
  return await eo(t, { renewOnSuccess: !0, ...e ? { expectedWrapMeta: e } : {} });
}
async function Kx(e) {
  const t = tn(e.bindRoot ? void 0 : e.wrapMeta).state, n = ft(), r = Dk({ tier: e.tier, vaultState: t, policy: n });
  let i = !1, o, a;
  const s = async () => {
    const l = e.bindRoot ? fa(e.wrapMeta) : void 0;
    try {
      const u = await xh({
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
      const p = await eo(
        async (y, w, g) => {
          const m = await e.buildPrompt(y, w, g);
          return r.confirm && !u && (await _l({
            ...m,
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
      throw !e.bindRoot && i && !f && tn().state === "unlocked" && Ht({ broadcast: !0, reason: "manual-lock" }), p;
    }
  };
  try {
    return r.passkey === "unlock" ? (await s(), c(await d("none", !0))) : c(await d(r.passkey === "uv" ? "uv" : "none"));
  } catch (l) {
    if (!e.bindRoot && r.passkey !== "unlock" && Bx(l, e.wrapMeta))
      return await s(), c(await d("none", !0));
    throw e.bindRoot && o?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    o?.release();
  }
}
function Ue(e, t) {
  if (e instanceof h) return e;
  if (Oo(e)) return new h("passkey_cancelled", "passkey-cancelled", !0);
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
function h8(e) {
  return J(new TextEncoder().encode(JSON.stringify(e))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function y8(e) {
  return Ox(JSON.parse(new TextDecoder().decode(q(e))));
}
function w8(e, t) {
  return zg("setup", e, Cx(), { req: h8(t) });
}
function ku(e) {
  const t = nn(e);
  return {
    credentialId: ve(t.credentialId, "credentialId"),
    ...t.authzRegistration !== void 0 ? { authzRegistration: t.authzRegistration } : {}
  };
}
function Al(e) {
  return `${MR}${e}`;
}
function El(e) {
  return `${DR}${e}`;
}
function Pg(e) {
  try {
    localStorage.removeItem(Al(e)), localStorage.removeItem(El(e));
  } catch {
  }
}
function g8(e, t) {
  try {
    localStorage.setItem(Al(e), JSON.stringify({ build: he, result: t })), localStorage.removeItem(El(e));
  } catch {
  }
}
function m8(e, t) {
  try {
    localStorage.setItem(
      El(e),
      JSON.stringify({ build: he, code: t.code, message: t.message, retryable: t.retryable })
    ), localStorage.removeItem(Al(e));
  } catch {
  }
}
function $x(e) {
  if (window.self === window.top)
    return _p({
      rpId: Ze(),
      vaultUserHandle: e.vaultUserHandle,
      displayName: e.displayName,
      authzCreationOptions: e.authzCreationOptions
    });
  const t = Rx(), n = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${Ix}${t}`);
  let r = null;
  return Pg(t), new Promise((i, o) => {
    let a = !1, s = null, c = null, d = null;
    const l = () => u(() => o(new h("setup_window_closed", "requesting sandbox was unloaded", !0))), u = (w) => {
      if (!a) {
        a = !0, s && clearTimeout(s), c && clearInterval(c), d && clearTimeout(d), window.removeEventListener("visibilitychange", p), window.removeEventListener("focus", p), window.removeEventListener("storage", p), window.removeEventListener("message", y), window.removeEventListener("pagehide", l), n?.close(), Pg(t);
        try {
          r?.close();
        } catch {
        }
        w();
      }
    }, f = () => {
      let w = null, g = null;
      try {
        w = localStorage.getItem(Al(t)), g = localStorage.getItem(El(t));
      } catch {
        return !1;
      }
      if (w) {
        try {
          const m = nn(JSON.parse(w));
          if (!_i(m.build)) throw new h("sandbox_build_mismatch");
          const v = ku(m.result);
          u(() => i(v));
        } catch (m) {
          const v = m instanceof Error ? m.message : "stored setup result is invalid";
          u(() => o(new h("setup_storage_invalid", v)));
        }
        return !0;
      }
      if (g) {
        try {
          const m = nn(JSON.parse(g));
          if (!_i(m.build)) throw new h("sandbox_build_mismatch");
          u(
            () => o(new h(ve(m.code, "code"), Tx(m.message, "message"), !!m.retryable))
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
    }, y = (w) => {
      if (w.origin !== window.location.origin || w.source !== r) return;
      const g = w.data;
      !g || g.id !== t || !_i(g.build) || (g.type === "setup-created" ? u(() => i(ku(g.result))) : g.type === "setup-error" && u(() => o(new h(g.code, g.message, !!g.retryable))));
    };
    if (s = setTimeout(() => {
      f() || u(() => o(new h("setup_window_timeout", "setup window timed out", !0)));
    }, FR), c = setInterval(() => {
      !r?.closed || d || f() || (d = setTimeout(() => {
        f() || u(() => o(new h("setup_window_closed", "setup window was closed", !0)));
      }, 2500));
    }, 500), n && (n.onmessage = (w) => {
      const g = w.data;
      !g || g.id !== t || !_i(g.build) || (g.type === "setup-created" ? u(() => i(ku(g.result))) : g.type === "setup-error" && u(() => o(new h(g.code, g.message, !!g.retryable))));
    }), window.addEventListener("visibilitychange", p), window.addEventListener("focus", p), window.addEventListener("storage", p), window.addEventListener("message", y), window.addEventListener("pagehide", l, { once: !0 }), r = window.open(w8(t, e), "avibe-vault-setup", "popup,width=440,height=620"), !r) {
      u(() => o(new h("setup_popup_blocked", "setup window was blocked", !0)));
      return;
    }
    r.focus();
  });
}
function Le(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function $a(e) {
  if (e?.aborted) throw Le(e);
}
function Sh() {
  const e = window.navigator ?? globalThis.navigator;
  return e ? /iP(?:hone|ad|od)/.test(e.userAgent) || e.platform === "MacIntel" && e.maxTouchPoints > 1 : !1;
}
function Cg(e) {
  return Sh() && Ov(e);
}
async function Ux(e, t, n, r, i = ft()) {
  const o = Lu();
  let a, s;
  try {
    $a(r), a = (await Yo([{ credentialId: n.credentialId, prfSalt: o }], t, r)).prfOutput, $a(r), s = cs();
    const d = await ap(s, [{ kind: "passkey", prfOutput: a, prfSalt: o, credentialId: n.credentialId }]);
    $a(r);
    let l = ds(d, {
      rpId: t,
      vaultUserHandle: e.vaultUserHandle
    });
    e.rootMetadata && (l = qo(l, await Wo(s, e.rootMetadata, l)), $a(r));
    const u = mv({
      vmk: s,
      wrapMeta: l,
      freshSetup: !e.existingProtectedVault,
      scopeId: eI(e.vaultUserHandle),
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
function b8(e, t, n) {
  return xt((r) => {
    const i = fn(
      "setup.title",
      "setup.subtitle",
      "setup.iframeBody"
    ), o = vt("setup.createPasskey"), a = Td("setup.ready");
    return fe(i.card, o), fe(i.card, a), new Promise((s, c) => {
      let d = !1, l = "create", u = null, f = e.registrationSurface === "top-level";
      const p = (k) => {
        d || (d = !0, r.removeEventListener("abort", g), hl(), k());
      }, y = (k) => {
        p(() => c(k));
      }, w = (k) => {
        d || (l = "create", u = null, ne(o, "setup.createPasskey"), o.disabled = !1, ne(a, k));
      }, g = () => {
        y(Le(r));
      }, m = (k) => {
        if (k instanceof h && k.code === "setup_popup_blocked") {
          w("setup.popupBlocked");
          return;
        }
        y(k);
      }, v = () => {
        f = !0, o.disabled = !0, ne(a, "setup.popupPrompt");
        let k;
        try {
          k = $x(e);
        } catch (K) {
          m(K);
          return;
        }
        k.then(
          (K) => {
            d || (u = K, l = "finish", ne(o, "setup.finish"), o.disabled = !1, ne(a, "setup.createdFinish"));
          },
          (K) => {
            m(K);
          }
        );
      }, x = (k) => {
        o.disabled = !0, ne(a, "setup.passkeyPrompt"), Ux(e, t, k, r, n).then(
          (K) => p(() => s(K)),
          (K) => y(K)
        );
      }, b = () => {
        o.disabled = !0, ne(a, "setup.passkeyPrompt");
        let k;
        try {
          k = _p({
            rpId: t,
            vaultUserHandle: e.vaultUserHandle,
            displayName: e.displayName,
            authzCreationOptions: e.authzCreationOptions
          });
        } catch (K) {
          if (Cg(K)) {
            v();
            return;
          }
          y(K);
          return;
        }
        k.then(
          (K) => x(K),
          (K) => {
            if (Cg(K)) {
              v();
              return;
            }
            y(K);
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
          b();
        }
      });
    });
  });
}
async function v8(e) {
  const t = Ox(e);
  try {
    const n = Ze(), r = t.policy ?? ft(), i = window.self !== window.top ? await b8(t, n, r) : await Ux(t, n, await $x(t), void 0, r), o = t.policy ? wp(r) : ft();
    return { ...i, policy: o };
  } catch (n) {
    throw Ue(n, "setup_failed");
  }
}
function Vd(e, t, n) {
  const r = e?.keys;
  if (!r || r.length === 0) return {};
  const i = t[n]?.credentialId;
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
          return te(q(s.credentialId), o);
        } catch {
          return !1;
        }
      });
      if (a) return a;
    }
  }
  return r[n] ?? {};
}
async function k8(e) {
  const t = JR(e);
  try {
    const n = Ze(), r = t.policy ?? ft(), i = await xt(async (a) => {
      if (!t.uiContext) {
        let f;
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
            f = await Qu({
              wrapMeta: t.wrapMeta,
              currentRpId: n,
              abortSignal: a,
              policy: r,
              ...t.preferredCredentialId ? { preferredCredentialId: t.preferredCredentialId } : {}
            });
          }
        ), !f) throw new Error("vault unlock did not complete");
        return f;
      }
      const s = yr(t.wrapMeta), c = /* @__PURE__ */ new Set();
      let d = t.preferredCredentialId, l = { kind: "initial" };
      const u = t.uiContext.subject ?? Q("passkeyRotate.vault");
      for (; !a.aborted; ) {
        let f, p;
        const y = l.kind === "initial" ? {
          title: "unlock.sessionTitle",
          subtitle: Fe("unlock.sessionSubtitle", { minutes: r.windowSeconds / 60 }),
          body: "unlock.sessionBody",
          confirmLabel: "common.continue"
        } : l.kind === "open-with-other" ? i0({
          subject: u,
          failedKey: Vd(t.uiContext, s, l.failedIndex),
          otherKey: Vd(t.uiContext, s, l.otherIndex)
        }) : o0({ subject: u, only: l.only });
        if (await We(y, a, void 0, async () => {
          try {
            f = await Qu({
              wrapMeta: t.wrapMeta,
              currentRpId: n,
              abortSignal: a,
              policy: r,
              ...d ? { preferredCredentialId: d } : {}
            });
          } catch (w) {
            if (Oo(w) || w instanceof Error && w.message === "passkey-cancelled") {
              if (l.kind !== "initial") {
                p = l;
                return;
              }
              throw w;
            }
            if (w instanceof h && w.code === "passkey_prf_mismatch") {
              const g = w.diagnostics?.copy_index ?? 0;
              c.add(g);
              const m = s.findIndex((v, x) => x !== g && !c.has(x));
              m >= 0 ? (d = s[m].credentialId, p = { kind: "open-with-other", failedIndex: g, otherIndex: m }) : (d = void 0, p = { kind: "nothing-opens", only: s.length <= 1 });
              return;
            }
            throw w;
          }
        }), f) {
          const w = Array.from(c).sort((g, m) => g - m);
          return w.length > 0 ? { ...f, driftedCopyIndices: w } : f;
        }
        if (p) {
          l = p;
          continue;
        }
        throw new Error("vault unlock did not complete");
      }
      throw new Error("vault-operation-aborted");
    }), o = t.policy ? wp(r) : ft();
    return { ...i, policy: o };
  } catch (n) {
    throw Ue(n, "unlock_failed");
  }
}
async function x8(e) {
  const t = DP(e);
  t.wrapMeta && bp(t.wrapMeta);
  try {
    if (t.kind === "static" && !ft().parentValueSealAllowed)
      throw new h("parent_value_seal_disabled", "parent-value sealing is disabled by policy");
    return await p8(t.wrapMeta, async (n, r) => ({ ...t.kind === "static" ? await B3({ name: t.name, value: t.value, vmk: n, wrapMeta: r }) : await K3({ name: t.name, curve: t.curve, vmk: n, wrapMeta: r }), establishingVmk: Fu() }));
  } catch (n) {
    throw Ue(n, "seal_failed");
  }
}
async function S8(e, t) {
  try {
    const n = _x(e), r = t.takeAuthorizationWindow();
    if (!r) throw new h("invalid_payload", "sealHdWallet requires a parent-opened authorization window");
    const i = fa(n.wrapMeta, { surviveAutoLock: !0 });
    let o = !1;
    const a = { ...n, kind: "protected-hd-wallet", deadlineAt: Date.now() + Sx };
    try {
      const s = await xt(async (c) => {
        const d = Jn([c, i.signal]);
        try {
          i.assertCurrent();
          const l = await rn(a, d.signal, r);
          i.assertCurrent();
          const u = Fd(l, a);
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
    throw Ue(n, "seal_hd_failed");
  }
}
async function _8(e, t) {
  const n = vh(e), r = fR(n.cleanPayload);
  let i, o = !1;
  try {
    const a = r.items.map((f) => {
      const p = Ct(f.material.envelope);
      if (!rh(p.recordMetadata)) throw new Error("only static protected records can be revealed as plaintext");
      return Pp({ context: f.context, expectedPurpose: "reveal", secret: { name: f.material.name, kind: "static" } }), { item: f, ...p };
    }), s = a[0].vmkWrapMeta;
    if (a.some((f) => f.vmkWrapMeta !== s)) throw new h("invalid_payload", "reveal items must share one VMK context");
    const c = r.items.map((f) => f.context), d = (f) => {
      const { secrets: p, ...y } = f.display;
      return re(y);
    };
    if (c.some((f) => d(f) !== d(c[0])))
      throw new h("invalid_payload", "reveal items must share one request display");
    const l = { ...c[0].display, secrets: c.flatMap((f) => f.display.secrets) }, u = (f) => {
      for (const p of r.items)
        Ad({ context: p.context, rootMetadata: f, expectedPurpose: "reveal" }), bx(p);
    };
    return await Kx({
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
        details: _s(l),
        label: "common.continue"
      },
      buildPrompt: async (f, p) => (u(await Yn(p, f)), Jo(c), {
        title: r.items.length > 1 ? "reveal.showSecretTitle" : "reveal.showConfirmTitle",
        subtitle: Ce(r.secret),
        body: r.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: _s(l),
        challenge: await _g(c.map((y) => fl(y)).join(`
`)),
        label: "common.continue"
      }),
      operation: async (f, p, y) => {
        const w = await Yn(p, f);
        y.assertCurrent(), u(w), Jo(c);
        const g = [];
        try {
          for (const k of a)
            g.push(await Yt(k.sealed, f, In(k.item.material.name, k.recordMetadata))), y.assertCurrent();
          u(w), await ps(c), y.assertCurrent(), u(w);
          const m = i;
          i = void 0;
          const v = ft().strictApprovals, x = [];
          for (const [k, K] of a.entries()) {
            const $ = K.item.field ?? r.defaultFieldLabel;
            x.push({
              ...$ !== void 0 ? { label: $ } : {},
              value: new TextDecoder().decode(g[k]),
              ...K.item.fieldType !== void 0 ? { fieldType: K.item.fieldType } : {},
              ...v ? { copyChallenge: await _g(`reveal-copy:${K.item.context.requestId}:${K.item.material.name}`) } : {}
            });
          }
          const b = tn().expiresAt;
          await c8({ kind: "protected-display", name: r.secret, rows: x, wrapMeta: p, ...b !== void 0 ? { notAfter: b } : {} }, m, y.signal, () => {
            o = !0;
          });
        } finally {
          for (const m of g) m.fill(0);
        }
        return { completed: !0 };
      }
    });
  } catch (a) {
    if (o && a instanceof Error && ["vault-operation-aborted", "operation-superseded"].includes(a.message)) return { completed: !0 };
    throw Ue(a, "reveal_failed");
  } finally {
    i?.dismiss();
  }
}
async function A8(e, t) {
  try {
    const n = vh(e), r = S3(n.cleanPayload), { request: i, unpacked: { vmkWrapMeta: o } } = r, a = (s) => {
      const c = i.context.display.sessionLabel;
      if (!s.review && s.display === void 0) throw new h("invalid_payload", "signing request has no reviewable content");
      return {
        title: "sign.title",
        subtitle: Ce(i.material.name),
        ...s.review ? { review: s.review, ...c ? { reviewSession: c } : {} } : { body: Ce(s.display ?? "") },
        details: _s(i.context.display, void 0, "sign"),
        label: "sign.confirm"
      };
    };
    if (r.hd || hi(i.signingContext)) {
      const s = !ft().strictApprovals;
      let c, d, l;
      try {
        if (tn().state !== "unlocked") {
          const f = fa(o);
          try {
            const p = await xh({
              title: r.hd ? "hd.unlockTitle" : "unlock.sessionTitle",
              subtitle: Ce(i.material.name),
              body: s ? r.hd ? "hd.unlockBody" : "sign.unlockBody" : r.hd ? "hd.unlockBodyStrict" : "unlock.sessionBody",
              label: "common.continue",
              wrapMeta: o,
              policy: ft(),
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
        const u = await eo(async (f, p, y) => {
          const w = await qw(r, f, p);
          y.assertCurrent();
          const g = s && c !== void 0 && d !== void 0, m = d;
          return d = void 0, await _l({
            ...a(w),
            wrapMeta: p,
            ...g && m ? { passkey: "none", keptWindow: m } : { passkey: "uv", challenge: new Uint8Array(r.challenge), authorizationWindow: t.takeAuthorizationWindow },
            abortSignal: y.signal,
            parentSurface: t.latestSurface
          }), g && c.assertCurrent(), y.assertCurrent(), Gw(r, f, p, y.assertCurrent);
        }, { renewOnSuccess: !1, expectedWrapMeta: o, beforeSuccess: () => ps([i.context]) });
        return l && l.length > 0 ? { ...u, driftedCopyIndices: l } : u;
      } catch (u) {
        throw c?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), u;
      } finally {
        d?.dismiss(), c?.release();
      }
    }
    return await Kx({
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
        ...a(await qw(r, s, c)),
        challenge: new Uint8Array(r.challenge)
      }),
      operation: (s, c) => Gw(r, s, c),
      beforeSuccess: () => ps([i.context])
    });
  } catch (n) {
    throw Ue(n, "sign_failed");
  }
}
async function E8(e, t) {
  const n = vh(e), r = QR(n.cleanPayload);
  try {
    const o = Ct(r.items[0].material.envelope).vmkWrapMeta;
    for (const w of r.items) {
      const g = Ct(w.material.envelope);
      if (g.vmkWrapMeta !== o) throw new h("invalid_payload", "approveRelease items must share one VMK context");
      if (!rh(g.recordMetadata)) throw new h("invalid_payload", "approveRelease only supports static protected records");
    }
    const a = Fk(r.items), s = tn(o).state, c = ft(), d = Dk({ tier: "R2", vaultState: s, policy: c });
    let l = !1, u;
    const f = async () => {
      const w = await xh({
        title: "release.title",
        subtitle: Fe("release.subtitle", { count: r.items.length }),
        details: _s(a.display, a.recipient),
        label: "release.confirm",
        wrapMeta: o,
        policy: c,
        ...n.preferredCredentialId !== void 0 ? { preferredCredentialId: n.preferredCredentialId } : {},
        ...n.uiContext !== void 0 ? { uiContext: n.uiContext } : {},
        parentSurface: t.latestSurface,
        authorizationWindow: t.takeAuthorizationWindow
      });
      w.driftedCopyIndices && w.driftedCopyIndices.length > 0 && (u = w.driftedCopyIndices), l = !0;
    }, p = (w) => u && u.length > 0 ? { ...w, driftedCopyIndices: u } : w, y = async (w, g = !1) => {
      let m = !1, v;
      try {
        const x = await eo(
          async (b, k, K) => {
            const $ = await U3({
              items: r.items,
              vmk: b,
              wrapMeta: k,
              consumeReplayIds: !1,
              onApprovalAccepted: (H) => {
                v = H;
              },
              confirm: (H) => !d.confirm || g ? Promise.resolve() : _l({
                title: "release.title",
                subtitle: Fe("release.subtitle", { count: r.items.length }),
                details: _s(H.display, H.recipient),
                challenge: H.challenge,
                label: "release.confirm",
                wrapMeta: k,
                passkey: w,
                abortSignal: K.signal,
                parentSurface: t.latestSurface,
                authorizationWindow: t.takeAuthorizationWindow
              }).then(() => {
              })
            });
            return K.assertCurrent(), $;
          },
          {
            renewOnSuccess: d.renewOnSuccess,
            beforeSuccess: () => ps(r.items.map((b) => b.context), v)
          }
        );
        return m = !0, x;
      } catch (x) {
        throw l && !m && tn().state === "unlocked" && Ht({ broadcast: !0, reason: "manual-lock" }), x;
      }
    };
    try {
      return d.passkey === "unlock" ? (await f(), p(await y("none", !0))) : p(await y(d.passkey === "uv" ? "uv" : "none"));
    } catch (w) {
      if (d.passkey !== "unlock" && Bx(w, o))
        return await f(), p(await y("none", !0));
      throw w;
    }
  } catch (i) {
    throw Ue(i, "approve_release_failed");
  }
}
async function I8(e, t, n) {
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
      if (u.kind !== "assertion") throw new h("authorization_result_invalid", "policy assertion is missing");
      if (r = hf(u.assertion, e), n) {
        if (!u.prfProbe) throw new h("authorization_result_invalid", "policy prfProbe result is missing");
        i = u.prfProbe;
      }
    }, c = t.takeAuthorizationWindow();
    if (c) {
      await s(c);
      return;
    }
    si(e);
    const d = Kv(e);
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
  }), !r) throw new h("authorization_result_invalid", "policy assertion is missing");
  return { assertion: hf(r, e), ...i ? { prfProbe: i } : {} };
}
async function P8(e, t) {
  try {
    const { context: n, prfProbe: r } = F3(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), { assertion: i, prfProbe: o } = await I8(n, t, r);
    return { challengeId: n.challengeId, assertion: i, ...o ? { prfProbe: o } : {} };
  } catch (n) {
    throw Ue(n, "policy_authorization_failed");
  }
}
async function C8(e, t, n) {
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
      if (u.kind !== "assertion") throw new h("authorization_result_invalid", "standard reveal assertion is missing");
      if (r = yf(u.assertion, e), n) {
        if (!u.prfProbe) throw new h("authorization_result_invalid", "standard reveal prfProbe result is missing");
        i = u.prfProbe;
      }
    }, c = t.takeAuthorizationWindow();
    if (c) {
      await s(c);
      return;
    }
    Fn(e);
    const d = Lv(e);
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
  }), !r) throw new h("authorization_result_invalid", "standard reveal assertion is missing");
  return { assertion: yf(r, e), ...i ? { prfProbe: i } : {} };
}
async function T8(e, t) {
  try {
    const { context: n, prfProbe: r } = J3(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), { assertion: i, prfProbe: o } = await C8(n, t, r);
    return { challengeId: n.challengeId, assertion: i, ...o ? { prfProbe: o } : {} };
  } catch (n) {
    throw Ue(n, "standard_reveal_authorization_failed");
  }
}
async function O8() {
  try {
    return await wO();
  } catch (e) {
    throw Ue(e, "standard_upgrade_begin_failed");
  }
}
function Hx(e, t) {
  const n = yr(e);
  if (n.length === 0) throw new Error("passkey-not-configured");
  const r = n.filter(
    (c) => typeof c.credentialId == "string" && t.some((d) => d.credentialId === c.credentialId)
  );
  if (r.length === 0)
    throw new h("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = r[0].prfSalt, o = r.filter((c) => te(c.prfSalt, i)), a = [], s = [];
  for (const c of o) {
    const d = q(c.credentialId);
    if (!a.some((l) => te(l, d)) && (a.push(d), s.push(c.credentialId), s.length === 2))
      break;
  }
  return {
    credentialId: s[0],
    ...s.length > 1 ? { credentialIds: s } : {},
    prfSalt: J(i)
  };
}
async function R8(e, t, n, r) {
  Ac(e, t);
  const i = gO(e), o = To(n);
  let a;
  o || (a = Hx(n, t.factors));
  let s;
  const c = a ? void 0 : fa(n);
  let d;
  try {
    if (await xt(async (u) => {
      const f = Jn([u, i, ...c ? [c.signal] : []]);
      try {
        Sn(t), Ac(e, t), c?.assertCurrent();
        const p = {
          kind: "standard-upgrade",
          context: t,
          ...a ? { prfUnlock: a } : {}
        }, y = async (m) => {
          Sn(t), Ac(e, t), c?.assertCurrent();
          const v = await rn(p, f.signal, m);
          if (f.signal.aborted) throw Le(f.signal);
          if (Ac(e, t), c?.assertCurrent(), a) {
            if (v.kind !== "standard-upgrade-unlock")
              throw new h("authorization_result_invalid", "standard upgrade unlock assertion is missing");
            const x = Ga(v.assertion, t);
            if (await mO(e, n, async () => {
              await Rs({
                wrapMeta: n,
                currentRpId: Ze(),
                assertion: {
                  prfOutput: q(v.prfOutput),
                  prfSalt: q(v.prfSalt),
                  ...Gi(x)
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
            throw new h("authorization_result_invalid", "standard upgrade assertion is missing");
          if (!To(n)) throw new Error("vault-locked");
          s = Ga(v.assertion, t);
        }, w = r.takeAuthorizationWindow();
        if (w) {
          await y(w);
          return;
        }
        Sn(t);
        const g = zv(t);
        await We(
          g,
          f.signal,
          (m) => bt({
            uiShowPending: mt,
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
    const l = Ga(s, t);
    if (a)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !To(n)) throw new Error("vault-locked");
    return bO(e, t, n), l;
  } catch (l) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    d?.release(), c?.release();
  }
}
async function B8(e, t) {
  try {
    const n = cO(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await R8(
      n.upgradeSessionId,
      n.context,
      n.wrapMeta,
      t
    );
    return { challengeId: n.context.challengeId, assertion: r };
  } catch (n) {
    throw Ue(n, "standard_upgrade_authorization_failed");
  }
}
async function K8(e) {
  const t = dO(e);
  try {
    return await eo(
      async (n, r) => vO({
        upgradeSessionId: t.upgradeSessionId,
        requestId: t.requestId,
        items: t.items,
        vmk: n,
        wrapMeta: r
      }),
      { expectedWrapMeta: t.wrapMeta, renewOnSuccess: !0 }
    );
  } catch (n) {
    throw Xk(t.upgradeSessionId), Ue(n, "standard_upgrade_complete_failed");
  }
}
function $8(e) {
  const t = lO(e);
  return Xk(t.upgradeSessionId), { cancelled: !0 };
}
async function U8() {
  try {
    return await wP();
  } catch (e) {
    throw Ue(e, "standard_upgrade_begin_failed");
  }
}
async function H8(e, t, n, r) {
  wc(e, t);
  const i = gP(e), o = To(n);
  let a;
  o || (a = Hx(n, t.factors));
  let s;
  const c = a ? void 0 : fa(n);
  let d;
  try {
    if (await xt(async (u) => {
      const f = Jn([u, i, ...c ? [c.signal] : []]);
      try {
        dt(t.expiresAt), wc(e, t), c?.assertCurrent();
        const p = {
          kind: "standard-upgrade-key",
          context: t,
          ...a ? { prfUnlock: a } : {}
        }, y = async (m) => {
          dt(t.expiresAt), wc(e, t), c?.assertCurrent();
          const v = await rn(p, f.signal, m);
          if (f.signal.aborted) throw Le(f.signal);
          if (wc(e, t), c?.assertCurrent(), a) {
            if (v.kind !== "standard-upgrade-unlock")
              throw new h("authorization_result_invalid", "standard upgrade key unlock assertion is missing");
            const x = Va(v.assertion, t);
            if (await mP(e, n, async () => {
              await Rs({
                wrapMeta: n,
                currentRpId: Ze(),
                assertion: {
                  prfOutput: q(v.prfOutput),
                  prfSalt: q(v.prfSalt),
                  ...Gi(x)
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
            throw new h("authorization_result_invalid", "standard upgrade key assertion is missing");
          if (!To(n)) throw new Error("vault-locked");
          s = Va(v.assertion, t);
        }, w = r.takeAuthorizationWindow();
        if (w) {
          await y(w);
          return;
        }
        dt(t.expiresAt);
        const g = Jv(t);
        await We(
          g,
          f.signal,
          (m) => bt({
            uiShowPending: mt,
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
    const l = Va(s, t);
    if (a)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !To(n)) throw new Error("vault-locked");
    return bP(e, t, n), l;
  } catch (l) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    d?.release(), c?.release();
  }
}
async function L8(e, t) {
  try {
    const n = lP(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await H8(
      n.upgradeSessionId,
      n.context,
      n.wrapMeta,
      t
    );
    return { challengeId: n.context.challengeId, assertion: r };
  } catch (n) {
    throw Ue(n, "standard_upgrade_authorization_failed");
  }
}
async function z8(e) {
  const t = uP(e);
  try {
    return await eo(
      async (n, r) => vP({
        upgradeSessionId: t.upgradeSessionId,
        requestId: t.requestId,
        blindBox: t.blindBox,
        vmk: n,
        wrapMeta: r
      }),
      { expectedWrapMeta: t.wrapMeta, renewOnSuccess: !0 }
    );
  } catch (n) {
    throw Xv(t.upgradeSessionId), Ue(n, "standard_upgrade_complete_failed");
  }
}
function N8(e) {
  const t = fP(e);
  return Xv(t.upgradeSessionId), { cancelled: !0 };
}
async function M8(e, t) {
  let n;
  try {
    const { context: r, stagedEnvelope: i } = Yv(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), a = Ct(i).vmkWrapMeta;
    return Hs(), Ts(), Ht({ broadcast: !1, reason: "manual-lock" }), await xt(async (s) => {
      dt(r.expiresAt, Date.now(), 33e4);
      const c = {
        kind: "standard-upgrade-key-verify",
        context: r,
        stagedEnvelope: i
      }, d = async (f) => {
        dt(r.expiresAt, Date.now(), 33e4);
        const p = await rn(c, s, f);
        if (s.aborted) throw Le(s);
        if (p.kind !== "unlock")
          throw new h("authorization_result_invalid", "standard upgrade key verification unlock is missing");
        await Rs({
          wrapMeta: a,
          currentRpId: Ze(),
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
      const u = Qv(r);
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
    }), n?.assertCurrent(), await eo(
      async (s, c) => xP({
        context: r,
        stagedEnvelope: i,
        vmk: s,
        activeWrapMeta: c
      }),
      { expectedWrapMeta: a, renewOnSuccess: !1 }
    );
  } catch (r) {
    throw n?.lockIfCurrent({ broadcast: !1, reason: "manual-lock" }), Ue(r, "standard_upgrade_verify_failed");
  } finally {
    n?.lockIfCurrent({ broadcast: !1, reason: "manual-lock" }), n?.release();
  }
}
let As = null, Lo = null, _n = null, kf = null;
function D8(e = !1) {
  const t = Lo;
  if (Lo = null, !(!t || !e)) {
    t.handle.dismiss();
    try {
      t.handle.target.closed || t.handle.target.close();
    } catch {
    }
  }
}
function ga() {
  const e = kf;
  kf = null, e?.();
}
function F8(e) {
  ga(), kf = JE(e);
}
function _h() {
  _n && _n.abort(new h("authorization_cancelled", "passkey rotation superseded", !0));
  const e = new AbortController();
  return _n = e, e;
}
function Ah(e) {
  _n === e && (_n = null);
}
function j8(e) {
  const t = _n;
  _n = null, t?.abort(new h("authorization_cancelled", e, !0));
}
function Vi(e = !0) {
  const t = As;
  if (As = null, !!t && (clearTimeout(t.timer), t.cleanup(), e)) {
    t.handle.dismiss();
    try {
      t.handle.target.closed || t.handle.target.close();
    } catch {
    }
  }
}
const Lx = "passkey-rotate-switched-to-revoke";
function V8(e) {
  return e instanceof Error && e.message === Lx;
}
function W8() {
  const e = _n;
  _n = null, e?.abort(new Error(Lx));
}
function en(e = "passkey rotation cancelled") {
  j8(e), Vi(!0), ga(), yh(e);
}
function zx(e, t) {
  if (Vi(!0), !t.isOpen()) return;
  const n = gh(e), r = () => Vi(!0);
  n.addEventListener("abort", r, { once: !0 });
  const i = setTimeout(() => {
    Vi(!0), ga(), yh("passkey rotation handoff timed out");
  }, gf);
  As = {
    rotationId: e,
    handle: t,
    timer: i,
    cleanup: () => n.removeEventListener("abort", r)
  };
}
function q8(e) {
  const t = As;
  if (t) {
    if (t.rotationId !== e) {
      Vi(!0);
      return;
    }
    return As = null, clearTimeout(t.timer), t.cleanup(), t.handle;
  }
}
function Nx(e) {
  const t = xe.getPinnedParentOrigin();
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
async function G8(e, t) {
  let n, r;
  try {
    const i = ph(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    De(i.wrapMeta).root_meta === void 0 && Nx(i.context.vaultHost), en("passkey rotation superseded"), Hs(), Ts(), Ht({ broadcast: !0, reason: "manual-lock" });
    const o = YO();
    r = _h(), F8(mp(i.wrapMeta));
    const a = !Sh();
    let s;
    if (await xt(
      async (f) => {
        const p = Jn([f, r.signal]);
        try {
          Zt(i.context.expiresAt);
          const y = De(i.wrapMeta).copies, w = i.context.mode === "replace" && y.length === 2, g = {
            kind: "passkey-rotate-authorize",
            context: i.context,
            wrapMeta: i.wrapMeta,
            ...i.existingProviderId !== void 0 ? { existingProviderId: i.existingProviderId } : {},
            ...i.uiContext ? { uiContext: i.uiContext } : {},
            ...w ? { twoKey: !0 } : {}
          }, m = async (b) => {
            Zt(i.context.expiresAt);
            const k = await rn(
              g,
              p.signal,
              b,
              a ? {
                onKeepOpen: (K) => {
                  n?.dismiss(), n = K;
                }
              } : {}
            );
            if (p.signal.aborted) throw Le(p.signal);
            if (k.kind !== "passkey-rotate-unlock")
              throw new h("authorization_result_invalid", "passkey rotation unlock result is missing");
            s = k;
          }, v = t.takeAuthorizationWindow();
          if (v) {
            await m(v);
            return;
          }
          const x = n0(i.context, {
            ...i.existingProviderId !== void 0 ? { existingProviderId: i.existingProviderId } : {},
            ...i.uiContext ? { uiContext: i.uiContext } : {},
            ...w ? { twoKey: !0 } : {}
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
      throw new h("authorization_result_invalid", "passkey rotation unlock result is missing");
    const c = q(s.prfOutput), d = q(s.prfSalt);
    let l;
    try {
      if (r.signal.aborted) throw Le(r.signal);
      l = await eR({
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
    if (gh(i.context.rotationId).addEventListener("abort", () => ga(), { once: !0 }), n) {
      const f = n;
      n = void 0, zx(i.context.rotationId, f);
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
    throw r && _n === r && en("passkey rotation authorize failed"), Ue(i, "passkey_rotate_authorize_failed");
  } finally {
    r && Ah(r);
  }
}
function Tg(e, t, n) {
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
async function Z8(e, t) {
  let n, r, i, o, a, s, c = !1, d = !1, l = !1, u = !1, f = !1;
  D8(!1);
  try {
    n = ux(e), Vc(n), r = yu(n.rotationId), f = Ec(n.rotationId), i = gh(n.rotationId), o = q8(n.rotationId);
  } catch ($) {
    throw $ instanceof Uo || en("passkey rotation create validation failed"), Ue($, "passkey_rotate_create_failed");
  }
  const p = r.vaultHost, y = r.expiresAtMs, w = r.prfSalt, g = n.existingProviderId ?? r.existingProviderId, m = r.mode === "replace" && r.oldCopyCount === 2, v = r.mode !== void 0, x = _h();
  let b, k = 0, K = !1;
  try {
    if (await xt(
      async (M) => {
        const W = new AbortController(), I = () => {
          const _ = Le(i), A = _ instanceof h && (_.code === "passkey_rotate_expired" || _.code === "context_expired");
          (!K || A) && W.abort(_);
        };
        i.aborted ? I() : i.addEventListener("abort", I, { once: !0 });
        const E = Jn([M, W.signal, x.signal]);
        try {
          Vc(n);
          const _ = {
            kind: "passkey-rotate-create",
            rotationId: n.rotationId,
            ...r.mode !== void 0 ? { mode: r.mode } : {},
            ...m ? { twoKey: !0 } : {},
            ...r.mode !== void 0 ? { existingProviderId: g } : {},
            ...n.uiContext ? { uiContext: n.uiContext } : {},
            vaultHost: p,
            vaultUserHandle: n.vaultUserHandle,
            authzRegistrationOptions: n.authzRegistrationOptions,
            expiresAtMs: y,
            ...w !== void 0 ? { prfSalt: w } : {},
            ...r.rejectedCredentialIds.length > 0 ? { rejectedCredentialIds: r.rejectedCredentialIds.map((S) => J(S)) } : {},
            ...v ? { retriesRemaining: r.retriesRemaining, interactiveStep2: !0 } : {}
          }, A = (S, P) => {
            if (!E.signal.aborted) {
              if (S.type === "passkey-rotate-step2-created-notice") {
                f = !0, XO(n.rotationId);
                return;
              }
              if (S.type === "passkey-rotate-step2-revoke") {
                if (!m) return;
                try {
                  wx(n.rotationId);
                } catch (T) {
                  P.reject(T);
                  return;
                }
                d = !0, P.resolve({ kind: "passkey-rotate-revoke-chosen" }, !0);
                return;
              }
              if (S.type === "passkey-rotate-step2-confirm-legacy-apple") {
                (async () => {
                  K = !0;
                  try {
                    const T = await nR({
                      rotationId: n.rotationId,
                      attemptId: S.attemptId,
                      confirmedInTopLevelWindow: !0
                    });
                    if (!T) {
                      K = !1;
                      return;
                    }
                    P.post({ type: "passkey-rotate-step2-done", id: S.id }), P.resolve(
                      {
                        kind: "passkey-rotate-step2-completed",
                        result: T
                      },
                      !0
                    );
                  } catch (T) {
                    if (K = !1, T instanceof Uo) return;
                    if (T instanceof h && (T.code === "context_expired" || T.code === "passkey_rotate_expired")) {
                      f = !0, P.post({
                        type: "passkey-rotate-step2-expired",
                        id: S.id,
                        outcome: "unknown",
                        flow: r.mode ?? "replace"
                      }), P.reject(
                        new h("passkey_rotate_expired", "passkey rotation expired", !0, void 0, { madePasskey: !0 }),
                        !0
                      );
                      return;
                    }
                    P.reject(T);
                  }
                })();
                return;
              }
              if (S.type === "passkey-rotate-step2-error") {
                if (typeof S.attemptId != "number" || S.attemptId <= k) return;
                k = S.attemptId;
                try {
                  const T = lg(n), B = QO({
                    rotationId: n.rotationId,
                    attemptId: T.attemptId,
                    code: S.code,
                    ...S.createdCredentialId ? { rejectedCredentialId: S.createdCredentialId } : {},
                    ...S.fromInvalidState ? { fromInvalidState: !0 } : {}
                  });
                  if (f = f || B.madePasskey || !!S.createdCredentialId, B.keptAlive) {
                    const z = S.code === "passkey_prf_unavailable" ? "unsupported" : S.code === "passkey_same_store_blocked" ? "held" : S.code === "passkey_same_store" || S.code === "passkey_same_store_apple" ? "same-place" : null;
                    P.post({
                      type: "passkey-rotate-step2-feedback",
                      id: S.id,
                      nextAttemptId: T.attemptId + 1,
                      refusal: z,
                      retriesRemaining: B.retriesRemaining,
                      rejectedCredentialIds: B.rejectedCredentialIds.map((L) => J(L))
                    });
                  } else
                    P.post({
                      type: "passkey-rotate-step2-expired",
                      id: S.id,
                      outcome: "unknown",
                      flow: r.mode ?? "replace"
                    }), P.reject(
                      new h("passkey_rotate_expired", "passkey creation retry limit reached", !0, void 0, {
                        madePasskey: f
                      }),
                      !0
                    );
                } catch (T) {
                  if (T instanceof h && T.code === "passkey_rotate_retries_exhausted") {
                    f = f || Ec(n.rotationId) || !!S.createdCredentialId, P.post({
                      type: "passkey-rotate-step2-expired",
                      id: S.id,
                      outcome: "unknown",
                      flow: r.mode ?? "replace"
                    }), P.reject(
                      new h("passkey_rotate_expired", "passkey creation retry limit reached", !0, void 0, {
                        madePasskey: f
                      }),
                      !0
                    );
                    return;
                  }
                  P.reject(T);
                }
                return;
              }
              if (S.type === "passkey-rotate-step2-attempt") {
                if (typeof S.attemptId != "number" || S.attemptId <= k) return;
                k = S.attemptId;
                const T = S.prfOutput instanceof Uint8Array ? S.prfOutput : q(S.prfOutput), B = S.prfSalt instanceof Uint8Array ? S.prfSalt : q(S.prfSalt);
                let z;
                try {
                  z = lg(n);
                } catch (L) {
                  if (T.fill(0), B.fill(0), L instanceof h && L.code === "passkey_rotate_retries_exhausted") {
                    f = !0, P.post({
                      type: "passkey-rotate-step2-expired",
                      id: S.id,
                      outcome: "unknown",
                      flow: r.mode ?? "replace"
                    }), P.reject(
                      new h("passkey_rotate_expired", "passkey creation retry limit reached", !0, void 0, {
                        madePasskey: !0
                      }),
                      !0
                    );
                    return;
                  }
                  L instanceof Uo || P.reject(L);
                  return;
                }
                (async () => {
                  K = !0;
                  try {
                    const L = await ug({
                      rotationId: n.rotationId,
                      serverNonce: n.serverNonce,
                      vaultUserHandle: n.vaultUserHandle,
                      rpId: Ze(),
                      createdCredential: { credentialId: S.credentialId },
                      createdRegistration: S.registration,
                      ...n.records !== void 0 ? { records: n.records } : {},
                      ...n.existingProviderId !== void 0 ? { existingProviderId: n.existingProviderId } : {},
                      prfOutput: T,
                      prfSalt: B,
                      claimedAttemptId: z.attemptId
                    });
                    P.post({ type: "passkey-rotate-step2-done", id: S.id }), P.resolve(
                      {
                        kind: "passkey-rotate-step2-completed",
                        result: { ...L, registration: S.registration }
                      },
                      !0
                    );
                  } catch (L) {
                    if (K = !1, L instanceof nx && Ho()) {
                      f = !0;
                      const D = yu(n.rotationId);
                      P.post({
                        type: "passkey-rotate-step2-feedback",
                        id: S.id,
                        nextAttemptId: L.attemptId + 1,
                        refusal: "legacy-apple-unconfirmed",
                        confirmAttemptId: L.attemptId,
                        retriesRemaining: D.retriesRemaining,
                        rejectedCredentialIds: D.rejectedCredentialIds.map((G) => J(G))
                      });
                      return;
                    }
                    if (L instanceof h && $o(L.code) && Ho()) {
                      f = !0;
                      const D = yu(n.rotationId);
                      P.post({
                        type: "passkey-rotate-step2-feedback",
                        id: S.id,
                        nextAttemptId: z.attemptId + 1,
                        refusal: L.code === "passkey_prf_unavailable" ? "unsupported" : "same-place",
                        retriesRemaining: D.retriesRemaining,
                        rejectedCredentialIds: D.rejectedCredentialIds.map((G) => J(G))
                      });
                      return;
                    }
                    if (L instanceof h && $o(L.code)) {
                      f = !0, P.post({
                        type: "passkey-rotate-step2-expired",
                        id: S.id,
                        outcome: "unknown",
                        flow: r.mode ?? "replace"
                      }), P.reject(
                        new h("passkey_rotate_expired", "passkey creation retry limit reached", !0, void 0, {
                          madePasskey: !0
                        }),
                        !0
                      );
                      return;
                    }
                    if (L instanceof h && (L.code === "context_expired" || L.code === "passkey_rotate_expired")) {
                      f = !0, P.post({
                        type: "passkey-rotate-step2-expired",
                        id: S.id,
                        outcome: "unknown",
                        flow: r.mode ?? "replace"
                      }), P.reject(
                        new h("passkey_rotate_expired", "passkey rotation expired", !0, void 0, { madePasskey: !0 }),
                        !0
                      );
                      return;
                    }
                    P.reject(L);
                  } finally {
                    B.fill(0);
                  }
                })();
              }
            }
          }, O = async (S, P) => {
            Vc(n);
            let T = !1;
            try {
              const B = await rn(_, E.signal, S, {
                knownTarget: P,
                onPosted: () => {
                  T = !0;
                },
                onKeepOpen: (z) => {
                  a = z;
                },
                onExpiredWindow: (z) => {
                  f = f || Ec(n.rotationId), s = z;
                },
                ...v ? { onStep2Message: A } : {}
              });
              if (B.kind === "passkey-rotate-step2-completed") {
                if (M.aborted) throw Le(M);
                if (x.signal.aborted) throw Le(x.signal);
                b = B;
                return;
              }
              if (E.signal.aborted) throw Le(E.signal);
              if (B.kind !== "passkey-rotate-created" && B.kind !== "passkey-rotate-revoke-chosen")
                throw new h("authorization_result_invalid", "passkey rotation creation result is missing");
              b = B;
            } catch (B) {
              throw P && !T && kh(B) ? new Error("waiting-window-gone") : B;
            }
          };
          if (o?.isOpen())
            try {
              await O(o.id, o.target);
              return;
            } catch (S) {
              if (!(S instanceof Error && S.message === "waiting-window-gone")) throw S;
            }
          const U = t.takeAuthorizationWindow();
          if (U) {
            await O(U);
            return;
          }
          const C = Xu(p, {
            ...r.mode !== void 0 ? { mode: r.mode } : {},
            ...m ? { twoKey: !0 } : {},
            existingProviderId: g,
            ...n.uiContext ? { uiContext: n.uiContext } : {}
          });
          await We(
            C,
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
      throw new h("authorization_result_invalid", "passkey rotation creation result is missing");
    if (b.kind === "passkey-rotate-revoke-chosen") {
      if (d = !0, a) {
        const M = a;
        a = void 0, zx(n.rotationId, M);
      }
      return { action: "revoke", rotationId: n.rotationId };
    }
    if (b.kind === "passkey-rotate-step2-completed")
      return c = !0, l = !0, Tg(
        b.result,
        b.result.registration,
        b.result.confirmLegacyNotApple
      );
    if (b.kind !== "passkey-rotate-created")
      throw new h("authorization_result_invalid", "passkey rotation creation result is missing");
    const $ = b, H = $.prfOutput instanceof Uint8Array ? $.prfOutput : q($.prfOutput), R = $.prfSalt instanceof Uint8Array ? $.prfSalt : q($.prfSalt);
    try {
      if (x.signal.aborted) throw Le(x.signal);
      const M = await ug({
        rotationId: n.rotationId,
        serverNonce: n.serverNonce,
        vaultUserHandle: n.vaultUserHandle,
        rpId: Ze(),
        createdCredential: { credentialId: $.credentialId },
        createdRegistration: $.registration,
        ...n.records !== void 0 ? { records: n.records } : {},
        ...n.existingProviderId !== void 0 ? { existingProviderId: n.existingProviderId } : {},
        prfOutput: H,
        prfSalt: R
      });
      return c = !0, Tg(M, $.registration);
    } finally {
      R.fill(0);
    }
  } catch ($) {
    const H = $ instanceof h && $o($.code) && Ho();
    if ($ instanceof h && $.code === "passkey_rotate_expired") {
      const R = !!($.madePasskey || f || Ec(n.rotationId));
      throw en("passkey rotation expired"), s?.isOpen() && (u = !0, Lo = {
        handle: s,
        flow: r.mode ?? "replace"
      }, s = void 0), new h("passkey_rotate_expired", $.message, !0, void 0, { madePasskey: R });
    }
    throw V8($) || H ? d = !0 : !c && _n === x && en("passkey rotation create failed"), Ue($, "passkey_rotate_create_failed");
  } finally {
    if (Ah(x), o && !d && !u && !l) {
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
    c && (ga(), Vi(!l));
  }
}
async function Y8(e, t) {
  let n;
  try {
    if (Ho())
      throw new h("rotation_fresh_sandbox_required", "verify in a fresh sandbox");
    const r = hh(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    De(r.stagedNewWrapMeta).root_meta === void 0 && Nx(r.context.vaultHost), Hs(), Ts(), Ht({ broadcast: !0, reason: "manual-lock" }), n = _h();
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
            const y = await rn(d, c.signal, p);
            if (c.signal.aborted) throw Le(c.signal);
            if (y.kind !== "passkey-rotate-unlock")
              throw new h("authorization_result_invalid", "passkey rotation verification result is missing");
            i = y;
          }, u = t.takeAuthorizationWindow();
          if (u) {
            await l(u);
            return;
          }
          const f = r0(r.context, {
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
      throw new h("authorization_result_invalid", "passkey rotation verification result is missing");
    const o = q(i.prfOutput), a = q(i.prfSalt);
    try {
      if (n.signal.aborted) throw Le(n.signal);
      return await iR({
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
    throw Ue(r, "passkey_rotate_verify_failed");
  } finally {
    n && Ah(n);
  }
}
async function X8(e) {
  let t = !1;
  try {
    const n = fx(e);
    W8(), wx(n.rotationId);
    const r = await rR(n);
    return t = !0, r;
  } catch (n) {
    throw en("passkey rotation revoke failed"), Ue(n, "passkey_rotate_revoke_failed");
  } finally {
    t && (ga(), Vi(!0));
  }
}
function J8() {
  return en("passkey rotation cancelled"), { ok: !0 };
}
async function Q8(e) {
  if (Ho())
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
  const o = Lo;
  if (!o || !o.handle.isOpen())
    return Lo = null, { ok: !0, delivered: !1 };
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
    return Lo = null, { ok: !0, delivered: !1 };
  }
}
async function eB(e) {
  const t = e8(e);
  try {
    const n = await wI(t.webauthn);
    return { challengeId: t.challengeId, assertion: n };
  } catch (n) {
    throw Ue(n, "delete_authz_failed");
  }
}
function tB() {
  const e = Rf();
  if (e.get("mode") !== "setup") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && xl({ locale: t, theme: n });
  const r = e.get("id"), i = document.getElementById("page"), o = i?.querySelector(".card"), a = i?.querySelector("h1"), s = i?.querySelector(".sub"), c = i?.querySelector(".body");
  if (!r || !o || !a || !s || !c) return;
  document.body.classList.add("setup-mode"), ne(a, "setup.title"), ne(s, "setup.subtitle"), ne(c, "setup.topLevelBody");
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
    f = y8(u);
  } catch {
    d.disabled = !0, ne(l, "setup.requestInvalid");
    return;
  }
  const p = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${Ix}${r}`), y = (w) => {
    const g = Ue(w, "setup_create_failed"), m = {
      type: "setup-error",
      build: he,
      id: r,
      code: g.code,
      message: g.message,
      retryable: g.retryable
    };
    m8(r, g), p?.postMessage(m);
    try {
      window.opener?.postMessage(m, window.location.origin);
    } catch {
    }
    d.disabled = !1, ne(l, Ce(g.message));
  };
  d.addEventListener("click", () => {
    d.disabled = !0, ne(l, "setup.passkeyPrompt");
    let w;
    try {
      w = _p({
        rpId: Ze(),
        vaultUserHandle: f.vaultUserHandle,
        displayName: f.displayName,
        authzCreationOptions: f.authzCreationOptions
      });
    } catch (g) {
      y(g);
      return;
    }
    w.then((g) => {
      const m = { type: "setup-created", build: he, id: r, result: g };
      g8(r, g), p?.postMessage(m);
      try {
        window.opener?.postMessage(m, window.location.origin);
      } catch {
      }
      ne(l, "setup.created"), setTimeout(() => window.close(), 250);
    }).catch(y);
  });
}
function nB() {
  const e = Rf();
  if (e.get("mode") !== "authorize") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && xl({ locale: t, theme: n });
  const r = e.get("id"), o = document.getElementById("page")?.querySelector(".card"), a = o?.querySelector(".body");
  if (!r || !o || !a || (a.classList.add("waiting"), ne(a, window.opener ? "authorize.waiting" : "authorize.waitingLong"), !window.opener)) return;
  const s = () => {
    const b = window.opener;
    if (!b) return [];
    const k = [b];
    try {
      for (let K = 0; K < b.frames.length; K += 1) k.push(b.frames[K]);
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
  let l = !1, u = !1, f = "none", p = null, y = null, w = null;
  const g = setTimeout(() => ne(a, "authorize.waitingLong"), jR), m = () => {
    if (!l)
      for (const b of u ? c ? [c] : [] : s())
        try {
          b.postMessage({ type: "authorization-ready", build: he, id: r }, window.location.origin);
        } catch {
        }
  }, v = (b) => {
    if (l) return;
    l = !0, w && clearInterval(w), y && clearTimeout(y), clearTimeout(g), a.classList.remove("waiting"), document.body.classList.add("setup-mode");
    const k = new AbortController(), K = u;
    if (!(!K || (f === "passkey-rotate" ? "kind" in b && b.kind === "passkey-rotate-create" && b.rotationId === p : "kind" in b ? b.kind === "protected-display" : b.passkey === "none" && !b.keepOpen))) {
      d({ type: "authorization-error", build: he, id: r, code: "authorization_request_invalid", message: "authorization follow-up is not allowed", retryable: !1 }), setTimeout(() => window.close(), 250);
      return;
    }
    const H = !K && ("kind" in b && b.kind === "passkey-rotate-authorize" && b.keepOpen === !0 || !("kind" in b) && b.keepOpen === !0);
    H || window.removeEventListener("message", x);
    const R = (S) => {
      window.removeEventListener("message", x);
      const P = Ue(S, S instanceof Error && S.message === "operation-cancelled" ? "authorization_cancelled" : "authorization_failed");
      d({
        type: "authorization-error",
        build: he,
        id: r,
        ...P.toPayload()
      }), setTimeout(() => window.close(), 250);
    }, M = (S, P) => {
      S.then(
        () => {
          try {
            d({ type: "authorization-approved", build: he, id: r, result: P() }), H ? W() : setTimeout(() => window.close(), 250);
          } catch (T) {
            R(T);
          }
        },
        R
      );
    }, W = () => {
      const S = "kind" in b && b.kind === "passkey-rotate-authorize";
      if (u = !0, f = S ? "passkey-rotate" : "legacy", p = S ? b.context.rotationId : null, l = !1, S) {
        const P = TP(), T = fn(P.title, P.subtitle);
        T.body.classList.add("waiting"), ne(T.body, P.status), y = setTimeout(() => {
          l = !0, w && clearInterval(w), window.removeEventListener("message", x), T.body.classList.remove("waiting"), window.close();
        }, gf);
      } else {
        const P = fn("authorize.continuingTitle", "kind" in b ? Ce("") : b.prompt.subtitle);
        P.body.classList.add("waiting"), ne(P.body, "authorize.continuing"), y = setTimeout(() => {
          l = !0, w && clearInterval(w), window.removeEventListener("message", x), P.body.classList.remove("waiting"), ne(P.body, "authorize.continueInAvibe"), setTimeout(() => window.close(), WR);
        }, VR);
      }
      m(), w = setInterval(m, 500);
    };
    if ("kind" in b && b.kind === "protected-display") {
      const S = Math.min(Date.now() + dr, b.notAfter ?? Number.POSITIVE_INFINITY);
      if (S <= Date.now()) {
        R(new h("authorization_window_timeout", "the unlocked session already ended", !0));
        return;
      }
      const P = () => k.abort(new h("authorization_window_timeout", "secure window display expired", !0)), T = () => {
        Date.now() >= S && P();
      }, B = () => k.abort(new h("authorization_window_closed", "secure window was closed", !0)), z = setTimeout(P, Math.max(0, S - Date.now()));
      window.addEventListener("pagehide", B, { once: !0 });
      for (const D of ["pageshow", "focus", "visibilitychange"]) window.addEventListener(D, T);
      const L = kR({
        name: b.name,
        abortSignal: k.signal,
        rows: b.rows.map((D) => {
          const G = D.copyChallenge;
          return {
            label: D.label,
            value: new TextEncoder().encode(D.value),
            ...D.fieldType !== void 0 ? { fieldType: D.fieldType } : {},
            ...G ? {
              prepareCopy: async (j) => {
                await Ag({ wrapMeta: b.wrapMeta, challenge: G, abortSignals: [j, k.signal] });
              }
            } : {}
          };
        })
      }).finally(() => {
        clearTimeout(z), window.removeEventListener("pagehide", B);
        for (const D of ["pageshow", "focus", "visibilitychange"]) window.removeEventListener(D, T);
      });
      M(L, () => ({ kind: "displayed" }));
      return;
    }
    if ("kind" in b) {
      if (b.kind === "protected-hd-wallet") {
        let B;
        const z = () => k.abort(new h("authorization_cancelled", "protected HD window closed", !0)), L = setTimeout(() => k.abort(new h("authorization_window_timeout", "protected HD window expired", !0)), Xi(b));
        window.addEventListener("pagehide", z, { once: !0 });
        const D = _R(b, k.signal, NR).then((G) => {
          B = G;
        }).catch((G) => {
          throw Oo(G) || G instanceof Error && ["operation-cancelled", "passkey-cancelled"].includes(G.message) ? new h("authorization_cancelled", "protected HD operation cancelled", !0) : G;
        }).finally(() => {
          clearTimeout(L), window.removeEventListener("pagehide", z);
        });
        M(D, () => {
          if (k.signal.aborted) throw Le(k.signal);
          if (Xi(b), !B) throw new h("authorization_result_invalid", "protected HD result is missing");
          return B;
        });
        return;
      }
      if (b.kind === "standard-reveal") {
        let B;
        try {
          B = Fn(b.context);
        } catch (N) {
          R(N);
          return;
        }
        let z, L;
        const D = Lv(b.context, { hideCancel: window.self === window.top }), G = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), j = setTimeout(
          () => k.abort(new h("standard_reveal_context_expired", "reveal authorization has expired", !0)),
          B
        );
        window.addEventListener("pagehide", G, { once: !0 }), M(
          We(
            D,
            k.signal,
            (N) => bt({
              uiShowPending: mt,
              visibilityTarget: N,
              requireParentSurface: !0
            }),
            async () => {
              Fn(b.context);
              const N = await eO(b.context, k.signal, b.prfProbe);
              z = N.assertion, L = N.prfProbe;
            }
          ).finally(() => {
            clearTimeout(j), window.removeEventListener("pagehide", G);
          }),
          () => {
            if (!z) throw new h("authorization_result_invalid", "standard reveal assertion is missing");
            return { kind: "assertion", assertion: z, ...L ? { prfProbe: L } : {} };
          }
        );
        return;
      }
      if (b.kind === "standard-upgrade") {
        let B;
        try {
          B = Sn(b.context);
        } catch (j) {
          R(j);
          return;
        }
        let z;
        const L = zv(b.context, { hideCancel: window.self === window.top }), D = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), G = setTimeout(
          () => k.abort(new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0)),
          B
        );
        window.addEventListener("pagehide", D, { once: !0 }), M(
          We(
            L,
            k.signal,
            (j) => bt({
              uiShowPending: mt,
              visibilityTarget: j,
              requireParentSurface: !0
            }),
            async () => {
              Sn(b.context), z = await fO(b.context, k.signal, b.prfUnlock);
            }
          ).finally(() => {
            clearTimeout(G), window.removeEventListener("pagehide", D);
          }),
          () => {
            if (!z) throw new h("authorization_result_invalid", "standard upgrade assertion is missing");
            return z;
          }
        );
        return;
      }
      if (b.kind === "standard-upgrade-key") {
        let B;
        try {
          B = dt(b.context.expiresAt);
        } catch (j) {
          R(j);
          return;
        }
        let z;
        const L = Jv(b.context, { hideCancel: window.self === window.top }), D = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), G = setTimeout(
          () => k.abort(new h("standard_upgrade_context_expired", "upgrade authorization has expired", !0)),
          B
        );
        window.addEventListener("pagehide", D, { once: !0 }), M(
          We(
            L,
            k.signal,
            (j) => bt({
              uiShowPending: mt,
              visibilityTarget: j,
              requireParentSurface: !0
            }),
            async () => {
              dt(b.context.expiresAt), z = await hP(b.context, k.signal, b.prfUnlock);
            }
          ).finally(() => {
            clearTimeout(G), window.removeEventListener("pagehide", D);
          }),
          () => {
            if (!z) throw new h("authorization_result_invalid", "standard upgrade key assertion is missing");
            return z;
          }
        );
        return;
      }
      if (b.kind === "standard-upgrade-key-verify") {
        let B, z;
        try {
          B = dt(b.context.expiresAt, Date.now(), 33e4), z = Ct(b.stagedEnvelope).vmkWrapMeta;
        } catch (N) {
          R(N);
          return;
        }
        let L;
        const D = Qv(b.context, { hideCancel: window.self === window.top }), G = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), j = setTimeout(
          () => k.abort(new h("standard_upgrade_context_expired", "upgrade verification has expired", !0)),
          B
        );
        window.addEventListener("pagehide", G, { once: !0 }), M(
          We(
            D,
            k.signal,
            (N) => bt({
              uiShowPending: mt,
              visibilityTarget: N,
              requireParentSurface: !0
            }),
            async () => {
              dt(b.context.expiresAt, Date.now(), 33e4);
              const N = yr(z), V = await Yo(N, Ze(), k.signal);
              try {
                L = {
                  kind: "unlock",
                  prfOutput: J(V.prfOutput),
                  prfSalt: J(V.prfSalt),
                  ...V.credentialId ? { credentialId: V.credentialId } : {},
                  ...V.uv !== void 0 ? { uv: V.uv } : {},
                  ...V.authFlags ? { authFlags: V.authFlags } : {}
                };
              } finally {
                V.prfOutput.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(j), window.removeEventListener("pagehide", G);
          }),
          () => {
            if (!L) throw new h("authorization_result_invalid", "standard upgrade key verification unlock is missing");
            return L;
          }
        );
        return;
      }
      if (b.kind === "passkey-rotate-authorize") {
        let B;
        try {
          B = Zt(b.context.expiresAt);
        } catch (j) {
          R(j);
          return;
        }
        let z;
        const L = n0(b.context, {
          hideCancel: window.self === window.top,
          ...b.existingProviderId !== void 0 ? { existingProviderId: b.existingProviderId } : {},
          ...b.uiContext ? { uiContext: b.uiContext } : {},
          ...b.twoKey ? { twoKey: !0 } : {}
        }), D = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), G = setTimeout(
          () => k.abort(new h("context_expired", "passkey rotation expired", !0)),
          B
        );
        window.addEventListener("pagehide", D, { once: !0 }), M(
          We(
            L,
            k.signal,
            (j) => bt({
              uiShowPending: mt,
              visibilityTarget: j,
              requireParentSurface: !0
            }),
            async () => {
              const j = Zt(b.context.expiresAt), N = yr(b.wrapMeta), V = cx(b.context), Z = b.context.factors.length === 1 ? b.context.factors[0].credentialId : void 0, ae = await vd(
                N,
                Ze(),
                V,
                k.signal,
                j,
                Z
              );
              try {
                z = {
                  kind: "passkey-rotate-unlock",
                  assertion: ae.assertion,
                  prfOutput: J(ae.prfOutput),
                  prfSalt: J(ae.prfSalt)
                };
              } finally {
                ae.prfOutput.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(G), window.removeEventListener("pagehide", D);
          }),
          () => {
            if (!z) throw new h("authorization_result_invalid", "passkey rotation unlock result is missing");
            return z;
          }
        );
        return;
      }
      if (b.kind === "passkey-rotate-create") {
        const B = b.expiresAtMs - Date.now();
        if (!Number.isFinite(B) || B <= 0) {
          if (b.interactiveStep2 && window.self === window.top) {
            const j = b.mode ?? "replace", N = nw({ vaultHost: b.vaultHost, outcome: "unknown", flow: j }), V = fn(N.title, N.subtitle);
            document.body.classList.add("confirming", "compact-confirm"), V.card.classList.add("confirm-card", "compact-card"), vo(V.body, N.passkeyRotate);
            const Z = vt("passkeyTwoKeys.close");
            Z.addEventListener("click", () => window.close()), V.footer.append(Z), d({
              type: "authorization-error",
              build: he,
              id: r,
              code: "passkey_rotate_expired",
              message: "passkey rotation expired",
              retryable: !0
            });
            return;
          }
          R(new h("context_expired", "passkey rotation expired", !0));
          return;
        }
        if (b.interactiveStep2 && window.self === window.top) {
          let j = !1, N = !1, V = !1, Z = "step2", ae = 1, ce = b.retriesRemaining ?? kr, He, at, pt = (b.rejectedCredentialIds ?? []).map((Ie) => q(Ie)), Tt = null;
          const Il = (Ie, Se) => {
            if (c) {
              try {
                if (Se && Se.length > 0) {
                  c.postMessage(Ie, window.location.origin, Se);
                  return;
                }
              } catch {
              }
              try {
                c.postMessage(Ie, window.location.origin);
              } catch {
              }
            }
          }, er = () => {
            clearTimeout(Pr), window.removeEventListener("message", sn), window.removeEventListener("pagehide", cn), Tt?.abort(new h("authorization_cancelled", "step 2 cancelled", !0)), Tt = null;
            for (const Ie of pt) Ie.fill(0);
            pt = [];
          }, ma = (Ie = "unknown", Se = b.mode ?? "replace") => {
            if (V) return;
            j = !0, N = !1, clearTimeout(Pr), Tt?.abort(new h("passkey_rotate_expired", "passkey rotation expired", !0)), Tt = null;
            for (const nt of pt) nt.fill(0);
            pt = [];
            const tt = nw({ vaultHost: b.vaultHost, outcome: Ie, flow: Se }), dn = fn(tt.title, tt.subtitle);
            document.body.classList.add("confirming", "compact-confirm"), dn.card.classList.add("confirm-card", "compact-card"), vo(dn.body, tt.passkeyRotate);
            const Ns = vt("passkeyTwoKeys.close");
            Ns.addEventListener("click", () => {
              V = !0, er(), window.close();
            }), dn.footer.append(Ns);
          }, Mt = () => {
            j || V || ma("unknown", b.mode ?? "replace");
          }, Be = () => {
            if (j || V) return;
            if (Date.now() >= b.expiresAtMs) {
              Mt();
              return;
            }
            if (Z === "reencrypting") {
              const nt = fn("passkeyTwoKeys.replaceTitle", Ce(b.vaultHost));
              document.body.classList.add("confirming", "compact-confirm"), nt.card.classList.add("confirm-card", "compact-card"), vo(nt.body, { stage: "two-keys-reencrypting", vaultHost: b.vaultHost });
              return;
            }
            const Ie = Z === "revoke" ? CP(b.vaultHost, {
              ...b.uiContext?.targetKey ? { targetKey: b.uiContext.targetKey } : {},
              ...b.uiContext?.otherKey ? { otherKey: b.uiContext.otherKey } : {}
            }) : Xu(b.vaultHost, {
              ...b.mode !== void 0 ? { mode: b.mode } : {},
              ...b.twoKey ? { twoKey: !0 } : {},
              phone: Sh(),
              ...b.existingProviderId !== void 0 ? { existingProviderId: b.existingProviderId } : {},
              ...b.uiContext ? { uiContext: b.uiContext } : {},
              ...He ? { refusal: He } : {},
              ...at !== void 0 ? { confirmAttemptId: at } : {}
            }), Se = fn(Ie.title, Ie.subtitle);
            document.body.classList.add("confirming", "compact-confirm"), Se.card.classList.add("confirm-card", "compact-card"), vo(Se.body, Ie.passkeyRotate);
            const tt = vt(Ie.cancelLabel ?? "common.cancel");
            tt.classList.add("secondary"), tt.disabled = N, tt.addEventListener("click", () => {
              if (!(j || V || N)) {
                if (Date.now() >= b.expiresAtMs) {
                  Mt();
                  return;
                }
                if (Z === "revoke") {
                  Z = "step2", Be();
                  return;
                }
                V = !0, er(), R(new h("authorization_cancelled", "passkey creation cancelled", !0));
              }
            });
            const dn = vt(Ie.confirmLabel), Ns = Z === "step2" && ce <= 0;
            if (dn.disabled = N || Ns, dn.addEventListener("click", () => {
              if (j || V || N || Z === "step2" && ce <= 0) return;
              if (Date.now() >= b.expiresAtMs) {
                Mt();
                return;
              }
              if (Z === "revoke") {
                N = !0, Z = "reencrypting", Be(), d({
                  type: "passkey-rotate-step2-revoke",
                  build: he,
                  id: r,
                  attemptId: ae
                });
                return;
              }
              const nt = ae;
              N = !0, dn.disabled = !0, tt.disabled = !0;
              const Lt = new AbortController();
              Tt = Lt;
              const io = b.prfSalt ? q(b.prfSalt) : Lu(), Fx = pt.map((lt) => new Uint8Array(lt));
              (async () => {
                try {
                  const lt = await jy({
                    rpId: Ze(),
                    vaultUserHandle: b.vaultUserHandle,
                    displayName: "Avibe Vault",
                    authzCreationOptions: b.authzRegistrationOptions,
                    prfSalt: io,
                    abortSignal: Lt.signal,
                    extraExcludeCredentialIds: Fx,
                    onCredentialCreated: (jx) => {
                      d({
                        type: "passkey-rotate-step2-created-notice",
                        build: he,
                        id: r,
                        attemptId: nt,
                        credentialId: jx
                      });
                    }
                  });
                  if (j || V || Lt.signal.aborted || Date.now() >= b.expiresAtMs) {
                    lt.prfOutput.fill(0), Date.now() >= b.expiresAtMs && Mt();
                    return;
                  }
                  const gi = lt.prfOutput, Ms = new Uint8Array(lt.prfSalt);
                  try {
                    Il(
                      {
                        type: "passkey-rotate-step2-attempt",
                        build: he,
                        id: r,
                        attemptId: nt,
                        credentialId: lt.credentialId,
                        registration: lt.authzRegistration,
                        prfOutput: gi,
                        prfSalt: Ms
                      },
                      [gi.buffer, Ms.buffer]
                    );
                  } finally {
                    gi.byteLength > 0 && gi.fill(0), Ms.byteLength > 0 && Ms.fill(0);
                  }
                } catch (lt) {
                  if (j || V || Lt.signal.aborted) return;
                  if (Date.now() >= b.expiresAtMs) {
                    Mt();
                    return;
                  }
                  if (lt instanceof Hc) {
                    d({
                      type: "passkey-rotate-step2-error",
                      build: he,
                      id: r,
                      attemptId: nt,
                      code: "passkey_prf_unavailable",
                      ...lt.createdCredentialId ? { createdCredentialId: lt.createdCredentialId } : {}
                    });
                    return;
                  }
                  if (vI(lt)) {
                    d({
                      type: "passkey-rotate-step2-error",
                      build: he,
                      id: r,
                      attemptId: nt,
                      code: "passkey_same_store_blocked",
                      fromInvalidState: !0
                    });
                    return;
                  }
                  if (Oo(lt) || lt instanceof Error && lt.message === "passkey-cancelled") {
                    const gi = bI(lt);
                    d({
                      type: "passkey-rotate-step2-error",
                      build: he,
                      id: r,
                      attemptId: nt,
                      code: "passkey_cancelled",
                      ...gi ? { createdCredentialId: gi } : {}
                    });
                    return;
                  }
                  V = !0, er(), R(lt);
                } finally {
                  Tt === Lt && (Tt = null), io.fill(0);
                }
              })();
            }), Se.footer.append(tt, dn), Ie.quietConfirmLabel && Ie.quietConfirmAttemptId !== void 0) {
              if (Ie.quietConfirmHint) {
                const io = document.createElement("p");
                io.className = "pk-two-aside dynamic", ne(io, Ie.quietConfirmHint), Se.footer.append(io);
              }
              const nt = Ie.quietConfirmAttemptId, Lt = document.createElement("button");
              Lt.type = "button", Lt.className = "pk-two-quiet-btn dynamic", Lt.disabled = N, ne(Lt, Ie.quietConfirmLabel), Lt.addEventListener("click", () => {
                if (!(j || V || N)) {
                  if (Date.now() >= b.expiresAtMs) {
                    Mt();
                    return;
                  }
                  N = !0, Lt.disabled = !0, dn.disabled = !0, tt.disabled = !0, d({
                    type: "passkey-rotate-step2-confirm-legacy-apple",
                    build: he,
                    id: r,
                    attemptId: nt
                  });
                }
              }), Se.footer.append(Lt);
            }
            if (Ie.secondaryLinkLabel && Z === "step2") {
              const nt = document.createElement("button");
              nt.type = "button", nt.className = "pk-two-link dynamic", nt.disabled = N, ne(nt, Ie.secondaryLinkLabel), nt.addEventListener("click", () => {
                if (!(j || V || N)) {
                  if (Date.now() >= b.expiresAtMs) {
                    Mt();
                    return;
                  }
                  Z = "revoke", Be();
                }
              }), Se.footer.append(nt);
            }
          }, sn = (Ie) => {
            if (Ie.origin !== window.location.origin || c && Ie.source !== c) return;
            const Se = Ie.data;
            if (!(!Se || Se.id !== r || !_i(Se.build)))
              if (Se.type === "passkey-rotate-step2-feedback") {
                if (j || V) return;
                N = !1, ae = Math.max(ae + 1, Se.nextAttemptId), ce = Se.retriesRemaining, He = Se.refusal ?? void 0, at = Se.confirmAttemptId;
                for (const tt of pt) tt.fill(0);
                pt = Se.rejectedCredentialIds.map((tt) => q(tt)), Be();
              } else if (Se.type === "passkey-rotate-step2-done") {
                V = !0, er();
                const tt = fn("passkeyTwoKeys.preparingTitle", Ce(b.vaultHost));
                document.body.classList.add("confirming", "compact-confirm"), tt.card.classList.add("confirm-card", "compact-card"), vo(tt.body, { stage: "two-keys-preparing", vaultHost: b.vaultHost }), setTimeout(() => window.close(), gf);
              } else Se.type === "passkey-rotate-step2-expired" ? ma(Se.outcome, Se.flow) : Se.type === "authorization-dismiss" && (V = !0, er(), window.close());
          }, cn = () => {
            V || (V = !0, er(), j || d({
              type: "authorization-error",
              build: he,
              id: r,
              code: "authorization_window_closed",
              message: "authorization window closed",
              retryable: !0
            }));
          }, Pr = setTimeout(Mt, B);
          window.addEventListener("message", sn), window.addEventListener("pagehide", cn, { once: !0 }), Be();
          return;
        }
        let z;
        const L = Xu(b.vaultHost, {
          hideCancel: window.self === window.top,
          ...b.mode !== void 0 ? { mode: b.mode } : {},
          ...b.twoKey ? { twoKey: !0 } : {},
          ...b.existingProviderId !== void 0 ? { existingProviderId: b.existingProviderId } : {},
          ...b.uiContext ? { uiContext: b.uiContext } : {}
        }), D = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), G = setTimeout(
          () => k.abort(new h("context_expired", "passkey rotation expired", !0)),
          B
        );
        window.addEventListener("pagehide", D, { once: !0 }), M(
          We(
            L,
            k.signal,
            (j) => bt({
              uiShowPending: mt,
              visibilityTarget: j,
              requireParentSurface: !0
            }),
            async () => {
              if (Date.now() >= b.expiresAtMs)
                throw new h("context_expired", "passkey rotation expired", !0);
              const j = b.prfSalt ? q(b.prfSalt) : Lu(), N = (b.rejectedCredentialIds ?? []).map((V) => q(V));
              try {
                const V = await jy({
                  rpId: Ze(),
                  vaultUserHandle: b.vaultUserHandle,
                  displayName: "Avibe Vault",
                  authzCreationOptions: b.authzRegistrationOptions,
                  prfSalt: j,
                  abortSignal: k.signal,
                  extraExcludeCredentialIds: N
                });
                try {
                  z = {
                    kind: "passkey-rotate-created",
                    credentialId: V.credentialId,
                    registration: V.authzRegistration,
                    prfOutput: J(V.prfOutput),
                    prfSalt: J(V.prfSalt)
                  };
                } finally {
                  V.prfOutput.fill(0);
                }
              } finally {
                j.fill(0);
                for (const V of N) V.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(G), window.removeEventListener("pagehide", D);
          }),
          () => {
            if (!z) throw new h("authorization_result_invalid", "passkey rotation creation result is missing");
            return z;
          }
        );
        return;
      }
      if (b.kind === "passkey-rotate-verify") {
        let B;
        try {
          B = Zt(b.context.expiresAt);
        } catch (j) {
          R(j);
          return;
        }
        let z;
        const L = r0(b.context, {
          hideCancel: window.self === window.top,
          ...b.uiContext?.newProviderId !== void 0 ? { newProviderId: b.uiContext.newProviderId } : {}
        }), D = () => k.abort(new h("authorization_window_closed", "authorization window closed", !0)), G = setTimeout(
          () => k.abort(new h("context_expired", "passkey rotation expired", !0)),
          B
        );
        window.addEventListener("pagehide", D, { once: !0 }), M(
          We(
            L,
            k.signal,
            (j) => bt({
              uiShowPending: mt,
              visibilityTarget: j,
              requireParentSurface: !0
            }),
            async () => {
              const j = Zt(b.context.expiresAt), N = yr(b.stagedNewWrapMeta), V = dx(b.context), Z = await vd(
                N,
                Ze(),
                V,
                k.signal,
                j,
                b.context.factor.credentialId
              );
              try {
                z = {
                  kind: "passkey-rotate-unlock",
                  assertion: Z.assertion,
                  prfOutput: J(Z.prfOutput),
                  prfSalt: J(Z.prfSalt)
                };
              } finally {
                Z.prfOutput.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(G), window.removeEventListener("pagehide", D);
          }),
          () => {
            if (!z) throw new h("authorization_result_invalid", "passkey rotation verification result is missing");
            return z;
          }
        );
        return;
      }
      if (b.kind !== "signing-policy-downgrade") {
        R(new h("authorization_request_invalid", "authorization request kind is invalid"));
        return;
      }
      try {
        si(b.context);
      } catch (B) {
        R(B);
        return;
      }
      let S, P;
      const T = Kv(b.context);
      M(
        We(
          T,
          k.signal,
          (B) => bt({
            uiShowPending: mt,
            visibilityTarget: B,
            requireParentSurface: !0
          }),
          async () => {
            si(b.context);
            const B = await V3(b.context, k.signal, b.prfProbe);
            S = B.assertion, P = B.prfProbe;
          }
        ),
        () => {
          if (!S) throw new h("authorization_result_invalid", "policy assertion is missing");
          return { kind: "assertion", assertion: S, ...P ? { prfProbe: P } : {} };
        }
      );
      return;
    }
    if (b.passkey !== "unlock") {
      let S = { kind: "confirmed" };
      const P = async () => {
        if (b.passkey !== "none") {
          if (!b.prompt.challenge) throw new h("invalid_payload", "authorization challenge is missing");
          await Ag({
            wrapMeta: b.wrapMeta,
            challenge: b.prompt.challenge,
            abortSignals: [k.signal]
          });
        }
      };
      M(We(uf(b.prompt), k.signal, void 0, P), () => S);
      return;
    }
    let I;
    const E = yr(b.wrapMeta), _ = /* @__PURE__ */ new Set();
    let A = b.preferredCredentialId, O = { kind: "initial" };
    const U = b.uiContext?.subject ?? (typeof b.prompt.subtitle == "object" && "text" in b.prompt.subtitle ? b.prompt.subtitle.text : Q("passkeyRotate.vault"));
    M((async () => {
      for (; !k.signal.aborted; ) {
        let S;
        const P = O.kind === "initial" ? uf(b.prompt) : O.kind === "open-with-other" ? i0({
          subject: U,
          failedKey: Vd(b.uiContext, E, O.failedIndex),
          otherKey: Vd(b.uiContext, E, O.otherIndex)
        }) : o0({ subject: U, only: O.only });
        if (await We(P, k.signal, void 0, async () => {
          let T, B;
          try {
            T = await Yo(E, Ze(), k.signal, A), B = (await al(b.wrapMeta, {
              kind: "passkey",
              prfOutput: T.prfOutput,
              prfSalt: T.prfSalt,
              ...T.credentialId ? { credentialId: T.credentialId } : {},
              ...T.uv !== void 0 ? { uv: T.uv } : {},
              ...T.authFlags ? { authFlags: T.authFlags } : {}
            })).vmk, B.fill(0), B = void 0;
            const L = Array.from(_).sort((D, G) => D - G);
            I = {
              kind: "unlock",
              prfOutput: J(T.prfOutput),
              prfSalt: J(T.prfSalt),
              ...T.credentialId ? { credentialId: T.credentialId } : {},
              ...T.uv !== void 0 ? { uv: T.uv } : {},
              ...T.authFlags ? { authFlags: T.authFlags } : {},
              ...L.length > 0 ? { driftedCopyIndices: L } : {}
            };
          } catch (z) {
            if (Oo(z) || z instanceof Error && z.message === "passkey-cancelled") {
              if (O.kind !== "initial") {
                S = O;
                return;
              }
              throw z;
            }
            if (z instanceof h && z.code === "passkey_prf_mismatch") {
              const L = z.diagnostics?.copy_index ?? 0;
              _.add(L);
              const D = E.findIndex((G, j) => j !== L && !_.has(j));
              D >= 0 ? (A = E[D].credentialId, S = { kind: "open-with-other", failedIndex: L, otherIndex: D }) : (A = void 0, S = { kind: "nothing-opens", only: E.length <= 1 });
              return;
            }
            throw z;
          } finally {
            B?.fill(0), T?.prfOutput.fill(0);
          }
        }), I) return;
        if (S) {
          O = S;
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
    if (!k || k.id !== r || !_i(k.build)) return;
    if (k.type === "authorization-dismiss") {
      u && !l && b.source === c && (l = !0, w && clearInterval(w), y && clearTimeout(y), window.removeEventListener("message", x), window.close());
      return;
    }
    if (k.type !== "authorization-request" || l) return;
    const K = u ? b.source === c ? c : void 0 : s().find(($) => $ === b.source);
    if (K) {
      c = K;
      try {
        v(i8(k.request));
      } catch ($) {
        const H = Ue($, "authorization_request_invalid");
        d({
          type: "authorization-error",
          build: he,
          id: r,
          ...H.toPayload()
        });
      }
    }
  };
  window.addEventListener("message", x), m(), w = setInterval(m, 500);
}
function rB() {
  if (window.self !== window.top || Rf().has("mode")) return;
  const e = document.querySelector("#page .body");
  e && ne(e, "sandbox.intro");
}
xe.register("handshake", (e) => {
  const t = e ?? {}, n = typeof t.expectedBuildHash == "string" ? t.expectedBuildHash : null;
  if (typeof t.parentOrigin != "string" || typeof t.nonce != "string" || t.nonce.length < 16)
    throw new h("invalid_handshake", "handshake must include parentOrigin and nonce");
  if (n !== null && n !== he.buildHash)
    throw new h("build_hash_mismatch", "sandbox build hash does not match parent expectation");
  const r = GR(t.appearance);
  r && xl(r);
  const i = Sg ? ft() : wp(t.policy === void 0 ? void 0 : yp(t.policy));
  return Sg = !0, {
    accepted: !0,
    channel: Zr,
    version: Yr,
    sandboxOrigin: window.location.origin,
    build: he,
    policy: i
  };
});
xe.register("set-appearance", (e) => (xl(Px(e)), { accepted: !0 }));
xe.register("status", (e) => {
  const t = XR(e);
  try {
    t.wrapMeta && tn(t.wrapMeta);
    const n = tn(), r = ft();
    return {
      ...n,
      policy: r,
      session: {
        ...n.expiresAt !== void 0 ? { expiresAt: n.expiresAt } : {},
        strict: r.strictApprovals
      }
    };
  } catch (n) {
    throw Ue(n, "invalid_wrap_meta");
  }
});
xe.register("setup", v8);
xe.register("unlock", k8);
xe.register("lock", () => (Hs(), Ts(), en("vault locked"), { ...Ht({ broadcast: !0, reason: "manual-lock" }), policy: ft() }));
xe.register("seal", x8);
xe.register("sealHdWallet", S8);
xe.register("reveal", _8);
xe.register("sign", A8);
xe.register("approveRelease", E8);
xe.register("deleteAuthzAssertion", eB);
xe.register("authorizeSigningPolicyDowngrade", P8);
xe.register("authorizeStandardReveal", T8);
xe.register("beginStandardUpgrade", O8);
xe.register("authorizeStandardUpgrade", B8);
xe.register("completeStandardUpgrade", K8);
xe.register("cancelStandardUpgrade", $8);
xe.register("beginStandardUpgradeKey", U8);
xe.register("authorizeStandardUpgradeKey", L8);
xe.register("completeStandardUpgradeKey", z8);
xe.register("cancelStandardUpgradeKey", N8);
xe.register("verifyStandardUpgradeKey", M8);
xe.register("authorizePasskeyRotate", G8);
xe.register("createReplacementPasskey", Z8);
xe.register("verifyReplacementPasskey", Y8);
xe.register("revokePasskeyRotate", X8);
xe.register("cancelPasskeyRotate", J8);
xe.register("resolvePasskeyRotateExpired", Q8);
dl(() => en("vault lifecycle reset"));
HP((e) => {
  e.preservePasskeyRotateCustody || en("superseded by another vault operation");
});
XE((e) => xe.emit("vault.state", e));
OP((e) => xe.emit(e));
await i1();
xe.start();
window.addEventListener("pagehide", () => {
  Hs(), Ts(), en("sandbox unloaded"), sI();
});
window.addEventListener("beforeunload", () => {
  en("passkey rotation interrupted by unload");
});
tB();
nB();
rB();
window.self !== window.top && document.body.classList.add("embedded");
const Mx = globalThis.crypto, iB = { webcrypto: Mx }, Dx = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: iB,
  webcrypto: Mx
}, Symbol.toStringTag, { value: "Module" }));
export {
  i8 as decodeAuthorizationRequest,
  r8 as serializeAuthorizationRequest
};
