function kw(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in e && e.BYTES_PER_ELEMENT === 1;
}
function En(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(`${n}expected number, got ${typeof e}`);
  }
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new RangeError(`${n}expected integer >= 0, got ${e}`);
  }
}
function In(e, t, n = "") {
  const r = kw(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`, d = s + "expected Uint8Array" + a + ", got " + c;
    throw r ? new RangeError(d) : new TypeError(d);
  }
  return e;
}
function Sw(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new TypeError("Hash must wrapped by utils.createHasher");
  if (En(e.outputLen), En(e.blockLen), e.outputLen < 1)
    throw new Error('"outputLen" must be >= 1');
  if (e.blockLen < 1)
    throw new Error('"blockLen" must be >= 1');
}
function ho(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function Au(e, t) {
  In(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new RangeError('"digestInto() output" expected to be of length >=' + n);
}
function Rx(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function Pn(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Nd(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function ln(e, t) {
  return e << 32 - t | e >>> t;
}
function ca(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const Cx = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function Bx(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function $x(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = Bx(e[t]);
  return e;
}
const Ap = Cx ? (e) => e : $x, _w = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", Ux = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function Eu(e) {
  if (In(e), _w)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += Ux[e[n]];
  return t;
}
const $n = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function Ep(e) {
  if (e >= $n._0 && e <= $n._9)
    return e - $n._0;
  if (e >= $n.A && e <= $n.F)
    return e - ($n.A - 10);
  if (e >= $n.a && e <= $n.f)
    return e - ($n.a - 10);
}
function Iu(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  if (_w)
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
    const s = Ep(e.charCodeAt(o)), a = Ep(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new RangeError('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function Hx(...e) {
  let t = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    In(i), t += i.length;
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
function Pu(e = 32) {
  En(e, "bytesLength");
  const t = typeof globalThis == "object" ? globalThis.crypto : null;
  if (typeof t?.getRandomValues != "function")
    throw new Error("crypto.getRandomValues must be defined");
  if (e > 65536)
    throw new RangeError(`"bytesLength" expected <= 65536, got ${e}`);
  return t.getRandomValues(new Uint8Array(e));
}
const Aw = (e) => ({
  // Current NIST hashAlgs suffixes used here fit in one DER subidentifier octet.
  // Larger suffix values would need base-128 OID encoding and a different length byte.
  oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, e])
});
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const ge = (e, t, n) => In(e, t, n), Ew = En, G = Eu, Lt = (...e) => Hx(...e), Le = (e) => Iu(e), Tu = kw, Ou = (e) => Pu(e), lc = /* @__PURE__ */ BigInt(0), Rl = /* @__PURE__ */ BigInt(1);
function qr(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function Ru(e) {
  if (typeof e == "bigint") {
    if (!Ga(e))
      throw new RangeError("positive bigint expected, got " + e);
  } else
    Ew(e);
  return e;
}
function uc(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected number, got type=" + typeof e);
  }
  if (!Number.isSafeInteger(e)) {
    const n = t && `"${t}" `;
    throw new RangeError(n + "expected safe integer, got " + e);
  }
}
function da(e) {
  const t = Ru(e).toString(16);
  return t.length & 1 ? "0" + t : t;
}
function Iw(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  return e === "" ? lc : BigInt("0x" + e);
}
function Gs(e) {
  return Iw(Eu(e));
}
function yo(e) {
  return Iw(Eu(Cl(In(e)).reverse()));
}
function Cu(e, t) {
  if (En(t), t === 0)
    throw new RangeError("zero length");
  e = Ru(e);
  const n = e.toString(16);
  if (n.length > t * 2)
    throw new RangeError("number too large");
  return Iu(n.padStart(t * 2, "0"));
}
function Pw(e, t) {
  return Cu(e, t).reverse();
}
function oe(e, t) {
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
function Lx(e) {
  if (typeof e != "string")
    throw new TypeError("ascii string expected, got " + typeof e);
  return Uint8Array.from(e, (t, n) => {
    const r = t.charCodeAt(0);
    if (t.length !== 1 || r > 127)
      throw new RangeError(`string contains non-ASCII character "${e[n]}" with code ${r} at position ${n}`);
    return r;
  });
}
const Ga = (e) => typeof e == "bigint" && lc <= e;
function zx(e, t, n) {
  return Ga(e) && Ga(t) && Ga(n) && t <= e && e < n;
}
function fc(e, t, n, r) {
  if (!zx(t, n, r))
    throw new RangeError("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function Bu(e) {
  if (e < lc)
    throw new Error("expected non-negative bigint, got " + e);
  let t;
  for (t = 0; e > lc; e >>= Rl, t += 1)
    ;
  return t;
}
const $u = (e) => (Rl << BigInt(e)) - Rl;
function Nx(e, t, n) {
  if (En(e, "hashLen"), En(t, "qByteLen"), typeof n != "function")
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
const Ip = () => {
  throw new Error("not implemented");
}, Cr = "avibe.vault.crypto", Br = 2, Re = {
  sandboxVersion: "0.1.0",
  // Resource hashes are the authority; this source-input identity additionally
  // binds ready/handshake and same-release top-level ceremony pairing.
  buildHash: "e82cd53b93d08805e6bd8ade9046314cce25481ff2df4b8b770bdf107a5cd731"
};
function Tw(e) {
  if (!cd(e)) return;
  const { up: t, uv: n, be: r, bs: i } = e;
  if (!(typeof t != "boolean" || typeof n != "boolean" || typeof r != "boolean" || typeof i != "boolean"))
    return { up: t, uv: n, be: r, bs: i };
}
function Pp(e) {
  if (!cd(e)) return;
  const t = Tw(e.auth_flags), { factor_match: n, copy_index: r } = e, i = {};
  return t && (i.auth_flags = t), (n === "matched" || n === "unmatched" || n === "unknown") && (i.factor_match = n), n === "matched" && typeof r == "number" && Number.isInteger(r) && r >= 0 && r < 4294967295 && (i.copy_index = r), t || i.factor_match ? i : void 0;
}
function Tp(e) {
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
    const o = Tp(t);
    super(o ?? n ?? t), this.code = t, this.retryable = r, o && (this.diagnostics = Pp(i));
  }
  toPayload() {
    const t = Tp(this.code), n = t ? Pp(this.diagnostics) : void 0;
    return { code: this.code, message: t ?? this.message, retryable: this.retryable, ...n ? { diagnostics: n } : {} };
  }
}
function Op(e) {
  let t;
  try {
    t = new URL(e);
  } catch {
    return !1;
  }
  const n = t.hostname.toLowerCase();
  return n === "localhost" || n === "127.0.0.1" || n === "::1" || n === "[::1]" ? t.protocol === "http:" || t.protocol === "https:" : !!(t.protocol === "https:" && (n === "avibe.bot" || n.endsWith(".avibe.bot")));
}
function Mx(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return t.channel === Cr && t.version === Br && typeof t.id == "string" && t.id.length > 0 && typeof t.op == "string";
}
const Dx = /^[A-Za-z0-9_-]{16,128}$/;
function cd(e) {
  return typeof e == "object" && e !== null;
}
function Kx(e) {
  return cd(e) ? e.channel === Cr && e.version === Br && e.kind === "event" && e.event === "confirm.surface" : !1;
}
class Fx {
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
        version: Br,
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
      version: Br,
      build: Re,
      capabilities: {
        operations: Array.from(this.handlers.keys())
      }
    });
  }
  async onMessage(t) {
    if (window.parent === window || t.source !== window.parent || !Op(t.origin)) return;
    if (Kx(t.data)) {
      if (t.origin === this.pinnedParentOrigin && t.source === this.pinnedSource) {
        const c = t.data.surface ?? t.data.payload;
        c !== void 0 && this.recordParentSurfaceEvent(t.data, c);
      }
      return;
    }
    if (!Mx(t.data)) return;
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
    if (n.authorizationWindow !== void 0 && (typeof n.authorizationWindow != "string" || !Dx.test(n.authorizationWindow))) {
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
        version: Br,
        id: n.id,
        ok: !0,
        result: c
      });
    } catch (c) {
      const d = c instanceof g ? c.toPayload() : { code: "internal_error", retryable: !1 };
      this.reply(t.source, { channel: Cr, version: Br, id: n.id, ok: !1, error: d }), r && this.clearPin();
    } finally {
      this.activeSurfaceSlots.delete(n.id);
    }
  }
  validateInitialHandshake(t, n) {
    if (t.op !== "handshake" || !cd(t.payload)) return null;
    const r = t.payload.parentOrigin, i = t.payload.nonce;
    return typeof r != "string" || r !== n || !Op(r) || typeof i != "string" || i.length < 16 || i.length > 256 ? null : i;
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
    return { channel: Cr, version: Br, id: t, ok: !1, error: { code: n, message: r, retryable: i } };
  }
  reply(t, n) {
    !t || this.pinnedParentOrigin === null || t.postMessage(n, this.pinnedParentOrigin);
  }
  postToParent(t, n) {
    t.postMessage(n, "*");
  }
}
function Uu() {
  return new URLSearchParams((window.location.hash ?? "").slice(1));
}
function Ow(e, t, n, r = {}) {
  const i = new URL(window.location.href);
  return Re.buildHash !== "dev" && (i.pathname = `/v/${Re.buildHash}/index.html`), i.search = "", i.hash = new URLSearchParams({ mode: e, id: t, ...n, ...r }).toString(), i.toString();
}
function Qi(e) {
  if (!e || typeof e != "object") return !1;
  const t = e;
  return t.buildHash === Re.buildHash && t.sandboxVersion === Re.sandboxVersion;
}
async function jx() {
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
class cn extends Error {
  constructor(t) {
    let n;
    t instanceof Error ? n = t.message : typeof t == "string" ? n = t : n = "", super(n), this.name = this.constructor.name;
  }
}
class yn extends cn {
}
class Za extends cn {
}
class la extends cn {
}
class Vx extends cn {
}
class Wx extends cn {
}
class qx extends cn {
}
class Gx extends cn {
}
class Zx extends cn {
}
class Yx extends cn {
}
class Xx extends cn {
}
class Hu extends cn {
}
const Jx = {}, Rw = Qx(globalThis, Jx);
function Qx(e, t) {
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
async function e1() {
  if (Rw !== void 0 && globalThis.crypto !== void 0)
    return globalThis.crypto.subtle;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Ix);
    return e.subtle;
  } catch (e) {
    throw new Hu(e);
  }
}
class Lu {
  constructor() {
    Object.defineProperty(this, "_api", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    });
  }
  async _setup() {
    this._api === void 0 && (this._api = await e1());
  }
}
const fr = {
  Base: 0,
  Psk: 1,
  Auth: 2,
  AuthPsk: 3
}, Rp = {
  DhkemX25519HkdfSha256: 32
}, Cw = {
  HkdfSha256: 1
}, zu = {
  Aes128Gcm: 1,
  Aes256Gcm: 2,
  ExportOnly: 65535
}, pc = 8192, t1 = 268435456, Cp = 32, ht = /* @__PURE__ */ new Uint8Array(0), wn = 0n, Ni = 1n, ua = 2n, n1 = /* @__PURE__ */ new Uint8Array([
  75,
  69,
  77,
  0,
  0
]), Bp = /* @__PURE__ */ new Uint8Array([
  72,
  80,
  75,
  69,
  45,
  118,
  49
]);
function Ya(e) {
  return new Uint8Array(Ee(e));
}
function Ee(e) {
  return e instanceof ArrayBuffer ? e : ArrayBuffer.isView(e) ? new Uint8Array(e.buffer, e.byteOffset, e.byteLength).slice().buffer : new Uint8Array(e).slice().buffer;
}
class r1 extends Lu {
  constructor() {
    super(), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Cw.HkdfSha256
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
    return r.set(Bp, 0), r.set(this._suiteId, 7), r.set(t, 7 + this._suiteId.byteLength), r.set(n, 7 + this._suiteId.byteLength + t.byteLength), r;
  }
  buildLabeledInfo(t, n, r) {
    this._checkInit();
    const i = new Uint8Array(9 + this._suiteId.byteLength + t.byteLength + n.byteLength);
    return i.set(new Uint8Array([0, r]), 0), i.set(Bp, 2), i.set(this._suiteId, 9), i.set(t, 9 + this._suiteId.byteLength), i.set(n, 9 + this._suiteId.byteLength + t.byteLength), i;
  }
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : Ee(t);
    if (r.byteLength !== this.hashSize)
      throw new yn("The salt length must be the same as the hashSize");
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
    const d = Ya(n), l = new Uint8Array(1);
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
class Bw extends r1 {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Cw.HkdfSha256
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
const jo = (e) => typeof e == "object" && e !== null && typeof e.privateKey == "object" && typeof e.publicKey == "object";
function as(e, t) {
  if (t <= 0)
    throw new Error("i2Osp: too small size");
  if (e >= 256 ** t)
    throw new Error("i2Osp: too large integer");
  const n = new Uint8Array(t);
  for (let r = 0; r < t && e; r++)
    n[t - (r + 1)] = e % 256, e = Math.floor(e / 256);
  return n;
}
function fa(e, t) {
  const n = new Uint8Array(e.length + t.length);
  return n.set(e, 0), n.set(t, e.length), n;
}
function $p(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = atob(t), r = new Uint8Array(n.length);
  for (let i = 0; i < n.length; i++)
    r[i] = n.charCodeAt(i);
  return r;
}
async function i1() {
  if (typeof Rw < "u" && globalThis.crypto !== void 0)
    return globalThis.crypto;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Ix);
    return e;
  } catch {
    throw new Error("failed to load Crypto");
  }
}
function o1(e, t) {
  if (e.byteLength !== t.byteLength)
    throw new Error("xor: different length inputs");
  const n = new Uint8Array(e.byteLength);
  for (let r = 0; r < e.byteLength; r++)
    n[r] = e[r] ^ t[r];
  return n;
}
const s1 = /* @__PURE__ */ new Uint8Array([
  101,
  97,
  101,
  95,
  112,
  114,
  107
]), a1 = /* @__PURE__ */ new Uint8Array([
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
function c1(e, t, n) {
  const r = new Uint8Array(e.length + t.length + n.length);
  return r.set(e, 0), r.set(t, e.length), r.set(n, e.length + t.length), r;
}
class d1 {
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
    const i = new Uint8Array(n1);
    i.set(as(this.id, 2), 3), this._kdf.init(i);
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
    if (n.byteLength > pc)
      throw new yn("Too long ikm");
    return await this._prim.deriveKeyPair(n);
  }
  async encap(t) {
    let n;
    t.ekm === void 0 ? n = await this.generateKeyPair() : jo(t.ekm) ? n = t.ekm : n = await this.deriveKeyPair(t.ekm);
    const r = await this._prim.serializePublicKey(n.publicKey), i = await this._prim.serializePublicKey(t.recipientPublicKey);
    try {
      let o;
      if (t.senderKey === void 0)
        o = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey));
      else {
        const c = jo(t.senderKey) ? t.senderKey.privateKey : t.senderKey, d = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey)), l = new Uint8Array(await this._prim.dh(c, t.recipientPublicKey));
        o = fa(d, l);
      }
      let s;
      if (t.senderKey === void 0)
        s = fa(new Uint8Array(r), new Uint8Array(i));
      else {
        const c = jo(t.senderKey) ? t.senderKey.publicKey : await this._prim.derivePublicKey(t.senderKey), d = await this._prim.serializePublicKey(c);
        s = c1(new Uint8Array(r), new Uint8Array(i), new Uint8Array(d));
      }
      const a = await this._generateSharedSecret(o, s);
      return {
        enc: r,
        sharedSecret: a
      };
    } catch (o) {
      throw new Vx(o);
    }
  }
  async decap(t) {
    const n = Ee(t.enc), r = await this._prim.deserializePublicKey(n), i = jo(t.recipientKey) ? t.recipientKey.privateKey : t.recipientKey, o = jo(t.recipientKey) ? t.recipientKey.publicKey : await this._prim.derivePublicKey(t.recipientKey), s = await this._prim.serializePublicKey(o);
    try {
      let a;
      if (t.senderPublicKey === void 0)
        a = new Uint8Array(await this._prim.dh(i, r));
      else {
        const d = new Uint8Array(await this._prim.dh(i, r)), l = new Uint8Array(await this._prim.dh(i, t.senderPublicKey));
        a = fa(d, l);
      }
      let c;
      if (t.senderPublicKey === void 0)
        c = fa(new Uint8Array(n), new Uint8Array(s));
      else {
        const d = await this._prim.serializePublicKey(t.senderPublicKey);
        c = new Uint8Array(n.byteLength + s.byteLength + d.byteLength), c.set(new Uint8Array(n), 0), c.set(new Uint8Array(s), n.byteLength), c.set(new Uint8Array(d), n.byteLength + s.byteLength);
      }
      return await this._generateSharedSecret(a, c);
    } catch (a) {
      throw new Wx(a);
    }
  }
  async _generateSharedSecret(t, n) {
    const r = this._kdf.buildLabeledIkm(s1, t), i = this._kdf.buildLabeledInfo(a1, n, this.secretSize);
    return await this._kdf.extractAndExpand(ht, r, i, this.secretSize);
  }
}
const pa = ["deriveBits"], l1 = /* @__PURE__ */ new Uint8Array([
  100,
  107,
  112,
  95,
  112,
  114,
  107
]), u1 = /* @__PURE__ */ new Uint8Array([115, 107]);
class Mi {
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
class f1 {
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
      return Promise.reject(new Za(n));
    }
  }
  async deserializePublicKey(t) {
    try {
      return await this._importRawKey(Ee(t), !0);
    } catch (n) {
      throw new la(n);
    }
  }
  serializePrivateKey(t) {
    try {
      return Promise.resolve(t.key.buffer);
    } catch (n) {
      return Promise.reject(new Za(n));
    }
  }
  async deserializePrivateKey(t) {
    try {
      return await this._importRawKey(Ee(t), !1);
    } catch (n) {
      throw new la(n);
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
      throw new la(i);
    }
  }
  async generateKeyPair() {
    try {
      const t = await this._curve.utils.randomSecretKey(), n = new Mi(this._algName, t, "private", pa);
      return { publicKey: await this.derivePublicKey(n), privateKey: n };
    } catch (t) {
      throw new Hu(t);
    }
  }
  async deriveKeyPair(t) {
    try {
      const n = Ee(t), r = await this._hkdf.labeledExtract(ht.buffer, l1, new Uint8Array(n)), i = await this._hkdf.labeledExpand(r, u1, ht, this._nSk), o = new Mi(this._algName, new Uint8Array(i), "private", pa);
      return {
        privateKey: o,
        publicKey: await this.derivePublicKey(o)
      };
    } catch (n) {
      throw new Xx(n);
    }
  }
  derivePublicKey(t) {
    try {
      const n = this._curve.getPublicKey(t.key);
      return Promise.resolve(new Mi(this._algName, n, "public"));
    } catch (n) {
      return Promise.reject(new la(n));
    }
  }
  dh(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t.key, n.key).buffer);
    } catch (r) {
      return Promise.reject(new Za(r));
    }
  }
  _importRawKey(t, n) {
    return new Promise((r, i) => {
      n && t.byteLength !== this._nPk && i(new Error("Invalid length of the key")), !n && t.byteLength !== this._nSk && i(new Error("Invalid length of the key")), r(new Mi(this._algName, new Uint8Array(t), n ? "public" : "private", n ? [] : pa));
    });
  }
  _importJWK(t, n) {
    return new Promise((r, i) => {
      t.kty !== "OKP" && i(new Error(`Invalid kty: ${t.kty}`)), t.crv !== this._algName && i(new Error(`Invalid crv: ${t.crv}`)), n ? (typeof t.d < "u" && i(new Error("Invalid key: `d` should not be set")), typeof t.x != "string" && i(new Error("Invalid key: `x` not found")), r(new Mi(this._algName, $p(t.x), "public"))) : (typeof t.d != "string" && i(new Error("Invalid key: `d` not found")), r(new Mi(this._algName, $p(t.d), "private", pa)));
    });
  }
}
const p1 = ["encrypt", "decrypt"];
function h1(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Ss(e, t = "") {
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new Error(`${n}expected integer >0, got ${e}`);
  }
}
function Zn(e, t, n = "") {
  const r = h1(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(s + "expected Uint8Array" + a + ", got " + c);
  }
  return e;
}
function hc(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function y1(e, t) {
  Zn(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new Error('"digestInto() output" expected to be of length >=' + n);
}
function w1(e) {
  if (typeof e == "bigint") {
    if (!Xa(e))
      throw new Error("positive bigint expected, got " + e);
  } else
    Ss(e);
  return e;
}
function yc(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
const g1 = /* @__PURE__ */ new Uint32Array([287454020]), m1 = /* @__PURE__ */ new Uint8Array(g1.buffer);
m1[0];
function Md(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function un(e, t) {
  return e << 32 - t | e >>> t;
}
const $w = /* @ts-ignore: to use toHex */ typeof Uint8Array.from([]).toHex == "function" && // @ts-ignore: to use fromHex
typeof Uint8Array.fromHex == "function", b1 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0")), v1 = [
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
function x1(e) {
  if (Zn(e), $w)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += b1[e[n]];
  return t;
}
const Un = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function Bl(e) {
  if (e >= Un._0 && e <= Un._9)
    return e - Un._0;
  if (e >= Un.A && e <= Un.F)
    return e - (Un.A - 10);
  if (e >= Un.a && e <= Un.f)
    return e - (Un.a - 10);
}
function k1(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if ($w)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const s = Bl(e.charCodeAt(o)), a = Bl(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function S1(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  let t = wn;
  for (let n = 0; n < e.length; n++) {
    const r = Bl(e.charCodeAt(n));
    if (r === void 0)
      throw new Error('hex string expected, got non-hex character "' + e[n] + '" at index ' + n);
    t = t << 4n | v1[r];
  }
  return t;
}
function _1(e) {
  Ss(e, "numberToBigint");
  let t = e, n = wn, r = 1n;
  for (; t > 0; )
    t % 2 === 1 && (n += r), t = Math.floor(t / 2), r <<= 1n;
  return n;
}
function Up(e) {
  return S1(x1($l(Zn(e)).reverse()));
}
function A1(e, t) {
  Ss(t), e = w1(e);
  const n = k1(e.toString(16).padStart(t * 2, "0"));
  if (n.length !== t)
    throw new Error("number too large");
  return n;
}
function E1(e, t) {
  return A1(e, t).reverse();
}
function $l(e) {
  return Uint8Array.from(e);
}
function Xa(e) {
  return typeof e == "bigint" && wn <= e;
}
function I1(e, t, n) {
  return Xa(e) && Xa(t) && Xa(n) && t <= e && e < n;
}
function Hp(e, t, n, r) {
  if (!I1(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function P1(e, t = {}, n = {}) {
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
async function T1(e = 32) {
  const t = await i1(), n = new Uint8Array(e);
  return t.getRandomValues(n), n;
}
function O1(e) {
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
function R1(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash must wrapped by utils.createHasher");
  Ss(e.outputLen), Ss(e.blockLen);
}
function C1(e, t = {}) {
  const n = (o, s) => e(s).update(o).digest(), r = e(void 0), i = Object.assign(n, {
    outputLen: r.outputLen,
    blockLen: r.blockLen,
    create: (o) => e(o),
    ...t
  });
  return Object.freeze(i);
}
let Uw = class {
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
    }), R1(t), Zn(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), yc(i);
  }
  update(t) {
    return hc(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    hc(this), Zn(t, this.outputLen, "output"), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const Hw = (e, t, n) => new Uw(e, t).update(n).digest();
Hw.create = (e, t) => new Uw(e, t);
function B1(e, t, n) {
  return e & t ^ ~e & n;
}
function $1(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let U1 = class {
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
    }), this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Md(this.buffer);
  }
  update(t) {
    hc(this), Zn(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = Md(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    hc(this), y1(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, yc(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, _1(this.length * 8), o), this.process(r, 0);
    const a = Md(t), c = this.outputLen;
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
const pr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), H1 = /* @__PURE__ */ Uint32Array.from([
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
]), hr = /* @__PURE__ */ new Uint32Array(64);
let L1 = class extends U1 {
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
      hr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = hr[u - 15], p = hr[u - 2], h = un(f, 7) ^ un(f, 18) ^ f >>> 3, w = un(p, 17) ^ un(p, 19) ^ p >>> 10;
      hr[u] = w + hr[u - 7] + h + hr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = un(a, 6) ^ un(a, 11) ^ un(a, 25), p = l + f + B1(a, c, d) + H1[u] + hr[u] | 0, w = (un(r, 2) ^ un(r, 13) ^ un(r, 22)) + $1(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    yc(hr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), yc(this.buffer);
  }
}, z1 = class extends L1 {
  constructor() {
    super(32), Object.defineProperty(this, "A", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: pr[0] | 0
    }), Object.defineProperty(this, "B", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: pr[1] | 0
    }), Object.defineProperty(this, "C", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: pr[2] | 0
    }), Object.defineProperty(this, "D", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: pr[3] | 0
    }), Object.defineProperty(this, "E", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: pr[4] | 0
    }), Object.defineProperty(this, "F", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: pr[5] | 0
    }), Object.defineProperty(this, "G", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: pr[6] | 0
    }), Object.defineProperty(this, "H", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: pr[7] | 0
    });
  }
};
const N1 = /* @__PURE__ */ C1(
  () => new z1(),
  /* @__PURE__ */ O1(1)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function Lw(e, t) {
  const n = e % t;
  return n >= wn ? n : t + n;
}
function Wt(e, t, n) {
  let r = e;
  for (; t-- > wn; )
    r *= r, r %= n;
  return r;
}
function M1(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function D1(e) {
  return P1(e, {
    adjustScalarBytes: "function",
    powPminus2: "function"
  }), Object.freeze({ ...e });
}
function K1(e) {
  const t = D1(e), { P: n, type: r, adjustScalarBytes: i, powPminus2: o, randomBytes: s } = t, a = r === "x25519";
  if (!a && r !== "x448")
    throw new Error("invalid type");
  const c = s || T1, d = a ? 255n : 448n, l = a ? 32 : 56, u = a ? 9n : 5n, f = a ? 121665n : 39081n, p = a ? ua ** 254n : ua ** 447n, h = a ? 8n * ua ** 251n - Ni : 4n * ua ** 445n - Ni, w = p + h + Ni, y = (S) => Lw(S, n), m = v(u);
  function v(S) {
    return E1(y(S), l);
  }
  function k(S) {
    const b = $l(Zn(S, l, "uCoordinate"));
    return a && (b[31] &= 127), y(Up(b));
  }
  function x(S) {
    return Up(i($l(Zn(S, l, "scalar"))));
  }
  function A(S, b) {
    const P = z(k(b), x(S));
    if (P === wn)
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
    Hp("u", S, wn, n), Hp("scalar", b, p, w);
    const P = b, T = S;
    let _ = Ni, O = wn, C = S, B = Ni, U = wn;
    for (let N = d - 1n; N >= wn; N--) {
      const F = P >> N & Ni;
      U ^= F, { x_2: _, x_3: C } = R(U, _, C), { x_2: O, x_3: B } = R(U, O, B), U = F;
      const W = _ + O, Z = y(W * W), j = _ - O, Y = y(j * j), X = Z - Y, fe = C + B, ue = C - B, Ne = y(ue * W), vt = y(fe * j), dr = Ne + vt, zi = Ne - vt;
      C = y(dr * dr), B = y(T * y(zi * zi)), _ = y(Z * Y), O = y(X * (Z + y(f * X)));
    }
    ({ x_2: _, x_3: C } = R(U, _, C)), { x_2: O, x_3: B } = R(U, O, B);
    const M = o(O);
    return y(_ * M);
  }
  const K = {
    secretKey: l,
    publicKey: l,
    seed: l
  }, E = async (S) => (S === void 0 && (S = await c(l)), Zn(S, K.seed, "seed"), S), I = { randomSecretKey: E };
  return Object.freeze({
    keygen: M1(E, H),
    getSharedSecret: L,
    getPublicKey: H,
    scalarMult: A,
    scalarMultBase: $,
    utils: I,
    GuBytes: m.slice(),
    lengths: K
  });
}
class F1 extends Lu {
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
    return await this._api.importKey("raw", t, { name: "AES-GCM" }, !0, p1);
  }
}
class j1 {
  constructor() {
    Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: zu.Aes128Gcm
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
    return new F1(t);
  }
}
class V1 extends j1 {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: zu.Aes256Gcm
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
function Lp() {
  return new Promise((e, t) => {
    t(new Hu("Not supported"));
  });
}
const W1 = new Uint8Array([115, 101, 99]);
class Nu {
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
    return await Lp();
  }
  async open(t, n) {
    return await Lp();
  }
  async export(t, n) {
    const r = Ee(t);
    if (r.byteLength > pc)
      throw new yn("Too long exporter context");
    try {
      return await this._kdf.labeledExpand(this.exporterSecret, W1, new Uint8Array(r), n);
    } catch (i) {
      throw new qx(i);
    }
  }
}
class q1 extends Nu {
}
class G1 extends Nu {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), this.enc = i;
  }
}
class zw extends Nu {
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
    const n = as(t.seq, t.baseNonce.byteLength);
    return o1(t.baseNonce, n).buffer;
  }
  incrementSeq(t) {
    if (t.seq > Number.MAX_SAFE_INTEGER)
      throw new Yx("Message limit reached");
    t.seq += 1;
  }
}
var Z1 = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, Y1 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Ja;
class Nw {
  constructor() {
    Ja.set(this, Promise.resolve());
  }
  async lock() {
    let t;
    const n = new Promise((i) => {
      t = i;
    }), r = Z1(this, Ja, "f");
    return Y1(this, Ja, n, "f"), await r, t;
  }
}
Ja = /* @__PURE__ */ new WeakMap();
var zp = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, X1 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Qo;
class J1 extends zw {
  constructor() {
    super(...arguments), Qo.set(this, void 0);
  }
  async open(t, n = ht.buffer) {
    X1(this, Qo, zp(this, Qo, "f") ?? new Nw(), "f");
    const r = await zp(this, Qo, "f").lock();
    let i;
    try {
      i = await this._ctx.key.open(this.computeNonce(this._ctx), Ee(t), Ee(n));
    } catch (o) {
      throw new Zx(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
Qo = /* @__PURE__ */ new WeakMap();
var Np = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, Q1 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, es;
class ek extends zw {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), es.set(this, void 0), this.enc = i;
  }
  async seal(t, n = ht.buffer) {
    Q1(this, es, Np(this, es, "f") ?? new Nw(), "f");
    const r = await Np(this, es, "f").lock();
    let i;
    try {
      i = await this._ctx.key.seal(this.computeNonce(this._ctx), Ee(t), Ee(n));
    } catch (o) {
      throw new Gx(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
es = /* @__PURE__ */ new WeakMap();
const tk = new Uint8Array([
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
]), nk = new Uint8Array([101, 120, 112]), rk = new Uint8Array([
  105,
  110,
  102,
  111,
  95,
  104,
  97,
  115,
  104
]), ik = new Uint8Array([107, 101, 121]), ok = new Uint8Array([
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
]), sk = new Uint8Array([115, 101, 99, 114, 101, 116]), ak = new Uint8Array([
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
class ck extends Lu {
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
      throw new yn("KemId cannot be used");
    if (this._kem = t.kem, typeof t.kdf == "number")
      throw new yn("KdfId cannot be used");
    if (this._kdf = t.kdf, typeof t.aead == "number")
      throw new yn("AeadId cannot be used");
    this._aead = t.aead, this._suiteId = new Uint8Array(ak), this._suiteId.set(as(this._kem.id, 2), 4), this._suiteId.set(as(this._kdf.id, 2), 6), this._suiteId.set(as(this._aead.id, 2), 8), this._kdf.init(this._suiteId);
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
    return t.psk !== void 0 ? r = t.senderKey !== void 0 ? fr.AuthPsk : fr.Psk : r = t.senderKey !== void 0 ? fr.Auth : fr.Base, await this._keyScheduleS(r, n.sharedSecret, n.enc, t);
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
    return t.psk !== void 0 ? r = t.senderPublicKey !== void 0 ? fr.AuthPsk : fr.Psk : r = t.senderPublicKey !== void 0 ? fr.Auth : fr.Base, await this._keyScheduleR(r, n, t);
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
    const i = r.psk === void 0 ? ht : Ya(r.psk.id), o = await this._kdf.labeledExtract(ht, ok, i), s = r.info === void 0 ? ht : Ya(r.info), a = await this._kdf.labeledExtract(ht, rk, s), c = new Uint8Array(1 + o.byteLength + a.byteLength);
    c.set(new Uint8Array([t]), 0), c.set(new Uint8Array(o), 1), c.set(new Uint8Array(a), 1 + o.byteLength);
    const d = r.psk === void 0 ? ht : Ya(r.psk.key), l = this._kdf.buildLabeledIkm(sk, d), u = this._kdf.buildLabeledInfo(nk, c, this._kdf.hashSize), f = await this._kdf.extractAndExpand(n, l, u, this._kdf.hashSize);
    if (this._aead.id === zu.ExportOnly)
      return { aead: this._aead, exporterSecret: f };
    const p = this._kdf.buildLabeledInfo(ik, c, this._aead.keySize), h = await this._kdf.extractAndExpand(n, l, p, this._aead.keySize), w = this._kdf.buildLabeledInfo(tk, c, this._aead.nonceSize), y = await this._kdf.extractAndExpand(n, l, w, this._aead.nonceSize);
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
    return o.key === void 0 ? new G1(this._api, this._kdf, o.exporterSecret, r) : new ek(this._api, this._kdf, o, r);
  }
  async _keyScheduleR(t, n, r) {
    const i = await this._keySchedule(t, n, r);
    return i.key === void 0 ? new q1(this._api, this._kdf, i.exporterSecret) : new J1(this._api, this._kdf, i);
  }
  _validateInputLength(t) {
    if (t.info !== void 0 && t.info.byteLength > t1)
      throw new yn("Too long info");
    if (t.psk !== void 0) {
      if (t.psk.key.byteLength < Cp)
        throw new yn(`PSK must have at least ${Cp} bytes`);
      if (t.psk.key.byteLength > pc)
        throw new yn("Too long psk.key");
      if (t.psk.id.byteLength > pc)
        throw new yn("Too long psk.id");
    }
  }
}
class dk extends ck {
}
let lk = class extends Bw {
};
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const uk = 1n, Mp = 2n, fk = 3n, pk = 5n, Mw = 0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffedn;
function hk(e) {
  const t = 10n, n = 20n, r = 40n, i = 80n, o = Mw, a = e * e % o * e % o, c = Wt(a, Mp, o) * a % o, d = Wt(c, uk, o) * e % o, l = Wt(d, pk, o) * d % o, u = Wt(l, t, o) * l % o, f = Wt(u, n, o) * u % o, p = Wt(f, r, o) * f % o, h = Wt(p, i, o) * p % o, w = Wt(h, i, o) * p % o, y = Wt(w, t, o) * l % o;
  return { pow_p_5_8: Wt(y, Mp, o) * e % o, b2: a };
}
function yk(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const wk = /* @__PURE__ */ (() => {
  const e = Mw;
  return K1({
    P: e,
    type: "x25519",
    powPminus2: (t) => {
      const { pow_p_5_8: n, b2: r } = hk(t);
      return Lw(Wt(n, fk, e) * r, e);
    },
    adjustScalarBytes: yk
  });
})();
class gk extends Bw {
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : Ee(t), i = Ee(n);
    if (r.byteLength !== this.hashSize)
      return Hw(N1, new Uint8Array(r), new Uint8Array(i)).buffer;
    const o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
}
class mk extends f1 {
  constructor(t) {
    super("X25519", 32, wk, t);
  }
  derive(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t, n));
    } catch (r) {
      return Promise.reject(new Za(r));
    }
  }
}
class bk extends d1 {
  constructor() {
    const t = new gk();
    super(Rp.DhkemX25519HkdfSha256, new mk(t), t), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Rp.DhkemX25519HkdfSha256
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
function vk(e, t, n) {
  return e & t ^ ~e & n;
}
function xk(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Mu = class {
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
    this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Nd(this.buffer);
  }
  update(t) {
    ho(this), In(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = Nd(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    ho(this), Au(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, Pn(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = Nd(t), c = this.outputLen;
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
const yr = /* @__PURE__ */ Uint32Array.from([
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
]), ha = /* @__PURE__ */ BigInt(2 ** 32 - 1), Dp = /* @__PURE__ */ BigInt(32);
function kk(e, t = !1) {
  return t ? { h: Number(e & ha), l: Number(e >> Dp & ha) } : { h: Number(e >> Dp & ha) | 0, l: Number(e & ha) | 0 };
}
function Dw(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = kk(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const Kp = (e, t, n) => e >>> n, Fp = (e, t, n) => e << 32 - n | t >>> n, Di = (e, t, n) => e >>> n | t << 32 - n, Ki = (e, t, n) => e << 32 - n | t >>> n, ya = (e, t, n) => e << 64 - n | t >>> n - 32, wa = (e, t, n) => e >>> n - 32 | t << 64 - n, Sk = (e, t, n) => e << n | t >>> 32 - n, _k = (e, t, n) => t << n | e >>> 32 - n, Ak = (e, t, n) => t << n - 32 | e >>> 64 - n, Ek = (e, t, n) => e << n - 32 | t >>> 64 - n;
function Hn(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const Ik = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), Pk = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, Tk = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), Ok = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, Rk = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), Ck = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, Bk = /* @__PURE__ */ Uint32Array.from([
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
class $k extends Mu {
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
      wr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = wr[u - 15], p = wr[u - 2], h = ln(f, 7) ^ ln(f, 18) ^ f >>> 3, w = ln(p, 17) ^ ln(p, 19) ^ p >>> 10;
      wr[u] = w + wr[u - 7] + h + wr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = ln(a, 6) ^ ln(a, 11) ^ ln(a, 25), p = l + f + vk(a, c, d) + Bk[u] + wr[u] | 0, w = (ln(r, 2) ^ ln(r, 13) ^ ln(r, 22)) + xk(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    Pn(wr);
  }
  destroy() {
    this.destroyed = !0, this.set(0, 0, 0, 0, 0, 0, 0, 0), Pn(this.buffer);
  }
}
class Uk extends $k {
  // We cannot use array here since array allows indexing by variable
  // which means optimizer/compiler cannot use registers.
  A = yr[0] | 0;
  B = yr[1] | 0;
  C = yr[2] | 0;
  D = yr[3] | 0;
  E = yr[4] | 0;
  F = yr[5] | 0;
  G = yr[6] | 0;
  H = yr[7] | 0;
  constructor() {
    super(32);
  }
}
const Kw = Dw([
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
].map((e) => BigInt(e))), Hk = Kw[0], Lk = Kw[1], gr = /* @__PURE__ */ new Uint32Array(80), mr = /* @__PURE__ */ new Uint32Array(80);
class zk extends Mu {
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
      gr[k] = t.getUint32(n), mr[k] = t.getUint32(n += 4);
    for (let k = 16; k < 80; k++) {
      const x = gr[k - 15] | 0, A = mr[k - 15] | 0, $ = Di(x, A, 1) ^ Di(x, A, 8) ^ Kp(x, A, 7), H = Ki(x, A, 1) ^ Ki(x, A, 8) ^ Fp(x, A, 7), L = gr[k - 2] | 0, R = mr[k - 2] | 0, z = Di(L, R, 19) ^ ya(L, R, 61) ^ Kp(L, R, 6), K = Ki(L, R, 19) ^ wa(L, R, 61) ^ Fp(L, R, 6), E = Tk(H, K, mr[k - 7], mr[k - 16]), I = Ok(E, $, z, gr[k - 7], gr[k - 16]);
      gr[k] = I | 0, mr[k] = E | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: w, Gl: y, Hh: m, Hl: v } = this;
    for (let k = 0; k < 80; k++) {
      const x = Di(u, f, 14) ^ Di(u, f, 18) ^ ya(u, f, 41), A = Ki(u, f, 14) ^ Ki(u, f, 18) ^ wa(u, f, 41), $ = u & p ^ ~u & w, H = f & h ^ ~f & y, L = Rk(v, A, H, Lk[k], mr[k]), R = Ck(L, m, x, $, Hk[k], gr[k]), z = L | 0, K = Di(r, i, 28) ^ ya(r, i, 34) ^ ya(r, i, 39), E = Ki(r, i, 28) ^ wa(r, i, 34) ^ wa(r, i, 39), I = r & o ^ r & a ^ o & a, S = i & s ^ i & c ^ s & c;
      m = w | 0, v = y | 0, w = p | 0, y = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = Hn(d | 0, l | 0, R | 0, z | 0), d = a | 0, l = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const b = Ik(z, E, S);
      r = Pk(b, R, K, I), i = b | 0;
    }
    ({ h: r, l: i } = Hn(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = Hn(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = Hn(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: d, l } = Hn(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = Hn(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = Hn(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: w, l: y } = Hn(this.Gh | 0, this.Gl | 0, w | 0, y | 0), { h: m, l: v } = Hn(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, s, a, c, d, l, u, f, p, h, w, y, m, v);
  }
  roundClean() {
    Pn(gr, mr);
  }
  destroy() {
    this.destroyed = !0, Pn(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
class Nk extends zk {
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
const se = /* @__PURE__ */ ad(
  () => new Uk(),
  /* @__PURE__ */ Aw(1)
), Ul = /* @__PURE__ */ ad(
  () => new Nk(),
  /* @__PURE__ */ Aw(3)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const ut = /* @__PURE__ */ BigInt(0), Ke = /* @__PURE__ */ BigInt(1), ai = /* @__PURE__ */ BigInt(2), Fw = /* @__PURE__ */ BigInt(3), jw = /* @__PURE__ */ BigInt(4), Vw = /* @__PURE__ */ BigInt(5), Mk = /* @__PURE__ */ BigInt(7), Ww = /* @__PURE__ */ BigInt(8), Dk = /* @__PURE__ */ BigInt(9), qw = /* @__PURE__ */ BigInt(16);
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
function Du(e, t, n) {
  const r = e;
  if (!r.eql(r.sqr(t), n))
    throw new Error("Cannot find square root");
}
function Gw(e, t) {
  const n = e, r = (n.ORDER + Ke) / jw, i = n.pow(t, r);
  return Du(n, i, t), i;
}
function Kk(e, t) {
  const n = e, r = (n.ORDER - Vw) / Ww, i = n.mul(t, ai), o = n.pow(i, r), s = n.mul(t, o), a = n.mul(n.mul(s, ai), o), c = n.mul(s, n.sub(a, n.ONE));
  return Du(n, c, t), c;
}
function Fk(e) {
  const t = dd(e), n = Zw(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), s = (e + Mk) / qw;
  return ((a, c) => {
    const d = a;
    let l = d.pow(c, s), u = d.mul(l, r);
    const f = d.mul(l, i), p = d.mul(l, o), h = d.eql(d.sqr(u), c), w = d.eql(d.sqr(f), c);
    l = d.cmov(l, u, h), u = d.cmov(p, f, w);
    const y = d.eql(d.sqr(u), c), m = d.cmov(l, u, y);
    return Du(d, m, c), m;
  });
}
function Zw(e) {
  if (e < Fw)
    throw new Error("sqrt is not defined for small field");
  let t = e - Ke, n = 0;
  for (; t % ai === ut; )
    t /= ai, n++;
  let r = ai;
  const i = dd(e);
  for (; Vp(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return Gw;
  let o = i.pow(r, t);
  const s = (t + Ke) / ai;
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
  return e % jw === Fw ? Gw : e % Ww === Vw ? Kk : e % qw === Dk ? Fk(e) : Zw(e);
}
const ni = (e, t) => (Ve(e, t) & Ke) === Ke, Vk = [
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
  if (Bo(e, n), uc(e.BYTES, "BYTES"), uc(e.BITS, "BITS"), e.BYTES < 1 || e.BITS < 1)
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
function Yw(e, t, n = !1) {
  const r = e, i = new Array(t.length).fill(n ? r.ZERO : void 0), o = t.reduce((a, c, d) => r.is0(c) ? a : (i[d] = a, r.mul(a, c)), r.ONE), s = r.inv(o);
  return t.reduceRight((a, c, d) => r.is0(c) ? a : (i[d] = r.mul(a, i[d]), r.mul(a, c)), s), i;
}
function Vp(e, t) {
  const n = e, r = (n.ORDER - Ke) / ai, i = n.pow(t, r), o = n.eql(i, n.ONE), s = n.eql(i, n.ZERO), a = n.eql(i, n.neg(n.ONE));
  if (!o && !s && !a)
    throw new Error("invalid Legendre symbol result");
  return o ? 1 : s ? 0 : -1;
}
function Gk(e, t) {
  if (t !== void 0 && Ew(t), e <= ut)
    throw new Error("invalid n length: expected positive n, got " + e);
  if (t !== void 0 && t < 1)
    throw new Error("invalid n length: expected positive bit length, got " + t);
  const n = Bu(e);
  if (t !== void 0 && t < n)
    throw new Error(`invalid n length: expected bit length (${n}) >= n.length (${t})`);
  const r = t !== void 0 ? t : n, i = Math.ceil(r / 8);
  return { nBitLength: r, nByteLength: i };
}
const Wp = /* @__PURE__ */ new WeakMap();
class Xw {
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
    return this.isLE ? Pw(t, this.BYTES) : Cu(t, this.BYTES);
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
    let c = o ? yo(t) : Gs(t);
    if (a && (c = Ve(c, s)), !n && !this.isValid(c))
      throw new Error("invalid field element: outside of range 0..ORDER");
    return c;
  }
  // TODO: we don't need it here, move out to separate fn
  invertBatch(t) {
    return Yw(this, t);
  }
  // We can't move this out because Fp6, Fp12 implement it
  // and it's unclear what to return in there.
  cmov(t, n, r) {
    return qr(r, "condition"), r ? n : t;
  }
}
Object.freeze(Xw.prototype);
function dd(e, t = {}) {
  return new Xw(e, t);
}
function Jw(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  if (e <= Ke)
    throw new Error("field order must be greater than 1");
  const t = Bu(e - Ke);
  return Math.ceil(t / 8);
}
function Qw(e) {
  const t = Jw(e);
  return t + Math.ceil(t / 2);
}
function eg(e, t, n = !1) {
  ge(e);
  const r = e.length, i = Jw(t), o = Math.max(Qw(t), 16);
  if (r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const s = n ? yo(e) : Gs(e), a = Ve(s, t - Ke) + Ke;
  return n ? Pw(a, i) : Cu(a, i);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const wo = /* @__PURE__ */ BigInt(0), ci = /* @__PURE__ */ BigInt(1);
function wc(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function cs(e, t) {
  const n = Yw(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function tg(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function Dd(e, t) {
  tg(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = $u(e), s = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: s };
}
function qp(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: s } = n;
  let a = Number(e & i), c = e >> s;
  a > r && (a -= o, c += ci);
  const d = t * r, l = d + Math.abs(a) - 1, u = a === 0, f = a < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
const Kd = /* @__PURE__ */ new WeakMap(), ng = /* @__PURE__ */ new WeakMap();
function Fd(e) {
  return ng.get(e) || 1;
}
function Gp(e) {
  if (e !== wo)
    throw new Error("invalid wNAF");
}
let rg = class {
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
    for (; n > wo; )
      n & ci && (r = r.add(i)), i = i.double(), n >>= ci;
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
    const { windows: r, windowSize: i } = Dd(n, this.bits), o = [];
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
    const s = Dd(t, this.bits);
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
    const o = Dd(t, this.bits);
    for (let s = 0; s < o.windows && r !== wo; s++) {
      const { nextN: a, offset: c, isZero: d, isNeg: l } = qp(r, s, o);
      if (r = a, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return Gp(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = Kd.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), Kd.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = Fd(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = Fd(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    tg(n, this.bits), ng.set(t, n), Kd.delete(t);
  }
  hasCache(t) {
    return Fd(t) !== 1;
  }
};
function Zk(e, t, n, r) {
  let i = t, o = e.ZERO, s = e.ZERO;
  for (; n > wo || r > wo; )
    n & ci && (o = o.add(i)), r & ci && (s = s.add(i)), i = i.double(), n >>= ci, r >>= ci;
  return { p1: o, p2: s };
}
function Zp(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return Wk(t), t;
  } else
    return dd(e, { isLE: n });
}
function ig(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > wo))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = Zp(t.p, n.Fp, r), o = Zp(t.n, n.Fn, r), a = ["Gx", "Gy", "a", e === "weierstrass" ? "b" : "d"];
  for (const c of a)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
function Ku(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const br = /* @__PURE__ */ BigInt(0), Qe = /* @__PURE__ */ BigInt(1), jd = /* @__PURE__ */ BigInt(2), Yk = /* @__PURE__ */ BigInt(8);
function Xk(e, t, n, r) {
  const i = e.sqr(n), o = e.sqr(r), s = e.add(e.mul(t.a, i), o), a = e.add(e.ONE, e.mul(t.d, e.mul(i, o)));
  return e.eql(s, a);
}
function Jk(e, t = {}) {
  const n = t, r = ig("edwards", e, n, n.FpFnLE), { Fp: i, Fn: o } = r;
  let s = r.CURVE;
  const { h: a } = s;
  Bo(n, {}, { uvRatio: "function" });
  const c = jd << BigInt(o.BYTES * 8) - Qe, d = (w) => i.create(w), l = n.uvRatio === void 0 ? (w, y) => {
    try {
      return { isValid: !0, value: i.sqrt(i.div(w, y)) };
    } catch {
      return { isValid: !1, value: br };
    }
  } : n.uvRatio;
  if (!Xk(i, s, s.Gx, s.Gy))
    throw new Error("bad curve params: generator point");
  function u(w, y, m = !1) {
    const v = m ? Qe : br;
    return fc("coordinate " + w, y, v, c), y;
  }
  function f(w) {
    if (!(w instanceof p))
      throw new Error("EdwardsPoint expected");
  }
  class p {
    // base / generator point
    static BASE = new p(s.Gx, s.Gy, Qe, d(s.Gx * s.Gy));
    // zero / infinity / identity point
    static ZERO = new p(br, Qe, Qe, br);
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
      y = Cl(ge(y, v, "point")), qr(m, "zip215");
      const A = Cl(y), $ = y[v - 1];
      A[v - 1] = $ & -129;
      const H = yo(A), L = m ? c : i.ORDER;
      fc("point.y", H, br, L);
      const R = d(H * H), z = d(R - Qe), K = d(x * R - k);
      let { isValid: E, value: I } = l(z, K);
      if (!E)
        throw new Error("bad point: invalid y coordinate");
      const S = (I & Qe) === Qe, b = ($ & 128) !== 0;
      if (!m && I === br && b)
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
      return h.createCache(this, y), m || this.multiply(jd), this;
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
      const { a: y } = s, { X: m, Y: v, Z: k } = this, x = d(m * m), A = d(v * v), $ = d(jd * d(k * k)), H = d(y * x), L = m + v, R = d(d(L * L) - x - A), z = H + A, K = z - $, E = H - A, I = d(R * K), S = d(z * E), b = d(R * E), P = d(K * z);
      return new p(I, S, P, b);
    }
    // Fast algo for adding 2 Extended Points.
    // https://hyperelliptic.org/EFD/g1p/auto-twisted-extended.html#addition-add-2008-hwcd
    // Cost: 9M + 1*a + 1*d + 7add.
    add(y) {
      f(y);
      const { a: m, d: v } = s, { X: k, Y: x, Z: A, T: $ } = this, { X: H, Y: L, Z: R, T: z } = y, K = d(k * H), E = d(x * L), I = d($ * v * z), S = d(A * R), b = d((k + x) * (H + L) - K - E), P = S - I, T = S + I, _ = d(E - m * K), O = d(b * P), C = d(T * _), B = d(b * _), U = d(P * T);
      return new p(O, C, U, B);
    }
    subtract(y) {
      return f(y), this.add(y.negate());
    }
    // Constant-time multiplication.
    multiply(y) {
      if (!o.isValidNot0(y))
        throw new RangeError("invalid scalar: expected 1 <= sc < curve.n");
      const { p: m, f: v } = h.cached(this, y, (k) => cs(p, k));
      return cs(p, [m, v])[0];
    }
    // Non-constant-time multiplication. Uses double-and-add algorithm.
    // It's faster, but should only be used when you don't care about
    // an exposed private key e.g. sig verification.
    // Keeps the same subgroup-scalar contract: 0 is allowed for public-scalar callers, but
    // n and larger values are rejected instead of being reduced mod n to the identity point.
    multiplyUnsafe(y) {
      if (!o.isValid(y))
        throw new RangeError("invalid scalar: expected 0 <= sc < curve.n");
      return y === br ? p.ZERO : this.is0() || y === Qe ? this : h.unsafe(this, y, (m) => cs(p, m));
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
        return { x: br, y: Qe };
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
  const h = new rg(p, o.BITS);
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
    Ip();
  }
  static fromHex(t) {
    Ip();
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
  if (d !== void 0 && (uc(d, "hash.outputLen"), d !== l))
    throw new Error(`hash.outputLen must be ${l}, got ${d}`);
  const u = i.randomBytes === void 0 ? Ou : i.randomBytes, f = i.adjustScalarBytes === void 0 ? (E) => E : i.adjustScalarBytes, p = i.domain === void 0 ? (E, I, S) => {
    if (qr(S, "phflag"), I.length || S)
      throw new Error("Contexts/pre-hash are not supported");
    return E;
  } : i.domain;
  function h(E) {
    return c.create(yo(E));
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
    const { prefix: b, scalar: P, pointBytes: T } = y(I), _ = v(S.context, b, E), O = s.multiply(_).toBytes(), C = v(S.context, O, T, E), B = c.create(_ + C * P);
    if (!c.isValid(B))
      throw new Error("sign failed: invalid s");
    const U = Lt(O, c.toBytes(B));
    return ge(U, H.signature, "result");
  }
  const x = {
    zip215: i.zip215
  };
  function A(E, I, S, b = x) {
    const { context: P } = b, T = b.zip215 === void 0 ? !!x.zip215 : b.zip215, _ = H.signature;
    E = ge(E, _, "signature"), I = ge(I, void 0, "message"), S = ge(S, H.publicKey, "publicKey"), T !== void 0 && qr(T, "zip215"), o && (I = o(I));
    const O = _ / 2, C = E.subarray(0, O), B = yo(E.subarray(O, _));
    let U, M, N;
    try {
      U = e.fromBytes(S, T), M = e.fromBytes(C, T), N = s.multiplyUnsafe(B);
    } catch {
      return !1;
    }
    if (!T && U.isSmallOrder())
      return !1;
    const F = v(P, C, S, I);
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
    return Tu(E) && E.length === H.secretKey;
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
    keygen: Ku(L, m),
    getPublicKey: m,
    sign: k,
    verify: A,
    utils: K,
    Point: e,
    lengths: H
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const t2 = /* @__PURE__ */ BigInt(0), ds = /* @__PURE__ */ BigInt(1), Yp = /* @__PURE__ */ BigInt(2), n2 = /* @__PURE__ */ BigInt(5), r2 = /* @__PURE__ */ BigInt(8), _s = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffed"), og = {
  p: _s,
  n: BigInt("0x1000000000000000000000000000000014def9dea2f79cd65812631a5cf5d3ed"),
  h: r2,
  a: BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec"),
  d: BigInt("0x52036cee2b6ffe738cc740797779e89800700a4d4141d8ab75eb4dca135978a3"),
  Gx: BigInt("0x216936d3cd6e53fec0a4e231fdd6dc5c692cc7609525a7b2c9562d608f25d51a"),
  Gy: BigInt("0x6666666666666666666666666666666666666666666666666666666666666658")
};
function i2(e) {
  const t = BigInt(10), n = BigInt(20), r = BigInt(40), i = BigInt(80), o = _s, a = e * e % o * e % o, c = Ue(a, Yp, o) * a % o, d = Ue(c, ds, o) * e % o, l = Ue(d, n2, o) * d % o, u = Ue(l, t, o) * l % o, f = Ue(u, n, o) * u % o, p = Ue(f, r, o) * f % o, h = Ue(p, i, o) * p % o, w = Ue(h, i, o) * p % o, y = Ue(w, t, o) * l % o;
  return { pow_p_5_8: Ue(y, Yp, o) * e % o, b2: a };
}
function o2(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const Hl = /* @__PURE__ */ BigInt("19681161376707505956807079304988542015446066515923890162744021073123829784752");
function sg(e, t) {
  const n = _s, r = Ve(t * t * t, n), i = Ve(r * r * t, n), o = i2(e * i).pow_p_5_8;
  let s = Ve(e * r * o, n);
  const a = Ve(t * s * s, n), c = s, d = Ve(s * Hl, n), l = a === e, u = a === Ve(-e, n), f = a === Ve(-e * Hl, n);
  return l && (s = c), (u || f) && (s = d), ni(s, n) && (s = Ve(-s, n)), { isValid: l || u, value: s };
}
const di = /* @__PURE__ */ Jk(og, { uvRatio: sg }), ri = di.Fp, s2 = di.Fn;
function a2(e) {
  return e2(di, Ul, Object.assign({ adjustScalarBytes: o2, zip215: !0 }, e));
}
const gt = /* @__PURE__ */ a2({}), Xp = Hl, c2 = /* @__PURE__ */ BigInt("54469307008909316920995813868745141605393597292927456921205312896311721017578"), Jp = (e) => sg(ds, e), d2 = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"), l2 = (e) => ri.create(yo(e) & d2);
class Pt extends Qk {
  // Do NOT change syntax: the following gymnastics is done,
  // because typescript strips comments, which makes bundlers disable tree-shaking.
  // prettier-ignore
  static BASE = new Pt(di.BASE);
  // prettier-ignore
  static ZERO = new Pt(di.ZERO);
  // prettier-ignore
  static Fp = ri;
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
    return new Pt(di.fromAffine(t));
  }
  assertSame(t) {
    if (!(t instanceof Pt))
      throw new Error("RistrettoPoint expected");
  }
  init(t) {
    return new Pt(t);
  }
  static fromBytes(t) {
    In(t, 32);
    const { a: n, d: r } = og, i = _s, o = (x) => ri.create(x), s = l2(t);
    if (!oe(ri.toBytes(s), t) || ni(s, i))
      throw new Error("invalid ristretto255 encoding 1");
    const a = o(s * s), c = o(ds + n * a), d = o(ds - n * a), l = o(c * c), u = o(d * d), f = o(n * r * l - u), { isValid: p, value: h } = Jp(o(f * u)), w = o(h * d), y = o(h * w * f);
    let m = o((s + s) * w);
    ni(m, i) && (m = o(-m));
    const v = o(c * y), k = o(m * v);
    if (!p || ni(k, i) || v === t2)
      throw new Error("invalid ristretto255 encoding 2");
    return new Pt(new di(m, v, ds, k));
  }
  /**
   * Converts ristretto-encoded string to ristretto point.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-decode).
   * @param hex - Ristretto-encoded 32 bytes. Not every 32-byte string is valid ristretto encoding
   */
  static fromHex(t) {
    return Pt.fromBytes(Iu(t));
  }
  /**
   * Encodes ristretto point to Uint8Array.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-encode).
   */
  toBytes() {
    let { X: t, Y: n, Z: r, T: i } = this.ep;
    const o = _s, s = (y) => ri.create(y), a = s(s(r + n) * s(r - n)), c = s(t * n), d = s(c * c), { value: l } = Jp(s(a * d)), u = s(l * a), f = s(l * c), p = s(u * f * i);
    let h;
    if (ni(i * p, o)) {
      let y = s(n * Xp), m = s(t * Xp);
      t = y, n = m, h = s(u * c2);
    } else
      h = f;
    ni(t * p, o) && (n = s(-n));
    let w = s((r - n) * h);
    return ni(w, o) && (w = s(-w)), ri.toBytes(w);
  }
  /**
   * Compares two Ristretto points.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-equals).
   */
  equals(t) {
    this.assertSame(t);
    const { X: n, Y: r } = this.ep, { X: i, Y: o } = t.ep, s = (d) => ri.create(d), a = s(n * o) === s(r * i), c = s(r * o) === s(n * i);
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
    if (Sw(t), In(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), Pn(i);
  }
  update(t) {
    return ho(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    ho(this), Au(t, this), this.finished = !0;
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
const Ll = /* @__PURE__ */ (() => {
  const e = ((t, n, r) => new Qp(t, n).update(r).digest());
  return e.create = (t, n) => new Qp(t, n), e;
})();
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const eh = (e, t) => (e + (e >= 0 ? t : -t) / ag) / t;
function u2(e, t, n) {
  fc("scalar", e, gn, n);
  const [[r, i], [o, s]] = t, a = eh(s * e, n), c = eh(-i * e, n);
  let d = e - a * r - c * o, l = -a * i - c * s;
  const u = d < gn, f = l < gn;
  u && (d = -d), f && (l = -l);
  const p = $u(Math.ceil(Bu(n) / 2)) + zr;
  if (d < gn || d >= p || l < gn || l >= p)
    throw new Error("splitScalar (endomorphism): failed for k");
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function zl(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function Vd(e, t) {
  Bo(e);
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return qr(n.lowS, "lowS"), qr(n.prehash, "prehash"), n.format !== void 0 && zl(n.format), n;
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
      if (uc(e, "tag"), e < 0 || e > 255)
        throw new n("tlv.encode: wrong tag");
      if (typeof t != "string")
        throw new TypeError('"data" expected string, got type=' + typeof t);
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = da(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? da(i.length / 2 | 128) : "";
      return da(e) + o + i + t;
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
      if (Ru(e), e < gn)
        throw new t("integer: negative integers are not allowed");
      let n = da(e);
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
      return Gs(e);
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
const gn = /* @__PURE__ */ BigInt(0), zr = /* @__PURE__ */ BigInt(1), ag = /* @__PURE__ */ BigInt(2), ga = /* @__PURE__ */ BigInt(3), p2 = /* @__PURE__ */ BigInt(4);
function h2(e, t = {}) {
  const n = ig("weierstrass", e, t), r = n.Fp, i = n.Fn;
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
  const l = dg(r, i);
  function u() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function f(K, E, I) {
    if (d && E.is0())
      return Uint8Array.of(0);
    const { x: S, y: b } = E.toAffine(), P = r.toBytes(S);
    if (qr(I, "isCompressed"), I) {
      u();
      const T = !r.isOdd(b);
      return Lt(cg(T), P);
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
      const C = r.isOdd(O);
      return (b & 1) === 1 !== C && (O = r.neg(O)), { x: T, y: O };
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
      const { X: I, Y: S, Z: b } = this, { X: P, Y: T, Z: _ } = E, O = r.eql(r.mul(I, _), r.mul(P, b)), C = r.eql(r.mul(S, _), r.mul(T, b));
      return O && C;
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
      let _ = r.ZERO, O = r.ZERO, C = r.ZERO, B = r.mul(b, b), U = r.mul(P, P), M = r.mul(T, T), N = r.mul(b, P);
      return N = r.add(N, N), C = r.mul(b, T), C = r.add(C, C), _ = r.mul(E, C), O = r.mul(S, M), O = r.add(_, O), _ = r.sub(U, O), O = r.add(U, O), O = r.mul(_, O), _ = r.mul(N, _), C = r.mul(S, C), M = r.mul(E, M), N = r.sub(B, M), N = r.mul(E, N), N = r.add(N, C), C = r.add(B, B), B = r.add(C, B), B = r.add(B, M), B = r.mul(B, N), O = r.add(O, B), M = r.mul(P, T), M = r.add(M, M), B = r.mul(M, N), _ = r.sub(_, B), C = r.mul(M, U), C = r.add(C, C), C = r.add(C, C), new L(_, O, C);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(E) {
      A(E);
      const { X: I, Y: S, Z: b } = this, { X: P, Y: T, Z: _ } = E;
      let O = r.ZERO, C = r.ZERO, B = r.ZERO;
      const U = o.a, M = r.mul(o.b, ga);
      let N = r.mul(I, P), F = r.mul(S, T), W = r.mul(b, _), Z = r.add(I, S), j = r.add(P, T);
      Z = r.mul(Z, j), j = r.add(N, F), Z = r.sub(Z, j), j = r.add(I, b);
      let Y = r.add(P, _);
      return j = r.mul(j, Y), Y = r.add(N, W), j = r.sub(j, Y), Y = r.add(S, b), O = r.add(T, _), Y = r.mul(Y, O), O = r.add(F, W), Y = r.sub(Y, O), B = r.mul(U, j), O = r.mul(M, W), B = r.add(O, B), O = r.sub(F, B), B = r.add(F, B), C = r.mul(O, B), F = r.add(N, N), F = r.add(F, N), W = r.mul(U, W), j = r.mul(M, j), F = r.add(F, W), W = r.sub(N, W), W = r.mul(U, W), j = r.add(j, W), N = r.mul(F, j), C = r.add(C, N), N = r.mul(Y, j), O = r.mul(Z, O), O = r.sub(O, N), N = r.mul(Z, F), B = r.mul(Y, B), B = r.add(B, N), new L(O, C, B);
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
      const P = (T) => z.cached(this, T, (_) => cs(L, _));
      if (I) {
        const { k1neg: T, k1: _, k2neg: O, k2: C } = $(E), { p: B, f: U } = P(_), { p: M, f: N } = P(C);
        b = U.add(N), S = H(I.beta, B, M, T, O);
      } else {
        const { p: T, f: _ } = P(E);
        S = T, b = _;
      }
      return cs(L, [S, b])[0];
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
      if (b === gn || S.is0())
        return L.ZERO;
      if (b === zr)
        return S;
      if (z.hasCache(this))
        return this.multiply(b);
      if (I) {
        const { k1neg: P, k1: T, k2neg: _, k2: O } = $(b), { p1: C, p2: B } = Zk(L, S, T, O);
        return H(I.beta, C, B, P, _);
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
      const O = r.mul(b, S), C = r.mul(P, S), B = r.mul(T, S);
      if (_)
        return { x: r.ZERO, y: r.ZERO };
      if (!r.eql(B, r.ONE))
        throw new Error("invZ was invalid");
      return { x: O, y: C };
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
      return qr(E, "isCompressed"), this.assertValidity(), h(L, this, E);
    }
    toHex(E = !0) {
      return G(this.toBytes(E));
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const R = i.BITS, z = new rg(L, t.endo ? Math.ceil(R / 2) : R);
  return R >= 8 && L.BASE.precompute(8), Object.freeze(L.prototype), Object.freeze(L), L;
}
function cg(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function dg(e, t) {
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
  const { Fn: n } = e, r = t.randomBytes === void 0 ? Ou : t.randomBytes, i = Object.assign(dg(e.Fp, n), {
    seed: Math.max(Qw(n.ORDER), 16)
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
    return p = p === void 0 ? r(i.seed) : p, eg(ge(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, h = !0) {
    return e.BASE.multiply(n.fromBytes(p)).toBytes(h);
  }
  function d(p) {
    const { secretKey: h, publicKey: w, publicKeyUncompressed: y } = i, m = n._lengths;
    if (!Tu(p))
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
  }, f = Ku(a, c);
  return Object.freeze(u), Object.freeze(i), Object.freeze({ getPublicKey: c, getSharedSecret: l, keygen: f, Point: e, utils: u, lengths: i });
}
function w2(e, t, n = {}) {
  const r = t;
  Sw(r), Bo(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  }), n = Object.assign({}, n);
  const i = n.randomBytes === void 0 ? Ou : n.randomBytes, o = n.hmac === void 0 ? (b, P) => Ll(r, b, P) : n.hmac, { Fp: s, Fn: a } = e, { ORDER: c, BITS: d } = a, { keygen: l, getPublicKey: u, getSharedSecret: f, utils: p, lengths: h } = y2(e, n), w = {
    prehash: !0,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !0,
    format: "compact",
    extraEntropy: !1
  }, y = c * ag + zr < s.ORDER;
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
    zl(P);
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
      const O = h.signature / 2, C = P.subarray(0, O), B = P.subarray(O, O * 2);
      return new A(a.fromBytes(C), a.fromBytes(B), _);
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
      const { r: T, s: _ } = this, O = this.assertRecovery(), C = O === 2 || O === 3 ? T + c : T;
      if (!s.isValid(C))
        throw new Error("invalid recovery id: sig.r+curve.n != R.x");
      const B = s.toBytes(C), U = e.fromBytes(Lt(cg((O & 1) === 0), B)), M = a.inv(C), N = H(ge(P, void 0, "msgHash")), F = a.create(-N * M), W = a.create(_ * M), Z = e.BASE.multiplyUnsafe(F).add(U.multiplyUnsafe(W));
      if (Z.is0())
        throw new Error("invalid recovery: point at infinify");
      return Z.assertValidity(), Z;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return m(this.s);
    }
    toBytes(P = w.format) {
      if (zl(P), P === "der")
        return Le(Gt.hexFromSig(this));
      const { r: T, s: _ } = this, O = a.toBytes(T), C = a.toBytes(_);
      return P === "recovered" ? (k(), Lt(Uint8Array.of(this.assertRecovery()), O, C)) : Lt(O, C);
    }
    toHex(P) {
      return G(this.toBytes(P));
    }
  }
  Object.freeze(A.prototype), Object.freeze(A);
  const $ = n.bits2int === void 0 ? function(P) {
    if (P.length > 8192)
      throw new Error("input is too large");
    const T = Gs(P), _ = P.length * 8 - d;
    return _ > 0 ? T >> BigInt(_) : T;
  } : n.bits2int, H = n.bits2int_modN === void 0 ? function(P) {
    return a.create($(P));
  } : n.bits2int_modN, L = $u(d);
  function R(b) {
    return fc("num < 2^" + d, b, gn, L), a.toBytes(b);
  }
  function z(b, P) {
    return ge(b, void 0, "message"), P ? ge(r(b), void 0, "prehashed message") : b;
  }
  function K(b, P, T) {
    const { lowS: _, prehash: O, extraEntropy: C } = Vd(T, w);
    b = z(b, O);
    const B = H(b), U = a.fromBytes(P);
    if (!a.isValidNot0(U))
      throw new Error("invalid private key");
    const M = [R(U), R(B)];
    if (C != null && C !== !1) {
      const Z = C === !0 ? i(h.secretKey) : C;
      M.push(ge(Z, void 0, "extraEntropy"));
    }
    const N = Lt(...M), F = B;
    function W(Z) {
      const j = $(Z);
      if (!a.isValidNot0(j))
        return;
      const Y = a.inv(j), X = e.BASE.multiply(j).toAffine(), fe = a.create(X.x);
      if (fe === gn)
        return;
      const ue = a.create(Y * a.create(F + fe * U));
      if (ue === gn)
        return;
      let Ne = (X.x === fe ? 0 : 2) | Number(X.y & zr), vt = ue;
      return _ && m(ue) && (vt = a.neg(ue), Ne ^= 1), new A(fe, vt, y ? void 0 : Ne);
    }
    return { seed: N, k2sig: W };
  }
  function E(b, P, T = {}) {
    const { seed: _, k2sig: O } = K(b, P, T);
    return Nx(r.outputLen, a.BYTES, o)(_, O).toBytes(T.format);
  }
  function I(b, P, T, _ = {}) {
    const { lowS: O, prehash: C, format: B } = Vd(_, w);
    if (T = ge(T, void 0, "publicKey"), P = z(P, C), !Tu(b)) {
      const U = b instanceof A ? ", use sig.toBytes()" : "";
      throw new Error("verify expects Uint8Array signature" + U);
    }
    x(b, B);
    try {
      const U = A.fromBytes(b, B), M = e.fromBytes(T);
      if (O && U.hasHighS())
        return !1;
      const { r: N, s: F } = U, W = H(P), Z = a.inv(F), j = a.create(W * Z), Y = a.create(N * Z), X = e.BASE.multiplyUnsafe(j).add(M.multiplyUnsafe(Y));
      return X.is0() ? !1 : a.create(X.x) === N;
    } catch {
      return !1;
    }
  }
  function S(b, P, T = {}) {
    const { prehash: _ } = Vd(T, w);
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
const ld = {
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
}, m2 = /* @__PURE__ */ BigInt(0), Nl = /* @__PURE__ */ BigInt(2);
function b2(e) {
  const t = ld.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), s = BigInt(23), a = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = Ue(l, n, t) * l % t, f = Ue(u, n, t) * l % t, p = Ue(f, Nl, t) * d % t, h = Ue(p, i, t) * p % t, w = Ue(h, o, t) * h % t, y = Ue(w, a, t) * w % t, m = Ue(y, c, t) * y % t, v = Ue(m, a, t) * w % t, k = Ue(v, n, t) * l % t, x = Ue(k, s, t) * h % t, A = Ue(x, r, t) * d % t, $ = Ue(A, Nl, t);
  if (!gc.eql(gc.sqr($), e))
    throw new Error("Cannot find square root");
  return $;
}
const gc = dd(ld.p, { sqrt: b2 }), Ci = /* @__PURE__ */ h2(ld, {
  Fp: gc,
  endo: g2
}), be = /* @__PURE__ */ w2(Ci, se), th = {};
function mc(e, ...t) {
  let n = th[e];
  if (n === void 0) {
    const r = se(Lx(e));
    n = Lt(r, r), th[e] = n;
  }
  return se(Lt(n, ...t));
}
const ud = (e) => e.toBytes(!0).slice(1), fd = (e) => e % Nl === m2;
function lg(e) {
  const { Fn: t, BASE: n } = Ci, r = t.fromBytes(e), i = n.multiply(r);
  return { scalar: fd(i.y) ? r : t.neg(r), bytes: ud(i) };
}
function ug(e) {
  const t = gc;
  if (!t.isValidNot0(e))
    throw new Error("invalid x: Fail if x ≥ p");
  const n = t.create(e * e), r = t.create(n * e + BigInt(7));
  let i = t.sqrt(r);
  fd(i) || (i = t.neg(i));
  const o = Ci.fromAffine({ x: e, y: i });
  return o.assertValidity(), o;
}
const so = Gs;
function fg(...e) {
  return Ci.Fn.create(so(mc("BIP0340/challenge", ...e)));
}
function nh(e) {
  return lg(e).bytes;
}
function v2(e, t, n = Pu(32)) {
  const { Fn: r, BASE: i } = Ci, o = ge(e, void 0, "message"), { bytes: s, scalar: a } = lg(t), c = ge(n, 32, "auxRand"), d = r.toBytes(a ^ so(mc("BIP0340/aux", c))), l = mc("BIP0340/nonce", d, s, o), u = r.create(so(l));
  if (u === 0n)
    throw new Error("sign failed: k is zero");
  const f = i.multiply(u), p = fd(f.y) ? u : r.neg(u), h = ud(f), w = fg(h, s, o), y = new Uint8Array(64);
  if (y.set(h, 0), y.set(r.toBytes(r.create(p + w * a)), 32), !pg(y, o, s))
    throw new Error("sign: Invalid signature produced");
  return y;
}
function pg(e, t, n) {
  const { Fp: r, Fn: i, BASE: o } = Ci, s = ge(e, 64, "signature"), a = ge(t, void 0, "message"), c = ge(n, 32, "publicKey");
  try {
    const d = ug(so(c)), l = so(s.subarray(0, 32));
    if (!r.isValidNot0(l))
      return !1;
    const u = so(s.subarray(32, 64));
    if (!i.isValidNot0(u))
      return !1;
    const f = fg(i.toBytes(l), ud(d), a), p = o.multiplyUnsafe(u).add(d.multiplyUnsafe(i.neg(f))), { x: h, y: w } = p.toAffine();
    return !(p.is0() || !fd(w) || h !== l);
  } catch {
    return !1;
  }
}
const Or = /* @__PURE__ */ (() => {
  const n = (r) => (r = r === void 0 ? Pu(48) : r, eg(r, ld.n));
  return Object.freeze({
    keygen: Ku(n, nh),
    getPublicKey: nh,
    sign: v2,
    verify: pg,
    Point: Ci,
    utils: Object.freeze({
      randomSecretKey: n,
      taggedHash: mc,
      lift_x: ug,
      pointToBytes: ud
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
]), hg = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), k2 = hg.map((e) => (9 * e + 5) % 16), yg = /* @__PURE__ */ (() => {
  const n = [[hg], [k2]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => x2[o]));
  return n;
})(), wg = yg[0], gg = yg[1], mg = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), S2 = /* @__PURE__ */ wg.map((e, t) => e.map((n) => mg[t][n])), _2 = /* @__PURE__ */ gg.map((e, t) => e.map((n) => mg[t][n])), A2 = /* @__PURE__ */ Uint32Array.from([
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
class I2 extends Mu {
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
      const h = 4 - p, w = A2[p], y = E2[p], m = wg[p], v = gg[p], k = S2[p], x = _2[p];
      for (let A = 0; A < 16; A++) {
        const $ = ca(r + rh(p, o, a, d) + ma[m[A]] + w, k[A]) + u | 0;
        r = u, u = d, d = ca(a, 10) | 0, a = o, o = $;
      }
      for (let A = 0; A < 16; A++) {
        const $ = ca(i + rh(h, s, c, l) + ma[v[A]] + y, x[A]) + f | 0;
        i = f, f = l, l = ca(c, 10) | 0, c = s, s = $;
      }
    }
    this.set(this.h1 + a + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + s | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    Pn(ma);
  }
  destroy() {
    this.destroyed = !0, Pn(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const Fu = /* @__PURE__ */ ad(() => new I2()), P2 = BigInt(0), Vo = BigInt(1), T2 = BigInt(2), O2 = BigInt(7), R2 = BigInt(256), C2 = BigInt(113), bg = [], vg = [], xg = [];
for (let e = 0, t = Vo, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], bg.push(2 * (5 * r + n)), vg.push((e + 1) * (e + 2) / 2 % 64);
  let i = P2;
  for (let o = 0; o < 7; o++)
    t = (t << Vo ^ (t >> O2) * C2) % R2, t & T2 && (i ^= Vo << (Vo << BigInt(o)) - Vo);
  xg.push(i);
}
const kg = Dw(xg, !0), B2 = kg[0], $2 = kg[1], ih = (e, t, n) => n > 32 ? Ak(e, t, n) : Sk(e, t, n), oh = (e, t, n) => n > 32 ? Ek(e, t, n) : _k(e, t, n);
function U2(e, t = 24) {
  if (En(t, "rounds"), t < 1 || t > 24)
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
      const a = vg[s], c = ih(i, o, a), d = oh(i, o, a), l = bg[s];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let s = 0; s < 50; s += 10) {
      const a = e[s], c = e[s + 1], d = e[s + 2], l = e[s + 3];
      e[s] ^= ~e[s + 2] & e[s + 4], e[s + 1] ^= ~e[s + 3] & e[s + 5], e[s + 2] ^= ~e[s + 4] & e[s + 6], e[s + 3] ^= ~e[s + 5] & e[s + 7], e[s + 4] ^= ~e[s + 6] & e[s + 8], e[s + 5] ^= ~e[s + 7] & e[s + 9], e[s + 6] ^= ~e[s + 8] & a, e[s + 7] ^= ~e[s + 9] & c, e[s + 8] ^= ~a & d, e[s + 9] ^= ~c & l;
    }
    e[0] ^= B2[r], e[1] ^= $2[r];
  }
  Pn(n);
}
let H2 = class Sg {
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
    if (this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.canXOF = i, this.rounds = o, En(r, "outputLen"), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = Rx(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    Ap(this.state32), U2(this.state32, this.rounds), Ap(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    ho(this), In(t);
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
    ho(this, !1), In(t), this.finish();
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
    return En(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (Au(t, this), this.finished)
      throw new Error("digest() was already called");
    this.writeInto(t.subarray(0, this.outputLen)), this.destroy();
  }
  digest() {
    const t = new Uint8Array(this.outputLen);
    return this.digestInto(t), t;
  }
  destroy() {
    this.destroyed = !0, Pn(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: s } = this;
    return t ||= new Sg(n, r, i, s, o), t.blockLen = n, t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = s, t.canXOF = this.canXOF, t.destroyed = this.destroyed, t;
  }
};
const L2 = (e, t, n, r = {}) => ad(() => new H2(t, e, n), r), bc = /* @__PURE__ */ L2(1, 136, 32), z2 = 1024 * 1024, _g = Object.getPrototypeOf(Uint8Array.prototype), N2 = Object.getOwnPropertyDescriptor(_g, Symbol.toStringTag).get, M2 = Object.getOwnPropertyDescriptor(_g, "byteLength").get, D2 = Uint8Array.prototype.set;
function Ag(e) {
  if (!Number.isSafeInteger(e) || e < 0) throw new Error("exact message byte length is invalid");
  if (e > z2) throw new Error("exact message exceeds the 1 MiB decoded limit");
}
function Eg(e) {
  const t = e.startsWith("0x") ? 2 : 0;
  Ag(Math.ceil((e.length - t) / 2));
}
function ju(e) {
  if (typeof e == "string")
    return Eg(e), Le(e.startsWith("0x") ? e.slice(2) : e);
  if (N2.call(e) !== "Uint8Array") throw new TypeError("exact message must be hex or Uint8Array");
  const t = M2.call(e);
  Ag(t);
  const n = new Uint8Array(t);
  return D2.call(n, e), n;
}
const Fi = typeof globalThis == "object" && "crypto" in globalThis ? globalThis.crypto : void 0;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function pd(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Ml(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function Tt(e, ...t) {
  if (!pd(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Ig(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  Ml(e.outputLen), Ml(e.blockLen);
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
function Gr(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function ao(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function fn(e, t) {
  return e << 32 - t | e >>> t;
}
function ba(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const Pg = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", F2 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function vi(e) {
  if (Tt(e), Pg)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += F2[e[n]];
  return t;
}
const Ln = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function sh(e) {
  if (e >= Ln._0 && e <= Ln._9)
    return e - Ln._0;
  if (e >= Ln.A && e <= Ln.F)
    return e - (Ln.A - 10);
  if (e >= Ln.a && e <= Ln.f)
    return e - (Ln.a - 10);
}
function As(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (Pg)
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
function Tg(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Vu(e) {
  return typeof e == "string" && (e = Tg(e)), Tt(e), e;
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
let Og = class {
};
function Wu(e) {
  const t = (r) => e().update(Vu(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
function Rg(e = 32) {
  if (Fi && typeof Fi.getRandomValues == "function")
    return Fi.getRandomValues(new Uint8Array(e));
  if (Fi && typeof Fi.randomBytes == "function")
    return Uint8Array.from(Fi.randomBytes(e));
  throw new Error("crypto.getRandomValues must be defined");
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const qu = /* @__PURE__ */ BigInt(0), Dl = /* @__PURE__ */ BigInt(1);
function xc(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}"`;
    throw new Error(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function li(e, t, n = "") {
  const r = pd(e), i = e?.length, o = t !== void 0;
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
function Cg(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  return e === "" ? qu : BigInt("0x" + e);
}
function hd(e) {
  return Cg(vi(e));
}
function Bg(e) {
  return Tt(e), Cg(vi(Uint8Array.from(e).reverse()));
}
function Gu(e, t) {
  return As(e.toString(16).padStart(t * 2, "0"));
}
function $g(e, t) {
  return Gu(e, t).reverse();
}
function xt(e, t, n) {
  let r;
  if (typeof t == "string")
    try {
      r = As(t);
    } catch (i) {
      throw new Error(e + " must be hex string or Uint8Array, cause: " + i);
    }
  else if (pd(t))
    r = Uint8Array.from(t);
  else
    throw new Error(e + " must be hex string or Uint8Array");
  return r.length, r;
}
const Wd = (e) => typeof e == "bigint" && qu <= e;
function j2(e, t, n) {
  return Wd(e) && Wd(t) && Wd(n) && t <= e && e < n;
}
function V2(e, t, n, r) {
  if (!j2(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function Ug(e) {
  let t;
  for (t = 0; e > qu; e >>= Dl, t += 1)
    ;
  return t;
}
const Zs = (e) => (Dl << BigInt(e)) - Dl;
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
function Zu(e, t, n = {}) {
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
const _t = BigInt(0), mt = BigInt(1), ui = /* @__PURE__ */ BigInt(2), Hg = /* @__PURE__ */ BigInt(3), Lg = /* @__PURE__ */ BigInt(4), zg = /* @__PURE__ */ BigInt(5), q2 = /* @__PURE__ */ BigInt(7), Ng = /* @__PURE__ */ BigInt(8), G2 = /* @__PURE__ */ BigInt(9), Mg = /* @__PURE__ */ BigInt(16);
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
function Yu(e, t, n) {
  if (!e.eql(e.sqr(t), n))
    throw new Error("Cannot find square root");
}
function Dg(e, t) {
  const n = (e.ORDER + mt) / Lg, r = e.pow(t, n);
  return Yu(e, r, t), r;
}
function Z2(e, t) {
  const n = (e.ORDER - zg) / Ng, r = e.mul(t, ui), i = e.pow(r, n), o = e.mul(t, i), s = e.mul(e.mul(o, ui), i), a = e.mul(o, e.sub(s, e.ONE));
  return Yu(e, a, t), a;
}
function Y2(e) {
  const t = Ys(e), n = Kg(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), s = (e + q2) / Mg;
  return (a, c) => {
    let d = a.pow(c, s), l = a.mul(d, r);
    const u = a.mul(d, i), f = a.mul(d, o), p = a.eql(a.sqr(l), c), h = a.eql(a.sqr(u), c);
    d = a.cmov(d, l, p), l = a.cmov(f, u, h);
    const w = a.eql(a.sqr(l), c), y = a.cmov(d, l, w);
    return Yu(a, y, c), y;
  };
}
function Kg(e) {
  if (e < Hg)
    throw new Error("sqrt is not defined for small field");
  let t = e - mt, n = 0;
  for (; t % ui === _t; )
    t /= ui, n++;
  let r = ui;
  const i = Ys(e);
  for (; dh(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return Dg;
  let o = i.pow(r, t);
  const s = (t + mt) / ui;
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
  return e % Lg === Hg ? Dg : e % Ng === zg ? Z2 : e % Mg === G2 ? Y2(e) : Kg(e);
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
  return Zu(e, n), e;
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
function Fg(e, t, n = !1) {
  const r = new Array(t.length).fill(n ? e.ZERO : void 0), i = t.reduce((s, a, c) => e.is0(a) ? s : (r[c] = s, e.mul(s, a)), e.ONE), o = e.inv(i);
  return t.reduceRight((s, a, c) => e.is0(a) ? s : (r[c] = e.mul(s, r[c]), e.mul(s, a)), o), r;
}
function dh(e, t) {
  const n = (e.ORDER - mt) / ui, r = e.pow(t, n), i = e.eql(r, e.ONE), o = e.eql(r, e.ZERO), s = e.eql(r, e.neg(e.ONE));
  if (!i && !o && !s)
    throw new Error("invalid Legendre symbol result");
  return i ? 1 : o ? 0 : -1;
}
function jg(e, t) {
  t !== void 0 && Ml(t);
  const n = t !== void 0 ? t : e.toString(2).length, r = Math.ceil(n / 8);
  return { nBitLength: n, nByteLength: r };
}
function Ys(e, t, n = !1, r = {}) {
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
  const { nBitLength: c, nByteLength: d } = jg(e, i);
  if (d > 2048)
    throw new Error("invalid field: expected ORDER of <= 2048 bytes");
  let l;
  const u = Object.freeze({
    ORDER: e,
    isLE: n,
    BITS: c,
    BYTES: d,
    MASK: Zs(c),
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
    toBytes: (f) => n ? $g(f, d) : Gu(f, d),
    fromBytes: (f, p = !0) => {
      if (a) {
        if (!a.includes(f.length) || f.length > d)
          throw new Error("Field.fromBytes: expected " + a + " bytes, got " + f.length);
        const w = new Uint8Array(d);
        w.set(f, n ? 0 : w.length - f.length), f = w;
      }
      if (f.length !== d)
        throw new Error("Field.fromBytes: expected " + d + " bytes, got " + f.length);
      let h = n ? Bg(f) : hd(f);
      if (s && (h = $t(h, e)), !p && !u.isValid(h))
        throw new Error("invalid field element: outside of range 0..ORDER");
      return h;
    },
    // TODO: we don't need it here, move out to separate fn
    invertBatch: (f) => Fg(u, f),
    // We can't move this out because Fp6, Fp12 implement it
    // and it's unclear what to return in there.
    cmov: (f, p, h) => h ? p : f
  });
  return Object.freeze(u);
}
function Vg(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  const t = e.toString(2).length;
  return Math.ceil(t / 8);
}
function Wg(e) {
  const t = Vg(e);
  return t + Math.ceil(t / 2);
}
function tS(e, t, n = !1) {
  const r = e.length, i = Vg(t), o = Wg(t);
  if (r < 16 || r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const s = n ? Bg(e) : hd(e), a = $t(s, t - mt) + mt;
  return n ? $g(a, i) : Gu(a, i);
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
let Xu = class extends Og {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = ao(this.buffer);
  }
  update(t) {
    vc(this), t = Vu(t), Tt(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = ao(t);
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
    n[s++] = 128, Gr(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    nS(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = ao(t), c = this.outputLen;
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
const vr = /* @__PURE__ */ Uint32Array.from([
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
const uh = (e, t, n) => e >>> n, fh = (e, t, n) => e << 32 - n | t >>> n, ji = (e, t, n) => e >>> n | t << 32 - n, Vi = (e, t, n) => e << 32 - n | t >>> n, ka = (e, t, n) => e << 64 - n | t >>> n - 32, Sa = (e, t, n) => e >>> n - 32 | t << 64 - n;
function zn(e, t, n, r) {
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
]), xr = /* @__PURE__ */ new Uint32Array(64);
let hS = class extends Xu {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = vr[0] | 0, this.B = vr[1] | 0, this.C = vr[2] | 0, this.D = vr[3] | 0, this.E = vr[4] | 0, this.F = vr[5] | 0, this.G = vr[6] | 0, this.H = vr[7] | 0;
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
      xr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = xr[u - 15], p = xr[u - 2], h = fn(f, 7) ^ fn(f, 18) ^ f >>> 3, w = fn(p, 17) ^ fn(p, 19) ^ p >>> 10;
      xr[u] = w + xr[u - 7] + h + xr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = fn(a, 6) ^ fn(a, 11) ^ fn(a, 25), p = l + f + rS(a, c, d) + pS[u] + xr[u] | 0, w = (fn(r, 2) ^ fn(r, 13) ^ fn(r, 22)) + iS(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    Gr(xr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Gr(this.buffer);
  }
};
const qg = sS([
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
].map((e) => BigInt(e))), yS = qg[0], wS = qg[1], kr = /* @__PURE__ */ new Uint32Array(80), Sr = /* @__PURE__ */ new Uint32Array(80);
let gS = class extends Xu {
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
      kr[k] = t.getUint32(n), Sr[k] = t.getUint32(n += 4);
    for (let k = 16; k < 80; k++) {
      const x = kr[k - 15] | 0, A = Sr[k - 15] | 0, $ = ji(x, A, 1) ^ ji(x, A, 8) ^ uh(x, A, 7), H = Vi(x, A, 1) ^ Vi(x, A, 8) ^ fh(x, A, 7), L = kr[k - 2] | 0, R = Sr[k - 2] | 0, z = ji(L, R, 19) ^ ka(L, R, 61) ^ uh(L, R, 6), K = Vi(L, R, 19) ^ Sa(L, R, 61) ^ fh(L, R, 6), E = dS(H, K, Sr[k - 7], Sr[k - 16]), I = lS(E, $, z, kr[k - 7], kr[k - 16]);
      kr[k] = I | 0, Sr[k] = E | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: w, Gl: y, Hh: m, Hl: v } = this;
    for (let k = 0; k < 80; k++) {
      const x = ji(u, f, 14) ^ ji(u, f, 18) ^ ka(u, f, 41), A = Vi(u, f, 14) ^ Vi(u, f, 18) ^ Sa(u, f, 41), $ = u & p ^ ~u & w, H = f & h ^ ~f & y, L = uS(v, A, H, wS[k], Sr[k]), R = fS(L, m, x, $, yS[k], kr[k]), z = L | 0, K = ji(r, i, 28) ^ ka(r, i, 34) ^ ka(r, i, 39), E = Vi(r, i, 28) ^ Sa(r, i, 34) ^ Sa(r, i, 39), I = r & o ^ r & a ^ o & a, S = i & s ^ i & c ^ s & c;
      m = w | 0, v = y | 0, w = p | 0, y = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = zn(d | 0, l | 0, R | 0, z | 0), d = a | 0, l = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const b = aS(z, E, S);
      r = cS(b, R, K, I), i = b | 0;
    }
    ({ h: r, l: i } = zn(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = zn(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = zn(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: d, l } = zn(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = zn(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = zn(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: w, l: y } = zn(this.Gh | 0, this.Gl | 0, w | 0, y | 0), { h: m, l: v } = zn(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, s, a, c, d, l, u, f, p, h, w, y, m, v);
  }
  roundClean() {
    Gr(kr, Sr);
  }
  destroy() {
    Gr(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
};
const Ju = /* @__PURE__ */ Wu(() => new hS()), ph = /* @__PURE__ */ Wu(() => new gS());
let Gg = class extends Og {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, Ig(t);
    const r = Vu(n);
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
    this.oHash.update(o), Gr(o);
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
const kc = (e, t, n) => new Gg(e, t).update(n).digest();
kc.create = (e, t) => new Gg(e, t);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const go = BigInt(0), fi = BigInt(1);
function Sc(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function qd(e, t) {
  const n = Fg(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function Zg(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function Gd(e, t) {
  Zg(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = Zs(e), s = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: s };
}
function hh(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: s } = n;
  let a = Number(e & i), c = e >> s;
  a > r && (a -= o, c += fi);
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
const Zd = /* @__PURE__ */ new WeakMap(), Yg = /* @__PURE__ */ new WeakMap();
function Yd(e) {
  return Yg.get(e) || 1;
}
function yh(e) {
  if (e !== go)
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
    for (; n > go; )
      n & fi && (r = r.add(i)), i = i.double(), n >>= fi;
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
    const { windows: r, windowSize: i } = Gd(n, this.bits), o = [];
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
    const s = Gd(t, this.bits);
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
    const o = Gd(t, this.bits);
    for (let s = 0; s < o.windows && r !== go; s++) {
      const { nextN: a, offset: c, isZero: d, isNeg: l } = hh(r, s, o);
      if (r = a, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return yh(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = Zd.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), Zd.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = Yd(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = Yd(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    Zg(n, this.bits), Yg.set(t, n), Zd.delete(t);
  }
  hasCache(t) {
    return Yd(t) !== 1;
  }
}
function xS(e, t, n, r) {
  let i = t, o = e.ZERO, s = e.ZERO;
  for (; n > go || r > go; )
    n & fi && (o = o.add(i)), r & fi && (s = s.add(i)), i = i.double(), n >>= fi, r >>= fi;
  return { p1: o, p2: s };
}
function kS(e, t, n, r) {
  mS(n, e), bS(r, t);
  const i = n.length, o = r.length;
  if (i !== o)
    throw new Error("arrays of points and scalars must have equal length");
  const s = e.ZERO, a = Ug(BigInt(i));
  let c = 1;
  a > 12 ? c = a - 3 : a > 4 ? c = a - 2 : a > 0 && (c = 2);
  const d = Zs(c), l = new Array(Number(d) + 1).fill(s), u = Math.floor((t.BITS - 1) / c) * c;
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
    return Ys(e, { isLE: n });
}
function SS(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > go))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = wh(t.p, n.Fp, r), o = wh(t.n, n.Fn, r), a = ["Gx", "Gy", "a", "b"];
  for (const c of a)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const gh = (e, t) => (e + (e >= 0 ? t : -t) / Xg) / t;
function _S(e, t, n) {
  const [[r, i], [o, s]] = t, a = gh(s * e, n), c = gh(-i * e, n);
  let d = e - a * r - c * o, l = -a * i - c * s;
  const u = d < Gn, f = l < Gn;
  u && (d = -d), f && (l = -l);
  const p = Zs(Math.ceil(Ug(n) / 2)) + co;
  if (d < Gn || d >= p || l < Gn || l >= p)
    throw new Error("splitScalar (endomorphism): failed, k=" + e);
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function Kl(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function Xd(e, t) {
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return xc(n.lowS, "lowS"), xc(n.prehash, "prehash"), n.format !== void 0 && Kl(n.format), n;
}
class AS extends Error {
  constructor(t = "") {
    super(t);
  }
}
const jn = {
  // asn.1 DER encoding utils
  Err: AS,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = jn;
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
      const { Err: n } = jn;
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
      const { Err: t } = jn;
      if (e < Gn)
        throw new t("integer: negative integers are not allowed");
      let n = va(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = jn;
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return hd(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = jn, i = xt("signature", e), { v: o, l: s } = r.decode(48, i);
    if (s.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: a, l: c } = r.decode(2, o), { v: d, l } = r.decode(2, c);
    if (l.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(a), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = jn, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
}, Gn = BigInt(0), co = BigInt(1), Xg = BigInt(2), _a = BigInt(3), ES = BigInt(4);
function eo(e, t) {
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
  Zu(t, {}, {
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
  const d = Qg(r, i);
  function l() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function u(E, I, S) {
    const { x: b, y: P } = I.toAffine(), T = r.toBytes(b);
    if (xc(S, "isCompressed"), S) {
      l();
      const _ = !r.isOdd(P);
      return Ut(Jg(_), T);
    } else
      return Ut(Uint8Array.of(4), T, r.toBytes(P));
  }
  function f(E) {
    li(E, void 0, "Point");
    const { publicKey: I, publicKeyUncompressed: S } = d, b = E.length, P = E[0], T = E.subarray(1);
    if (b === I && (P === 2 || P === 3)) {
      const _ = r.fromBytes(T);
      if (!r.isValid(_))
        throw new Error("bad point: is not on curve, wrong x");
      const O = w(_);
      let C;
      try {
        C = r.sqrt(O);
      } catch (M) {
        const N = M instanceof Error ? ": " + M.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + N);
      }
      l();
      const B = r.isOdd(C);
      return (P & 1) === 1 !== B && (C = r.neg(C)), { x: _, y: C };
    } else if (b === S && P === 4) {
      const _ = r.BYTES, O = r.fromBytes(T.subarray(0, _)), C = r.fromBytes(T.subarray(_, _ * 2));
      if (!y(O, C))
        throw new Error("bad point: is not on curve");
      return { x: O, y: C };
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
    const _ = r.mul(S, I), O = r.mul(b, I), C = r.mul(P, I);
    if (T)
      return { x: r.ZERO, y: r.ZERO };
    if (!r.eql(C, r.ONE))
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
      const S = R.fromAffine(h(li(I, void 0, "point")));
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
      const { X: S, Y: b, Z: P } = this, { X: T, Y: _, Z: O } = I, C = r.eql(r.mul(S, O), r.mul(T, P)), B = r.eql(r.mul(b, O), r.mul(_, P));
      return C && B;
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
      let O = r.ZERO, C = r.ZERO, B = r.ZERO, U = r.mul(P, P), M = r.mul(T, T), N = r.mul(_, _), F = r.mul(P, T);
      return F = r.add(F, F), B = r.mul(P, _), B = r.add(B, B), O = r.mul(I, B), C = r.mul(b, N), C = r.add(O, C), O = r.sub(M, C), C = r.add(M, C), C = r.mul(O, C), O = r.mul(F, O), B = r.mul(b, B), N = r.mul(I, N), F = r.sub(U, N), F = r.mul(I, F), F = r.add(F, B), B = r.add(U, U), U = r.add(B, U), U = r.add(U, N), U = r.mul(U, F), C = r.add(C, U), N = r.mul(T, _), N = r.add(N, N), U = r.mul(N, F), O = r.sub(O, U), B = r.mul(N, M), B = r.add(B, B), B = r.add(B, B), new R(O, C, B);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(I) {
      x(I);
      const { X: S, Y: b, Z: P } = this, { X: T, Y: _, Z: O } = I;
      let C = r.ZERO, B = r.ZERO, U = r.ZERO;
      const M = o.a, N = r.mul(o.b, _a);
      let F = r.mul(S, T), W = r.mul(b, _), Z = r.mul(P, O), j = r.add(S, b), Y = r.add(T, _);
      j = r.mul(j, Y), Y = r.add(F, W), j = r.sub(j, Y), Y = r.add(S, P);
      let X = r.add(T, O);
      return Y = r.mul(Y, X), X = r.add(F, Z), Y = r.sub(Y, X), X = r.add(b, P), C = r.add(_, O), X = r.mul(X, C), C = r.add(W, Z), X = r.sub(X, C), U = r.mul(M, Y), C = r.mul(N, Z), U = r.add(C, U), C = r.sub(W, U), U = r.add(W, U), B = r.mul(C, U), W = r.add(F, F), W = r.add(W, F), Z = r.mul(M, Z), Y = r.mul(N, Y), W = r.add(W, Z), Z = r.sub(F, Z), Z = r.mul(M, Z), Y = r.add(Y, Z), F = r.mul(W, Y), B = r.add(B, F), F = r.mul(X, Y), C = r.mul(j, C), C = r.sub(C, F), F = r.mul(j, W), U = r.mul(X, U), U = r.add(U, F), new R(C, B, U);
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
      const T = (_) => K.cached(this, _, (O) => qd(R, O));
      if (S) {
        const { k1neg: _, k1: O, k2neg: C, k2: B } = A(I), { p: U, f: M } = T(O), { p: N, f: F } = T(B);
        P = M.add(F), b = L(S.beta, U, N, _, C);
      } else {
        const { p: _, f: O } = T(I);
        b = _, P = O;
      }
      return qd(R, [b, P])[0];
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
      if (I === Gn || b.is0())
        return R.ZERO;
      if (I === co)
        return b;
      if (K.hasCache(this))
        return this.multiply(I);
      if (S) {
        const { k1neg: P, k1: T, k2neg: _, k2: O } = A(I), { p1: C, p2: B } = xS(R, b, T, O);
        return L(S.beta, C, B, P, _);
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
      return s === co ? !0 : I ? I(R, this) : K.unsafe(this, a).is0();
    }
    clearCofactor() {
      const { clearCofactor: I } = t;
      return s === co ? this : I ? I(R, this) : this.multiplyUnsafe(s);
    }
    isSmallOrder() {
      return this.multiplyUnsafe(s).is0();
    }
    toBytes(I = !0) {
      return xc(I, "isCompressed"), this.assertValidity(), p(R, this, I);
    }
    toHex(I = !0) {
      return vi(this.toBytes(I));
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
      return qd(R, I);
    }
    static msm(I, S) {
      return kS(R, i, I, S);
    }
    static fromPrivateKey(I) {
      return R.BASE.multiply(eo(i, I));
    }
  }
  R.BASE = new R(o.Gx, o.Gy, r.ONE), R.ZERO = new R(r.ZERO, r.ONE, r.ZERO), R.Fp = r, R.Fn = i;
  const z = i.BITS, K = new vS(R, t.endo ? Math.ceil(z / 2) : z);
  return R.BASE.precompute(8), R;
}
function Jg(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function Qg(e, t) {
  return {
    secretKey: t.BYTES,
    publicKey: 1 + e.BYTES,
    publicKeyUncompressed: 1 + 2 * e.BYTES,
    publicKeyHasPrefix: !0,
    signature: 2 * t.BYTES
  };
}
function PS(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes || Rg, i = Object.assign(Qg(e.Fp, n), { seed: Wg(n.ORDER) });
  function o(p) {
    try {
      return !!eo(n, p);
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
    return tS(li(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, h = !0) {
    return e.BASE.multiply(eo(n, p)).toBytes(h);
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
    const y = eo(n, p);
    return e.fromHex(h).multiply(y).toBytes(w);
  }
  return Object.freeze({ getPublicKey: c, getSharedSecret: u, keygen: d, Point: e, utils: {
    isValidSecretKey: o,
    isValidPublicKey: s,
    randomSecretKey: a,
    // TODO: remove
    isValidPrivateKey: o,
    randomPrivateKey: a,
    normPrivateKeyToScalar: (p) => eo(n, p),
    precompute(p = 8, h = e.BASE) {
      return h.precompute(p, !1);
    }
  }, lengths: i });
}
function TS(e, t, n = {}) {
  Ig(t), Zu(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  });
  const r = n.randomBytes || Rg, i = n.hmac || ((S, ...b) => kc(t, S, Ut(...b))), { Fp: o, Fn: s } = e, { ORDER: a, BITS: c } = s, { keygen: d, getPublicKey: l, getSharedSecret: u, utils: f, lengths: p } = PS(e, n), h = {
    prehash: !1,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !1,
    format: void 0,
    //'compact' as ECDSASigFormat,
    extraEntropy: !1
  }, w = "compact";
  function y(S) {
    const b = a >> co;
    return S > b;
  }
  function m(S, b) {
    if (!s.isValidNot0(b))
      throw new Error(`invalid signature ${S}: out of range 1..Point.Fn.ORDER`);
    return b;
  }
  function v(S, b) {
    Kl(b);
    const P = p.signature, T = b === "compact" ? P : b === "recovered" ? P + 1 : void 0;
    return li(S, T, `${b} signature`);
  }
  class k {
    constructor(b, P, T) {
      this.r = m("r", b), this.s = m("s", P), T != null && (this.recovery = T), Object.freeze(this);
    }
    static fromBytes(b, P = w) {
      v(b, P);
      let T;
      if (P === "der") {
        const { r: B, s: U } = jn.toSig(li(b));
        return new k(B, U);
      }
      P === "recovered" && (T = b[0], P = "compact", b = b.subarray(1));
      const _ = s.BYTES, O = b.subarray(0, _), C = b.subarray(_, _ * 2);
      return new k(s.fromBytes(O), s.fromBytes(C), T);
    }
    static fromHex(b, P) {
      return this.fromBytes(As(b), P);
    }
    addRecoveryBit(b) {
      return new k(this.r, this.s, b);
    }
    recoverPublicKey(b) {
      const P = o.ORDER, { r: T, s: _, recovery: O } = this;
      if (O == null || ![0, 1, 2, 3].includes(O))
        throw new Error("recovery id invalid");
      if (a * Xg < P && O > 1)
        throw new Error("recovery id is ambiguous for h>1 curve");
      const B = O === 2 || O === 3 ? T + a : T;
      if (!o.isValid(B))
        throw new Error("recovery id 2 or 3 invalid");
      const U = o.toBytes(B), M = e.fromBytes(Ut(Jg((O & 1) === 0), U)), N = s.inv(B), F = A(xt("msgHash", b)), W = s.create(-F * N), Z = s.create(_ * N), j = e.BASE.multiplyUnsafe(W).add(M.multiplyUnsafe(Z));
      if (j.is0())
        throw new Error("point at infinify");
      return j.assertValidity(), j;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return y(this.s);
    }
    toBytes(b = w) {
      if (Kl(b), b === "der")
        return As(jn.hexFromSig(this));
      const P = s.toBytes(this.r), T = s.toBytes(this.s);
      if (b === "recovered") {
        if (this.recovery == null)
          throw new Error("recovery bit must be present");
        return Ut(Uint8Array.of(this.recovery), P, T);
      }
      return Ut(P, T);
    }
    toHex(b) {
      return vi(this.toBytes(b));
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
      return vi(this.toBytes("der"));
    }
    toCompactRawBytes() {
      return this.toBytes("compact");
    }
    toCompactHex() {
      return vi(this.toBytes("compact"));
    }
  }
  const x = n.bits2int || function(b) {
    if (b.length > 8192)
      throw new Error("input is too large");
    const P = hd(b), T = b.length * 8 - c;
    return T > 0 ? P >> BigInt(T) : P;
  }, A = n.bits2int_modN || function(b) {
    return s.create(x(b));
  }, $ = Zs(c);
  function H(S) {
    return V2("num < 2^" + c, S, Gn, $), s.toBytes(S);
  }
  function L(S, b) {
    return li(S, void 0, "message"), b ? li(t(S), void 0, "prehashed message") : S;
  }
  function R(S, b, P) {
    if (["recovered", "canonical"].some((W) => W in P))
      throw new Error("sign() legacy options not supported");
    const { lowS: T, prehash: _, extraEntropy: O } = Xd(P, h);
    S = L(S, _);
    const C = A(S), B = eo(s, b), U = [H(B), H(C)];
    if (O != null && O !== !1) {
      const W = O === !0 ? r(p.secretKey) : O;
      U.push(xt("extraEntropy", W));
    }
    const M = Ut(...U), N = C;
    function F(W) {
      const Z = x(W);
      if (!s.isValidNot0(Z))
        return;
      const j = s.inv(Z), Y = e.BASE.multiply(Z).toAffine(), X = s.create(Y.x);
      if (X === Gn)
        return;
      const fe = s.create(j * s.create(N + X * B));
      if (fe === Gn)
        return;
      let ue = (Y.x === X ? 0 : 2) | Number(Y.y & co), Ne = fe;
      return T && y(fe) && (Ne = s.neg(fe), ue ^= 1), new k(X, Ne, ue);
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
    const P = typeof S == "string" || pd(S), T = !P && S !== null && typeof S == "object" && typeof S.r == "bigint" && typeof S.s == "bigint";
    if (!P && !T)
      throw new Error("invalid signature, expected Uint8Array, hex string or Signature instance");
    if (T)
      b = new k(S.r, S.s);
    else if (P) {
      try {
        b = k.fromBytes(xt("sig", S), "der");
      } catch (_) {
        if (!(_ instanceof jn.Err))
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
    const { lowS: _, prehash: O, format: C } = Xd(T, h);
    if (P = xt("publicKey", P), b = L(xt("message", b), O), "strict" in T)
      throw new Error("options.strict was renamed to lowS");
    const B = C === void 0 ? K(S) : k.fromBytes(xt("sig", S), C);
    if (B === !1)
      return !1;
    try {
      const U = e.fromBytes(P);
      if (_ && B.hasHighS())
        return !1;
      const { r: M, s: N } = B, F = A(b), W = s.inv(N), Z = s.create(F * W), j = s.create(M * W), Y = e.BASE.multiplyUnsafe(Z).add(U.multiplyUnsafe(j));
      return Y.is0() ? !1 : s.create(Y.x) === M;
    } catch {
      return !1;
    }
  }
  function I(S, b, P = {}) {
    const { prehash: T } = Xd(P, h);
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
  const i = Ys(t.n, {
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
function CS(e, t) {
  const n = t.Point;
  return Object.assign({}, t, {
    ProjectivePoint: n,
    CURVE: Object.assign({}, e, jg(n.Fn.ORDER, n.Fn.BITS))
  });
}
function BS(e) {
  const { CURVE: t, curveOpts: n, hash: r, ecdsaOpts: i } = RS(e), o = IS(t, n), s = TS(o, r, i);
  return CS(e, s);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function $S(e, t) {
  const n = (r) => BS({ ...e, hash: r });
  return { ...n(t), create: n };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Qu = {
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
  const t = Qu.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), s = BigInt(23), a = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = Rt(l, n, t) * l % t, f = Rt(u, n, t) * l % t, p = Rt(f, mh, t) * d % t, h = Rt(p, i, t) * p % t, w = Rt(h, o, t) * h % t, y = Rt(w, a, t) * w % t, m = Rt(y, c, t) * y % t, v = Rt(m, a, t) * w % t, k = Rt(v, n, t) * l % t, x = Rt(k, s, t) * h % t, A = Rt(x, r, t) * d % t, $ = Rt(A, mh, t);
  if (!Fl.eql(Fl.sqr($), e))
    throw new Error("Cannot find square root");
  return $;
}
const Fl = Ys(Qu.p, { sqrt: HS }), Dn = $S({ ...Qu, Fp: Fl, lowS: !0, endo: US }, Ju), LS = /* @__PURE__ */ Uint8Array.from([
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
]), em = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), zS = em.map((e) => (9 * e + 5) % 16), tm = /* @__PURE__ */ (() => {
  const n = [[em], [zS]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => LS[o]));
  return n;
})(), nm = tm[0], rm = tm[1], im = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), NS = /* @__PURE__ */ nm.map((e, t) => e.map((n) => im[t][n])), MS = /* @__PURE__ */ rm.map((e, t) => e.map((n) => im[t][n])), DS = /* @__PURE__ */ Uint32Array.from([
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
class FS extends Xu {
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
      const h = 4 - p, w = DS[p], y = KS[p], m = nm[p], v = rm[p], k = NS[p], x = MS[p];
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
    Gr(Aa);
  }
  destroy() {
    this.destroyed = !0, Gr(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const jS = /* @__PURE__ */ Wu(() => new FS());
/*! scure-base - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function Es(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function om(e, t) {
  return Array.isArray(t) ? t.length === 0 ? !0 : e ? t.every((n) => typeof n == "string") : t.every((n) => Number.isSafeInteger(n)) : !1;
}
function sm(e) {
  if (typeof e != "function")
    throw new Error("function expected");
  return !0;
}
function mo(e, t) {
  if (typeof t != "string")
    throw new Error(`${e}: string expected`);
  return !0;
}
function $o(e) {
  if (!Number.isSafeInteger(e))
    throw new Error(`invalid integer: ${e}`);
}
function _c(e) {
  if (!Array.isArray(e))
    throw new Error("array expected");
}
function Ac(e, t) {
  if (!om(!0, t))
    throw new Error(`${e}: array of strings expected`);
}
function ef(e, t) {
  if (!om(!1, t))
    throw new Error(`${e}: array of numbers expected`);
}
// @__NO_SIDE_EFFECTS__
function yd(...e) {
  const t = (o) => o, n = (o, s) => (a) => o(s(a)), r = e.map((o) => o.encode).reduceRight(n, t), i = e.map((o) => o.decode).reduce(n, t);
  return { encode: r, decode: i };
}
// @__NO_SIDE_EFFECTS__
function tf(e) {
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
      mo("alphabet.decode", o);
      const s = r.get(o);
      if (s === void 0)
        throw new Error(`Unknown letter: "${o}". Allowed: ${e}`);
      return s;
    }))
  };
}
// @__NO_SIDE_EFFECTS__
function nf(e = "") {
  return mo("join", e), {
    encode: (t) => (Ac("join.decode", t), t.join(e)),
    decode: (t) => (mo("join.decode", t), t.split(e))
  };
}
// @__NO_SIDE_EFFECTS__
function VS(e, t = "=") {
  return $o(e), mo("padding", t), {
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
function jl(e, t, n) {
  if (t < 2)
    throw new Error(`convertRadix: invalid from=${t}, base cannot be less than 2`);
  if (n < 2)
    throw new Error(`convertRadix: invalid to=${n}, base cannot be less than 2`);
  if (_c(e), !e.length)
    return [];
  let r = 0;
  const i = [], o = Array.from(e, (a) => {
    if ($o(a), a < 0 || a >= t)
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
const am = (e, t) => t === 0 ? e : am(t, e % t), Ec = /* @__NO_SIDE_EFFECTS__ */ (e, t) => e + (t - am(e, t)), Qa = /* @__PURE__ */ (() => {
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
    if ($o(d), d >= s)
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
function cm(e) {
  $o(e);
  const t = 2 ** 8;
  return {
    encode: (n) => {
      if (!Es(n))
        throw new Error("radix.encode input should be Uint8Array");
      return jl(Array.from(n), t, e);
    },
    decode: (n) => (ef("radix.decode", n), Uint8Array.from(jl(n, e, t)))
  };
}
// @__NO_SIDE_EFFECTS__
function dm(e, t = !1) {
  if ($o(e), e <= 0 || e > 32)
    throw new Error("radix2: bits should be in (0..32]");
  if (/* @__PURE__ */ Ec(8, e) > 32 || /* @__PURE__ */ Ec(e, 8) > 32)
    throw new Error("radix2: carry overflow");
  return {
    encode: (n) => {
      if (!Es(n))
        throw new Error("radix2.encode input should be Uint8Array");
      return Ic(Array.from(n), 8, e, !t);
    },
    decode: (n) => (ef("radix2.decode", n), Uint8Array.from(Ic(n, e, 8, t)))
  };
}
function vh(e) {
  return sm(e), function(...t) {
    try {
      return e.apply(null, t);
    } catch {
    }
  };
}
function lm(e, t) {
  return $o(e), sm(t), {
    encode(n) {
      if (!Es(n))
        throw new Error("checksum.encode: input should be Uint8Array");
      const r = t(n).slice(0, e), i = new Uint8Array(n.length + e);
      return i.set(n), i.set(r, n.length), i;
    },
    decode(n) {
      if (!Es(n))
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
  alphabet: tf,
  chain: yd,
  checksum: lm,
  convertRadix: jl,
  convertRadix2: Ic,
  radix: cm,
  radix2: dm,
  join: nf,
  padding: VS
}, WS = /* @__NO_SIDE_EFFECTS__ */ (e) => /* @__PURE__ */ yd(/* @__PURE__ */ cm(58), /* @__PURE__ */ tf(e), /* @__PURE__ */ nf("")), um = /* @__PURE__ */ WS("123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"), fm = (e) => /* @__PURE__ */ yd(lm(4, (t) => e(e(t))), um), qS = fm, Vl = /* @__PURE__ */ yd(/* @__PURE__ */ tf("qpzry9x8gf2tvdw0s3jn54khce6mua7l"), /* @__PURE__ */ nf("")), xh = [996825010, 642813549, 513874426, 1027748829, 705979059];
function Wo(e) {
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
    i = Wo(i) ^ s >> 5;
  }
  i = Wo(i);
  for (let o = 0; o < r; o++)
    i = Wo(i) ^ e.charCodeAt(o) & 31;
  for (let o of t)
    i = Wo(i) ^ o;
  for (let o = 0; o < 6; o++)
    i = Wo(i);
  return i ^= n, Vl.encode(Ic([i % Qa[30]], 30, 5, !1));
}
// @__NO_SIDE_EFFECTS__
function pm(e) {
  const t = e === "bech32" ? 1 : 734539939, n = /* @__PURE__ */ dm(5), r = n.decode, i = n.encode, o = vh(r);
  function s(u, f, p = 90) {
    mo("bech32.encode prefix", u), Es(f) && (f = Array.from(f)), ef("bech32.encode", f);
    const h = u.length;
    if (h === 0)
      throw new TypeError(`Invalid prefix length ${h}`);
    const w = h + 7 + f.length;
    if (p !== !1 && w > p)
      throw new TypeError(`Length ${w} exceeds limit ${p}`);
    const y = u.toLowerCase(), m = kh(y, f, t);
    return `${y}1${Vl.encode(f)}${m}`;
  }
  function a(u, f = 90) {
    mo("bech32.decode input", u);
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
    const v = Vl.decode(m).slice(0, -6), k = kh(y, v, t);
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
const Sh = /* @__PURE__ */ pm("bech32"), _h = /* @__PURE__ */ pm("bech32m");
/*! scure-bip32 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const Ia = Dn.ProjectivePoint, Jd = fm(Ju);
function Ah(e) {
  Tt(e);
  const t = e.length === 0 ? "0" : vi(e);
  return BigInt("0x" + t);
}
function GS(e) {
  if (typeof e != "bigint")
    throw new Error("bigint expected");
  return As(e.toString(16).padStart(64, "0"));
}
const ZS = Tg("Bitcoin seed"), Qd = { private: 76066276, public: 76067358 }, el = 2147483648, YS = (e) => jS(Ju(e)), XS = (e) => ao(e).getUint32(0, !1), Pa = (e) => {
  if (!Number.isSafeInteger(e) || e < 0 || e > 2 ** 32 - 1)
    throw new Error("invalid number, should be from 0 to 2**32-1, got " + e);
  const t = new Uint8Array(4);
  return ao(t).setUint32(0, e, !1), t;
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
    return Jd.encode(this.serialize(this.versions.private, Ut(new Uint8Array([0]), t)));
  }
  get publicExtendedKey() {
    if (!this.pubKey)
      throw new Error("No public key");
    return Jd.encode(this.serialize(this.versions.public, this.pubKey));
  }
  static fromMasterSeed(t, n = Qd) {
    if (Tt(t), 8 * t.length < 128 || 8 * t.length > 512)
      throw new Error("HDKey: seed length must be between 128 and 512 bits; 256 bits is advised, got " + t.length);
    const r = kc(ph, ZS, t);
    return new $r({
      versions: n,
      chainCode: r.slice(32),
      privateKey: r.slice(0, 32)
    });
  }
  static fromExtendedKey(t, n = Qd) {
    const r = Jd.decode(t), i = ao(r), o = i.getUint32(0, !1), s = {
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
    if (this.versions = t.versions || Qd, this.depth = t.depth || 0, this.chainCode = t.chainCode || null, this.index = t.index || 0, this.parentFingerprint = t.parentFingerprint || 0, !this.depth && (this.parentFingerprint || this.index))
      throw new Error("HDKey: zero depth with non-zero index/parent fingerprint");
    if (t.publicKey && t.privateKey)
      throw new Error("HDKey: publicKey and privateKey at same time.");
    if (t.privateKey) {
      if (!Dn.utils.isValidPrivateKey(t.privateKey))
        throw new Error("Invalid private key");
      this.privKey = typeof t.privateKey == "bigint" ? t.privateKey : Ah(t.privateKey), this.privKeyBytes = GS(this.privKey), this.pubKey = Dn.getPublicKey(t.privateKey, !0);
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
      if (!Number.isSafeInteger(a) || a >= el)
        throw new Error("Invalid index");
      o[2] === "'" && (a += el), r = r.deriveChild(a);
    }
    return r;
  }
  deriveChild(t) {
    if (!this.pubKey || !this.chainCode)
      throw new Error("No publicKey or chainCode set");
    let n = Pa(t);
    if (t >= el) {
      const a = this.privateKey;
      if (!a)
        throw new Error("Could not derive hardened child key");
      n = Ut(new Uint8Array([0]), a, n);
    } else
      n = Ut(this.pubKey, n);
    const r = kc(ph, this.chainCode, n), i = Ah(r.slice(0, 32)), o = r.slice(32);
    if (!Dn.utils.isValidPrivateKey(i))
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
        const a = $t(this.privKey + i, Dn.CURVE.n);
        if (!Dn.utils.isValidPrivateKey(a))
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
    return Tt(t, 32), Dn.sign(t, this.privKey).toCompactRawBytes();
  }
  verify(t, n) {
    if (Tt(t, 32), Tt(n, 64), !this.publicKey)
      throw new Error("No publicKey set!");
    let r;
    try {
      r = Dn.Signature.fromCompact(n);
    } catch {
      return !1;
    }
    return Dn.verify(r, t, this.publicKey);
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
function ls(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function Uo(e, ...t) {
  if (!JS(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function hm(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  ls(e.outputLen), ls(e.blockLen);
}
function Pc(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function QS(e, t) {
  Uo(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function Pi(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function ec(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function pn(e, t) {
  return e << 32 - t | e >>> t;
}
function ym(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function rf(e) {
  return typeof e == "string" && (e = ym(e)), Uo(e), e;
}
function Eh(e) {
  return typeof e == "string" && (e = ym(e)), Uo(e), e;
}
function e_(e, t) {
  if (t !== void 0 && {}.toString.call(t) !== "[object Object]")
    throw new Error("options should be object or undefined");
  return Object.assign(e, t);
}
let wm = class {
};
function gm(e) {
  const t = (r) => e().update(rf(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
class mm extends wm {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, hm(t);
    const r = rf(n);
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
    this.oHash.update(o), Pi(o);
  }
  update(t) {
    return Pc(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    Pc(this), Uo(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const bm = (e, t, n) => new mm(e, t).update(n).digest();
bm.create = (e, t) => new mm(e, t);
function t_(e, t, n, r) {
  hm(e);
  const i = e_({ dkLen: 32, asyncTick: 10 }, r), { c: o, dkLen: s, asyncTick: a } = i;
  if (ls(o), ls(s), ls(a), o < 1)
    throw new Error("iterations (c) should be >= 1");
  const c = Eh(t), d = Eh(n), l = new Uint8Array(s), u = bm.create(e, c), f = u._cloneInto().update(d);
  return { c: o, dkLen: s, asyncTick: a, DK: l, PRF: u, PRFSalt: f };
}
function n_(e, t, n, r, i) {
  return e.destroy(), t.destroy(), r && r.destroy(), Pi(i), n;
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
let vm = class extends wm {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = ec(this.buffer);
  }
  update(t) {
    Pc(this), t = rf(t), Uo(t);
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
    n[s++] = 128, Pi(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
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
const _r = /* @__PURE__ */ Uint32Array.from([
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
const Ph = (e, t, n) => e >>> n, Th = (e, t, n) => e << 32 - n | t >>> n, Wi = (e, t, n) => e >>> n | t << 32 - n, qi = (e, t, n) => e << 32 - n | t >>> n, Oa = (e, t, n) => e << 64 - n | t >>> n - 32, Ra = (e, t, n) => e >>> n - 32 | t << 64 - n;
function Nn(e, t, n, r) {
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
]), Ar = /* @__PURE__ */ new Uint32Array(64);
let w_ = class extends vm {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = _r[0] | 0, this.B = _r[1] | 0, this.C = _r[2] | 0, this.D = _r[3] | 0, this.E = _r[4] | 0, this.F = _r[5] | 0, this.G = _r[6] | 0, this.H = _r[7] | 0;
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
      Ar[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Ar[u - 15], p = Ar[u - 2], h = pn(f, 7) ^ pn(f, 18) ^ f >>> 3, w = pn(p, 17) ^ pn(p, 19) ^ p >>> 10;
      Ar[u] = w + Ar[u - 7] + h + Ar[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = pn(a, 6) ^ pn(a, 11) ^ pn(a, 25), p = l + f + o_(a, c, d) + y_[u] + Ar[u] | 0, w = (pn(r, 2) ^ pn(r, 13) ^ pn(r, 22)) + s_(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    Pi(Ar);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Pi(this.buffer);
  }
};
const xm = c_([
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
].map((e) => BigInt(e))), g_ = xm[0], m_ = xm[1], Er = /* @__PURE__ */ new Uint32Array(80), Ir = /* @__PURE__ */ new Uint32Array(80);
class b_ extends vm {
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
      Er[k] = t.getUint32(n), Ir[k] = t.getUint32(n += 4);
    for (let k = 16; k < 80; k++) {
      const x = Er[k - 15] | 0, A = Ir[k - 15] | 0, $ = Wi(x, A, 1) ^ Wi(x, A, 8) ^ Ph(x, A, 7), H = qi(x, A, 1) ^ qi(x, A, 8) ^ Th(x, A, 7), L = Er[k - 2] | 0, R = Ir[k - 2] | 0, z = Wi(L, R, 19) ^ Oa(L, R, 61) ^ Ph(L, R, 6), K = qi(L, R, 19) ^ Ra(L, R, 61) ^ Th(L, R, 6), E = u_(H, K, Ir[k - 7], Ir[k - 16]), I = f_(E, $, z, Er[k - 7], Er[k - 16]);
      Er[k] = I | 0, Ir[k] = E | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: w, Gl: y, Hh: m, Hl: v } = this;
    for (let k = 0; k < 80; k++) {
      const x = Wi(u, f, 14) ^ Wi(u, f, 18) ^ Oa(u, f, 41), A = qi(u, f, 14) ^ qi(u, f, 18) ^ Ra(u, f, 41), $ = u & p ^ ~u & w, H = f & h ^ ~f & y, L = p_(v, A, H, m_[k], Ir[k]), R = h_(L, m, x, $, g_[k], Er[k]), z = L | 0, K = Wi(r, i, 28) ^ Oa(r, i, 34) ^ Oa(r, i, 39), E = qi(r, i, 28) ^ Ra(r, i, 34) ^ Ra(r, i, 39), I = r & o ^ r & a ^ o & a, S = i & s ^ i & c ^ s & c;
      m = w | 0, v = y | 0, w = p | 0, y = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = Nn(d | 0, l | 0, R | 0, z | 0), d = a | 0, l = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const b = d_(z, E, S);
      r = l_(b, R, K, I), i = b | 0;
    }
    ({ h: r, l: i } = Nn(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = Nn(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = Nn(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: d, l } = Nn(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = Nn(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = Nn(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: w, l: y } = Nn(this.Gh | 0, this.Gl | 0, w | 0, y | 0), { h: m, l: v } = Nn(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, s, a, c, d, l, u, f, p, h, w, y, m, v);
  }
  roundClean() {
    Pi(Er, Ir);
  }
  destroy() {
    Pi(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
const v_ = /* @__PURE__ */ gm(() => new w_()), x_ = /* @__PURE__ */ gm(() => new b_());
/*! scure-bip39 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const k_ = (e) => e[0] === "あいこくしん";
function km(e) {
  if (typeof e != "string")
    throw new TypeError("invalid mnemonic type: " + typeof e);
  return e.normalize("NFKD");
}
function Sm(e) {
  const t = km(e), n = t.split(" ");
  if (![12, 15, 18, 21, 24].includes(n.length))
    throw new Error("Invalid mnemonic");
  return { nfkd: t, words: n };
}
function _m(e) {
  Uo(e, 16, 20, 24, 28, 32);
}
const S_ = (e) => {
  const t = 8 - e.length / 4;
  return new Uint8Array([v_(e)[0] >> t << t]);
};
function Am(e) {
  if (!Array.isArray(e) || e.length !== 2048 || typeof e[0] != "string")
    throw new Error("Wordlist: expected array of 2048 strings");
  return e.forEach((t) => {
    if (typeof t != "string")
      throw new Error("wordlist: non-string element: " + t);
  }), Ea.chain(Ea.checksum(1, S_), Ea.radix2(11, !0), Ea.alphabet(e));
}
function Em(e, t) {
  const { words: n } = Sm(e), r = Am(t).decode(n);
  return _m(r), r;
}
function __(e, t) {
  return _m(e), Am(t).encode(e).join(k_(t) ? "　" : " ");
}
function A_(e, t) {
  try {
    Em(e, t);
  } catch {
    return !1;
  }
  return !0;
}
const E_ = (e) => km("mnemonic" + e);
function I_(e, t = "") {
  return r_(x_, Sm(e).nfkd, E_(t), { c: 2048, dkLen: 64 });
}
const Ho = `abandon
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
`), bo = "bitcoin-address-types-v1", or = 20, Im = new TextEncoder().encode(`avibe:protected-hd-wallet:v1
`), pi = new TextEncoder().encode(`avibe:protected-hd-seed-only:v1
`), Pm = [16, 20, 24, 28, 32], P_ = ["account", "evm", "bitcoin", "bitcoin_p2pkh", "bitcoin_p2wpkh", "solana"];
function nn(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new Error("invalid protected HD object");
  return e;
}
function kn(e, t) {
  if (Object.keys(e).length !== t.length || t.some((n) => !Object.hasOwn(e, n))) throw new Error("invalid protected HD fields");
}
function of(e) {
  if (typeof e != "number" || !Number.isInteger(e) || e < 0 || e >= or) throw new Error("invalid protected HD account");
  return e;
}
function Tm(e) {
  const t = nn(e), n = of(t.account);
  if (t.chain === "bitcoin") {
    if (kn(t, ["chain", "account", "address_type"]), t.address_type !== "p2pkh" && t.address_type !== "p2wpkh" && t.address_type !== "p2tr") throw new Error("invalid protected HD Bitcoin address type");
    return { chain: "bitcoin", account: n, address_type: t.address_type };
  }
  if (kn(t, ["chain", "account"]), t.chain !== "evm" && t.chain !== "solana") throw new Error("invalid protected HD chain");
  return { chain: t.chain, account: n };
}
function Is(e, t, n = "p2tr") {
  if (of(t), e === "evm") return `m/44'/60'/0'/0/${t}`;
  if (e === "bitcoin") {
    const r = n === "p2pkh" ? 44 : n === "p2wpkh" ? 84 : n === "p2tr" ? 86 : void 0;
    if (r === void 0) throw new Error("invalid protected HD Bitcoin address type");
    return `m/${r}'/0'/0'/0/${t}`;
  }
  if (e === "solana") return `m/44'/501'/${t}'/0'`;
  throw new Error("invalid protected HD chain");
}
function Wn(e, t = !1) {
  if (typeof e != "string" || !(t ? /^[0-9a-f]{64}$/ : /^(02|03)[0-9a-f]{64}$/).test(e)) throw new Error("invalid protected HD public key");
  const n = Le(e);
  if (t ? !gt.utils.isValidPublicKey(n, !1) : !be.utils.isValidPublicKey(n)) throw new Error("invalid protected HD public key");
  return e;
}
function Bi(e) {
  const t = nn(e);
  if (kn(t, ["kind", "profile", "accounts"]), t.kind !== "hd-seed" || t.profile !== bo || !Array.isArray(t.accounts) || t.accounts.length !== or) throw new Error("invalid protected HD profile/table");
  return { kind: "hd-seed", profile: bo, accounts: t.accounts.map((n, r) => {
    const i = nn(n);
    if (kn(i, P_), of(i.account) !== r) throw new Error("protected HD accounts must be ordered 0..19");
    return { account: r, evm: Wn(i.evm), bitcoin: Wn(i.bitcoin), solana: Wn(i.solana, !0), bitcoin_p2pkh: Wn(i.bitcoin_p2pkh), bitcoin_p2wpkh: Wn(i.bitcoin_p2wpkh) };
  }) };
}
function T_(e) {
  if (!Pm.includes(e.entropy.length) || e.seed.length !== 64 || typeof e.passphraseRequired != "boolean") throw new Error("invalid protected HD payload");
  const t = new Uint8Array(95 + e.entropy.length);
  return t.set(Im), t[29] = e.entropy.length, t.set(e.entropy, 30), t.set(e.seed, 30 + e.entropy.length), t[t.length - 1] = Number(e.passphraseRequired), t;
}
function Om(e) {
  const t = e[29];
  if (!Pm.includes(t) || e.length !== 95 + t || Im.some((n, r) => n !== e[r]) || ![0, 1].includes(e[e.length - 1])) throw new Error("invalid protected HD payload");
  return { entropy: e.slice(30, 30 + t), seed: e.slice(30 + t, 94 + t), passphraseRequired: e[e.length - 1] === 1 };
}
function O_(e) {
  if (e.length !== 64) throw new Error("invalid protected HD seed-only payload");
  const t = new Uint8Array(pi.length + 64);
  return t.set(pi), t.set(e, pi.length), t;
}
function Rm(e) {
  if (e.length === pi.length + 64 && pi.every((n, r) => n === e[r]))
    return e.slice(pi.length, pi.length + 64);
  const t = Om(e);
  return t.entropy.fill(0), t.seed;
}
function Wl(e) {
  e?.entropy.fill(0), e?.seed.fill(0);
}
function Cm(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean).join(" ");
}
function R_(e) {
  return __(e, Ho);
}
function Bm(e, t) {
  const n = Cm(e), r = Em(n, Ho);
  try {
    return { entropy: r, seed: I_(n, t), passphraseRequired: t.normalize("NFKD").length > 0 };
  } catch (i) {
    throw r.fill(0), i;
  }
}
function $m(e, t) {
  let n = Ll(Ul, new TextEncoder().encode("ed25519 seed"), e);
  try {
    for (const r of [44, 501, t, 0]) {
      const i = new Uint8Array(37);
      i.set(n.subarray(0, 32), 1), new DataView(i.buffer).setUint32(33, 2147483648 + r, !1);
      let o;
      try {
        o = Ll(Ul, n.subarray(32), i);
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
function C_(e, t, n) {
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
  const r = Tm(t);
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  if (r.chain !== "solana") return C_(e, Is(r.chain, r.account, r.chain === "bitcoin" ? r.address_type : void 0), n);
  const i = $m(e, r.account);
  try {
    return n(i);
  } finally {
    i.fill(0);
  }
}
function Ps(e) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const t = $r.fromMasterSeed(e);
  try {
    return Array.from({ length: or }, (n, r) => {
      const i = (s) => {
        const a = t.derive(s);
        try {
          if (!a.publicKey) throw new Error("protected HD derivation failed");
          return G(a.publicKey);
        } finally {
          a.wipePrivateData();
        }
      }, o = $m(e, r);
      try {
        return { account: r, evm: i(Is("evm", r)), bitcoin: i(Is("bitcoin", r)), solana: G(gt.getPublicKey(o)), bitcoin_p2pkh: i(`m/44'/0'/0'/0/${r}`), bitcoin_p2wpkh: i(`m/84'/0'/0'/0/${r}`) };
      } finally {
        o.fill(0);
      }
    });
  } finally {
    t.wipePrivateData();
  }
}
function wd(e) {
  const t = Le(Wn(e.evm)), n = G(bc(be.Point.fromBytes(t).toBytes(!1).slice(1)).slice(-20)), r = G(bc(new TextEncoder().encode(n))), i = (d) => Fu(se(Le(Wn(d)))), o = Le(Wn(e.bitcoin)).slice(1), s = BigInt(`0x${G(Or.utils.taggedHash("TapTweak", o))}`);
  if (s >= be.Point.Fn.ORDER) throw new Error("invalid protected HD Taproot tweak");
  const a = be.Point.fromBytes(new Uint8Array([2, ...o])), c = s === 0n ? a : a.add(be.Point.BASE.multiply(s));
  if (c.equals(be.Point.ZERO)) throw new Error("invalid protected HD Taproot output");
  return {
    eth: "0x" + [...n].map((d, l) => parseInt(r[l], 16) >= 8 ? d.toUpperCase() : d).join(""),
    btc_legacy: qS(se).encode(new Uint8Array([0, ...i(e.bitcoin_p2pkh)])),
    btc_segwit: Sh.encode("bc", [0, ...Sh.toWords(i(e.bitcoin_p2wpkh))]),
    btc_taproot: _h.encode("bc", [1, ..._h.toWords(c.toBytes(!0).slice(1))]),
    solana: um.encode(Le(Wn(e.solana, !0)))
  };
}
function sf(e) {
  const t = JSON.stringify([e.ciphertext, e.nonce, e.wrap_meta]).replace(/[\u007f-\uffff]/g, (n) => "\\u" + n.charCodeAt(0).toString(16).padStart(4, "0"));
  return G(se(new TextEncoder().encode(t)));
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
function hi(e, t) {
  if (typeof e != "string" || e.length > Math.ceil(Math.max(...t) / 3) * 4 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) throw new Error("invalid protected HD base64");
  const n = Uint8Array.from(atob(e), (r) => r.charCodeAt(0));
  if (!t.includes(n.length) || btoa(String.fromCharCode(...n)) !== e) throw new Error("invalid protected HD field length/encoding");
  return n;
}
function B_(e, t) {
  if (t.v !== 1 || t.scheme !== "machine-aesgcm-v1") throw new Error("invalid protected HD envelope version/scheme");
  hi(e.nonce, [12]), hi(e.ciphertext, [112, 127, 131, 135, 139, 143]), hi(t.dek_nonce, [12]), hi(t.wrapped_dek, [48]);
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
const vo = "hpke-x25519-hkdfsha256-aes256gcm-v1", Um = "avault:blind-box:v1", U_ = "avault:blind-box:aad:v1", Ts = "machine-aesgcm-v1", gd = 1, H_ = 2, L_ = "avault:passkey-probe-salt:v1\0", z_ = "avault:passkey-probe-fp:v1\0", md = "ecdsa-secp256k1-recoverable", Os = "ed25519", Oc = "ecdsa-secp256k1-der", af = "schnorr-secp256k1-bip340", Rs = "schnorr-secp256k1-bip341-keypath", xe = 32, Yn = 12, Tn = 32, N_ = "avault:protected-vmk:kek-passkey:v1", M_ = /^[A-Za-z_][A-Za-z0-9_]*$/, D_ = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/, K_ = "avault:protected-root-meta:v1", F_ = new TextEncoder(), j_ = new TextDecoder();
function cf(e) {
  switch (e) {
    case Os:
    case md:
    case Oc:
    case af:
    case Rs:
      return e;
    default:
      throw new Error("unsupported signing scheme");
  }
}
function sr(e) {
  if (e === void 0 || e === "secp256k1") return "secp256k1";
  if (e === "ed25519") return e;
  throw new Error("unsupported signing curve");
}
function df(e) {
  if (cf(e), e === Os) throw new Error("Ed25519 requires exact-message signing, not a digest");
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
  return F_.encode(e);
}
function Rc(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(Rc).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${Rc(t[n])}`).join(",")}}`;
}
function Sn(e) {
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
function Ch(e) {
  return /^(0x)?[0-9a-fA-F]+$/.test(e) && (e.startsWith("0x"), e.length % 2 === 0) ? zt(e) : V(e);
}
function V_(e) {
  return G(ye(e));
}
function Xs(e, t = "bytes") {
  return ye(e, t);
}
function pe(e, t, n) {
  if (e.length !== t)
    throw new Error(`${n} must be ${t} bytes`);
}
function Qt(e) {
  e && new Uint8Array(e).fill(0);
}
async function Cs(e, t, n, r) {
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
async function Js(e, t, n, r) {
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
async function W_(e, t, n, r) {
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
async function Hm(e, t) {
  const n = ye(e, "passkey PRF output");
  try {
    const r = ye(t, "passkey PRF salt");
    try {
      if (n.length === 0)
        throw new Error("passkey PRF output is empty");
      return pe(r, Tn, "passkey PRF salt"), await W_(n, r, De(N_), xe);
    } finally {
      r.fill(0);
    }
  } finally {
    n.fill(0);
  }
}
function Bs() {
  return Sn(xe);
}
function Lm() {
  return Sn(Tn);
}
function bd(e) {
  const t = ye(e, "passkey PRF salt");
  try {
    return pe(t, Tn, "passkey PRF salt"), { prf: { eval: { first: rt(t) } } };
  } finally {
    t.fill(0);
  }
}
function Je(e) {
  const t = typeof e == "string" ? JSON.parse(e) : e;
  if (t?.v !== gd || !Array.isArray(t.copies))
    throw new Error("invalid protected wrap_meta");
  return t;
}
async function us(e, t, n) {
  let r, i, o;
  try {
    r = ye(e, "VMK"), pe(r, xe, "VMK");
    const s = (n?.forbiddenNonces ?? []).map((d) => ye(d, "forbidden nonce"));
    let a = Sn(Yn);
    if (s.some((d) => oe(d, a)) && (a = Sn(Yn)), s.some((d) => oe(d, a)))
      throw new Error("fresh passkey copy nonce collided with forbidden nonce");
    o = ye(t.prfSalt, "passkey PRF salt"), pe(o, Tn, "passkey PRF salt"), i = await Hm(t.prfOutput, o);
    const c = await Cs(i, a, r);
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
async function ql(e, t) {
  const n = ye(e, "VMK");
  try {
    if (pe(n, xe, "VMK"), t.length === 0)
      throw new Error("at least one protected unlock factor is required");
    if (t.length > H_)
      throw new Error("too many protected unlock factors");
    if (t.length > 1) {
      const o = ye(t[0].prfSalt, "passkey PRF salt");
      pe(o, Tn, "passkey PRF salt");
      const s = [];
      for (const a of t) {
        const c = ye(a.prfSalt, "passkey PRF salt");
        if (pe(c, Tn, "passkey PRF salt"), !oe(c, o))
          throw new Error("mismatched passkey PRF salt across copies");
        if (a.credentialId !== void 0) {
          const d = V(a.credentialId);
          if (d.length === 0) throw new Error("invalid passkey credential_id");
          if (s.some((l) => oe(l, d)))
            throw new Error("duplicate passkey credential_id across copies");
          s.push(d);
        }
      }
    }
    const r = [], i = [];
    for (const o of t) {
      const s = await us(n, o, { forbiddenNonces: i });
      i.push(V(s.nonce)), r.push(s);
    }
    return JSON.stringify({ v: gd, copies: r });
  } finally {
    n.fill(0);
  }
}
class zm extends Error {
  constructor() {
    super("passkey copy authentication failed"), this.name = "CopyDecryptAuthError";
  }
}
async function q_(e, t) {
  const n = V(e.prf_salt);
  if (t.prfSalt && J(t.prfSalt) !== e.prf_salt)
    throw n.fill(0), new Error("passkey PRF salt does not match copy");
  const r = V(e.nonce), i = V(e.wrapped), o = await Hm(t.prfOutput, n);
  try {
    return await Js(o, r, i);
  } catch (s) {
    throw typeof s == "object" && s !== null && s.name === "OperationError" ? new zm() : s;
  } finally {
    o.fill(0), n.fill(0);
  }
}
function Cc(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  if (t.kind !== "passkey" || typeof t.prf_salt != "string" || typeof t.nonce != "string" || typeof t.wrapped != "string")
    return !1;
  try {
    return !(V(t.prf_salt).length !== Tn || V(t.nonce).length !== Yn || V(t.wrapped).length !== xe + 16 || t.credential_id !== void 0 && (typeof t.credential_id != "string" || t.credential_id.length === 0 || V(t.credential_id).length === 0));
  } catch {
    return !1;
  }
}
function G_(e, t) {
  if (e.length <= 1) return !1;
  const n = e[t];
  if (!Cc(n)) return !0;
  const r = V(n.prf_salt), i = [V(n.nonce)], o = n.credential_id ? [V(n.credential_id)] : [];
  for (let s = 0; s < e.length; s++) {
    if (s === t) continue;
    const a = e[s];
    if (!Cc(a)) return !0;
    const c = V(a.prf_salt);
    if (!oe(c, r)) return !0;
    const d = V(a.nonce);
    if (i.some((l) => oe(l, d))) return !0;
    if (i.push(d), a.credential_id !== void 0) {
      const l = V(a.credential_id);
      if (o.some((u) => oe(u, l))) return !0;
      o.push(l);
    }
  }
  return !1;
}
function Bh(e, t) {
  if (!(!e.credential_id || !t.credentialId && t.credentialIdBytes === void 0))
    try {
      const n = V(e.credential_id), r = t.credentialIdBytes !== void 0 ? ye(t.credentialIdBytes, "credentialId") : V(t.credentialId);
      return n.length === 0 || r.length === 0 ? void 0 : oe(r, n);
    } catch {
      return;
    }
}
async function Nm(e, t) {
  const n = Je(e), r = [], i = [], o = [];
  for (const [d, l] of n.copies.entries())
    typeof l != "object" || l === null || l.kind !== "passkey" || (Bh(l, t) === !0 ? r.push(d) : l.credential_id ? o.push(d) : i.push(d));
  let s = !1, a = null, c = !1;
  for (const d of [...r, ...i, ...o]) {
    const l = n.copies[d];
    try {
      const u = await q_(l, t);
      try {
        return pe(u, xe, "VMK"), {
          vmk: u,
          copyIndex: d,
          ...l.credential_id ? { credentialId: l.credential_id } : {},
          otherCopyCorrupt: G_(n.copies, d)
        };
      } catch (f) {
        throw u.fill(0), f;
      }
    } catch (u) {
      if (u instanceof zm && Cc(l)) {
        s = !0;
        const f = Bh(l, t);
        f !== void 0 && (c = !0), f === !0 && a === null && (a = d);
      }
    }
  }
  if (s) {
    const d = {
      ...t.authFlags ? { auth_flags: t.authFlags } : {},
      factor_match: a !== null ? "matched" : c ? "unmatched" : "unknown",
      ...a !== null ? { copy_index: a } : {}
    }, l = d.factor_match === "unmatched" ? "passkey_wrong_credential" : (t.authFlags?.uv ?? t.uv) === !1 ? "passkey_uv_missing" : "passkey_prf_mismatch";
    throw new g(l, void 0, !1, d);
  }
  throw new Error("no protected VMK copy could be unwrapped");
}
async function qn(e, t) {
  return (await Nm(e, t)).vmk;
}
function Mm(e, t) {
  const n = ye(e, "passkey probe salt");
  let r;
  try {
    pe(n, Tn, "passkey probe salt");
    const i = De(L_), o = new Uint8Array(i.length + n.length);
    let s;
    try {
      o.set(i, 0), o.set(n, i.length), s = se(o);
    } finally {
      o.fill(0);
    }
    if (t !== void 0 && (r = ye(t, "VMK PRF salt"), pe(r, Tn, "VMK PRF salt"), oe(n, r) || oe(s, r)))
      throw s.fill(0), new Error("passkey probe salt collides with VMK PRF salt");
    return s;
  } finally {
    n.fill(0), r?.fill(0);
  }
}
function Z_(e, t, n) {
  const r = typeof e == "string" ? V(e) : ye(e, "credentialId"), i = ye(t, "evalProbe"), o = ye(n, "prfProbeOut"), s = De(z_);
  let a;
  try {
    if (r.length === 0 || r.length > 4294967295)
      throw new Error("credentialId must be non-empty");
    if (pe(i, Tn, "evalProbe"), o.length === 0)
      throw new Error("prfProbeOut must be non-empty");
    a = new Uint8Array(s.length + 4 + r.length + i.length + o.length);
    let c = 0;
    return a.set(s, c), c += s.length, new DataView(a.buffer, a.byteOffset + c, 4).setUint32(0, r.length, !1), c += 4, a.set(r, c), c += r.length, a.set(i, c), c += i.length, a.set(o, c), G(se(a));
  } finally {
    a?.fill(0), o.fill(0), i.fill(0);
  }
}
function Y_(e, t, n, r) {
  try {
    if (typeof e != "string" || !/^[0-9a-f]{64}$/.test(e))
      return !1;
    const i = Z_(t, n, r);
    return oe(Le(i), Le(e));
  } finally {
    r instanceof Uint8Array && r.fill(0);
  }
}
function Nr(e) {
  const t = [];
  for (const n of Je(e).copies)
    Cc(n) && t.push({
      prfSalt: V(n.prf_salt),
      ...n.credential_id ? { credentialId: n.credential_id } : {}
    });
  return t;
}
function fs(e, t) {
  const n = Je(e);
  return JSON.stringify({
    ...n,
    rp_id: t.rpId,
    vault_user_handle: t.vaultUserHandle
  });
}
function lf(e) {
  const t = Je(e);
  return delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, JSON.stringify(t);
}
function uf(e) {
  if (e.kind === "hd-seed") {
    if (e.publicKey !== void 0 || e.curve !== void 0 || !e.hd) throw new Error("invalid protected HD context");
    return Bi(e.hd);
  }
  if (e.hd !== void 0) throw new Error("protected HD table requires HD metadata");
  if (!e.kind) {
    if (e.curve !== void 0) throw new Error("protected record curve requires keypair metadata");
    return;
  }
  const t = sr(e.curve);
  if (e.kind === "static") {
    if (e.curve !== void 0) throw new Error("static protected records cannot carry a curve");
    return { kind: "static" };
  }
  if (e.kind === "keypair") {
    if (typeof e.publicKey != "string" || e.publicKey.length === 0)
      throw new Error("keypair protected record requires a public key");
    return t === "ed25519" && yf(e.publicKey), {
      kind: "keypair",
      public_key: e.publicKey.toLowerCase(),
      ...t === "ed25519" ? { curve: t } : {}
    };
  }
  throw new Error("unsupported protected record kind");
}
function X_(e) {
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
    return uf({ kind: "keypair", publicKey: t.public_key, curve: t.curve });
  throw new Error("protected record metadata kind is invalid");
}
function dn(e, t) {
  return t?.kind === "hd-seed" ? { name: e, kind: "hd-seed", hd: Bi(t) } : {
    name: e,
    ...t ? { kind: t.kind } : {},
    ...t?.public_key ? { publicKey: t.public_key } : {},
    ...t?.curve ? { curve: t.curve } : {}
  };
}
function vd(e) {
  return De(
    Rc({
      domain: "avault:protected-record:aad:v2",
      name: e.kind === "keypair" || e.kind === "hd-seed" ? Mr(e.name) : rr(e.name),
      scheme: e.scheme ?? Ts,
      version: e.version ?? gd,
      record: uf(e) ?? null
    })
  );
}
async function xi(e, t, n) {
  const r = ye(t, "VMK"), i = Sn(xe);
  let o;
  try {
    pe(r, xe, "VMK"), o = ye(e, "value");
    const s = vd(n), a = Sn(Yn), c = await Cs(i, a, o, s), d = Sn(Yn), l = await Cs(r, d, i, s);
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
async function ff(e, t, n) {
  const r = ye(t, "VMK");
  try {
    pe(r, xe, "VMK");
    const i = await Js(
      r,
      V(e.dek_nonce),
      V(e.wrapped_dek),
      vd(n)
    );
    try {
      return pe(i, xe, "DEK"), i;
    } catch (o) {
      throw i.fill(0), o;
    }
  } finally {
    r.fill(0);
  }
}
async function J_(e, t, n, r) {
  let i, o, s;
  try {
    i = ye(t, "old VMK"), o = ye(n, "new VMK"), pe(i, xe, "old VMK"), pe(o, xe, "new VMK");
    const a = V(e.dek_nonce);
    pe(a, Yn, "DEK nonce");
    const c = V(e.wrapped_dek);
    pe(c, xe + 16, "wrapped DEK");
    const d = vd(r);
    s = await Js(i, a, c, d), pe(s, xe, "DEK");
    let l = Sn(Yn);
    if (oe(l, a) && (l = Sn(Yn)), oe(l, a))
      throw new Error("fresh DEK nonce collided with previous nonce");
    const u = await Cs(o, l, s, d);
    return {
      dek_nonce: J(l),
      wrapped_dek: J(u)
    };
  } finally {
    s?.fill(0), i?.fill(0), o?.fill(0);
  }
}
async function Mt(e, t, n) {
  const r = await ff(e, t, n);
  try {
    return await Js(
      r,
      V(e.nonce),
      V(e.ciphertext),
      vd(n)
    );
  } finally {
    r.fill(0);
  }
}
function ki(e, t, n) {
  const r = Je(t);
  if ("dek_nonce" in r || "wrapped_dek" in r)
    throw new Error("vmk wrap_meta must not already carry a wrapped DEK");
  if ("scheme" in r && r.scheme !== Ts)
    throw new Error("protected wrap_meta has unsupported scheme");
  const i = n ? uf(n) : void 0;
  return {
    ciphertext: e.ciphertext,
    nonce: e.nonce,
    wrap_meta: JSON.stringify({
      ...r,
      scheme: Ts,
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
    B_(e, c);
  }
  const { dek_nonce: r, wrapped_dek: i, record_meta: o, ...s } = n;
  if (typeof r != "string" || typeof i != "string")
    throw new Error("protected record wrap_meta is missing the wrapped DEK");
  const a = X_(o);
  return {
    sealed: { ciphertext: e.ciphertext, nonce: e.nonce, dek_nonce: r, wrapped_dek: i },
    vmkWrapMeta: JSON.stringify(s),
    ...a ? { recordMetadata: a } : {}
  };
}
function Dm(e) {
  const t = { ...Je(e) };
  return delete t.root_meta, delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, delete t.scheme, De(Rc({ domain: K_, vault: t }));
}
async function ps(e, t, n) {
  const r = Sn(Yn), i = De(JSON.stringify(t));
  try {
    const o = await Cs(e, r, i, Dm(n));
    return { v: 1, nonce: J(r), ciphertext: J(o) };
  } finally {
    i.fill(0);
  }
}
async function Xn(e, t) {
  const n = Je(e).root_meta;
  if (!n) return null;
  if (n.v !== 1 || typeof n.nonce != "string" || typeof n.ciphertext != "string")
    throw new Error("invalid protected root metadata");
  const r = await Js(t, V(n.nonce), V(n.ciphertext), Dm(e));
  try {
    const i = JSON.parse(j_.decode(r));
    if (typeof i != "object" || i === null) throw new Error("invalid protected root metadata");
    return i;
  } finally {
    r.fill(0);
  }
}
function hs(e, t) {
  const n = Je(e);
  return JSON.stringify({ ...n, root_meta: t });
}
function Km() {
  return new dk({
    kem: new bk(),
    kdf: new lk(),
    aead: new V1()
  });
}
function pf(e) {
  return V(typeof e == "string" ? e : e.public_key);
}
async function Fm(e) {
  const t = await crypto.subtle.digest("SHA-256", rt(e));
  return G(new Uint8Array(t));
}
async function Q_(e) {
  return Fm(pf(e));
}
function eA(e) {
  if (!e.fingerprint)
    throw new Error("protected DEK release requires a pinned avault public key fingerprint");
  return e;
}
async function tA(e) {
  const t = eA(e), n = pf(t);
  if (pe(n, xe, "avault public key"), await Fm(n) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  return t;
}
async function nA(e, t, n) {
  const r = Km(), i = pf(t);
  if (pe(i, xe, "avault public key"), typeof t != "string" && t.fingerprint && await Q_(t) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  const o = await r.kem.deserializePublicKey(i), s = typeof e == "string" ? De(e) : ye(e, "plaintext");
  try {
    const a = await r.seal(
      { recipientPublicKey: o, info: De(Um) },
      s,
      Wm(n)
    );
    return {
      scheme: vo,
      enc: J(new Uint8Array(a.enc)),
      ct: J(new Uint8Array(a.ct))
    };
  } finally {
    s.fill(0);
  }
}
async function jm() {
  const e = Km(), t = await e.kem.generateKeyPair();
  let n = t.privateKey;
  const r = new Uint8Array(await e.kem.serializePublicKey(t.publicKey));
  pe(r, xe, "standard upgrade public key");
  const i = J(r), o = G(new Uint8Array(await crypto.subtle.digest("SHA-256", rt(r)))), s = async (a, c) => {
    if (!n)
      throw new Error("standard upgrade keypair has been destroyed");
    if (a.scheme !== vo)
      throw new Error("unsupported blind-box scheme");
    const d = V(a.enc), l = V(a.ct), u = await e.open(
      {
        recipientKey: n,
        enc: rt(d),
        info: De(Um)
      },
      rt(l),
      rt(Wm(c))
    );
    return new Uint8Array(u);
  };
  return {
    publicKeyB64: i,
    publicKeySha256: o,
    async openRaw(a, c, d) {
      const l = await lA(c, d, r);
      return s(a, l);
    },
    async openKeypairRaw(a, c, d, l, u) {
      const f = await fA(
        c,
        d,
        l,
        u,
        r
      );
      return s(a, f);
    },
    async openHdSeedRaw(a, c, d, l) {
      const u = await hA(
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
function Mr(e) {
  if (typeof e != "string" || !M_.test(e))
    throw new Error("vault secret name must match ^[A-Za-z_][A-Za-z0-9_]*$");
  return e;
}
function rr(e) {
  if (typeof e != "string" || !D_.test(e))
    throw new Error("vault record name must match ^[A-Za-z_][A-Za-z0-9_]*(\\.[a-z][a-z0-9_]{0,63})?$");
  return e;
}
function Zt(e, t) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error(`${t} is required`);
  return e;
}
function hf(e) {
  const t = typeof e == "string" ? zt(e) : ye(e, "digest");
  return pe(t, xe, "digest"), t;
}
function rA(e) {
  const t = typeof e == "string" ? zt(e) : ye(e, "private key");
  try {
    if (pe(t, xe, "private key"), !be.utils.isValidSecretKey(t))
      throw new Error("invalid secp256k1 private key");
    return t;
  } catch (n) {
    throw t.fill(0), n;
  }
}
function Dr(e, t) {
  return typeof e == "string" ? zt(e) : ye(e, t);
}
function Ur(e) {
  const t = Dr(e, "operation hash");
  return pe(t, xe, "operation hash"), t;
}
function Bc(e, t) {
  if (typeof e == "number" && (!Number.isSafeInteger(e) || e < 0))
    throw new Error(`${t} out of bounds`);
  const n = typeof e == "bigint" ? e : BigInt(e);
  if (n < 0n || n > 0xffffffffffffffffn)
    throw new Error(`${t} out of bounds`);
  return n;
}
function Vm(e, t) {
  const n = Bc(e, t), r = new Uint8Array(8);
  return new DataView(r.buffer).setBigUint64(0, n, !1), r;
}
function iA(e) {
  return Vm(e, "approval expiry");
}
function $h(e) {
  const t = ye(e.nonce, "approval nonce");
  if (t.length < 16 || t.length > 128)
    throw new Error("approval nonce must be 16..128 bytes");
  return { approvalNonce: t, approvalExpiresAtUnix: Bc(e.expiresAtUnix, "approval expiry") };
}
function Bt(e, t) {
  const n = ye(t);
  if (n.length > 4294967295)
    throw new Error("blind-box AAD field is too large");
  e.push(n.length >>> 24 & 255, n.length >>> 16 & 255, n.length >>> 8 & 255, n.length & 255), e.push(...n);
}
function oA(e) {
  switch (e.purpose) {
    case "seal":
      return sA(e.name);
    case "standard-reveal":
      return {
        purpose: "standard-reveal",
        name: rr(e.name),
        requestId: Zt(e.requestId, "request id"),
        operationHash: Ur(e.operationHash)
      };
    case "standard-upgrade-keypair":
      return {
        purpose: "standard-upgrade-keypair",
        name: Mr(e.name),
        requestId: Zt(e.requestId, "request id"),
        curve: sr(e.curve),
        operationHash: Ur(e.operationHash)
      };
    case "standard-upgrade-hd-seed":
      return {
        purpose: "standard-upgrade-hd-seed",
        name: Mr(e.name),
        requestId: Zt(e.requestId, "request id"),
        operationHash: Ur(e.operationHash)
      };
    case "agent-deliver": {
      const t = $h({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-deliver",
        name: rr(e.name),
        grantId: Zt(e.grantId, "grant id"),
        ttlSecs: Bc(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: Ur(e.operationHash)
      };
    }
    case "agent-sign": {
      df(e.signScheme);
      const t = $h({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-sign",
        name: Mr(e.name),
        grantId: Zt(e.grantId, "grant id"),
        signScheme: e.signScheme,
        digest: hf(e.digest),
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
function sA(e) {
  return { purpose: "seal", name: rr(e) };
}
async function aA(e) {
  const t = Ur(e.operationHash), n = await cA(e.name, e.ttlSecs);
  if (G(t) !== G(n))
    throw new Error("operation hash does not match release operation fields");
}
async function xd(e) {
  const t = [];
  for (const n of e)
    Bt(t, typeof n == "string" ? De(n) : ye(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new Uint8Array(t)));
}
async function cA(e, t) {
  return xd(["agent-deliver", rr(e), Vm(t, "ttl seconds")]);
}
async function dA(e, t, n) {
  const r = typeof n == "string" ? V(n) : ye(n, "recipient public key");
  return pe(r, xe, "recipient public key"), xd([
    "standard-reveal",
    Zt(e, "request id"),
    rr(t),
    r
  ]);
}
async function lA(e, t, n) {
  const r = rr(t), i = Zt(e, "request id");
  return {
    purpose: "standard-reveal",
    name: r,
    requestId: i,
    operationHash: await dA(
      i,
      r,
      n
    )
  };
}
async function uA(e, t, n, r, i) {
  const o = sr(n), s = Dr(r, "expected public key");
  pe(s, o === "ed25519" ? 32 : 33, "expected public key");
  const a = typeof i == "string" ? V(i) : ye(i, "recipient public key");
  return pe(a, xe, "recipient public key"), xd([
    "standard-upgrade-keypair",
    Zt(e, "request id"),
    Mr(t),
    o,
    s,
    a
  ]);
}
async function fA(e, t, n, r, i) {
  const o = Mr(t), s = Zt(e, "request id"), a = sr(n);
  return {
    purpose: "standard-upgrade-keypair",
    name: o,
    requestId: s,
    curve: a,
    operationHash: await uA(
      s,
      o,
      a,
      r,
      i
    )
  };
}
async function pA(e, t, n, r) {
  const i = Dr(n.evm, "expected account0 evm public key"), o = Dr(n.bitcoin, "expected account0 bitcoin public key"), s = Dr(n.solana, "expected account0 solana public key");
  pe(i, 33, "expected account0 evm public key"), pe(o, 33, "expected account0 bitcoin public key"), pe(s, 32, "expected account0 solana public key");
  const a = typeof r == "string" ? V(r) : ye(r, "recipient public key");
  return pe(a, xe, "recipient public key"), xd([
    "standard-upgrade-hd-seed",
    Zt(e, "request id"),
    Mr(t),
    "hd-seed",
    i,
    o,
    s,
    a
  ]);
}
async function hA(e, t, n, r) {
  const i = Mr(t), o = Zt(e, "request id");
  return {
    purpose: "standard-upgrade-hd-seed",
    name: i,
    requestId: o,
    operationHash: await pA(
      o,
      i,
      n,
      r
    )
  };
}
function Wm(e) {
  const t = oA(e), n = t.purpose === "agent-deliver" || t.purpose === "agent-sign" ? t : null, r = t.purpose === "standard-reveal" || t.purpose === "standard-upgrade-keypair" || t.purpose === "standard-upgrade-hd-seed" ? t : null, i = new Uint8Array(), o = [...De(U_)];
  return Bt(o, De(t.purpose)), Bt(o, De(t.name)), Bt(o, De(Ts)), Bt(o, new Uint8Array([gd])), Bt(o, n ? De(n.grantId) : r ? De(r.requestId) : i), Bt(o, i), Bt(
    o,
    t.purpose === "agent-sign" ? De(t.signScheme) : t.purpose === "standard-upgrade-keypair" ? De(t.curve) : t.purpose === "standard-upgrade-hd-seed" ? De("hd-seed") : i
  ), Bt(o, t.purpose === "agent-sign" ? hf(t.digest) : i), Bt(o, n ? ye(n.approvalNonce, "approval nonce") : i), Bt(o, n ? iA(n.approvalExpiresAtUnix) : i), Bt(
    o,
    n ? Ur(n.operationHash) : r ? Ur(r.operationHash) : i
  ), new Uint8Array(o);
}
async function yA(e, t, n, r, i) {
  if (r.kind !== void 0 && r.kind !== "static")
    throw new Error("protected DEK release requires a static protected record");
  if (rr(r.name) !== rr(i.name))
    throw new Error("protected DEK release context name does not match record name");
  await aA(i);
  const o = await tA(n), s = await ff(e, t, r);
  try {
    return await nA(s, o, i);
  } finally {
    s.fill(0);
  }
}
function wA(e = "secp256k1") {
  if (sr(e) === "ed25519") {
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
function Uh(e) {
  return zt(e.toString(16).padStart(xe * 2, "0"));
}
function $s(e, t, n, r = {}) {
  if (df(n), !r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => s !== "schnorrAuxRand"))
    throw new Error("unsupported signing option; script trees are not supported");
  const i = rA(e);
  let o;
  try {
    const s = hf(t);
    if (n === md) {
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
      o = r.schnorrAuxRand !== void 0 ? Dr(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(xe)), pe(o, xe, "schnorr aux randomness");
      const a = Or.sign(s, i, o);
      if (!Or.verify(a, s, Or.getPublicKey(i))) throw new Error("signing self-verification failed");
      return { scheme: n, signature: G(a), recovery_id: null };
    }
    if (n === Rs) {
      const a = be.getPublicKey(i, !0), c = wf(a.slice(1));
      let d = BigInt(`0x${G(i)}`);
      a[0] === 3 && (d = ts - d);
      const l = BigInt(`0x${G(Or.utils.taggedHash("TapTweak", a.slice(1)))}`);
      if (l >= ts) throw new Error("invalid taproot tweak");
      let u = (d + l) % ts;
      if (u === 0n) throw new Error("invalid taproot signing key");
      let f = Uh(u);
      try {
        c.toBytes(!0)[0] === 3 && (u = ts - u, f.fill(0), f = Uh(u)), o = r.schnorrAuxRand !== void 0 ? Dr(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(xe)), pe(o, xe, "schnorr aux randomness");
        const p = Or.sign(s, f, o);
        if (!Or.verify(p, s, c.toBytes(!0).slice(1))) throw new Error("Taproot signing self-verification failed");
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
async function gA(e, t, n, r, i, o = {}) {
  if (n.kind !== "keypair" || !n.publicKey)
    throw new Error("protected signing requires a keypair protected record");
  if (df(i), sr(n.curve) !== "secp256k1") throw new Error("digest signing requires a secp256k1 protected record");
  const s = await Mt(e, t, n);
  try {
    if (G(be.getPublicKey(s, !0)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return $s(s, r, i, o);
  } finally {
    s.fill(0);
  }
}
function $c(e, t) {
  const n = ju(t), r = Dr(e, "Ed25519 seed");
  try {
    pe(r, xe, "Ed25519 seed");
    const i = gt.sign(n, r);
    if (!gt.verify(i, n, gt.getPublicKey(r), { zip215: !1 }))
      throw new Error("Ed25519 signing self-verification failed");
    return { scheme: Os, signature: G(i), recovery_id: null };
  } finally {
    r.fill(0);
  }
}
function yf(e) {
  if (!/^[0-9a-fA-F]{64}$/.test(e)) throw new Error("expected a 32-byte Ed25519 public key");
  const t = zt(e);
  if (!gt.utils.isValidPublicKey(t, !1)) throw new Error("invalid Ed25519 public key");
  return t;
}
async function mA(e, t, n, r) {
  if (n.kind !== "keypair" || n.curve !== "ed25519" || !n.publicKey)
    throw new Error("exact-message signing requires an Ed25519 keypair protected record");
  const i = ju(r);
  if (i.length === 0) throw new Error("protected Ed25519 message must not be empty");
  yf(n.publicKey);
  const o = await Mt(e, t, n);
  try {
    if (pe(o, xe, "Ed25519 seed"), G(gt.getPublicKey(o)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return $c(o, i);
  } finally {
    o.fill(0);
  }
}
function Uc(e) {
  return Ym(yf(e));
}
function qm(e) {
  const t = e.rootMetadata?.daemon?.verificationKeys?.find(
    (n) => n.alg === "ed25519" && n.keyId === e.keyId
  );
  if (!t)
    throw new Error("daemon verification key is not pinned");
  return gt.verify(Ch(e.signature), De(e.message), Ch(t.publicKey));
}
function Gm(e) {
  const t = zt(e.trim());
  if (t.length === 33 && (t[0] === 2 || t[0] === 3) && be.utils.isValidPublicKey(t))
    return t;
  if (t.length === 65 && t[0] === 4 && be.utils.isValidPublicKey(t))
    return be.Point.fromBytes(t).toBytes(!0);
  throw new Error("expected a valid secp256k1 public key");
}
const bA = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", vA = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", xA = 1, kA = 734539939, ts = BigInt("0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141");
function SA(e) {
  return Fu(se(e));
}
function Zm(e) {
  const t = se(se(e)).slice(0, 4), n = new Uint8Array(e.length + t.length);
  return n.set(e), n.set(t, e.length), Ym(n);
}
function Ym(e) {
  let t = BigInt(`0x${G(e)}`), n = "";
  for (; t > 0n; ) {
    const i = Number(t % 58n);
    t /= 58n, n = bA[i] + n;
  }
  let r = 0;
  for (const i of e) {
    if (i !== 0) break;
    r += 1;
  }
  return "1".repeat(r) + n;
}
function _A(e) {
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
function AA(e) {
  return [...e].map((t) => t.charCodeAt(0) >>> 5).concat([0], [...e].map((t) => t.charCodeAt(0) & 31));
}
function EA(e, t, n) {
  const r = AA(e).concat(t), i = _A(r.concat([0, 0, 0, 0, 0, 0])) ^ n;
  return [0, 1, 2, 3, 4, 5].map((o) => i >>> 5 * (5 - o) & 31);
}
function IA(e, t, n) {
  let r = 0, i = 0;
  const o = [], s = (1 << n) - 1;
  for (const a of e)
    for (r = r << t | a, i += t; i >= n; )
      i -= n, o.push(r >>> i & s);
  return i && o.push(r << n - i & s), o;
}
function Gl(e, t, n) {
  const r = t === 0 ? xA : kA, i = [t].concat(IA(n, 8, 5));
  return `${e}1${i.concat(EA(e, i, r)).map((o) => vA[o]).join("")}`;
}
function Xm(e) {
  const t = e.toLowerCase(), n = G(bc(De(t)));
  return [...t].map((r, i) => /[a-f]/.test(r) && Number.parseInt(n[i], 16) >= 8 ? r.toUpperCase() : r).join("");
}
function wf(e) {
  const t = BigInt(`0x${G(Or.utils.taggedHash("TapTweak", e))}`);
  if (t >= ts) throw new Error("invalid taproot tweak");
  const n = be.Point.fromBytes(new Uint8Array([2, ...e])), r = t === 0n ? n : n.add(be.Point.BASE.multiply(t));
  if (r.equals(be.Point.ZERO)) throw new Error("invalid taproot output key");
  return r;
}
function Jm(e) {
  return wf(Gm(e).slice(1)).toBytes(!0).slice(1);
}
function Kr(e) {
  const t = Gm(e), n = be.Point.fromBytes(t), r = n.toBytes(!1).slice(1), i = bc(r), o = SA(t), s = new Uint8Array(21);
  s[0] = 0, s.set(o, 1);
  const a = n.toBytes(!1).slice(1, 33), c = wf(a);
  return {
    eth: `0x${Xm(G(i.slice(-20)))}`,
    btc_legacy: Zm(s),
    btc_segwit: Gl("bc", 0, o),
    btc_taproot: Gl("bc", 1, c.toBytes(!1).slice(1, 33))
  };
}
const gf = {
  windowSeconds: 600,
  strictApprovals: !1,
  parentValueSealAllowed: !0
};
let Zl = { ...gf };
function PA(e) {
  return e === 300 || e === 600 || e === 1800 ? e : gf.windowSeconds;
}
function TA(e, t) {
  if (e === 300 || e === 600 || e === 1800) return e;
  throw new g("invalid_payload", `${t}.windowSeconds must be 300, 600, or 1800`);
}
function mf(e, t = "policy") {
  if (typeof e != "object" || e === null) throw new g("invalid_payload", `${t} must be an object`);
  const n = e;
  if (typeof n.strictApprovals != "boolean") throw new g("invalid_payload", `${t}.strictApprovals must be a boolean`);
  if (typeof n.parentValueSealAllowed != "boolean")
    throw new g("invalid_payload", `${t}.parentValueSealAllowed must be a boolean`);
  return {
    windowSeconds: TA(n.windowSeconds, t),
    strictApprovals: n.strictApprovals,
    parentValueSealAllowed: n.parentValueSealAllowed
  };
}
function OA(e) {
  if (typeof e != "object" || e === null) return { ...gf };
  const t = e;
  return {
    windowSeconds: PA(t.windowSeconds),
    strictApprovals: t.strictApprovals === !0,
    parentValueSealAllowed: t.parentValueSealAllowed !== !1
  };
}
function bf(e) {
  return Zl = OA(e), Zl;
}
function it() {
  return { ...Zl };
}
const RA = "avibe-vault-lock:v1:", q = {
  vmk: null,
  wrapMeta: null,
  freshSetup: !1,
  scopeId: null
};
let Jn = null, xo = null, Si = null, Us = null, Yl = null, ir = 0;
const Hc = /* @__PURE__ */ new Set(), ys = /* @__PURE__ */ new Set();
let to = 0, Qm = null;
const Xl = /* @__PURE__ */ new Set();
function kd(e) {
  return Xl.add(e), () => {
    Xl.delete(e);
  };
}
function eb(e) {
  for (const t of Xl)
    try {
      t(e);
    } catch {
    }
}
function CA(e) {
  Qm = e;
}
function Hh() {
  return q.vmk ? "unlocked" : q.wrapMeta ? "locked" : "needs-setup";
}
function tb(e) {
  Qm?.({
    state: Hh(),
    ...Jn !== null && Hh() === "unlocked" ? { expiresAt: Jn } : {},
    reason: e
  });
}
function vf() {
  Si !== null && (clearTimeout(Si), Si = null);
}
function ko() {
  Us?.close(), Us = null, Yl = null;
}
function BA(e) {
  const t = { scopeId: e };
  ys.add(t), Sd(e);
  let n = !1;
  return () => {
    n || (n = !0, ys.delete(t), !q.vmk && kt.size === 0 && ys.size === 0 && ko());
  };
}
function nb(e) {
  const t = new TextEncoder().encode(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return btoa(n).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function $A(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619) >>> 0;
  return t.toString(16).padStart(8, "0");
}
function xf(e) {
  const t = Je(e);
  return typeof t.vault_user_handle == "string" && t.vault_user_handle.length > 0 ? nb(t.vault_user_handle) : `wrap-${$A(e)}`;
}
function UA(e) {
  return nb(e);
}
function Sd(e) {
  if (typeof window > "u" || typeof BroadcastChannel > "u" || !e) {
    ko();
    return;
  }
  const t = `${RA}${e}`;
  Yl !== t && (ko(), Yl = t, Us = new BroadcastChannel(t), Us.onmessage = (n) => {
    const r = n.data;
    r?.type === "lock" && r.scopeId === e && It({ broadcast: !1, reason: "manual-lock" });
  });
}
function HA() {
  q.scopeId && (Sd(q.scopeId), Us?.postMessage({ type: "lock", scopeId: q.scopeId }));
}
function mn() {
  return new Error("vault-operation-aborted");
}
function rb(e = {}) {
  ir += 1;
  for (const t of Hc)
    t.abort(mn());
  Hc.clear();
  for (const [t, n] of kt)
    e.preserveAutoLockOperations && n.surviveAutoLock || (t.abort(mn()), kt.delete(t));
}
function yt(e) {
  const t = { ...Je(e) };
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return t;
}
function vn(e, t) {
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
function Zr(e, t) {
  return vn(yt(e), yt(t));
}
function lo(e) {
  return Hs(), !q.vmk || !q.wrapMeta ? !1 : Zr(q.wrapMeta, e);
}
const kt = /* @__PURE__ */ new Map();
function ib(e) {
  if (kt.size === 0) return;
  const t = yt(e);
  for (const [n, r] of kt)
    vn(r.root, t) || n.abort(mn());
}
function Lo(e, t = {}) {
  Hs();
  const n = yt(e);
  if (q.wrapMeta && !vn(yt(q.wrapMeta), n) || (Kt(e), !q.wrapMeta || !vn(yt(q.wrapMeta), n))) throw mn();
  for (const d of kt.keys()) d.abort(mn());
  kt.clear();
  const r = ++to, i = ir, o = t.surviveAutoLock === !0, s = o ? Lh() : Jl(), a = Lh(), c = new AbortController();
  return kt.set(c, { root: n, surviveAutoLock: o }), Sd(q.scopeId), {
    freshSetup: s,
    signal: c.signal,
    assertCurrent: () => {
      if (Hs(), c.signal.aborted || r !== to || !o && i !== ir || !o && s !== Jl() || !q.wrapMeta || !vn(yt(q.wrapMeta), n)) throw mn();
    },
    lockIfCurrent: (d = {}) => c.signal.aborted || r !== to ? !1 : ob(i, n, d),
    release: (d = {}) => {
      const l = !d.completed && !c.signal.aborted && r === to && a && !q.vmk && q.freshSetup && q.wrapMeta !== null && vn(yt(q.wrapMeta), n);
      kt.delete(c), c.abort(mn()), l && sb(), !q.vmk && kt.size === 0 && ys.size === 0 && ko();
    }
  };
}
function ob(e, t, n = {}) {
  return e !== ir || !q.vmk || !q.wrapMeta || !vn(yt(q.wrapMeta), t) ? !1 : (It(n), !0);
}
function sb() {
  q.wrapMeta = null, q.freshSetup = !1, q.scopeId = null;
}
function LA(e = {}) {
  q.vmk?.fill(0), q.vmk = null, Jn = null, xo = null, vf(), !e.preserveLockChannel && ys.size === 0 && ko(), q.freshSetup && !e.preserveFreshSetupRoot && sb();
}
function zA() {
  return Jn !== null && Date.now() >= Jn;
}
function Hs() {
  return q.vmk && zA() ? (It({ broadcast: !1, reason: "auto-lock" }), !1) : q.vmk !== null;
}
function ab(e) {
  const t = setTimeout(() => {
    Si !== t || xo !== e || e.epoch !== ir || !q.vmk || (Si = null, It({ broadcast: !1, reason: "auto-lock" }));
  }, Math.max(0, e.expiresAt - Date.now()));
  Si = t;
}
function cb(e, t = it()) {
  if (!q.vmk)
    throw new Error("vault VMK is not loaded");
  const n = t.windowSeconds * 1e3;
  return Jn = Date.now() + n, xo = { epoch: ir, expiresAt: Jn, pendingCommits: 0 }, vf(), ab(xo), tb(e), Jn;
}
function NA() {
  const e = xo;
  if (!q.vmk || !e) return () => {
  };
  e.pendingCommits += 1, vf();
  let t = !1;
  return () => {
    if (!t && (t = !0, e.pendingCommits -= 1, !(xo !== e || e.epoch !== ir || !q.vmk || e.pendingCommits !== 0 || Si !== null))) {
      if (e.expiresAt <= Date.now()) {
        It({ broadcast: !1, reason: "auto-lock" });
        return;
      }
      ab(e);
    }
  };
}
function MA(e) {
  if (e instanceof g && e.retryable) return !0;
  const t = e instanceof Error ? e.message : String(e);
  return t === "operation-cancelled" || t === "operation-superseded" || t === "passkey-cancelled" || t === "vault-operation-aborted";
}
function DA(e) {
  if (e.signal.aborted || e.epoch !== ir || !q.vmk)
    throw mn();
}
async function $i(e, t = {}) {
  if (!Hs() || !q.vmk || !q.wrapMeta)
    throw new Error("vault-locked");
  const n = q.wrapMeta, r = t.expectedWrapMeta === void 0 ? void 0 : yt(t.expectedWrapMeta);
  if (r !== void 0 && !vn(yt(n), r)) throw mn();
  const i = new Uint8Array(q.vmk), o = ir, s = to, a = new AbortController();
  Hc.add(a), r !== void 0 && kt.set(a, { root: r, surviveAutoLock: !1 });
  const c = {
    epoch: o,
    signal: a.signal,
    assertCurrent: () => DA(c)
  };
  let d = null;
  try {
    c.assertCurrent();
    const l = await e(i, n, c);
    return c.assertCurrent(), t.renewOnSuccess !== !1 && cb("renew"), c.assertCurrent(), t.beforeSuccess && (d = NA(), await t.beforeSuccess(), c.assertCurrent(), d(), d = null), l;
  } catch (l) {
    throw MA(l) || (r !== void 0 ? !a.signal.aborted && s === to && ob(o, r, { broadcast: !0, reason: "manual-lock" }) : It({ broadcast: !0, reason: "manual-lock" })), l;
  } finally {
    d?.(), Hc.delete(a), kt.delete(a), i.fill(0);
  }
}
function Jl() {
  return q.vmk !== null && q.freshSetup;
}
function Lh() {
  return q.freshSetup && q.wrapMeta !== null;
}
function db(e) {
  rb(), eb({ kind: "commit", wrapMeta: e.wrapMeta }), q.vmk?.fill(0), q.vmk = e.vmk, q.wrapMeta = e.wrapMeta, q.freshSetup = e.freshSetup, q.scopeId = e.scopeId, Sd(e.scopeId);
  const t = { state: "unlocked", expiresAt: cb("unlock", e.policy) };
  if (e.onCommitted) {
    const n = Lo(e.wrapMeta);
    try {
      e.onCommitted(n);
    } catch (r) {
      throw n.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), n.release(), r;
    }
  }
  return t;
}
function lb(e, t) {
  e.broadcast && HA();
  const n = e.reason === "auto-lock", r = n && q.freshSetup && [...kt.values()].some((i) => i.surviveAutoLock);
  return rb({ preserveAutoLockOperations: n }), eb(t), LA({
    preserveFreshSetupRoot: r,
    preserveLockChannel: n && kt.size > 0
  }), tb(e.reason ?? "manual-lock"), { state: "locked" };
}
function It(e = {}) {
  return lb(e, { kind: e.reason === "unload" ? "unload" : "lock" });
}
function Kt(e) {
  Hs();
  const t = e ? lf(e) : void 0;
  if (t && ib(t), q.vmk)
    return {
      state: "unlocked",
      expiresAt: Jn ?? void 0,
      ...q.freshSetup ? { freshSetup: !0 } : {}
    };
  if (t) {
    const n = q.wrapMeta !== null && vn(yt(q.wrapMeta), yt(t));
    q.freshSetup && !n && (q.freshSetup = !1), q.wrapMeta = t, q.scopeId = xf(t);
  }
  return q.wrapMeta ? { state: "locked" } : { state: "needs-setup" };
}
function kf(e) {
  const t = lf(e), n = xf(t), r = q.wrapMeta !== null && vn(yt(q.wrapMeta), yt(t));
  return ib(t), q.freshSetup && !r && (q.freshSetup = !1), q.vmk && !r && lb({ broadcast: !1, reason: "manual-lock" }, { kind: "root-switch", wrapMeta: t }), q.wrapMeta = t, q.scopeId = n, { wrapMeta: t, scopeId: n };
}
function KA() {
  It({ broadcast: !1, reason: "unload" }), ko();
}
const Ca = "Avibe Vault", zh = "avibe-vault";
function Ti(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function rn(e) {
  const t = new ArrayBuffer(e.byteLength);
  return new Uint8Array(t).set(e), t;
}
function ub() {
  return rn(crypto.getRandomValues(new Uint8Array(32)));
}
function fb(e) {
  try {
    return V(e);
  } catch {
    return null;
  }
}
function _d(e, t) {
  if (e instanceof ArrayBuffer || ArrayBuffer.isView(e))
    return rn(Xs(e));
  if (typeof e == "string") {
    const n = fb(e);
    return rn(n ?? new TextEncoder().encode(e));
  }
  if (Array.isArray(e))
    return rn(Uint8Array.from(e));
  throw new Error("webauthn bytes are missing");
}
function tl(e) {
  if (typeof e != "object" || e === null || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null)
    throw new Error("invalid webauthn creation options object");
  return e;
}
function FA(e) {
  if (typeof e != "string" || e.length === 0 || e.length > 88 || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(e) || /[+/]/.test(e) && /[-_]/.test(e))
    throw new Error("invalid webauthn user.id encoding");
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = fb(t);
  if (!n || n.byteLength === 0 || n.byteLength > 64)
    throw new Error("webauthn user.id must be 1-64 bytes");
  const r = J(n);
  if (t !== r && t !== r.replace(/=+$/, ""))
    throw new Error("invalid webauthn user.id encoding");
  return rn(n);
}
function jA(e) {
  const t = _d(e);
  if (t.byteLength === 0 || t.byteLength > 64)
    throw new Error("vault user handle must be 1-64 bytes");
  return t;
}
function Lc(e) {
  if (Array.isArray(e))
    return e.map((t) => {
      const n = Ti(t);
      if (!n || n.type !== "public-key")
        throw new Error("invalid WebAuthn credential descriptor");
      return {
        type: "public-key",
        id: _d(n.id),
        ...Array.isArray(n.transports) ? { transports: n.transports } : {}
      };
    });
}
function Nh(e) {
  return !Array.isArray(e) || e.length === 0 ? [
    { type: "public-key", alg: -7 },
    { type: "public-key", alg: -257 }
  ] : e.map((t) => {
    const n = Ti(t);
    if (!n || n.type !== "public-key" || typeof n.alg != "number")
      throw new Error("invalid WebAuthn pubKeyCredParams");
    return { type: "public-key", alg: n.alg };
  });
}
function Mh(e) {
  return {
    ...Ti(e) ?? {},
    residentKey: "required",
    userVerification: "required"
  };
}
function Dh(e) {
  if (e === "none" || e === "indirect" || e === "direct" || e === "enterprise") return e;
}
function Kh(e, t) {
  const n = Ti(e) ?? {}, r = Ti(n.prf) ?? {};
  return {
    ...n,
    prf: t ? { ...r, eval: { first: rn(t) } } : r
  };
}
function Xe() {
  return window.location.hostname;
}
function Sf(e) {
  const t = e.authzCreationOptions === void 0 ? void 0 : tl(e.authzCreationOptions), n = t && Object.prototype.hasOwnProperty.call(t, "webauthn") ? tl(t.webauthn) : t, r = typeof t?.challenge_id == "string" ? t.challenge_id : void 0, i = Ti(n?.rp), o = typeof i?.id == "string" ? i.id : void 0;
  if (o && o !== e.rpId)
    throw new Error("webauthn rp_id does not match sandbox host");
  if (!n)
    return {
      options: {
        rp: { name: Ca, id: e.rpId },
        user: {
          id: jA(e.vaultUserHandle),
          name: e.vaultUserHandle || zh,
          displayName: e.displayName || Ca
        },
        challenge: ub(),
        pubKeyCredParams: Nh(void 0),
        authenticatorSelection: Mh(void 0),
        extensions: Kh(void 0, e.prfSalt)
      }
    };
  const s = tl(n.user);
  return {
    options: {
      rp: {
        name: typeof i?.name == "string" ? i.name : Ca,
        id: e.rpId
      },
      user: {
        id: FA(s.id),
        name: typeof s.name == "string" ? s.name : e.vaultUserHandle || zh,
        displayName: typeof s.displayName == "string" ? s.displayName : e.displayName || Ca
      },
      challenge: _d(n.challenge),
      pubKeyCredParams: Nh(n.pubKeyCredParams),
      authenticatorSelection: Mh(n.authenticatorSelection),
      extensions: Kh(n.extensions, e.prfSalt),
      ...Lc(n.excludeCredentials) ? { excludeCredentials: Lc(n.excludeCredentials) } : {},
      ...typeof n.timeout == "number" ? { timeout: n.timeout } : {},
      ...Dh(n.attestation) ? { attestation: Dh(n.attestation) } : {}
    },
    ...r ? { challengeId: r } : {}
  };
}
function _f(e, t) {
  try {
    const n = V(e), r = V(t);
    return n.byteLength > 0 && oe(n, r);
  } catch {
    return !1;
  }
}
function VA(e) {
  if (!e || !(e.prfSalt instanceof Uint8Array) || e.prfSalt.byteLength !== 32) return !1;
  if (e.credentialId !== void 0) {
    if (typeof e.credentialId != "string" || e.credentialId.length === 0) return !1;
    try {
      if (V(e.credentialId).byteLength === 0) return !1;
    } catch {
      return !1;
    }
  }
  return !0;
}
function pb(e, t) {
  const n = e.filter(VA);
  if (n.length === 0) throw new Error("passkey-not-configured");
  if (t !== void 0) {
    const s = n.find(
      (a) => a.credentialId !== void 0 && _f(a.credentialId, t)
    );
    if (!s)
      throw new Error("passkey-preferred-credential-not-found");
    return {
      prfSalt: s.prfSalt,
      allowCredentials: [
        {
          type: "public-key",
          id: rn(V(s.credentialId))
        }
      ]
    };
  }
  const r = n[0].prfSalt, i = [], o = [];
  for (const s of n) {
    if (!oe(s.prfSalt, r) || !s.credentialId) continue;
    const a = V(s.credentialId);
    i.some((c) => oe(c, a)) || (i.push(a), o.push({
      type: "public-key",
      id: rn(a)
    }));
  }
  return {
    prfSalt: r,
    ...o.length > 0 ? { allowCredentials: o } : {}
  };
}
function WA(e, t, n) {
  const r = {
    challenge: rn(n),
    rpId: t,
    userVerification: "required"
  }, i = e.filter((o) => o.credentialId).map((o) => ({ type: "public-key", id: rn(V(o.credentialId)) }));
  return i.length > 0 && (r.allowCredentials = i), r;
}
function qA(e, t = Xe()) {
  const n = Ti(e);
  if (!n) throw new Error("webauthn assertion options are missing");
  const r = typeof n.rpId == "string" ? n.rpId : typeof n.rp_id == "string" ? n.rp_id : void 0;
  if (r && r !== t)
    throw new Error("webauthn rpId does not match sandbox host");
  return {
    challenge: _d(n.challenge),
    rpId: t,
    userVerification: "required",
    ...Lc(n.allowCredentials) ? { allowCredentials: Lc(n.allowCredentials) } : {},
    ...typeof n.timeout == "number" ? { timeout: n.timeout } : {}
  };
}
function Af(e, t) {
  return {
    publicKey: e,
    ...t ? { signal: t } : {}
  };
}
function hb(e) {
  return {
    id: e.id,
    rawId: J(e.rawId),
    type: e.type
  };
}
function yb(e) {
  const t = e.response, n = typeof t.getTransports == "function" ? t.getTransports() : [];
  return {
    ...hb(e),
    response: {
      clientDataJSON: J(t.clientDataJSON),
      attestationObject: J(t.attestationObject),
      transports: n
    }
  };
}
function zo(e) {
  const t = e.response;
  return {
    ...hb(e),
    response: {
      clientDataJSON: J(t.clientDataJSON),
      authenticatorData: J(t.authenticatorData),
      signature: J(t.signature),
      userHandle: t.userHandle ? J(t.userHandle) : null
    }
  };
}
function wb(e) {
  const n = (typeof e?.getClientExtensionResults == "function" ? e.getClientExtensionResults() : void 0)?.prf?.results?.first;
  if (!n) return null;
  const r = Xs(n, "passkey PRF output");
  return r.byteLength === 0 ? null : r;
}
function gb(e) {
  const t = wb(e);
  if (!t) throw new Error("passkey-prf-unavailable");
  return t;
}
const GA = /^[0-9a-f]{64}$/;
function tc(e, t, n, r) {
  if (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e))
    throw new g("invalid_payload", `${r} must be canonical base64`);
  const i = V(e);
  if (i.byteLength < t || i.byteLength > n || J(i) !== e)
    throw new g("invalid_payload", `${r} length or padding is invalid`);
  return i;
}
function Ql(e, t) {
  if (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null)
    throw new g("invalid_payload", `${t} must be a plain object`);
  return e;
}
function zc(e, t) {
  const n = Ql(e, "prfProbe"), r = Object.keys(n), i = ["probeSalt", "expectedByCredential"], o = ["probeSalt", "expectedByCredential", "vmkPrfSalt"];
  if (i.some((f) => !Object.hasOwn(n, f)) || r.some((f) => !o.includes(f)))
    throw new g("invalid_payload", "prfProbe has missing or unexpected fields");
  const s = tc(n.probeSalt, 32, 32, "prfProbe.probeSalt");
  let a;
  n.vmkPrfSalt !== void 0 && (a = tc(n.vmkPrfSalt, 32, 32, "prfProbe.vmkPrfSalt"));
  let c;
  try {
    c = Mm(s, a);
  } catch {
    throw new g("invalid_payload", "prfProbe salt collides with VMK PRF salt");
  } finally {
    s.fill(0), a?.fill(0), c?.fill(0);
  }
  const d = Ql(n.expectedByCredential, "prfProbe.expectedByCredential"), l = Object.entries(d);
  if (l.length > 32)
    throw new g("invalid_payload", "prfProbe.expectedByCredential exceeds bound");
  const u = {};
  for (const [f, p] of l) {
    if (tc(f, 1, 1023, "prfProbe credentialId"), !t.some((h) => _f(h, f)))
      throw new g("invalid_payload", "prfProbe credentialId is not in authorized factors");
    if (typeof p != "string" || !GA.test(p))
      throw new g("invalid_payload", "prfProbe fingerprint must be 64 lowercase hex characters");
    u[f] = p;
  }
  return {
    probeSalt: n.probeSalt,
    expectedByCredential: u,
    ...n.vmkPrfSalt !== void 0 ? { vmkPrfSalt: n.vmkPrfSalt } : {}
  };
}
function mb(e) {
  return Mm(
    V(e.probeSalt),
    e.vmkPrfSalt ? V(e.vmkPrfSalt) : void 0
  );
}
function bb(e, t, n, r) {
  const i = xb(e) ?? No(t).authFlags;
  if (i?.uv === !1)
    throw new g("passkey_uv_missing", void 0, !1, {
      auth_flags: i,
      factor_match: "matched"
    });
  const o = Object.entries(n.expectedByCredential).find(
    ([c]) => _f(c, t.rawId)
  );
  if (!o)
    return { status: "skipped", credentialId: t.rawId };
  const s = wb(e);
  return s ? { status: Y_(o[1], t.rawId, r, s) ? "matched" : "drifted", credentialId: t.rawId } : { status: "unavailable", credentialId: t.rawId };
}
function ZA(e) {
  const t = Ql(e, "prfProbeResult");
  if (Object.keys(t).length !== 2 || !Object.hasOwn(t, "status") || !Object.hasOwn(t, "credentialId"))
    throw new g("authorization_result_invalid", "prfProbe result shape is invalid");
  const { status: n, credentialId: r } = t;
  if (n !== "matched" && n !== "drifted" && n !== "unavailable" && n !== "skipped")
    throw new g("authorization_result_invalid", "prfProbe status is invalid");
  return tc(r, 1, 1023, "prfProbeResult.credentialId"), { status: n, credentialId: r };
}
function vb(e) {
  if (e.byteLength < 33) return;
  const t = e[32];
  return { up: (t & 1) !== 0, uv: (t & 4) !== 0, be: (t & 8) !== 0, bs: (t & 16) !== 0 };
}
function xb(e) {
  try {
    const t = e.response.authenticatorData;
    return !(t instanceof ArrayBuffer) && !ArrayBuffer.isView(t) ? void 0 : vb(Xs(t));
  } catch {
    return;
  }
}
function No(e) {
  const t = e.rawId;
  try {
    const n = e.response.authenticatorData, r = typeof n == "string" ? vb(V(n)) : void 0;
    return { credentialId: t, ...r ? { authFlags: r, uv: r.uv } : {} };
  } catch {
    return { credentialId: t };
  }
}
async function So(e, t, n, r) {
  const i = pb(e, r), o = {
    challenge: ub(),
    rpId: t,
    userVerification: "required",
    extensions: bd(i.prfSalt),
    ...i.allowCredentials ? { allowCredentials: i.allowCredentials } : {}
  }, s = await navigator.credentials.get(
    Af(o, n)
  );
  if (!s) throw new Error("passkey-cancelled");
  const a = gb(s);
  try {
    const c = J(s.rawId), d = xb(s);
    return {
      prfOutput: a,
      prfSalt: i.prfSalt,
      credentialId: c,
      ...d ? { authFlags: d, uv: d.uv } : {}
    };
  } catch (c) {
    throw a.fill(0), c;
  }
}
async function Nc(e, t, n, r, i, o) {
  const s = pb(e, o), a = {
    challenge: rn(n),
    rpId: t,
    userVerification: "required",
    extensions: bd(s.prfSalt),
    ...s.allowCredentials ? { allowCredentials: s.allowCredentials } : {}
  };
  i !== void 0 && (a.timeout = i);
  const c = await navigator.credentials.get(
    Af(a, r)
  );
  if (!c) throw new Error("passkey-cancelled");
  const d = zo(c);
  return {
    prfOutput: gb(c),
    prfSalt: s.prfSalt,
    ...No(d),
    assertion: d
  };
}
async function YA(e, t, n, r) {
  const i = Af(WA(e, t, n), r);
  let o;
  try {
    o = await navigator.credentials.get(i);
  } catch (s) {
    throw new Error(If(s) ? "passkey-cancelled" : "passkey-verification-failed");
  }
  if (!o) throw new Error("passkey-cancelled");
}
async function XA(e) {
  const t = await navigator.credentials.get({
    publicKey: qA(e)
  });
  if (!t) throw new Error("passkey-cancelled");
  return zo(t);
}
const JA = /ancestor|not the same as its|cross-?origin|different origin/i;
function Ef(e) {
  return typeof e?.name == "string" ? e.name : "";
}
function QA(e) {
  return e instanceof Error || typeof e?.message == "string" ? e.message : typeof e == "string" ? e : "";
}
function kb(e) {
  const t = Ef(e);
  return t === "SecurityError" || t === "NotSupportedError" || JA.test(QA(e));
}
function If(e) {
  return Ef(e) === "NotAllowedError" && !kb(e);
}
function eE(e) {
  return Ef(e) === "InvalidStateError";
}
function Pf(e) {
  const { options: t, challengeId: n } = Sf(e);
  return navigator.credentials.create({
    publicKey: t
  }).then((i) => {
    if (!i) throw new Error("passkey-cancelled");
    const o = J(i.rawId), s = yb(i), a = e.authzCreationOptions !== void 0;
    return {
      credentialId: o,
      ...a ? { authzRegistration: n ? { challenge_id: n, credential: s } : s } : {}
    };
  });
}
async function tE(e) {
  const { options: t, challengeId: n } = Sf({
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
    throw eE(l) ? new g(
      "passkey_same_store",
      "a passkey for this vault already exists in this authenticator"
    ) : l;
  }
  if (!r) throw new Error("passkey-cancelled");
  const i = J(r.rawId), o = yb(r), s = n ? { challenge_id: n, credential: o } : o, a = typeof r.getClientExtensionResults == "function" ? r.getClientExtensionResults() : void 0, c = a?.prf?.results?.first;
  if (c) {
    const l = Xs(c, "passkey PRF output");
    if (l.byteLength === 0) throw new Error("passkey-prf-unavailable");
    return { credentialId: i, authzRegistration: s, prfOutput: l, prfSalt: e.prfSalt };
  }
  if (a?.prf?.enabled === !1)
    throw new Error("passkey-prf-unavailable");
  const d = await So([{ credentialId: i, prfSalt: e.prfSalt }], e.rpId, e.abortSignal);
  return { credentialId: i, authzRegistration: s, prfOutput: d.prfOutput, prfSalt: d.prfSalt };
}
const eu = {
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
let Mc = "en";
function nE(e) {
  return e === "zh" ? "zh" : "en";
}
function rE(e) {
  const t = nE(e);
  return t === Mc ? !1 : (Mc = t, !0);
}
function iE() {
  return Mc;
}
function oE(e) {
  return typeof e == "string" && Object.hasOwn(eu.en, e);
}
function ee(e, t = {}) {
  const n = eu[Mc], r = eu.en;
  return (n[e] ?? r[e] ?? e).replace(/\{\{(\w+)\}\}/g, (o, s) => String(t[s] ?? ""));
}
function sE(e) {
  return JSON.stringify(e ?? {});
}
function Fh(e) {
  if (!e) return {};
  try {
    const t = JSON.parse(e);
    return typeof t == "object" && t !== null ? t : {};
  } catch {
    return {};
  }
}
function Pe(e, t, n) {
  e.dataset.i18nKey = t, e.dataset.i18nParams = sE(n), e.textContent = ee(t, n);
}
function Ie(e, t) {
  delete e.dataset.i18nKey, delete e.dataset.i18nParams, e.textContent = t;
}
function aE(e = document) {
  e.querySelectorAll("[data-i18n-key]").forEach((t) => {
    const n = t.dataset.i18nKey;
    n && (t.textContent = ee(n, Fh(t.dataset.i18nParams)));
  }), e.querySelectorAll("[data-i18n-placeholder-key]").forEach((t) => {
    const n = t.dataset.i18nPlaceholderKey;
    n && (t.placeholder = ee(n, Fh(t.dataset.i18nPlaceholderParams)));
  });
}
function Sb(e) {
  return {
    title: "policyDowngrade.title",
    subtitle: { text: e.target.name },
    confirmLabel: "policyDowngrade.confirm",
    policyDowngrade: e
  };
}
function bn(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
function Ct(e, t, n = "mono") {
  const r = bn("div", "review-field"), i = bn("span", "review-label");
  Pe(i, e);
  const o = bn("div", "review-value"), s = bn("span", n === "word" ? "review-word" : "review-mono");
  return typeof t == "string" ? Ie(s, t) : Pe(s, t.key, t.params), o.append(s), r.append(i, o), r;
}
function Ba(e, t) {
  const n = bn("p", t);
  return Pe(n, e), n;
}
function cE(e, t) {
  Ie(e, "");
  const { target: n } = t, r = bn("div", "review policy-downgrade-review");
  r.append(n.protection === "standard" ? Ba("policyDowngrade.standardWarning", "review-warning") : Ba("policyDowngrade.protectedNotice", "review-info"));
  const i = bn("div", "review-summary");
  i.append(
    Ct("policyDowngrade.setting", { key: "policyDowngrade.settingValue" }, "word"),
    Ct("policyDowngrade.key", n.name),
    Ct("policyDowngrade.tier", { key: n.protection === "standard" ? "policyDowngrade.standard" : "policyDowngrade.protected" }, "word")
  ), n.account !== null && i.append(
    Ct("policyDowngrade.account", n.accountName !== null ? { key: "policyDowngrade.accountNamed", params: { index: n.account, name: n.accountName } } : { key: "policyDowngrade.accountUnnamed", params: { index: n.account } }, "word"),
    Ct("policyDowngrade.appliesTo", { key: "policyDowngrade.appliesToValue" }, "word")
  ), r.append(i, Ba("policyDowngrade.onlyPolicy", "confirmation-note"));
  const o = bn("details", "review-details"), s = bn("summary", "review-details-toggle");
  Pe(s, "policyDowngrade.details");
  const a = bn("div", "review-details-body"), c = [
    ["eth", "policyDowngrade.eth"],
    ["btc_legacy", "policyDowngrade.btcLegacy"],
    ["btc_segwit", "policyDowngrade.btcSegwit"],
    ["btc_taproot", "policyDowngrade.btcTaproot"],
    ["solana", "policyDowngrade.solana"]
  ];
  a.append(Ba("policyDowngrade.serverFacts", "confirmation-note"));
  for (const [d, l] of c) {
    const u = n.addresses[d];
    u !== null ? a.append(Ct(l, u)) : n.signerKind === "hd-seed" && a.append(Ct(l, { key: "policyDowngrade.notUsed" }));
  }
  a.append(
    Ct("policyDowngrade.recordId", n.secretId),
    Ct("policyDowngrade.identity", n.identitySha256),
    Ct("policyDowngrade.revision", t.change.revision),
    Ct("policyDowngrade.expires", t.expiresAt),
    Ct("policyDowngrade.challengeId", t.challengeId)
  ), o.append(s, a), r.append(o), e.append(r);
}
const _b = {
  sol: { symbol: "SOL", baseUnit: "lamports", decimals: 9 },
  eth: { symbol: "ETH", baseUnit: "wei", decimals: 18 },
  btc: { symbol: "BTC", baseUnit: "sats", decimals: 8 }
}, Tf = /^(?:0|[1-9][0-9]*)$/;
function Ab(e, t) {
  if (t === 0) return e;
  const n = e.padStart(t + 1, "0"), r = n.slice(-t).replace(/0+$/, "");
  return `${n.slice(0, -t)}${r ? `.${r}` : ""}`;
}
function jh(e, t, n) {
  const { symbol: r, baseUnit: i, decimals: o } = _b[t];
  if (!Tf.test(e) || n === "base") return `${e} ${i}`;
  const s = `${Ab(e, o)} ${r}`;
  return n === "symbol" ? s : `${s} (${e} ${i})`;
}
const dE = 253402300799n;
function lE(e) {
  if (!Tf.test(e) || e.length > 12 || BigInt(e) > dE) return null;
  const t = new Date(Number(e) * 1e3).toISOString(), n = t.slice(17, 19);
  return `${t.slice(0, 10)} ${t.slice(11, 16)}${n === "00" ? "" : `:${n}`} UTC`;
}
const Dc = 8, Kc = 6, Vh = 28;
function Wh(e, t) {
  if (!t || e.length <= Dc + Kc + 2) {
    const r = we("span", "review-mono");
    return Ie(r, e), r;
  }
  const n = we("button", "review-mono review-elided");
  return n.type = "button", n.setAttribute("aria-expanded", "false"), n.title = e, Ie(n, `${e.slice(0, Dc)}…${e.slice(-Kc)}`), n.addEventListener("click", () => {
    n.getAttribute("aria-expanded") !== "true" && (n.setAttribute("aria-expanded", "true"), Ie(n, e));
  }), n;
}
function we(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
const uE = "http://www.w3.org/2000/svg";
function $a(e, t) {
  const n = document.createElementNS(uE, e);
  for (const [r, i] of Object.entries(t)) n.setAttribute(r, i);
  return n;
}
function qh() {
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
function fE(e) {
  if (!e.notes?.length) return null;
  const t = we("span", "review-notes");
  for (const n of e.notes) {
    const r = we("span", "review-note");
    typeof n == "string" ? Pe(r, n) : Pe(r, n.key, { count: n.count }), t.append(r);
  }
  return t;
}
function nl(e, t = "review-label") {
  const n = we(e.heading ? "p" : "span", t), r = {
    ...e.index === void 0 ? {} : { index: e.index },
    ...e.name === void 0 ? {} : { name: e.name }
  };
  return Pe(n, e.label, Object.keys(r).length > 0 ? r : void 0), n;
}
function pE(e, t) {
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
  if (e.heading) return nl(e, "review-subheading");
  const n = we("div", e.raw ? "review-field review-field-raw" : "review-field"), r = fE(e);
  if (e.raw) {
    const c = we("div", "review-raw-head"), d = we("pre", "review-raw");
    return Ie(d, e.value), c.append(nl(e)), r && c.append(r), c.append(pE(d, e.value)), n.append(c, d), n;
  }
  const i = we("div", "review-value"), o = e.decimals !== void 0 && Tf.test(e.value) ? Ab(e.value, e.decimals) : null, s = e.time ? lE(e.value) : null, a = t && e.shownAs ? 0 : e.native ? jh(e.value, e.native, e.unit).length : o !== null || e.time ? Vh + 1 : t && e.elide && e.value.length > Dc + Kc + 2 ? Dc + Kc + 1 : e.value.length;
  if (t && e.to === void 0 && a + (e.secondary?.length ?? 0) <= Vh && n.classList.add("review-field-inline"), t && e.shownAs) {
    const c = we("span", "review-word");
    Pe(c, e.shownAs), i.append(c);
  } else if (e.native) {
    const c = we("span", "review-mono");
    Ie(c, jh(e.value, e.native, e.unit)), i.append(c);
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
    i.append(Wh(e.value, t && e.elide === !0));
  if (e.secondary !== void 0) {
    const c = we("span", "review-mono review-secondary");
    Ie(c, e.secondary), i.append(c);
  }
  if (e.to !== void 0) {
    const c = we("span", "review-arrow");
    Ie(c, "→"), i.append(c, Wh(e.to, t));
  }
  return r && i.append(r), n.append(nl(e), i), n;
}
function Gh(e, t, n) {
  const r = we("section", "review-group"), i = we("h2", "review-group-title");
  return Pe(i, e, t === void 0 ? void 0 : { index: t }), r.append(i, ...n), r;
}
function hE(e, t, n = {}) {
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
    Pe(f, l), u.append(qh(), f), r.append(u);
  }
  if (t.undecoded) {
    const l = we("p", "review-notice"), u = we("span", "review-notice-text");
    Pe(u, "sign.blindNotice"), l.append(qh(), u), r.append(l);
  }
  const s = we("div", "review-summary");
  s.append(...t.summary.map((l) => Ua(l, !0)), Ua(t.signer, !0)), r.append(s);
  const a = we("details", "review-details"), c = we("summary", "review-details-toggle");
  Pe(c, "review.details");
  const d = we("div", "review-details-body");
  t.details.forEach((l, u) => {
    const f = l.fields.map((p) => Ua(p));
    d.append(Gh(l.title, l.index, u === 0 ? [Ua(t.signer), ...f] : f));
  }), n.rows && d.append(Gh("review.group.request", void 0, [n.rows])), a.append(c, d), r.append(a), e.append(r);
}
function Ge(e) {
  throw new Error(`signing review is malformed: ${e}`);
}
function Fc(e, t, n) {
  (typeof e != "object" || e === null || Array.isArray(e)) && Ge(`${n} must be an object`);
  const r = e;
  for (const i of Object.keys(r)) t.includes(i) || Ge(`${n}.${i} is not a review field`);
  return r;
}
function yi(e, t, n) {
  return (!oE(e) || !e.startsWith(`${t}.`)) && Ge(`${n} must be a ${t} translation key`), e;
}
function tu(e, t) {
  if (e !== void 0)
    return (typeof e != "number" || !Number.isSafeInteger(e) || e < 0) && Ge(`${t} must be a non-negative integer`), e;
}
function ns(e, t) {
  return Array.isArray(e) || Ge(`${t} must be a list`), e;
}
const yE = 4096, wE = /^[A-Za-z_][A-Za-z0-9_]{0,63} \([a-z][a-z0-9[\]]{0,31}\)$/;
function rl(e, t) {
  const n = Fc(e, ["label", "index", "name", "value", "native", "unit", "decimals", "time", "to", "secondary", "elide", "shownAs", "notes", "raw", "heading"], t), r = tu(n.index, `${t}.index`);
  n.name !== void 0 && (typeof n.name != "string" || (n.label === "review.field.typedField" ? n.name.length > yE : !wE.test(n.name))) && Ge(`${t}.name is not a valid field name`), typeof n.value != "string" && Ge(`${t}.value must be a string`), n.native !== void 0 && !Object.hasOwn(_b, n.native) && Ge(`${t}.native is not a native currency`), n.unit !== void 0 && (n.native === void 0 || n.unit !== "symbol" && n.unit !== "base") && Ge(`${t}.unit is not a unit of its currency`), n.decimals !== void 0 && (typeof n.decimals != "number" || !Number.isInteger(n.decimals) || n.decimals < 0 || n.decimals > 255 || n.native !== void 0) && Ge(`${t}.decimals must be an encoded decimal count`), n.time !== void 0 && (n.time !== "unix-seconds" || n.native !== void 0 || n.decimals !== void 0) && Ge(`${t}.time is not a time form`), n.to !== void 0 && typeof n.to != "string" && Ge(`${t}.to must be a string`), n.secondary !== void 0 && typeof n.secondary != "string" && Ge(`${t}.secondary must be a string`), n.elide !== void 0 && typeof n.elide != "boolean" && Ge(`${t}.elide must be a boolean`);
  const i = n.shownAs === void 0 ? void 0 : yi(n.shownAs, "review.value", `${t}.shownAs`);
  n.raw !== void 0 && typeof n.raw != "boolean" && Ge(`${t}.raw must be a boolean`), n.heading !== void 0 && typeof n.heading != "boolean" && Ge(`${t}.heading must be a boolean`), n.heading && (n.value !== "" || n.native !== void 0 || n.decimals !== void 0 || n.time !== void 0 || n.notes !== void 0 || n.raw !== void 0 || n.to !== void 0 || n.secondary !== void 0 || n.elide !== void 0 || i !== void 0) && Ge(`${t} is a heading and cannot carry a value`);
  const o = n.notes === void 0 ? void 0 : ns(n.notes, `${t}.notes`).map((s, a) => {
    const c = `${t}.notes[${a}]`;
    if (typeof s == "string") return yi(s, "review.note", c);
    const d = Fc(s, ["key", "count"], c), l = tu(d.count, `${c}.count`);
    return l === void 0 && Ge(`${c}.count is required`), { key: yi(d.key, "review.note", `${c}.key`), count: l };
  });
  return {
    label: yi(n.label, "review.field", `${t}.label`),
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
function Eb(e) {
  const t = Fc(e, ["kind", "signer", "summary", "undecoded", "warnings", "details"], "review");
  typeof t.undecoded != "boolean" && Ge("review.undecoded must be a boolean");
  const n = t.warnings === void 0 ? void 0 : ns(t.warnings, "review.warnings").map((r, i) => yi(r, "review.warning", `review.warnings[${i}]`));
  return {
    kind: yi(t.kind, "review.kind", "review.kind"),
    signer: rl(t.signer, "review.signer"),
    summary: ns(t.summary, "review.summary").map((r, i) => rl(r, `review.summary[${i}]`)),
    undecoded: t.undecoded,
    ...n === void 0 ? {} : { warnings: n },
    details: ns(t.details, "review.details").map((r, i) => {
      const o = `review.details[${i}]`, s = Fc(r, ["title", "index", "fields"], o), a = tu(s.index, `${o}.index`);
      return {
        title: yi(s.title, "review.group", `${o}.title`),
        ...a === void 0 ? {} : { index: a },
        fields: ns(s.fields, `${o}.fields`).map((c, d) => rl(c, `${o}.fields[${d}]`))
      };
    })
  };
}
function Ib(e, t = {}) {
  return {
    title: "standardReveal.title",
    subtitle: { text: "" },
    confirmLabel: "standardReveal.confirm",
    standardReveal: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function gE(e, t) {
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
function Pb(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgrade: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function mE(e, t) {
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
const bE = 512, Tb = "avibe-vault-signed-context-replay:v2", vE = "avibe-vault-signed-context-replay:v2", xE = "avibe-vault-signed-context-replay:v2", en = /* @__PURE__ */ new Map();
let Zh = !1, rs = null;
function qt(e) {
  return typeof e == "object" && e !== null;
}
function Fn(e, t) {
  if (typeof e != "string" || e.length === 0) throw new g("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function qo(e, t) {
  if (e !== void 0) {
    if (typeof e != "string") throw new g("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function il(e, t) {
  if (e !== void 0) {
    if (!Array.isArray(e) || !e.every((n) => typeof n == "string"))
      throw new g("invalid_payload", `${t} must be a string array`);
    return e;
  }
}
function kE(e, t) {
  if (e !== "static" && e !== "keypair") throw new g("invalid_payload", `${t} must be static or keypair`);
  return e;
}
function SE(e) {
  if (e !== "agent-deliver" && e !== "sign" && e !== "reveal")
    throw new g("invalid_payload", "context purpose is invalid");
  return e;
}
function nu(e, t) {
  if (typeof e != "number" || !Number.isSafeInteger(e) || e < 0)
    throw new g("invalid_payload", `${t} must be a non-negative integer`);
  return e;
}
function _E(e, t) {
  if (!Array.isArray(e) || e.length < 16 || e.length > 128 || !e.every((n) => Number.isInteger(n) && n >= 0 && n <= 255))
    throw new g("invalid_payload", `${t} must contain 16..128 byte integers`);
  return e;
}
function Of(e, t) {
  if (!qt(e)) throw new g(t, "agent delivery context.release must be an object");
  return {
    name: Fn(e.name, "context.release.name"),
    ttlSecs: nu(e.ttlSecs, "context.release.ttlSecs"),
    approvalNonce: _E(e.approvalNonce, "context.release.approvalNonce"),
    approvalExpiresAtUnix: nu(e.approvalExpiresAtUnix, "context.release.approvalExpiresAtUnix"),
    operationHash: Fn(e.operationHash, "context.release.operationHash")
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
  const n = SE(t.purpose);
  Fn(t.requestId, "context.requestId"), t.grantId !== void 0 && qo(t.grantId, "context.grantId");
  const r = qt(t.display) ? t.display : null;
  if (!r) throw new g("invalid_payload", "context.display must be an object");
  if (!Array.isArray(r.secrets) || r.secrets.length === 0)
    throw new g("invalid_payload", "context.display.secrets must be a non-empty array");
  r.secrets.forEach((c, d) => {
    if (!qt(c)) throw new g("invalid_payload", `context.display.secrets[${d}] must be an object`);
    Fn(c.name, `context.display.secrets[${d}].name`), kE(c.kind, `context.display.secrets[${d}].kind`);
  }), r.sessionLabel !== void 0 && qo(r.sessionLabel, "context.display.sessionLabel"), r.command !== void 0 && qo(r.command, "context.display.command"), r.egress !== void 0 && qo(r.egress, "context.display.egress");
  const i = r.source;
  if (i !== void 0) {
    if (!qt(i)) throw new g("invalid_payload", "context.display.source must be an object");
    i.env !== void 0 && il(i.env, "context.display.source.env"), i.tags !== void 0 && il(i.tags, "context.display.source.tags"), i.skills !== void 0 && il(i.skills, "context.display.source.skills");
  }
  r.grantTtlSeconds !== void 0 && nu(r.grantTtlSeconds, "context.display.grantTtlSeconds");
  const o = qt(t.signature) ? t.signature : null;
  if (!o) throw new g("invalid_payload", "context.signature must be an object");
  if (o.alg !== "ed25519") throw new g("invalid_payload", "context signature alg must be ed25519");
  Fn(o.keyId, "context.signature.keyId"), Fn(o.value, "context.signature.value");
  const s = t.agent;
  if (s !== void 0) {
    if (!qt(s)) throw new g("invalid_payload", "context.agent must be an object");
    const c = qt(s.publicKey) ? s.publicKey : null;
    if (!c) throw new g("invalid_payload", "context.agent.publicKey must be an object");
    Fn(c.public_key, "context.agent.publicKey.public_key"), c.fingerprint !== void 0 && qo(c.fingerprint, "context.agent.publicKey.fingerprint"), Fn(s.fingerprint, "context.agent.fingerprint");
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
  return Fn(t.expiresAt, "context.expiresAt"), t;
}
function Ad(e) {
  const { signature: t, ...n } = e;
  return re(n);
}
function Cf(e) {
  if (e.context.purpose !== e.expectedPurpose)
    throw new g("invalid_context", `${e.expectedPurpose} context has the wrong purpose`);
  if (!e.context.display.secrets.some(
    (n) => n.name === e.secret.name && n.kind === e.secret.kind
  )) {
    const n = e.secret.kind === "keypair" ? "key" : "secret";
    throw new g("invalid_context", `${e.expectedPurpose} context does not cover the requested ${n}`);
  }
}
function jc(e) {
  if (e.expectedPurpose && e.context.purpose !== e.expectedPurpose)
    throw new g("invalid_context", "signed context purpose does not match operation");
  const t = e.now ?? Date.now(), n = Date.parse(e.context.expiresAt);
  if (!Number.isFinite(n) || n <= t)
    throw new g("context_expired", "signed context is expired", !0);
  if (!qm({
    rootMetadata: e.rootMetadata,
    keyId: e.context.signature.keyId,
    signature: e.context.signature.value,
    message: Ad(e.context)
  })) throw new g("invalid_context_signature", "signed context signature is invalid");
  if (e.context.purpose === "agent-deliver" && Of(e.context.release, "invalid_context").approvalExpiresAtUnix * 1e3 <= t)
    throw new g("context_expired", "signed release approval is expired", !0);
}
function Bf(e) {
  for (const [t, n] of en)
    n <= e && en.delete(t);
}
function AE() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function _o() {
  return typeof window < "u";
}
function $f() {
  return new g("context_replay_state_unavailable", "signed context replay state is unavailable", !0);
}
function Ob(e) {
  const t = AE();
  if (!t && e && _o()) throw $f();
  return t;
}
function Rb(e, t) {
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
  Bf(e);
  const n = Ob(t);
  if (n)
    try {
      n.setItem(Tb, JSON.stringify({ version: 2, entries: [...en] }));
    } catch {
      if (t && _o()) throw $f();
    }
}
function Cb(e, t = Date.now(), n = !0) {
  for (const [r, i] of e)
    i > t && en.set(r, Math.max(en.get(r) ?? 0, i));
  n && Uf(t);
}
function Hf() {
  if (!(rs || typeof BroadcastChannel > "u"))
    try {
      rs = new BroadcastChannel(vE), rs.addEventListener("message", (e) => {
        const t = qt(e.data) ? e.data : null;
        !t || t.type !== "signed-context-consumed" || Cb(Rb({ version: 2, entries: t.entries }, Date.now()));
      });
    } catch {
      rs = null;
    }
}
function EE(e = Date.now()) {
  Zh || (Hf(), Bb(e, _o()), Zh = !0);
}
function Bb(e = Date.now(), t = !1) {
  Hf();
  const n = Ob(t);
  if (n)
    try {
      Cb(Rb(JSON.parse(n.getItem(Tb) ?? "null"), e), e, !1), Bf(e);
    } catch {
      if (t && _o()) throw $f();
      Uf(e);
    }
}
function IE(e) {
  Hf();
  try {
    rs?.postMessage({ type: "signed-context-consumed", entries: e });
  } catch {
  }
}
function PE() {
  const t = globalThis.navigator?.locks;
  return !t || typeof t != "object" || typeof t.request != "function" ? null : t;
}
async function TE(e) {
  const t = PE();
  if (t) return await t.request(xE, { mode: "exclusive" }, e);
  if (typeof window < "u")
    throw new g("context_replay_lock_unavailable", "signed context replay lock is unavailable", !0);
  return await e();
}
function $b(e, t) {
  EE(t);
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const i = Date.parse(r.expiresAt);
    if (!Number.isFinite(i) || i <= t)
      throw new g("context_expired", "signed context is expired", !0);
    n.set(r.requestId, Math.max(n.get(r.requestId) ?? 0, i));
  }
  Bf(t);
  for (const r of n.keys())
    if (en.has(r))
      throw new g("context_replayed", "signed context requestId was already used", !0);
  if (en.size + n.size > bE)
    throw new g("context_replay_cache_full", "signed context replay cache is full", !0);
  return n;
}
function Ao(e, t = Date.now()) {
  $b(e, t);
}
async function Ls(e, t = Date.now()) {
  const n = [...e];
  await TE(() => {
    Bb(t, _o());
    const r = $b(n, t), i = /* @__PURE__ */ new Map();
    for (const o of r.keys()) i.set(o, en.get(o));
    for (const [o, s] of r) en.set(o, s);
    try {
      Uf(t, _o());
    } catch (o) {
      for (const [s, a] of i)
        a === void 0 ? en.delete(s) : en.set(s, a);
      throw o;
    }
    IE([...r]);
  });
}
async function OE(e, t) {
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
function RE(e) {
  if (!e.agent) throw new g("invalid_context", "agent delivery context is missing agent key");
  if (e.agent.publicKey.fingerprint && e.agent.publicKey.fingerprint !== e.agent.fingerprint)
    throw new g("invalid_context", "agent public key fingerprint mismatch");
  return { ...e.agent.publicKey, fingerprint: e.agent.fingerprint };
}
async function CE(e) {
  const t = e.map((n) => Ad(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(re(t))));
}
function Yh(e) {
  return re(e.display);
}
function Lf(e, t) {
  try {
    const n = Tm(e.context.release?.derivation), r = t.accounts[n.account], i = n.chain === "bitcoin" ? n.address_type : void 0, o = i === "p2pkh" ? r.bitcoin_p2pkh : i === "p2wpkh" ? r.bitcoin_p2wpkh : r[n.chain], s = e.signingContext.kind, a = i === "p2tr" ? e.scheme === "schnorr-secp256k1-bip341-keypath" && s === "bitcoin-taproot-keypath-v1" : e.scheme === "ecdsa-secp256k1-der" && s === (i === "p2pkh" ? "bitcoin-p2pkh-v1" : "bitcoin-p2wpkh-v1");
    if (n.chain === "bitcoin" ? !a : n.chain === "solana" ? e.scheme !== "ed25519" || s !== "solana-transaction-v1" : e.scheme !== "ecdsa-secp256k1-recoverable" || s !== "evm-transaction" && s !== "eip-712-typed-data") throw new Error("protected HD chain/scheme/context mismatch");
    const c = e.context.release?.signingKey;
    if (!c || typeof c != "object" || Array.isArray(c)) throw new Error("missing protected HD signing key binding");
    const d = c;
    if (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || d.public_key !== o || e.context.release?.publicKey !== o || typeof d.envelope_sha256 != "string" || !/^[0-9a-f]{64}$/.test(d.envelope_sha256) || d.envelope_sha256 !== sf(e.material.envelope)) throw new Error("protected HD signing identity mismatch");
    return {
      selection: n,
      publicKey: o,
      path: Is(n.chain, n.account, i),
      ...i && i !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: r.bitcoin_p2pkh, p2wpkh: r.bitcoin_p2wpkh, p2tr: r.bitcoin } } : {}
    };
  } catch {
    throw new g("invalid_sign_binding", "protected HD signing requires the exact signed selection/key/envelope binding");
  }
}
async function Ed(e, t) {
  if (e.context.kind !== "hd-seed") throw new Error("protected HD custody requires HD metadata");
  const n = await Mt(e.sealed, e.vmk, e.context);
  let r;
  try {
    return r = Rm(n), Oh(r, e.identity.selection, (i) => {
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
async function BE(e) {
  return Ed(e, (t) => e.payload.kind === "message" ? $c(t, e.payload.messageHex) : $s(t, e.payload.digest, e.request.scheme));
}
const Xh = "vault-standard-upgrade-key", $E = `avibe:vault:standard-upgrade-key:v1
`, Jh = "vault-standard-upgrade-key-verify", UE = "avibe:vault-standard-upgrade:key-proof:v1\0", wi = 131072, HE = 300 * 1e3, ru = /^[A-Za-z0-9_-]{1,80}$/, zs = /^[0-9a-f]{64}$/, LE = /^(02|03)[0-9a-f]{64}$/, zE = /^[0-9a-f]{64}$/, NE = /[\u0000-\u001f\u007f]/, ws = /^[A-Za-z_][A-Za-z0-9_]*$/, ME = /^hd:([0-9]|1[0-9]):(evm|btc:p2pkh|btc:p2wpkh|btc:p2tr|solana)$/;
let Te = null;
const Eo = /* @__PURE__ */ new Map();
let Yr = 0;
function ti(e) {
  if (!e.controller.signal.aborted) return;
  const t = e.controller.signal.reason;
  throw t instanceof g ? t : new g("authorization_cancelled", "upgrade key session cancelled", !0);
}
function Dt(e, t = "upgrade key session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new g("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    Te === e && (Te = null), Eo.get(e.id) === e && Eo.delete(e.id);
  }
}
function zf(e = "upgrade key session cancelled") {
  for (const t of [...Eo.values()])
    Dt(t, e);
}
kd((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    let n = !1;
    Te && (Te.unlockingWrapMeta === null || !Zr(Te.unlockingWrapMeta, e.wrapMeta)) && (n = !0, Dt(Te, "vault root changed"));
    for (const r of [...Eo.values()])
      (!r.authorized || !Zr(r.authorized.wrapMeta, e.wrapMeta)) && (n = !0, Dt(r, "vault root changed"));
    n && (Yr += 1);
    return;
  }
  Yr += 1;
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
function gs(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || NE.test(e)) && Q(`${t} must be a valid nonempty label`), e;
}
function Yt(e, t) {
  return (typeof e != "string" || !ru.test(e)) && Q(`${t} is not a valid ID`), e;
}
function Xt(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Q("noncanonical base64");
  const r = V(e);
  return (r.length < t || r.length > n || J(r) !== e) && Q("base64 length or padding is invalid"), r;
}
function iu(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function ms(e, t) {
  return (typeof e != "string" || !LE.test(e)) && Q(`${t} must be 66 lowercase hex compressed secp256k1`), be.utils.isValidPublicKey(Le(e)) || Q(`${t} is not a valid secp256k1 point`), e;
}
function Vc(e, t) {
  return (typeof e != "string" || !zE.test(e)) && Q(`${t} must be 64 lowercase hex ed25519`), gt.utils.isValidPublicKey(Le(e), !1) || Q(`${t} is not a valid ed25519 point`), e;
}
function Ub(e) {
  const t = gs(e, "expiresAt", 32), n = Date.parse(t);
  return (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(t) || !Number.isFinite(n) || new Date(n).toISOString() !== t) && Q("upgrade expiry must be an exact UTC millisecond date"), t;
}
function Vn(e, t) {
  const n = t.length;
  e.push(n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255);
  for (let r = 0; r < n; r += 1) e.push(t[r]);
}
function Hb(e) {
  const t = new TextEncoder(), n = [];
  return Vn(n, t.encode(e.ciphertext)), Vn(n, t.encode(e.nonce)), Vn(n, t.encode(e.wrap_meta)), G(se(new Uint8Array(n)));
}
function DE(e) {
  return e === "local:secp256k1:ecdsa" || e === "local:secp256k1:taproot" || e === "local:ed25519" || e === "hd:0:evm" || e === "hd:0:btc:p2pkh" || e === "hd:0:btc:p2wpkh" || e === "hd:0:btc:p2tr" || e === "hd:0:solana" ? !0 : !!/^hd:([1-9]|1[0-9]):(evm|btc:p2tr|solana)$/.exec(e);
}
function KE(e) {
  if (e.mode === "keypair-secp256k1") {
    const n = Kr(ms(e.expectedPublicKey, "context.expectedPublicKey"));
    return { eth: n.eth, btc_taproot: n.btc_taproot };
  }
  if (e.mode === "keypair-ed25519")
    return { solana: Uc(Vc(e.expectedPublicKey, "context.expectedPublicKey")) };
  (!e.expectedAccounts || e.expectedAccounts.length !== or) && Q("context.expectedAccounts must have 20 accounts");
  const t = wd(e.expectedAccounts[0]);
  return { eth: t.eth, btc_taproot: t.btc_taproot, solana: t.solana };
}
function Lb(e, t) {
  const n = bt(e);
  if (V(e.nonce).length !== 12)
    throw new g("upgrade_self_verify_failed", "staged envelope nonce must be 12 bytes");
  const i = V(e.ciphertext);
  if (i.length < 16)
    throw new g("upgrade_self_verify_failed", "staged envelope ciphertext is too short");
  const o = dn(t.name, n.recordMetadata);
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
  for (let a = 0; a < or; a += 1) {
    const c = s.accounts[a], d = t.expectedAccounts[a];
    if (c.evm !== d.evm || c.bitcoin !== d.bitcoin || c.bitcoin_p2pkh !== d.bitcoin_p2pkh || c.bitcoin_p2wpkh !== d.bitcoin_p2wpkh || c.solana !== d.solana)
      throw new g("upgrade_self_verify_failed", `staged envelope HD metadata disagrees at account ${a}`);
  }
  return n;
}
function ol(e) {
  ru.test(e.verifyChallengeId) || Q("invalid verifyChallengeId for proof message"), ru.test(e.secretId) || Q("invalid secretId for proof message"), ws.test(e.name) || Q("invalid secret name for proof message"), zs.test(e.proofNonceHex) || Q("invalid proofNonce for proof message"), zs.test(e.actualEnvelopeSha256Hex) || Q("invalid envelope digest for proof message"), DE(e.slot) || Q("invalid slot for proof message");
  const t = new TextEncoder(), n = t.encode(UE), r = Array.from(n);
  return Vn(r, t.encode(e.verifyChallengeId)), Vn(r, t.encode(e.secretId)), Vn(r, t.encode(e.name)), Vn(r, Le(e.proofNonceHex)), Vn(r, Le(e.actualEnvelopeSha256Hex)), Vn(r, t.encode(e.slot)), new Uint8Array(r);
}
function FE(e, t) {
  if (e === "keypair-secp256k1") return ["local:secp256k1:ecdsa", "local:secp256k1:taproot"];
  if (e === "keypair-ed25519") return ["local:ed25519"];
  const n = t ?? 1;
  (!Number.isInteger(n) || n < 1 || n > or) && Q("enabledAccountCount must be an integer between 1 and 20");
  const r = ["hd:0:evm", "hd:0:btc:p2pkh", "hd:0:btc:p2wpkh", "hd:0:btc:p2tr", "hd:0:solana"];
  if (n > 1) {
    const i = n - 1;
    r.push(`hd:${i}:evm`, `hd:${i}:btc:p2tr`, `hd:${i}:solana`);
  }
  return r;
}
function jE(e) {
  return $E + re(e);
}
function Nf(e) {
  return se(new TextEncoder().encode(jE(e)));
}
function et(e, t = Date.now(), n = 15e4) {
  const r = Date.parse(e) - t;
  if (Number.isFinite(r) || Q("invalid upgrade expiry"), r <= 0) throw new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (r > n) throw new g("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return r;
}
function zb(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > wi) && Q("upgrade key context exceeds its size bound"), jt(e);
    const i = nt(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== Xh) && Q("unsupported upgrade key context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Q("upgrade origin or RP does not match this sandbox");
    const o = Ub(i.expiresAt);
    Xt(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !zs.test(i.recipientPublicKeySha256)) && Q("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const s = i.target;
    (!s || typeof s != "object" || Array.isArray(s)) && Q("target must be an object");
    const a = s.mode;
    let c;
    if (a === "keypair-secp256k1") {
      const p = nt(s, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target"), h = Yt(p.secretId, "target.secretId"), w = gs(p.name, "target.name", 256);
      ws.test(w) || Q("target.name must be a valid vault secret name");
      const y = ms(p.expectedPublicKey, "target.expectedPublicKey"), m = Kr(y);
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
      const p = nt(s, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target"), h = Yt(p.secretId, "target.secretId"), w = gs(p.name, "target.name", 256);
      ws.test(w) || Q("target.name must be a valid vault secret name");
      const y = Vc(p.expectedPublicKey, "target.expectedPublicKey"), m = Uc(y);
      nt(p.addresses, ["solana"], "target.addresses").solana !== m && Q("target.addresses.solana disagrees with derived ed25519 address"), c = { secretId: h, name: w, mode: a, expectedPublicKey: y, addresses: { solana: m } };
    } else if (a === "hd-seed") {
      const p = nt(
        s,
        ["secretId", "name", "mode", "enabledAccountCount", "expectedAccount0", "account0Addresses"],
        "target"
      ), h = Yt(p.secretId, "target.secretId"), w = gs(p.name, "target.name", 256);
      ws.test(w) || Q("target.name must be a valid vault secret name"), (typeof p.enabledAccountCount != "number" || !Number.isInteger(p.enabledAccountCount) || p.enabledAccountCount < 1 || p.enabledAccountCount > or) && Q("target.enabledAccountCount must be an integer 1..20");
      const y = nt(p.expectedAccount0, ["evm", "bitcoin", "solana"], "target.expectedAccount0"), m = ms(y.evm, "target.expectedAccount0.evm"), v = ms(y.bitcoin, "target.expectedAccount0.bitcoin"), k = Vc(y.solana, "target.expectedAccount0.solana"), x = Kr(m).eth, A = Kr(v).btc_taproot;
      (!x || !A) && Q("derived account-0 addresses are incomplete");
      const $ = Uc(k), H = nt(p.account0Addresses, ["eth", "btc_taproot", "solana"], "target.account0Addresses");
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
      purpose: Xh,
      challengeId: Yt(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: c,
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: u
    };
    return new TextEncoder().encode(re(f)).length > wi && Q("upgrade key context exceeds its UTF-8 size bound"), et(f.expiresAt, n), f;
  } catch (r) {
    if (r instanceof g) throw r;
    Q("upgrade key context is not canonical JSON");
  }
}
function VE(e, t, n = Date.now()) {
  const r = nt(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = Yt(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new g("invalid_payload", "wrapMeta must be a non-empty string");
  const o = zb(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function WE(e) {
  const t = nt(e, ["upgradeSessionId", "requestId", "wrapMeta", "blindBox"], "payload"), n = Yt(t.upgradeSessionId, "upgradeSessionId"), r = Yt(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new g("invalid_payload", "wrapMeta must be a non-empty string");
  const i = nt(t.blindBox, ["scheme", "enc", "ct"], "blindBox");
  if (i.scheme !== vo)
    throw new g("invalid_payload", "blindBox has unsupported scheme");
  return Xt(i.enc, 32, 32), Xt(i.ct, 16, 1024), {
    upgradeSessionId: n,
    requestId: r,
    wrapMeta: t.wrapMeta,
    blindBox: { scheme: vo, enc: i.enc, ct: i.ct }
  };
}
function qE(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new g("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new g("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: Yt(t.upgradeSessionId, "upgradeSessionId") };
}
function Nb(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > wi) && Q("verify payload exceeds size bound"), jt(e);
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
    (u.v !== 1 || u.purpose !== Jh) && Q("unsupported verify context version or purpose"), (u.origin !== t.origin || u.rpId !== t.hostname) && Q("verify origin or RP does not match this sandbox");
    const f = Yt(u.verifyChallengeId, "context.verifyChallengeId"), p = Yt(u.secretId, "context.secretId"), h = gs(u.name, "context.name", 256);
    ws.test(h) || Q("context.name must be a valid vault secret name"), (typeof u.proofNonce != "string" || !zs.test(u.proofNonce)) && Q("context.proofNonce must be 64 lowercase hex characters"), (typeof u.stagedEnvelopeSha256 != "string" || !zs.test(u.stagedEnvelopeSha256)) && Q("context.stagedEnvelopeSha256 must be 64 lowercase hex characters");
    const w = Ub(u.expiresAt);
    if (et(w, n, 33e4), Hb(s) !== u.stagedEnvelopeSha256)
      throw new g("upgrade_self_verify_failed", "staged envelope digest does not match context");
    let m, v, k;
    c === "keypair-secp256k1" ? m = ms(u.expectedPublicKey, "context.expectedPublicKey") : c === "keypair-ed25519" ? m = Vc(u.expectedPublicKey, "context.expectedPublicKey") : ((typeof u.enabledAccountCount != "number" || !Number.isInteger(u.enabledAccountCount) || u.enabledAccountCount < 1 || u.enabledAccountCount > or) && Q("context.enabledAccountCount must be an integer 1..20"), k = u.enabledAccountCount, v = Bi({ kind: "hd-seed", profile: bo, accounts: u.expectedAccounts }).accounts);
    const x = FE(c, k), A = u.slots;
    (!Array.isArray(A) || A.length !== x.length || !x.every((H, L) => A[L] === H)) && Q("context.slots do not match the closed verification slot allowlist for this key");
    const $ = {
      v: 1,
      purpose: Jh,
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
    return Lb(s, $), {
      context: $,
      stagedEnvelope: s
    };
  } catch (r) {
    if (r instanceof g) throw r;
    Q("verify payload is not canonical JSON");
  }
}
function GE(e) {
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
function bs(e, t) {
  try {
    const n = nt(e, ["id", "rawId", "type", "response"], "assertion"), r = Xt(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== iu(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Q("assertion does not identify a frozen factor");
    const i = nt(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Xt(i.clientDataJSON, 1, wi), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== iu(Nf(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && Q("assertion client data does not bind this upgrade key context");
    const a = Xt(i.authenticatorData, 37, wi), c = se(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && Q("assertion RP or UP/UV flags are invalid"), Xt(i.signature, 1, wi), i.userHandle !== null && Xt(i.userHandle, 0, wi), et(t.expiresAt), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof g && n.code !== "standard_upgrade_context_invalid" ? n : new g("authorization_result_invalid", "invalid standard upgrade key assertion");
  }
}
async function ZE(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const c = await navigator.credentials.get({
      publicKey: GE(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!c) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: bs(zo(c), e) };
  }
  const r = n.credentialIds ?? [n.credentialId];
  if (r.some((c) => !e.factors.some((d) => d.credentialId === c)))
    throw new g("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = et(e.expiresAt), o = Math.min(12e4, Math.floor(i));
  if (o <= 0) throw new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const s = Xt(n.prfSalt, 16, 128), a = await Nc(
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
      assertion: bs(a.assertion, e),
      prfOutput: J(a.prfOutput),
      prfSalt: J(a.prfSalt)
    };
  } finally {
    a.prfOutput.fill(0), s.fill(0);
  }
}
function YE() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upgk_${iu(e)}`;
}
function Qs() {
  Yr += 1, Te && Dt(Te, "vault locked"), zf("vault locked");
}
async function XE(e = Date.now()) {
  const t = ++Yr;
  Te && Dt(Te, "upgrade key session superseded");
  const n = await jm();
  if (Yr !== t)
    throw n.destroy(), new g("upgrade_session_invalid", "sandbox upgrade key session was invalidated during initialization", !0);
  Te && Dt(Te, "upgrade key session superseded");
  const r = YE();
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
  if (t - Te.createdAt > HE)
    throw Yr += 1, Dt(Te, "upgrade key session expired"), new g("upgrade_session_expired", "sandbox upgrade key session expired", !0);
  return Te;
}
function JE(e, t = Date.now()) {
  return ea(e, t).controller.signal;
}
async function QE(e, t, n, r = Date.now()) {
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
function eI(e, t, n, r = Date.now()) {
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
async function tI(e) {
  const t = ea(e.upgradeSessionId, e.now);
  Te = null, Eo.set(t.id, t);
  try {
    ti(t);
    const n = t.authorized;
    if (!n)
      throw new g("upgrade_session_unauthorized", "sandbox upgrade key session has not been authorized");
    if (!Zr(e.wrapMeta, n.wrapMeta))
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
        ), ti(t), i.length !== 32 || !be.utils.isValidSecretKey(i))
          throw new g("upgrade_self_verify_failed", "reboxed secp256k1 key material is invalid");
        const l = G(be.getPublicKey(i, !0));
        if (l !== r.expectedPublicKey)
          throw new g("upgrade_self_verify_failed", "reboxed secp256k1 public key mismatch");
        const u = { name: r.name, kind: "keypair", publicKey: l }, f = await xi(i, e.vmk, u);
        ti(t);
        const p = ki(f, e.wrapMeta, u);
        return { name: r.name, mode: r.mode, envelope: p };
      }
      if (r.mode === "keypair-ed25519") {
        if (i = await t.keypair.openKeypairRaw(
          e.blindBox,
          e.requestId,
          r.name,
          "ed25519",
          r.expectedPublicKey
        ), ti(t), i.length !== 32)
          throw new g("upgrade_self_verify_failed", "reboxed ed25519 key material has invalid length");
        const l = G(gt.getPublicKey(i));
        if (l !== r.expectedPublicKey)
          throw new g("upgrade_self_verify_failed", "reboxed ed25519 public key mismatch");
        const u = { name: r.name, kind: "keypair", publicKey: l, curve: "ed25519" }, f = await xi(i, e.vmk, u);
        ti(t);
        const p = ki(f, e.wrapMeta, u);
        return { name: r.name, mode: r.mode, envelope: p };
      }
      if (i = await t.keypair.openHdSeedRaw(
        e.blindBox,
        e.requestId,
        r.name,
        r.expectedAccount0
      ), ti(t), i.length !== 64)
        throw new g("upgrade_self_verify_failed", "reboxed HD seed has invalid length");
      const s = Ps(i);
      if (s[0].evm !== r.expectedAccount0.evm || s[0].bitcoin !== r.expectedAccount0.bitcoin || s[0].solana !== r.expectedAccount0.solana)
        throw new g("upgrade_self_verify_failed", "reboxed HD seed account-0 public keys mismatch");
      o = O_(i);
      const a = {
        name: r.name,
        kind: "hd-seed",
        hd: { kind: "hd-seed", profile: bo, accounts: s }
      }, c = await xi(o, e.vmk, a);
      ti(t);
      const d = ki(c, e.wrapMeta, a);
      return { name: r.name, mode: r.mode, envelope: d };
    } finally {
      i?.fill(0), o?.fill(0);
    }
  } finally {
    Dt(t, "upgrade key session completed");
  }
}
function Mb(e) {
  if (e === void 0) {
    Yr += 1, Te && Dt(Te, "upgrade key session cancelled"), zf("upgrade key session cancelled");
    return;
  }
  const t = Te && Te.id === e ? Te : null, n = Eo.get(e) ?? null;
  !t && !n || (Yr += 1, t && Dt(t, "upgrade key session cancelled"), n && n !== t && Dt(n, "upgrade key session cancelled"));
}
function nI(e) {
  const t = ME.exec(e);
  t || Q(`invalid HD verification slot: ${e}`);
  const n = Number(t[1]), r = t[2];
  return r === "evm" ? { derivation: { chain: "evm", account: n }, scheme: "ecdsa-secp256k1-recoverable" } : r === "solana" ? { derivation: { chain: "solana", account: n }, scheme: "ed25519" } : r === "btc:p2pkh" ? { derivation: { chain: "bitcoin", account: n, address_type: "p2pkh" }, scheme: "ecdsa-secp256k1-der" } : r === "btc:p2wpkh" ? { derivation: { chain: "bitcoin", account: n, address_type: "p2wpkh" }, scheme: "ecdsa-secp256k1-der" } : { derivation: { chain: "bitcoin", account: n, address_type: "p2tr" }, scheme: "schnorr-secp256k1-bip341-keypath" };
}
async function rI(e) {
  const { context: t, stagedEnvelope: n, vmk: r, activeWrapMeta: i } = e, o = Hb(n);
  if (o !== t.stagedEnvelopeSha256)
    throw new g("upgrade_self_verify_failed", "staged envelope digest mismatch");
  const s = Lb(n, t);
  if (!Zr(s.vmkWrapMeta, i))
    throw new g("upgrade_root_mismatch", "staged envelope root disagrees with freshly unlocked Passkey root");
  const a = dn(t.name, s.recordMetadata);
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
        const m = ol({
          verifyChallengeId: t.verifyChallengeId,
          secretId: t.secretId,
          name: t.name,
          proofNonceHex: t.proofNonce,
          actualEnvelopeSha256Hex: o,
          slot: y
        }), v = G(se(m)), k = y === "local:secp256k1:ecdsa" ? "ecdsa-secp256k1-recoverable" : "schnorr-secp256k1-bip341-keypath";
        w[y] = $s(p, v, k);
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
        const m = ol({
          verifyChallengeId: t.verifyChallengeId,
          secretId: t.secretId,
          name: t.name,
          proofNonceHex: t.proofNonce,
          actualEnvelopeSha256Hex: o,
          slot: y
        });
        w[y] = $c(p, G(m));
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
    u = Rm(l);
    const p = Ps(u);
    for (let h = 0; h < or; h += 1) {
      const w = p[h], y = d.accounts[h], m = c[h];
      if (w.evm !== y.evm || w.bitcoin !== y.bitcoin || w.bitcoin_p2pkh !== y.bitcoin_p2pkh || w.bitcoin_p2wpkh !== y.bitcoin_p2wpkh || w.solana !== y.solana || w.evm !== m.evm || w.bitcoin !== m.bitcoin || w.bitcoin_p2pkh !== m.bitcoin_p2pkh || w.bitcoin_p2wpkh !== m.bitcoin_p2wpkh || w.solana !== m.solana)
        throw new g("upgrade_self_verify_failed", `reopened HD seed disagrees at account ${h}`);
    }
  } finally {
    l.fill(0), u?.fill(0);
  }
  sf(n);
  const f = {};
  for (const p of t.slots) {
    const { derivation: h, scheme: w } = nI(p), y = d.accounts[h.account], m = h.chain === "bitcoin" ? h.address_type : void 0, v = m === "p2pkh" ? y.bitcoin_p2pkh : m === "p2wpkh" ? y.bitcoin_p2wpkh : y[h.chain], k = {
      selection: h,
      publicKey: v,
      path: Is(h.chain, h.account, m),
      ...m && m !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: y.bitcoin_p2pkh, p2wpkh: y.bitcoin_p2wpkh, p2tr: y.bitcoin } } : {}
    }, x = ol({
      verifyChallengeId: t.verifyChallengeId,
      secretId: t.secretId,
      name: t.name,
      proofNonceHex: t.proofNonce,
      actualEnvelopeSha256Hex: o,
      slot: p
    });
    f[p] = await Ed(
      { sealed: s.sealed, vmk: r, context: a, identity: k },
      (A) => w === "ed25519" ? $c(A, G(x)) : $s(A, G(se(x)), w)
    );
  }
  return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: f };
}
function iI(e) {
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
function oI(e) {
  return {
    name: e.name,
    mode: e.mode,
    ...e.enabledAccountCount !== void 0 ? { enabledAccountCount: e.enabledAccountCount } : {},
    addresses: KE(e)
  };
}
function Db(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgradeKey: iI(e),
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function Kb(e, t = {}) {
  return {
    title: "standardUpgradeKey.verifyTitle",
    subtitle: "standardUpgradeKey.verifySubtitle",
    confirmLabel: "standardUpgradeKey.verifyConfirm",
    standardUpgradeKey: oI(e),
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function sl(e, t, n) {
  const r = document.createElement("div");
  r.className = "compact-address-row";
  const i = document.createElement("span");
  i.className = "compact-address-label", Ie(i, t);
  const o = document.createElement("span");
  o.className = "compact-address-value", Ie(o, n), r.append(i, o), e.append(r);
}
function sI(e, t) {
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
  s.className = "compact-address-list", t.addresses.eth && sl(s, "ETH", t.addresses.eth), t.addresses.btc_taproot && sl(s, "BTC", t.addresses.btc_taproot), t.addresses.solana && sl(s, "SOL", t.addresses.solana), n.append(s), e.append(n);
}
function Fb(e, t = {}) {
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
function jb(e, t = {}) {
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
function Vb(e, t = {}) {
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
function aI() {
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
function cI(e, t) {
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
function dI(e) {
  Mf = e;
}
function dt() {
  return Date.now() < Df;
}
function lI() {
  Df = Date.now() + 150, Mf?.("ui.show");
}
function uI() {
  Df = 0, Mf?.("ui.hide");
}
function fI() {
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
function Wb(e) {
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
function Io(e, t, n) {
  const r = fI();
  return document.body.classList.add("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm"), lI(), r.card.classList.remove("confirm-card"), r.card.classList.remove("compact-card"), ne(r.title, e), ne(r.subtitle, t), n ? ne(r.body, n) : Ie(r.body, ""), Wb(r.card), r;
}
function Id() {
  document.body.classList.remove("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm");
  const e = document.getElementById("page")?.querySelector(".card");
  e && (e.classList.remove("confirm-card"), e.classList.remove("compact-card"), Wb(e)), uI();
}
function de(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic"), (e.querySelector(".card-scroll") ?? e).append(t);
}
function Qh(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic");
  const n = e.querySelector(".card-footer");
  if (!n) throw new Error("sandbox confirmation footer is unavailable");
  n.append(t);
}
function pI(e) {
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
function qb(e) {
  const t = document.createElement("div");
  t.className = "confirmation-details";
  for (const n of e.rows) {
    const r = document.createElement("div");
    r.className = "detail-row";
    const i = document.createElement("span");
    i.className = "detail-label", ne(i, n.label), r.append(i, pI(n)), t.append(r);
  }
  return t;
}
function hI(e, t, n) {
  if (Ie(e, ""), e.append(qb(t)), n) {
    const r = document.createElement("p");
    r.className = "confirmation-note", ne(r, n), e.append(r);
  }
}
function Ht(e) {
  const t = document.createElement("button");
  return t.type = "button", t.className = "action dynamic", ne(t, e), t;
}
function Wc(e = He("")) {
  const t = document.createElement("p");
  return t.className = "setup-status dynamic", ne(t, e), t;
}
let za = null;
const ou = /* @__PURE__ */ new Set();
function yI(e) {
  return ou.add(e), () => ou.delete(e);
}
function Gb() {
  return new Error("operation-superseded");
}
function wI(e) {
  const t = e.reason;
  return t instanceof Error ? t : Gb();
}
function ft(e, t = {}) {
  for (const r of ou) r(t);
  za?.abort(Gb());
  const n = new AbortController();
  return za = n, Promise.resolve().then(() => e(n.signal)).finally(() => {
    za === n && (za = null);
  });
}
function je(e, t, n, r) {
  const i = Io(e.title, e.subtitle, e.review ? void 0 : e.body);
  document.body.classList.add("confirming"), i.card.classList.add("confirm-card"), e.compact && (document.body.classList.add("compact-confirm"), i.card.classList.add("compact-card")), e.standardReveal ? gE(i.body, e.standardReveal) : e.standardUpgrade ? mE(i.body, e.standardUpgrade) : e.standardUpgradeKey ? sI(i.body, e.standardUpgradeKey) : e.passkeyRotate ? cI(i.body, e.passkeyRotate) : e.policyDowngrade ? cE(i.body, e.policyDowngrade) : e.review ? hE(i.body, e.review, {
    session: e.reviewSession,
    rows: e.details && qb(e.details)
  }) : e.details && hI(i.body, e.details, e.body);
  const o = Ht(e.confirmLabel), s = e.hideCancel ? null : Ht("common.cancel");
  return s && (s.classList.add("secondary"), Qh(i.card, s)), Qh(i.card, o), o.disabled = !0, new Promise((a, c) => {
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
      h(() => c(wI(t)));
    }, p = (w) => {
      w.key === "Escape" && h(() => c(new Error("operation-cancelled")));
    }, h = (w) => {
      d || (d = !0, clearTimeout(u), l?.dispose(), t.removeEventListener("abort", f), e.hideCancel && typeof window < "u" && typeof window.removeEventListener == "function" && window.removeEventListener("keydown", p), Id(), w());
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
function qc(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function gI(e) {
  return new Promise((t, n) => {
    const r = () => n(qc(e));
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function ey(e) {
  if (e?.aborted) throw qc(e);
}
async function Zb(e) {
  const t = kf(e.wrapMeta), n = Nr(t.wrapMeta);
  let r;
  try {
    const i = await Promise.race([
      So(n, e.currentRpId, e.abortSignal, e.preferredCredentialId).then(
        (o) => {
          if (e.abortSignal?.aborted)
            throw o.prfOutput.fill(0), qc(e.abortSignal);
          return o;
        },
        (o) => {
          throw e.abortSignal?.aborted ? qc(e.abortSignal) : o;
        }
      ),
      ...e.abortSignal ? [gI(e.abortSignal)] : []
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
  const t = kf(e.wrapMeta);
  let n;
  try {
    ey(e.abortSignal);
    const r = await Nm(t.wrapMeta, {
      kind: "passkey",
      prfOutput: e.assertion.prfOutput,
      prfSalt: e.assertion.prfSalt,
      ...e.assertion.credentialId ? { credentialId: e.assertion.credentialId } : {},
      ...e.assertion.uv !== void 0 ? { uv: e.assertion.uv } : {},
      ...e.assertion.authFlags ? { authFlags: e.assertion.authFlags } : {}
    });
    n = r.vmk, ey(e.abortSignal);
    const i = db({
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
      ...r.credentialId ? { credentialId: r.credentialId } : {},
      otherCopyCorrupt: r.otherCopyCorrupt
    };
  } finally {
    e.assertion.prfOutput.fill(0), n?.fill(0);
  }
}
function mI(e) {
  if (typeof e != "object" || e === null)
    throw new g("invalid_payload", "request payload must be an object");
  return e;
}
function bI(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new g("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function ty(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new g("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function vI(e) {
  const t = mI(e), n = t.kind === "keypair" ? "keypair" : t.kind === "static" ? "static" : null;
  if (!n) throw new g("invalid_payload", "kind must be static or keypair");
  const r = ty(t.name, "name");
  if (t.rootMetadata !== void 0) throw new g("invalid_payload", "seal cannot set vault root metadata");
  const i = bI(t.wrapMeta, "wrapMeta");
  if (n === "static") {
    if (t.curve !== void 0) throw new g("invalid_payload", "static seal cannot carry a curve");
    if (t.inputMode !== "parent-value")
      throw new g("invalid_payload", "static seal inputMode must be parent-value");
    return {
      name: r,
      kind: "static",
      inputMode: "parent-value",
      value: ty(t.value, "value"),
      wrapMeta: i
    };
  }
  if (t.inputMode !== void 0)
    throw new g("invalid_payload", "keypair seal is generate-only and does not accept inputMode");
  if (t.value !== void 0)
    throw new g("invalid_payload", "keypair seal cannot accept parent-provided private key material");
  let o;
  try {
    o = sr(t.curve);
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
const xI = "1.2.3";
let Vt = class su extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof su ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof su && n.cause.docsPath || n.docsPath, o = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...i ? [`Docs: https://abitype.dev${i}`] : [],
      ...r ? [`Details: ${r}`] : [],
      `Version: abitype@${xI}`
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
function ar(e, t) {
  return e.exec(t)?.groups;
}
const Yb = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, Xb = /^u?int(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/, Jb = /^\(.+?\).*?$/, ny = /^tuple(?<array>(\[(\d*)\])*)$/;
function au(e) {
  let t = e.type;
  if (ny.test(e.type) && "components" in e) {
    t = "(";
    const n = e.components.length;
    for (let i = 0; i < n; i++) {
      const o = e.components[i];
      t += au(o), i < n - 1 && (t += ", ");
    }
    const r = ar(ny, e.type);
    return t += `)${r?.array || ""}`, au({
      ...e,
      type: t
    });
  }
  return "indexed" in e && e.indexed && (t = `${t} indexed`), e.name ? `${t} ${e.name}` : t;
}
function Go(e) {
  let t = "";
  const n = e.length;
  for (let r = 0; r < n; r++) {
    const i = e[r];
    t += au(i), r !== n - 1 && (t += ", ");
  }
  return t;
}
function kI(e) {
  return e.type === "function" ? `function ${e.name}(${Go(e.inputs)})${e.stateMutability && e.stateMutability !== "nonpayable" ? ` ${e.stateMutability}` : ""}${e.outputs?.length ? ` returns (${Go(e.outputs)})` : ""}` : e.type === "event" ? `event ${e.name}(${Go(e.inputs)})` : e.type === "error" ? `error ${e.name}(${Go(e.inputs)})` : e.type === "constructor" ? `constructor(${Go(e.inputs)})${e.stateMutability === "payable" ? " payable" : ""}` : e.type === "fallback" ? `fallback() external${e.stateMutability === "payable" ? " payable" : ""}` : "receive() external payable";
}
const Qb = /^error (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function SI(e) {
  return Qb.test(e);
}
function _I(e) {
  return ar(Qb, e);
}
const e0 = /^event (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function AI(e) {
  return e0.test(e);
}
function EI(e) {
  return ar(e0, e);
}
const t0 = /^function (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)(?: (?<scope>external|public{1}))?(?: (?<stateMutability>pure|view|nonpayable|payable{1}))?(?: returns\s?\((?<returns>.*?)\))?$/;
function II(e) {
  return t0.test(e);
}
function PI(e) {
  return ar(t0, e);
}
const n0 = /^struct (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*) \{(?<properties>.*?)\}$/;
function r0(e) {
  return n0.test(e);
}
function TI(e) {
  return ar(n0, e);
}
const i0 = /^constructor\((?<parameters>.*?)\)(?:\s(?<stateMutability>payable{1}))?$/;
function OI(e) {
  return i0.test(e);
}
function RI(e) {
  return ar(i0, e);
}
const o0 = /^fallback\(\) external(?:\s(?<stateMutability>payable{1}))?$/;
function CI(e) {
  return o0.test(e);
}
function BI(e) {
  return ar(o0, e);
}
const $I = /^receive\(\) external payable$/;
function UI(e) {
  return $I.test(e);
}
const HI = /* @__PURE__ */ new Set(["indexed"]), cu = /* @__PURE__ */ new Set([
  "calldata",
  "memory",
  "storage"
]);
class LI extends Vt {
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
class zI extends Vt {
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
class NI extends Vt {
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
class MI extends Vt {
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
class DI extends Vt {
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
class KI extends Vt {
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
class FI extends Vt {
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
class Mo extends Vt {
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
class jI extends Vt {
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
class VI extends Vt {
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
class WI extends Vt {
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
class qI extends Vt {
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
function GI(e, t, n) {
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
const al = /* @__PURE__ */ new Map([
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
function ZI(e, t = {}) {
  if (II(e))
    return YI(e, t);
  if (AI(e))
    return XI(e, t);
  if (SI(e))
    return JI(e, t);
  if (OI(e))
    return QI(e, t);
  if (CI(e))
    return e5(e);
  if (UI(e))
    return {
      type: "receive",
      stateMutability: "payable"
    };
  throw new jI({ signature: e });
}
function YI(e, t = {}) {
  const n = PI(e);
  if (!n)
    throw new Mo({ signature: e, type: "function" });
  const r = Jt(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(Oi(r[a], {
      modifiers: cu,
      structs: t,
      type: "function"
    }));
  const s = [];
  if (n.returns) {
    const a = Jt(n.returns), c = a.length;
    for (let d = 0; d < c; d++)
      s.push(Oi(a[d], {
        modifiers: cu,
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
function XI(e, t = {}) {
  const n = EI(e);
  if (!n)
    throw new Mo({ signature: e, type: "event" });
  const r = Jt(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(Oi(r[s], {
      modifiers: HI,
      structs: t,
      type: "event"
    }));
  return { name: n.name, type: "event", inputs: i };
}
function JI(e, t = {}) {
  const n = _I(e);
  if (!n)
    throw new Mo({ signature: e, type: "error" });
  const r = Jt(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(Oi(r[s], { structs: t, type: "error" }));
  return { name: n.name, type: "error", inputs: i };
}
function QI(e, t = {}) {
  const n = RI(e);
  if (!n)
    throw new Mo({ signature: e, type: "constructor" });
  const r = Jt(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(Oi(r[s], { structs: t, type: "constructor" }));
  return {
    type: "constructor",
    stateMutability: n.stateMutability ?? "nonpayable",
    inputs: i
  };
}
function e5(e) {
  const t = BI(e);
  if (!t)
    throw new Mo({ signature: e, type: "fallback" });
  return {
    type: "fallback",
    stateMutability: t.stateMutability ?? "nonpayable"
  };
}
const t5 = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*(?:\spayable)?)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, n5 = /^\((?<type>.+?)\)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, r5 = /^u?int$/;
function Oi(e, t) {
  const n = GI(e, t?.type, t?.structs);
  if (al.has(n))
    return al.get(n);
  const r = Jb.test(e), i = ar(r ? n5 : t5, e);
  if (!i)
    throw new NI({ param: e });
  if (i.name && o5(i.name))
    throw new MI({ param: e, name: i.name });
  const o = i.name ? { name: i.name } : {}, s = i.modifier === "indexed" ? { indexed: !0 } : {}, a = t?.structs ?? {};
  let c, d = {};
  if (r) {
    c = "tuple";
    const u = Jt(i.type), f = [], p = u.length;
    for (let h = 0; h < p; h++)
      f.push(Oi(u[h], { structs: a }));
    d = { components: f };
  } else if (i.type in a)
    c = "tuple", d = { components: a[i.type] };
  else if (r5.test(i.type))
    c = `${i.type}256`;
  else if (i.type === "address payable")
    c = "address";
  else if (c = i.type, t?.type !== "struct" && !s0(c))
    throw new zI({ type: c });
  if (i.modifier) {
    if (!t?.modifiers?.has?.(i.modifier))
      throw new DI({
        param: e,
        type: t?.type,
        modifier: i.modifier
      });
    if (cu.has(i.modifier) && !s5(c, !!i.array))
      throw new KI({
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
  return al.set(n, l), l;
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
    throw new qI({ current: n, depth: r });
  return t.push(n.trim()), t;
}
function s0(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || Yb.test(e) || Xb.test(e);
}
const i5 = /^(?:after|alias|anonymous|apply|auto|byte|calldata|case|catch|constant|copyof|default|defined|error|event|external|false|final|function|immutable|implements|in|indexed|inline|internal|let|mapping|match|memory|mutable|null|of|override|partial|private|promise|public|pure|reference|relocatable|return|returns|sizeof|static|storage|struct|super|supports|switch|this|true|try|typedef|typeof|var|view|virtual)$/;
function o5(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || e === "tuple" || Yb.test(e) || Xb.test(e) || i5.test(e);
}
function s5(e, t) {
  return t || e === "bytes" || e === "string" || e === "tuple";
}
function a5(e) {
  const t = {}, n = e.length;
  for (let s = 0; s < n; s++) {
    const a = e[s];
    if (!r0(a))
      continue;
    const c = TI(a);
    if (!c)
      throw new Mo({ signature: a, type: "struct" });
    const d = c.properties.split(";"), l = [], u = d.length;
    for (let f = 0; f < u; f++) {
      const h = d[f].trim();
      if (!h)
        continue;
      const w = Oi(h, {
        type: "struct"
      });
      l.push(w);
    }
    if (!l.length)
      throw new VI({ signature: a });
    t[c.name] = l;
  }
  const r = {}, i = Object.entries(t), o = i.length;
  for (let s = 0; s < o; s++) {
    const [a, c] = i[s];
    r[a] = a0(c, t);
  }
  return r;
}
const c5 = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*)(?<array>(?:\[\d*?\])+?)?$/;
function a0(e = [], t = {}, n = /* @__PURE__ */ new Set()) {
  const r = [], i = e.length;
  for (let o = 0; o < i; o++) {
    const s = e[o];
    if (Jb.test(s.type))
      r.push(s);
    else {
      const c = ar(c5, s.type);
      if (!c?.type)
        throw new FI({ abiParameter: s });
      const { array: d, type: l } = c;
      if (l in t) {
        if (n.has(l))
          throw new WI({ type: l });
        r.push({
          ...s,
          type: `tuple${d ?? ""}`,
          components: a0(t[l], t, /* @__PURE__ */ new Set([...n, l]))
        });
      } else if (s0(l))
        r.push(s);
      else
        throw new LI({ type: l });
    }
  }
  return r;
}
function d5(e) {
  const t = a5(e), n = [], r = e.length;
  for (let i = 0; i < r; i++) {
    const o = e[i];
    r0(o) || n.push(ZI(o, t));
  }
  return n;
}
function c0(e, { includeName: t = !1 } = {}) {
  return e ? e.map((n) => l5(n, { includeName: t })).join(t ? ", " : ",") : "";
}
function l5(e, { includeName: t }) {
  return e.type.startsWith("tuple") ? `(${c0(e.components, { includeName: t })})${e.type.slice(5)}` : e.type + (t && e.name ? ` ${e.name}` : "");
}
function na(e, { strict: t = !0 } = {}) {
  return !e || typeof e != "string" ? !1 : t ? /^0x[0-9a-fA-F]*$/.test(e) : e.startsWith("0x");
}
function qe(e) {
  return na(e, { strict: !1 }) ? Math.ceil((e.length - 2) / 2) : e.length;
}
const d0 = "2.54.6";
let cl = {
  getDocsUrl: ({ docsBaseUrl: e, docsPath: t = "", docsSlug: n }) => t ? `${e ?? "https://viem.sh"}${t}${n ? `#${n}` : ""}` : void 0,
  version: `viem@${d0}`
};
class ce extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof ce ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof ce && n.cause.docsPath || n.docsPath, o = cl.getDocsUrl?.({ ...n, docsPath: i }), s = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...o ? [`Docs: ${o}`] : [],
      ...r ? [`Details: ${r}`] : [],
      ...cl.version ? [`Version: ${cl.version}`] : []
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
    }), this.details = r, this.docsPath = i, this.metaMessages = n.metaMessages, this.name = n.name ?? this.name, this.shortMessage = t, this.version = d0;
  }
  walk(t) {
    return l0(this, t);
  }
}
function l0(e, t) {
  return t?.(e) ? e : e && typeof e == "object" && "cause" in e && e.cause !== void 0 ? l0(e.cause, t) : t ? null : e;
}
class u5 extends ce {
  constructor({ data: t, params: n, size: r }) {
    super([`Data size of ${r} bytes is too small for given parameters.`].join(`
`), {
      metaMessages: [
        `Params: (${c0(n, { includeName: !0 })})`,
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
class f5 extends ce {
  constructor({ cause: t } = {}) {
    super('Cannot decode zero data ("0x") with ABI parameters.', {
      name: "AbiDecodingZeroDataError",
      cause: t
    });
  }
}
class p5 extends ce {
  constructor({ expectedLength: t, givenLength: n, type: r }) {
    super([
      `ABI encoding array length mismatch for type ${r}.`,
      `Expected length: ${t}`,
      `Given length: ${n}`
    ].join(`
`), { name: "AbiEncodingArrayLengthMismatchError" });
  }
}
class h5 extends ce {
  constructor({ expectedSize: t, value: n }) {
    super(`Size of bytes "${n}" (bytes${qe(n)}) does not match expected size (bytes${t}).`, { name: "AbiEncodingBytesSizeMismatchError" });
  }
}
class y5 extends ce {
  constructor({ expectedLength: t, givenLength: n }) {
    super([
      "ABI encoding params/values length mismatch.",
      `Expected length (params): ${t}`,
      `Given length (values): ${n}`
    ].join(`
`), { name: "AbiEncodingLengthMismatchError" });
  }
}
class w5 extends ce {
  constructor({ expectedSize: t, givenSize: n }) {
    super(`Expected bytes${t}, got bytes${n}.`, {
      name: "BytesSizeMismatchError"
    });
  }
}
class g5 extends ce {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid encoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiEncodingType" });
  }
}
class m5 extends ce {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid decoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiDecodingType" });
  }
}
class b5 extends ce {
  constructor(t) {
    super([`Value "${t}" is not a valid array.`].join(`
`), {
      name: "InvalidArrayError"
    });
  }
}
class u0 extends ce {
  constructor({ offset: t, position: n, size: r }) {
    super(`Slice ${n === "start" ? "starting" : "ending"} at offset "${t}" is out-of-bounds (size: ${r}).`, { name: "SliceOffsetOutOfBoundsError" });
  }
}
class f0 extends ce {
  constructor({ size: t, targetSize: n, type: r }) {
    super(`${r.charAt(0).toUpperCase()}${r.slice(1).toLowerCase()} size (${t}) exceeds padding size (${n}).`, { name: "SizeExceedsPaddingSizeError" });
  }
}
function Do(e, { dir: t, size: n = 32 } = {}) {
  return typeof e == "string" ? Fr(e, { dir: t, size: n }) : v5(e, { dir: t, size: n });
}
function Fr(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  const r = e.replace("0x", "");
  if (r.length > n * 2)
    throw new f0({
      size: Math.ceil(r.length / 2),
      targetSize: n,
      type: "hex"
    });
  return `0x${r[t === "right" ? "padEnd" : "padStart"](n * 2, "0")}`;
}
function v5(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  if (e.length > n)
    throw new f0({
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
class x5 extends ce {
  constructor(t) {
    super(`Bytes value "${t}" is not a valid boolean. The bytes array must contain a single byte of either a 0 or 1 value.`, {
      name: "InvalidBytesBooleanError"
    });
  }
}
class k5 extends ce {
  constructor({ givenSize: t, maxSize: n }) {
    super(`Size cannot exceed ${n} bytes. Given size: ${t} bytes.`, { name: "SizeOverflowError" });
  }
}
function Ns(e, { dir: t = "left" } = {}) {
  let n = typeof e == "string" ? e.replace("0x", "") : e, r = 0;
  for (let i = 0; i < n.length - 1 && n[t === "left" ? i : n.length - i - 1].toString() === "0"; i++)
    r++;
  return n = t === "left" ? n.slice(r) : n.slice(0, n.length - r), typeof e == "string" ? (n.length === 1 && t === "right" && (n = `${n}0`), `0x${n.length % 2 === 1 ? `0${n}` : n}`) : n;
}
function Bn(e, { size: t }) {
  if (qe(e) > t)
    throw new k5({
      givenSize: qe(e),
      maxSize: t
    });
}
function p0(e, t = {}) {
  const { signed: n } = t;
  t.size && Bn(e, { size: t.size });
  const r = BigInt(e);
  if (!n)
    return r;
  const i = (e.length - 2) / 2, o = (1n << BigInt(i) * 8n - 1n) - 1n;
  return r <= o ? r : r - BigInt(`0x${"f".padStart(i * 2, "f")}`) - 1n;
}
function Ff(e, t = {}) {
  const n = p0(e, t), r = Number(n);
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
const S5 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function Ms(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? ae(e, t) : typeof e == "string" ? y0(e, t) : typeof e == "boolean" ? h0(e, t) : Et(e, t);
}
function h0(e, t = {}) {
  const n = `0x${Number(e)}`;
  return typeof t.size == "number" ? (Bn(n, { size: t.size }), Do(n, { size: t.size })) : n;
}
function Et(e, t = {}) {
  let n = "";
  for (let i = 0; i < e.length; i++)
    n += S5[e[i]];
  const r = `0x${n}`;
  return typeof t.size == "number" ? (Bn(r, { size: t.size }), Do(r, { dir: "right", size: t.size })) : r;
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
  return r ? Do(a, { size: r }) : a;
}
const _5 = /* @__PURE__ */ new TextEncoder();
function y0(e, t = {}) {
  const n = _5.encode(e);
  return Et(n, t);
}
const A5 = /* @__PURE__ */ new TextEncoder();
function jf(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? I5(e, t) : typeof e == "boolean" ? E5(e, t) : na(e) ? Xr(e, t) : w0(e, t);
}
function E5(e, t = {}) {
  const n = new Uint8Array(1);
  return n[0] = Number(e), typeof t.size == "number" ? (Bn(n, { size: t.size }), Do(n, { size: t.size })) : n;
}
const Mn = {
  zero: 48,
  nine: 57,
  A: 65,
  F: 70,
  a: 97,
  f: 102
};
function ry(e) {
  if (e >= Mn.zero && e <= Mn.nine)
    return e - Mn.zero;
  if (e >= Mn.A && e <= Mn.F)
    return e - (Mn.A - 10);
  if (e >= Mn.a && e <= Mn.f)
    return e - (Mn.a - 10);
}
function Xr(e, t = {}) {
  let n = e;
  t.size && (Bn(n, { size: t.size }), n = Do(n, { dir: "right", size: t.size }));
  let r = n.slice(2);
  r.length % 2 && (r = `0${r}`);
  const i = r.length / 2, o = new Uint8Array(i);
  for (let s = 0, a = 0; s < i; s++) {
    const c = ry(r.charCodeAt(a++)), d = ry(r.charCodeAt(a++));
    if (c === void 0 || d === void 0)
      throw new ce(`Invalid byte sequence ("${r[a - 2]}${r[a - 1]}" in "${r}").`);
    o[s] = c * 16 + d;
  }
  return o;
}
function I5(e, t) {
  const n = ae(e, t);
  return Xr(n);
}
function w0(e, t = {}) {
  const n = A5.encode(e);
  return typeof t.size == "number" ? (Bn(n, { size: t.size }), Do(n, { dir: "right", size: t.size })) : n;
}
const Na = /* @__PURE__ */ BigInt(2 ** 32 - 1), iy = /* @__PURE__ */ BigInt(32);
function P5(e, t = !1) {
  return t ? { h: Number(e & Na), l: Number(e >> iy & Na) } : { h: Number(e >> iy & Na) | 0, l: Number(e & Na) | 0 };
}
function T5(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = P5(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const O5 = (e, t, n) => e << n | t >>> 32 - n, R5 = (e, t, n) => t << n | e >>> 32 - n, C5 = (e, t, n) => t << n - 32 | e >>> 64 - n, B5 = (e, t, n) => e << n - 32 | t >>> 64 - n;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function $5(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function oy(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function Ds(e, ...t) {
  if (!$5(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Gc(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function g0(e, t) {
  Ds(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function U5(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function Ks(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function dl(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function hn(e, t) {
  return e << 32 - t | e >>> t;
}
const H5 = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function L5(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function z5(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = L5(e[t]);
  return e;
}
const sy = H5 ? (e) => e : z5;
function N5(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Vf(e) {
  return typeof e == "string" && (e = N5(e)), Ds(e), e;
}
class m0 {
}
function b0(e) {
  const t = (r) => e().update(Vf(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
const M5 = BigInt(0), Zo = BigInt(1), D5 = BigInt(2), K5 = BigInt(7), F5 = BigInt(256), j5 = BigInt(113), v0 = [], x0 = [], k0 = [];
for (let e = 0, t = Zo, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], v0.push(2 * (5 * r + n)), x0.push((e + 1) * (e + 2) / 2 % 64);
  let i = M5;
  for (let o = 0; o < 7; o++)
    t = (t << Zo ^ (t >> K5) * j5) % F5, t & D5 && (i ^= Zo << (Zo << /* @__PURE__ */ BigInt(o)) - Zo);
  k0.push(i);
}
const S0 = T5(k0, !0), V5 = S0[0], W5 = S0[1], ay = (e, t, n) => n > 32 ? C5(e, t, n) : O5(e, t, n), cy = (e, t, n) => n > 32 ? B5(e, t, n) : R5(e, t, n);
function q5(e, t = 24) {
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let s = 0; s < 10; s++)
      n[s] = e[s] ^ e[s + 10] ^ e[s + 20] ^ e[s + 30] ^ e[s + 40];
    for (let s = 0; s < 10; s += 2) {
      const a = (s + 8) % 10, c = (s + 2) % 10, d = n[c], l = n[c + 1], u = ay(d, l, 1) ^ n[a], f = cy(d, l, 1) ^ n[a + 1];
      for (let p = 0; p < 50; p += 10)
        e[s + p] ^= u, e[s + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let s = 0; s < 24; s++) {
      const a = x0[s], c = ay(i, o, a), d = cy(i, o, a), l = v0[s];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let s = 0; s < 50; s += 10) {
      for (let a = 0; a < 10; a++)
        n[a] = e[s + a];
      for (let a = 0; a < 10; a++)
        e[s + a] ^= ~n[(a + 2) % 10] & n[(a + 4) % 10];
    }
    e[0] ^= V5[r], e[1] ^= W5[r];
  }
  Ks(n);
}
class Wf extends m0 {
  // NOTE: we accept arguments in bytes instead of bits here.
  constructor(t, n, r, i = !1, o = 24) {
    if (super(), this.pos = 0, this.posOut = 0, this.finished = !1, this.destroyed = !1, this.enableXOF = !1, this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.rounds = o, oy(r), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = U5(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    sy(this.state32), q5(this.state32, this.rounds), sy(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    Gc(this), t = Vf(t), Ds(t);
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
    Gc(this, !1), Ds(t), this.finish();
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
    return oy(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (g0(t, this), this.finished)
      throw new Error("digest() was already called");
    return this.writeInto(t), this.destroy(), t;
  }
  digest() {
    return this.digestInto(new Uint8Array(this.outputLen));
  }
  destroy() {
    this.destroyed = !0, Ks(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: s } = this;
    return t || (t = new Wf(n, r, i, s, o)), t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = s, t.destroyed = this.destroyed, t;
  }
}
const G5 = (e, t, n) => b0(() => new Wf(t, e, n)), Z5 = G5(1, 136, 256 / 8);
function xn(e, t) {
  const n = t || "hex", r = Z5(na(e, { strict: !1 }) ? jf(e) : e);
  return n === "bytes" ? r : Ms(r);
}
const Y5 = (e) => xn(jf(e));
function X5(e) {
  return Y5(e);
}
function J5(e) {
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
const Q5 = (e) => {
  const t = typeof e == "string" ? e : kI(e);
  return J5(t);
};
function e6(e) {
  return X5(Q5(e));
}
class Ui extends ce {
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
class _0 extends Map {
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
const ll = /* @__PURE__ */ new _0(8192);
function A0(e, t) {
  if (ll.has(`${e}.${t}`))
    return ll.get(`${e}.${t}`);
  const n = e.substring(2).toLowerCase(), r = xn(w0(n), "bytes"), i = n.split("");
  for (let s = 0; s < 40; s += 2)
    r[s >> 1] >> 4 >= 8 && i[s] && (i[s] = i[s].toUpperCase()), (r[s >> 1] & 15) >= 8 && i[s + 1] && (i[s + 1] = i[s + 1].toUpperCase());
  const o = `0x${i.join("")}`;
  return ll.set(`${e}.${t}`, o), o;
}
const t6 = /^0x[a-fA-F0-9]{40}$/, ul = /* @__PURE__ */ new _0(8192);
function Hi(e, t) {
  const { strict: n = !0 } = t ?? {}, r = `${e}.${n}`;
  if (ul.has(r))
    return ul.get(r);
  const i = t6.test(e) ? e.toLowerCase() === e ? !0 : n ? A0(e) === e : !0 : !1;
  return ul.set(r, i), i;
}
function n6(e) {
  return typeof e[0] == "string" ? sn(e) : r6(e);
}
function r6(e) {
  let t = 0;
  for (const i of e)
    t += i.length;
  const n = new Uint8Array(t);
  let r = 0;
  for (const i of e)
    n.set(i, r), r += i.length;
  return n;
}
function sn(e) {
  return `0x${e.reduce((t, n) => t + n.replace("0x", ""), "")}`;
}
function qf(e, t, n, { strict: r } = {}) {
  return na(e, { strict: !1 }) ? T0(e, t, n, {
    strict: r
  }) : P0(e, t, n, {
    strict: r
  });
}
function E0(e, t) {
  if (typeof t == "number" && t > 0 && t > qe(e) - 1)
    throw new u0({
      offset: t,
      position: "start",
      size: qe(e)
    });
}
function I0(e, t, n) {
  if (typeof t == "number" && typeof n == "number" && qe(e) !== n - t)
    throw new u0({
      offset: n,
      position: "end",
      size: qe(e)
    });
}
function P0(e, t, n, { strict: r } = {}) {
  E0(e, t);
  const i = e.slice(t, n);
  return r && I0(i, t, n), i;
}
function T0(e, t, n, { strict: r } = {}) {
  E0(e, t);
  const i = `0x${e.replace("0x", "").slice((t ?? 0) * 2, (n ?? e.length) * 2)}`;
  return r && I0(i, t, n), i;
}
const i6 = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, O0 = /^(u?int)(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/;
function Gf(e, t) {
  if (e.length !== t.length)
    throw new y5({
      expectedLength: e.length,
      givenLength: t.length
    });
  const n = o6({
    params: e,
    values: t
  });
  return Yf(n);
}
function o6({ params: e, values: t }) {
  const n = [];
  for (let r = 0; r < e.length; r++)
    n.push(Zf({ param: e[r], value: t[r] }));
  return n;
}
function Zf({ param: e, value: t }) {
  const n = Pd(e.type);
  if (n) {
    const [r, i] = n;
    return a6(t, { length: r, param: { ...e, type: i } });
  }
  if (e.type === "tuple")
    return f6(t, {
      param: e
    });
  if (e.type === "address")
    return s6(t);
  if (e.type === "bool")
    return d6(t);
  if (e.type.startsWith("uint") || e.type.startsWith("int")) {
    const r = e.type.startsWith("int"), [, , i = "256"] = O0.exec(e.type) ?? [];
    return l6(t, {
      signed: r,
      size: Number(i)
    });
  }
  if (e.type.startsWith("bytes"))
    return c6(t, { param: e });
  if (e.type === "string")
    return u6(t);
  throw new g5(e.type, {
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
  return sn([...n, ...r]);
}
function s6(e) {
  if (!Hi(e))
    throw new Ui({ address: e });
  return { dynamic: !1, encoded: Fr(e.toLowerCase()) };
}
function a6(e, { length: t, param: n }) {
  const r = t === null;
  if (!Array.isArray(e))
    throw new b5(e);
  if (!r && e.length !== t)
    throw new p5({
      expectedLength: t,
      givenLength: e.length,
      type: `${n.type}[${t}]`
    });
  let i = e.length === 0 && du(n);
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
        encoded: sn([a, s])
      };
    }
    if (i)
      return { dynamic: !0, encoded: s };
  }
  return {
    dynamic: !1,
    encoded: sn(o.map(({ encoded: s }) => s))
  };
}
function c6(e, { param: t }) {
  const [, n] = t.type.split("bytes"), r = qe(e);
  if (!n) {
    let i = e;
    return r % 32 !== 0 && (i = Fr(i, {
      dir: "right",
      size: Math.ceil((e.length - 2) / 2 / 32) * 32
    })), {
      dynamic: !0,
      encoded: sn([
        Fr(ae(r, { size: 32 })),
        i
      ])
    };
  }
  if (r !== Number.parseInt(n, 10))
    throw new h5({
      expectedSize: Number.parseInt(n, 10),
      value: e
    });
  return { dynamic: !1, encoded: Fr(e, { dir: "right" }) };
}
function d6(e) {
  if (typeof e != "boolean")
    throw new ce(`Invalid boolean value: "${e}" (type: ${typeof e}). Expected: \`true\` or \`false\`.`);
  return { dynamic: !1, encoded: Fr(h0(e)) };
}
function l6(e, { signed: t, size: n = 256 }) {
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
function u6(e) {
  const t = y0(e), n = Math.ceil(qe(t) / 32), r = [];
  for (let i = 0; i < n; i++)
    r.push(Fr(qf(t, i * 32, (i + 1) * 32), {
      dir: "right"
    }));
  return {
    dynamic: !0,
    encoded: sn([
      Fr(ae(qe(t), { size: 32 })),
      ...r
    ])
  };
}
function f6(e, { param: t }) {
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
    encoded: n ? Yf(r) : sn(r.map(({ encoded: i }) => i))
  };
}
function Pd(e) {
  const t = e.match(/^(.*)\[(\d+)?\]$/);
  return t ? (
    // Return `null` if the array is dynamic.
    [t[2] ? Number(t[2]) : null, t[1]]
  ) : void 0;
}
function du(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components.some(du);
  const n = Pd(t);
  return n ? du({ ...e, type: n[1] }) : !1;
}
const p6 = (e) => qf(e6(e), 0, 4);
class dy extends ce {
  constructor({ offset: t }) {
    super(`Offset \`${t}\` cannot be negative.`, {
      name: "NegativeOffsetError"
    });
  }
}
class h6 extends ce {
  constructor({ length: t, position: n }) {
    super(`Position \`${n}\` is out of bounds (\`0 < position < ${t}\`).`, { name: "PositionOutOfBoundsError" });
  }
}
class y6 extends ce {
  constructor({ count: t, limit: n }) {
    super(`Recursive read limit of \`${n}\` exceeded (recursive read count: \`${t}\`).`, { name: "RecursiveReadLimitExceededError" });
  }
}
const w6 = {
  bytes: new Uint8Array(),
  dataView: new DataView(new ArrayBuffer(0)),
  position: 0,
  positionReadCount: /* @__PURE__ */ new Map(),
  recursiveReadCount: 0,
  recursiveReadLimit: Number.POSITIVE_INFINITY,
  assertReadLimit() {
    if (this.recursiveReadCount >= this.recursiveReadLimit)
      throw new y6({
        count: this.recursiveReadCount + 1,
        limit: this.recursiveReadLimit
      });
  },
  assertPosition(e) {
    if (e < 0 || e > this.bytes.length - 1)
      throw new h6({
        length: this.bytes.length,
        position: e
      });
  },
  decrementPosition(e) {
    if (e < 0)
      throw new dy({ offset: e });
    const t = this.position - e;
    this.assertPosition(t), this.position = t;
  },
  getReadCount(e) {
    return this.positionReadCount.get(e || this.position) || 0;
  },
  incrementPosition(e) {
    if (e < 0)
      throw new dy({ offset: e });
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
  const n = Object.create(w6);
  return n.bytes = e, n.dataView = new DataView(e.buffer ?? e, e.byteOffset, e.byteLength), n.positionReadCount = /* @__PURE__ */ new Map(), n.recursiveReadLimit = t, n;
}
function g6(e, t = {}) {
  typeof t.size < "u" && Bn(e, { size: t.size });
  const n = Et(e, t);
  return p0(n, t);
}
function m6(e, t = {}) {
  let n = e;
  if (typeof t.size < "u" && (Bn(n, { size: t.size }), n = Ns(n)), n.length > 1 || n[0] > 1)
    throw new x5(n);
  return !!n[0];
}
function Qn(e, t = {}) {
  typeof t.size < "u" && Bn(e, { size: t.size });
  const n = Et(e, t);
  return Ff(n, t);
}
function b6(e, t = {}) {
  let n = e;
  return typeof t.size < "u" && (Bn(n, { size: t.size }), n = Ns(n, { dir: "right" })), new TextDecoder().decode(n);
}
function v6(e, t) {
  const n = typeof t == "string" ? Xr(t) : t, r = Xf(n);
  if (qe(n) === 0 && e.length > 0)
    throw new f5();
  if (qe(t) && qe(t) < 32)
    throw new u5({
      data: typeof t == "string" ? t : Et(t),
      params: e,
      size: qe(t)
    });
  let i = 0;
  const o = [];
  for (let s = 0; s < e.length; ++s) {
    const a = e[s];
    i < n.length && r.setPosition(i);
    const [c, d] = uo(r, a, {
      staticPosition: 0
    });
    i += d, o.push(c);
  }
  return o;
}
function uo(e, t, { staticPosition: n }) {
  const r = Pd(t.type);
  if (r) {
    const [i, o] = r;
    return k6(e, { ...t, type: o }, { length: i, staticPosition: n });
  }
  if (t.type === "tuple")
    return E6(e, t, { staticPosition: n });
  if (t.type === "address")
    return x6(e);
  if (t.type === "bool")
    return S6(e);
  if (t.type.startsWith("bytes"))
    return _6(e, t, { staticPosition: n });
  if (t.type.startsWith("uint") || t.type.startsWith("int"))
    return A6(e, t);
  if (t.type === "string")
    return I6(e, { staticPosition: n });
  throw new m5(t.type, {
    docsPath: "/docs/contract/decodeAbiParameters"
  });
}
const ly = 32, lu = 32;
function x6(e) {
  const t = e.readBytes(32);
  return [A0(Et(P0(t, -20))), 32];
}
function k6(e, t, { length: n, staticPosition: r }) {
  if (n === null) {
    const s = Qn(e.readBytes(lu)), a = r + s, c = a + ly;
    e.setPosition(a);
    const d = Qn(e.readBytes(ly)), l = Fs(t);
    let u = 0;
    const f = [];
    for (let p = 0; p < d; ++p) {
      e.setPosition(c + (l ? p * 32 : u));
      const [h, w] = uo(e, t, {
        staticPosition: c
      });
      u += w, f.push(h), w === 0 && (e.assertReadLimit(), e._touch());
    }
    return e.setPosition(r + 32), [f, 32];
  }
  if (Fs(t)) {
    const s = Qn(e.readBytes(lu)), a = r + s, c = [];
    for (let d = 0; d < n; ++d) {
      e.setPosition(a + d * 32);
      const [l] = uo(e, t, {
        staticPosition: a
      });
      c.push(l);
    }
    return e.setPosition(r + 32), [c, 32];
  }
  let i = 0;
  const o = [];
  for (let s = 0; s < n; ++s) {
    const [a, c] = uo(e, t, {
      staticPosition: r + i
    });
    i += c, o.push(a), c === 0 && (e.assertReadLimit(), e._touch());
  }
  return [o, i];
}
function S6(e) {
  return [m6(e.readBytes(32), { size: 32 }), 32];
}
function _6(e, t, { staticPosition: n }) {
  const [r, i] = t.type.split("bytes");
  if (!i) {
    const s = Qn(e.readBytes(32));
    e.setPosition(n + s);
    const a = Qn(e.readBytes(32));
    if (a === 0)
      return e.setPosition(n + 32), ["0x", 32];
    const c = e.readBytes(a);
    return e.setPosition(n + 32), [Et(c), 32];
  }
  return [Et(e.readBytes(Number.parseInt(i, 10), 32)), 32];
}
function A6(e, t) {
  const n = t.type.startsWith("int"), r = Number.parseInt(t.type.split("int")[1] || "256", 10), i = e.readBytes(32);
  return [
    r > 48 ? g6(i, { signed: n }) : Qn(i, { signed: n }),
    32
  ];
}
function E6(e, t, { staticPosition: n }) {
  const r = t.components.length === 0 || t.components.some(({ name: s }) => !s), i = r ? [] : {};
  let o = 0;
  if (Fs(t)) {
    const s = Qn(e.readBytes(lu)), a = n + s;
    for (let c = 0; c < t.components.length; ++c) {
      const d = t.components[c];
      e.setPosition(a + o);
      const [l, u] = uo(e, d, {
        staticPosition: a
      });
      o += u, i[r ? c : d?.name] = l;
    }
    return e.setPosition(n + 32), [i, 32];
  }
  for (let s = 0; s < t.components.length; ++s) {
    const a = t.components[s], [c, d] = uo(e, a, {
      staticPosition: n
    });
    i[r ? s : a?.name] = c, o += d;
  }
  return [i, o];
}
function I6(e, { staticPosition: t }) {
  const n = Qn(e.readBytes(32)), r = t + n;
  e.setPosition(r);
  const i = Qn(e.readBytes(32));
  if (i === 0)
    return e.setPosition(t + 32), ["", 32];
  const o = e.readBytes(i, 32), s = b6(Ns(o));
  return e.setPosition(t + 32), [s, 32];
}
function Fs(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components?.some(Fs);
  const n = Pd(e.type);
  return !!(n && Fs({ ...e, type: n[1] }));
}
const P6 = (e, t, n) => JSON.stringify(e, (r, i) => typeof i == "bigint" ? i.toString() : i, n), T6 = {
  ether: -9,
  wei: 9
};
function O6(e, t) {
  let n = e.toString();
  const r = n.startsWith("-");
  r && (n = n.slice(1)), n = n.padStart(t, "0");
  let [i, o] = [
    n.slice(0, n.length - t),
    n.slice(n.length - t)
  ];
  return o = o.replace(/(0+)$/, ""), `${r ? "-" : ""}${i || "0"}${o ? `.${o}` : ""}`;
}
function uu(e, t = "wei") {
  return O6(e, T6[t]);
}
function R6(e) {
  const t = Object.entries(e).map(([r, i]) => i === void 0 || i === !1 ? null : [r, i]).filter(Boolean), n = t.reduce((r, [i]) => Math.max(r, i.length), 0);
  return t.map(([r, i]) => `  ${`${r}:`.padEnd(n + 1)}  ${i}`).join(`
`);
}
class C6 extends ce {
  constructor({ transaction: t }) {
    super("Cannot infer a transaction type from provided transaction.", {
      metaMessages: [
        "Provided Transaction:",
        "{",
        R6(t),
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
class B6 extends ce {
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
class $6 extends ce {
  constructor({ storageKey: t }) {
    super(`Size for storage key "${t}" is invalid. Expected 32 bytes. Got ${Math.floor((t.length - 2) / 2)} bytes.`, { name: "InvalidStorageKeySizeError" });
  }
}
function Po(e, t = "hex") {
  const n = R0(e), r = Xf(new Uint8Array(n.length));
  return n.encode(r), t === "hex" ? Et(r.bytes) : r.bytes;
}
function R0(e) {
  return Array.isArray(e) ? U6(e.map((t) => R0(t))) : H6(e);
}
function U6(e) {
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
function H6(e) {
  const t = typeof e == "string" ? Xr(e) : e, n = C0(t.length);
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
class Td extends ce {
  constructor({ cause: t, maxFeePerGas: n } = {}) {
    super(`The fee cap (\`maxFeePerGas\`${n ? ` = ${uu(n)} gwei` : ""}) cannot be higher than the maximum allowed value (2^256-1).`, {
      cause: t,
      name: "FeeCapTooHighError"
    });
  }
}
Object.defineProperty(Td, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max fee per gas higher than 2\^256-1|fee cap higher than 2\^256-1/
});
class B0 extends ce {
  constructor({ cause: t, maxPriorityFeePerGas: n, maxFeePerGas: r } = {}) {
    super([
      `The provided tip (\`maxPriorityFeePerGas\`${n ? ` = ${uu(n)} gwei` : ""}) cannot be higher than the fee cap (\`maxFeePerGas\`${r ? ` = ${uu(r)} gwei` : ""}).`
    ].join(`
`), {
      cause: t,
      name: "TipAboveFeeCapError"
    });
  }
}
Object.defineProperty(B0, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max priority fee per gas higher than max fee per gas|tip higher than fee cap/
});
const Jf = 2n ** 256n - 1n;
function $0(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((o) => Xr(o)) : e.blobs, i = [];
  for (const o of r)
    i.push(Uint8Array.from(t.blobToKzgCommitment(o)));
  return n === "bytes" ? i : i.map((o) => Et(o));
}
function U0(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((s) => Xr(s)) : e.blobs, i = typeof e.commitments[0] == "string" ? e.commitments.map((s) => Xr(s)) : e.commitments, o = [];
  for (let s = 0; s < r.length; s++) {
    const a = r[s], c = i[s];
    o.push(Uint8Array.from(t.computeBlobKzgProof(a, c)));
  }
  return n === "bytes" ? o : o.map((s) => Et(s));
}
function L6(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + d, a, r);
}
function z6(e, t, n) {
  return e & t ^ ~e & n;
}
function N6(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
class M6 extends m0 {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = dl(this.buffer);
  }
  update(t) {
    Gc(this), t = Vf(t), Ds(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = dl(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    Gc(this), g0(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, Ks(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    L6(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = dl(t), c = this.outputLen;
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
const Pr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), D6 = /* @__PURE__ */ Uint32Array.from([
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
]), Tr = /* @__PURE__ */ new Uint32Array(64);
class K6 extends M6 {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = Pr[0] | 0, this.B = Pr[1] | 0, this.C = Pr[2] | 0, this.D = Pr[3] | 0, this.E = Pr[4] | 0, this.F = Pr[5] | 0, this.G = Pr[6] | 0, this.H = Pr[7] | 0;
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
      Tr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Tr[u - 15], p = Tr[u - 2], h = hn(f, 7) ^ hn(f, 18) ^ f >>> 3, w = hn(p, 17) ^ hn(p, 19) ^ p >>> 10;
      Tr[u] = w + Tr[u - 7] + h + Tr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = hn(a, 6) ^ hn(a, 11) ^ hn(a, 25), p = l + f + z6(a, c, d) + D6[u] + Tr[u] | 0, w = (hn(r, 2) ^ hn(r, 13) ^ hn(r, 22)) + N6(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    Ks(Tr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Ks(this.buffer);
  }
}
const F6 = /* @__PURE__ */ b0(() => new K6()), j6 = F6;
function V6(e, t) {
  return j6(na(e, { strict: !1 }) ? jf(e) : e);
}
function W6(e) {
  const { commitment: t, version: n = 1 } = e, r = e.to ?? (typeof t == "string" ? "hex" : "bytes"), i = V6(t);
  return i.set([n], 0), r === "bytes" ? i : Et(i);
}
function q6(e) {
  const { commitments: t, version: n } = e, r = e.to ?? (typeof t[0] == "string" ? "hex" : "bytes"), i = [];
  for (const o of t)
    i.push(W6({
      commitment: o,
      to: r,
      version: n
    }));
  return i;
}
const uy = 6, H0 = 32, Qf = 4096, L0 = H0 * Qf, fy = L0 * uy - // terminator byte (0x80).
1 - // zero byte (0x00) appended to each field element.
1 * Qf * uy, z0 = 1;
class G6 extends ce {
  constructor({ maxSize: t, size: n }) {
    super("Blob size is too large.", {
      metaMessages: [`Max: ${t} bytes`, `Given: ${n} bytes`],
      name: "BlobSizeTooLargeError"
    });
  }
}
class N0 extends ce {
  constructor() {
    super("Blob data must not be empty.", { name: "EmptyBlobError" });
  }
}
class Z6 extends ce {
  constructor({ hash: t, size: n }) {
    super(`Versioned hash "${t}" size is invalid.`, {
      metaMessages: ["Expected: 32", `Received: ${n}`],
      name: "InvalidVersionedHashSizeError"
    });
  }
}
class Y6 extends ce {
  constructor({ hash: t, version: n }) {
    super(`Versioned hash "${t}" version is invalid.`, {
      metaMessages: [
        `Expected: ${z0}`,
        `Received: ${n}`
      ],
      name: "InvalidVersionedHashVersionError"
    });
  }
}
function X6(e) {
  const t = e.to ?? (typeof e.data == "string" ? "hex" : "bytes"), n = typeof e.data == "string" ? Xr(e.data) : e.data, r = qe(n);
  if (!r)
    throw new N0();
  if (r > fy)
    throw new G6({
      maxSize: fy,
      size: r
    });
  const i = [];
  let o = !0, s = 0;
  for (; o; ) {
    const a = Xf(new Uint8Array(L0));
    let c = 0;
    for (; c < Qf; ) {
      const d = n.slice(s, s + (H0 - 1));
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
function J6(e) {
  const { data: t, kzg: n, to: r } = e, i = e.blobs ?? X6({ data: t, to: r }), o = e.commitments ?? $0({ blobs: i, kzg: n, to: r }), s = e.proofs ?? U0({ blobs: i, commitments: o, kzg: n, to: r }), a = [];
  for (let c = 0; c < i.length; c++)
    a.push({
      blob: i[c],
      commitment: o[c],
      proof: s[c]
    });
  return a;
}
function Q6(e) {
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
  throw new C6({ transaction: e });
}
class Od extends ce {
  constructor({ chainId: t }) {
    super(typeof t == "number" ? `Chain ID "${t}" is invalid.` : "Chain ID is invalid.", { name: "InvalidChainIdError" });
  }
}
function e3(e) {
  const { authorizationList: t } = e;
  if (t)
    for (const n of t) {
      const { chainId: r } = n, i = n.address;
      if (!Hi(i))
        throw new Ui({ address: i });
      if (r < 0)
        throw new Od({ chainId: r });
    }
  ep(e);
}
function t3(e) {
  const { blobVersionedHashes: t } = e;
  if (t) {
    if (t.length === 0)
      throw new N0();
    for (const n of t) {
      const r = qe(n), i = Ff(qf(n, 0, 1));
      if (r !== 32)
        throw new Z6({ hash: n, size: r });
      if (i !== z0)
        throw new Y6({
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
    throw new Od({ chainId: t });
  if (i && !Hi(i))
    throw new Ui({ address: i });
  if (r && r > Jf)
    throw new Td({ maxFeePerGas: r });
  if (n && r && n > r)
    throw new B0({ maxFeePerGas: r, maxPriorityFeePerGas: n });
}
function n3(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (t <= 0)
    throw new Od({ chainId: t });
  if (o && !Hi(o))
    throw new Ui({ address: o });
  if (n || i)
    throw new ce("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid EIP-2930 Transaction attribute.");
  if (r && r > Jf)
    throw new Td({ maxFeePerGas: r });
}
function r3(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (o && !Hi(o))
    throw new Ui({ address: o });
  if (typeof t < "u" && t <= 0)
    throw new Od({ chainId: t });
  if (n || i)
    throw new ce("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid Legacy Transaction attribute.");
  if (r && r > Jf)
    throw new Td({ maxFeePerGas: r });
}
function Rd(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const { address: r, storageKeys: i } = e[n];
    for (let o = 0; o < i.length; o++)
      if (i[o].length - 2 !== 64)
        throw new $6({ storageKey: i[o] });
    if (!Hi(r, { strict: !1 }))
      throw new Ui({ address: r });
    t.push([r, i]);
  }
  return t;
}
function i3(e, t) {
  const n = Q6(e);
  return n === "eip1559" ? a3(e, t) : n === "eip2930" ? c3(e, t) : n === "eip4844" ? s3(e, t) : n === "eip7702" ? o3(e, t) : d3(e);
}
function o3(e, t) {
  const { authorizationList: n, chainId: r, gas: i, nonce: o, to: s, value: a, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  e3(e);
  const f = Rd(l), p = l3(n);
  return sn([
    "0x04",
    Po([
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
function s3(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: s, maxFeePerBlobGas: a, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  t3(e);
  let f = e.blobVersionedHashes, p = e.sidecars;
  if (e.blobs && (typeof f > "u" || typeof p > "u")) {
    const k = typeof e.blobs[0] == "string" ? e.blobs : e.blobs.map(($) => Et($)), x = e.kzg, A = $0({
      blobs: k,
      kzg: x
    });
    if (typeof f > "u" && (f = q6({
      commitments: A
    })), typeof p > "u") {
      const $ = U0({ blobs: k, commitments: A, kzg: x });
      p = J6({ blobs: k, commitments: A, proofs: $ });
    }
  }
  const h = Rd(l), w = [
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
  return sn([
    "0x03",
    // If sidecars are enabled, envelope turns into a "wrapper":
    Po(p ? [w, y, m, v] : w)
  ]);
}
function a3(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: s, maxFeePerGas: a, maxPriorityFeePerGas: c, accessList: d, data: l } = e;
  ep(e);
  const u = Rd(d), f = [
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
  return sn([
    "0x02",
    Po(f)
  ]);
}
function c3(e, t) {
  const { chainId: n, gas: r, data: i, nonce: o, to: s, value: a, accessList: c, gasPrice: d } = e;
  n3(e);
  const l = Rd(c), u = [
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
  return sn([
    "0x01",
    Po(u)
  ]);
}
function d3(e, t) {
  const { chainId: n = 0, gas: r, data: i, nonce: o, to: s, value: a, gasPrice: c } = e;
  r3(e);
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
  ]), Po(d);
}
function ra(e, t) {
  const n = t ?? e, { v: r, yParity: i } = n;
  if (typeof n.r > "u")
    return [];
  if (typeof n.s > "u")
    return [];
  if (typeof r > "u" && typeof i > "u")
    return [];
  const o = Ns(n.r), s = Ns(n.s);
  return [typeof i == "number" ? i ? ae(1) : "0x" : r === 0n ? "0x" : r === 1n ? ae(1) : r === 27n ? "0x" : ae(1), o === "0x00" ? "0x" : o, s === "0x00" ? "0x" : s];
}
function l3(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (const n of e) {
    const { chainId: r, nonce: i, ...o } = n, s = n.address;
    t.push([
      r ? Ms(r) : "0x",
      s,
      i ? Ms(i) : "0x",
      ...ra({}, o)
    ]);
  }
  return t;
}
class u3 extends ce {
  constructor({ domain: t }) {
    super(`Invalid domain "${P6(t)}".`, {
      metaMessages: ["Must be a valid EIP-712 domain."]
    });
  }
}
class f3 extends ce {
  constructor({ primaryType: t, types: n }) {
    super(`Invalid primary type \`${t}\` must be one of \`${JSON.stringify(Object.keys(n))}\`.`, {
      docsPath: "/api/glossary/Errors#typeddatainvalidprimarytypeerror",
      metaMessages: ["Check that the primary type is a key in `types`."]
    });
  }
}
class p3 extends ce {
  constructor({ type: t }) {
    super(`Struct type "${t}" is invalid.`, {
      metaMessages: ["Struct type must not be a Solidity type."],
      name: "InvalidStructTypeError"
    });
  }
}
function h3(e) {
  const { domain: t, message: n, primaryType: r, types: i } = e, o = (s, a) => {
    for (const c of s) {
      const { name: d, type: l } = c, u = a[d], f = l.match(O0);
      if (f && (typeof u == "number" || typeof u == "bigint")) {
        const [w, y, m] = f;
        ae(u, {
          signed: y === "int",
          size: Number.parseInt(m, 10) / 8
        });
      }
      if (l === "address" && typeof u == "string" && !Hi(u))
        throw new Ui({ address: u });
      const p = l.match(i6);
      if (p) {
        const [w, y] = p;
        if (y && qe(u) !== Number.parseInt(y, 10))
          throw new w5({
            expectedSize: Number.parseInt(y, 10),
            givenSize: qe(u)
          });
      }
      const h = i[l];
      h && (y3(l), o(h, u));
    }
  };
  if (i.EIP712Domain && t) {
    if (typeof t != "object")
      throw new u3({ domain: t });
    o(i.EIP712Domain, t);
  }
  if (r !== "EIP712Domain")
    if (i[r])
      o(i[r], n);
    else
      throw new f3({ primaryType: r, types: i });
}
function M0({ domain: e }) {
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
function y3(e) {
  if (e === "address" || e === "bool" || e === "string" || e.startsWith("bytes") || e.startsWith("uint") || e.startsWith("int"))
    throw new p3({ type: e });
}
function w3(e) {
  const { domain: t = {}, message: n, primaryType: r } = e, i = {
    EIP712Domain: M0({ domain: t }),
    ...e.types
  };
  h3({
    domain: t,
    message: n,
    primaryType: r,
    types: i
  });
  const o = ["0x1901"];
  return t && o.push(g3({
    domain: t,
    types: i
  })), r !== "EIP712Domain" && o.push(D0({
    data: n,
    primaryType: r,
    types: i
  })), xn(n6(o));
}
function g3({ domain: e, types: t }) {
  return D0({
    data: e,
    primaryType: "EIP712Domain",
    types: t
  });
}
function D0({ data: e, primaryType: t, types: n }) {
  const r = K0({
    data: e,
    primaryType: t,
    types: n
  });
  return xn(r);
}
function K0({ data: e, primaryType: t, types: n }) {
  const r = [{ type: "bytes32" }], i = [m3({ primaryType: t, types: n })];
  for (const o of n[t]) {
    const [s, a] = j0({
      types: n,
      name: o.name,
      type: o.type,
      value: e[o.name]
    });
    r.push(s), i.push(a);
  }
  return Gf(r, i);
}
function m3({ primaryType: e, types: t }) {
  const n = Ms(b3({ primaryType: e, types: t }));
  return xn(n);
}
function b3({ primaryType: e, types: t }) {
  let n = "";
  const r = F0({ primaryType: e, types: t });
  r.delete(e);
  const i = [e, ...Array.from(r).sort()];
  for (const o of i)
    n += `${o}(${t[o].map(({ name: s, type: a }) => `${a} ${s}`).join(",")})`;
  return n;
}
function F0({ primaryType: e, types: t }, n = /* @__PURE__ */ new Set()) {
  const i = e.match(/^\w*/u)?.[0];
  if (n.has(i) || t[i] === void 0)
    return n;
  n.add(i);
  for (const o of t[i])
    F0({ primaryType: o.type, types: t }, n);
  return n;
}
function j0({ types: e, name: t, type: n, value: r }) {
  if (e[n] !== void 0)
    return [
      { type: "bytes32" },
      xn(K0({ data: r, primaryType: n, types: e }))
    ];
  if (n === "bytes")
    return [{ type: "bytes32" }, xn(r)];
  if (n === "string")
    return [{ type: "bytes32" }, xn(Ms(r))];
  if (n.lastIndexOf("]") === n.length - 1) {
    const i = n.slice(0, n.lastIndexOf("[")), o = r.map((s) => j0({
      name: t,
      type: i,
      types: e,
      value: s
    }));
    return [
      { type: "bytes32" },
      xn(Gf(o.map(([s]) => s), o.map(([, s]) => s)))
    ];
  }
  return [{ type: n }, r];
}
function v3(e) {
  const t = T0(e, 0, 1);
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
  throw new B6({ serializedType: t });
}
const py = "bitcoin-taproot-keypath-v1", hy = "bip341-sighash-default-keypath", V0 = ["bitcoin", "testnet", "signet", "regtest"], To = 21000000n * 100000000n, W0 = 137, q0 = /^[0-9a-f]+$/, x3 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", k3 = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", S3 = 734539939, _3 = 1;
function he(e) {
  throw new g("invalid_payload", e);
}
function yy(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && he(`${t} must be an object`), e;
}
function wy(e, t, n) {
  const r = Object.keys(e).filter((o) => !t.includes(o));
  r.length > 0 && he(`${n} carries unsupported fields: ${r.sort().join(", ")}`);
  const i = t.filter((o) => !(o in e));
  i.length > 0 && he(`${n} is missing required fields: ${i.join(", ")}`);
}
function nc(e, t, n) {
  return (typeof e != "string" || n !== void 0 && e.length !== n || e.length === 0 || !q0.test(e)) && he(`${t} must be lowercase hexadecimal${n === void 0 ? "" : ` of length ${n}`}`), e;
}
function A3(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < n || e > r) && he(`${t} must be an integer in ${n}..${r}`), e;
}
function Ce(...e) {
  const t = new Uint8Array(e.reduce((r, i) => r + i.length, 0));
  let n = 0;
  for (const r of e)
    t.set(r, n), n += r.length;
  return t;
}
function Gi(e, t, n, r) {
  return t + n > e.length && he(`transaction is truncated while reading ${r}`), [e.slice(t, t + n), t + n];
}
function Ma(e, t, n) {
  t >= e.length && he(`transaction is truncated before ${n}`);
  const r = e[t];
  return r >= 253 && he(`${n} must use a single-byte CompactSize`), [r, t + 1];
}
function fl(e) {
  return ((e[0] ?? 0) | (e[1] ?? 0) << 8 | (e[2] ?? 0) << 16 | (e[3] ?? 0) << 24) >>> 0;
}
function E3(e) {
  let t = 0n;
  for (let n = 0; n < 8; n += 1) t |= BigInt(e[n] ?? 0) << BigInt(n * 8);
  return t;
}
function pt(e) {
  return new Uint8Array([e & 255, e >>> 8 & 255, e >>> 16 & 255, e >>> 24 & 255]);
}
function Zc(e) {
  const t = new Uint8Array(8);
  let n = e;
  for (let r = 0; r < 8; r += 1)
    t[r] = Number(n & 0xffn), n >>= 8n;
  return t;
}
function G0(e) {
  if (e.length === 25 && e[0] === 118 && e[1] === 169 && e[2] === 20 && e[23] === 136 && e[24] === 172) return "p2pkh";
  if (e.length === 23 && e[0] === 169 && e[1] === 20 && e[22] === 135) return "p2sh";
  if (e.length === 22 && e[0] === 0 && e[1] === 20) return "p2wpkh";
  if (e.length === 34 && e[0] === 0 && e[1] === 32) return "p2wsh";
  if (e.length === 34 && e[0] === 81 && e[1] === 32) return "p2tr";
  he("transaction output uses an unsupported script template");
}
function Z0(e) {
  (e.length === 0 || e.length % 2 || e.length > W0 * 2 || !q0.test(e)) && he("unsignedTransaction must be lowercase hex, without 0x or whitespace, and at most 137 bytes");
  const t = Uint8Array.from(e.match(/../g), (H) => Number.parseInt(H, 16));
  (t.length < 4 || t[0] !== 2 || t[1] !== 0 || t[2] !== 0 || t[3] !== 0) && he("transaction version must be exactly 2");
  let n = 4;
  const [r, i] = Ma(t, n, "input count");
  n = i, r !== 1 && he("transaction must contain exactly one input");
  const [o, s] = Gi(t, n, 32, "outpoint hash");
  n = s, o.every((H) => H === 0) && he("outpoint hash must not be null");
  const [a, c] = Gi(t, n, 4, "outpoint index");
  n = c;
  const d = fl(a), [l, u] = Ma(t, n, "scriptSig length");
  n = u, l !== 0 && he("scriptSig must be empty");
  const [f, p] = Gi(t, n, 4, "sequence");
  n = p;
  const h = fl(f);
  h !== 4294967293 && h !== 4294967294 && h !== 4294967295 && he("sequence must be 0xfffffffd, 0xfffffffe, or 0xffffffff");
  const [w, y] = Ma(t, n, "output count");
  n = y, w !== 1 && w !== 2 && he("transaction must contain one or two outputs");
  const m = [], v = { p2pkh: 546n, p2sh: 540n, p2wpkh: 294n, p2wsh: 330n, p2tr: 330n };
  for (let H = 0; H < w; H += 1) {
    const [L, R] = Gi(t, n, 8, `output ${H} amount`);
    n = R;
    const z = E3(L);
    (z < 1n || z > To) && he(`output ${H} amount is outside the Bitcoin money range`);
    const [K, E] = Ma(t, n, `output ${H} script length`);
    n = E;
    const [I, S] = Gi(t, n, K, `output ${H} script`);
    n = S;
    const b = G0(I);
    K !== { p2pkh: 25, p2sh: 23, p2wpkh: 22, p2wsh: 34, p2tr: 34 }[b] && he(`output ${H} script length is not canonical for ${b}`), z < v[b] && he(`output ${H} is below the V1 ${b} dust floor`), m.push({ amountSats: z, scriptPubKey: I, kind: b });
  }
  const [k, x] = Gi(t, n, 4, "locktime");
  n = x;
  const A = fl(k);
  A !== 0 && he("locktime must be exactly zero"), n !== t.length && he("transaction has trailing bytes");
  const $ = m.reduce((H, L) => H + L.amountSats, 0n);
  return ($ < 1n || $ > To) && he("output total is outside the Bitcoin money range"), { raw: t, prevoutHashLe: o, prevoutIndex: d, sequence: h, outputs: m, locktime: A };
}
function I3(e, t) {
  const n = se(new TextEncoder().encode(e));
  return se(Ce(n, n, t));
}
function P3(e, t, n) {
  const r = Ce(e.prevoutHashLe, pt(e.prevoutIndex)), i = Ce(new Uint8Array([n.length]), n), o = e.outputs.map((a) => Ce(Zc(a.amountSats), new Uint8Array([a.scriptPubKey.length]), a.scriptPubKey)), s = Ce(
    new Uint8Array([0, 0]),
    pt(2),
    pt(e.locktime),
    se(r),
    se(Zc(t)),
    se(i),
    se(pt(e.sequence)),
    se(Ce(...o)),
    new Uint8Array([0]),
    pt(0)
  );
  return I3("TapSighash", s);
}
function T3(e) {
  return BigInt(`0x${G(e)}`);
}
function fu(e) {
  return Fu(se(e));
}
function gy(e, t) {
  const n = Ce(new Uint8Array([e]), t), r = se(se(n)).slice(0, 4), i = Ce(n, r);
  let o = T3(i), s = "";
  for (; o > 0n; ) {
    const a = Number(o % 58n);
    s = x3[a] + s, o /= 58n;
  }
  for (const a of i) {
    if (a !== 0) break;
    s = `1${s}`;
  }
  return s;
}
function O3(e, t, n) {
  let r = 0, i = 0;
  const o = [], s = (1 << n) - 1;
  for (const a of e)
    for (r = r << t | a, i += t; i >= n; )
      i -= n, o.push(r >> i & s);
  return i > 0 && o.push(r << n - i & s), o;
}
function R3(e) {
  const t = [996825010, 642813549, 513874426, 1027748829, 705979059];
  let n = 1;
  for (const r of e) {
    const i = n >>> 25;
    n = (n & 33554431) << 5 ^ r;
    for (let o = 0; o < 5; o += 1) i >>> o & 1 && (n ^= t[o]);
  }
  return n >>> 0;
}
function pl(e, t, n) {
  const r = e === "bitcoin" ? "bc" : e === "regtest" ? "bcrt" : "tb", i = [t, ...O3(n, 8, 5)], o = [...r].map((d) => d.charCodeAt(0) >> 5).concat([0], [...r].map((d) => d.charCodeAt(0) & 31)), s = t === 0 ? _3 : S3, a = R3(o.concat(i, [0, 0, 0, 0, 0, 0])) ^ s, c = Array.from({ length: 6 }, (d, l) => a >>> 5 * (5 - l) & 31);
  return `${r}1${i.concat(c).map((d) => k3[d]).join("")}`;
}
function js(e, t) {
  const n = G0(t), r = e === "bitcoin";
  return n === "p2pkh" ? gy(r ? 0 : 111, t.slice(3, 23)) : n === "p2sh" ? gy(r ? 5 : 196, t.slice(2, 22)) : n === "p2wpkh" || n === "p2wsh" ? pl(e, 0, t.slice(2)) : pl(e, 1, t.slice(2));
}
function C3(e) {
  const t = fu(e), n = Ce(new Uint8Array([0, 20]), t);
  return [
    Ce(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    n,
    Ce(new Uint8Array([169, 20]), fu(n), new Uint8Array([135]))
  ];
}
function fo(e, t) {
  return e.length === t.length && e.every((n, r) => n === t[r]);
}
function Da(e) {
  const t = e / 100000000n, n = e % 100000000n;
  return n === 0n ? `${t}.00000000` : `${t}.${n.toString().padStart(8, "0")}`;
}
function Y0(e, t) {
  const n = e / BigInt(t), r = e % BigInt(t);
  if (r === 0n) return `${n.toString()} sat/vB`;
  const i = (r * 10000n / BigInt(t)).toString().padStart(4, "0").replace(/0+$/, "");
  return `${n.toString()}.${i} sat/vB`;
}
function X0(e) {
  return G(se(se(e.raw)).slice().reverse());
}
function B3(e, t) {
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
      address: js(e.network, o.scriptPubKey),
      sats: o.amountSats.toString(),
      btc: Da(o.amountSats),
      role: ee(a ? "bitcoin.sameKeyReturn" : "bitcoin.recipient")
    }));
  }), i.push(
    ee("bitcoin.fee", { sats: t.feeSats.toString(), btc: Da(t.feeSats), rate: Y0(t.feeSats, t.signedVsize) }),
    ee("bitcoin.vsize", { vsize: t.signedVsize }),
    ee(n.sequence === 4294967293 ? "bitcoin.rbfSignals" : "bitcoin.rbfDoesNotSignal"),
    ee("bitcoin.netLeaving", { sats: t.netLeavingSats.toString(), btc: Da(t.netLeavingSats) }),
    ee("bitcoin.unsignedTxid", { txid: X0(n) }),
    ee("bitcoin.outputKey", { key: G(t.outputKeyXOnly) })
  ), i.join(`
`);
}
function $3(e, t) {
  const n = yy(e, "signingContext");
  wy(n, ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"], "bitcoin signingContext"), n.kind !== py && he("unsupported Bitcoin signing_context kind"), (typeof n.network != "string" || !V0.includes(n.network)) && he("bitcoin signing_context network is invalid");
  const r = nc(n.unsignedTransaction, "unsignedTransaction");
  r.length > W0 * 2 && he("unsignedTransaction exceeds the 137-byte V1 limit");
  const i = yy(n.prevout, "signingContext.prevout");
  wy(i, ["amountSats", "scriptPubKey"], "signingContext.prevout");
  const o = A3(i.amountSats, "prevout.amountSats", 1, Number(To)), s = nc(i.scriptPubKey, "prevout.scriptPubKey", 68);
  s.startsWith("5120") || he("prevout.scriptPubKey must be a lowercase P2TR output key script"), n.digestAlgorithm !== hy && he("unsupported Bitcoin digest algorithm");
  const a = nc(n.digest, "signingContext.digest", 64);
  return a !== t && he("Bitcoin signing_context digest must match the sign request digest exactly"), {
    kind: py,
    network: n.network,
    unsignedTransaction: r,
    prevout: { amountSats: o, scriptPubKey: s },
    digestAlgorithm: hy,
    digest: a
  };
}
function J0(e, t, n) {
  const r = $3(e, t), i = Z0(r.unsignedTransaction), o = Uint8Array.from(r.prevout.scriptPubKey.match(/../g), (m) => Number.parseInt(m, 16)), s = o.slice(2);
  let a;
  if (n !== void 0) {
    const m = nc(n, "signing public key", 66);
    a = Uint8Array.from(m.match(/../g), (k) => Number.parseInt(k, 16)), a[0] !== 2 && a[0] !== 3 && he("signing public key must be compressed secp256k1");
    const v = Jm(m);
    fo(s, v) || he("prevout.scriptPubKey does not bind to the signing key's BIP86 output key");
  }
  if (a)
    for (const m of i.outputs)
      C3(a).some((v) => fo(v, m.scriptPubKey)) && he("transaction sends to a same-key legacy or SegWit-v0 address this workflow cannot spend");
  const c = i.outputs.flatMap((m, v) => fo(m.scriptPubKey, o) ? [v] : []);
  c.length > 1 && he("transaction may contain at most one same-key P2TR return output");
  const d = i.outputs.reduce((m, v) => m + v.amountSats, 0n), l = BigInt(r.prevout.amountSats) - d;
  l <= 0n && he("transaction fee must be positive");
  const u = i.raw.length * 4 + 68, f = Math.ceil(u / 4);
  l > 10000n * BigInt(f) && he("transaction fee rate exceeds the 10,000 sat/vB V1 safety ceiling");
  const p = G(P3(i, BigInt(r.prevout.amountSats), o));
  p !== r.digest && he("Bitcoin signing_context digest does not match the independently computed BIP341 digest");
  const h = c.reduce((m, v) => m + i.outputs[v].amountSats, 0n), w = l > 100n * BigInt(f) || l * 100n > BigInt(r.prevout.amountSats) * 2n, y = BigInt(r.prevout.amountSats) - h;
  return {
    digest: p,
    display: B3(r, {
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
      spendingAddress: js(r.network, o),
      inputTxid: G(i.prevoutHashLe.slice().reverse()),
      inputVout: i.prevoutIndex,
      inputAmountSats: BigInt(r.prevout.amountSats),
      outputs: i.outputs.map((m, v) => ({
        address: js(r.network, m.scriptPubKey),
        amountSats: m.amountSats,
        sameKey: c.includes(v)
      })),
      feeSats: l,
      feeRate: Y0(l, f),
      signedVsize: f,
      netLeavingSats: y,
      highFeeWarning: w,
      sequence: i.sequence,
      signalsRbf: i.sequence === 4294967293,
      locktime: i.locktime,
      unsignedTxid: X0(i),
      ...n !== void 0 ? { internalKeyXOnly: n.slice(2).toLowerCase() } : {},
      outputKeyXOnly: G(s),
      unsignedTransaction: r.unsignedTransaction,
      prevoutScriptPubKey: r.prevout.scriptPubKey
    },
    transaction: i,
    outputKeyXOnly: s
  };
}
const my = `avault-agent-operation:v1
`;
function Zi(e) {
  if (typeof e != "object" || e === null || Array.isArray(e)) throw new Error("signing context is malformed");
  return e;
}
function by(e) {
  return e.startsWith("0x") ? e.toLowerCase() : `0x${e.toLowerCase()}`;
}
function hl(e, t) {
  const n = by(e), r = by(t);
  if (n !== r)
    throw new Error("signing digest does not match verified context");
  return r.slice(2);
}
function rc(e) {
  return typeof e == "bigint" ? e.toString() : typeof e == "string" || typeof e == "number" || typeof e == "boolean" ? String(e) : e == null ? "" : po(e);
}
function po(e) {
  if (typeof e == "bigint") return JSON.stringify(e.toString());
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(po).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${po(t[n])}`).join(",")}}`;
}
const U3 = d5([
  "function approve(address spender,uint256 amount)",
  // A common extension, not an EIP-20 method: the amount is added to the current allowance.
  "function increaseAllowance(address spender,uint256 addedValue)",
  "function transfer(address to,uint256 amount)",
  "function transferFrom(address from,address to,uint256 amount)",
  "function permit(address owner,address spender,uint256 value,uint256 deadline,uint8 v,bytes32 r,bytes32 s)",
  "function setApprovalForAll(address operator,bool approved)",
  "function safeTransferFrom(address from,address to,uint256 tokenId)",
  "function safeTransferFrom(address from,address to,uint256 tokenId,bytes data)"
]), H3 = {
  approve: "ERC-20/ERC-721 approve",
  increaseAllowance: "ERC-20 increaseAllowance (extension)",
  transfer: "ERC-20 transfer",
  transferFrom: "ERC-20/ERC-721 transferFrom",
  permit: "ERC-20 permit",
  setApprovalForAll: "ERC-721 setApprovalForAll",
  safeTransferFrom: "ERC-721 safeTransferFrom",
  safeTransferFromWithData: "ERC-721 safeTransferFrom"
}, L3 = new Map(
  U3.map((e) => {
    const t = e.name === "safeTransferFrom" && e.inputs.length === 4 ? "safeTransferFromWithData" : e.name;
    return [p6(e), { call: t, item: e }];
  })
);
function z3(e) {
  return `${e.name}(${e.inputs.map((t) => t.type).join(",")})`;
}
function N3(e) {
  if (e == null || e === "" || e === "0x") return "0x";
  if (typeof e != "string" || !/^0x[0-9a-fA-F]*$/.test(e) || e.length % 2 !== 0)
    throw new Error("EVM transaction calldata is malformed");
  return e.toLowerCase();
}
const M3 = /* @__PURE__ */ new Set([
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
]), D3 = /* @__PURE__ */ new Set(["domain", "types", "primaryType", "message"]);
function yl(e, t, n) {
  const r = Object.keys(e).filter((i) => !t.has(i));
  if (r.length > 0)
    throw new Error(`${n} carries unsupported field: ${r.sort().join(", ")}`);
}
function Q0(e) {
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
function K3(e, t) {
  if (t.chainId === void 0 || t.chainId === null || t.chainId === "")
    throw new Error("EVM transaction chain id is required");
  if (String(t.chainId) !== String(e.chainId))
    throw new Error("EVM transaction chain id mismatch");
}
function F3(e) {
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
function j3(e) {
  if (e.length < 10) return null;
  const t = L3.get(e.slice(0, 10));
  if (!t) return null;
  let n;
  try {
    if (n = v6(t.item.inputs, `0x${e.slice(10)}`), Gf(t.item.inputs, n).toLowerCase() !== `0x${e.slice(10)}`) return null;
  } catch {
    return null;
  }
  return {
    call: t.call,
    signature: z3(t.item),
    arguments: t.item.inputs.map((r, i) => ({
      name: r.name ?? `arg${i}`,
      type: r.type,
      value: rc(n[i])
    }))
  };
}
function V3(e, t, n) {
  const r = Q0(e), i = N3(e.data), o = (c) => (t[c] === void 0 ? 0n : t[c]).toString(), s = e.to === void 0 || e.to === null || e.to === "" ? null : String(e.to), a = s === null ? null : j3(i);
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
function W3(e) {
  const t = [ee("evm.title", { chainId: e.chainId })];
  if (e.blindSigning && t.push(ee("sign.blindNotice")), t.push(
    ee("evm.type", { type: e.type }),
    e.to === null ? ee("evm.contractCreation") : ee("evm.to", { to: e.to }),
    ee("evm.value", { value: e.value }),
    ee("evm.nonce", { value: e.nonce }),
    ee("evm.gas", { value: e.gas })
  ), e.gasPrice !== void 0 && t.push(ee("evm.gasPrice", { value: e.gasPrice })), e.maxFeePerGas !== void 0 && t.push(ee("evm.maxFeePerGas", { value: e.maxFeePerGas })), e.maxPriorityFeePerGas !== void 0 && t.push(ee("evm.maxPriorityFeePerGas", { value: e.maxPriorityFeePerGas })), e.decoded) {
    t.push(ee("evm.call", { call: `${H3[e.decoded.call]} ${e.decoded.signature}` }));
    for (const n of e.decoded.arguments) t.push(`  ${n.name} (${n.type}): ${n.value}`);
  }
  return t.push(
    e.selector === null ? ee("evm.selectorNone") : ee("evm.selector", { selector: e.selector }),
    e.calldata === "0x" ? ee("evm.calldataNone") : ee("evm.calldata", { bytes: e.calldataBytes, calldata: e.calldata })
  ), t.join(`
`);
}
function q3(e) {
  jt(e);
  const t = Zi(e), n = {
    "evm-transaction": ["kind", "chainId", "unsignedTransaction", "digestAlgorithm", "digest"],
    "eip-712-typed-data": ["kind", "typedData", "digestAlgorithm", "digest"],
    "avault-agent-operation": ["kind", "canonicalPreimage", "digestAlgorithm", "digest"],
    "bitcoin-taproot-keypath-v1": ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"]
  }, r = Object.hasOwn(n, e.kind) ? n[e.kind] : void 0;
  if (!r) throw new Error("unsupported signing context");
  if (yl(t, new Set(r), "signing context"), typeof e.digest != "string" || !/^(?:0x)?[0-9a-fA-F]{64}$/.test(e.digest))
    throw new Error("signing context digest must be 32 bytes");
  switch (e.kind) {
    case "evm-transaction": {
      if (e.digestAlgorithm !== "keccak256") throw new Error("unsupported EVM digest algorithm");
      const i = Zi(e.unsignedTransaction);
      yl(i, M3, "EVM transaction"), K3(e, i), Q0(i);
      const o = F3(i), s = i3(o), a = hl(e.digest, xn(s)), c = V3(i, o, s);
      if (v3(s) !== c.type) throw new Error("EVM transaction type does not match its serialization");
      return {
        digest: a,
        challenge: zt(a),
        display: W3(c),
        evm: c
      };
    }
    case "eip-712-typed-data": {
      if (e.digestAlgorithm !== "eip712") throw new Error("unsupported EIP-712 digest algorithm");
      const i = Zi(e.typedData);
      yl(i, D3, "EIP-712 typed data");
      const o = Zi(i.domain);
      if (o.chainId === void 0 || o.verifyingContract === void 0)
        throw new Error("EIP-712 domain must include chainId and verifyingContract");
      const s = hl(e.digest, w3(i));
      return {
        digest: s,
        challenge: zt(s),
        display: [
          "EIP-712 typed data",
          `domain.chainId: ${rc(o.chainId)}`,
          `domain.verifyingContract: ${rc(o.verifyingContract)}`,
          `domain: ${po(o)}`,
          `types: ${po(Zi(i.types))}`,
          `primaryType: ${rc(i.primaryType)}`,
          `message: ${po(Zi(i.message))}`
        ].join(`
`),
        typedData: i
      };
    }
    case "avault-agent-operation": {
      if (e.digestAlgorithm !== "avault-operation-hash-v1") throw new Error("unsupported avault digest algorithm");
      if (typeof e.canonicalPreimage != "string" || !e.canonicalPreimage.startsWith(my) || e.canonicalPreimage.slice(my.length).trim().length === 0)
        throw new Error("canonical preimage must start with avault-agent-operation:v1\\n followed by operation text; recreate the request");
      const i = hl(e.digest, V_(se(new TextEncoder().encode(e.canonicalPreimage))));
      return {
        digest: i,
        challenge: zt(i),
        display: ["Avault agent operation", e.canonicalPreimage].join(`
`)
      };
    }
    case "bitcoin-taproot-keypath-v1": {
      const i = J0(e, e.digest);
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
      Eg(t);
    } catch {
      throw new g("invalid_payload", "signing messageHex exceeds the 1 MiB decoded limit");
    }
}
function Cd(e) {
  if (ic(e), jt(e), !e || typeof e != "object" || Array.isArray(e)) throw new g("invalid_payload", "Solana signing context must be an object");
  const t = e;
  if (t.kind !== "solana-transaction-v1" || Object.keys(t).some((n) => n !== "kind" && n !== "messageHex") || typeof t.messageHex != "string" || t.messageHex.length === 0 || t.messageHex.length % 2 !== 0 || !/^[0-9a-f]+$/.test(t.messageHex))
    throw new g("invalid_payload", "Solana context requires only kind and nonempty lowercase even messageHex; no digest alias");
  return { kind: "solana-transaction-v1", messageHex: t.messageHex };
}
function G3(e, t, n) {
  if (n.kind !== "keypair" || !n.publicKey) throw new Error("protected signing requires a keypair protected record");
  const r = sr(n.curve);
  if (e === Os || t.kind === "solana-transaction-v1" || r === "ed25519") {
    if (e !== Os || t.kind !== "solana-transaction-v1" || r !== "ed25519")
      throw new g("invalid_payload", "Ed25519 signing requires an Ed25519 record, ed25519 scheme and Solana context together");
    Cd(t);
  }
}
const ia = 1048576, Z3 = ["bitcoin-p2pkh-v1", "bitcoin-p2wpkh-v1"];
function wt(e, t, n, r) {
  if (typeof e != "string" || e.length === 0 || e.length > t * 2 || e.length % 2 || r !== void 0 && e.length !== r * 2) throw new g("invalid_payload", `${n} has an invalid hexadecimal size`);
  for (let i = 0; i < e.length; i++) {
    const o = e.charCodeAt(i);
    if (!(o >= 48 && o <= 57) && !(o >= 97 && o <= 102)) throw new g("invalid_payload", `${n} must be lowercase hexadecimal`);
  }
  return e;
}
const vy = 524288, Y3 = 4718592, X3 = 2162688;
function Me(e) {
  throw new g("invalid_payload", `Bitcoin resource limit: ${e}`);
}
function Se(e, t) {
  if (!(!e || typeof e != "object"))
    return Object.getOwnPropertyDescriptor(e, t)?.value;
}
function Yc(e, t) {
  return !!e && typeof e == "object" && Object.hasOwn(e, t);
}
function J3(e) {
  return Z3.includes(Se(e, "kind")) || Yc(Se(e, "prevout"), "parentTransaction");
}
function ev(e, t) {
  if (!e || typeof e != "object") return;
  const n = Se(e, "prevout");
  Yc(n, "parentTransaction") && (wt(Se(n, "parentTransaction"), ia, "parentTransaction"), t.set(n, "parentTransaction"));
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
    i += p, h || (o += p), (i > n || o > vy) && Me("canonical byte budget exceeded");
  }
  function u(p, h = !1) {
    p.length > (h ? ia * 2 : vy) && Me("string size exceeded"), l(2);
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
function tv(e) {
  const t = /* @__PURE__ */ new Map();
  ev(e, t), tp(e, t, Se(e, "kind") === "bitcoin-p2wpkh-v1" ? 4096 : X3);
}
function Q3(e) {
  const t = Se(Se(e, "context"), "release"), n = Se(e, "delivery"), r = Se(Se(n, "operation_context"), "release"), i = [Se(e, "signingContext"), Se(e, "signing_context"), Se(t, "signingContext"), Se(n, "signing_context"), Se(r, "signingContext")];
  if (!i.some(J3)) return;
  Yc(e, "signingContext") && Yc(e, "signing_context") && Me("multiple direct context aliases");
  const o = /* @__PURE__ */ new Map();
  for (const a of i) ev(a, o);
  const s = Se(Se(e, "material"), "envelope");
  if (s && typeof s == "object") {
    const a = Reflect.ownKeys(s);
    a.length > 128 && Me("material envelope field budget exceeded");
    for (const c of a) {
      const d = Object.getOwnPropertyDescriptor(s, c)?.value;
      typeof d == "string" && d.length > 262144 && Me("material envelope string exceeded");
    }
  }
  tp(e, o, Y3);
  for (const a of i) a !== void 0 && tv(a);
}
const eP = ["review.kind.bitcoinLegacyTransfer", "review.kind.bitcoinNativeTransfer"], tP = 2621440;
function nv(e) {
  const t = Se(e, "review");
  if (!eP.includes(Se(t, "kind"))) return;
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
  tp(e, r, tP, 1);
}
function Jr(e) {
  if (!e || typeof e != "object") return !1;
  const t = e.kind;
  return t === "bitcoin-p2pkh-v1" || t === "bitcoin-p2wpkh-v1";
}
function ve(e) {
  throw new g("invalid_payload", e);
}
function xy(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && ve(`${t} must be an object`), e;
}
function ky(e, t, n) {
  (Object.keys(e).length !== t.length || t.some((r) => !Object.hasOwn(e, r))) && ve(`${n} has unsupported or missing fields`);
}
function Sy(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < t || e > n) && ve(`${r} is outside its integer range`), e;
}
function no(e) {
  return se(se(e));
}
function pu(e) {
  return G(no(e).reverse());
}
function np(e) {
  wt(e, 33, "selected public key", 33), /^(02|03)/.test(e) || ve("selected public key must be compressed secp256k1");
  const t = Le(e);
  try {
    be.Point.fromBytes(t).assertValidity();
  } catch {
    ve("selected public key is not a secp256k1 point");
  }
  return t;
}
function Ka(e) {
  const t = fu(np(e));
  return {
    p2pkh: Ce(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    p2wpkh: Ce(new Uint8Array([0, 20]), t),
    p2tr: Ce(new Uint8Array([81, 32]), Jm(e))
  };
}
function nP(e) {
  const t = wt(e, ia, "parentTransaction"), n = Le(t);
  let r = 0;
  function i(f) {
    (!Number.isSafeInteger(f) || f < 0 || f > n.length - r) && ve("funding transaction is truncated");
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
    return (h === 253 && w < 253n || h === 254 && w < 65536n || h === 255 && w < 4294967296n) && ve(`funding ${p} has a nonminimal CompactSize`), (w > BigInt(Number.MAX_SAFE_INTEGER) || w > BigInt(f)) && ve(`funding ${p} exceeds its bound`), Number(w);
  }
  i(4);
  const a = s(128, "input count");
  a === 0 && ve("funding transaction must have 1..128 inputs, without witness serialization");
  for (let f = 0; f < a; f++)
    i(36), i(s(1e4, "input script length")), i(4);
  const c = s(128, "output count");
  c === 0 && ve("funding transaction must have 1..128 outputs");
  const d = [];
  let l = 0n;
  for (let f = 0; f < c; f++) {
    const p = o(8);
    l += p, (p > To || l > To) && ve("funding output amount/total exceeds the Bitcoin money range");
    const h = i(s(1e4, "output script length"));
    d.push({ amountSats: p, scriptPubKey: h });
  }
  i(4), r !== n.length && ve("funding transaction has trailing bytes or witnesses");
  const u = no(n);
  return { raw: n, outputs: d, hash: u, txid: G(u.slice().reverse()) };
}
function rP(e, t) {
  tv(e);
  const n = xy(e, "Bitcoin signingContext"), r = xy(n.prevout, "Bitcoin prevout");
  Object.hasOwn(r, "parentTransaction") && wt(r.parentTransaction, ia, "parentTransaction"), ky(n, ["kind", "addressType", "network", "unsignedTransaction", "prevout", "sighashType", "digestAlgorithm", "digest"], "Bitcoin signingContext");
  const i = n.kind === "bitcoin-p2pkh-v1";
  return (!i && n.kind !== "bitcoin-p2wpkh-v1" || n.addressType !== (i ? "p2pkh" : "p2wpkh") || n.digestAlgorithm !== (i ? "bitcoin-legacy-sighash-all" : "bitcoin-bip143-sighash-all") || n.sighashType !== 1) && ve("Bitcoin context kind/type/algorithm/SIGHASH_ALL mismatch"), V0.includes(n.network) || ve("Bitcoin network is invalid"), wt(n.unsignedTransaction, 137, "unsignedTransaction"), wt(n.digest, 32, "digest", 32), n.digest !== t && ve("Bitcoin context digest differs from request digest"), ky(r, i ? ["parentTransaction", "txid", "vout", "amountSats", "scriptPubKey"] : ["amountSats", "scriptPubKey"], "Bitcoin prevout"), Sy(r.amountSats, 1, Number(To), "prevout amount"), wt(r.scriptPubKey, i ? 25 : 22, "prevout script", i ? 25 : 22), i && (wt(r.txid, 32, "parent txid", 32), Sy(r.vout, 0, 4294967295, "prevout vout")), n;
}
function iP(e) {
  return Ce(...e.outputs.map((t) => Ce(Zc(t.amountSats), new Uint8Array([t.scriptPubKey.length]), t.scriptPubKey)));
}
function oP(e, t, n, r) {
  t !== "p2pkh" && t !== "p2wpkh" && ve("unsupported ECDSA Bitcoin type");
  const i = Ce(e.prevoutHashLe, pt(e.prevoutIndex)), o = Ce(new Uint8Array([r.length]), r), s = iP(e), a = t === "p2pkh" ? Ce(pt(2), new Uint8Array([1]), i, o, pt(e.sequence), new Uint8Array([e.outputs.length]), s, pt(e.locktime), pt(1)) : Ce(pt(2), no(i), no(pt(e.sequence)), i, o, Zc(n), pt(e.sequence), no(s), pt(e.locktime), pt(1));
  return G(no(a));
}
function sP(e, t) {
  return e === "p2pkh" ? { min: t + 44, max: t + 107 } : { min: Math.ceil((4 * t + 47) / 4), max: Math.ceil((4 * t + 110) / 4) };
}
function rv(e, t, n) {
  const r = 100n * e / BigInt(n), i = (100n * e + BigInt(t) - 1n) / BigInt(t), o = (s) => `${s / 100n}.${(s % 100n).toString().padStart(2, "0")}`;
  return { lo100: r, hi100: i, lower: o(r), upper: o(i) };
}
function iv(e, t, n) {
  return e <= 0n && ve("transaction fee must be positive"), e > 10000n * BigInt(n) && ve("transaction fee exceeds the conservative 10,000 sat/vB ceiling"), e > 100n * BigInt(n) || 100n * e > 2n * t;
}
function ov(e, t, n, r) {
  const i = rP(e, t), o = Z0(i.unsignedTransaction), s = Ka(n), a = s[i.addressType];
  let c;
  if (i.kind === "bitcoin-p2pkh-v1") {
    const v = i.prevout;
    c = nP(v.parentTransaction), (!fo(o.prevoutHashLe, c.hash) || v.txid !== c.txid || v.vout !== o.prevoutIndex || v.vout >= c.outputs.length) && ve("Legacy parent txid/outpoint/vout mismatch");
    const k = c.outputs[v.vout];
    (k.amountSats <= 0n || k.amountSats !== BigInt(v.amountSats) || G(k.scriptPubKey) !== v.scriptPubKey) && ve("Legacy selected parent amount/script mismatch");
  }
  i.prevout.scriptPubKey !== G(a) && ve("prevout script does not match the selected key/type");
  const d = oP(o, i.addressType, BigInt(i.prevout.amountSats), s.p2pkh);
  d !== i.digest && ve("Bitcoin digest differs from independently computed SIGHASH_ALL");
  const l = r ?? { p2pkh: n, p2wpkh: n, p2tr: n };
  l[i.addressType] !== n && ve("selected BTC purpose point differs from selected key");
  const u = r ? [Ka(l.p2pkh).p2pkh, Ka(l.p2wpkh).p2wpkh, Ka(l.p2tr).p2tr] : Object.values(s), f = o.outputs.flatMap((v, k) => u.some((x) => fo(x, v.scriptPubKey)) ? [k] : []);
  f.length > 1 && ve("transaction must not have more than one same-key/account return OUTPUT");
  const p = BigInt(i.prevout.amountSats), h = p - o.outputs.reduce((v, k) => v + k.amountSats, 0n), w = sP(i.addressType, o.raw.length), y = iv(h, p, w.min), m = f.length ? o.outputs[f[0]].amountSats : 0n;
  return {
    context: i,
    transaction: o,
    digest: d,
    publicKey: n,
    facts: {
      network: i.network,
      addressType: i.addressType,
      spendingAddress: js(i.network, a),
      inputTxid: G(o.prevoutHashLe.slice().reverse()),
      inputVout: o.prevoutIndex,
      inputAmountSats: p,
      prevoutScriptPubKey: i.prevout.scriptPubKey,
      scriptCode: G(s.p2pkh),
      serializedScriptCode: `19${G(s.p2pkh)}`,
      outputs: o.outputs.map((v, k) => ({ index: k, address: js(i.network, v.scriptPubKey), kind: v.kind, amountSats: v.amountSats, scriptPubKey: G(v.scriptPubKey), returned: f.includes(k) })),
      feeSats: h,
      vsize: w,
      rate: rv(h, w.min, w.max),
      highFeeWarning: y,
      returnedSats: m,
      netLeavingSats: p - m,
      sequence: o.sequence,
      signalsRbf: o.sequence === 4294967293,
      locktime: o.locktime,
      unsignedTransaction: i.unsignedTransaction,
      unsignedTemplateHash: pu(o.raw),
      ...c ? { parent: { transaction: i.kind === "bitcoin-p2pkh-v1" ? i.prevout.parentTransaction : "", txid: c.txid, byteLength: c.raw.length } } : {}
    }
  };
}
function aP(e, t, n) {
  const r = wt(e, 71, "DER signature");
  r.length < 16 && ve("DER signature must be 8..71 bytes"), wt(t, 32, "digest", 32);
  const i = np(n), o = Le(r);
  try {
    const s = be.Signature.fromBytes(o, "der");
    (s.r <= 0n || s.s <= 0n || s.hasHighS() || !fo(s.toBytes("der"), o) || !be.verify(o, Le(t), i, { prehash: !1, lowS: !0, format: "der" })) && ve("invalid strict low-S DER signature for selected point/digest");
  } catch {
    ve("invalid strict low-S DER signature for selected point/digest");
  }
  return o;
}
function cP(e, t, n, r, i) {
  const o = ov(e, t, n, i), s = aP(r, o.digest, n), a = o.transaction, c = np(n), d = Ce(s, new Uint8Array([1]));
  let l, u;
  if (o.context.addressType === "p2pkh") {
    const h = Ce(new Uint8Array([d.length]), d, new Uint8Array([33]), c);
    l = Ce(a.raw.subarray(0, 41), new Uint8Array([h.length]), h, a.raw.subarray(42)), u = 4 * l.length, l.length !== a.raw.length + s.length + 36 && ve("Legacy signed size closure failed");
  } else {
    const h = Ce(new Uint8Array([2, d.length]), d, new Uint8Array([33]), c);
    l = Ce(a.raw.subarray(0, 4), new Uint8Array([0, 1]), a.raw.subarray(4, a.raw.length - 4), h, a.raw.subarray(a.raw.length - 4)), u = 3 * a.raw.length + l.length, u !== 4 * a.raw.length + s.length + 39 && ve("Native signed weight closure failed");
  }
  const f = Math.ceil(u / 4);
  (f < o.facts.vsize.min || f > o.facts.vsize.max) && ve("signed vsize is outside its conservative range");
  const p = iv(o.facts.feeSats, o.facts.inputAmountSats, f);
  return {
    signature: G(s),
    signedTransaction: G(l),
    weight: u,
    vsize: f,
    txid: pu(o.context.addressType === "p2wpkh" ? a.raw : l),
    wtxid: pu(l),
    feeSats: o.facts.feeSats,
    rate: rv(o.facts.feeSats, f, f),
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
function dP(e = oc) {
  return ["p2pkh", "p2wpkh", "p2tr"].every((t) => e.ordinaryInputTypes.includes(t));
}
const sv = "11111111111111111111111111111111", av = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", lP = "SysvarRecentB1ockHashes11111111111111111111", uP = 2, fP = 4, pP = 3, hP = 12;
function er(e) {
  return { decoded: null, undecodedReason: e };
}
function cv(e, t) {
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
function yP(e, t) {
  const n = t.length >= 4 ? (t[0] | t[1] << 8 | t[2] << 16 | t[3] << 24) >>> 0 : -1;
  return n === uP && t.length === 12 ? wP(e, t) : n === fP && t.length === 4 ? gP(e) : er("unsupported_instruction");
}
function wP(e, t) {
  if (e.length !== 2) return er("unsupported_instruction");
  const n = rp(e);
  if (!n) return er("unresolved_account");
  const [r, i] = n;
  return { decoded: { kind: "system-transfer", source: r, destination: i, lamports: cv(t, 4) }, undecodedReason: null };
}
function gP(e) {
  if (e.length !== 3) return er("unsupported_instruction");
  const t = rp(e);
  if (!t) return er("unresolved_account");
  const [n, r, i] = t;
  return r !== lP ? er("unsupported_instruction") : { decoded: { kind: "system-advance-nonce", nonceAccount: n, recentBlockhashesSysvar: r, nonceAuthority: i }, undecodedReason: null };
}
function mP(e, t) {
  const n = t.length === 9 && t[0] === pP && e.length === 3, r = t.length === 10 && t[0] === hP && e.length === 4;
  if (!n && !r) return er("unsupported_instruction");
  const i = rp(e);
  if (!i) return er("unresolved_account");
  const o = cv(t, 1);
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
function bP(e, t, n) {
  return e === sv ? yP(t, n) : e === av ? mP(t, n) : er("unsupported_program");
}
const vP = 32, wl = 512, Yo = 256, _y = 8, dv = 3, lv = /* @__PURE__ */ new Map([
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
]), uv = /* @__PURE__ */ new Set(["1", "10", "8453", "42161", "11155111", "11155420", "84532", "421614"]);
function fv(e) {
  return lv.has(e) ? [] : ["review.note.unknownChain"];
}
function pv(e) {
  const t = lv.get(e);
  return t === void 0 ? e : `${e} · ${t}`;
}
function Xc(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function hv(e) {
  if (typeof e == "bigint") return e;
  if (typeof e != "string" && typeof e != "number" && typeof e != "boolean" && !Array.isArray(e)) return null;
  try {
    return BigInt(e);
  } catch {
    return null;
  }
}
function jr(e, t) {
  if (/^u?int\d*$/.test(e)) {
    const n = hv(t);
    return n === null ? JSON.stringify(t) ?? String(t) : n.toString();
  }
  return typeof t == "string" ? t : JSON.stringify(t) ?? String(t);
}
class Ay extends Error {
}
function Jc(e, t, n, r, i, o) {
  if (i > vP) {
    o.omitted += 1;
    return;
  }
  const s = e[t];
  if (s !== void 0) {
    if (!Object.hasOwn(e, t) || !Array.isArray(s) || n === null || n === void 0) throw new Ay(r);
    const a = Object(n), c = new Set(s.map((d) => d.name));
    for (const d of s) Jc(e, d.type, a[d.name], r ? `${r}.${d.name}` : d.name, i + 1, o);
    if (typeof n == "object")
      for (const d of Object.keys(n)) c.has(d) || o.uncovered.push(r ? `${r}.${d}` : d);
    return;
  }
  if (t !== "bytes" && t !== "string" && t.endsWith("]")) {
    if (!Array.isArray(n)) throw new Ay(r);
    const a = t.slice(0, t.lastIndexOf("["));
    n.length === 0 && o.covered.push({ path: r, type: t, value: "[]" }), n.forEach((c, d) => Jc(e, a, c, `${r}[${d}]`, i + 1, o));
    return;
  }
  o.covered.push({ path: r, type: t, value: jr(t, n) });
}
function xP(e, t) {
  const n = /* @__PURE__ */ new Set(), r = (i) => {
    const o = /^\w*/.exec(i)[0];
    if (!(n.has(o) || !e[o])) {
      n.add(o);
      for (const s of e[o]) r(s.type);
    }
  };
  return r(t), n;
}
const yv = [["token", "address"], ["amount", "uint160"], ["expiration", "uint48"], ["nonce", "uint48"]], wv = [["token", "address"], ["amount", "uint256"]], kP = { primaryType: "Permit", types: { Permit: [["owner", "address"], ["spender", "address"], ["value", "uint256"], ["nonce", "uint256"], ["deadline", "uint256"]] } }, SP = { primaryType: "PermitSingle", types: { PermitSingle: [["details", "PermitDetails"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: yv } }, _P = { primaryType: "PermitBatch", types: { PermitBatch: [["details", "PermitDetails[]"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: yv } }, AP = {
  primaryType: "PermitTransferFrom",
  types: { PermitTransferFrom: [["permitted", "TokenPermissions"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: wv }
}, EP = {
  primaryType: "PermitBatchTransferFrom",
  types: { PermitBatchTransferFrom: [["permitted", "TokenPermissions[]"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: wv }
};
function Xo(e, t, n) {
  if (t !== n.primaryType) return !1;
  const r = xP(e, t), i = Object.keys(n.types);
  return r.size !== i.length || !i.every((o) => r.has(o)) ? !1 : i.every((o) => {
    const s = e[o], a = n.types[o];
    return Array.isArray(s) && s.length === a.length && s.every((c, d) => c.name === a[d][0] && c.type === a[d][1]);
  });
}
const Ey = (1n << 256n) - 1n, IP = (1n << 160n) - 1n;
function gl(e, t, n, r, i) {
  const o = hv(t), s = o === n;
  return {
    field: {
      label: e,
      ...i === void 0 ? {} : { index: i },
      value: o === null ? jr("string", t) : o.toString(),
      ...s ? { shownAs: r, notes: ["review.note.exactInDetails"] } : { notes: ["review.note.rawTokenUnits"] }
    },
    isMax: s
  };
}
function ii(e) {
  return typeof e == "string" ? e : jr("string", e);
}
function ml(e, t, n) {
  return { label: e, value: jr("uint256", t), time: "unix-seconds", notes: [n] };
}
function Iy(e) {
  const t = e.filter((o) => o.isMax), n = e.filter((o) => !o.isMax), r = n.slice(0, Math.max(0, dv - t.length)), i = n.length - r.length;
  return {
    rows: [
      ...[...t, ...r].flatMap((o) => o.rows()),
      ...i > 0 ? [{ label: "review.field.moreTokens", value: "", notes: [{ key: "review.note.moreEntriesInDetails", count: i }] }] : []
    ],
    maxima: t.length
  };
}
function Py(e, t, n, r) {
  return t.maxima <= dv ? [e, ...t.rows, r] : [
    e,
    { label: "review.field.maxEntries", value: String(t.maxima), notes: [{ key: "review.note.ofEntries", count: n }] },
    r,
    ...t.rows
  ];
}
function PP(e, t, n) {
  const r = ["review.warning.tokenAuthorization"];
  if (Xo(e, t, kP)) {
    const s = gl("review.field.permitAmount", n.value, Ey, "review.value.unlimited");
    return {
      kind: "review.kind.erc2612Permit",
      warnings: s.isMax ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: [
        { label: "review.field.spender", value: ii(n.spender), elide: !0 },
        s.field,
        ml("review.field.permitDeadline", n.deadline, "review.note.permitDeadline")
      ],
      identity: [
        { label: "review.field.permitOwner", value: ii(n.owner), elide: !0 },
        { label: "review.field.permitNonce", value: jr("uint256", n.nonce) }
      ]
    };
  }
  const i = Xo(e, t, SP);
  if (i || Xo(e, t, _P)) {
    const s = i ? [n.details] : Array.isArray(n.details) ? n.details : [], a = Iy(s.map((c, d) => {
      const l = Xc(c) ? c : {}, u = gl("review.field.permitTokenAmount", l.amount, IP, "review.value.unlimited", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [
          u.field,
          { label: "review.field.permitToken", index: d + 1, value: ii(l.token), elide: !0 },
          { label: "review.field.permitExpiration", index: d + 1, value: jr("uint48", l.expiration), notes: ["review.note.permit2Expiration"] }
        ]
      };
    }));
    return {
      kind: "review.kind.permit2Allowance",
      warnings: a.maxima > 0 ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: Py(
        { label: "review.field.spender", value: ii(n.spender), elide: !0 },
        a,
        s.length,
        ml("review.field.signatureDeadline", n.sigDeadline, "review.note.signatureDeadline")
      ),
      identity: []
    };
  }
  const o = Xo(e, t, AP);
  if (o || Xo(e, t, EP)) {
    const s = o ? [n.permitted] : Array.isArray(n.permitted) ? n.permitted : [], a = Iy(s.map((c, d) => {
      const l = Xc(c) ? c : {}, u = gl("review.field.permitTokenAmount", l.amount, Ey, "review.value.maximumOneTime", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [u.field, { label: "review.field.permitToken", index: d + 1, value: ii(l.token), elide: !0 }]
      };
    }));
    return {
      kind: "review.kind.permit2Transfer",
      warnings: a.maxima > 0 ? ["review.warning.oneTimeTransfer", "review.warning.maximumOneTimeTransfer"] : ["review.warning.oneTimeTransfer"],
      summary: Py(
        // The Permit2 contract signs msg.sender as the spender; this is the value in the message.
        { label: "review.field.spender", value: ii(n.spender), elide: !0 },
        a,
        s.length,
        ml("review.field.permitDeadline", n.deadline, "review.note.signatureDeadline")
      ),
      identity: [{ label: "review.field.permitNonce", value: jr("uint256", n.nonce) }]
    };
  }
  return null;
}
function gv(e) {
  return e.length <= wl ? { name: e } : { name: `${e.slice(0, wl / 2)} … ${e.slice(-wl / 4)}`, notes: ["review.note.pathShortened"] };
}
function bl(e) {
  const { name: t, notes: n } = gv(`${e.path} (${e.type})`);
  return { label: "review.field.typedField", name: t, value: e.value, ...n ? { notes: n } : {} };
}
function TP(e, t) {
  const n = e, r = Xc(n.domain) ? n.domain : {}, i = n.types, o = {
    EIP712Domain: M0({ domain: r }),
    ...i
  }, s = Kr(t.publicKey).eth;
  if (!s) throw new Error("EIP-712 review requires a secp256k1 signing key");
  const a = { covered: [], uncovered: [], omitted: 0 };
  Jc(o, "EIP712Domain", r, "domain", 0, a);
  const c = a.covered, d = a.uncovered, l = new Set(o.EIP712Domain.map((H) => H.name)), u = (H, L) => {
    if (!Object.hasOwn(r, H)) return [];
    const R = l.has(H), z = o.EIP712Domain.find((E) => E.name === H), K = R && z ? jr(z.type, r[H]) : ii(r[H]);
    return [{
      label: L,
      value: H === "chainId" ? pv(K) : K,
      notes: [...H === "chainId" ? fv(K) : [], ...R ? [] : ["review.note.notInTypedHash"]]
    }];
  }, f = n.primaryType !== "EIP712Domain", p = Xc(n.message) ? n.message : {}, h = { covered: [], uncovered: d, omitted: 0 };
  f ? Jc(o, n.primaryType, n.message, "", 0, h) : n.message !== void 0 && d.push("message");
  const w = h.covered, y = a.omitted + h.omitted;
  let m = null;
  try {
    m = f ? PP(o, n.primaryType, p) : null;
  } catch {
    m = null;
  }
  const v = w.slice(0, _y).map((H) => H.type === "address" ? { ...bl(H), elide: !0 } : bl(H)), k = Math.max(0, w.length - _y) + y;
  k > 0 && v.push({ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInstructionsInDetails", count: k }] });
  const x = (H, L = 0) => {
    const R = Math.max(0, H.length - Yo) + L;
    return [
      ...H.slice(0, Yo).map(bl),
      ...R > 0 ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: R }] }] : []
    ];
  }, A = JSON.stringify(n, null, 2), $ = [
    { title: "review.group.typedDomain", fields: x(c, a.omitted) },
    ...f ? [{ title: "review.group.typedMessage", fields: x(w, h.omitted) }] : [],
    ...d.length > 0 ? [{
      title: "review.group.notInTypedHash",
      fields: [
        ...d.slice(0, Yo).map((H) => {
          const L = gv(H);
          return { label: "review.field.typedField", name: L.name, value: "", notes: ["review.note.notInTypedHash", ...L.notes ?? []] };
        }),
        ...d.length > Yo ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: d.length - Yo }] }] : []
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
const Ty = 3, Oy = 3, OP = 3;
function mv(e) {
  return e === sv ? ["review.note.systemProgram"] : e === av ? ["review.note.tokenProgram"] : [];
}
function oa(e) {
  return e.length / 2;
}
function bv(e) {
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
function RP(e) {
  return e.kind === "spl-transfer-checked" ? "TransferChecked" : "Transfer";
}
function Ry(e) {
  return {
    label: "review.field.undecodedInstruction",
    value: e.programId,
    notes: [{ key: "review.note.dataBytes", count: oa(e.dataHex) }, "review.note.notDecoded"]
  };
}
function CP(e, t) {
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
function Cy(e) {
  return e === 0 ? [] : [{ label: "review.field.durableNonce", value: "", ...e > 1 ? { notes: [{ key: "review.note.nonceAdvances", count: e }] } : {} }];
}
function BP(e) {
  const t = bv(e).map((r) => r.label === "review.field.amount" ? r : { ...r, elide: !0 }), n = ["review.field.amount", "review.field.to", "review.field.toTokenAccount", "review.field.mint", "review.field.from", "review.field.fromTokenAccount"];
  return [...t].sort((r, i) => n.indexOf(r.label) - n.indexOf(i.label));
}
const Qc = (e) => e.kind !== "system-advance-nonce";
function $P(e) {
  if (e.instructions.length === 1) {
    const [s] = e.instructions;
    return s.decoded ? Qc(s.decoded) ? BP(s.decoded) : Cy(1) : [{ ...Ry(s), elide: !0 }];
  }
  let t = 0, n = 0, r = 0;
  const i = e.instructions.flatMap((s) => {
    const a = s.decoded;
    return a && Qc(a) ? (t += 1, t <= Ty ? CP(a, t) : []) : a ? (n += 1, []) : (r += 1, r <= Oy ? [{ ...Ry(s), elide: !0 }] : []);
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
    ...o("review.field.moreTransfers", "review.note.moreInDetails", t, Ty),
    ...o("review.field.moreUndecoded", "review.note.moreInstructionsInDetails", r, Oy),
    ...Cy(n)
  ];
}
function UP(e) {
  return Qc(e) ? [
    { label: "review.field.instruction", value: RP(e) },
    ...bv(e),
    ...e.kind === "system-transfer" ? [] : [{ label: "review.field.authority", value: e.authority }]
  ] : [
    { label: "review.field.instruction", value: "AdvanceNonceAccount" },
    { label: "review.field.nonceAccount", value: e.nonceAccount },
    { label: "review.field.recentBlockhashesSysvar", value: e.recentBlockhashesSysvar },
    { label: "review.field.nonceAuthority", value: e.nonceAuthority }
  ];
}
function HP(e) {
  return e.map((t) => t.index).join(", ");
}
function LP(e) {
  const t = e.decoded, n = {
    label: "review.field.data",
    value: e.dataHex,
    notes: [{ key: "review.note.bytes", count: oa(e.dataHex) }, ...t ? [] : ["review.note.notDecoded"]]
  };
  return {
    title: "review.group.instruction",
    index: e.index + 1,
    fields: [
      { label: "review.field.program", value: e.programId, notes: mv(e.programId) },
      ...t ? UP(t) : [],
      { label: "review.field.accountIndexes", value: HP(e.accounts) },
      n
    ]
  };
}
function zP(e) {
  const t = e.instructions.length === 1 ? e.instructions[0].decoded : null;
  return {
    kind: !t || !Qc(t) ? "review.kind.solanaTransaction" : t.kind === "system-transfer" ? "review.kind.solanaSystemTransfer" : "review.kind.solanaTokenTransfer",
    signer: { label: "review.field.signingKey", value: e.expectedSigner.address, elide: !0 },
    summary: $P(e),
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
            ...mv(n.address)
          ]
        }))
      },
      ...e.instructions.map(LP),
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
function hu(e) {
  return uv.has(e.chainId) ? { label: "review.field.value", value: e.value, native: "eth" } : { label: "review.field.value", value: e.value, notes: ["review.note.wei"] };
}
function vv(e) {
  return e.to === null ? { label: "review.field.contract", value: "", notes: ["review.note.contractCreation"] } : { label: "review.field.contract", value: e.to };
}
function xv(e) {
  return (e.decoded?.arguments ?? []).map((t, n) => ({
    label: "review.field.argument",
    index: n + 1,
    name: `${t.name} (${t.type})`,
    value: t.value
  }));
}
function NP(e) {
  if (e.decoded) {
    const n = { label: "review.field.call", value: e.decoded.signature }, r = xv(e).map((i) => i.name?.endsWith(" (address)") ? { ...i, elide: !0 } : i);
    return r.length <= OP ? [n, ...r] : [{ ...n, notes: [{ key: "review.note.argumentsInDetails", count: r.length }] }];
  }
  if (e.calldata === "0x") return [];
  const t = [{ key: "review.note.dataBytes", count: e.calldataBytes }, "review.note.notDecoded"];
  return e.to === null || e.selector === null ? [{ label: "review.field.initCode", value: "", notes: t }] : [{ label: "review.field.selector", value: e.selector, notes: t }];
}
const By = ((1n << 256n) - 1n).toString();
function MP(e) {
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
    const i = r.value === By;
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
    const i = r.value === By;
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
function DP(e) {
  const t = { label: "review.field.chainId", value: pv(e.chainId), notes: fv(e.chainId) };
  if (e.to !== null && e.calldata === "0x")
    return { kind: "review.kind.evmTransaction", summary: [uv.has(e.chainId) ? { label: "review.field.nativeTransfer", value: e.value, native: "eth", unit: "symbol", to: e.to } : { label: "review.field.nativeTransfer", value: e.value, notes: ["review.note.wei"], to: e.to }, t] };
  const n = MP(e);
  return n ? {
    kind: n.kind,
    ...n.warnings ? { warnings: n.warnings } : {},
    // The native value the transaction carries, as encoded, never assumed to be zero.
    summary: [...n.lead, { label: "review.field.tokenContract", value: e.to, elide: !0 }, hu(e), t]
  } : { kind: "review.kind.evmTransaction", summary: [{ ...vv(e), elide: !0 }, hu(e), ...NP(e), t] };
}
function KP(e, t) {
  const n = Kr(t.publicKey).eth;
  if (!n) throw new Error("EVM review requires a secp256k1 signing key");
  const r = (a, c) => c === void 0 ? [] : [{ label: a, value: c, notes: ["review.note.wei"] }], { kind: i, summary: o, warnings: s } = DP(e);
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
          vv(e),
          hu(e),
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
          ...xv(e)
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
function kv(e, t) {
  return [...e.filter((n) => !t(n)), ...e.filter(t)];
}
function FP(e, t) {
  const n = (s) => s.toString(), r = { label: "review.field.network", value: e.network, notes: ["review.note.requesterNetwork"] }, i = kv(e.outputs, (s) => s.sameKey).map((s) => s.sameKey ? { label: "review.field.returnToKey", value: n(s.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(s.amountSats), native: "btc", unit: "symbol", to: s.address }), o = e.outputs.filter((s) => !s.sameKey).map((s) => ({ label: "review.field.recipientAddress", value: s.address }));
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
const $y = {
  p2pkh: "review.note.scriptP2pkh",
  p2sh: "review.note.scriptP2sh",
  p2wpkh: "review.note.scriptP2wpkh",
  p2wsh: "review.note.scriptP2wsh",
  p2tr: "review.note.scriptP2tr"
};
function jP(e, t) {
  const n = (f) => f.toString(), r = t.boundary.kind === "account", i = e.addressType === "p2pkh", o = `${e.rate.lower} – ${e.rate.upper} sat/vB`, s = r ? "review.field.returnToAccount" : "review.field.returnToKey", a = r ? "review.field.netLeavingAccount" : "review.field.netLeaving", c = r ? "review.note.sameAccountReturn" : "review.note.sameKeyReturn", d = kv(e.outputs, (f) => f.returned).map((f) => f.returned ? { label: s, value: n(f.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(f.amountSats), native: "btc", unit: "symbol", to: f.address }), l = e.outputs.filter((f) => !f.returned).map((f) => ({ label: "review.field.recipientAddress", value: f.address })), u = i ? ["review.note.legacyAmountFromParent", "review.note.legacyNoAmountField"] : ["review.note.nativeAmountSupplied", "review.note.nativeFormOnly"];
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
          { label: "review.field.addressType", value: e.addressType, notes: [$y[e.addressType]] },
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
              notes: [$y[f.kind], f.returned ? c : "review.note.recipient"]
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
const VP = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function is(e) {
  let t = 0;
  for (; t < e.length && e[t] === 0; ) t += 1;
  let n = 0n;
  for (const i of e) n = n << 8n | BigInt(i);
  let r = "";
  for (; n > 0n; )
    r = VP[Number(n % 58n)] + r, n /= 58n;
  return "1".repeat(t) + r;
}
class Sv extends Error {
  code;
  constructor(t, n) {
    super(n), this.name = "SolanaMessageError", this.code = t;
  }
}
const Fa = 1232, Uy = 64, Jo = 32, WP = 32, Hy = 128, Ly = 256;
function Ze(e, t) {
  throw new Sv(e, t);
}
function zy(e) {
  let t = "";
  for (const n of e) t += n.toString(16).padStart(2, "0");
  return t;
}
function qP(e) {
  return e < 128 ? 1 : e < 16384 ? 2 : 3;
}
function GP(e, t, n = "compact-u16") {
  let r = 0;
  for (let i = 0; ; i += 1) {
    t + i >= e.length && Ze("truncated", `message ends inside ${n}`);
    const o = e[t + i];
    o === 0 && i !== 0 && Ze("invalid_compact_u16", `${n} is not minimally encoded`);
    const s = (o & 128) === 0;
    if (i === 2 && !s && Ze("invalid_compact_u16", `${n} is longer than three bytes`), r |= (o & 127) << 7 * i, r > 65535 && Ze("invalid_compact_u16", `${n} exceeds 65535`), s) return { value: r, length: i + 1 };
  }
}
class ZP {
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
    const { value: n, length: r } = GP(this.bytes, this.offset, t);
    return this.offset += r, n;
  }
}
function _v(e) {
  if (typeof e == "object" && e !== null) {
    for (const t of Object.values(e)) _v(t);
    Object.freeze(e);
  }
  return e;
}
function YP(e, t) {
  e instanceof Uint8Array || Ze("invalid_input", "message must be a byte array"), (!(t instanceof Uint8Array) || t.length !== Jo) && Ze("invalid_input", "expected public key must be 32 bytes"), e.length > Fa - 1 - Uy && Ze("packet_too_large", `message of ${e.length} bytes cannot fit a ${Fa}-byte transaction`);
  const n = new Uint8Array(e), r = is(new Uint8Array(t)), i = new ZP(n), o = i.u8("message prefix");
  let s = "legacy", a = o;
  if ((o & Hy) !== 0) {
    const R = o & ~Hy;
    R !== 0 && Ze("unsupported_version", `Solana message version ${R} is not supported`), s = "v0", a = i.u8("required signature count");
  }
  const c = i.u8("read-only signed account count"), d = i.u8("read-only unsigned account count"), l = i.compactU16("account key count"), u = i.take(l * Jo, "account keys"), f = Array.from({ length: l }, (R, z) => is(u.subarray(z * Jo, (z + 1) * Jo))), p = is(i.take(WP, "recent blockhash")), h = [];
  for (let R = i.compactU16("instruction count"); R > 0; R -= 1) {
    const z = i.u8("instruction program id index"), K = i.take(i.compactU16("instruction account count"), "instruction account indexes"), E = i.take(i.compactU16("instruction data length"), "instruction data");
    h.push({ programIdIndex: z, accountIndexes: K, data: E });
  }
  const w = [];
  if (s === "v0")
    for (let R = i.compactU16("address table lookup count"); R > 0; R -= 1) {
      const z = i.take(Jo, "address table key"), K = i.take(i.compactU16("writable lookup index count"), "writable lookup indexes"), E = i.take(i.compactU16("read-only lookup index count"), "read-only lookup indexes");
      w.push({ accountKey: z, writableIndexes: K, readonlyIndexes: E });
    }
  i.remaining !== 0 && Ze("trailing_bytes", `${i.remaining} bytes follow the message`), a + d > l && Ze("invalid_header", "header counts more signed and read-only unsigned accounts than the message carries"), c >= a && Ze("invalid_header", "header leaves no writable signer to pay the fee");
  let y = 0, m = 0;
  for (const R of w)
    R.writableIndexes.length + R.readonlyIndexes.length === 0 && Ze("invalid_address_table_lookup", "an address table lookup loads no account"), y += R.writableIndexes.length, m += R.readonlyIndexes.length;
  const v = l + y + m;
  v > Ly && Ze("invalid_address_table_lookup", `message addresses ${v} accounts; the limit is ${Ly}`);
  for (const R of h) {
    (R.programIdIndex === 0 || R.programIdIndex >= l) && Ze("invalid_program_id_index", `instruction program id index ${R.programIdIndex} is not a static non-payer key`);
    for (const z of R.accountIndexes)
      z >= v && Ze("invalid_account_index", `instruction account index ${z} is outside the message's ${v} accounts`);
  }
  const k = qP(a) + a * Uy + n.length;
  k > Fa && Ze("packet_too_large", `signed transaction would be ${k} bytes; the limit is ${Fa}`);
  const x = f.indexOf(r);
  (x === -1 || x >= a) && Ze("signer_not_required", "the expected key is not a required signer of this message");
  const A = f.map((R, z) => ({
    index: z,
    address: R,
    signer: z < a,
    writable: z < a ? z < a - c : z < l - d
  })), $ = w.map((R) => ({
    accountKey: is(R.accountKey),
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
      dataHex: zy(R.data),
      ...bP(K, E, R.data)
    };
  });
  return _v({
    version: s,
    messageHex: zy(n),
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
function Rr(e, t) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new g("invalid_payload", `${t} must be an object`);
  return e;
}
function ja(e, t) {
  if (typeof e != "string" || e.length === 0) throw new g("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function gi(e, t, n) {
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
function Av(e) {
  const t = Rr(e, "sign request");
  Q3(t), op(t.signingContext, t.context), jt(t);
  const n = Rr(structuredClone(t), "sign request");
  gi(n, ["material", "scheme", "signingContext", "context"], "sign request");
  const r = Rr(n.material, "material");
  gi(r, ["name", "envelope"], "material");
  const i = Rr(r.envelope, "envelope");
  gi(i, ["ciphertext", "nonce", "wrap_meta"], "envelope");
  const o = Rf(n.context);
  gi(Rr(o, "context"), ["v", "purpose", "requestId", "grantId", "display", "release", "agent", "expiresAt", "signature"], "sign context");
  let s;
  try {
    s = cf(n.scheme);
  } catch {
    throw new g("invalid_payload", "unsupported signing scheme");
  }
  const a = Rr(n.signingContext, "signingContext");
  return a.kind === "solana-transaction-v1" && Cd(a), ip({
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
function yu(e, t, n) {
  op(e.signingContext, e.context), Cf({ context: e.context, expectedPurpose: "sign", secret: { name: e.material.name, kind: "keypair" } });
  const r = e.context.release;
  (!r || Array.isArray(r)) && ct();
  const i = t.kind === "message";
  !i && (t.kind !== "digest" || !/^[0-9a-f]{64}$/.test(t.digest)) && ct();
  const o = bt(e.material.envelope).recordMetadata, s = o?.kind === "hd-seed" ? Lf(e, o) : void 0;
  s && s.publicKey !== n && ct();
  const a = Jr(e.signingContext);
  if (gi(r, ["name", "scheme", i ? "messageHex" : "digest", "publicKey", "signingContext", ...s || a ? ["signingKey"] : [], ...s ? ["derivation"] : [], ...a ? ["sandboxCohort"] : []], "sign context.release"), a && Jr(e.signingContext)) {
    const c = s ? oc.hdInputTypes : oc.ordinaryInputTypes;
    ["p2pkh", "p2wpkh", "p2tr"].every((f) => c.includes(f) && oc.ecdsaReturnTypes.includes(f)) || ct();
    const d = Rr(r.signingKey, "sign context.release.signingKey");
    gi(d, ["secret_id", "public_key", "envelope_sha256"], "sign context.release.signingKey");
    const l = Rr(r.sandboxCohort, "sign context.release.sandboxCohort");
    gi(l, ["buildHash", "manifestHash"], "sign context.release.sandboxCohort"), (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || !/^(02|03)[0-9a-f]{64}$/.test(n) || d.public_key !== n || r.publicKey !== n || d.envelope_sha256 !== sf(e.material.envelope) || Object.keys(l).length !== 2 || l.buildHash !== Re.buildHash || typeof l.manifestHash != "string" || !/^sha256-[A-Za-z0-9+/]{43}=$/.test(l.manifestHash)) && ct();
    const u = l.manifestHash.slice(7);
    J(V(u)) !== u && ct(), s && (s.selection.chain !== "bitcoin" || s.selection.address_type !== e.signingContext.addressType) && ct();
  }
  if (i) {
    const c = Cd(e.signingContext);
    (t.messageHex !== c.messageHex || r.messageHex !== t.messageHex || e.scheme !== "ed25519" || !/^[0-9a-f]{64}$/.test(n) || r.publicKey !== n) && ct();
  } else (e.scheme === "ed25519" || e.signingContext.kind === "solana-transaction-v1" || r.digest !== t.digest) && ct();
  (r.name !== e.material.name || r.scheme !== e.scheme || typeof r.publicKey != "string" || r.publicKey.toLowerCase() !== n.toLowerCase() || !r.signingContext || re(r.signingContext) !== re(e.signingContext)) && ct();
}
function XP(e) {
  return op(e.signingContext, e.context), se(new TextEncoder().encode(Ad(e.context)));
}
function Ny(e, t) {
  if (cf(e), e === "ed25519") throw new Error("Ed25519 exact-message signing is reviewed structurally and has no prose description");
  if (!/^(02|03)[0-9a-fA-F]{64}$/.test(t)) throw new Error("signing public key must be compressed secp256k1");
  return e === af ? `BIP340 raw Schnorr (untweaked internal key)
internal key: ${t.slice(2).toLowerCase()}` : e === Rs ? ee("bitcoin.signingIdentity", { key: t.slice(2).toLowerCase() }) : `${e === md ? "ECDSA secp256k1 recoverable" : "ECDSA secp256k1 DER"}
public key: ${t.toLowerCase()}`;
}
function JP(e, t) {
  const n = Cd(e.signingContext);
  yu(e, { kind: "message", messageHex: n.messageHex }, t);
  let r;
  try {
    r = YP(ju(n.messageHex), zt(t));
  } catch (i) {
    throw i instanceof Sv ? new g("invalid_payload", `Solana message cannot be signed (${i.code}): ${i.message}`) : i;
  }
  return r.messageHex !== n.messageHex && ct(), { payload: { kind: "message", messageHex: r.messageHex }, review: zP(r) };
}
function QP(e, t, n) {
  const r = e.signingContext;
  if (r.kind === "solana-transaction-v1" && ct(), Jr(r)) {
    if (e.scheme !== Oc) throw new g("invalid_payload", "Legacy/Native Bitcoin contexts require the DER ECDSA scheme");
    const s = ov(r, r.digest, t, n?.bitcoinReturnKeys);
    return yu(e, { kind: "digest", digest: s.digest }, t), {
      payload: { kind: "digest", digest: s.digest },
      display: Ny(e.scheme, t),
      review: jP(s.facts, {
        scheme: e.scheme,
        digest: s.digest,
        publicKey: t,
        boundary: n ? { kind: "account", index: n.selection.account, path: n.path } : { kind: "key" }
      })
    };
  }
  let i = q3(r);
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    if (e.scheme !== Rs)
      throw new g("invalid_payload", "Bitcoin Taproot contexts require the BIP341 key-path signing scheme");
  } else {
    if (e.scheme === Rs)
      throw new g("invalid_payload", "the BIP341 key-path signing scheme requires a Bitcoin Taproot context");
    if (r.kind !== "avault-agent-operation" && e.scheme !== md && e.scheme !== Oc)
      throw new g("invalid_payload", "EVM signing contexts require an ECDSA scheme");
  }
  let o;
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    const s = J0(r, i.digest, t);
    i = { digest: s.digest, challenge: i.challenge, display: s.display }, o = s.facts;
  }
  return yu(e, { kind: "digest", digest: i.digest }, t), {
    payload: { kind: "digest", digest: i.digest },
    display: `${Ny(e.scheme, t)}
scheme: ${e.scheme}
${i.display}`,
    ...i.evm ? { review: KP(i.evm, { publicKey: t, scheme: e.scheme, digest: i.digest }) } : {},
    ...o ? { review: FP(o, { scheme: e.scheme, digest: i.digest }) } : {},
    ...eT(i.typedData, { publicKey: t, scheme: e.scheme, digest: i.digest })
  };
}
function eT(e, t) {
  if (e === void 0) return {};
  try {
    const n = TP(e, t);
    return Eb(JSON.parse(JSON.stringify(n))), { review: n };
  } catch {
    return {};
  }
}
function Ev(e) {
  const t = bt(e.material.envelope), n = dn(e.material.name, t.recordMetadata), r = t.recordMetadata?.kind === "hd-seed" ? Lf(e, t.recordMetadata) : void 0, i = r ? {
    name: e.material.name,
    kind: "keypair",
    publicKey: r.publicKey,
    ...r.selection.chain === "solana" ? { curve: "ed25519" } : {}
  } : n;
  G3(e.scheme, e.signingContext, i);
  const o = i.publicKey, s = e.signingContext.kind === "solana-transaction-v1" ? JP(e, o) : QP(e, o, r);
  if (r && !Jr(e.signingContext)) {
    const a = `#${r.selection.account} · ${r.path}${r.selection.chain === "bitcoin" ? " · Taproot" : ""}`;
    if (s.review) {
      const c = [{ label: "review.field.walletAccount", value: a }];
      s.review = { ...s.review, summary: [...s.review.summary, ...c], details: [{ title: "review.group.hdAccount", fields: c }, ...s.review.details] };
    } else if (typeof s.display == "string") {
      const c = Kr(r.publicKey).eth;
      (!c || r.selection.chain !== "evm") && ct(), s.display = `${ee("review.field.walletAccount")}: ${a}
${ee("review.field.signingAddress")}: ${c}

${s.display}`;
    }
  }
  return { unpacked: t, recordContext: n, content: s, ...r ? { hd: r } : {} };
}
function tT(e) {
  const t = Av(e), { unpacked: n, recordContext: r, content: i } = Ev(t), o = XP(t);
  return ip({ request: t, verified: i, unpacked: n, recordContext: r, challenge: [...o], ...n.recordMetadata?.kind === "hd-seed" ? { hd: Lf(t, n.recordMetadata) } : {} });
}
async function Iv(e, t, n, r = !0) {
  const i = Av(e.request), o = Ev(i);
  (!e.verified || re(e.verified.payload) !== re(o.content.payload)) && ct();
  const s = await Xn(n, t);
  return jc({ context: i.context, rootMetadata: s, expectedPurpose: "sign" }), Ao([i.context]), r && (o.hd ? await Ed({ sealed: o.unpacked.sealed, vmk: t, context: o.recordContext, identity: o.hd }, () => {
  }) : Jr(i.signingContext) && await Pv(o, t, () => {
  })), { request: i, ...o };
}
async function My(e, t, n) {
  return (await Iv(e, t, n)).content;
}
async function Pv(e, t, n) {
  const { recordContext: r } = e;
  (r.kind !== "keypair" || !r.publicKey || r.curve === "ed25519") && ct();
  const i = await Mt(e.unpacked.sealed, t, r);
  try {
    return G(be.getPublicKey(i, !0)) !== r.publicKey && ct(), n(i);
  } finally {
    i.fill(0);
  }
}
async function Dy(e, t, n, r) {
  const i = await Iv(e, t, n, !Jr(e.request.signingContext)), { request: o, content: s, unpacked: a, recordContext: c, hd: d } = i;
  if (Jr(o.signingContext)) {
    if (!r || s.payload.kind !== "digest") throw new g("invalid_sign_binding", "new Bitcoin signing requires the current scoped authorization lease");
    const l = d?.publicKey ?? c.publicKey, u = s.payload.digest, f = (p) => {
      r(), Ao([o.context]);
      const h = $s(p, u, o.scheme);
      return cP(o.signingContext, u, l, h.signature, d?.bitcoinReturnKeys), r(), h;
    };
    return d ? Ed({ sealed: a.sealed, vmk: t, context: c, identity: d }, f) : Pv(i, t, f);
  }
  return d ? BE({ request: o, sealed: a.sealed, vmk: t, context: c, identity: d, payload: s.payload }) : s.payload.kind === "message" ? mA(a.sealed, t, c, s.payload.messageHex) : gA(a.sealed, t, c, s.payload.digest, o.scheme);
}
function Tv(e, t = e.label) {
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
function nT(e) {
  const { challenge: t, ...n } = e;
  return {
    ...n,
    ...t ? { challenge: J(t) } : {}
  };
}
function wu(e, t) {
  if (typeof e != "object" || e === null) throw new g("invalid_payload", `${t} must be an object`);
  return e;
}
function mi(e, t) {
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
function rT(e) {
  const t = wu(e, "details");
  if (!Array.isArray(t.rows)) throw new g("invalid_payload", "details must contain rows");
  const n = [];
  for (const [r, i] of t.rows.entries()) {
    const o = wu(i, `details.rows[${r}]`), s = o.variant;
    if (s !== void 0 && s !== "text" && s !== "command" && s !== "mono" && s !== "chips")
      throw new g("invalid_payload", `details.rows[${r}].variant is invalid`);
    const a = mi(o.label, `details.rows[${r}].label`);
    if (s === "chips") {
      if (!Array.isArray(o.values)) throw new g("invalid_payload", `details.rows[${r}].values must be an array`);
      const c = o.tone;
      if (c !== void 0 && c !== "default" && c !== "warning")
        throw new g("invalid_payload", `details.rows[${r}].tone is invalid`);
      const d = c === "default" || c === "warning" ? c : void 0;
      n.push({
        label: a,
        values: o.values.map((l, u) => mi(l, `details.rows[${r}].values[${u}]`)),
        variant: "chips",
        ...d !== void 0 ? { tone: d } : {}
      });
      continue;
    }
    n.push({
      label: a,
      value: mi(o.value, `details.rows[${r}].value`),
      ...s !== void 0 ? { variant: s } : {}
    });
  }
  return { rows: n };
}
function iT(e) {
  try {
    return Eb(e);
  } catch (t) {
    throw new g("invalid_payload", t instanceof Error ? t.message : "signing review is malformed");
  }
}
function oT(e) {
  const t = wu(e, "authorization prompt");
  if (t.challenge !== void 0 && (typeof t.challenge != "string" || t.challenge.length === 0))
    throw new g("invalid_payload", "prompt.challenge must be a non-empty string");
  if (t.reviewSession !== void 0 && typeof t.reviewSession != "string")
    throw new g("invalid_payload", "prompt.reviewSession must be a string");
  const n = t.challenge === void 0 ? void 0 : V(t.challenge);
  return {
    title: mi(t.title, "prompt.title"),
    subtitle: mi(t.subtitle, "prompt.subtitle"),
    ...t.body !== void 0 ? { body: mi(t.body, "prompt.body") } : {},
    ...t.details !== void 0 ? { details: rT(t.details) } : {},
    ...t.review !== void 0 ? { review: iT(t.review) } : {},
    ...t.reviewSession !== void 0 ? { reviewSession: t.reviewSession } : {},
    ...n ? { challenge: n } : {},
    label: mi(t.label, "prompt.label")
  };
}
const Ky = 320, Fy = 220, sT = 6e4, aT = 1e3;
function cT(e, t = {}) {
  if (e.uiShowPending) return { ok: !1, code: "sandbox_not_visible", detail: "ui show is still pending" };
  if (!e.documentVisible) return { ok: !1, code: "sandbox_not_visible", detail: "document is not visible" };
  if ((t.requireFocus ?? !0) && !e.documentFocused)
    return { ok: !1, code: "sandbox_not_visible", detail: "document is not focused" };
  if (e.frameWidth < Ky || e.frameHeight < Fy)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is too small" };
  if (!e.visibleByIntersectionObserver || e.intersectionRatio < 0.99)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is not fully visible" };
  const n = [];
  if (e.embedded) {
    const r = e.parent;
    r ? (r.ageMs > sT && n.push("parent frame visibility is stale"), (r.frameWidth < Ky || r.frameHeight < Fy) && n.push("parent frame is too small"), (!r.visibleByIntersectionObserver || r.intersectionRatio < 0.99) && n.push("parent frame is not fully visible"), (r.opacity < 0.99 || !r.pointerEvents) && n.push("parent frame is visually occluded")) : n.push("parent frame visibility is not attested");
  }
  return n.length > 0 ? { ok: !0, warnings: n } : { ok: !0 };
}
function jy(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function oi(e) {
  if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
  if (typeof e != "string" || e.trim() === "") return;
  const t = Number(e);
  return Number.isFinite(t) ? t : void 0;
}
function Yi(e) {
  const t = oi(e);
  if (t !== void 0) return t;
  if (typeof e != "string" || e.trim() === "") return;
  const n = Date.parse(e);
  return Number.isFinite(n) ? n : void 0;
}
function vl(e) {
  return typeof e == "boolean" ? e : void 0;
}
function dT(e) {
  if (typeof e == "boolean") return e;
  if (typeof e == "string")
    return e.toLowerCase() !== "none";
}
function lT(e) {
  if (!e) return;
  const t = jy(e.value);
  if (!t) return;
  const n = jy(t.frame) ?? t, r = oi(n.frameWidth) ?? oi(n.width), i = oi(n.frameHeight) ?? oi(n.height), o = oi(n.intersectionRatio), s = vl(n.visibleByIntersectionObserver) ?? vl(n.isVisible) ?? vl(n.visible), a = oi(n.opacity), c = dT(n.pointerEvents), d = Yi(t.sampledAt) ?? Yi(t.measuredAt) ?? Yi(t.timestamp) ?? Yi(n.sampledAt) ?? Yi(n.measuredAt) ?? Yi(n.timestamp);
  if (r === void 0 || i === void 0 || o === void 0 || s === void 0 || a === void 0 || c === void 0 || d === void 0)
    return;
  const l = Date.now();
  if (!(d > l + aT))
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
    parent: lT(e.parentSurface?.())
  }), c = (h) => {
    const w = a(), y = cT(w, { requireFocus: h });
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
function Ov(e) {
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
async function uT(e) {
  let t = new TextEncoder().encode(e.value);
  try {
    const n = { name: e.name, kind: "static" }, r = await xi(t, e.vmk, n);
    return { envelope: ki(r, e.wrapMeta, n) };
  } finally {
    t?.fill(0), t = void 0;
  }
}
async function fT(e) {
  const t = sr(e.curve), n = wA(t);
  let r = n.privateKey;
  try {
    const i = {
      name: e.name,
      kind: "keypair",
      publicKey: n.publicKey,
      ...t === "ed25519" ? { curve: t } : {}
    }, o = await xi(r, e.vmk, i);
    return {
      envelope: ki(o, e.wrapMeta, i),
      publicKey: n.publicKey,
      addresses: t === "ed25519" ? { solana: Uc(n.publicKey) } : Kr(n.publicKey)
    };
  } finally {
    r?.fill(0), r = void 0;
  }
}
function sp(e) {
  return (e?.kind ?? "static") === "static";
}
function pT(e, t) {
  if (typeof e != "object" || e === null) throw new g("invalid_payload", "approveRelease item must be an object");
  const n = e;
  return {
    material: t(n.material),
    context: Rf(n.context)
  };
}
function Rv(e) {
  const t = e[0]?.context.display;
  if (!t) throw new g("invalid_payload", "approveRelease requires at least one item");
  if (e[0].context.purpose !== "agent-deliver") throw new g("invalid_context", "approveRelease only accepts agent-deliver contexts");
  const n = Yh(e[0].context), r = Vy(e[0].context);
  for (const s of e) {
    if (s.context.purpose !== "agent-deliver") throw new g("invalid_context", "approveRelease only accepts agent-deliver contexts");
    if (Yh(s.context) !== n)
      throw new g("invalid_context", "approveRelease batch contexts must share one signed display block");
    if (Vy(s.context) !== r)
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
function Vy(e) {
  if (!e.grantId) throw new g("invalid_context", "agent delivery context is missing grantId");
  if (!e.agent) throw new g("invalid_context", "agent delivery context is missing agent key");
  return re({ agent: e.agent, grantId: e.grantId });
}
async function hT(e) {
  if (e.items.length === 0) throw new g("invalid_payload", "approveRelease requires at least one item");
  const t = Rv(e.items), n = await Xn(e.wrapMeta, e.vmk), r = e.items.map((a) => a.context);
  for (const a of e.items)
    jc({
      context: a.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: e.now
    });
  Ao(r, e.now);
  const i = await CE(r);
  await e.confirm({
    ...t,
    challenge: i
  });
  const o = e.now ?? Date.now();
  for (const a of e.items)
    jc({
      context: a.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: o
    });
  e.onApprovalAccepted?.(o), Ao(r, o);
  const s = [];
  for (const a of e.items) {
    const { sealed: c, recordMetadata: d } = bt(a.material.envelope);
    if (!sp(d)) throw new g("invalid_payload", "approveRelease requires static protected records");
    s.push(
      await yA(
        c,
        e.vmk,
        RE(a.context),
        dn(a.material.name, d),
        await OE(a.context, a.material.name)
      )
    );
  }
  return e.consumeReplayIds !== !1 && await Ls(r, o), { blindBoxes: s };
}
const Wy = "vault-signing-policy-downgrade", yT = `avibe:vault:signing-policy-downgrade:v1
`, ro = 65536, wT = /^[A-Za-z0-9_-]{1,80}$/, qy = ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"];
function le(e) {
  throw new g("policy_context_invalid", e);
}
function si(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && le(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && le(`${n} has missing or unknown fields`), r;
}
function gu(e, t) {
  return (typeof e != "string" || e.length === 0) && le(`${t} must be a nonempty string`), e;
}
function xl(e, t) {
  return (typeof e != "string" || !wT.test(e)) && le(`${t} is not a valid ID`), e;
}
function Hr(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && le("noncanonical policy base64");
  const r = V(e);
  return (r.length < t || r.length > n || J(r) !== e) && le("policy base64 length or padding is invalid"), r;
}
const gT = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function mT(e) {
  let t = 0n;
  for (const i of e) {
    const o = gT.indexOf(i);
    o < 0 && le("invalid Base58 address"), t = t * 58n + BigInt(o);
  }
  const n = [];
  for (; t > 0n; )
    n.push(Number(t & 255n)), t >>= 8n;
  const r = /^1*/.exec(e)[0].length;
  return Uint8Array.from([...new Array(r).fill(0), ...n.reverse()]);
}
const Gy = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
function Zy(e, t, n) {
  (!e.startsWith(`bc1${Gy[t]}`) || e.length !== (n === 20 ? 42 : 62)) && le("invalid mainnet witness address");
  const r = [...e.slice(4, -6)].map((c) => {
    const d = Gy.indexOf(c);
    return d < 0 && le("invalid Bech32 address character"), d;
  });
  let i = 0, o = 0;
  const s = [];
  for (const c of r)
    i = (i << 5 | c) & 65535, o += 5, o >= 8 && (o -= 8, s.push(i >>> o & 255));
  (o >= 5 || (i & (1 << o) - 1) !== 0 || s.length !== n) && le("noncanonical witness address padding");
  const a = Uint8Array.from(s);
  return Gl("bc", t, a) !== e && le("invalid witness address checksum"), a;
}
function bT(e, t) {
  if (e === null) return null;
  const n = gu(e, `addresses.${t}`);
  if (n.length > 128 && le("policy address is too long"), t === "eth")
    (!/^0x[0-9a-fA-F]{40}$/.test(n) || `0x${Xm(n.slice(2))}` !== n) && le("noncanonical EIP-55 address");
  else if (t === "btc_segwit") Zy(n, 0, 20);
  else if (t === "btc_taproot") Zy(n, 1, 32);
  else {
    const r = mT(n);
    t === "solana" ? (r.length !== 32 || is(r) !== n) && le("noncanonical Solana address") : (r.length !== 25 || r[0] !== 0 || Zm(r.slice(0, 21)) !== n) && le("invalid mainnet P2PKH address");
  }
  return n;
}
function vT(e) {
  return yT + re(e);
}
function Cv(e) {
  return se(new TextEncoder().encode(vT(e)));
}
function Vr(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || le("invalid policy expiry"), n <= 0) throw new g("policy_context_expired", "policy context has expired", !0);
  if (n > 15e4) throw new g("policy_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function Bv(e, t, n = Date.now(), r) {
  try {
    const i = JSON.stringify(e);
    (i === void 0 || i.length > ro) && le("policy context exceeds its size bound"), jt(e);
    const o = si(e, ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "change", "factors"], "context");
    (o.v !== 1 || o.purpose !== Wy) && le("unsupported policy context version or purpose"), (o.origin !== t.origin || o.rpId !== t.hostname) && le("policy origin or RP does not match this sandbox");
    const s = gu(o.expiresAt, "expiresAt"), a = Date.parse(s);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(s) || !Number.isFinite(a) || new Date(a).toISOString() !== s) && le("policy expiry must be an exact UTC millisecond date"), Hr(o.nonce, 32, 32);
    const c = si(o.target, ["secretId", "name", "protection", "signerKind", "account", "accountName", "addresses", "identitySha256"], "target");
    c.protection !== "standard" && c.protection !== "protected" && le("invalid protection tier"), c.signerKind !== "local" && c.signerKind !== "hd-seed" && le("unsupported signer kind"), (typeof c.identitySha256 != "string" || !/^[0-9a-f]{64}$/.test(c.identitySha256)) && le("invalid identity digest");
    const d = si(c.addresses, qy, "addresses"), l = Object.fromEntries(qy.map((y) => [y, bT(d[y], y)]));
    if (c.signerKind === "hd-seed")
      (c.protection !== "standard" || typeof c.account != "number" || !Number.isSafeInteger(c.account) || c.account < 0 || c.account > 19) && le("invalid shared HD account"), c.accountName !== null && (typeof c.accountName != "string" || [...c.accountName].length < 1 || [...c.accountName].length > 80) && le("invalid HD account name"), (l.eth === null || l.btc_taproot === null || l.solana === null || l.btc_legacy !== null || l.btc_segwit !== null) && le("invalid shared HD address set");
    else {
      (c.account !== null || c.accountName !== null) && le("ordinary keys cannot carry an HD account");
      const y = l.eth !== null && l.btc_legacy !== null && l.btc_segwit !== null && l.btc_taproot !== null && l.solana === null, m = l.solana !== null && l.eth === null && l.btc_legacy === null && l.btc_segwit === null && l.btc_taproot === null;
      !y && !m && le("invalid ordinary key address set"), y && c.protection === "protected" && !dP(r) && le("this sandbox build does not support every protected Bitcoin address type");
    }
    const u = si(o.change, ["field", "from", "to", "revision"], "change");
    (u.field !== "always_ask" || u.from !== !0 || u.to !== !1 || typeof u.revision != "string" || !/^(?:legacy|[0-9a-f]{32})$/.test(u.revision)) && le("only true-to-false always_ask changes are supported"), (!Array.isArray(o.factors) || o.factors.length === 0) && le("policy factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = o.factors.map((y) => {
      const m = si(y, ["factorId", "credentialId"], "factor"), v = xl(m.factorId, "factorId");
      Hr(m.credentialId, 1, 1023);
      const k = m.credentialId;
      return (v <= p || f.has(k)) && le("policy factors must have unique credentials and sorted unique IDs"), p = v, f.add(k), { factorId: v, credentialId: k };
    }), w = {
      v: 1,
      purpose: Wy,
      challengeId: xl(o.challengeId, "challengeId"),
      nonce: o.nonce,
      expiresAt: s,
      rpId: o.rpId,
      origin: o.origin,
      target: {
        secretId: xl(c.secretId, "secretId"),
        name: gu(c.name, "name"),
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
    return new TextEncoder().encode(re(w)).length > ro && le("policy context exceeds its UTF-8 size bound"), Vr(w, n), w;
  } catch (i) {
    if (i instanceof g) throw i;
    le("policy context is not canonical JSON");
  }
}
function xT(e, t) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && le("payload must be an object");
  const n = e, r = Object.keys(n), i = Object.hasOwn(n, "prfProbe"), o = i ? ["context", "prfProbe"] : ["context"];
  (r.length !== o.length || !o.every((c) => Object.hasOwn(n, c))) && le("payload has missing or unknown fields");
  const s = Bv(n.context, t);
  if (!i) return { context: s };
  const a = zc(
    n.prfProbe,
    s.factors.map((c) => c.credentialId)
  );
  return { context: s, prfProbe: a };
}
function kT(e, t) {
  const n = Vr(e), r = Math.min(12e4, Math.floor(n));
  if (r <= 0) throw new g("policy_context_expired", "policy context has expired", !0);
  return {
    challenge: new Uint8Array(Cv(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: r,
    allowCredentials: e.factors.map((o) => ({ type: "public-key", id: new Uint8Array(Hr(o.credentialId, 1, 1023)).buffer }))
  };
}
function Yy(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function mu(e, t) {
  try {
    const n = si(e, ["id", "rawId", "type", "response"], "assertion"), r = Hr(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== Yy(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && le("assertion does not identify a frozen factor");
    const i = si(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Hr(i.clientDataJSON, 1, ro), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== Yy(Cv(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && le("assertion client data does not bind this policy context");
    const a = Hr(i.authenticatorData, 37, ro), c = se(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && le("assertion RP or UP/UV flags are invalid"), Hr(i.signature, 1, ro), i.userHandle !== null && Hr(i.userHandle, 0, ro), Vr(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof g && n.code !== "policy_context_invalid" ? n : new g("authorization_result_invalid", "invalid policy assertion");
  }
}
async function ST(e, t, n) {
  if (t.aborted) throw t.reason;
  const r = n ? mb(n) : void 0;
  try {
    const i = kT(e);
    r && (i.extensions = bd(r));
    const o = await navigator.credentials.get({ publicKey: i, signal: t });
    if (t.aborted) throw t.reason;
    if (!o) throw new Error("passkey-cancelled");
    const s = zo(o);
    let a;
    return n && r && (a = bb(o, s, n, r)), { assertion: mu(s, e), ...a ? { prfProbe: a } : {} };
  } finally {
    r?.fill(0);
  }
}
const Xy = "vault-standard-reveal", _T = `avibe:vault:standard-reveal:v1
`, io = 65536, AT = 128, ET = /^[A-Za-z0-9_-]{1,80}$/, IT = /^[0-9a-f]{64}$/, PT = /[\u0000-\u001f\u007f]/;
function Be(e) {
  throw new g("standard_reveal_context_invalid", e);
}
function vs(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Be(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Be(`${n} has missing or unknown fields`), r;
}
function kl(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || PT.test(e)) && Be(`${t} must be a valid nonempty label`), e;
}
function Sl(e, t) {
  return (typeof e != "string" || !ET.test(e)) && Be(`${t} is not a valid ID`), e;
}
function Lr(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Be("noncanonical base64");
  const r = V(e);
  return (r.length < t || r.length > n || J(r) !== e) && Be("base64 length or padding is invalid"), r;
}
function TT(e) {
  return _T + re(e);
}
function $v(e) {
  return se(new TextEncoder().encode(TT(e)));
}
function _n(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || Be("invalid reveal expiry"), n <= 0) throw new g("standard_reveal_context_expired", "reveal authorization has expired", !0);
  if (n > 15e4) throw new g("standard_reveal_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function Uv(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > io) && Be("reveal context exceeds its size bound"), jt(e);
    const i = vs(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== Xy) && Be("unsupported reveal context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Be("reveal origin or RP does not match this sandbox");
    const o = kl(i.expiresAt, "expiresAt", 32), s = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(s) || new Date(s).toISOString() !== o) && Be("reveal expiry must be an exact UTC millisecond date"), Lr(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !IT.test(i.recipientPublicKeySha256)) && Be("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const a = vs(i.target, ["secretId", "name", "fields"], "target"), c = Sl(a.secretId, "target.secretId"), d = kl(a.name, "target.name", 256);
    (!Array.isArray(a.fields) || a.fields.length === 0 || a.fields.length > AT) && Be("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = a.fields.map((y, m) => {
      const v = kl(y, `target.fields[${m}]`, 128);
      return v <= l && Be("target.fields must be strictly sorted and unique"), l = v, v;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && Be("reveal factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = i.factors.map((y) => {
      const m = vs(y, ["factorId", "credentialId"], "factor"), v = Sl(m.factorId, "factorId");
      Lr(m.credentialId, 1, 1023);
      const k = m.credentialId;
      return (v <= p || f.has(k)) && Be("reveal factors must have unique credentials and sorted unique IDs"), p = v, f.add(k), { factorId: v, credentialId: k };
    }), w = {
      v: 1,
      purpose: Xy,
      challengeId: Sl(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: h
    };
    return new TextEncoder().encode(re(w)).length > io && Be("reveal context exceeds its UTF-8 size bound"), _n(w, n), w;
  } catch (r) {
    if (r instanceof g) throw r;
    Be("reveal context is not canonical JSON");
  }
}
function OT(e, t) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Be("payload must be an object");
  const n = e, r = Object.keys(n), i = Object.hasOwn(n, "prfProbe"), o = i ? ["context", "prfProbe"] : ["context"];
  (r.length !== o.length || !o.every((c) => Object.hasOwn(n, c))) && Be("payload has missing or unknown fields");
  const s = Uv(n.context, t);
  if (!i) return { context: s };
  const a = zc(
    n.prfProbe,
    s.factors.map((c) => c.credentialId)
  );
  return { context: s, prfProbe: a };
}
function RT(e, t) {
  const n = _n(e), r = Math.min(12e4, Math.floor(n));
  if (r <= 0) throw new g("standard_reveal_context_expired", "reveal authorization has expired", !0);
  return {
    challenge: new Uint8Array($v(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: r,
    allowCredentials: e.factors.map((o) => ({
      type: "public-key",
      id: new Uint8Array(Lr(o.credentialId, 1, 1023)).buffer
    }))
  };
}
function Jy(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function bu(e, t) {
  try {
    const n = vs(e, ["id", "rawId", "type", "response"], "assertion"), r = Lr(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== Jy(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Be("assertion does not identify a frozen factor");
    const i = vs(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Lr(i.clientDataJSON, 1, io), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== Jy($v(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && Be("assertion client data does not bind this reveal context");
    const a = Lr(i.authenticatorData, 37, io), c = se(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && Be("assertion RP or UP/UV flags are invalid"), Lr(i.signature, 1, io), i.userHandle !== null && Lr(i.userHandle, 0, io), _n(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof g && n.code !== "standard_reveal_context_invalid" ? n : new g("authorization_result_invalid", "invalid standard reveal assertion");
  }
}
async function CT(e, t, n) {
  if (t.aborted) throw t.reason;
  const r = n ? mb(n) : void 0;
  try {
    const i = RT(e);
    r && (i.extensions = bd(r));
    const o = await navigator.credentials.get({ publicKey: i, signal: t });
    if (t.aborted) throw t.reason;
    if (!o) throw new Error("passkey-cancelled");
    const s = zo(o);
    let a;
    return n && r && (a = bb(o, s, n, r)), { assertion: bu(s, e), ...a ? { prfProbe: a } : {} };
  } finally {
    r?.fill(0);
  }
}
const Qy = "vault-standard-upgrade", BT = `avibe:vault:standard-upgrade:v1
`, oo = 65536, Hv = 128, $T = 300 * 1e3, UT = /^[A-Za-z0-9_-]{1,80}$/, HT = /^[0-9a-f]{64}$/, LT = /[\u0000-\u001f\u007f]/, zT = /^[A-Za-z_][A-Za-z0-9_]*$/, Lv = /^[a-z][a-z0-9_]{0,63}$/;
let We = null;
const Oo = /* @__PURE__ */ new Map();
let Qr = 0;
function Xi(e) {
  if (!e.controller.signal.aborted) return;
  const t = e.controller.signal.reason;
  throw t instanceof g ? t : new g("authorization_cancelled", "upgrade session cancelled", !0);
}
function tr(e, t = "upgrade session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new g("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    We === e && (We = null), Oo.get(e.id) === e && Oo.delete(e.id);
  }
}
function ap(e = "upgrade session cancelled") {
  for (const t of [...Oo.values()])
    tr(t, e);
}
kd((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    let n = !1;
    We && (We.unlockingWrapMeta === null || !Zr(We.unlockingWrapMeta, e.wrapMeta)) && (n = !0, tr(We, "vault root changed"));
    for (const r of [...Oo.values()])
      (!r.authorized || !Zr(r.authorized.wrapMeta, e.wrapMeta)) && (n = !0, tr(r, "vault root changed"));
    n && (Qr += 1);
    return;
  }
  Qr += 1;
  const t = e.kind === "unload" ? "sandbox unloaded" : "vault locked";
  We && tr(We, t), ap(t);
});
function Ae(e) {
  throw new g("standard_upgrade_context_invalid", e);
}
function An(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Ae(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Ae(`${n} has missing or unknown fields`), r;
}
function xs(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || LT.test(e)) && Ae(`${t} must be a valid nonempty label`), e;
}
function _i(e, t) {
  return (typeof e != "string" || !UT.test(e)) && Ae(`${t} is not a valid ID`), e;
}
function St(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Ae("noncanonical base64");
  const r = V(e);
  return (r.length < t || r.length > n || J(r) !== e) && Ae("base64 length or padding is invalid"), r;
}
function NT(e) {
  return BT + re(e);
}
function cp(e) {
  return se(new TextEncoder().encode(NT(e)));
}
function on(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || Ae("invalid upgrade expiry"), n <= 0) throw new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (n > 15e4) throw new g("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function zv(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > oo) && Ae("upgrade context exceeds its size bound"), jt(e);
    const i = An(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== Qy) && Ae("unsupported upgrade context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Ae("upgrade origin or RP does not match this sandbox");
    const o = xs(i.expiresAt, "expiresAt", 32), s = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(s) || new Date(s).toISOString() !== o) && Ae("upgrade expiry must be an exact UTC millisecond date"), St(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !HT.test(i.recipientPublicKeySha256)) && Ae("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const a = An(i.target, ["secretId", "name", "fields"], "target"), c = _i(a.secretId, "target.secretId"), d = xs(a.name, "target.name", 256);
    zT.test(d) || Ae("target.name must be a valid vault secret name"), (!Array.isArray(a.fields) || a.fields.length === 0 || a.fields.length > Hv) && Ae("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = a.fields.map((y, m) => {
      const v = xs(y, `target.fields[${m}]`, 64);
      return Lv.test(v) || Ae(`target.fields[${m}] is not a valid field name`), v <= l && Ae("target.fields must be strictly sorted and unique"), l = v, v;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && Ae("upgrade factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = i.factors.map((y) => {
      const m = An(y, ["factorId", "credentialId"], "factor"), v = _i(m.factorId, "factorId");
      St(m.credentialId, 1, 1023);
      const k = m.credentialId;
      return (v <= p || f.has(k)) && Ae("upgrade factors must have unique credentials and sorted unique IDs"), p = v, f.add(k), { factorId: v, credentialId: k };
    }), w = {
      v: 1,
      purpose: Qy,
      challengeId: _i(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: h
    };
    return new TextEncoder().encode(re(w)).length > oo && Ae("upgrade context exceeds its UTF-8 size bound"), on(w, n), w;
  } catch (r) {
    if (r instanceof g) throw r;
    Ae("upgrade context is not canonical JSON");
  }
}
function MT(e, t, n = Date.now()) {
  const r = An(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = _i(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new g("invalid_payload", "wrapMeta must be a non-empty string");
  const o = zv(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function DT(e) {
  const t = An(e, ["upgradeSessionId", "requestId", "wrapMeta", "items"], "payload"), n = _i(t.upgradeSessionId, "upgradeSessionId"), r = _i(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new g("invalid_payload", "wrapMeta must be a non-empty string");
  if (!Array.isArray(t.items) || t.items.length === 0 || t.items.length > Hv)
    throw new g("invalid_payload", "items must contain 1 to 128 blind-box entries");
  const i = t.items.map((o, s) => {
    const a = An(o, ["field", "name", "blindBox"], `items[${s}]`), c = xs(a.field, `items[${s}].field`, 64);
    Lv.test(c) || Ae(`items[${s}].field is invalid`);
    const d = xs(a.name, `items[${s}].name`, 320), l = An(a.blindBox, ["scheme", "enc", "ct"], `items[${s}].blindBox`);
    if (l.scheme !== vo)
      throw new g("invalid_payload", `items[${s}].blindBox has unsupported scheme`);
    return St(l.enc, 32, 32), St(l.ct, 16, 1024 * 1024), {
      field: c,
      name: d,
      blindBox: {
        scheme: vo,
        enc: l.enc,
        ct: l.ct
      }
    };
  });
  return { upgradeSessionId: n, requestId: r, wrapMeta: t.wrapMeta, items: i };
}
function KT(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new g("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new g("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: _i(t.upgradeSessionId, "upgradeSessionId") };
}
function ew(e) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Ae("prfUnlock must be an object");
  const t = e, n = Object.hasOwn(t, "credentialIds"), r = An(e, n ? ["credentialId", "credentialIds", "prfSalt"] : ["credentialId", "prfSalt"], "prfUnlock");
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
function vu(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function FT(e) {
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
function ks(e, t) {
  try {
    const n = An(e, ["id", "rawId", "type", "response"], "assertion"), r = St(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== vu(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Ae("assertion does not identify a frozen factor");
    const i = An(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = St(i.clientDataJSON, 1, oo), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== vu(cp(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && Ae("assertion client data does not bind this upgrade context");
    const a = St(i.authenticatorData, 37, oo), c = se(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && Ae("assertion RP or UP/UV flags are invalid"), St(i.signature, 1, oo), i.userHandle !== null && St(i.userHandle, 0, oo), on(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof g && n.code !== "standard_upgrade_context_invalid" ? n : new g("authorization_result_invalid", "invalid standard upgrade assertion");
  }
}
async function jT(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const c = await navigator.credentials.get({
      publicKey: FT(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!c) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: ks(zo(c), e) };
  }
  const r = n.credentialIds ?? [n.credentialId];
  if (r.some((c) => !e.factors.some((d) => d.credentialId === c)))
    throw new g("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = on(e), o = Math.min(12e4, Math.floor(i));
  if (o <= 0) throw new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const s = St(n.prfSalt, 16, 128), a = await Nc(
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
      assertion: ks(a.assertion, e),
      prfOutput: J(a.prfOutput),
      prfSalt: J(a.prfSalt)
    };
  } finally {
    a.prfOutput.fill(0), s.fill(0);
  }
}
function VT(e, t) {
  if (e.length !== t.length) return !1;
  let n = 0;
  for (let r = 0; r < e.length; r += 1) n |= e[r] ^ t[r];
  return n === 0;
}
async function WT(e) {
  const t = { name: e.name, kind: "static" }, n = await xi(e.plaintext, e.vmk, t), r = ki(n, e.wrapMeta, t), i = e.transformEnvelopeForTest ? e.transformEnvelopeForTest(r) : r;
  let o;
  try {
    const s = bt(i);
    if (o = await Mt(
      s.sealed,
      e.vmk,
      dn(e.name, s.recordMetadata)
    ), !VT(o, e.plaintext))
      throw new g("upgrade_self_verify_failed", "sealed envelope failed byte-for-byte self-verification");
    return i;
  } catch (s) {
    throw s instanceof g && s.code === "upgrade_self_verify_failed" ? s : new g("upgrade_self_verify_failed", "sealed envelope could not be reopened for self-verification");
  } finally {
    o?.fill(0);
  }
}
function qT() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upg_${vu(e)}`;
}
function ed(e = "upgrade session cancelled") {
  We && tr(We, e);
}
function sa() {
  Qr += 1, ed("vault locked"), ap("vault locked");
}
async function GT(e = Date.now()) {
  const t = ++Qr;
  ed("upgrade session superseded");
  const n = await jm();
  if (Qr !== t)
    throw n.destroy(), new g("upgrade_session_invalid", "sandbox upgrade session was invalidated during initialization", !0);
  ed("upgrade session superseded");
  const r = qT();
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
  if (t - We.createdAt > $T)
    throw Qr += 1, tr(We, "upgrade session expired"), new g("upgrade_session_expired", "sandbox upgrade session expired", !0);
  return We;
}
function ZT(e, t = Date.now()) {
  return aa(e, t).controller.signal;
}
async function YT(e, t, n, r = Date.now()) {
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
function XT(e, t, n, r = Date.now()) {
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
async function JT(e) {
  const t = aa(e.upgradeSessionId, e.now);
  We = null, Oo.set(t.id, t);
  try {
    Xi(t);
    const n = t.authorized;
    if (!n)
      throw new g("upgrade_session_unauthorized", "sandbox upgrade session has not been authorized");
    if (!Zr(e.wrapMeta, n.wrapMeta))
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
      Xi(t);
      let d;
      try {
        try {
          d = await t.keypair.openRaw(c.blindBox, e.requestId, c.name);
        } catch (u) {
          throw Xi(t), u;
        }
        Xi(t);
        const l = await WT({
          name: c.name,
          plaintext: d,
          vmk: e.vmk,
          wrapMeta: e.wrapMeta,
          ...e.transformEnvelopeForTest ? { transformEnvelopeForTest: (u) => e.transformEnvelopeForTest(u, c) } : {}
        });
        Xi(t), a.push({ field: c.field, name: c.name, envelope: l });
      } finally {
        d?.fill(0);
      }
    }
    return Xi(t), { envelopes: a };
  } finally {
    tr(t, "upgrade session completed");
  }
}
function Nv(e) {
  if (e === void 0) {
    Qr += 1, ed("upgrade session cancelled"), ap("upgrade session cancelled");
    return;
  }
  const t = We && We.id === e ? We : null, n = Oo.get(e) ?? null;
  !t && !n || (Qr += 1, t && tr(t, "upgrade session cancelled"), n && n !== t && tr(n, "upgrade session cancelled"));
}
const QT = /* @__PURE__ */ new Set([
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
function eO(e) {
  return typeof e == "string" && QT.has(e);
}
const tO = {
  "fbfc3007-154e-4ecc-8c0b-6e020557d7bd": { providerId: "apple_passwords", synced: !0 },
  "dd4ec289-e01d-41c9-bb89-70fa845d4bf2": { providerId: "apple_passwords", synced: !0 },
  "bada5566-a7aa-401f-bd96-45619a55120d": { providerId: "1password", synced: !0 },
  "d548826e-79b4-db40-a3d8-11116f7e8349": { providerId: "bitwarden", synced: !0 },
  "531126d6-e717-415c-9320-3d9aa6981239": { providerId: "dashlane", synced: !0 },
  "50726f74-6f6e-5061-7373-50726f746f6e": { providerId: "proton_pass", synced: !0 },
  "fdb141b2-5d84-443e-8a35-4698c205a502": { providerId: "keepassxc", synced: !1 },
  "ea9b8d66-4d01-1d21-3ce4-b6b48cb575d4": { providerId: "google_password_manager", synced: !0 },
  "adce0002-35bc-c60a-648b-0b25f1f05503": { providerId: "chrome_mac", synced: !1 }
}, nO = /* @__PURE__ */ new Set([
  "apple_passwords",
  "1password",
  "bitwarden",
  "dashlane",
  "proton_pass",
  "google_password_manager"
]), rO = /* @__PURE__ */ new Set(["usb", "nfc", "ble"]), iO = 16, oO = 128 * 1024, sO = new TextDecoder("utf-8", { fatal: !0 });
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
function os(e, t, n) {
  if (n > iO) throw new Error("CBOR nesting exceeds bound");
  const { major: r, arg: i, next: o } = sc(e, t);
  if (r === 0 || r === 1 || r === 7)
    return o;
  if (r === 2 || r === 3) {
    if (o + i > e.length) throw new Error("truncated CBOR string");
    return o + i;
  }
  if (r === 4) {
    let s = o;
    for (let a = 0; a < i; a++) s = os(e, s, n + 1);
    return s;
  }
  if (r === 5) {
    let s = o;
    for (let a = 0; a < i; a++)
      s = os(e, s, n + 1), s = os(e, s, n + 1);
    return s;
  }
  if (r === 6)
    return os(e, o, n + 1);
  throw new Error("invalid CBOR major type");
}
function aO(e) {
  const t = typeof e == "string" ? V(e) : Xs(e, "attestationObject");
  if (t.byteLength === 0 || t.byteLength > oO)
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
    const c = sO.decode(t.subarray(a.next, a.next + a.arg));
    if (o.has(c)) throw new Error(`duplicate key in attestationObject: ${c}`);
    if (o.add(c), r = a.next + a.arg, c === "authData") {
      const d = sc(t, r);
      if (d.major !== 2 || d.next + d.arg > t.length)
        throw new Error("attestationObject authData must be a definite byte string");
      i = t.slice(d.next, d.next + d.arg), r = d.next + d.arg;
    } else
      r = os(t, r, 1);
  }
  if (r !== t.length) throw new Error("trailing bytes in attestationObject");
  if (!i) throw new Error("attestationObject missing authData");
  return i;
}
function cO(e) {
  if (e.byteLength !== 16) throw new Error("AAGUID must be 16 bytes");
  const t = Array.from(e, (n) => n.toString(16).padStart(2, "0")).join("");
  return `${t.slice(0, 8)}-${t.slice(8, 12)}-${t.slice(12, 16)}-${t.slice(16, 20)}-${t.slice(20, 32)}`;
}
function dO(e) {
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
  return { aaguid: cO(e.subarray(37, 53)), authFlags: n };
}
function lO(e) {
  const t = aO(e);
  return dO(t);
}
function uO(e) {
  const t = e.aaguid.toLowerCase(), n = tO[t];
  if (n)
    return {
      aaguid: t,
      providerId: n.providerId,
      independence: "verified",
      synced: n.synced
    };
  const r = (e.transports ?? []).map((s) => String(s).toLowerCase()), i = r.some((s) => rO.has(s)), o = r.includes("internal");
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
function fO(e) {
  const t = e.response, n = t?.attestationObject;
  if (typeof n != "string" || n.length === 0)
    throw new g("authorization_result_invalid", "registration attestationObject is missing");
  const r = Array.isArray(t.transports) ? t.transports.filter((s) => typeof s == "string") : [];
  let i;
  try {
    i = lO(n);
  } catch {
    throw new g("authorization_result_invalid", "registration attestationObject is malformed");
  }
  return {
    ...uO({
      aaguid: i.aaguid,
      be: i.authFlags.be,
      transports: r
    }),
    authFlags: i.authFlags
  };
}
function pO(e) {
  const t = "credential" in e && e.credential ? e.credential : e;
  return fO(t);
}
function tw(e, t, n) {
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
  if (e && nO.has(e) && e === t.providerId)
    throw new g(
      "passkey_same_store",
      "second passkey cannot be stored in the same synced password manager"
    );
  return t;
}
const td = "vault-passkey-rotate-authorize", hO = `avibe:vault:passkey-rotate:v1
`, Mv = "vault-passkey-rotate-verify", yO = `avibe:vault:passkey-rotate-verify:v1
`, wO = `avibe:vault:passkey-rotate-context:v1
`, gO = "avibe:vault:passkey-rotate-proof:v1", mO = "avibe:vault:passkey-rotate-proof:v2", bO = "avibe:vault:passkey-rotate-proof-key:v1", Dv = 300 * 1e3, Kv = 30 * 1e3, Fv = "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945", On = new TextEncoder(), At = 65536, vO = 4096, jv = 4 * 1024 * 1024, ac = /^[0-9a-f]{64}$/, Ai = /^[A-Za-z0-9_-]{16,128}$/, nw = /^[A-Za-z0-9_-]{1,128}$/, xO = /^[A-Za-z_][A-Za-z0-9_]*$/, Vs = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/, Vv = /^[a-z][a-z0-9_]{0,63}$/, xu = /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/;
function D(e) {
  throw new g("invalid_payload", e);
}
function cr(e) {
  try {
    return e();
  } catch (t) {
    if (t instanceof g) throw t;
    D("invalid passkey rotation payload");
  }
}
function ie(e, t, n) {
  return (typeof e != "string" || !e.length || e.length > t || xu.test(e) || n && !n.test(e)) && D("invalid passkey rotation field"), e;
}
function Ei(e) {
  return (!e || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && D("expected a plain object"), e;
}
function tt(e, t, n = []) {
  const r = Ei(e);
  return (t.some((i) => !Object.hasOwn(r, i)) || Object.keys(r).some((i) => !t.includes(i) && !n.includes(i))) && D("missing or unexpected rotation fields"), r;
}
function ei(e, t = At) {
  let n = t;
  function r(o, s) {
    if ((s > 16 || --n < 0) && D("rotation JSON exceeds bounds"), typeof o == "string")
      n -= o.length, (n < 0 || xu.test(o)) && D("invalid rotation string");
    else if (o && typeof o == "object") {
      Array.isArray(o) ? (o.length > n || Object.keys(o).length !== o.length) && D("invalid rotation array") : Ei(o);
      for (const [a, c] of Object.entries(o))
        n -= a.length, (xu.test(a) || ["__proto__", "prototype", "constructor"].includes(a)) && D("unsafe rotation field"), r(c, s + 1);
    }
  }
  r(e, 0), jt(e);
  const i = JSON.stringify(e);
  return On.encode(i).length > t && D("rotation JSON exceeds byte limit"), JSON.parse(i);
}
function Ro(e) {
  (e.length > At || On.encode(e).length > At) && D("rotation JSON exceeds byte limit");
  const t = Ei(ei(JSON.parse(e))), n = (r) => r.replace(/"(?:[^"\\]|\\.)*"/g, "").split(":").length;
  return n(e) !== n(JSON.stringify(t)) && D("duplicate rotation field"), t;
}
function $e(e, t, n = t) {
  const r = ie(e, Math.ceil(n / 3) * 4), i = V(r);
  return (i.length < t || i.length > n || J(i) !== r) && D("invalid base64 field"), i;
}
function rw(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function Wv(e, t) {
  try {
    const n = V(e), r = V(t);
    return n.length > 0 && oe(n, r);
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
function qv(e) {
  return e == null || eO(e) || D("invalid existingProviderId"), e;
}
function kO(e) {
  if (e !== void 0) {
    if (e === "add" || e === "replace") return e;
    D("invalid rotation mode");
  }
}
function SO(e) {
  const t = tt(ei(e), ["daemon"]), { verificationKeys: n } = tt(t.daemon, ["verificationKeys"]);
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
function nd(e, t, n = {}) {
  const r = Je(Ro(e));
  tt(r, ["v", "copies"], ["rp_id", "vault_user_handle", "root_meta", ...t ? [] : ["scheme"]]), r.scheme !== void 0 && r.scheme !== Ts && D("unexpected wrap scheme");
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
    s ? oe(p, s) || D("mismatched passkey PRF salt across copies") : s = p, a.some((h) => oe(h, u)) && D("duplicate credential_id in rotation root"), c.some((h) => oe(h, f)) && D("duplicate nonce in rotation root"), a.push(u), c.push(f);
  }
  if (r.rp_id !== void 0 && ie(r.rp_id, 253), r.vault_user_handle !== void 0 && (n.requireEncodedHandle ?? t ? dp(r.vault_user_handle) : ie(r.vault_user_handle, 256)), r.root_meta !== void 0) {
    const d = tt(r.root_meta, ["v", "nonce", "ciphertext"]);
    d.v !== 1 && D("invalid root metadata box"), $e(d.nonce, 12), $e(d.ciphertext, 16, At);
  }
  return r;
}
function rd(e, t) {
  if (t === null)
    return ie(e, 321, Vs);
  if (ie(t, 64, Vv), e.includes(".")) {
    const r = ie(e, 321, Vs);
    return r.endsWith(`.${t}`) || D("record field does not match dotted record name"), r;
  }
  return `${ie(e, 256, xO)}.${t}`;
}
function lp(e) {
  (!Array.isArray(e) || e.length > vO) && D("rotation records must be a bounded array");
  const t = /* @__PURE__ */ new Set(), n = [];
  for (const r of e) {
    const i = tt(r, ["record_key", "name", "field", "dek_nonce", "wrapped_dek"], ["record_meta"]), o = ie(i.record_key, 256);
    t.has(o) && D("duplicate record_key in rotation records"), t.add(o);
    const s = i.field === null ? null : ie(i.field, 64, Vv), a = ie(i.name, 321, Vs), c = rd(a, s);
    $e(i.dek_nonce, 12), $e(i.wrapped_dek, 48);
    let d;
    if (i.record_meta === void 0 || i.record_meta === null)
      d = i.record_meta;
    else {
      const l = ei(i.record_meta, At);
      dn(c, l), d = l;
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
function Gv(e) {
  return [...e].map((t) => ({
    record_key: t.record_key,
    name: t.name,
    field: t.field,
    dek_nonce: t.dek_nonce,
    wrapped_dek: t.wrapped_dek
  })).sort((t, n) => t.record_key < n.record_key ? -1 : t.record_key > n.record_key ? 1 : 0);
}
function _O(e) {
  const t = Gv(e);
  return G(se(On.encode(re(t))));
}
function tn(e) {
  return cr(() => {
    const t = Je(Ro(e));
    for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
    return G(se(On.encode(re(t))));
  });
}
function up(e) {
  const { daemonSignature: t, ...n } = e;
  return re(n);
}
function Zv(e) {
  return se(On.encode(hO + up(e)));
}
function Yv(e) {
  return se(On.encode(yO + up(e)));
}
async function cc(e, {
  rotationId: t,
  serverNonce: n,
  newWrapMeta: r,
  mode: i,
  rewrappedDigest: o
}) {
  e.length !== 32 && D("invalid VMK length");
  const s = cr(() => {
    Ro(r);
    const l = lf(r), u = Je(l), f = i === void 0 ? 1 : 2, p = i === "add" ? 2 : 1, h = i === void 0 || i === "replace" && u.copies.length === 1;
    return nd(l, !0, { minCopies: p, maxCopies: f, requireEncodedHandle: h });
  });
  let a;
  i === "replace" ? (ie(o, 64, ac), a = re({
    domain: mO,
    mode: i,
    rotationId: t,
    serverNonce: n,
    newWrapMeta: s,
    rewrappedDigest: o
  })) : (o !== void 0 && D("rewrappedDigest is only valid for replace mode"), a = re({
    domain: gO,
    rotationId: t,
    serverNonce: n,
    newWrapMeta: s
  }));
  const c = await crypto.subtle.importKey("raw", e, "HKDF", !1, ["deriveKey"]), d = await crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(0), info: On.encode(bO) },
    c,
    { name: "HMAC", hash: "SHA-256", length: 256 },
    !1,
    ["sign"]
  );
  return G(new Uint8Array(await crypto.subtle.sign("HMAC", d, On.encode(a))));
}
function fp(e, t = Date.now()) {
  if (!Number.isFinite(t) || !Number.isFinite(e) || e <= t)
    throw new g("context_expired", "passkey rotation expired", !0);
}
function Nt(e, t = Date.now(), n = Dv) {
  const r = Date.parse(e);
  return fp(r, t), Math.min(n, r - t);
}
function Xv(e, t, n, r) {
  const i = tt(ei(e), [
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
    ...n === td ? ["factors"] : ["serverNonce", "newRootSha256", "factor"]
  ], [
    "daemonSignature",
    "mode",
    ...n === Mv ? ["rewrappedDigest"] : []
  ]), o = kO(i.mode);
  (i.v !== 1 || i.purpose !== n || ie(i.rpId, 253) !== t.hostname || ie(i.origin, 512) !== t.origin) && D("rotation purpose, version, origin or RP mismatch"), ie(i.vaultHost, 256), ie(i.rotationId, 128, Ai), ie(i.challengeId, 128, nw), Ai.test(ie(i.nonce, 128)) || $e(i.nonce, 32);
  const s = Date.parse(ie(i.expiresAt, 32));
  (!Number.isFinite(s) || new Date(s).toISOString() !== i.expiresAt) && D("invalid rotation expiry"), fp(s, r);
  const a = o === void 0 ? 1 : 0;
  if ((typeof i.protectedCount != "number" || !Number.isSafeInteger(i.protectedCount) || i.protectedCount < a) && D("invalid rotation protectedCount"), ie(i.oldRootSha256, 64, ac), i.daemonSignature !== void 0) {
    const d = tt(i.daemonSignature, ["alg", "keyId", "value"]);
    d.alg !== "ed25519" && D("invalid daemon signature algorithm"), ie(d.keyId, 256), ie(d.value, 130);
  }
  function c(d) {
    const l = tt(d, ["factorId", "credentialId"]);
    return ie(l.factorId, 128, nw), $e(l.credentialId, 1, 1023), l.credentialId;
  }
  return n === td ? ((!Array.isArray(i.factors) || !i.factors.length || i.factors.length > 32) && D("invalid factor set"), (new Set(i.factors.map(c)).size !== i.factors.length || new Set(i.factors.map((d) => d.factorId)).size !== i.factors.length) && D("duplicate rotation factor")) : (c(i.factor), ie(i.serverNonce, 128, Ai), ie(i.newRootSha256, 64, ac) === i.oldRootSha256 && D("rotation requires a different root"), o === "replace" ? (ie(i.rewrappedDigest, 64, ac), i.protectedCount === 0 && i.rewrappedDigest !== Fv && D("empty replace rotation must carry empty rewrappedDigest")) : i.rewrappedDigest !== void 0 && D("rewrappedDigest is only valid in replace mode")), i;
}
function AO(e) {
  const t = tt(e, ["name", "ciphertext", "nonce", "wrap_meta"]), n = {
    name: ie(t.name, 321, Vs),
    ciphertext: ie(t.ciphertext, 15e5),
    nonce: ie(t.nonce, 16),
    wrap_meta: ie(t.wrap_meta, At)
  };
  return $e(n.nonce, 12), $e(n.ciphertext, 16, 1024 * 1024 + 16), n;
}
function EO(e) {
  const t = tt(e, ["name", "ciphertext", "nonce", "wrap_meta"], ["record_key"]), n = {
    name: ie(t.name, 321, Vs),
    ciphertext: ie(t.ciphertext, 15e5),
    nonce: ie(t.nonce, 16),
    wrap_meta: ie(t.wrap_meta, At),
    ...t.record_key !== void 0 ? { record_key: ie(t.record_key, 256) } : {}
  };
  return $e(n.nonce, 12), $e(n.ciphertext, 16, 1024 * 1024 + 16), n;
}
function pp(e, t, n = Date.now()) {
  return cr(() => {
    const r = tt(e, ["context", "wrapMeta"], ["existingProviderId"]), i = Xv(r.context, t, td, n);
    i.mode === void 0 && Object.hasOwn(r, "existingProviderId") && D("existingProviderId is not valid on legacy rotation");
    const o = qv(r.existingProviderId), s = ie(r.wrapMeta, At), a = i.mode === "replace" ? 2 : 1, c = nd(s, !1, { minCopies: 1, maxCopies: a });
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
function Jv(e) {
  return cr(() => {
    const t = tt(
      e,
      ["rotationId", "serverNonce", "vaultUserHandle", "authzRegistrationOptions"],
      ["records", "existingProviderId", "allowLegacyAppleConfirm"]
    ), n = ie(t.rotationId, 128, Ai), r = ie(t.serverNonce, 128, Ai), i = ie(t.vaultUserHandle, 88);
    dp(i);
    const o = Ei(ei(t.authzRegistrationOptions, At)), s = qv(t.existingProviderId);
    t.allowLegacyAppleConfirm !== void 0 && typeof t.allowLegacyAppleConfirm != "boolean" && D("allowLegacyAppleConfirm must be a boolean");
    const a = t.allowLegacyAppleConfirm, c = t.records !== void 0 ? lp(ei(t.records, jv)) : void 0;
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
  return cr(() => {
    const r = tt(e, ["context", "stagedNewWrapMeta", "sampleRecord"]), i = Xv(r.context, t, Mv, n), o = i.mode, s = ie(r.stagedNewWrapMeta, At), a = o === "add" ? 2 : 1, c = o === void 0 ? 1 : 2, d = Je(Ro(s)), l = o === void 0 || o === "replace" && d.copies.length === 1, u = nd(s, !0, { minCopies: a, maxCopies: c, requireEncodedHandle: l });
    if ((u.rp_id !== t.hostname || tn(s) !== i.newRootSha256) && D("staged rotation root mismatch"), o === "add" ? u.copies[1].credential_id !== i.factor.credentialId && D("staged add root second copy does not match verification factor") : o === "replace" ? u.copies.some((m) => m.credential_id === i.factor.credentialId) || D("staged replace root does not contain verification factor") : u.copies[0].credential_id !== i.factor.credentialId && D("staged rotation root mismatch"), i.protectedCount === 0)
      return r.sampleRecord !== null && D("sampleRecord must be null when protectedCount is 0"), { context: i, stagedNewWrapMeta: s, sampleRecord: null };
    r.sampleRecord === null && D("sampleRecord is required when protectedCount > 0");
    const f = AO(r.sampleRecord), p = Ro(f.wrap_meta), h = bt(f);
    $e(h.sealed.dek_nonce, 12), $e(h.sealed.wrapped_dek, 48);
    const w = tn(h.vmkWrapMeta), y = nd(h.vmkWrapMeta, !1, { minCopies: 1, maxCopies: o === void 0 ? 1 : 2 });
    return o === "replace" ? (w !== i.newRootSha256 && w !== i.oldRootSha256 || w === i.oldRootSha256 && y.copies.some((m) => m.credential_id === i.factor.credentialId) || y.rp_id && y.rp_id !== t.hostname || y.root_meta && !u.root_meta || re(p.record_meta) !== re(h.recordMetadata)) && D("invalid replace rotation sample or root transition") : o === "add" ? (w !== i.oldRootSha256 || y.copies.length !== 1 || y.rp_id && y.rp_id !== t.hostname || y.root_meta && !u.root_meta || y.copies[0].credential_id !== u.copies[0].credential_id || y.copies[0].credential_id === i.factor.credentialId || re(p.record_meta) !== re(h.recordMetadata)) && D("invalid add rotation sample or root transition") : (w !== i.oldRootSha256 || y.rp_id && y.rp_id !== t.hostname || y.root_meta && !u.root_meta || y.copies[0].credential_id === i.factor.credentialId || re(p.record_meta) !== re(h.recordMetadata)) && D("invalid rotation sample or root transition"), { context: i, stagedNewWrapMeta: s, sampleRecord: f };
  });
}
function Qv(e) {
  return cr(() => {
    const t = tt(e, ["rotationId", "records"], ["sampleRecord", "vaultUserHandle"]), n = ie(t.rotationId, 128, Ai), r = lp(ei(t.records, jv)), i = t.sampleRecord === void 0 || t.sampleRecord === null ? t.sampleRecord : EO(t.sampleRecord), o = t.vaultUserHandle !== void 0 ? ie(t.vaultUserHandle, 256) : void 0;
    return {
      rotationId: n,
      records: r,
      ...i !== void 0 ? { sampleRecord: i } : {},
      ...o !== void 0 ? { vaultUserHandle: o } : {}
    };
  });
}
function ex(e) {
  return globalThis.location ?? { hostname: e.rpId, origin: e.origin };
}
function tx(e, t, n) {
  try {
    const r = ei(e, At * 4);
    tt(r, ["type", "id", "rawId", "response"]);
    const i = tt(r.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"]), o = Ro(new TextDecoder("utf-8", { fatal: !0 }).decode($e(i.clientDataJSON, 1, At))), s = t.purpose === td ? Zv(t) : Yv(t), a = $e(i.authenticatorData, 37, At);
    return (r.type !== "public-key" || r.rawId !== n || r.id !== rw($e(n, 1, 1023)) || o.type !== "webauthn.get" || o.origin !== t.origin || o.challenge !== rw(s) || (a[32] & 5) !== 5 || !oe(a.subarray(0, 32), se(On.encode(t.rpId)))) && D("rotation assertion binding mismatch"), $e(i.signature, 1, At), i.userHandle !== null && $e(i.userHandle, 1, 64), r;
  } catch {
    throw new g("authorization_result_invalid", "invalid passkey rotation assertion");
  }
}
async function nx(e, t, n) {
  const r = e.daemonSignature;
  try {
    const i = await Xn(t, n);
    if (!i && !r) return null;
    if (i && r && qm({
      rootMetadata: SO(i),
      keyId: r.keyId,
      signature: r.value,
      message: wO + up(e)
    })) return i;
  } catch {
  }
  throw new g("context_signature_invalid", "rotation daemon signature is invalid");
}
let Ot = null, Co = 0;
function IO() {
  return Co;
}
function Ii(e, t) {
  Ot === e && (Ot = null), clearTimeout(e.timer), e.oldVmk?.fill(0), e.oldVmk = null, e.authorizingPrfOutput?.fill(0), e.authorizingPrfOutput = null, e.oldPrfSalt?.fill(0), e.oldPrfSalt = null, e.controller.abort(new g("authorization_cancelled", t, !0));
}
function yp(e = "passkey rotation cancelled") {
  ++Co, Ot && Ii(Ot, e);
}
kd(() => yp("vault lifecycle reset"));
function rx() {
  return Ot !== null;
}
function ke(e, t = Date.now()) {
  if (Ot !== e || e.controller.signal.aborted)
    throw new g("authorization_cancelled", "passkey rotation cancelled", !0);
  if (!Number.isFinite(t) || t >= e.expiresAtMs)
    throw Ii(e, "passkey rotation expired"), new g("context_expired", "passkey rotation expired", !0);
}
function Li(e, t) {
  const n = Ot;
  if (!n || n.rotationId !== e || n.phase !== "authorized")
    throw new g("rotation_session_invalid", "no matching authorized rotation", !0);
  return ke(n, t), n;
}
function wp(e) {
  return Li(e).controller.signal;
}
function PO(e, t) {
  return Li(e, t).vaultHost;
}
function TO(e, t = Date.now()) {
  const n = Li(e, t);
  return Math.max(1, n.expiresAtMs - t);
}
function OO(e, t) {
  const n = Li(e, t);
  if ((n.mode === "add" || n.mode === "replace" && n.oldCopies.length === 2) && n.oldPrfSalt)
    return J(n.oldPrfSalt);
}
function bi(e, t) {
  const n = cr(() => dp(t)), r = e.oldVaultUserHandle;
  let i;
  if (r)
    try {
      i = V(r);
    } catch {
    }
  if (r && (r === t || oe(On.encode(r), n)) || i && oe(i, n) || e.oldUserId && oe(V(e.oldUserId), n))
    throw new g("rotation_user_handle_reused", "replacement requires a distinct user handle");
}
function RO(e) {
  const t = ie(e, 1368, /^[A-Za-z0-9+/_-]+={0,2}$/);
  /[+/]/.test(t) && /[-_]/.test(t) && D("mixed excludeCredentials id alphabets");
  const n = V(t), r = t.replace(/-/g, "+").replace(/_/g, "/"), i = J(n);
  return (!n.length || n.length > 1023 || r !== i && r !== i.replace(/=+$/, "")) && D("invalid excludeCredentials id encoding"), n;
}
function _l(e, t) {
  const n = Li(e.rotationId, t);
  n.mode === void 0 && (e.records !== void 0 || e.existingProviderId !== void 0 || e.allowLegacyAppleConfirm !== void 0) && D("legacy rotation does not accept records, existingProviderId, or allowLegacyAppleConfirm"), n.mode !== "replace" && e.records !== void 0 && D("records are only accepted in replace mode"), n.existingProviderId !== null && e.existingProviderId !== void 0 && e.existingProviderId !== n.existingProviderId && D("existingProviderId mismatch between authorize and create"), (n.mode === "add" || n.mode === "replace" && n.oldCopies.length === 2) && n.oldVaultUserHandle || bi(n, e.vaultUserHandle);
  const i = e.authzRegistrationOptions, o = Object.hasOwn(i, "webauthn") ? Ei(i.webauthn) : i;
  if (bi(n, ie(Ei(o.user).id, 88)), n.mode === "add" || n.mode === "replace" && n.oldCopies.length === 2) {
    const s = o.excludeCredentials;
    (!Array.isArray(s) || s.length !== 1) && D("excludeCredentials must contain strictly the single surviving/existing credential");
    const a = Ei(s[0]);
    a.type !== "public-key" && D("excludeCredentials entry must have type public-key");
    const c = cr(() => RO(a.id)), d = V(n.oldCredentialId);
    oe(c, d) || D("excludeCredentials id must match the surviving/existing credential");
  } else if (n.mode === "replace" && n.oldCopies.length === 1) {
    const s = o.excludeCredentials;
    s !== void 0 && (!Array.isArray(s) || s.length !== 0) && D("1-key replace must not exclude existing credentials");
  }
}
async function CO(e) {
  if (e.expectedGeneration !== void 0 && e.expectedGeneration !== Co)
    throw new g("authorization_cancelled", "passkey rotation cancelled", !0);
  const t = e.now ?? Date.now(), { context: n, wrapMeta: r, existingProviderId: i } = pp(
    {
      context: e.context,
      wrapMeta: e.wrapMeta,
      ...e.existingProviderId !== void 0 ? { existingProviderId: e.existingProviderId } : {}
    },
    ex(e.context),
    t
  ), o = Je(r);
  let s = 0;
  if (n.mode === "replace" && o.copies.length === 2) {
    const h = n.factors[0].credentialId;
    s = o.copies.findIndex((w) => w.credential_id === h), s < 0 && D("authorizing factor not found in 2-key root");
  }
  const a = o.copies[s], c = a.credential_id, d = tx(e.assertion, n, c), l = n.mode === "add" || n.mode === "replace" && o.copies.length === 2, u = {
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
    expiresAtMs: Math.min(t + Dv, Date.parse(n.expiresAt))
  }, f = new Uint8Array(e.prfOutput), p = Ot;
  ++Co, Ot = u, p && Ii(p, "rotation superseded");
  try {
    ke(u, e.now), u.timer = setTimeout(() => Ii(u, "passkey rotation expired"), u.expiresAtMs - (e.now ?? Date.now()));
    const h = await qn(r, { kind: "passkey", prfOutput: f, prfSalt: e.prfSalt, ...No(d) });
    return u.oldVmk = h, ke(u, e.now), u.existingRootMeta = await nx(n, r, h), ke(u, e.now), u.phase = "authorized", { rotationId: n.rotationId, challengeId: n.challengeId, assertion: d };
  } catch (h) {
    throw Ii(u, "rotation authorization failed"), h;
  } finally {
    f.fill(0);
  }
}
async function ix(e, t, n, r, i) {
  if (r.protectedCount === 0)
    return e.length !== 0 && D("records must be empty when protectedCount is 0"), { rewrappedRecords: [], rewrappedDigest: Fv };
  e.length < r.protectedCount && D("rotation records count is smaller than protectedCount");
  const o = [];
  for (const c of e) {
    const d = rd(c.name, c.field), l = dn(d, c.record_meta ?? void 0), u = await J_(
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
  const s = Gv(o), a = _O(s);
  return { rewrappedRecords: s, rewrappedDigest: a };
}
function Al(e, t) {
  const n = "credential" in e && e.credential ? e.credential : e;
  if (typeof n.rawId != "string" || !Wv(n.rawId, t))
    throw new g("authorization_result_invalid", "registration rawId does not match created credentialId");
  return pO(e);
}
async function BO(e) {
  const { rotationId: t, serverNonce: n, vaultUserHandle: r, rpId: i, prfOutput: o, prfSalt: s, now: a } = e, c = Ot?.phase === "authorized" ? Ot : null;
  let d, l, u;
  try {
    const f = Li(t, a);
    f.phase = "creating";
    const p = f.oldVmk;
    ie(n, 128, Ai);
    const h = e.createdCredential.credentialId;
    cr(() => $e(h, 1, 1023)), i !== f.rpId && D("replacement RP mismatch"), f.oldCopies.some((R) => R.credential_id !== void 0 && Wv(R.credential_id, h)) && D("replacement credential matches an existing credential"), f.existingProviderId !== null && e.existingProviderId !== void 0 && e.existingProviderId !== f.existingProviderId && D("existingProviderId mismatch between authorize and create");
    const w = e.existingProviderId ?? f.existingProviderId;
    if (f.mode === void 0) {
      (e.records !== void 0 || e.existingProviderId !== void 0 || e.allowLegacyAppleConfirm !== void 0) && D("legacy rotation does not accept records, existingProviderId, or allowLegacyAppleConfirm"), bi(f, r);
      const R = f.existingRootMeta, z = { kind: "passkey", prfOutput: o, prfSalt: s, credentialId: h }, K = await ql(p, [z]);
      ke(f, a);
      let E = fs(K, { rpId: i, vaultUserHandle: r });
      if (R) {
        const S = await ps(p, R, E);
        ke(f, a), E = hs(E, S);
        const b = await Xn(E, p);
        ke(f, a), re(b) !== re(R) && D("replacement metadata did not authenticate");
      }
      d = await qn(E, z), ke(f, a), oe(d, p) || D("replacement VMK did not authenticate"), d.fill(0), d = void 0;
      const I = await cc(p, { rotationId: t, serverNonce: n, newWrapMeta: E });
      return ke(f, a), { rotationId: t, newWrapMeta: E, tag1: I };
    }
    if (!e.createdRegistration)
      throw new g("authorization_result_invalid", "createdRegistration is required for explicit passkey rotation");
    if (f.mode === "add") {
      if (e.records !== void 0 && D("add mode does not accept records"), (!f.oldPrfSalt || !f.authorizingPrfOutput || f.oldCopies.length !== 1) && D("add session state is incomplete"), (s.length !== 32 || !oe(s, f.oldPrfSalt)) && D("add passkey must use the existing shared prf_salt"), oe(o, f.authorizingPrfOutput))
        throw new g("passkey_same_store", "second passkey returned identical PRF output");
      const R = tw(
        w,
        Al(e.createdRegistration, h),
        { allowLegacyAppleConfirm: e.allowLegacyAppleConfirm === !0 }
      ), z = { ...f.oldCopies[0] }, K = V(z.nonce), E = await us(
        p,
        { kind: "passkey", prfOutput: o, prfSalt: f.oldPrfSalt, credentialId: h },
        { forbiddenNonces: [K] }
      );
      ke(f, a);
      const I = JSON.stringify({ v: 1, copies: [z, E] }), S = f.oldVaultUserHandle ?? r;
      f.oldVaultUserHandle || bi(f, S);
      let b = fs(I, { rpId: i, vaultUserHandle: S });
      if (f.existingRootMeta) {
        const T = await ps(p, f.existingRootMeta, b);
        ke(f, a), b = hs(b, T);
        const _ = await Xn(b, p);
        ke(f, a), re(_) !== re(f.existingRootMeta) && D("add metadata did not authenticate");
      }
      d = await qn(b, {
        kind: "passkey",
        prfOutput: f.authorizingPrfOutput,
        prfSalt: f.oldPrfSalt,
        credentialId: z.credential_id
      }), ke(f, a), oe(d, p) || D("existing copy VMK self-test failed"), d.fill(0), d = void 0, l = await qn(b, {
        kind: "passkey",
        prfOutput: o,
        prfSalt: f.oldPrfSalt,
        credentialId: h
      }), ke(f, a), oe(l, p) || D("new copy VMK self-test failed"), l.fill(0), l = void 0, tn(b) === tn(f.oldWrapMeta) && D("add rotation did not produce a new root");
      const P = await cc(p, { rotationId: t, serverNonce: n, newWrapMeta: b, mode: "add" });
      return ke(f, a), {
        rotationId: t,
        newWrapMeta: b,
        tag1: P,
        ...R ? { provider: R } : {}
      };
    }
    const y = e.records !== void 0 ? lp(e.records) : [];
    u = Bs(), oe(u, p) && (u.fill(0), u = Bs()), oe(u, p) && D("fresh VMK collided with old VMK");
    const m = f.oldCopies.length === 2;
    let v, k, x;
    if (m) {
      if ((!f.oldPrfSalt || !f.authorizingPrfOutput) && D("2-key replace session state is incomplete"), (s.length !== 32 || !oe(s, f.oldPrfSalt)) && D("2-key replace must keep the existing shared prf_salt"), oe(o, f.authorizingPrfOutput))
        throw new g("passkey_same_store", "replacement passkey returned identical PRF output to surviving passkey");
      v = tw(
        w,
        Al(e.createdRegistration, h),
        { allowLegacyAppleConfirm: e.allowLegacyAppleConfirm === !0 }
      );
      const R = V(f.authorizingCopyNonce), z = await us(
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
      oe(K, R) && D("surviving copy nonce did not change during VMK renewal");
      const E = await us(
        u,
        { kind: "passkey", prfOutput: o, prfSalt: f.oldPrfSalt, credentialId: h },
        { forbiddenNonces: [R, K] }
      );
      ke(f, a), k = JSON.stringify({ v: 1, copies: [z, E] }), x = f.oldVaultUserHandle ?? r, f.oldVaultUserHandle || bi(f, x);
    } else {
      bi(f, r);
      const R = V(f.oldCopies[0].prf_salt);
      (s.length !== 32 || oe(s, R)) && D("1-key replace requires a fresh 32-byte prf_salt"), v = Al(e.createdRegistration, h), k = await ql(u, [{ kind: "passkey", prfOutput: o, prfSalt: s, credentialId: h }]), ke(f, a), x = r;
    }
    let A = fs(k, { rpId: i, vaultUserHandle: x });
    if (f.existingRootMeta) {
      const R = await ps(u, f.existingRootMeta, A);
      ke(f, a), A = hs(A, R);
      const z = await Xn(A, u);
      ke(f, a), re(z) !== re(f.existingRootMeta) && D("replacement metadata did not authenticate");
    }
    m && (d = await qn(A, {
      kind: "passkey",
      prfOutput: f.authorizingPrfOutput,
      prfSalt: f.oldPrfSalt,
      credentialId: f.oldCredentialId
    }), ke(f, a), oe(d, u) || D("surviving copy VMK_new self-test failed"), d.fill(0), d = void 0), l = await qn(A, {
      kind: "passkey",
      prfOutput: o,
      prfSalt: m ? f.oldPrfSalt : s,
      credentialId: h
    }), ke(f, a), oe(l, u) || D("new copy VMK_new self-test failed"), l.fill(0), l = void 0, tn(A) === tn(f.oldWrapMeta) && D("replace rotation did not produce a new root");
    const { rewrappedRecords: $, rewrappedDigest: H } = await ix(y, p, u, f, a), L = await cc(u, {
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
    c && Ii(c, "rotation creation finished"), u?.fill(0), d?.fill(0), l?.fill(0), o.fill(0);
  }
}
async function $O(e) {
  const t = Ot?.phase === "authorized" ? Ot : null;
  let n, r, i;
  try {
    const o = Qv({
      rotationId: e.rotationId,
      records: e.records,
      ...e.sampleRecord !== void 0 ? { sampleRecord: e.sampleRecord } : {},
      ...e.vaultUserHandle !== void 0 ? { vaultUserHandle: e.vaultUserHandle } : {}
    }), s = Li(o.rotationId, e.now);
    if (s.mode !== "replace" || s.oldCopies.length !== 2 || !s.authorizingPrfOutput || !s.oldPrfSalt)
      throw new g("rotation_session_invalid", "revoke requires an authorized 2-key replace session");
    s.phase = "revoking";
    const a = s.oldVmk;
    s.protectedCount === 0 ? o.sampleRecord !== void 0 && o.sampleRecord !== null && D("sampleRecord must be null when protectedCount is 0") : o.sampleRecord || D("sampleRecord is required for revoke self-test when protectedCount > 0"), n = Bs(), oe(n, a) && (n.fill(0), n = Bs()), oe(n, a) && D("fresh VMK collided with old VMK");
    const c = V(s.authorizingCopyNonce), d = await us(
      n,
      {
        kind: "passkey",
        prfOutput: s.authorizingPrfOutput,
        prfSalt: s.oldPrfSalt,
        credentialId: s.oldCredentialId
      },
      { forbiddenNonces: [c] }
    );
    ke(s, e.now), oe(V(d.nonce), c) && D("surviving copy nonce did not change during revoke VMK renewal");
    const l = JSON.stringify({ v: 1, copies: [d] }), u = s.oldVaultUserHandle ?? o.vaultUserHandle;
    let f = u ? fs(l, { rpId: s.rpId, vaultUserHandle: u }) : JSON.stringify({ ...Je(l), rp_id: s.rpId });
    if (s.existingRootMeta) {
      const w = await ps(n, s.existingRootMeta, f);
      ke(s, e.now), f = hs(f, w);
      const y = await Xn(f, n);
      ke(s, e.now), re(y) !== re(s.existingRootMeta) && D("revoke metadata did not authenticate");
    }
    r = await qn(f, {
      kind: "passkey",
      prfOutput: s.authorizingPrfOutput,
      prfSalt: s.oldPrfSalt,
      credentialId: s.oldCredentialId
    }), ke(s, e.now), oe(r, n) || D("surviving copy revoke VMK_new self-test failed"), r.fill(0), r = void 0, tn(f) === tn(s.oldWrapMeta) && D("revoke did not produce a new root");
    const { rewrappedRecords: p, rewrappedDigest: h } = await ix(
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
        (x) => rd(x.name, x.field) === w.name && x.dek_nonce === y.sealed.dek_nonce && x.wrapped_dek === y.sealed.wrapped_dek
      ), m || D("revoke sampleRecord does not match any rewrapped record"), (m.dek_nonce !== y.sealed.dek_nonce || m.wrapped_dek !== y.sealed.wrapped_dek || rd(m.name, m.field) !== w.name) && D("revoke sampleRecord metadata mismatch");
      const v = p.find((x) => x.record_key === m.record_key);
      v || D("revoke rewrapped record missing for sampleRecord");
      const k = dn(w.name, y.recordMetadata);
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
    t && Ii(t, "rotation revoke finished"), i?.fill(0), r?.fill(0), n?.fill(0);
  }
}
async function UO(e) {
  if (rx())
    throw new g("rotation_fresh_sandbox_required", "verify in a fresh sandbox");
  const t = Co, { context: n, stagedNewWrapMeta: r, sampleRecord: i } = hp({
    context: e.context,
    stagedNewWrapMeta: e.stagedNewWrapMeta,
    sampleRecord: e.sampleRecord
  }, ex(e.context), e.now), o = tx(e.assertion, n, n.factor.credentialId), s = () => {
    if (t !== Co) throw new g("authorization_cancelled", "rotation verification cancelled", !0);
    fp(Date.parse(n.expiresAt), e.now);
  }, a = new Uint8Array(e.prfOutput);
  let c, d;
  try {
    if (c = await qn(r, { kind: "passkey", prfOutput: a, prfSalt: e.prfSalt, ...No(o) }), s(), await nx(n, r, c), s(), i !== null) {
      const y = bt(i), m = dn(i.name, y.recordMetadata);
      if (n.mode === "replace") {
        d = await Mt(y.sealed, c, m);
        try {
          s();
        } finally {
          d.fill(0), d = void 0;
        }
      } else {
        const v = await ff(y.sealed, c, m);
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
function id(e) {
  return e && typeof e == "object" && (Object.values(e).forEach(id), Object.freeze(e)), e;
}
function HO(e) {
  const t = { ciphertext: e.ciphertext, nonce: e.nonce, wrap_meta: e.wrap_meta };
  return jt(t), G(se(new TextEncoder().encode(re(t))));
}
function ox(e) {
  Cf({ context: e.context, expectedPurpose: "reveal", secret: { name: e.material.name, kind: "static" } });
  const t = e.context.release, n = t?.envelopeHash;
  if (!t || t.name !== e.material.name || !n || typeof n != "object" || Array.isArray(n))
    throw new g("invalid_reveal_binding", "reveal approval does not bind this envelope");
  const r = n;
  if (Object.keys(r).length !== 2 || r.alg !== "sha256" || typeof r.digest != "string" || !/^[0-9a-f]{64}$/.test(r.digest) || r.digest !== HO(e.material.envelope))
    throw new g("invalid_reveal_binding", "reveal approval does not bind this envelope");
}
const LO = /* @__PURE__ */ new Set(["material", "context", "fieldType"]), zO = /* @__PURE__ */ new Set(["name", "envelope", "kind"]), NO = /* @__PURE__ */ new Set(["ciphertext", "nonce", "wrap_meta"]);
function El(e, t, n) {
  for (const r of Object.keys(e))
    if (!t.has(r)) throw new g("invalid_payload", `${n} has unknown fields`);
}
function MO(e) {
  jt(e);
  const t = dc(structuredClone(e));
  El(t, LO, "reveal request");
  const n = dc(t.material);
  if (El(n, zO, "reveal material"), n.kind !== void 0 && n.kind !== null && n.kind !== "static")
    throw new g("invalid_payload", "reveal material kind must be static");
  const r = dc(n.envelope);
  El(r, NO, "reveal envelope");
  let i;
  if (t.fieldType !== void 0) {
    if (t.fieldType !== "secret" && t.fieldType !== "totp")
      throw new g("invalid_payload", "reveal fieldType must be secret or totp");
    i = t.fieldType;
  }
  const o = id({
    material: { name: Wa(n.name), envelope: {
      ciphertext: Wa(r.ciphertext),
      nonce: Wa(r.nonce),
      wrap_meta: Wa(r.wrap_meta)
    } },
    context: Rf(t.context),
    ...i !== void 0 ? { fieldType: i } : {}
  });
  return ox(o), o;
}
const ku = 128, DO = /^[A-Za-z_][A-Za-z0-9_]*$/, sx = /^[a-z][a-z0-9_]{0,63}$/;
function KO(e) {
  const t = e.indexOf("."), n = t < 0 ? e : e.slice(0, t), r = t < 0 ? null : e.slice(t + 1);
  if (!DO.test(n) || r !== null && !sx.test(r))
    throw new g("invalid_payload", "reveal record name is invalid");
  return { secret: n, field: r };
}
function FO(e) {
  jt(e);
  const t = dc(e), n = !Object.hasOwn(t, "items");
  if (!n) {
    for (const c of Object.keys(t))
      if (c !== "items" && c !== "defaultFieldLabel") throw new g("invalid_payload", "reveal request has unknown fields");
  }
  const r = n ? [t] : t.items;
  if (!Array.isArray(r) || r.length < 1 || r.length > ku)
    throw new g("invalid_payload", `reveal items must hold 1 to ${ku} fields`);
  const i = n ? void 0 : t.defaultFieldLabel;
  if (i !== void 0 && (typeof i != "string" || !sx.test(i)))
    throw new g("invalid_payload", "reveal defaultFieldLabel is invalid");
  const o = /* @__PURE__ */ new Set();
  let s;
  const a = r.map((c) => {
    const d = MO(c), l = KO(d.material.name);
    if (s !== void 0 && l.secret !== s) throw new g("invalid_payload", "reveal items must belong to one secret");
    if (o.has(d.material.name)) throw new g("invalid_payload", "reveal items must be distinct fields");
    return s = l.secret, o.add(d.material.name), id({ ...d, field: l.field });
  });
  return id({ secret: s, items: a, ...i !== void 0 ? { defaultFieldLabel: i } : {} });
}
const iw = 30, ow = 6, sw = 300, jO = 512, VO = 4096;
function WO(e) {
  const t = e.trim().toUpperCase();
  if (t === "SHA1" || t === "SHA-1") return "SHA-1";
  if (t === "SHA256" || t === "SHA-256") return "SHA-256";
  if (t === "SHA512" || t === "SHA-512") return "SHA-512";
  throw new Error("unsupported TOTP algorithm");
}
function qO(e) {
  return e >= 65 && e <= 90 ? e - 65 : e >= 97 && e <= 122 ? e - 97 : e >= 50 && e <= 55 ? e - 50 + 26 : -1;
}
function aw(e) {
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
      const u = qO(l);
      if (u < 0) throw new Error("invalid Base32 character in TOTP secret");
      t.push(u);
    }
    if (t.length === 0) throw new Error("TOTP Base32 secret is empty");
    const r = t.length % 8;
    if (r === 1 || r === 3 || r === 6) throw new Error("invalid Base32 length");
    const i = Math.floor(t.length * 5 / 8);
    if (i === 0) throw new Error("TOTP Base32 secret decoded to zero bytes");
    if (i > jO) throw new Error("TOTP secret exceeds maximum length");
    const o = new Uint8Array(i);
    let s = 0, a = 0, c = 0;
    for (let d = 0; d < t.length; d += 1)
      a = a << 5 | t[d], c += 5, c >= 8 && (c -= 8, o[s++] = a >>> c & 255);
    return o.subarray(0, s);
  } finally {
    t.fill(0);
  }
}
function GO(e) {
  if (e.length > VO) throw new Error("TOTP seed input exceeds maximum length");
  const t = e.trim();
  if (!t) throw new Error("TOTP seed input is empty");
  if (t.slice(0, 10).toLowerCase() === "otpauth://") {
    const n = t.slice(10), r = n.indexOf("?");
    if (r < 0) throw new Error("otpauth URI is missing query parameters");
    if (n.slice(0, r).split("/")[0]?.toLowerCase() !== "totp") throw new Error("only otpauth://totp URIs are supported");
    const o = n.indexOf("#", r + 1), s = o >= 0 ? n.slice(r + 1, o) : n.slice(r + 1), a = new URLSearchParams(s), c = a.get("secret");
    if (!c) throw new Error("otpauth URI is missing secret parameter");
    const d = a.get("algorithm"), l = d && d.trim() ? WO(d) : "SHA-1", u = a.get("digits");
    let f = ow;
    if (u !== null && u.trim() !== "") {
      const w = Number(u.trim());
      if (w !== 6 && w !== 8) throw new Error("TOTP digits must be 6 or 8");
      f = w;
    }
    const p = a.get("period");
    let h = iw;
    if (p !== null && p.trim() !== "") {
      const w = Number(p.trim());
      if (!Number.isInteger(w) || w < 1 || w > sw)
        throw new Error(`TOTP period must be between 1 and ${sw} seconds`);
      h = w;
    }
    return {
      secret: aw(c),
      algorithm: l,
      digits: f,
      period: h
    };
  }
  return {
    secret: aw(t),
    algorithm: "SHA-1",
    digits: ow,
    period: iw
  };
}
function ZO(e) {
  e?.secret.fill(0);
}
function YO(e) {
  const t = Math.floor(e.length / 2);
  return t > 0 ? `${e.slice(0, t)} ${e.slice(t)}` : e;
}
async function Il(e, t) {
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
const XO = "••••••••";
function qa(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function JO(e) {
  return ft(async (t) => {
    const n = [], r = [], i = [];
    try {
      if (t.aborted) throw qa(t);
      if (e.abortSignal?.aborted) throw qa(e.abortSignal);
      const o = e.rows.length === 1, s = e.rows.length > 0 && e.rows.every((v) => v.fieldType === "totp"), a = Io(
        s ? "plaintext.totpTitle" : "plaintext.title",
        He(e.name),
        s ? "plaintext.totpBody" : "plaintext.body"
      ), c = document.createElement("div");
      c.className = "secret-rows";
      const d = Wc();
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
            I = GO(y(v)), n.push(I);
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
            let _ = null, O = null, C = null, B = null, U = "", M = -1;
            i.push(() => {
              _ = null, O = null, C = null, B = null;
            });
            const N = (j) => {
              const Y = Math.floor(j / b.period);
              return _ && _.counter === Y && j < _.expiresAtUnix ? _ : O && O.counter === Y && j < O.expiresAtUnix ? (_ = O, O = null, _) : null;
            }, F = (j, Y) => {
              if (p) return;
              j.code !== U && (U = j.code, P.textContent = YO(j.code));
              const X = Math.max(1, j.expiresAtUnix - Y);
              X !== M && (M = X, T.textContent = ee("plaintext.totpCountdown", { seconds: X }), X <= 5 ? T.classList.add("secret-row-totp-timer-urgent") : T.classList.remove("secret-row-totp-timer-urgent"));
              const fe = j.counter + 1;
              !O && B !== fe && (B = fe, Il(b, j.expiresAtUnix).then(
                (ue) => {
                  p || (O = { counter: fe, code: ue.code, expiresAtUnix: ue.expiresAtUnix });
                },
                () => {
                  B === fe && (B = null);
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
              C !== X && (C = X, Il(b, j).then((fe) => {
                p || (_ = { counter: X, code: fe.code, expiresAtUnix: fe.expiresAtUnix }, O = null, B = null, F(_, Math.floor(Date.now() / 1e3)));
              }, () => {
                p || (C === X && (C = null), P.textContent = "", T.textContent = ee("plaintext.totpInvalid"));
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
                  for (const fe of f) fe.reset();
                  ne(S, "plaintext.copied"), S.setAttribute("aria-label", ee("plaintext.copiedRow", { label: x })), l(null);
                }
              };
              let X;
              if (v.prepareCopy && !Z)
                X = v.prepareCopy(j.signal).then(() => {
                  j.signal.aborted || p || (Z = !0, l(o ? "plaintext.copyReady" : Ye("plaintext.copyReadyRow", { label: x })));
                });
              else {
                const fe = N(Math.floor(Date.now() / 1e3));
                fe ? X = u(fe.code).then(Y) : X = Il(b, Math.floor(Date.now() / 1e3)).then((ue) => {
                  if (!(j.signal.aborted || p))
                    return u(ue.code);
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
          E.setAttribute("aria-hidden", "true"), E.textContent = XO;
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
      for (const o of n) ZO(o);
      for (const o of e.rows) o.value.fill(0);
      Id();
    }
  });
}
function ax(e) {
  const t = Tc(e);
  if (t.v !== 1 || !Array.isArray(t.copies) || t.copies.length === 0 || ["record_meta", "dek_nonce", "wrapped_dek"].some((n) => Object.hasOwn(t, n)) || t.scheme !== void 0 && t.scheme !== "machine-aesgcm-v1") throw new Error("protected HD requires an existing base/root wrap");
  for (const n of t.copies) {
    const r = nn(n);
    if (r.kind !== "passkey" || r.kdf !== "webauthn-prf-hkdf-sha256" || r.credential_id !== void 0 && (typeof r.credential_id != "string" || r.credential_id.length === 0)) throw new Error("invalid protected HD passkey copy");
    hi(r.prf_salt, [32]), hi(r.nonce, [12]), hi(r.wrapped, [48]);
  }
  return e;
}
function cw(e) {
  const t = Tc(e);
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return re(t);
}
function cx(e, t, n) {
  const r = nn(e);
  kn(r, ["envelope", "accounts", "expectedAccount0"]);
  const i = nn(r.envelope);
  if (kn(i, ["ciphertext", "nonce", "wrap_meta"]), typeof i.ciphertext != "string" || typeof i.nonce != "string" || typeof i.wrap_meta != "string") throw new Error("invalid protected HD envelope");
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(t)) throw new Error("invalid protected HD name");
  const o = i, s = bt(o);
  if (s.recordMetadata?.kind !== "hd-seed" || cw(o.wrap_meta) !== cw(n)) throw new Error("protected HD result root mismatch");
  const a = Bi({ kind: "hd-seed", profile: bo, accounts: r.accounts });
  if (re(a) !== re(s.recordMetadata)) throw new Error("protected HD result table mismatch");
  const c = nn(r.expectedAccount0);
  kn(c, ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"]);
  const d = wd(a.accounts[0]);
  if (re(c) !== re(d)) throw new Error("protected HD result account0 mismatch");
  return { envelope: { ...o }, accounts: a.accounts, expectedAccount0: d };
}
async function QO(e) {
  e.assertCurrent(), ax(e.wrapMeta);
  const t = Bm(e.words, e.passphrase);
  let n, r, i;
  try {
    const o = Ps(t.seed);
    e.assertCurrent();
    const s = { kind: "hd-seed", profile: bo, accounts: o }, a = dn(e.name, s);
    n = T_(t);
    const c = await xi(n, e.vmk, a);
    e.assertCurrent();
    const l = { envelope: ki(c, e.wrapMeta, a), accounts: o, expectedAccount0: wd(o[0]) };
    r = await Mt(c, e.vmk, a), e.assertCurrent(), i = Om(r);
    const u = (p, h) => p.length === h.length && p.every((w, y) => w === h[y]);
    if (!u(i.entropy, t.entropy) || !u(i.seed, t.seed) || i.passphraseRequired !== t.passphraseRequired || re(Ps(i.seed)) !== re(o)) throw new Error("protected HD creation reopen mismatch");
    const f = cx(l, e.name, e.wrapMeta);
    return e.assertCurrent(), f;
  } finally {
    n?.fill(0), r?.fill(0), Wl(i), Wl(t);
  }
}
const dx = 21e5;
function lx(e) {
  try {
    const t = nn(e);
    if (kn(t, ["name", "mode", "wrapMeta"]), typeof t.name != "string" || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(t.name) || t.mode !== "create" && t.mode !== "import") throw new Error("invalid protected HD name/mode");
    return { name: t.name, mode: t.mode, wrapMeta: ax(t.wrapMeta) };
  } catch {
    throw new g("invalid_payload", "sealHdWallet requires only name, create/import mode and an existing base root");
  }
}
function Ri(e) {
  const t = e.deadlineAt - Date.now();
  if (!Number.isSafeInteger(e.deadlineAt) || t <= 0 || t > dx) throw new g("authorization_window_timeout", "protected HD window expired", !0);
  return t;
}
function e8(e) {
  const t = nn(e);
  if (kn(t, ["kind", "name", "mode", "wrapMeta", "deadlineAt"]), t.kind !== "protected-hd-wallet" || typeof t.deadlineAt != "number") throw new g("invalid_payload", "invalid protected HD window request");
  const r = { ...lx({ name: t.name, mode: t.mode, wrapMeta: t.wrapMeta }), kind: "protected-hd-wallet", deadlineAt: t.deadlineAt };
  return Ri(r), Object.freeze(r);
}
function od(e, t) {
  try {
    const n = nn(e);
    if (kn(n, ["kind", "envelope", "accounts", "expectedAccount0"]), n.kind !== "sealed-hd-wallet") throw new Error("invalid result kind");
    return Ri(t), { kind: "sealed-hd-wallet", ...cx({ envelope: n.envelope, accounts: n.accounts, expectedAccount0: n.expectedAccount0 }, t.name, t.wrapMeta) };
  } catch (n) {
    throw n instanceof g ? n : new g("authorization_result_invalid", "protected HD result is invalid");
  }
}
async function t8(e, t, n) {
  const r = new AbortController(), i = () => t.reason instanceof Error ? t.reason : new g("authorization_cancelled", "protected HD operation cancelled", !0), o = () => r.abort(i());
  t.addEventListener("abort", o, { once: !0 }), t.aborted && o();
  const s = () => {
    if (r.signal.aborted) throw r.signal.reason;
    Ri(e);
  };
  let a, c;
  const d = (l) => c ? Promise.reject(new g("authorization_result_invalid", "protected HD wallet is already being sealed")) : (c = (async () => {
    let u, f, p, h = [];
    try {
      s(), h = Nr(e.wrapMeta);
      const w = await So(h, Xe(), r.signal);
      u = w.prfOutput, f = w.prfSalt, s(), p = await qn(e.wrapMeta, {
        kind: "passkey",
        prfOutput: u,
        prfSalt: f,
        ...w.credentialId ? { credentialId: w.credentialId } : {},
        ...w.uv !== void 0 ? { uv: w.uv } : {},
        ...w.authFlags ? { authFlags: w.authFlags } : {}
      }), s();
      const y = await QO({ name: e.name, words: l.words, passphrase: l.passphrase, vmk: p, wrapMeta: e.wrapMeta, assertCurrent: s });
      if (s(), re(y.accounts) !== re(l.reviewedAccounts)) throw new g("authorization_result_invalid", "protected HD reviewed account table changed");
      a = od({ kind: "sealed-hd-wallet", ...y }, e);
    } finally {
      u?.fill(0), f?.fill(0), p?.fill(0), h.forEach((w) => w.prfSalt.fill(0)), l.words = "", l.passphrase = "", l.reviewedAccounts = [];
    }
  })(), c);
  try {
    if (s(), await n(e, r.signal, d), c && await c, s(), !a) throw new g("authorization_result_invalid", "protected HD wallet was not sealed");
    return od(a, e);
  } catch (l) {
    throw r.abort(l), c && await c.catch(() => {
    }), l;
  } finally {
    t.removeEventListener("abort", o);
  }
}
const n8 = [12, 15, 18, 21, 24];
function Su(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean);
}
const r8 = new Set(Ho);
function i8(e, t = 3) {
  for (let n = Math.min(4, e.length); n >= 1; n -= 1) {
    const r = e.slice(0, n), i = Ho.filter((o) => o.startsWith(r));
    if (i.length > 0) return i.slice(0, t);
  }
  return [];
}
function dw(e) {
  const t = Su(e);
  if (t.length === 0) return { ok: !1, reason: "empty" };
  const n = t.findIndex((r) => !r8.has(r));
  return n >= 0 ? { ok: !1, reason: "unknown-word", position: n + 1, word: t[n], suggestions: i8(t[n]) } : n8.includes(t.length) ? A_(t.join(" "), Ho) ? { ok: !0, words: t } : { ok: !1, reason: "checksum" } : { ok: !1, reason: "count", count: t.length };
}
function o8(e, t = Math.random) {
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
    for (; l.length < 2; ) l.push(s(a) ?? s(Ho));
    const u = [d, ...l];
    for (let f = u.length - 1; f > 0; f -= 1) {
      const p = Math.floor(t() * (f + 1));
      [u[f], u[p]] = [u[p], u[f]];
    }
    return { position: c, options: u, answer: d };
  });
}
const lw = (e, t) => e.every((n) => t[n.position] === n.answer);
async function s8(e, t) {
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
function a8() {
  const e = new Uint32Array(1);
  return crypto.getRandomValues(e), e[0] / 2 ** 32;
}
function c8(e, t = a8) {
  return o8(e, t);
}
function te(e, t, n) {
  const r = document.createElement(e);
  return r.className = `${t} dynamic`, n !== void 0 && ne(r, n), r;
}
function ux(e) {
  const t = document.createElement(e);
  return t.className = e === "textarea" ? "field textarea" : "field", t.setAttribute("autocomplete", "off"), t.setAttribute("autocapitalize", "off"), t.setAttribute("autocorrect", "off"), t.setAttribute("spellcheck", "false"), t instanceof HTMLInputElement && (t.type = "password"), t;
}
const sd = "http://www.w3.org/2000/svg", d8 = ["M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0", "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0"], l8 = [
  "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
  "M14.084 14.158a3 3 0 0 1-4.242-4.242",
  "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
  "m2 2 20 20"
];
function u8(e) {
  const t = document.createElementNS(sd, "svg"), n = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true"
  };
  for (const [r, i] of Object.entries(n)) t.setAttribute(r, i);
  for (const r of e ? l8 : d8) {
    const i = document.createElementNS(sd, "path");
    i.setAttribute("d", r), t.append(i);
  }
  return t;
}
function f8(e) {
  const t = document.createElementNS(sd, "svg");
  for (const [r, i] of Object.entries({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })) t.setAttribute(r, i);
  const n = document.createElementNS(sd, "path");
  return n.setAttribute("d", e ? "m6 9 6 6 6-6" : "m9 18 6-6-6-6"), t.append(n), t;
}
let p8 = 0;
function Pl(e) {
  const t = te("div", "hd-field"), n = `hd-passphrase-${++p8}`, r = te("label", "hd-field-label", e);
  r.htmlFor = n;
  const i = te("div", "hd-secret-row"), o = ux("input");
  o.id = n;
  const s = document.createElement("button");
  s.type = "button", s.className = "hd-reveal", s.setAttribute("aria-controls", n);
  const a = te("span", "hd-reveal-label"), c = (d) => {
    o.type = d ? "text" : "password", s.setAttribute("aria-pressed", String(d)), ne(a, d ? "hd.hideValue" : "hd.showValue"), s.textContent = "", s.append(u8(d), a);
  };
  return s.addEventListener("click", () => c(o.type === "password")), c(!1), i.append(o, s), t.append(r, i), { wrap: t, input: o, toggle: s, hide: () => c(!1) };
}
function h8(e, t, n) {
  return t === "" || !n && t.length < e.length ? "hint" : e === t ? "match" : "mismatch";
}
function Ji(e, ...t) {
  const n = te("div", `hd-notice hd-notice-${e}`);
  return n.setAttribute("role", e === "error" ? "alert" : "note"), t.forEach((r, i) => n.append(te("span", i === 0 && t.length > 1 ? "hd-notice-lead" : "hd-notice-text", r))), n;
}
function Tl(e) {
  const t = te("ol", "hd-stepper");
  return fx(t, "hd.stepsLabel"), ["hd.stepSetup", "hd.stepBackup", "hd.stepCheck"].forEach((n, r) => {
    const i = r + 1, o = document.createElement("li");
    o.className = i < e ? "done" : i === e ? "current" : "", i === e && o.setAttribute("aria-current", "step");
    const s = document.createElement("span");
    s.className = "hd-step-dot", s.textContent = i < e ? "✓" : String(i);
    const a = document.createElement("span");
    a.className = "hd-step-name", ne(a, n), o.append(s, a), t.append(o);
  }), t;
}
function fx(e, t) {
  const n = document.createElement("span");
  ne(n, t), e.setAttribute("aria-label", n.textContent ?? "");
}
function uw(e, t, n) {
  const r = te("div", "hd-fold"), i = document.createElement("button");
  i.type = "button", i.className = "hd-fold-header";
  const o = te("span", "hd-fold-chevron");
  o.setAttribute("aria-hidden", "true");
  const s = te("span", "hd-fold-title", e), a = te("span", "hd-fold-hint");
  i.append(o, s, a);
  const c = te("div", "hd-fold-body"), d = () => {
    i.setAttribute("aria-expanded", String(n)), o.textContent = "", o.append(f8(n)), c.hidden = !n, a.hidden = n, ne(a, n ? He("") : t());
  };
  return i.addEventListener("click", () => {
    n = !n, d();
  }), d(), r.append(i, c), { wrap: r, body: c, refresh: d };
}
function fw(e, t = {}) {
  const n = te("ol", "hd-words");
  return fx(n, "hd.stepBackup"), t.hidden && (n.classList.add("hd-words-hidden"), n.setAttribute("aria-hidden", "true")), e.forEach((r, i) => {
    const o = document.createElement("li");
    t.bad === i && (o.className = "bad");
    const s = document.createElement("span");
    s.className = "hd-word-index", s.textContent = String(i + 1);
    const a = document.createElement("span");
    t.hidden ? ne(a, "hd.hiddenWord") : a.textContent = r, o.append(s, a), n.append(o);
  }), n;
}
function y8(e) {
  const t = wd(e), n = te("div", "hd-addresses"), r = [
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
function pw(e, t) {
  const n = Bm(e, t);
  try {
    return Ps(n.seed);
  } finally {
    Wl(n);
  }
}
const w8 = 250, g8 = (e, t, n) => new Promise((r, i) => {
  const o = [];
  let s = [], a = "", c = "", d = "", l = [], u = {}, f = [], p = !1, h = !1, w = 0;
  const y = () => {
    for (const _ of o.splice(0)) _();
  }, m = (_, O) => (y(), w += 1, Io(_, O)), v = (_) => {
    if (!p) {
      p = !0, t.removeEventListener("abort", k), y(), s = [], a = "", c = "", d = "";
      for (const O of l)
        O.answer = "", O.options.fill("");
      l = [], u = {}, f = [], Id(), _();
    }
  }, k = () => v(() => i(t.reason instanceof Error ? t.reason : new Error("operation-cancelled")));
  if (t.aborted) {
    k();
    return;
  }
  t.addEventListener("abort", k, { once: !0 });
  const x = "hd.title", A = He(e.name), $ = (_, O, C = !1, B = !1) => {
    const U = w;
    _.addEventListener("click", () => {
      if (!(p || U !== w || h && !B))
        try {
          O();
        } catch (M) {
          v(() => i(M));
        }
    }, { once: C });
  }, H = (_, O, C = "input") => {
    const B = w;
    _.addEventListener(C, (U) => {
      if (!(p || B !== w || h))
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
  }, E = (_, O, C, B) => {
    if (h) return;
    h = !0;
    for (const M of ["input", "textarea", "button"])
      _.querySelectorAll(M).forEach((N) => {
        N !== O && (N.disabled = !0);
      });
    ne(C, "hd.working"), n(B).then(() => v(r), (M) => v(() => i(M)));
  }, I = () => {
    const _ = () => !!(a || c);
    let O = !1;
    const C = () => h8(a, c, O), B = () => {
      const j = C();
      return j === "mismatch" ? "hd.passphraseMismatch" : j === "match" ? "hd.passphraseMatch" : a !== c ? "hd.passphraseConfirmPending" : "hd.passphraseHint";
    }, U = uw("hd.passphraseTitle", () => a !== c ? B() : _() ? "hd.passphraseSet" : "hd.passphraseFolded", _()), M = Pl("hd.passphraseLabel"), N = Pl("hd.passphraseAgain");
    M.input.value = a, N.input.value = c;
    for (const j of [M, N])
      z(j.input), o.push(j.hide);
    const F = te("p", "hd-hint"), W = () => {
      c === "" && (O = !1);
      const j = C() === "mismatch";
      F.className = `hd-hint dynamic${j ? " hd-error" : C() === "match" ? " hd-ok" : ""}`, F.setAttribute("role", j ? "alert" : "status"), N.input.setAttribute("aria-invalid", String(j)), ne(F, B());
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
    de(_.card, Tl(1)), de(_.card, te("p", "hd-hint", "hd.generateHint"));
    const O = I(), C = Ht("hd.generateCta"), B = () => {
      a = O.fields[0].input.value, c = O.fields[1].input.value, O.refresh(), C.disabled = a !== c;
    };
    O.fields.forEach((U) => H(U.input, B)), O.refresh(), C.disabled = a !== c, $(C, () => {
      if (a === c) {
        if (s.length === 0) {
          const U = new Uint8Array(16);
          try {
            crypto.getRandomValues(U), s = R_(U).split(" ");
          } finally {
            U.fill(0);
          }
        }
        l.length === 0 && (l = c8(s)), b();
      }
    }), de(_.card, O.wrap), de(_.card, C), de(_.card, R());
  }, b = () => {
    const _ = m(x, A);
    de(_.card, Tl(2)), de(_.card, te("p", "hd-step-title", Ye("hd.backupTitle", { count: s.length }))), de(_.card, te("p", "hd-hint", "hd.backupBody"));
    const O = te("div", "hd-backup");
    K(O);
    let C = !1;
    const B = (N) => {
      O.textContent = "";
      const F = te("div", "hd-words-frame");
      if (F.append(fw(s, { hidden: N })), N) {
        const X = te("div", "hd-reveal-overlay"), fe = L(Ye("hd.backupShow", { count: s.length }));
        fe.classList.add("hd-inline"), $(fe, () => B(!1)), X.append(fe, te("span", "hd-reveal-note", "hd.backupScreen")), F.append(X), O.append(F);
        return;
      }
      const W = te("div", "hd-word-tools"), Z = L(C ? "hd.backupCopied" : "hd.backupCopy");
      Z.classList.add("hd-inline");
      const j = w;
      $(Z, () => {
        s8(s.join(" "), () => !p && j === w).then((X) => {
          !X || p || j !== w || (C = !0, ne(Z, "hd.backupCopied"));
        }, () => {
        });
      });
      const Y = L("hd.backupHide");
      Y.classList.add("hd-inline"), $(Y, () => B(!0)), W.append(Z, Y, te("span", "hd-hint", "hd.backupClipboard")), O.append(F, W);
    };
    B(!0), de(_.card, O), a && de(_.card, Ji("warning", "hd.passphraseBackupReminder")), de(_.card, Ji("note", "hd.backupAgentNote"));
    const U = L("hd.back");
    $(U, () => {
      u = {}, S();
    }, !0);
    const M = Ht("hd.backupDone");
    $(M, () => P(), !0), de(_.card, M), de(_.card, U), de(_.card, R());
  }, P = () => {
    const _ = m(x, A);
    f = pw(s.join(" "), a), de(_.card, Tl(3)), de(_.card, te("p", "hd-step-title", "hd.checkTitle")), de(_.card, te("p", "hd-hint", "hd.checkBody"));
    const O = te("div", "hd-problem"), C = Ht("hd.createCta");
    C.classList.add("hd-gated");
    const B = () => {
      const F = l.find((W) => u[W.position] && u[W.position] !== W.answer);
      O.textContent = "", F && O.append(Ji("error", Ye("hd.checkWrong", { position: F.position }), Ye("hd.checkWrongHint", { position: F.position }))), C.disabled = h || !lw(l, u);
    };
    for (const F of l) {
      const W = te("div", "hd-quiz");
      W.setAttribute("role", "radiogroup");
      const Z = te("span", "hd-field-label", Ye("hd.checkWord", { position: F.position }));
      Z.id = `hd-quiz-${F.position}`, W.setAttribute("aria-labelledby", Z.id), W.append(Z);
      const j = F.options.map((Y) => {
        const X = document.createElement("button");
        return X.type = "button", X.className = "hd-option", X.setAttribute("role", "radio"), X.setAttribute("aria-checked", "false"), X.textContent = Y, $(X, () => {
          u = { ...u, [F.position]: Y }, j.forEach((fe) => {
            const ue = fe === X;
            fe.setAttribute("aria-checked", String(ue)), fe.classList.remove("selected", "wrong"), ue && fe.classList.add(Y === F.answer ? "selected" : "wrong");
          }), B();
        }), X;
      });
      W.append(...j), K(W), de(_.card, W);
    }
    B();
    const U = Wc(), M = L("hd.checkAgain"), N = R();
    $(M, () => {
      u = {}, f = [], b();
    }, !0), $(C, () => {
      C.disabled || !lw(l, u) || E(_.card, N, U, { words: s.join(" "), passphrase: a, reviewedAccounts: f });
    }), de(_.card, O), de(_.card, te("p", "hd-hint", "hd.passkeyNote")), de(_.card, U), de(_.card, C), de(_.card, M), de(_.card, N);
  }, T = () => {
    const _ = m(x, A);
    de(_.card, te("p", "hd-hint", "hd.importHint"));
    const O = te("label", "hd-field"), C = te("span", "hd-field-label", "hd.importLabel"), B = ux("textarea");
    B.rows = 3;
    const U = document.createElement("span");
    ne(U, "hd.importPlaceholder"), B.placeholder = U.textContent ?? "", B.value = d, z(B), O.append(C, B);
    const M = te("div", "hd-import-words"), N = te("div", "hd-import-verdict"), F = te("div", "hd-import-passphrase"), W = te("div", "hd-preview");
    for (const Fe of [M, N, W]) K(Fe);
    const Z = uw("hd.importPassphrase", () => "hd.importPassphraseFolded", !!a), j = Pl("hd.passphraseLabel");
    j.input.value = a, z(j.input), o.push(j.hide), Z.body.append(j.wrap, te("p", "hd-hint", "hd.importPassphraseHint")), F.append(Z.wrap);
    const Y = Wc(), X = Ht("hd.importCta"), fe = R();
    X.classList.add("hd-gated");
    let ue = dw(d), Ne = null, vt, dr = 0;
    o.push(() => {
      vt !== void 0 && clearTimeout(vt), vt = void 0, dr += 1, Ne = null;
    });
    const zi = () => ue.ok ? { words: Cm(ue.words.join(" ")), passphrase: a } : null, Px = () => {
      N.textContent = "";
      const Fe = Su(d);
      if (M.textContent = "", Fe.length > 0 ? M.append(fw(Fe, { bad: !ue.ok && ue.reason === "unknown-word" ? ue.position - 1 : void 0 })) : M.append(te("p", "hd-hint", "hd.importLocal")), ue.ok)
        N.append(te("p", "hd-hint hd-ok", Ye("hd.importOk", { count: ue.words.length })));
      else if (ue.reason === "unknown-word") {
        const lr = Ji(
          "error",
          Ye("hd.importUnknown", { position: ue.position, word: ue.word }),
          ...ue.suggestions[0] ? [Ye("hd.importDidYouMean", { word: ue.suggestions[0] })] : []
        );
        if (ue.suggestions.length > 0) {
          const ur = te("div", "hd-suggestions"), Fo = ue.position;
          for (const _p of ue.suggestions) {
            const zd = L(Ye("hd.importUse", { word: _p }));
            zd.classList.add("hd-inline"), $(zd, () => {
              d = Su(d).map((Tx, Ox) => Ox === Fo - 1 ? _p : Tx).join(" "), B.value = d, Ld();
            }), ur.append(zd);
          }
          lr.append(ur);
        }
        N.append(lr);
      } else ue.reason === "checksum" ? N.append(Ji("error", Ye("hd.importChecksum", { count: Fe.length }), "hd.importChecksumHint")) : ue.reason === "count" && N.append(Ji("error", Ye("hd.importCount", { count: ue.count })));
      F.hidden = !ue.ok;
    }, kp = () => {
      W.textContent = "";
      const Fe = zi();
      if (X.disabled = h || !Ne || !Fe || Ne.words !== Fe.words || Ne.passphrase !== Fe.passphrase, !Ne || X.disabled) return;
      const lr = te("div", "hd-preview-box"), ur = te("p", "hd-preview-title");
      ur.append(te("span", "hd-account-index", Ye("hd.accountIndex", { account: 0 })), te("span", "", "hd.importPreviewTitle")), lr.append(ur, y8(Ne.accounts[0]), te("p", "hd-hint", "hd.btcTaprootInfo"), te("p", "hd-hint", "hd.importPreviewHint")), W.append(lr);
    }, Sp = () => {
      vt !== void 0 && clearTimeout(vt), vt = void 0, Ne = null, dr += 1, kp();
      const Fe = zi();
      if (!Fe) return;
      const lr = dr, ur = w;
      vt = setTimeout(() => {
        if (vt = void 0, !(p || ur !== w || lr !== dr))
          try {
            const Fo = pw(Fe.words, Fe.passphrase);
            if (p || ur !== w || lr !== dr) return;
            Ne = { ...Fe, accounts: Fo }, kp();
          } catch (Fo) {
            v(() => i(Fo));
          }
      }, w8);
    }, Ld = () => {
      ue = dw(d), Px(), Sp();
    };
    H(B, () => {
      d = B.value, Ld();
    }), H(j.input, () => {
      a = j.input.value, Sp();
    }), $(X, () => {
      const Fe = zi();
      X.disabled || !Fe || !Ne || Ne.words !== Fe.words || Ne.passphrase !== Fe.passphrase || E(_.card, fe, Y, { words: Fe.words, passphrase: Fe.passphrase, reviewedAccounts: Ne.accounts });
    }), Ld(), de(_.card, O), de(_.card, M), de(_.card, N), de(_.card, F), de(_.card, W), de(_.card, te("p", "hd-hint", "hd.passkeyNote")), de(_.card, Y), de(_.card, X), de(_.card, fe);
  };
  try {
    e.mode === "create" ? S() : T();
  } catch (_) {
    v(() => i(_));
  }
}), px = `avibe-vault-setup:v1:${Re.buildHash}:`, m8 = `avibe-vault-setup-result:${Re.buildHash}:`, b8 = `avibe-vault-setup-error:${Re.buildHash}:`, v8 = 300 * 1e3, Kn = 300 * 1e3, hw = 30 * 1e3, x8 = 8 * 1e3, k8 = 5 * 1e3, S8 = 1500, me = new Fx();
let yw = !1;
function _8(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return (t.locale === "en" || t.locale === "zh") && (t.theme === "light" || t.theme === "dark");
}
function hx(e) {
  if (!_8(e))
    throw new g("invalid_payload", "appearance must include locale and theme");
  return e;
}
function A8(e) {
  return e == null ? null : hx(e);
}
function Bd(e) {
  const t = rE(e.locale);
  document.documentElement.setAttribute("data-theme", e.theme), t && aE();
}
function yx() {
  const e = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  return { locale: iE(), theme: e };
}
function Rn(e) {
  if (typeof e != "object" || e === null)
    throw new g("invalid_payload", "request payload must be an object");
  return e;
}
function wx(e, t) {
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
function E8(e) {
  const t = gp(e, "envelope");
  return {
    ciphertext: _e(t.ciphertext, "envelope.ciphertext"),
    nonce: _e(t.nonce, "envelope.nonce"),
    wrap_meta: _e(t.wrap_meta, "envelope.wrap_meta")
  };
}
function I8(e) {
  const t = gp(e, "material");
  return { name: _e(t.name, "material.name"), envelope: E8(t.envelope) };
}
function P8(e) {
  const t = e == null ? {} : Rn(e);
  return { wrapMeta: wx(t.wrapMeta, "wrapMeta") };
}
function gx(e) {
  const t = Rn(e), n = !!t.existingProtectedVault;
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
    ...t.policy !== void 0 ? { policy: mf(t.policy) } : {}
  };
}
function T8(e) {
  const t = Rn(e);
  return {
    wrapMeta: _e(t.wrapMeta, "wrapMeta"),
    ...t.policy !== void 0 ? { policy: mf(t.policy) } : {},
    ...t.preferredCredentialId !== void 0 ? { preferredCredentialId: _e(t.preferredCredentialId, "preferredCredentialId") } : {}
  };
}
function O8(e) {
  const t = Rn(e);
  if (!Array.isArray(t.items) || t.items.length === 0)
    throw new g("invalid_payload", "approveRelease requires a non-empty items array");
  return { items: t.items.map((n) => pT(n, I8)) };
}
function R8(e) {
  const t = Rn(e);
  if (t.operation !== "delete_secret") throw new g("invalid_payload", "deleteAuthzAssertion only supports delete_secret");
  return {
    challengeId: _e(t.challengeId, "challengeId"),
    operation: "delete_secret",
    secretName: _e(t.secretName, "secretName"),
    webauthn: t.webauthn
  };
}
function mx() {
  if (typeof crypto.randomUUID == "function") return crypto.randomUUID();
  const e = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(e, (t) => t.toString(16).padStart(2, "0")).join("");
}
async function ww(e) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(e)));
}
function C8(e) {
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
function B8(e) {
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
async function gw(e) {
  const t = Cn(e.abortSignals);
  try {
    await Promise.race([
      YA(Nr(e.wrapMeta), Xe(), e.challenge, t.signal).catch((n) => {
        throw t.signal.aborted ? B8(e.abortSignals) : n;
      }),
      ...e.abortSignals.map((n) => C8(n))
    ]);
  } finally {
    t.cleanup();
  }
}
async function $d(e) {
  await ft(async (t) => {
    const n = async (o, s) => {
      const a = Cn([t, ...e.abortSignal ? [e.abortSignal] : []]);
      try {
        const c = await Ft(
          {
            prompt: mw(e),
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
    await je(Tv(mw(e), "common.continue"), t, void 0, n);
  });
}
function mw(e) {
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
function $8(e) {
  if ("kind" in e && e.kind === "protected-display")
    return {
      ...e,
      rows: e.rows.map(({ copyChallenge: n, ...r }) => ({ ...r, ...n ? { copyChallenge: J(n) } : {} }))
    };
  if ("kind" in e) return e;
  const t = nT(e.prompt);
  return nv(t), { ...e, prompt: t };
}
function U8(e) {
  const t = Rn(e);
  if (!t) throw new g("invalid_payload", "authorization request must be an object");
  if (t.kind === "protected-hd-wallet") return e8(t);
  if (t.kind === "protected-display") {
    for (const r of Object.keys(t))
      if (!["kind", "name", "rows", "wrapMeta", "notAfter"].includes(r)) throw new g("invalid_payload", "display request has unknown fields");
    if (!Array.isArray(t.rows) || t.rows.length < 1 || t.rows.length > ku)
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
    const i = Bv(t.context, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    return {
      kind: "signing-policy-downgrade",
      context: i,
      ...Object.hasOwn(t, "prfProbe") ? { prfProbe: zc(t.prfProbe, i.factors.map((o) => o.credentialId)) } : {}
    };
  }
  if (t.kind === "standard-reveal") {
    const r = Object.hasOwn(t, "prfProbe") ? ["kind", "context", "prfProbe"] : ["kind", "context"];
    if (Object.keys(t).length !== r.length || !r.every((o) => Object.hasOwn(t, o)))
      throw new g("invalid_payload", "standard reveal authorization request has unknown fields");
    const i = Uv(t.context, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    return {
      kind: "standard-reveal",
      context: i,
      ...Object.hasOwn(t, "prfProbe") ? { prfProbe: zc(t.prfProbe, i.factors.map((o) => o.credentialId)) } : {}
    };
  }
  if (t.kind === "standard-upgrade") {
    const r = Object.hasOwn(t, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"];
    if (Object.keys(t).length !== r.length || !r.every((i) => Object.hasOwn(t, i)))
      throw new g("invalid_payload", "standard upgrade authorization request has unknown fields");
    return {
      kind: "standard-upgrade",
      context: zv(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: ew(t.prfUnlock) } : {}
    };
  }
  if (t.kind === "standard-upgrade-key") {
    const r = Object.hasOwn(t, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"];
    if (Object.keys(t).length !== r.length || !r.every((i) => Object.hasOwn(t, i)))
      throw new g("invalid_payload", "standard upgrade key authorization request has unknown fields");
    return {
      kind: "standard-upgrade-key",
      context: zb(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: ew(t.prfUnlock) } : {}
    };
  }
  if (t.kind === "standard-upgrade-key-verify") {
    if (Object.keys(t).length !== 3 || !Object.hasOwn(t, "context") || !Object.hasOwn(t, "stagedEnvelope"))
      throw new g("invalid_payload", "standard upgrade key verify request has unknown fields");
    const r = Nb(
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
    const a = Jv({
      rotationId: t.rotationId,
      serverNonce: "0".repeat(32),
      vaultUserHandle: t.vaultUserHandle,
      authzRegistrationOptions: t.authzRegistrationOptions
    });
    try {
      Sf({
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
  return nv(t.prompt), {
    prompt: oT(t.prompt),
    wrapMeta: _e(t.wrapMeta, "wrapMeta"),
    passkey: n,
    ...t.keepOpen === !0 ? { keepOpen: !0 } : {}
  };
}
function H8(e) {
  return Ow("authorize", e, yx());
}
function bw(e) {
  if (e.kind !== "unlock" || !Object.hasOwn(e, "prfOutput") || !Object.hasOwn(e, "prfSalt") || Object.keys(e).some((n) => !["kind", "prfOutput", "prfSalt", "credentialId", "uv", "authFlags"].includes(n)))
    throw new g("authorization_result_invalid", "authorization result kind is invalid");
  if (e.uv !== void 0 && typeof e.uv != "boolean")
    throw new g("authorization_result_invalid", "authorization result uv is invalid");
  const t = Tw(e.authFlags);
  return {
    kind: "unlock",
    prfOutput: _e(e.prfOutput, "result.prfOutput"),
    prfSalt: _e(e.prfSalt, "result.prfSalt"),
    ...e.credentialId !== void 0 ? { credentialId: _e(e.credentialId, "result.credentialId") } : {},
    ...e.uv !== void 0 ? { uv: e.uv } : {},
    ...t ? { authFlags: t } : {}
  };
}
function L8(e, t) {
  const n = Rn(e);
  if (!n) throw new g("authorization_result_invalid", "authorization result is invalid");
  if ("kind" in t) {
    if (t.kind === "protected-hd-wallet") return od(n, t);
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
          prfProbe: ZA(n.prfProbe)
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
    if (t.kind === "standard-upgrade-key-verify") return bw(n);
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
  return n.kind === "confirmed" ? { kind: "confirmed" } : bw(n);
}
function Ft(e, t, n, r = {}) {
  const { onKeepOpen: i, knownTarget: o, onPosted: s } = r;
  ss(t);
  const a = !!i && (!("kind" in e) || e.kind === "passkey-rotate-authorize"), c = "kind" in e && e.kind === "protected-hd-wallet" ? e : void 0, d = "kind" in e && e.kind === "standard-reveal" ? e : void 0, l = "kind" in e && e.kind === "standard-upgrade" ? e : void 0, u = "kind" in e && e.kind === "standard-upgrade-key" ? e : void 0, f = "kind" in e && e.kind === "standard-upgrade-key-verify" ? e : void 0, p = "kind" in e && e.kind === "passkey-rotate-authorize" ? e : void 0, h = "kind" in e && e.kind === "passkey-rotate-create" ? e : void 0, w = "kind" in e && e.kind === "passkey-rotate-verify" ? e : void 0;
  if (c && Ri(c), d && _n(d.context), l && on(l.context), u && et(u.context.expiresAt), f && et(f.context.expiresAt, Date.now(), 33e4), p && Nt(p.context.expiresAt), h && (!Number.isFinite(h.expiresAtMs) || h.expiresAtMs <= Date.now()))
    throw new g("context_expired", "passkey rotation expired", !0);
  w && Nt(w.context.expiresAt);
  const y = n ?? mx(), m = `avibe-vault-authorization-${y}`;
  return new Promise((v, k) => {
    let x = null, A = !1, $ = null, H = null, L = null, R = null;
    const z = () => b(() => k(ze(t))), K = () => b(() => k(new g("authorization_cancelled", "requesting sandbox was unloaded", !0))), E = () => new g("authorization_window_closed", "authorization window was closed", !0), I = (P) => {
      x = P, H = setInterval(() => {
        !P.closed || L || (L = setTimeout(() => b(() => k(E())), 2500));
      }, 500);
    }, S = (P) => {
      if (P.origin !== window.location.origin) return;
      const T = P.data;
      if (!(!T || T.id !== y || !Qi(T.build)) && (!x && n && T.type === "authorization-ready" && P.source && (R && clearTimeout(R), R = null, I(P.source)), P.source === x))
        if (T.type === "authorization-ready") {
          R && clearTimeout(R), R = null;
          try {
            const _ = a && (!("kind" in e) || e.kind === "passkey-rotate-authorize") ? { ...e, keepOpen: !0 } : e;
            x?.postMessage(
              {
                type: "authorization-request",
                build: Re,
                id: y,
                request: $8(_)
              },
              window.location.origin
            ), s?.();
          } catch (_) {
            b(() => k(_));
          }
        } else if (T.type === "authorization-approved")
          try {
            const _ = L8(T.result, e);
            if (a && i) {
              const O = x, C = {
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
                i(C), v(_);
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
      I(o), R = setTimeout(() => b(() => k(E())), hw);
    } else if (n)
      R = setTimeout(() => b(() => k(E())), hw);
    else {
      const P = window.open(H8(y), m, "popup,width=520,height=760");
      if (!P) {
        b(() => k(new g("authorization_popup_blocked", "authorization window was blocked", !0)));
        return;
      }
      P.focus(), I(P);
    }
    if ($ = setTimeout(
      () => b(() => k(new g("authorization_window_timeout", "authorization window timed out", !0))),
      c ? Ri(c) : d ? Math.min(Kn, _n(d.context)) : l ? Math.min(Kn, on(l.context)) : u ? Math.min(Kn, et(u.context.expiresAt)) : f ? Math.min(Kn, et(f.context.expiresAt, Date.now(), 33e4)) : p ? Math.min(Kn, Nt(p.context.expiresAt)) : h ? Math.min(Kn, Math.max(1, h.expiresAtMs - Date.now())) : w ? Math.min(Kn, Nt(w.context.expiresAt)) : Kn
    ), t) {
      if (t.aborted) {
        z();
        return;
      }
      t.addEventListener("abort", z, { once: !0 });
    }
  });
}
function z8(e) {
  return e === 0 ? "context.oneTime" : e % 60 === 0 ? Ye("context.minutes", { count: e / 60 }) : Ye("context.seconds", { count: e });
}
function Ws(e, t, n = "access") {
  const r = [];
  e.sessionLabel && r.push({ label: "context.session", value: He(e.sessionLabel) }), e.command && r.push({ label: "context.command", value: He(e.command), variant: "command" }), e.egress && r.push({ label: n === "sign" ? "context.signReturns" : "context.egress", value: He(e.egress) });
  const i = [
    ...e.source?.env?.map((o) => He(`${ee(n === "sign" ? "context.sourceRequestedName" : "context.sourceEnv")}: ${o}`)) ?? [],
    ...e.source?.tags?.map((o) => He(`${ee("context.sourceTag")}: ${o}`)) ?? [],
    ...e.source?.skills?.map((o) => He(`${ee("context.sourceSkill")}: ${o}`)) ?? []
  ];
  return i.length > 0 && r.push({ label: "context.source", values: i, variant: "chips" }), t?.agentFingerprint && r.push({ label: "context.agent", value: He(t.agentFingerprint), variant: "mono" }), t?.grantId && r.push({ label: "context.grant", value: He(t.grantId), variant: "mono" }), e.grantTtlSeconds !== void 0 && r.push({ label: "context.agentAccess", value: z8(e.grantTtlSeconds) }), r.push({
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
async function N8(e, t, n, r) {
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
function M8(e) {
  return e instanceof Error && e.message === "vault-locked";
}
function D8(e) {
  return e instanceof Error && e.message === "vault-operation-aborted";
}
function bx(e, t) {
  return M8(e) ? !0 : D8(e) && Kt(t).state === "locked";
}
async function K8(e, t = it(), n) {
  await Zb({ wrapMeta: e, currentRpId: Xe(), policy: t, abortSignal: n });
}
async function F8(e, t = it()) {
  await ft((n) => K8(e, t, n));
}
async function bp(e) {
  let t;
  try {
    await $d({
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
async function j8(e, t) {
  if (Kt(e).state !== "unlocked") {
    if (!e) throw new Error("vault-locked");
    await F8(e);
  }
  return await $i(t, { renewOnSuccess: !0, ...e ? { expectedWrapMeta: e } : {} });
}
async function vx(e) {
  const t = Kt(e.bindRoot ? void 0 : e.wrapMeta).state, n = it(), r = Ov({ tier: e.tier, vaultState: t, policy: n });
  let i = !1, o;
  const s = async () => {
    const c = e.bindRoot ? Lo(e.wrapMeta) : void 0;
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
      const u = await $i(
        async (f, p, h) => {
          const w = await e.buildPrompt(f, p, h);
          return r.confirm && !d && (await $d({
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
    if (!e.bindRoot && r.passkey !== "unlock" && bx(c, e.wrapMeta))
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
function V8(e) {
  return J(new TextEncoder().encode(JSON.stringify(e))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function W8(e) {
  return gx(JSON.parse(new TextDecoder().decode(V(e))));
}
function q8(e, t) {
  return Ow("setup", e, yx(), { req: V8(t) });
}
function Ol(e) {
  const t = Rn(e);
  return {
    credentialId: _e(t.credentialId, "credentialId"),
    ...t.authzRegistration !== void 0 ? { authzRegistration: t.authzRegistration } : {}
  };
}
function Ud(e) {
  return `${m8}${e}`;
}
function Hd(e) {
  return `${b8}${e}`;
}
function vw(e) {
  try {
    localStorage.removeItem(Ud(e)), localStorage.removeItem(Hd(e));
  } catch {
  }
}
function G8(e, t) {
  try {
    localStorage.setItem(Ud(e), JSON.stringify({ build: Re, result: t })), localStorage.removeItem(Hd(e));
  } catch {
  }
}
function Z8(e, t) {
  try {
    localStorage.setItem(
      Hd(e),
      JSON.stringify({ build: Re, code: t.code, message: t.message, retryable: t.retryable })
    ), localStorage.removeItem(Ud(e));
  } catch {
  }
}
function xx(e) {
  if (window.self === window.top)
    return Pf({
      rpId: Xe(),
      vaultUserHandle: e.vaultUserHandle,
      displayName: e.displayName,
      authzCreationOptions: e.authzCreationOptions
    });
  const t = mx(), n = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${px}${t}`);
  let r = null;
  return vw(t), new Promise((i, o) => {
    let s = !1, a = null, c = null, d = null;
    const l = () => u(() => o(new g("setup_window_closed", "requesting sandbox was unloaded", !0))), u = (w) => {
      if (!s) {
        s = !0, a && clearTimeout(a), c && clearInterval(c), d && clearTimeout(d), window.removeEventListener("visibilitychange", p), window.removeEventListener("focus", p), window.removeEventListener("storage", p), window.removeEventListener("message", h), window.removeEventListener("pagehide", l), n?.close(), vw(t);
        try {
          r?.close();
        } catch {
        }
        w();
      }
    }, f = () => {
      let w = null, y = null;
      try {
        w = localStorage.getItem(Ud(t)), y = localStorage.getItem(Hd(t));
      } catch {
        return !1;
      }
      if (w) {
        try {
          const m = Rn(JSON.parse(w));
          if (!Qi(m.build)) throw new g("sandbox_build_mismatch");
          const v = Ol(m.result);
          u(() => i(v));
        } catch (m) {
          const v = m instanceof Error ? m.message : "stored setup result is invalid";
          u(() => o(new g("setup_storage_invalid", v)));
        }
        return !0;
      }
      if (y) {
        try {
          const m = Rn(JSON.parse(y));
          if (!Qi(m.build)) throw new g("sandbox_build_mismatch");
          u(
            () => o(new g(_e(m.code, "code"), wx(m.message, "message"), !!m.retryable))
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
      !y || y.id !== t || !Qi(y.build) || (y.type === "setup-created" ? u(() => i(Ol(y.result))) : y.type === "setup-error" && u(() => o(new g(y.code, y.message, !!y.retryable))));
    };
    if (a = setTimeout(() => {
      f() || u(() => o(new g("setup_window_timeout", "setup window timed out", !0)));
    }, v8), c = setInterval(() => {
      !r?.closed || d || f() || (d = setTimeout(() => {
        f() || u(() => o(new g("setup_window_closed", "setup window was closed", !0)));
      }, 2500));
    }, 500), n && (n.onmessage = (w) => {
      const y = w.data;
      !y || y.id !== t || !Qi(y.build) || (y.type === "setup-created" ? u(() => i(Ol(y.result))) : y.type === "setup-error" && u(() => o(new g(y.code, y.message, !!y.retryable))));
    }), window.addEventListener("visibilitychange", p), window.addEventListener("focus", p), window.addEventListener("storage", p), window.addEventListener("message", h), window.addEventListener("pagehide", l, { once: !0 }), r = window.open(q8(t, e), "avibe-vault-setup", "popup,width=440,height=620"), !r) {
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
function ss(e) {
  if (e?.aborted) throw ze(e);
}
function kx() {
  const e = window.navigator ?? globalThis.navigator;
  return e ? /iP(?:hone|ad|od)/.test(e.userAgent) || e.platform === "MacIntel" && e.maxTouchPoints > 1 : !1;
}
function xw(e) {
  return kx() && kb(e);
}
async function Sx(e, t, n, r, i = it()) {
  const o = Lm();
  let s, a;
  try {
    ss(r), s = (await So([{ credentialId: n.credentialId, prfSalt: o }], t, r)).prfOutput, ss(r), a = Bs();
    const d = await ql(a, [{ kind: "passkey", prfOutput: s, prfSalt: o, credentialId: n.credentialId }]);
    ss(r);
    let l = fs(d, {
      rpId: t,
      vaultUserHandle: e.vaultUserHandle
    });
    e.rootMetadata && (l = hs(l, await ps(a, e.rootMetadata, l)), ss(r));
    const u = db({
      vmk: a,
      wrapMeta: l,
      freshSetup: !e.existingProtectedVault,
      scopeId: UA(e.vaultUserHandle),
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
function Y8(e, t, n) {
  return ft((r) => {
    const i = Io(
      "setup.title",
      "setup.subtitle",
      "setup.iframeBody"
    ), o = Ht("setup.createPasskey"), s = Wc("setup.ready");
    return de(i.card, o), de(i.card, s), new Promise((a, c) => {
      let d = !1, l = "create", u = null, f = e.registrationSurface === "top-level";
      const p = (A) => {
        d || (d = !0, r.removeEventListener("abort", y), Id(), A());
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
          A = xx(e);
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
        o.disabled = !0, ne(s, "setup.passkeyPrompt"), Sx(e, t, A, r, n).then(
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
          if (xw($)) {
            v();
            return;
          }
          h($);
          return;
        }
        A.then(
          ($) => k($),
          ($) => {
            if (xw($)) {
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
async function X8(e) {
  const t = gx(e);
  try {
    const n = Xe(), r = t.policy ?? it(), i = window.self !== window.top ? await Y8(t, n, r) : await Sx(t, n, await xx(t), void 0, r), o = t.policy ? bf(r) : it();
    return { ...i, policy: o };
  } catch (n) {
    throw Oe(n, "setup_failed");
  }
}
async function J8(e) {
  const t = T8(e);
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
          a = await Zb({
            wrapMeta: t.wrapMeta,
            currentRpId: n,
            abortSignal: s,
            policy: r,
            ...t.preferredCredentialId ? { preferredCredentialId: t.preferredCredentialId } : {}
          });
        }
      ), !a) throw new Error("vault unlock did not complete");
      return a;
    }), o = t.policy ? bf(r) : it();
    return { ...i, policy: o };
  } catch (n) {
    throw Oe(n, "unlock_failed");
  }
}
async function Q8(e) {
  const t = vI(e);
  t.wrapMeta && kf(t.wrapMeta);
  try {
    if (t.kind === "static" && !it().parentValueSealAllowed)
      throw new g("parent_value_seal_disabled", "parent-value sealing is disabled by policy");
    return await j8(t.wrapMeta, async (n, r) => ({ ...t.kind === "static" ? await uT({ name: t.name, value: t.value, vmk: n, wrapMeta: r }) : await fT({ name: t.name, curve: t.curve, vmk: n, wrapMeta: r }), establishingVmk: Jl() }));
  } catch (n) {
    throw Oe(n, "seal_failed");
  }
}
async function eR(e, t) {
  try {
    const n = lx(e), r = t.takeAuthorizationWindow();
    if (!r) throw new g("invalid_payload", "sealHdWallet requires a parent-opened authorization window");
    const i = Lo(n.wrapMeta, { surviveAutoLock: !0 });
    let o = !1;
    const s = { ...n, kind: "protected-hd-wallet", deadlineAt: Date.now() + dx };
    try {
      const a = await ft(async (c) => {
        const d = Cn([c, i.signal]);
        try {
          i.assertCurrent();
          const l = await Ft(s, d.signal, r);
          i.assertCurrent();
          const u = od(l, s);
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
async function tR(e, t) {
  const n = FO(e);
  let r, i = !1;
  try {
    const o = n.items.map((u) => {
      const f = bt(u.material.envelope);
      if (!sp(f.recordMetadata)) throw new Error("only static protected records can be revealed as plaintext");
      return Cf({ context: u.context, expectedPurpose: "reveal", secret: { name: u.material.name, kind: "static" } }), { item: u, ...f };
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
        jc({ context: f.context, rootMetadata: u, expectedPurpose: "reveal" }), ox(f);
    };
    return await vx({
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
        details: Ws(d),
        label: "common.continue"
      },
      buildPrompt: async (u, f) => (l(await Xn(f, u)), Ao(a), {
        title: n.items.length > 1 ? "reveal.showSecretTitle" : "reveal.showConfirmTitle",
        subtitle: He(n.secret),
        body: n.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: Ws(d),
        challenge: await ww(a.map((p) => Ad(p)).join(`
`)),
        label: "common.continue"
      }),
      operation: async (u, f, p) => {
        const h = await Xn(f, u);
        p.assertCurrent(), l(h), Ao(a);
        const w = [];
        try {
          for (const x of o)
            w.push(await Mt(x.sealed, u, dn(x.item.material.name, x.recordMetadata))), p.assertCurrent();
          l(h), await Ls(a), p.assertCurrent(), l(h);
          const y = r;
          r = void 0;
          const m = it().strictApprovals, v = [];
          for (const [x, A] of o.entries()) {
            const $ = A.item.field ?? n.defaultFieldLabel;
            v.push({
              ...$ !== void 0 ? { label: $ } : {},
              value: new TextDecoder().decode(w[x]),
              ...A.item.fieldType !== void 0 ? { fieldType: A.item.fieldType } : {},
              ...m ? { copyChallenge: await ww(`reveal-copy:${A.item.context.requestId}:${A.item.material.name}`) } : {}
            });
          }
          const k = Kt().expiresAt;
          await N8({ kind: "protected-display", name: n.secret, rows: v, wrapMeta: f, ...k !== void 0 ? { notAfter: k } : {} }, y, p.signal, () => {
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
async function nR(e, t) {
  try {
    const n = tT(e), { request: r, unpacked: { vmkWrapMeta: i } } = n, o = (s) => {
      const a = r.context.display.sessionLabel;
      if (!s.review && s.display === void 0) throw new g("invalid_payload", "signing request has no reviewable content");
      return {
        title: "sign.title",
        subtitle: He(r.material.name),
        ...s.review ? { review: s.review, ...a ? { reviewSession: a } : {} } : { body: He(s.display ?? "") },
        details: Ws(r.context.display, void 0, "sign"),
        label: "sign.confirm"
      };
    };
    if (n.hd || Jr(r.signingContext)) {
      const s = !it().strictApprovals;
      let a, c;
      try {
        if (Kt().state !== "unlocked") {
          const d = Lo(i);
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
        return a?.assertCurrent(), await $i(async (d, l, u) => {
          const f = await My(n, d, l);
          u.assertCurrent();
          const p = s && a !== void 0 && c !== void 0, h = c;
          return c = void 0, await $d({
            ...o(f),
            wrapMeta: l,
            ...p && h ? { passkey: "none", keptWindow: h } : { passkey: "uv", challenge: new Uint8Array(n.challenge), authorizationWindow: t.takeAuthorizationWindow },
            abortSignal: u.signal,
            parentSurface: t.latestSurface
          }), p && a.assertCurrent(), u.assertCurrent(), Dy(n, d, l, u.assertCurrent);
        }, { renewOnSuccess: !1, expectedWrapMeta: i, beforeSuccess: () => Ls([r.context]) });
      } catch (d) {
        throw a?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), d;
      } finally {
        c?.dismiss(), a?.release();
      }
    }
    return await vx({
      tier: "R3",
      wrapMeta: i,
      parentSurface: t.latestSurface,
      authorizationWindow: t.takeAuthorizationWindow,
      lockedPrompt: o(n.verified),
      // Shown only after the daemon signature, expiry and replay state are
      // verified with the vault key, from content re-derived at that moment.
      buildPrompt: async (s, a) => ({
        ...o(await My(n, s, a)),
        challenge: new Uint8Array(n.challenge)
      }),
      operation: (s, a) => Dy(n, s, a),
      beforeSuccess: () => Ls([r.context])
    });
  } catch (n) {
    throw Oe(n, "sign_failed");
  }
}
async function rR(e, t) {
  const n = O8(e);
  try {
    const i = bt(n.items[0].material.envelope).vmkWrapMeta;
    for (const f of n.items) {
      const p = bt(f.material.envelope);
      if (p.vmkWrapMeta !== i) throw new g("invalid_payload", "approveRelease items must share one VMK context");
      if (!sp(p.recordMetadata)) throw new g("invalid_payload", "approveRelease only supports static protected records");
    }
    const o = Rv(n.items), s = Kt(i).state, a = it(), c = Ov({ tier: "R2", vaultState: s, policy: a });
    let d = !1;
    const l = async () => {
      await bp({
        title: "release.title",
        subtitle: Ye("release.subtitle", { count: n.items.length }),
        details: Ws(o.display, o.recipient),
        label: "release.confirm",
        wrapMeta: i,
        policy: a,
        parentSurface: t.latestSurface,
        authorizationWindow: t.takeAuthorizationWindow
      }), d = !0;
    }, u = async (f, p = !1) => {
      let h = !1, w;
      try {
        const y = await $i(
          async (m, v, k) => {
            const x = await hT({
              items: n.items,
              vmk: m,
              wrapMeta: v,
              consumeReplayIds: !1,
              onApprovalAccepted: (A) => {
                w = A;
              },
              confirm: (A) => !c.confirm || p ? Promise.resolve() : $d({
                title: "release.title",
                subtitle: Ye("release.subtitle", { count: n.items.length }),
                details: Ws(A.display, A.recipient),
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
            beforeSuccess: () => Ls(n.items.map((m) => m.context), w)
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
      if (c.passkey !== "unlock" && bx(f, i))
        return await l(), await u("none", !0);
      throw f;
    }
  } catch (r) {
    throw Oe(r, "approve_release_failed");
  }
}
async function iR(e, t, n) {
  let r, i;
  if (await ft(async (o) => {
    Vr(e);
    const s = {
      kind: "signing-policy-downgrade",
      context: e,
      ...n ? { prfProbe: n } : {}
    }, a = async (l) => {
      Vr(e);
      const u = await Ft(s, o, l);
      if (u.kind !== "assertion") throw new g("authorization_result_invalid", "policy assertion is missing");
      if (r = mu(u.assertion, e), n) {
        if (!u.prfProbe) throw new g("authorization_result_invalid", "policy prfProbe result is missing");
        i = u.prfProbe;
      }
    }, c = t.takeAuthorizationWindow();
    if (c) {
      await a(c);
      return;
    }
    Vr(e);
    const d = Sb(e);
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
  return { assertion: mu(r, e), ...i ? { prfProbe: i } : {} };
}
async function oR(e, t) {
  try {
    const { context: n, prfProbe: r } = xT(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), { assertion: i, prfProbe: o } = await iR(n, t, r);
    return { challengeId: n.challengeId, assertion: i, ...o ? { prfProbe: o } : {} };
  } catch (n) {
    throw Oe(n, "policy_authorization_failed");
  }
}
async function sR(e, t, n) {
  let r, i;
  if (await ft(async (o) => {
    _n(e);
    const s = {
      kind: "standard-reveal",
      context: e,
      ...n ? { prfProbe: n } : {}
    }, a = async (l) => {
      _n(e);
      const u = await Ft(s, o, l);
      if (u.kind !== "assertion") throw new g("authorization_result_invalid", "standard reveal assertion is missing");
      if (r = bu(u.assertion, e), n) {
        if (!u.prfProbe) throw new g("authorization_result_invalid", "standard reveal prfProbe result is missing");
        i = u.prfProbe;
      }
    }, c = t.takeAuthorizationWindow();
    if (c) {
      await a(c);
      return;
    }
    _n(e);
    const d = Ib(e);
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
  return { assertion: bu(r, e), ...i ? { prfProbe: i } : {} };
}
async function aR(e, t) {
  try {
    const { context: n, prfProbe: r } = OT(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), { assertion: i, prfProbe: o } = await sR(n, t, r);
    return { challengeId: n.challengeId, assertion: i, ...o ? { prfProbe: o } : {} };
  } catch (n) {
    throw Oe(n, "standard_reveal_authorization_failed");
  }
}
async function cR() {
  try {
    return await GT();
  } catch (e) {
    throw Oe(e, "standard_upgrade_begin_failed");
  }
}
function _x(e, t) {
  const n = Nr(e);
  if (n.length === 0) throw new Error("passkey-not-configured");
  const r = n.filter(
    (c) => typeof c.credentialId == "string" && t.some((d) => d.credentialId === c.credentialId)
  );
  if (r.length === 0)
    throw new g("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = r[0].prfSalt, o = r.filter((c) => oe(c.prfSalt, i)), s = [], a = [];
  for (const c of o) {
    const d = V(c.credentialId);
    if (!s.some((l) => oe(l, d)) && (s.push(d), a.push(c.credentialId), a.length === 2))
      break;
  }
  return {
    credentialId: a[0],
    ...a.length > 1 ? { credentialIds: a } : {},
    prfSalt: J(i)
  };
}
async function dR(e, t, n, r) {
  Va(e, t);
  const i = ZT(e), o = lo(n);
  let s;
  o || (s = _x(n, t.factors));
  let a;
  const c = s ? void 0 : Lo(n);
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
            const k = ks(v.assertion, t);
            if (await YT(e, n, async () => {
              await ta({
                wrapMeta: n,
                currentRpId: Xe(),
                assertion: {
                  prfOutput: V(v.prfOutput),
                  prfSalt: V(v.prfSalt),
                  ...No(k)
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
          if (!lo(n)) throw new Error("vault-locked");
          a = ks(v.assertion, t);
        }, w = r.takeAuthorizationWindow();
        if (w) {
          await h(w);
          return;
        }
        on(t);
        const y = Pb(t);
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
    const l = ks(a, t);
    if (s)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !lo(n)) throw new Error("vault-locked");
    return XT(e, t, n), l;
  } catch (l) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    d?.release(), c?.release();
  }
}
async function lR(e, t) {
  try {
    const n = MT(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await dR(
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
async function uR(e) {
  const t = DT(e);
  try {
    return await $i(
      async (n, r) => JT({
        upgradeSessionId: t.upgradeSessionId,
        requestId: t.requestId,
        items: t.items,
        vmk: n,
        wrapMeta: r
      }),
      { expectedWrapMeta: t.wrapMeta, renewOnSuccess: !0 }
    );
  } catch (n) {
    throw Nv(t.upgradeSessionId), Oe(n, "standard_upgrade_complete_failed");
  }
}
function fR(e) {
  const t = KT(e);
  return Nv(t.upgradeSessionId), { cancelled: !0 };
}
async function pR() {
  try {
    return await XE();
  } catch (e) {
    throw Oe(e, "standard_upgrade_begin_failed");
  }
}
async function hR(e, t, n, r) {
  Ha(e, t);
  const i = JE(e), o = lo(n);
  let s;
  o || (s = _x(n, t.factors));
  let a;
  const c = s ? void 0 : Lo(n);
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
            const k = bs(v.assertion, t);
            if (await QE(e, n, async () => {
              await ta({
                wrapMeta: n,
                currentRpId: Xe(),
                assertion: {
                  prfOutput: V(v.prfOutput),
                  prfSalt: V(v.prfSalt),
                  ...No(k)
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
          if (!lo(n)) throw new Error("vault-locked");
          a = bs(v.assertion, t);
        }, w = r.takeAuthorizationWindow();
        if (w) {
          await h(w);
          return;
        }
        et(t.expiresAt);
        const y = Db(t);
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
    const l = bs(a, t);
    if (s)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !lo(n)) throw new Error("vault-locked");
    return eI(e, t, n), l;
  } catch (l) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    d?.release(), c?.release();
  }
}
async function yR(e, t) {
  try {
    const n = VE(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await hR(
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
async function wR(e) {
  const t = WE(e);
  try {
    return await $i(
      async (n, r) => tI({
        upgradeSessionId: t.upgradeSessionId,
        requestId: t.requestId,
        blindBox: t.blindBox,
        vmk: n,
        wrapMeta: r
      }),
      { expectedWrapMeta: t.wrapMeta, renewOnSuccess: !0 }
    );
  } catch (n) {
    throw Mb(t.upgradeSessionId), Oe(n, "standard_upgrade_complete_failed");
  }
}
function gR(e) {
  const t = qE(e);
  return Mb(t.upgradeSessionId), { cancelled: !0 };
}
async function mR(e, t) {
  let n;
  try {
    const { context: r, stagedEnvelope: i } = Nb(e, {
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
      const u = Kb(r);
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
    }), n?.assertCurrent(), await $i(
      async (a, c) => rI({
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
let qs = null, nr = null, _u = null;
function Ko() {
  const e = _u;
  _u = null, e?.();
}
function bR(e) {
  Ko(), _u = BA(e);
}
function vp() {
  nr && nr.abort(new g("authorization_cancelled", "passkey rotation superseded", !0));
  const e = new AbortController();
  return nr = e, e;
}
function xp(e) {
  nr === e && (nr = null);
}
function vR(e) {
  const t = nr;
  nr = null, t?.abort(new g("authorization_cancelled", e, !0));
}
function Wr(e = !0) {
  const t = qs;
  if (qs = null, !!t && (clearTimeout(t.timer), t.cleanup(), e)) {
    t.handle.dismiss();
    try {
      t.handle.target.closed || t.handle.target.close();
    } catch {
    }
  }
}
function an(e = "passkey rotation cancelled") {
  vR(e), Wr(!0), Ko(), yp(e);
}
function xR(e, t) {
  if (Wr(!0), !t.isOpen()) return;
  const n = wp(e), r = () => Wr(!0);
  n.addEventListener("abort", r, { once: !0 });
  const i = setTimeout(() => {
    Wr(!0), Ko(), yp("passkey rotation handoff timed out");
  }, Kv);
  qs = {
    rotationId: e,
    handle: t,
    timer: i,
    cleanup: () => n.removeEventListener("abort", r)
  };
}
function kR(e) {
  const t = qs;
  if (t) {
    if (t.rotationId !== e) {
      Wr(!0);
      return;
    }
    return qs = null, clearTimeout(t.timer), t.cleanup(), t.handle;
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
async function SR(e, t) {
  let n, r;
  try {
    const i = pp(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    Je(i.wrapMeta).root_meta === void 0 && Ax(i.context.vaultHost), an("passkey rotation superseded"), sa(), Qs(), It({ broadcast: !0, reason: "manual-lock" });
    const o = IO();
    r = vp(), bR(xf(i.wrapMeta));
    const s = !kx();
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
          const m = Fb(i.context);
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
      l = await CO({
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
    if (wp(i.context.rotationId).addEventListener("abort", () => Ko(), { once: !0 }), n) {
      const f = n;
      n = void 0, xR(i.context.rotationId, f);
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
    throw r && nr === r && an("passkey rotation authorize failed"), Oe(i, "passkey_rotate_authorize_failed");
  } finally {
    r && xp(r);
  }
}
async function _R(e, t) {
  let n, r, i, o, s, a, c = !1;
  try {
    n = Jv(e), _l(n), r = PO(n.rotationId), i = wp(n.rotationId), o = Date.now() + TO(n.rotationId), s = OO(n.rotationId), a = kR(n.rotationId);
  } catch (u) {
    throw an("passkey rotation create validation failed"), Oe(u, "passkey_rotate_create_failed");
  }
  const d = vp();
  let l;
  try {
    if (await ft(
      async (p) => {
        const h = Cn([p, i, d.signal]);
        try {
          _l(n);
          const w = {
            kind: "passkey-rotate-create",
            rotationId: n.rotationId,
            vaultHost: r,
            vaultUserHandle: n.vaultUserHandle,
            authzRegistrationOptions: n.authzRegistrationOptions,
            expiresAtMs: o,
            ...s !== void 0 ? { prfSalt: s } : {}
          }, y = async (k, x) => {
            _l(n);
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
          const v = jb(r);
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
      const p = await BO({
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
    throw !c && nr === d && an("passkey rotation create failed"), Oe(u, "passkey_rotate_create_failed");
  } finally {
    if (xp(d), a) {
      a.dismiss();
      try {
        a.target.closed || a.target.close();
      } catch {
      }
    }
    c && (Ko(), Wr(!0));
  }
}
async function AR(e, t) {
  let n;
  try {
    if (rx())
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
          const f = Vb(r.context);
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
      return await UO({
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
async function ER(e) {
  let t = !1;
  try {
    const n = Qv(e);
    Wr(!0);
    const r = await $O(n);
    return t = !0, r;
  } catch (n) {
    throw an("passkey rotation revoke failed"), Oe(n, "passkey_rotate_revoke_failed");
  } finally {
    t && (Ko(), Wr(!0));
  }
}
function IR() {
  return an("passkey rotation cancelled"), { ok: !0 };
}
async function PR(e) {
  const t = R8(e);
  try {
    const n = await XA(t.webauthn);
    return { challengeId: t.challengeId, assertion: n };
  } catch (n) {
    throw Oe(n, "delete_authz_failed");
  }
}
function TR() {
  const e = Uu();
  if (e.get("mode") !== "setup") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && Bd({ locale: t, theme: n });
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
    f = W8(u);
  } catch {
    d.disabled = !0, ne(l, "setup.requestInvalid");
    return;
  }
  const p = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${px}${r}`), h = (w) => {
    const y = Oe(w, "setup_create_failed"), m = {
      type: "setup-error",
      build: Re,
      id: r,
      code: y.code,
      message: y.message,
      retryable: y.retryable
    };
    Z8(r, y), p?.postMessage(m);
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
      G8(r, y), p?.postMessage(m);
      try {
        window.opener?.postMessage(m, window.location.origin);
      } catch {
      }
      ne(l, "setup.created"), setTimeout(() => window.close(), 250);
    }).catch(h);
  });
}
function OR() {
  const e = Uu();
  if (e.get("mode") !== "authorize") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && Bd({ locale: t, theme: n });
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
  const y = setTimeout(() => ne(s, "authorize.waitingLong"), x8), m = () => {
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
        const b = aI(), P = Io(b.title, b.subtitle);
        P.body.classList.add("waiting"), ne(P.body, b.status), h = setTimeout(() => {
          l = !0, w && clearInterval(w), window.removeEventListener("message", k), P.body.classList.remove("waiting"), window.close();
        }, Kv);
      } else {
        const b = Io("authorize.continuingTitle", "kind" in x ? He("") : x.prompt.subtitle);
        b.body.classList.add("waiting"), ne(b.body, "authorize.continuing"), h = setTimeout(() => {
          l = !0, w && clearInterval(w), window.removeEventListener("message", k), b.body.classList.remove("waiting"), ne(b.body, "authorize.continueInAvibe"), setTimeout(() => window.close(), S8);
        }, k8);
      }
      m(), w = setInterval(m, 500);
    };
    if ("kind" in x && x.kind === "protected-display") {
      const S = Math.min(Date.now() + Kn, x.notAfter ?? Number.POSITIVE_INFINITY);
      if (S <= Date.now()) {
        R(new g("authorization_window_timeout", "the unlocked session already ended", !0));
        return;
      }
      const b = () => A.abort(new g("authorization_window_timeout", "secure window display expired", !0)), P = () => {
        Date.now() >= S && b();
      }, T = () => A.abort(new g("authorization_window_closed", "secure window was closed", !0)), _ = setTimeout(b, Math.max(0, S - Date.now()));
      window.addEventListener("pagehide", T, { once: !0 });
      for (const C of ["pageshow", "focus", "visibilitychange"]) window.addEventListener(C, P);
      const O = JO({
        name: x.name,
        abortSignal: A.signal,
        rows: x.rows.map((C) => {
          const B = C.copyChallenge;
          return {
            label: C.label,
            value: new TextEncoder().encode(C.value),
            ...C.fieldType !== void 0 ? { fieldType: C.fieldType } : {},
            ...B ? {
              prepareCopy: async (U) => {
                await gw({ wrapMeta: x.wrapMeta, challenge: B, abortSignals: [U, A.signal] });
              }
            } : {}
          };
        })
      }).finally(() => {
        clearTimeout(_), window.removeEventListener("pagehide", T);
        for (const C of ["pageshow", "focus", "visibilitychange"]) window.removeEventListener(C, P);
      });
      z(O, () => ({ kind: "displayed" }));
      return;
    }
    if ("kind" in x) {
      if (x.kind === "protected-hd-wallet") {
        let T;
        const _ = () => A.abort(new g("authorization_cancelled", "protected HD window closed", !0)), O = setTimeout(() => A.abort(new g("authorization_window_timeout", "protected HD window expired", !0)), Ri(x));
        window.addEventListener("pagehide", _, { once: !0 });
        const C = t8(x, A.signal, g8).then((B) => {
          T = B;
        }).catch((B) => {
          throw If(B) || B instanceof Error && ["operation-cancelled", "passkey-cancelled"].includes(B.message) ? new g("authorization_cancelled", "protected HD operation cancelled", !0) : B;
        }).finally(() => {
          clearTimeout(O), window.removeEventListener("pagehide", _);
        });
        z(C, () => {
          if (A.signal.aborted) throw ze(A.signal);
          if (Ri(x), !T) throw new g("authorization_result_invalid", "protected HD result is missing");
          return T;
        });
        return;
      }
      if (x.kind === "standard-reveal") {
        let T;
        try {
          T = _n(x.context);
        } catch (M) {
          R(M);
          return;
        }
        let _, O;
        const C = Ib(x.context, { hideCancel: window.self === window.top }), B = () => A.abort(new g("authorization_window_closed", "authorization window closed", !0)), U = setTimeout(
          () => A.abort(new g("standard_reveal_context_expired", "reveal authorization has expired", !0)),
          T
        );
        window.addEventListener("pagehide", B, { once: !0 }), z(
          je(
            C,
            A.signal,
            (M) => lt({
              uiShowPending: dt,
              visibilityTarget: M,
              requireParentSurface: !0
            }),
            async () => {
              _n(x.context);
              const M = await CT(x.context, A.signal, x.prfProbe);
              _ = M.assertion, O = M.prfProbe;
            }
          ).finally(() => {
            clearTimeout(U), window.removeEventListener("pagehide", B);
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
        const O = Pb(x.context, { hideCancel: window.self === window.top }), C = () => A.abort(new g("authorization_window_closed", "authorization window closed", !0)), B = setTimeout(
          () => A.abort(new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0)),
          T
        );
        window.addEventListener("pagehide", C, { once: !0 }), z(
          je(
            O,
            A.signal,
            (U) => lt({
              uiShowPending: dt,
              visibilityTarget: U,
              requireParentSurface: !0
            }),
            async () => {
              on(x.context), _ = await jT(x.context, A.signal, x.prfUnlock);
            }
          ).finally(() => {
            clearTimeout(B), window.removeEventListener("pagehide", C);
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
        const O = Db(x.context, { hideCancel: window.self === window.top }), C = () => A.abort(new g("authorization_window_closed", "authorization window closed", !0)), B = setTimeout(
          () => A.abort(new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0)),
          T
        );
        window.addEventListener("pagehide", C, { once: !0 }), z(
          je(
            O,
            A.signal,
            (U) => lt({
              uiShowPending: dt,
              visibilityTarget: U,
              requireParentSurface: !0
            }),
            async () => {
              et(x.context.expiresAt), _ = await ZE(x.context, A.signal, x.prfUnlock);
            }
          ).finally(() => {
            clearTimeout(B), window.removeEventListener("pagehide", C);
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
        const C = Kb(x.context, { hideCancel: window.self === window.top }), B = () => A.abort(new g("authorization_window_closed", "authorization window closed", !0)), U = setTimeout(
          () => A.abort(new g("standard_upgrade_context_expired", "upgrade verification has expired", !0)),
          T
        );
        window.addEventListener("pagehide", B, { once: !0 }), z(
          je(
            C,
            A.signal,
            (M) => lt({
              uiShowPending: dt,
              visibilityTarget: M,
              requireParentSurface: !0
            }),
            async () => {
              et(x.context.expiresAt, Date.now(), 33e4);
              const M = Nr(_), N = await So(M, Xe(), A.signal);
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
            clearTimeout(U), window.removeEventListener("pagehide", B);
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
        const O = Fb(x.context, { hideCancel: window.self === window.top }), C = () => A.abort(new g("authorization_window_closed", "authorization window closed", !0)), B = setTimeout(
          () => A.abort(new g("context_expired", "passkey rotation expired", !0)),
          T
        );
        window.addEventListener("pagehide", C, { once: !0 }), z(
          je(
            O,
            A.signal,
            (U) => lt({
              uiShowPending: dt,
              visibilityTarget: U,
              requireParentSurface: !0
            }),
            async () => {
              const U = Nt(x.context.expiresAt), M = Nr(x.wrapMeta), N = Zv(x.context), F = x.context.factors.length === 1 ? x.context.factors[0].credentialId : void 0, W = await Nc(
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
            clearTimeout(B), window.removeEventListener("pagehide", C);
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
        const O = jb(x.vaultHost, { hideCancel: window.self === window.top }), C = () => A.abort(new g("authorization_window_closed", "authorization window closed", !0)), B = setTimeout(
          () => A.abort(new g("context_expired", "passkey rotation expired", !0)),
          T
        );
        window.addEventListener("pagehide", C, { once: !0 }), z(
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
              const U = x.prfSalt ? V(x.prfSalt) : Lm();
              try {
                const M = await tE({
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
            clearTimeout(B), window.removeEventListener("pagehide", C);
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
        const O = Vb(x.context, { hideCancel: window.self === window.top }), C = () => A.abort(new g("authorization_window_closed", "authorization window closed", !0)), B = setTimeout(
          () => A.abort(new g("context_expired", "passkey rotation expired", !0)),
          T
        );
        window.addEventListener("pagehide", C, { once: !0 }), z(
          je(
            O,
            A.signal,
            (U) => lt({
              uiShowPending: dt,
              visibilityTarget: U,
              requireParentSurface: !0
            }),
            async () => {
              const U = Nt(x.context.expiresAt), M = Nr(x.stagedNewWrapMeta), N = Yv(x.context), F = await Nc(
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
            clearTimeout(B), window.removeEventListener("pagehide", C);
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
        Vr(x.context);
      } catch (T) {
        R(T);
        return;
      }
      let S, b;
      const P = Sb(x.context);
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
            Vr(x.context);
            const T = await ST(x.context, A.signal, x.prfProbe);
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
        await gw({
          wrapMeta: x.wrapMeta,
          challenge: x.prompt.challenge,
          abortSignals: [A.signal]
        });
        return;
      }
      const S = await So(Nr(x.wrapMeta), Xe(), A.signal);
      E = {
        kind: "unlock",
        prfOutput: J(S.prfOutput),
        prfSalt: J(S.prfSalt),
        ...S.credentialId ? { credentialId: S.credentialId } : {},
        ...S.uv !== void 0 ? { uv: S.uv } : {},
        ...S.authFlags ? { authFlags: S.authFlags } : {}
      }, S.prfOutput.fill(0);
    };
    z(je(Tv(x.prompt), A.signal, void 0, I), () => E);
  }, k = (x) => {
    if (x.origin !== window.location.origin) return;
    const A = x.data;
    if (!A || A.id !== r || !Qi(A.build)) return;
    if (A.type === "authorization-dismiss") {
      u && !l && x.source === c && (l = !0, w && clearInterval(w), h && clearTimeout(h), window.removeEventListener("message", k), window.close());
      return;
    }
    if (A.type !== "authorization-request" || l) return;
    const $ = u ? x.source === c ? c : void 0 : a().find((H) => H === x.source);
    if ($) {
      c = $;
      try {
        v(U8(A.request));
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
function RR() {
  if (window.self !== window.top || Uu().has("mode")) return;
  const e = document.querySelector("#page .body");
  e && ne(e, "sandbox.intro");
}
me.register("handshake", (e) => {
  const t = e ?? {}, n = typeof t.expectedBuildHash == "string" ? t.expectedBuildHash : null;
  if (typeof t.parentOrigin != "string" || typeof t.nonce != "string" || t.nonce.length < 16)
    throw new g("invalid_handshake", "handshake must include parentOrigin and nonce");
  if (n !== null && n !== Re.buildHash)
    throw new g("build_hash_mismatch", "sandbox build hash does not match parent expectation");
  const r = A8(t.appearance);
  r && Bd(r);
  const i = yw ? it() : bf(t.policy === void 0 ? void 0 : mf(t.policy));
  return yw = !0, {
    accepted: !0,
    channel: Cr,
    version: Br,
    sandboxOrigin: window.location.origin,
    build: Re,
    policy: i
  };
});
me.register("set-appearance", (e) => (Bd(hx(e)), { accepted: !0 }));
me.register("status", (e) => {
  const t = P8(e);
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
me.register("setup", X8);
me.register("unlock", J8);
me.register("lock", () => (sa(), Qs(), an("vault locked"), { ...It({ broadcast: !0, reason: "manual-lock" }), policy: it() }));
me.register("seal", Q8);
me.register("sealHdWallet", eR);
me.register("reveal", tR);
me.register("sign", nR);
me.register("approveRelease", rR);
me.register("deleteAuthzAssertion", PR);
me.register("authorizeSigningPolicyDowngrade", oR);
me.register("authorizeStandardReveal", aR);
me.register("beginStandardUpgrade", cR);
me.register("authorizeStandardUpgrade", lR);
me.register("completeStandardUpgrade", uR);
me.register("cancelStandardUpgrade", fR);
me.register("beginStandardUpgradeKey", pR);
me.register("authorizeStandardUpgradeKey", yR);
me.register("completeStandardUpgradeKey", wR);
me.register("cancelStandardUpgradeKey", gR);
me.register("verifyStandardUpgradeKey", mR);
me.register("authorizePasskeyRotate", SR);
me.register("createReplacementPasskey", _R);
me.register("verifyReplacementPasskey", AR);
me.register("revokePasskeyRotate", ER);
me.register("cancelPasskeyRotate", IR);
kd(() => an("vault lifecycle reset"));
yI((e) => {
  e.preservePasskeyRotateCustody || an("superseded by another vault operation");
});
CA((e) => me.emit("vault.state", e));
dI((e) => me.emit(e));
await jx();
me.start();
window.addEventListener("pagehide", () => {
  sa(), Qs(), an("sandbox unloaded"), KA();
});
window.addEventListener("beforeunload", () => {
  an("passkey rotation interrupted by unload");
});
TR();
OR();
RR();
window.self !== window.top && document.body.classList.add("embedded");
const Ex = globalThis.crypto, CR = { webcrypto: Ex }, Ix = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: CR,
  webcrypto: Ex
}, Symbol.toStringTag, { value: "Module" }));
export {
  U8 as decodeAuthorizationRequest,
  $8 as serializeAuthorizationRequest
};
