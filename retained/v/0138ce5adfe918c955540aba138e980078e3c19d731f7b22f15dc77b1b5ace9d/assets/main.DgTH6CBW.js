function bg(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in e && e.BYTES_PER_ELEMENT === 1;
}
function Dn(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(`${n}expected number, got ${typeof e}`);
  }
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new RangeError(`${n}expected integer >= 0, got ${e}`);
  }
}
function Fn(e, t, n = "") {
  const r = bg(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const a = n && `"${n}" `, s = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`, d = a + "expected Uint8Array" + s + ", got " + c;
    throw r ? new RangeError(d) : new TypeError(d);
  }
  return e;
}
function vg(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new TypeError("Hash must wrapped by utils.createHasher");
  if (Dn(e.outputLen), Dn(e.blockLen), e.outputLen < 1)
    throw new Error('"outputLen" must be >= 1');
  if (e.blockLen < 1)
    throw new Error('"blockLen" must be >= 1');
}
function Bo(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function ff(e, t) {
  Fn(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new RangeError('"digestInto() output" expected to be of length >=' + n);
}
function Ox(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function jn(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function kl(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function _n(e, t) {
  return e << 32 - t | e >>> t;
}
function Us(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const Rx = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function Bx(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function $x(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = Bx(e[t]);
  return e;
}
const hh = Rx ? (e) => e : $x, kg = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", Kx = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function pf(e) {
  if (Fn(e), kg)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += Kx[e[n]];
  return t;
}
const Xn = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function yh(e) {
  if (e >= Xn._0 && e <= Xn._9)
    return e - Xn._0;
  if (e >= Xn.A && e <= Xn.F)
    return e - (Xn.A - 10);
  if (e >= Xn.a && e <= Xn.f)
    return e - (Xn.a - 10);
}
function hf(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  if (kg)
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
    const a = yh(e.charCodeAt(o)), s = yh(e.charCodeAt(o + 1));
    if (a === void 0 || s === void 0) {
      const c = e[o] + e[o + 1];
      throw new RangeError('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = a * 16 + s;
  }
  return r;
}
function Hx(...e) {
  let t = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    Fn(i), t += i.length;
  }
  const n = new Uint8Array(t);
  for (let r = 0, i = 0; r < e.length; r++) {
    const o = e[r];
    n.set(o, i), i += o.length;
  }
  return n;
}
function Md(e, t = {}) {
  const n = (i, o) => e(o).update(i).digest(), r = e(void 0);
  return n.outputLen = r.outputLen, n.blockLen = r.blockLen, n.canXOF = r.canXOF, n.create = (i) => e(i), Object.assign(n, t), Object.freeze(n);
}
function yf(e = 32) {
  Dn(e, "bytesLength");
  const t = typeof globalThis == "object" ? globalThis.crypto : null;
  if (typeof t?.getRandomValues != "function")
    throw new Error("crypto.getRandomValues must be defined");
  if (e > 65536)
    throw new RangeError(`"bytesLength" expected <= 65536, got ${e}`);
  return t.getRandomValues(new Uint8Array(e));
}
const xg = (e) => ({
  // Current NIST hashAlgs suffixes used here fit in one DER subidentifier octet.
  // Larger suffix values would need base-128 OID encoding and a different length byte.
  oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, e])
});
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const ve = (e, t, n) => Fn(e, t, n), Sg = Dn, G = pf, Wt = (...e) => Hx(...e), We = (e) => hf(e), wf = bg, gf = (e) => yf(e), Dc = /* @__PURE__ */ BigInt(0), hu = /* @__PURE__ */ BigInt(1);
function ii(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function mf(e) {
  if (typeof e == "bigint") {
    if (!_c(e))
      throw new RangeError("positive bigint expected, got " + e);
  } else
    Sg(e);
  return e;
}
function Fc(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected number, got type=" + typeof e);
  }
  if (!Number.isSafeInteger(e)) {
    const n = t && `"${t}" `;
    throw new RangeError(n + "expected safe integer, got " + e);
  }
}
function Ls(e) {
  const t = mf(e).toString(16);
  return t.length & 1 ? "0" + t : t;
}
function _g(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  return e === "" ? Dc : BigInt("0x" + e);
}
function vs(e) {
  return _g(pf(e));
}
function $o(e) {
  return _g(pf(yu(Fn(e)).reverse()));
}
function bf(e, t) {
  if (Dn(t), t === 0)
    throw new RangeError("zero length");
  e = mf(e);
  const n = e.toString(16);
  if (n.length > t * 2)
    throw new RangeError("number too large");
  return hf(n.padStart(t * 2, "0"));
}
function Ag(e, t) {
  return bf(e, t).reverse();
}
function te(e, t) {
  if (e = ve(e), t = ve(t), e.length !== t.length)
    return !1;
  let n = 0;
  for (let r = 0; r < e.length; r++)
    n |= e[r] ^ t[r];
  return n === 0;
}
function yu(e) {
  return Uint8Array.from(ve(e));
}
function Ux(e) {
  if (typeof e != "string")
    throw new TypeError("ascii string expected, got " + typeof e);
  return Uint8Array.from(e, (t, n) => {
    const r = t.charCodeAt(0);
    if (t.length !== 1 || r > 127)
      throw new RangeError(`string contains non-ASCII character "${e[n]}" with code ${r} at position ${n}`);
    return r;
  });
}
const _c = (e) => typeof e == "bigint" && Dc <= e;
function Lx(e, t, n) {
  return _c(e) && _c(t) && _c(n) && t <= e && e < n;
}
function jc(e, t, n, r) {
  if (!Lx(t, n, r))
    throw new RangeError("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function vf(e) {
  if (e < Dc)
    throw new Error("expected non-negative bigint, got " + e);
  let t;
  for (t = 0; e > Dc; e >>= hu, t += 1)
    ;
  return t;
}
const kf = (e) => (hu << BigInt(e)) - hu;
function zx(e, t, n) {
  if (Dn(e, "hashLen"), Dn(t, "qByteLen"), typeof n != "function")
    throw new TypeError("hmacFn must be a function");
  const r = (w) => new Uint8Array(w), i = Uint8Array.of(), o = Uint8Array.of(0), a = Uint8Array.of(1), s = 1e3;
  let c = r(e), d = r(e), l = 0;
  const u = () => {
    c.fill(1), d.fill(0), l = 0;
  }, f = (...w) => n(d, Wt(c, ...w)), p = (w = i) => {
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
    return Wt(...m);
  };
  return (w, m) => {
    u(), p(w);
    let v;
    for (; (v = m(h())) === void 0; )
      p();
    return u(), v;
  };
}
function ea(e, t = {}, n = {}) {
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
const wh = () => {
  throw new Error("not implemented");
}, jr = "avibe.vault.crypto", Vr = 2, ye = {
  sandboxVersion: "0.1.0",
  // Resource hashes are the authority; this source-input identity additionally
  // binds ready/handshake and same-release top-level ceremony pairing.
  buildHash: "0138ce5adfe918c955540aba138e980078e3c19d731f7b22f15dc77b1b5ace9d"
};
function Eg(e) {
  if (!Dd(e)) return;
  const { up: t, uv: n, be: r, bs: i } = e;
  if (!(typeof t != "boolean" || typeof n != "boolean" || typeof r != "boolean" || typeof i != "boolean"))
    return { up: t, uv: n, be: r, bs: i };
}
function gh(e) {
  if (!Dd(e)) return;
  const t = Eg(e.auth_flags), { factor_match: n, copy_index: r } = e, i = {};
  return t && (i.auth_flags = t), (n === "matched" || n === "unmatched" || n === "unknown") && (i.factor_match = n), n === "matched" && typeof r == "number" && Number.isInteger(r) && r >= 0 && r < 4294967295 && (i.copy_index = r), t || i.factor_match ? i : void 0;
}
function mh(e) {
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
    const a = mh(t);
    super(a ?? n ?? t), this.code = t, this.retryable = r, a && (this.diagnostics = gh(i)), t === "passkey_rotate_expired" && typeof o?.madePasskey == "boolean" && (this.madePasskey = o.madePasskey);
  }
  toPayload() {
    const t = mh(this.code), n = t ? gh(this.diagnostics) : void 0;
    return {
      code: this.code,
      message: t ?? this.message,
      retryable: this.retryable,
      ...n ? { diagnostics: n } : {},
      ...this.code === "passkey_rotate_expired" && typeof this.madePasskey == "boolean" ? { madePasskey: this.madePasskey } : {}
    };
  }
}
function bh(e) {
  let t;
  try {
    t = new URL(e);
  } catch {
    return !1;
  }
  const n = t.hostname.toLowerCase();
  return n === "localhost" || n === "127.0.0.1" || n === "::1" || n === "[::1]" ? t.protocol === "http:" || t.protocol === "https:" : !!(t.protocol === "https:" && (n === "avibe.bot" || n.endsWith(".avibe.bot")));
}
function Nx(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return t.channel === jr && t.version === Vr && typeof t.id == "string" && t.id.length > 0 && typeof t.op == "string";
}
const Mx = /^[A-Za-z0-9_-]{16,128}$/;
function Dd(e) {
  return typeof e == "object" && e !== null;
}
function Dx(e) {
  return Dd(e) ? e.channel === jr && e.version === Vr && e.kind === "event" && e.event === "confirm.surface" : !1;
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
        channel: jr,
        version: Vr,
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
      channel: jr,
      version: Vr,
      build: ye,
      capabilities: {
        operations: Array.from(this.handlers.keys())
      }
    });
  }
  async onMessage(t) {
    if (window.parent === window || t.source !== window.parent || !bh(t.origin)) return;
    if (Dx(t.data)) {
      if (t.origin === this.pinnedParentOrigin && t.source === this.pinnedSource) {
        const c = t.data.surface ?? t.data.payload;
        c !== void 0 && this.recordParentSurfaceEvent(t.data, c);
      }
      return;
    }
    if (!Nx(t.data)) return;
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
    if (n.authorizationWindow !== void 0 && (typeof n.authorizationWindow != "string" || !Mx.test(n.authorizationWindow))) {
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
        channel: jr,
        version: Vr,
        id: n.id,
        ok: !0,
        result: c
      });
    } catch (c) {
      const d = c instanceof y ? c.toPayload() : { code: "internal_error", retryable: !1 };
      this.reply(t.source, { channel: jr, version: Vr, id: n.id, ok: !1, error: d }), r && this.clearPin();
    } finally {
      this.activeSurfaceSlots.delete(n.id);
    }
  }
  validateInitialHandshake(t, n) {
    if (t.op !== "handshake" || !Dd(t.payload)) return null;
    const r = t.payload.parentOrigin, i = t.payload.nonce;
    return typeof r != "string" || r !== n || !bh(r) || typeof i != "string" || i.length < 16 || i.length > 256 ? null : i;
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
    return { channel: jr, version: Vr, id: t, ok: !1, error: { code: n, message: r, retryable: i } };
  }
  reply(t, n) {
    !t || this.pinnedParentOrigin === null || t.postMessage(n, this.pinnedParentOrigin);
  }
  postToParent(t, n) {
    t.postMessage(n, "*");
  }
}
function xf() {
  return new URLSearchParams((window.location.hash ?? "").slice(1));
}
function Ig(e, t, n, r = {}) {
  const i = new URL(window.location.href);
  return ye.buildHash !== "dev" && (i.pathname = `/v/${ye.buildHash}/index.html`), i.search = "", i.hash = new URLSearchParams({ mode: e, id: t, ...n, ...r }).toString(), i.toString();
}
function vi(e) {
  if (!e || typeof e != "object") return !1;
  const t = e;
  return t.buildHash === ye.buildHash && t.sandboxVersion === ye.sandboxVersion;
}
async function jx() {
  if (ye.buildHash === "dev") return;
  const e = new URL(window.location.href);
  if (e.pathname !== `/v/${ye.buildHash}/index.html` || e.search)
    throw new Error("Sandbox release document URL mismatch");
  const t = document.querySelectorAll('link[rel="stylesheet"]');
  if (t.length !== 1 || !t[0].integrity.startsWith("sha256-") || !t[0].href.startsWith(`${e.origin}/v/${ye.buildHash}/assets/`))
    throw new Error("Sandbox release stylesheet is not pinned");
  const n = t[0];
  n.sheet || await new Promise((r, i) => {
    const o = () => s(new Error("Sandbox release stylesheet failed integrity or loading")), a = () => n.sheet ? s() : o(), s = (d) => {
      clearTimeout(c), n.removeEventListener("load", a), n.removeEventListener("error", o), window.removeEventListener("load", a), window.removeEventListener("pagehide", o), d ? i(d) : r();
    }, c = setTimeout(o, 1e4);
    n.addEventListener("load", a, { once: !0 }), n.addEventListener("error", o, { once: !0 }), window.addEventListener("load", a, { once: !0 }), window.addEventListener("pagehide", o, { once: !0 }), (n.sheet || document.readyState === "complete") && a();
  });
}
class kn extends Error {
  constructor(t) {
    let n;
    t instanceof Error ? n = t.message : typeof t == "string" ? n = t : n = "", super(n), this.name = this.constructor.name;
  }
}
class Tn extends kn {
}
class Ac extends kn {
}
class zs extends kn {
}
class Vx extends kn {
}
class Wx extends kn {
}
class qx extends kn {
}
class Gx extends kn {
}
class Zx extends kn {
}
class Yx extends kn {
}
class Xx extends kn {
}
class Sf extends kn {
}
const Jx = {}, Pg = Qx(globalThis, Jx);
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
async function e1() {
  if (Pg !== void 0 && globalThis.crypto !== void 0)
    return globalThis.crypto.subtle;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Tx);
    return e.subtle;
  } catch (e) {
    throw new Sf(e);
  }
}
class _f {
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
const _r = {
  Base: 0,
  Psk: 1,
  Auth: 2,
  AuthPsk: 3
}, vh = {
  DhkemX25519HkdfSha256: 32
}, Tg = {
  HkdfSha256: 1
}, Af = {
  Aes128Gcm: 1,
  Aes256Gcm: 2,
  ExportOnly: 65535
}, Vc = 8192, t1 = 268435456, kh = 32, At = /* @__PURE__ */ new Uint8Array(0), Cn = 0n, eo = 1n, Ns = 2n, n1 = /* @__PURE__ */ new Uint8Array([
  75,
  69,
  77,
  0,
  0
]), xh = /* @__PURE__ */ new Uint8Array([
  72,
  80,
  75,
  69,
  45,
  118,
  49
]);
function Ec(e) {
  return new Uint8Array(Oe(e));
}
function Oe(e) {
  return e instanceof ArrayBuffer ? e : ArrayBuffer.isView(e) ? new Uint8Array(e.buffer, e.byteOffset, e.byteLength).slice().buffer : new Uint8Array(e).slice().buffer;
}
class r1 extends _f {
  constructor() {
    super(), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Tg.HkdfSha256
    }), Object.defineProperty(this, "hashSize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 0
    }), Object.defineProperty(this, "_suiteId", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: At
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
    return r.set(xh, 0), r.set(this._suiteId, 7), r.set(t, 7 + this._suiteId.byteLength), r.set(n, 7 + this._suiteId.byteLength + t.byteLength), r;
  }
  buildLabeledInfo(t, n, r) {
    this._checkInit();
    const i = new Uint8Array(9 + this._suiteId.byteLength + t.byteLength + n.byteLength);
    return i.set(new Uint8Array([0, r]), 0), i.set(xh, 2), i.set(this._suiteId, 9), i.set(t, 9 + this._suiteId.byteLength), i.set(n, 9 + this._suiteId.byteLength + t.byteLength), i;
  }
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : Oe(t);
    if (r.byteLength !== this.hashSize)
      throw new Tn("The salt length must be the same as the hashSize");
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
    let c = At;
    const d = Ec(n), l = new Uint8Array(1);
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
    if (this._suiteId === At)
      throw new Error("Not initialized. Call init()");
  }
}
class Cg extends r1 {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Tg.HkdfSha256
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
const fa = (e) => typeof e == "object" && e !== null && typeof e.privateKey == "object" && typeof e.publicKey == "object";
function Ta(e, t) {
  if (t <= 0)
    throw new Error("i2Osp: too small size");
  if (e >= 256 ** t)
    throw new Error("i2Osp: too large integer");
  const n = new Uint8Array(t);
  for (let r = 0; r < t && e; r++)
    n[t - (r + 1)] = e % 256, e = Math.floor(e / 256);
  return n;
}
function Ms(e, t) {
  const n = new Uint8Array(e.length + t.length);
  return n.set(e, 0), n.set(t, e.length), n;
}
function Sh(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = atob(t), r = new Uint8Array(n.length);
  for (let i = 0; i < n.length; i++)
    r[i] = n.charCodeAt(i);
  return r;
}
async function i1() {
  if (typeof Pg < "u" && globalThis.crypto !== void 0)
    return globalThis.crypto;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Tx);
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
const a1 = /* @__PURE__ */ new Uint8Array([
  101,
  97,
  101,
  95,
  112,
  114,
  107
]), s1 = /* @__PURE__ */ new Uint8Array([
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
    i.set(Ta(this.id, 2), 3), this._kdf.init(i);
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
    if (n.byteLength > Vc)
      throw new Tn("Too long ikm");
    return await this._prim.deriveKeyPair(n);
  }
  async encap(t) {
    let n;
    t.ekm === void 0 ? n = await this.generateKeyPair() : fa(t.ekm) ? n = t.ekm : n = await this.deriveKeyPair(t.ekm);
    const r = await this._prim.serializePublicKey(n.publicKey), i = await this._prim.serializePublicKey(t.recipientPublicKey);
    try {
      let o;
      if (t.senderKey === void 0)
        o = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey));
      else {
        const c = fa(t.senderKey) ? t.senderKey.privateKey : t.senderKey, d = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey)), l = new Uint8Array(await this._prim.dh(c, t.recipientPublicKey));
        o = Ms(d, l);
      }
      let a;
      if (t.senderKey === void 0)
        a = Ms(new Uint8Array(r), new Uint8Array(i));
      else {
        const c = fa(t.senderKey) ? t.senderKey.publicKey : await this._prim.derivePublicKey(t.senderKey), d = await this._prim.serializePublicKey(c);
        a = c1(new Uint8Array(r), new Uint8Array(i), new Uint8Array(d));
      }
      const s = await this._generateSharedSecret(o, a);
      return {
        enc: r,
        sharedSecret: s
      };
    } catch (o) {
      throw new Vx(o);
    }
  }
  async decap(t) {
    const n = Oe(t.enc), r = await this._prim.deserializePublicKey(n), i = fa(t.recipientKey) ? t.recipientKey.privateKey : t.recipientKey, o = fa(t.recipientKey) ? t.recipientKey.publicKey : await this._prim.derivePublicKey(t.recipientKey), a = await this._prim.serializePublicKey(o);
    try {
      let s;
      if (t.senderPublicKey === void 0)
        s = new Uint8Array(await this._prim.dh(i, r));
      else {
        const d = new Uint8Array(await this._prim.dh(i, r)), l = new Uint8Array(await this._prim.dh(i, t.senderPublicKey));
        s = Ms(d, l);
      }
      let c;
      if (t.senderPublicKey === void 0)
        c = Ms(new Uint8Array(n), new Uint8Array(a));
      else {
        const d = await this._prim.serializePublicKey(t.senderPublicKey);
        c = new Uint8Array(n.byteLength + a.byteLength + d.byteLength), c.set(new Uint8Array(n), 0), c.set(new Uint8Array(a), n.byteLength), c.set(new Uint8Array(d), n.byteLength + a.byteLength);
      }
      return await this._generateSharedSecret(s, c);
    } catch (s) {
      throw new Wx(s);
    }
  }
  async _generateSharedSecret(t, n) {
    const r = this._kdf.buildLabeledIkm(a1, t), i = this._kdf.buildLabeledInfo(s1, n, this.secretSize);
    return await this._kdf.extractAndExpand(At, r, i, this.secretSize);
  }
}
const Ds = ["deriveBits"], l1 = /* @__PURE__ */ new Uint8Array([
  100,
  107,
  112,
  95,
  112,
  114,
  107
]), u1 = /* @__PURE__ */ new Uint8Array([115, 107]);
class to {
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
      return Promise.reject(new Ac(n));
    }
  }
  async deserializePublicKey(t) {
    try {
      return await this._importRawKey(Oe(t), !0);
    } catch (n) {
      throw new zs(n);
    }
  }
  serializePrivateKey(t) {
    try {
      return Promise.resolve(t.key.buffer);
    } catch (n) {
      return Promise.reject(new Ac(n));
    }
  }
  async deserializePrivateKey(t) {
    try {
      return await this._importRawKey(Oe(t), !1);
    } catch (n) {
      throw new zs(n);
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
      throw new zs(i);
    }
  }
  async generateKeyPair() {
    try {
      const t = await this._curve.utils.randomSecretKey(), n = new to(this._algName, t, "private", Ds);
      return { publicKey: await this.derivePublicKey(n), privateKey: n };
    } catch (t) {
      throw new Sf(t);
    }
  }
  async deriveKeyPair(t) {
    try {
      const n = Oe(t), r = await this._hkdf.labeledExtract(At.buffer, l1, new Uint8Array(n)), i = await this._hkdf.labeledExpand(r, u1, At, this._nSk), o = new to(this._algName, new Uint8Array(i), "private", Ds);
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
      return Promise.resolve(new to(this._algName, n, "public"));
    } catch (n) {
      return Promise.reject(new zs(n));
    }
  }
  dh(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t.key, n.key).buffer);
    } catch (r) {
      return Promise.reject(new Ac(r));
    }
  }
  _importRawKey(t, n) {
    return new Promise((r, i) => {
      n && t.byteLength !== this._nPk && i(new Error("Invalid length of the key")), !n && t.byteLength !== this._nSk && i(new Error("Invalid length of the key")), r(new to(this._algName, new Uint8Array(t), n ? "public" : "private", n ? [] : Ds));
    });
  }
  _importJWK(t, n) {
    return new Promise((r, i) => {
      t.kty !== "OKP" && i(new Error(`Invalid kty: ${t.kty}`)), t.crv !== this._algName && i(new Error(`Invalid crv: ${t.crv}`)), n ? (typeof t.d < "u" && i(new Error("Invalid key: `d` should not be set")), typeof t.x != "string" && i(new Error("Invalid key: `x` not found")), r(new to(this._algName, Sh(t.x), "public"))) : (typeof t.d != "string" && i(new Error("Invalid key: `d` not found")), r(new to(this._algName, Sh(t.d), "private", Ds)));
    });
  }
}
const p1 = ["encrypt", "decrypt"];
function h1(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function ja(e, t = "") {
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new Error(`${n}expected integer >0, got ${e}`);
  }
}
function ur(e, t, n = "") {
  const r = h1(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const a = n && `"${n}" `, s = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(a + "expected Uint8Array" + s + ", got " + c);
  }
  return e;
}
function Wc(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function y1(e, t) {
  ur(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new Error('"digestInto() output" expected to be of length >=' + n);
}
function w1(e) {
  if (typeof e == "bigint") {
    if (!Ic(e))
      throw new Error("positive bigint expected, got " + e);
  } else
    ja(e);
  return e;
}
function qc(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
const g1 = /* @__PURE__ */ new Uint32Array([287454020]), m1 = /* @__PURE__ */ new Uint8Array(g1.buffer);
m1[0];
function xl(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function An(e, t) {
  return e << 32 - t | e >>> t;
}
const Og = /* @ts-ignore: to use toHex */ typeof Uint8Array.from([]).toHex == "function" && // @ts-ignore: to use fromHex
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
function k1(e) {
  if (ur(e), Og)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += b1[e[n]];
  return t;
}
const Jn = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function wu(e) {
  if (e >= Jn._0 && e <= Jn._9)
    return e - Jn._0;
  if (e >= Jn.A && e <= Jn.F)
    return e - (Jn.A - 10);
  if (e >= Jn.a && e <= Jn.f)
    return e - (Jn.a - 10);
}
function x1(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (Og)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const a = wu(e.charCodeAt(o)), s = wu(e.charCodeAt(o + 1));
    if (a === void 0 || s === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = a * 16 + s;
  }
  return r;
}
function S1(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  let t = Cn;
  for (let n = 0; n < e.length; n++) {
    const r = wu(e.charCodeAt(n));
    if (r === void 0)
      throw new Error('hex string expected, got non-hex character "' + e[n] + '" at index ' + n);
    t = t << 4n | v1[r];
  }
  return t;
}
function _1(e) {
  ja(e, "numberToBigint");
  let t = e, n = Cn, r = 1n;
  for (; t > 0; )
    t % 2 === 1 && (n += r), t = Math.floor(t / 2), r <<= 1n;
  return n;
}
function _h(e) {
  return S1(k1(gu(ur(e)).reverse()));
}
function A1(e, t) {
  ja(t), e = w1(e);
  const n = x1(e.toString(16).padStart(t * 2, "0"));
  if (n.length !== t)
    throw new Error("number too large");
  return n;
}
function E1(e, t) {
  return A1(e, t).reverse();
}
function gu(e) {
  return Uint8Array.from(e);
}
function Ic(e) {
  return typeof e == "bigint" && Cn <= e;
}
function I1(e, t, n) {
  return Ic(e) && Ic(t) && Ic(n) && t <= e && e < n;
}
function Ah(e, t, n, r) {
  if (!I1(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function P1(e, t = {}, n = {}) {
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
async function T1(e = 32) {
  const t = await i1(), n = new Uint8Array(e);
  return t.getRandomValues(n), n;
}
function C1(e) {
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
function O1(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash must wrapped by utils.createHasher");
  ja(e.outputLen), ja(e.blockLen);
}
function R1(e, t = {}) {
  const n = (o, a) => e(a).update(o).digest(), r = e(void 0), i = Object.assign(n, {
    outputLen: r.outputLen,
    blockLen: r.blockLen,
    create: (o) => e(o),
    ...t
  });
  return Object.freeze(i);
}
let Rg = class {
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
    }), O1(t), ur(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), qc(i);
  }
  update(t) {
    return Wc(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    Wc(this), ur(t, this.outputLen, "output"), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const Bg = (e, t, n) => new Rg(e, t).update(n).digest();
Bg.create = (e, t) => new Rg(e, t);
function B1(e, t, n) {
  return e & t ^ ~e & n;
}
function $1(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let K1 = class {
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
    }), this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = xl(this.buffer);
  }
  update(t) {
    Wc(this), ur(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = xl(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    Wc(this), y1(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, qc(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, _1(this.length * 8), o), this.process(r, 0);
    const s = xl(t), c = this.outputLen;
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
const Ar = /* @__PURE__ */ Uint32Array.from([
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
]), Er = /* @__PURE__ */ new Uint32Array(64);
let U1 = class extends K1 {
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
      Er[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Er[u - 15], p = Er[u - 2], h = An(f, 7) ^ An(f, 18) ^ f >>> 3, g = An(p, 17) ^ An(p, 19) ^ p >>> 10;
      Er[u] = g + Er[u - 7] + h + Er[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = An(s, 6) ^ An(s, 11) ^ An(s, 25), p = l + f + B1(s, c, d) + H1[u] + Er[u] | 0, g = (An(r, 2) ^ An(r, 13) ^ An(r, 22)) + $1(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    qc(Er);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), qc(this.buffer);
  }
}, L1 = class extends U1 {
  constructor() {
    super(32), Object.defineProperty(this, "A", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Ar[0] | 0
    }), Object.defineProperty(this, "B", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Ar[1] | 0
    }), Object.defineProperty(this, "C", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Ar[2] | 0
    }), Object.defineProperty(this, "D", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Ar[3] | 0
    }), Object.defineProperty(this, "E", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Ar[4] | 0
    }), Object.defineProperty(this, "F", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Ar[5] | 0
    }), Object.defineProperty(this, "G", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Ar[6] | 0
    }), Object.defineProperty(this, "H", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Ar[7] | 0
    });
  }
};
const z1 = /* @__PURE__ */ R1(
  () => new L1(),
  /* @__PURE__ */ C1(1)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function $g(e, t) {
  const n = e % t;
  return n >= Cn ? n : t + n;
}
function on(e, t, n) {
  let r = e;
  for (; t-- > Cn; )
    r *= r, r %= n;
  return r;
}
function N1(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function M1(e) {
  return P1(e, {
    adjustScalarBytes: "function",
    powPminus2: "function"
  }), Object.freeze({ ...e });
}
function D1(e) {
  const t = M1(e), { P: n, type: r, adjustScalarBytes: i, powPminus2: o, randomBytes: a } = t, s = r === "x25519";
  if (!s && r !== "x448")
    throw new Error("invalid type");
  const c = a || T1, d = s ? 255n : 448n, l = s ? 32 : 56, u = s ? 9n : 5n, f = s ? 121665n : 39081n, p = s ? Ns ** 254n : Ns ** 447n, h = s ? 8n * Ns ** 251n - eo : 4n * Ns ** 445n - eo, g = p + h + eo, w = (_) => $g(_, n), m = v(u);
  function v(_) {
    return E1(w(_), l);
  }
  function x(_) {
    const A = gu(ur(_, l, "uCoordinate"));
    return s && (A[31] &= 127), w(_h(A));
  }
  function b(_) {
    return _h(i(gu(ur(_, l, "scalar"))));
  }
  function k(_, A) {
    const C = N(x(A), b(_));
    if (C === Cn)
      throw new Error("invalid private or public key received");
    return v(C);
  }
  function K(_) {
    return k(_, m);
  }
  const U = K, L = k;
  function B(_, A, C) {
    const R = w(_ * (A - C));
    return A = w(A - R), C = w(C + R), { x_2: A, x_3: C };
  }
  function N(_, A) {
    Ah("u", _, Cn, n), Ah("scalar", A, p, g);
    const C = A, R = _;
    let E = eo, S = Cn, P = _, O = eo, $ = Cn;
    for (let H = d - 1n; H >= Cn; H--) {
      const D = C >> H & eo;
      $ ^= D, { x_2: E, x_3: P } = B($, E, P), { x_2: S, x_3: O } = B($, S, O), $ = D;
      const W = E + S, Y = w(W * W), V = E - S, X = w(V * V), q = Y - X, ce = P + O, de = P - O, Te = w(de * W), dt = w(ce * V), lt = Te + dt, Nt = Te - dt;
      P = w(lt * lt), O = w(R * w(Nt * Nt)), E = w(Y * X), S = w(q * (Y + w(f * q)));
    }
    ({ x_2: E, x_3: P } = B($, E, P)), { x_2: S, x_3: O } = B($, S, O);
    const z = o(S);
    return w(E * z);
  }
  const F = {
    secretKey: l,
    publicKey: l,
    seed: l
  }, T = async (_) => (_ === void 0 && (_ = await c(l)), ur(_, F.seed, "seed"), _), I = { randomSecretKey: T };
  return Object.freeze({
    keygen: N1(T, U),
    getSharedSecret: L,
    getPublicKey: U,
    scalarMult: k,
    scalarMultBase: K,
    utils: I,
    GuBytes: m.slice(),
    lengths: F
  });
}
class F1 extends _f {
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
    return await this._api.importKey("raw", t, { name: "AES-GCM" }, !0, p1);
  }
}
class j1 {
  constructor() {
    Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Af.Aes128Gcm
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
      value: Af.Aes256Gcm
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
function Eh() {
  return new Promise((e, t) => {
    t(new Sf("Not supported"));
  });
}
const W1 = new Uint8Array([115, 101, 99]);
class Ef {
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
    return await Eh();
  }
  async open(t, n) {
    return await Eh();
  }
  async export(t, n) {
    const r = Oe(t);
    if (r.byteLength > Vc)
      throw new Tn("Too long exporter context");
    try {
      return await this._kdf.labeledExpand(this.exporterSecret, W1, new Uint8Array(r), n);
    } catch (i) {
      throw new qx(i);
    }
  }
}
class q1 extends Ef {
}
class G1 extends Ef {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), this.enc = i;
  }
}
class Kg extends Ef {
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
    const n = Ta(t.seq, t.baseNonce.byteLength);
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
}, Pc;
class Hg {
  constructor() {
    Pc.set(this, Promise.resolve());
  }
  async lock() {
    let t;
    const n = new Promise((i) => {
      t = i;
    }), r = Z1(this, Pc, "f");
    return Y1(this, Pc, n, "f"), await r, t;
  }
}
Pc = /* @__PURE__ */ new WeakMap();
var Ih = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, X1 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, ka;
class J1 extends Kg {
  constructor() {
    super(...arguments), ka.set(this, void 0);
  }
  async open(t, n = At.buffer) {
    X1(this, ka, Ih(this, ka, "f") ?? new Hg(), "f");
    const r = await Ih(this, ka, "f").lock();
    let i;
    try {
      i = await this._ctx.key.open(this.computeNonce(this._ctx), Oe(t), Oe(n));
    } catch (o) {
      throw new Zx(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
ka = /* @__PURE__ */ new WeakMap();
var Ph = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, Q1 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, xa;
class e2 extends Kg {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), xa.set(this, void 0), this.enc = i;
  }
  async seal(t, n = At.buffer) {
    Q1(this, xa, Ph(this, xa, "f") ?? new Hg(), "f");
    const r = await Ph(this, xa, "f").lock();
    let i;
    try {
      i = await this._ctx.key.seal(this.computeNonce(this._ctx), Oe(t), Oe(n));
    } catch (o) {
      throw new Gx(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
xa = /* @__PURE__ */ new WeakMap();
const t2 = new Uint8Array([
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
]), n2 = new Uint8Array([101, 120, 112]), r2 = new Uint8Array([
  105,
  110,
  102,
  111,
  95,
  104,
  97,
  115,
  104
]), i2 = new Uint8Array([107, 101, 121]), o2 = new Uint8Array([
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
]), a2 = new Uint8Array([115, 101, 99, 114, 101, 116]), s2 = new Uint8Array([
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
class c2 extends _f {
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
      throw new Tn("KemId cannot be used");
    if (this._kem = t.kem, typeof t.kdf == "number")
      throw new Tn("KdfId cannot be used");
    if (this._kdf = t.kdf, typeof t.aead == "number")
      throw new Tn("AeadId cannot be used");
    this._aead = t.aead, this._suiteId = new Uint8Array(s2), this._suiteId.set(Ta(this._kem.id, 2), 4), this._suiteId.set(Ta(this._kdf.id, 2), 6), this._suiteId.set(Ta(this._aead.id, 2), 8), this._kdf.init(this._suiteId);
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
    return t.psk !== void 0 ? r = t.senderKey !== void 0 ? _r.AuthPsk : _r.Psk : r = t.senderKey !== void 0 ? _r.Auth : _r.Base, await this._keyScheduleS(r, n.sharedSecret, n.enc, t);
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
    return t.psk !== void 0 ? r = t.senderPublicKey !== void 0 ? _r.AuthPsk : _r.Psk : r = t.senderPublicKey !== void 0 ? _r.Auth : _r.Base, await this._keyScheduleR(r, n, t);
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
  async seal(t, n, r = At.buffer) {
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
  async open(t, n, r = At.buffer) {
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
    const i = r.psk === void 0 ? At : Ec(r.psk.id), o = await this._kdf.labeledExtract(At, o2, i), a = r.info === void 0 ? At : Ec(r.info), s = await this._kdf.labeledExtract(At, r2, a), c = new Uint8Array(1 + o.byteLength + s.byteLength);
    c.set(new Uint8Array([t]), 0), c.set(new Uint8Array(o), 1), c.set(new Uint8Array(s), 1 + o.byteLength);
    const d = r.psk === void 0 ? At : Ec(r.psk.key), l = this._kdf.buildLabeledIkm(a2, d), u = this._kdf.buildLabeledInfo(n2, c, this._kdf.hashSize), f = await this._kdf.extractAndExpand(n, l, u, this._kdf.hashSize);
    if (this._aead.id === Af.ExportOnly)
      return { aead: this._aead, exporterSecret: f };
    const p = this._kdf.buildLabeledInfo(i2, c, this._aead.keySize), h = await this._kdf.extractAndExpand(n, l, p, this._aead.keySize), g = this._kdf.buildLabeledInfo(t2, c, this._aead.nonceSize), w = await this._kdf.extractAndExpand(n, l, g, this._aead.nonceSize);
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
    return o.key === void 0 ? new G1(this._api, this._kdf, o.exporterSecret, r) : new e2(this._api, this._kdf, o, r);
  }
  async _keyScheduleR(t, n, r) {
    const i = await this._keySchedule(t, n, r);
    return i.key === void 0 ? new q1(this._api, this._kdf, i.exporterSecret) : new J1(this._api, this._kdf, i);
  }
  _validateInputLength(t) {
    if (t.info !== void 0 && t.info.byteLength > t1)
      throw new Tn("Too long info");
    if (t.psk !== void 0) {
      if (t.psk.key.byteLength < kh)
        throw new Tn(`PSK must have at least ${kh} bytes`);
      if (t.psk.key.byteLength > Vc)
        throw new Tn("Too long psk.key");
      if (t.psk.id.byteLength > Vc)
        throw new Tn("Too long psk.id");
    }
  }
}
class d2 extends c2 {
}
let l2 = class extends Cg {
};
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const u2 = 1n, Th = 2n, f2 = 3n, p2 = 5n, Ug = 0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffedn;
function h2(e) {
  const t = 10n, n = 20n, r = 40n, i = 80n, o = Ug, s = e * e % o * e % o, c = on(s, Th, o) * s % o, d = on(c, u2, o) * e % o, l = on(d, p2, o) * d % o, u = on(l, t, o) * l % o, f = on(u, n, o) * u % o, p = on(f, r, o) * f % o, h = on(p, i, o) * p % o, g = on(h, i, o) * p % o, w = on(g, t, o) * l % o;
  return { pow_p_5_8: on(w, Th, o) * e % o, b2: s };
}
function y2(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const w2 = /* @__PURE__ */ (() => {
  const e = Ug;
  return D1({
    P: e,
    type: "x25519",
    powPminus2: (t) => {
      const { pow_p_5_8: n, b2: r } = h2(t);
      return $g(on(n, f2, e) * r, e);
    },
    adjustScalarBytes: y2
  });
})();
class g2 extends Cg {
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : Oe(t), i = Oe(n);
    if (r.byteLength !== this.hashSize)
      return Bg(z1, new Uint8Array(r), new Uint8Array(i)).buffer;
    const o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
}
class m2 extends f1 {
  constructor(t) {
    super("X25519", 32, w2, t);
  }
  derive(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t, n));
    } catch (r) {
      return Promise.reject(new Ac(r));
    }
  }
}
class b2 extends d1 {
  constructor() {
    const t = new g2();
    super(vh.DhkemX25519HkdfSha256, new m2(t), t), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: vh.DhkemX25519HkdfSha256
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
function v2(e, t, n) {
  return e & t ^ ~e & n;
}
function k2(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let If = class {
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
    this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = kl(this.buffer);
  }
  update(t) {
    Bo(this), Fn(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = kl(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    Bo(this), ff(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, jn(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const s = kl(t), c = this.outputLen;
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
const Ir = /* @__PURE__ */ Uint32Array.from([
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
]), Fs = /* @__PURE__ */ BigInt(2 ** 32 - 1), Ch = /* @__PURE__ */ BigInt(32);
function x2(e, t = !1) {
  return t ? { h: Number(e & Fs), l: Number(e >> Ch & Fs) } : { h: Number(e >> Ch & Fs) | 0, l: Number(e & Fs) | 0 };
}
function Lg(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: a, l: s } = x2(e[o], t);
    [r[o], i[o]] = [a, s];
  }
  return [r, i];
}
const Oh = (e, t, n) => e >>> n, Rh = (e, t, n) => e << 32 - n | t >>> n, no = (e, t, n) => e >>> n | t << 32 - n, ro = (e, t, n) => e << 32 - n | t >>> n, js = (e, t, n) => e << 64 - n | t >>> n - 32, Vs = (e, t, n) => e >>> n - 32 | t << 64 - n, S2 = (e, t, n) => e << n | t >>> 32 - n, _2 = (e, t, n) => t << n | e >>> 32 - n, A2 = (e, t, n) => t << n - 32 | e >>> 64 - n, E2 = (e, t, n) => e << n - 32 | t >>> 64 - n;
function Qn(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const I2 = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), P2 = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, T2 = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), C2 = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, O2 = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), R2 = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, B2 = /* @__PURE__ */ Uint32Array.from([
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
]), Pr = /* @__PURE__ */ new Uint32Array(64);
class $2 extends If {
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
      Pr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Pr[u - 15], p = Pr[u - 2], h = _n(f, 7) ^ _n(f, 18) ^ f >>> 3, g = _n(p, 17) ^ _n(p, 19) ^ p >>> 10;
      Pr[u] = g + Pr[u - 7] + h + Pr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = _n(s, 6) ^ _n(s, 11) ^ _n(s, 25), p = l + f + v2(s, c, d) + B2[u] + Pr[u] | 0, g = (_n(r, 2) ^ _n(r, 13) ^ _n(r, 22)) + k2(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    jn(Pr);
  }
  destroy() {
    this.destroyed = !0, this.set(0, 0, 0, 0, 0, 0, 0, 0), jn(this.buffer);
  }
}
class K2 extends $2 {
  // We cannot use array here since array allows indexing by variable
  // which means optimizer/compiler cannot use registers.
  A = Ir[0] | 0;
  B = Ir[1] | 0;
  C = Ir[2] | 0;
  D = Ir[3] | 0;
  E = Ir[4] | 0;
  F = Ir[5] | 0;
  G = Ir[6] | 0;
  H = Ir[7] | 0;
  constructor() {
    super(32);
  }
}
const zg = Lg([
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
].map((e) => BigInt(e))), H2 = zg[0], U2 = zg[1], Tr = /* @__PURE__ */ new Uint32Array(80), Cr = /* @__PURE__ */ new Uint32Array(80);
class L2 extends If {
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
      Tr[x] = t.getUint32(n), Cr[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const b = Tr[x - 15] | 0, k = Cr[x - 15] | 0, K = no(b, k, 1) ^ no(b, k, 8) ^ Oh(b, k, 7), U = ro(b, k, 1) ^ ro(b, k, 8) ^ Rh(b, k, 7), L = Tr[x - 2] | 0, B = Cr[x - 2] | 0, N = no(L, B, 19) ^ js(L, B, 61) ^ Oh(L, B, 6), F = ro(L, B, 19) ^ Vs(L, B, 61) ^ Rh(L, B, 6), T = T2(U, F, Cr[x - 7], Cr[x - 16]), I = C2(T, K, N, Tr[x - 7], Tr[x - 16]);
      Tr[x] = I | 0, Cr[x] = T | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: a, Ch: s, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: g, Gl: w, Hh: m, Hl: v } = this;
    for (let x = 0; x < 80; x++) {
      const b = no(u, f, 14) ^ no(u, f, 18) ^ js(u, f, 41), k = ro(u, f, 14) ^ ro(u, f, 18) ^ Vs(u, f, 41), K = u & p ^ ~u & g, U = f & h ^ ~f & w, L = O2(v, k, U, U2[x], Cr[x]), B = R2(L, m, b, K, H2[x], Tr[x]), N = L | 0, F = no(r, i, 28) ^ js(r, i, 34) ^ js(r, i, 39), T = ro(r, i, 28) ^ Vs(r, i, 34) ^ Vs(r, i, 39), I = r & o ^ r & s ^ o & s, _ = i & a ^ i & c ^ a & c;
      m = g | 0, v = w | 0, g = p | 0, w = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = Qn(d | 0, l | 0, B | 0, N | 0), d = s | 0, l = c | 0, s = o | 0, c = a | 0, o = r | 0, a = i | 0;
      const A = I2(N, T, _);
      r = P2(A, B, F, I), i = A | 0;
    }
    ({ h: r, l: i } = Qn(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: a } = Qn(this.Bh | 0, this.Bl | 0, o | 0, a | 0), { h: s, l: c } = Qn(this.Ch | 0, this.Cl | 0, s | 0, c | 0), { h: d, l } = Qn(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = Qn(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = Qn(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: g, l: w } = Qn(this.Gh | 0, this.Gl | 0, g | 0, w | 0), { h: m, l: v } = Qn(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, a, s, c, d, l, u, f, p, h, g, w, m, v);
  }
  roundClean() {
    jn(Tr, Cr);
  }
  destroy() {
    this.destroyed = !0, jn(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
class z2 extends L2 {
  Ah = yt[0] | 0;
  Al = yt[1] | 0;
  Bh = yt[2] | 0;
  Bl = yt[3] | 0;
  Ch = yt[4] | 0;
  Cl = yt[5] | 0;
  Dh = yt[6] | 0;
  Dl = yt[7] | 0;
  Eh = yt[8] | 0;
  El = yt[9] | 0;
  Fh = yt[10] | 0;
  Fl = yt[11] | 0;
  Gh = yt[12] | 0;
  Gl = yt[13] | 0;
  Hh = yt[14] | 0;
  Hl = yt[15] | 0;
  constructor() {
    super(64);
  }
}
const se = /* @__PURE__ */ Md(
  () => new K2(),
  /* @__PURE__ */ xg(1)
), mu = /* @__PURE__ */ Md(
  () => new z2(),
  /* @__PURE__ */ xg(3)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const xt = /* @__PURE__ */ BigInt(0), Ze = /* @__PURE__ */ BigInt(1), ki = /* @__PURE__ */ BigInt(2), Ng = /* @__PURE__ */ BigInt(3), Mg = /* @__PURE__ */ BigInt(4), Dg = /* @__PURE__ */ BigInt(5), N2 = /* @__PURE__ */ BigInt(7), Fg = /* @__PURE__ */ BigInt(8), M2 = /* @__PURE__ */ BigInt(9), jg = /* @__PURE__ */ BigInt(16);
function Je(e, t) {
  if (t <= xt)
    throw new Error("mod: expected positive modulus, got " + t);
  const n = e % t;
  return n >= xt ? n : t + n;
}
function Ve(e, t, n) {
  if (t < xt)
    throw new Error("pow2: expected non-negative exponent, got " + t);
  let r = e;
  for (; t-- > xt; )
    r *= r, r %= n;
  return r;
}
function Bh(e, t) {
  if (e === xt)
    throw new Error("invert: expected non-zero number");
  if (t <= xt)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = Je(e, t), r = t, i = xt, o = Ze;
  for (; n !== xt; ) {
    const s = r / n, c = r - n * s, d = i - o * s;
    r = n, n = c, i = o, o = d;
  }
  if (r !== Ze)
    throw new Error("invert: does not exist");
  return Je(i, t);
}
function Pf(e, t, n) {
  const r = e;
  if (!r.eql(r.sqr(t), n))
    throw new Error("Cannot find square root");
}
function Vg(e, t) {
  const n = e, r = (n.ORDER + Ze) / Mg, i = n.pow(t, r);
  return Pf(n, i, t), i;
}
function D2(e, t) {
  const n = e, r = (n.ORDER - Dg) / Fg, i = n.mul(t, ki), o = n.pow(i, r), a = n.mul(t, o), s = n.mul(n.mul(a, ki), o), c = n.mul(a, n.sub(s, n.ONE));
  return Pf(n, c, t), c;
}
function F2(e) {
  const t = Fd(e), n = Wg(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), a = (e + N2) / jg;
  return ((s, c) => {
    const d = s;
    let l = d.pow(c, a), u = d.mul(l, r);
    const f = d.mul(l, i), p = d.mul(l, o), h = d.eql(d.sqr(u), c), g = d.eql(d.sqr(f), c);
    l = d.cmov(l, u, h), u = d.cmov(p, f, g);
    const w = d.eql(d.sqr(u), c), m = d.cmov(l, u, w);
    return Pf(d, m, c), m;
  });
}
function Wg(e) {
  if (e < Ng)
    throw new Error("sqrt is not defined for small field");
  let t = e - Ze, n = 0;
  for (; t % ki === xt; )
    t /= ki, n++;
  let r = ki;
  const i = Fd(e);
  for (; $h(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return Vg;
  let o = i.pow(r, t);
  const a = (t + Ze) / ki;
  return function(c, d) {
    const l = c;
    if (l.is0(d))
      return d;
    if ($h(l, d) !== 1)
      throw new Error("Cannot find square root");
    let u = n, f = l.mul(l.ONE, o), p = l.pow(d, t), h = l.pow(d, a);
    for (; !l.eql(p, l.ONE); ) {
      if (l.is0(p))
        return l.ZERO;
      let g = 1, w = l.sqr(p);
      for (; !l.eql(w, l.ONE); )
        if (g++, w = l.sqr(w), g === u)
          throw new Error("Cannot find square root");
      const m = Ze << BigInt(u - g - 1), v = l.pow(f, m);
      u = g, f = l.sqr(v), p = l.mul(p, f), h = l.mul(h, v);
    }
    return h;
  };
}
function j2(e) {
  return e % Mg === Ng ? Vg : e % Fg === Dg ? D2 : e % jg === M2 ? F2(e) : Wg(e);
}
const yi = (e, t) => (Je(e, t) & Ze) === Ze, V2 = [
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
function W2(e) {
  const t = {
    ORDER: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = V2.reduce((r, i) => (r[i] = "function", r), t);
  if (ea(e, n), Fc(e.BYTES, "BYTES"), Fc(e.BITS, "BITS"), e.BYTES < 1 || e.BITS < 1)
    throw new Error("invalid field: expected BYTES/BITS > 0");
  if (e.ORDER <= Ze)
    throw new Error("invalid field: expected ORDER > 1, got " + e.ORDER);
  return e;
}
function q2(e, t, n) {
  const r = e;
  if (n < xt)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === xt)
    return r.ONE;
  if (n === Ze)
    return t;
  let i = r.ONE, o = t;
  for (; n > xt; )
    n & Ze && (i = r.mul(i, o)), o = r.sqr(o), n >>= Ze;
  return i;
}
function qg(e, t, n = !1) {
  const r = e, i = new Array(t.length).fill(n ? r.ZERO : void 0), o = t.reduce((s, c, d) => r.is0(c) ? s : (i[d] = s, r.mul(s, c)), r.ONE), a = r.inv(o);
  return t.reduceRight((s, c, d) => r.is0(c) ? s : (i[d] = r.mul(s, i[d]), r.mul(s, c)), a), i;
}
function $h(e, t) {
  const n = e, r = (n.ORDER - Ze) / ki, i = n.pow(t, r), o = n.eql(i, n.ONE), a = n.eql(i, n.ZERO), s = n.eql(i, n.neg(n.ONE));
  if (!o && !a && !s)
    throw new Error("invalid Legendre symbol result");
  return o ? 1 : a ? 0 : -1;
}
function G2(e, t) {
  if (t !== void 0 && Sg(t), e <= xt)
    throw new Error("invalid n length: expected positive n, got " + e);
  if (t !== void 0 && t < 1)
    throw new Error("invalid n length: expected positive bit length, got " + t);
  const n = vf(e);
  if (t !== void 0 && t < n)
    throw new Error(`invalid n length: expected bit length (${n}) >= n.length (${t})`);
  const r = t !== void 0 ? t : n, i = Math.ceil(r / 8);
  return { nBitLength: r, nByteLength: i };
}
const Kh = /* @__PURE__ */ new WeakMap();
class Gg {
  ORDER;
  BITS;
  BYTES;
  isLE;
  ZERO = xt;
  ONE = Ze;
  _lengths;
  _mod;
  constructor(t, n = {}) {
    if (t <= Ze)
      throw new Error("invalid field: expected ORDER > 1, got " + t);
    let r;
    this.isLE = !1, n != null && typeof n == "object" && (typeof n.BITS == "number" && (r = n.BITS), typeof n.sqrt == "function" && Object.defineProperty(this, "sqrt", { value: n.sqrt, enumerable: !0 }), typeof n.isLE == "boolean" && (this.isLE = n.isLE), n.allowedLengths && (this._lengths = Object.freeze(n.allowedLengths.slice())), typeof n.modFromBytes == "boolean" && (this._mod = n.modFromBytes));
    const { nBitLength: i, nByteLength: o } = G2(t, r);
    if (o > 2048)
      throw new Error("invalid field: expected ORDER of <= 2048 bytes");
    this.ORDER = t, this.BITS = i, this.BYTES = o, Object.freeze(this);
  }
  create(t) {
    return Je(t, this.ORDER);
  }
  isValid(t) {
    if (typeof t != "bigint")
      throw new TypeError("invalid field element: expected bigint, got " + typeof t);
    return xt <= t && t < this.ORDER;
  }
  is0(t) {
    return t === xt;
  }
  // is valid and invertible
  isValidNot0(t) {
    return !this.is0(t) && this.isValid(t);
  }
  isOdd(t) {
    return (t & Ze) === Ze;
  }
  neg(t) {
    return Je(-t, this.ORDER);
  }
  eql(t, n) {
    return t === n;
  }
  sqr(t) {
    return Je(t * t, this.ORDER);
  }
  add(t, n) {
    return Je(t + n, this.ORDER);
  }
  sub(t, n) {
    return Je(t - n, this.ORDER);
  }
  mul(t, n) {
    return Je(t * n, this.ORDER);
  }
  pow(t, n) {
    return q2(this, t, n);
  }
  div(t, n) {
    return Je(t * Bh(n, this.ORDER), this.ORDER);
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
    return Bh(t, this.ORDER);
  }
  sqrt(t) {
    let n = Kh.get(this);
    return n || Kh.set(this, n = j2(this.ORDER)), n(this, t);
  }
  toBytes(t) {
    return this.isLE ? Ag(t, this.BYTES) : bf(t, this.BYTES);
  }
  fromBytes(t, n = !1) {
    ve(t);
    const { _lengths: r, BYTES: i, isLE: o, ORDER: a, _mod: s } = this;
    if (r) {
      if (t.length < 1 || !r.includes(t.length) || t.length > i)
        throw new Error("Field.fromBytes: expected " + r + " bytes, got " + t.length);
      const d = new Uint8Array(i);
      d.set(t, o ? 0 : d.length - t.length), t = d;
    }
    if (t.length !== i)
      throw new Error("Field.fromBytes: expected " + i + " bytes, got " + t.length);
    let c = o ? $o(t) : vs(t);
    if (s && (c = Je(c, a)), !n && !this.isValid(c))
      throw new Error("invalid field element: outside of range 0..ORDER");
    return c;
  }
  // TODO: we don't need it here, move out to separate fn
  invertBatch(t) {
    return qg(this, t);
  }
  // We can't move this out because Fp6, Fp12 implement it
  // and it's unclear what to return in there.
  cmov(t, n, r) {
    return ii(r, "condition"), r ? n : t;
  }
}
Object.freeze(Gg.prototype);
function Fd(e, t = {}) {
  return new Gg(e, t);
}
function Zg(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  if (e <= Ze)
    throw new Error("field order must be greater than 1");
  const t = vf(e - Ze);
  return Math.ceil(t / 8);
}
function Yg(e) {
  const t = Zg(e);
  return t + Math.ceil(t / 2);
}
function Xg(e, t, n = !1) {
  ve(e);
  const r = e.length, i = Zg(t), o = Math.max(Yg(t), 16);
  if (r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const a = n ? $o(e) : vs(e), s = Je(a, t - Ze) + Ze;
  return n ? Ag(s, i) : bf(s, i);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Ko = /* @__PURE__ */ BigInt(0), xi = /* @__PURE__ */ BigInt(1);
function Gc(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function Ca(e, t) {
  const n = qg(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function Jg(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function Sl(e, t) {
  Jg(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = kf(e), a = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: a };
}
function Hh(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: a } = n;
  let s = Number(e & i), c = e >> a;
  s > r && (s -= o, c += xi);
  const d = t * r, l = d + Math.abs(s) - 1, u = s === 0, f = s < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
const _l = /* @__PURE__ */ new WeakMap(), Qg = /* @__PURE__ */ new WeakMap();
function Al(e) {
  return Qg.get(e) || 1;
}
function Uh(e) {
  if (e !== Ko)
    throw new Error("invalid wNAF");
}
let em = class {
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
    for (; n > Ko; )
      n & xi && (r = r.add(i)), i = i.double(), n >>= xi;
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
    const { windows: r, windowSize: i } = Sl(n, this.bits), o = [];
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
    const a = Sl(t, this.bits);
    for (let s = 0; s < a.windows; s++) {
      const { nextN: c, offset: d, isZero: l, isNeg: u, isNegF: f, offsetF: p } = Hh(r, s, a);
      r = c, l ? o = o.add(Gc(f, n[p])) : i = i.add(Gc(u, n[d]));
    }
    return Uh(r), { p: i, f: o };
  }
  /**
   * Implements unsafe EC multiplication using precomputed tables
   * and w-ary non-adjacent form.
   * @param acc - accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = Sl(t, this.bits);
    for (let a = 0; a < o.windows && r !== Ko; a++) {
      const { nextN: s, offset: c, isZero: d, isNeg: l } = Hh(r, a, o);
      if (r = s, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return Uh(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = _l.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), _l.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = Al(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = Al(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    Jg(n, this.bits), Qg.set(t, n), _l.delete(t);
  }
  hasCache(t) {
    return Al(t) !== 1;
  }
};
function Z2(e, t, n, r) {
  let i = t, o = e.ZERO, a = e.ZERO;
  for (; n > Ko || r > Ko; )
    n & xi && (o = o.add(i)), r & xi && (a = a.add(i)), i = i.double(), n >>= xi, r >>= xi;
  return { p1: o, p2: a };
}
function Lh(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return W2(t), t;
  } else
    return Fd(e, { isLE: n });
}
function tm(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > Ko))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = Lh(t.p, n.Fp, r), o = Lh(t.n, n.Fn, r), s = ["Gx", "Gy", "a", e === "weierstrass" ? "b" : "d"];
  for (const c of s)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
function Tf(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Or = /* @__PURE__ */ BigInt(0), at = /* @__PURE__ */ BigInt(1), El = /* @__PURE__ */ BigInt(2), Y2 = /* @__PURE__ */ BigInt(8);
function X2(e, t, n, r) {
  const i = e.sqr(n), o = e.sqr(r), a = e.add(e.mul(t.a, i), o), s = e.add(e.ONE, e.mul(t.d, e.mul(i, o)));
  return e.eql(a, s);
}
function J2(e, t = {}) {
  const n = t, r = tm("edwards", e, n, n.FpFnLE), { Fp: i, Fn: o } = r;
  let a = r.CURVE;
  const { h: s } = a;
  ea(n, {}, { uvRatio: "function" });
  const c = El << BigInt(o.BYTES * 8) - at, d = (g) => i.create(g), l = n.uvRatio === void 0 ? (g, w) => {
    try {
      return { isValid: !0, value: i.sqrt(i.div(g, w)) };
    } catch {
      return { isValid: !1, value: Or };
    }
  } : n.uvRatio;
  if (!X2(i, a, a.Gx, a.Gy))
    throw new Error("bad curve params: generator point");
  function u(g, w, m = !1) {
    const v = m ? at : Or;
    return jc("coordinate " + g, w, v, c), w;
  }
  function f(g) {
    if (!(g instanceof p))
      throw new Error("EdwardsPoint expected");
  }
  class p {
    // base / generator point
    static BASE = new p(a.Gx, a.Gy, at, d(a.Gx * a.Gy));
    // zero / infinity / identity point
    static ZERO = new p(Or, at, at, Or);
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
      w = yu(ve(w, v, "point")), ii(m, "zip215");
      const k = yu(w), K = w[v - 1];
      k[v - 1] = K & -129;
      const U = $o(k), L = m ? c : i.ORDER;
      jc("point.y", U, Or, L);
      const B = d(U * U), N = d(B - at), F = d(b * B - x);
      let { isValid: T, value: I } = l(N, F);
      if (!T)
        throw new Error("bad point: invalid y coordinate");
      const _ = (I & at) === at, A = (K & 128) !== 0;
      if (!m && I === Or && A)
        throw new Error("bad point: x=0 and x_0=1");
      return A !== _ && (I = d(-I)), p.fromAffine({ x: I, y: U });
    }
    static fromHex(w, m = !1) {
      return p.fromBytes(We(w), m);
    }
    get x() {
      return this.toAffine().x;
    }
    get y() {
      return this.toAffine().y;
    }
    precompute(w = 8, m = !0) {
      return h.createCache(this, w), m || this.multiply(El), this;
    }
    // Useful in fromAffine() - not for fromBytes(), which always created valid points.
    assertValidity() {
      const w = this, { a: m, d: v } = a;
      if (w.is0())
        throw new Error("bad point: ZERO");
      const { X: x, Y: b, Z: k, T: K } = w, U = d(x * x), L = d(b * b), B = d(k * k), N = d(B * B), F = d(U * m), T = d(B * d(F + L)), I = d(N + d(v * d(U * L)));
      if (T !== I)
        throw new Error("bad point: equation left != right (1)");
      const _ = d(x * b), A = d(k * K);
      if (_ !== A)
        throw new Error("bad point: equation left != right (2)");
    }
    // Compare one point to another.
    equals(w) {
      f(w);
      const { X: m, Y: v, Z: x } = this, { X: b, Y: k, Z: K } = w, U = d(m * K), L = d(b * x), B = d(v * K), N = d(k * x);
      return U === L && B === N;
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
      const { a: w } = a, { X: m, Y: v, Z: x } = this, b = d(m * m), k = d(v * v), K = d(El * d(x * x)), U = d(w * b), L = m + v, B = d(d(L * L) - b - k), N = U + k, F = N - K, T = U - k, I = d(B * F), _ = d(N * T), A = d(B * T), C = d(F * N);
      return new p(I, _, C, A);
    }
    // Fast algo for adding 2 Extended Points.
    // https://hyperelliptic.org/EFD/g1p/auto-twisted-extended.html#addition-add-2008-hwcd
    // Cost: 9M + 1*a + 1*d + 7add.
    add(w) {
      f(w);
      const { a: m, d: v } = a, { X: x, Y: b, Z: k, T: K } = this, { X: U, Y: L, Z: B, T: N } = w, F = d(x * U), T = d(b * L), I = d(K * v * N), _ = d(k * B), A = d((x + b) * (U + L) - F - T), C = _ - I, R = _ + I, E = d(T - m * F), S = d(A * C), P = d(R * E), O = d(A * E), $ = d(C * R);
      return new p(S, P, $, O);
    }
    subtract(w) {
      return f(w), this.add(w.negate());
    }
    // Constant-time multiplication.
    multiply(w) {
      if (!o.isValidNot0(w))
        throw new RangeError("invalid scalar: expected 1 <= sc < curve.n");
      const { p: m, f: v } = h.cached(this, w, (x) => Ca(p, x));
      return Ca(p, [m, v])[0];
    }
    // Non-constant-time multiplication. Uses double-and-add algorithm.
    // It's faster, but should only be used when you don't care about
    // an exposed private key e.g. sig verification.
    // Keeps the same subgroup-scalar contract: 0 is allowed for public-scalar callers, but
    // n and larger values are rejected instead of being reduced mod n to the identity point.
    multiplyUnsafe(w) {
      if (!o.isValid(w))
        throw new RangeError("invalid scalar: expected 0 <= sc < curve.n");
      return w === Or ? p.ZERO : this.is0() || w === at ? this : h.unsafe(this, w, (m) => Ca(p, m));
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
      const { X: x, Y: b, Z: k } = m, K = m.is0();
      v == null && (v = K ? Y2 : i.inv(k));
      const U = d(x * v), L = d(b * v), B = i.mul(k, v);
      if (K)
        return { x: Or, y: at };
      if (B !== at)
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
      return G(this.toBytes());
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const h = new em(p, o.BITS);
  return o.BITS >= 8 && p.BASE.precompute(8), Object.freeze(p.prototype), Object.freeze(p), p;
}
class Q2 {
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
    wh();
  }
  static fromHex(t) {
    wh();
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
function eS(e, t, n = {}) {
  if (typeof t != "function")
    throw new Error('"hash" function param is required');
  const r = t, i = n;
  ea(i, {}, {
    adjustScalarBytes: "function",
    randomBytes: "function",
    domain: "function",
    prehash: "function",
    zip215: "boolean",
    mapToCurve: "function"
  });
  const { prehash: o } = i, { BASE: a, Fp: s, Fn: c } = e, d = r.outputLen, l = 2 * s.BYTES;
  if (d !== void 0 && (Fc(d, "hash.outputLen"), d !== l))
    throw new Error(`hash.outputLen must be ${l}, got ${d}`);
  const u = i.randomBytes === void 0 ? gf : i.randomBytes, f = i.adjustScalarBytes === void 0 ? (T) => T : i.adjustScalarBytes, p = i.domain === void 0 ? (T, I, _) => {
    if (ii(_, "phflag"), I.length || _)
      throw new Error("Contexts/pre-hash are not supported");
    return T;
  } : i.domain;
  function h(T) {
    return c.create($o(T));
  }
  function g(T) {
    const I = U.secretKey;
    ve(T, U.secretKey, "secretKey");
    const _ = ve(r(T), 2 * I, "hashedSecretKey"), A = f(_.slice(0, I)), C = _.slice(I, 2 * I), R = h(A);
    return { head: A, prefix: C, scalar: R };
  }
  function w(T) {
    const { head: I, prefix: _, scalar: A } = g(T), C = a.multiply(A), R = C.toBytes();
    return { head: I, prefix: _, scalar: A, point: C, pointBytes: R };
  }
  function m(T) {
    return w(T).pointBytes;
  }
  function v(T = Uint8Array.of(), ...I) {
    const _ = Wt(...I);
    return h(r(p(_, ve(T, void 0, "context"), !!o)));
  }
  function x(T, I, _ = {}) {
    T = ve(T, void 0, "message"), o && (T = o(T));
    const { prefix: A, scalar: C, pointBytes: R } = w(I), E = v(_.context, A, T), S = a.multiply(E).toBytes(), P = v(_.context, S, R, T), O = c.create(E + P * C);
    if (!c.isValid(O))
      throw new Error("sign failed: invalid s");
    const $ = Wt(S, c.toBytes(O));
    return ve($, U.signature, "result");
  }
  const b = {
    zip215: i.zip215
  };
  function k(T, I, _, A = b) {
    const { context: C } = A, R = A.zip215 === void 0 ? !!b.zip215 : A.zip215, E = U.signature;
    T = ve(T, E, "signature"), I = ve(I, void 0, "message"), _ = ve(_, U.publicKey, "publicKey"), R !== void 0 && ii(R, "zip215"), o && (I = o(I));
    const S = E / 2, P = T.subarray(0, S), O = $o(T.subarray(S, E));
    let $, z, H;
    try {
      $ = e.fromBytes(_, R), z = e.fromBytes(P, R), H = a.multiplyUnsafe(O);
    } catch {
      return !1;
    }
    if (!R && $.isSmallOrder())
      return !1;
    const D = v(C, P, _, I);
    return z.add($.multiplyUnsafe(D)).subtract(H).clearCofactor().is0();
  }
  const K = s.BYTES, U = {
    secretKey: K,
    publicKey: K,
    signature: 2 * K,
    seed: K
  };
  function L(T) {
    return T = T === void 0 ? u(U.seed) : T, ve(T, U.seed, "seed");
  }
  function B(T) {
    return wf(T) && T.length === U.secretKey;
  }
  function N(T, I) {
    try {
      return !!e.fromBytes(T, I === void 0 ? b.zip215 : I);
    } catch {
      return !1;
    }
  }
  const F = {
    getExtendedPublicKey: w,
    randomSecretKey: L,
    isValidSecretKey: B,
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
    toMontgomery(T) {
      const { y: I } = e.fromBytes(T), _ = U.publicKey, A = _ === 32;
      if (!A && _ !== 57)
        throw new Error("only defined for 25519 and 448");
      const C = A ? s.div(at + I, at - I) : s.div(I - at, I + at);
      return s.toBytes(C);
    },
    toMontgomerySecret(T) {
      const I = U.secretKey;
      ve(T, I);
      const _ = r(T.subarray(0, I));
      return f(_).subarray(0, I);
    }
  };
  return Object.freeze(U), Object.freeze(F), Object.freeze({
    keygen: Tf(L, m),
    getPublicKey: m,
    sign: x,
    verify: k,
    utils: F,
    Point: e,
    lengths: U
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const tS = /* @__PURE__ */ BigInt(0), Oa = /* @__PURE__ */ BigInt(1), zh = /* @__PURE__ */ BigInt(2), nS = /* @__PURE__ */ BigInt(5), rS = /* @__PURE__ */ BigInt(8), Va = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffed"), nm = {
  p: Va,
  n: BigInt("0x1000000000000000000000000000000014def9dea2f79cd65812631a5cf5d3ed"),
  h: rS,
  a: BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec"),
  d: BigInt("0x52036cee2b6ffe738cc740797779e89800700a4d4141d8ab75eb4dca135978a3"),
  Gx: BigInt("0x216936d3cd6e53fec0a4e231fdd6dc5c692cc7609525a7b2c9562d608f25d51a"),
  Gy: BigInt("0x6666666666666666666666666666666666666666666666666666666666666658")
};
function iS(e) {
  const t = BigInt(10), n = BigInt(20), r = BigInt(40), i = BigInt(80), o = Va, s = e * e % o * e % o, c = Ve(s, zh, o) * s % o, d = Ve(c, Oa, o) * e % o, l = Ve(d, nS, o) * d % o, u = Ve(l, t, o) * l % o, f = Ve(u, n, o) * u % o, p = Ve(f, r, o) * f % o, h = Ve(p, i, o) * p % o, g = Ve(h, i, o) * p % o, w = Ve(g, t, o) * l % o;
  return { pow_p_5_8: Ve(w, zh, o) * e % o, b2: s };
}
function oS(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const bu = /* @__PURE__ */ BigInt("19681161376707505956807079304988542015446066515923890162744021073123829784752");
function rm(e, t) {
  const n = Va, r = Je(t * t * t, n), i = Je(r * r * t, n), o = iS(e * i).pow_p_5_8;
  let a = Je(e * r * o, n);
  const s = Je(t * a * a, n), c = a, d = Je(a * bu, n), l = s === e, u = s === Je(-e, n), f = s === Je(-e * bu, n);
  return l && (a = c), (u || f) && (a = d), yi(a, n) && (a = Je(-a, n)), { isValid: l || u, value: a };
}
const Si = /* @__PURE__ */ J2(nm, { uvRatio: rm }), wi = Si.Fp, aS = Si.Fn;
function sS(e) {
  return eS(Si, mu, Object.assign({ adjustScalarBytes: oS, zip215: !0 }, e));
}
const Pt = /* @__PURE__ */ sS({}), Nh = bu, cS = /* @__PURE__ */ BigInt("54469307008909316920995813868745141605393597292927456921205312896311721017578"), Mh = (e) => rm(Oa, e), dS = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"), lS = (e) => wi.create($o(e) & dS);
class Lt extends Q2 {
  // Do NOT change syntax: the following gymnastics is done,
  // because typescript strips comments, which makes bundlers disable tree-shaking.
  // prettier-ignore
  static BASE = new Lt(Si.BASE);
  // prettier-ignore
  static ZERO = new Lt(Si.ZERO);
  // prettier-ignore
  static Fp = wi;
  // prettier-ignore
  static Fn = aS;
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
    return new Lt(Si.fromAffine(t));
  }
  assertSame(t) {
    if (!(t instanceof Lt))
      throw new Error("RistrettoPoint expected");
  }
  init(t) {
    return new Lt(t);
  }
  static fromBytes(t) {
    Fn(t, 32);
    const { a: n, d: r } = nm, i = Va, o = (b) => wi.create(b), a = lS(t);
    if (!te(wi.toBytes(a), t) || yi(a, i))
      throw new Error("invalid ristretto255 encoding 1");
    const s = o(a * a), c = o(Oa + n * s), d = o(Oa - n * s), l = o(c * c), u = o(d * d), f = o(n * r * l - u), { isValid: p, value: h } = Mh(o(f * u)), g = o(h * d), w = o(h * g * f);
    let m = o((a + a) * g);
    yi(m, i) && (m = o(-m));
    const v = o(c * w), x = o(m * v);
    if (!p || yi(x, i) || v === tS)
      throw new Error("invalid ristretto255 encoding 2");
    return new Lt(new Si(m, v, Oa, x));
  }
  /**
   * Converts ristretto-encoded string to ristretto point.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-decode).
   * @param hex - Ristretto-encoded 32 bytes. Not every 32-byte string is valid ristretto encoding
   */
  static fromHex(t) {
    return Lt.fromBytes(hf(t));
  }
  /**
   * Encodes ristretto point to Uint8Array.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-encode).
   */
  toBytes() {
    let { X: t, Y: n, Z: r, T: i } = this.ep;
    const o = Va, a = (w) => wi.create(w), s = a(a(r + n) * a(r - n)), c = a(t * n), d = a(c * c), { value: l } = Mh(a(s * d)), u = a(l * s), f = a(l * c), p = a(u * f * i);
    let h;
    if (yi(i * p, o)) {
      let w = a(n * Nh), m = a(t * Nh);
      t = w, n = m, h = a(u * cS);
    } else
      h = f;
    yi(t * p, o) && (n = a(-n));
    let g = a((r - n) * h);
    return yi(g, o) && (g = a(-g)), wi.toBytes(g);
  }
  /**
   * Compares two Ristretto points.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-equals).
   */
  equals(t) {
    this.assertSame(t);
    const { X: n, Y: r } = this.ep, { X: i, Y: o } = t.ep, a = (d) => wi.create(d), s = a(n * o) === a(r * i), c = a(r * o) === a(n * i);
    return s || c;
  }
  is0() {
    return this.equals(Lt.ZERO);
  }
}
Object.freeze(Lt.BASE);
Object.freeze(Lt.ZERO);
Object.freeze(Lt.prototype);
Object.freeze(Lt);
class Dh {
  oHash;
  iHash;
  blockLen;
  outputLen;
  canXOF = !1;
  finished = !1;
  destroyed = !1;
  constructor(t, n) {
    if (vg(t), Fn(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), jn(i);
  }
  update(t) {
    return Bo(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    Bo(this), ff(t, this), this.finished = !0;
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
const vu = /* @__PURE__ */ (() => {
  const e = ((t, n, r) => new Dh(t, n).update(r).digest());
  return e.create = (t, n) => new Dh(t, n), e;
})();
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Fh = (e, t) => (e + (e >= 0 ? t : -t) / im) / t;
function uS(e, t, n) {
  jc("scalar", e, On, n);
  const [[r, i], [o, a]] = t, s = Fh(a * e, n), c = Fh(-i * e, n);
  let d = e - s * r - c * o, l = -s * i - c * a;
  const u = d < On, f = l < On;
  u && (d = -d), f && (l = -l);
  const p = kf(Math.ceil(vf(n) / 2)) + Yr;
  if (d < On || d >= p || l < On || l >= p)
    throw new Error("splitScalar (endomorphism): failed for k");
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function ku(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function Il(e, t) {
  ea(e);
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return ii(n.lowS, "lowS"), ii(n.prehash, "prehash"), n.format !== void 0 && ku(n.format), n;
}
let fS = class extends Error {
  constructor(t = "") {
    super(t);
  }
};
const cn = {
  // asn.1 DER encoding utils
  Err: fS,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = cn;
      if (Fc(e, "tag"), e < 0 || e > 255)
        throw new n("tlv.encode: wrong tag");
      if (typeof t != "string")
        throw new TypeError('"data" expected string, got type=' + typeof t);
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = Ls(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? Ls(i.length / 2 | 128) : "";
      return Ls(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = cn;
      t = ve(t, void 0, "DER data");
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
      const { Err: t } = cn;
      if (mf(e), e < On)
        throw new t("integer: negative integers are not allowed");
      let n = Ls(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = cn;
      if (e.length < 1)
        throw new t("invalid signature integer: empty");
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e.length > 1 && e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return vs(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = cn, i = ve(e, void 0, "signature"), { v: o, l: a } = r.decode(48, i);
    if (a.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: s, l: c } = r.decode(2, o), { v: d, l } = r.decode(2, c);
    if (l.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(s), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = cn, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
};
Object.freeze(cn._tlv);
Object.freeze(cn._int);
Object.freeze(cn);
const On = /* @__PURE__ */ BigInt(0), Yr = /* @__PURE__ */ BigInt(1), im = /* @__PURE__ */ BigInt(2), Ws = /* @__PURE__ */ BigInt(3), pS = /* @__PURE__ */ BigInt(4);
function hS(e, t = {}) {
  const n = tm("weierstrass", e, t), r = n.Fp, i = n.Fn;
  let o = n.CURVE;
  const { h: a, n: s } = o;
  ea(t, {}, {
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
  const l = am(r, i);
  function u() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function f(F, T, I) {
    if (d && T.is0())
      return Uint8Array.of(0);
    const { x: _, y: A } = T.toAffine(), C = r.toBytes(_);
    if (ii(I, "isCompressed"), I) {
      u();
      const R = !r.isOdd(A);
      return Wt(om(R), C);
    } else
      return Wt(Uint8Array.of(4), C, r.toBytes(A));
  }
  function p(F) {
    ve(F, void 0, "Point");
    const { publicKey: T, publicKeyUncompressed: I } = l, _ = F.length, A = F[0], C = F.subarray(1);
    if (d && _ === 1 && A === 0)
      return { x: r.ZERO, y: r.ZERO };
    if (_ === T && (A === 2 || A === 3)) {
      const R = r.fromBytes(C);
      if (!r.isValid(R))
        throw new Error("bad point: is not on curve, wrong x");
      const E = w(R);
      let S;
      try {
        S = r.sqrt(E);
      } catch ($) {
        const z = $ instanceof Error ? ": " + $.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + z);
      }
      u();
      const P = r.isOdd(S);
      return (A & 1) === 1 !== P && (S = r.neg(S)), { x: R, y: S };
    } else if (_ === I && A === 4) {
      const R = r.BYTES, E = r.fromBytes(C.subarray(0, R)), S = r.fromBytes(C.subarray(R, R * 2));
      if (!m(E, S))
        throw new Error("bad point: is not on curve");
      return { x: E, y: S };
    } else
      throw new Error(`bad point: got length ${_}, expected compressed=${T} or uncompressed=${I}`);
  }
  const h = t.toBytes === void 0 ? f : t.toBytes, g = t.fromBytes === void 0 ? p : t.fromBytes;
  function w(F) {
    const T = r.sqr(F), I = r.mul(T, F);
    return r.add(r.add(I, r.mul(F, o.a)), o.b);
  }
  function m(F, T) {
    const I = r.sqr(T), _ = w(F);
    return r.eql(I, _);
  }
  if (!m(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const v = r.mul(r.pow(o.a, Ws), pS), x = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(v, x)))
    throw new Error("bad curve params: a or b");
  function b(F, T, I = !1) {
    if (!r.isValid(T) || I && r.is0(T))
      throw new Error(`bad point coordinate ${F}`);
    return T;
  }
  function k(F) {
    if (!(F instanceof L))
      throw new Error("Weierstrass Point expected");
  }
  function K(F) {
    if (!c || !c.basises)
      throw new Error("no endo");
    return uS(F, c.basises, i.ORDER);
  }
  function U(F, T, I, _, A) {
    return I = new L(r.mul(I.X, F), I.Y, I.Z), T = Gc(_, T), I = Gc(A, I), T.add(I);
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
    constructor(T, I, _) {
      this.X = b("x", T), this.Y = b("y", I, !0), this.Z = b("z", _), Object.freeze(this);
    }
    static CURVE() {
      return o;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(T) {
      const { x: I, y: _ } = T || {};
      if (!T || !r.isValid(I) || !r.isValid(_))
        throw new Error("invalid affine point");
      if (T instanceof L)
        throw new Error("projective point not allowed");
      return r.is0(I) && r.is0(_) ? L.ZERO : new L(I, _, r.ONE);
    }
    static fromBytes(T) {
      const I = L.fromAffine(g(ve(T, void 0, "point")));
      return I.assertValidity(), I;
    }
    static fromHex(T) {
      return L.fromBytes(We(T));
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
    precompute(T = 8, I = !0) {
      return N.createCache(this, T), I || this.multiply(Ws), this;
    }
    // TODO: return `this`
    /** A point on curve is valid if it conforms to equation. */
    assertValidity() {
      const T = this;
      if (T.is0()) {
        if (t.allowInfinityPoint && r.is0(T.X) && r.eql(T.Y, r.ONE) && r.is0(T.Z))
          return;
        throw new Error("bad point: ZERO");
      }
      const { x: I, y: _ } = T.toAffine();
      if (!r.isValid(I) || !r.isValid(_))
        throw new Error("bad point: x or y not field elements");
      if (!m(I, _))
        throw new Error("bad point: equation left != right");
      if (!T.isTorsionFree())
        throw new Error("bad point: not in prime-order subgroup");
    }
    hasEvenY() {
      const { y: T } = this.toAffine();
      if (!r.isOdd)
        throw new Error("Field doesn't support isOdd");
      return !r.isOdd(T);
    }
    /** Compare one point to another. */
    equals(T) {
      k(T);
      const { X: I, Y: _, Z: A } = this, { X: C, Y: R, Z: E } = T, S = r.eql(r.mul(I, E), r.mul(C, A)), P = r.eql(r.mul(_, E), r.mul(R, A));
      return S && P;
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
      const { a: T, b: I } = o, _ = r.mul(I, Ws), { X: A, Y: C, Z: R } = this;
      let E = r.ZERO, S = r.ZERO, P = r.ZERO, O = r.mul(A, A), $ = r.mul(C, C), z = r.mul(R, R), H = r.mul(A, C);
      return H = r.add(H, H), P = r.mul(A, R), P = r.add(P, P), E = r.mul(T, P), S = r.mul(_, z), S = r.add(E, S), E = r.sub($, S), S = r.add($, S), S = r.mul(E, S), E = r.mul(H, E), P = r.mul(_, P), z = r.mul(T, z), H = r.sub(O, z), H = r.mul(T, H), H = r.add(H, P), P = r.add(O, O), O = r.add(P, O), O = r.add(O, z), O = r.mul(O, H), S = r.add(S, O), z = r.mul(C, R), z = r.add(z, z), O = r.mul(z, H), E = r.sub(E, O), P = r.mul(z, $), P = r.add(P, P), P = r.add(P, P), new L(E, S, P);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(T) {
      k(T);
      const { X: I, Y: _, Z: A } = this, { X: C, Y: R, Z: E } = T;
      let S = r.ZERO, P = r.ZERO, O = r.ZERO;
      const $ = o.a, z = r.mul(o.b, Ws);
      let H = r.mul(I, C), D = r.mul(_, R), W = r.mul(A, E), Y = r.add(I, _), V = r.add(C, R);
      Y = r.mul(Y, V), V = r.add(H, D), Y = r.sub(Y, V), V = r.add(I, A);
      let X = r.add(C, E);
      return V = r.mul(V, X), X = r.add(H, W), V = r.sub(V, X), X = r.add(_, A), S = r.add(R, E), X = r.mul(X, S), S = r.add(D, W), X = r.sub(X, S), O = r.mul($, V), S = r.mul(z, W), O = r.add(S, O), S = r.sub(D, O), O = r.add(D, O), P = r.mul(S, O), D = r.add(H, H), D = r.add(D, H), W = r.mul($, W), V = r.mul(z, V), D = r.add(D, W), W = r.sub(H, W), W = r.mul($, W), V = r.add(V, W), H = r.mul(D, V), P = r.add(P, H), H = r.mul(X, V), S = r.mul(Y, S), S = r.sub(S, H), H = r.mul(Y, D), O = r.mul(X, O), O = r.add(O, H), new L(S, P, O);
    }
    subtract(T) {
      return k(T), this.add(T.negate());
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
    multiply(T) {
      const { endo: I } = t;
      if (!i.isValidNot0(T))
        throw new RangeError("invalid scalar: out of range");
      let _, A;
      const C = (R) => N.cached(this, R, (E) => Ca(L, E));
      if (I) {
        const { k1neg: R, k1: E, k2neg: S, k2: P } = K(T), { p: O, f: $ } = C(E), { p: z, f: H } = C(P);
        A = $.add(H), _ = U(I.beta, O, z, R, S);
      } else {
        const { p: R, f: E } = C(T);
        _ = R, A = E;
      }
      return Ca(L, [_, A])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(T) {
      const { endo: I } = t, _ = this, A = T;
      if (!i.isValid(A))
        throw new RangeError("invalid scalar: out of range");
      if (A === On || _.is0())
        return L.ZERO;
      if (A === Yr)
        return _;
      if (N.hasCache(this))
        return this.multiply(A);
      if (I) {
        const { k1neg: C, k1: R, k2neg: E, k2: S } = K(A), { p1: P, p2: O } = Z2(L, _, R, S);
        return U(I.beta, P, O, C, E);
      } else
        return N.unsafe(_, A);
    }
    /**
     * Converts Projective point to affine (x, y) coordinates.
     * (X, Y, Z) ∋ (x=X/Z, y=Y/Z).
     * @param invertedZ - Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
     */
    toAffine(T) {
      const I = this;
      let _ = T;
      const { X: A, Y: C, Z: R } = I;
      if (r.eql(R, r.ONE))
        return { x: A, y: C };
      const E = I.is0();
      _ == null && (_ = E ? r.ONE : r.inv(R));
      const S = r.mul(A, _), P = r.mul(C, _), O = r.mul(R, _);
      if (E)
        return { x: r.ZERO, y: r.ZERO };
      if (!r.eql(O, r.ONE))
        throw new Error("invZ was invalid");
      return { x: S, y: P };
    }
    /**
     * Checks whether Point is free of torsion elements (is in prime subgroup).
     * Always torsion-free for cofactor=1 curves.
     */
    isTorsionFree() {
      const { isTorsionFree: T } = t;
      return a === Yr ? !0 : T ? T(L, this) : N.unsafe(this, s).is0();
    }
    clearCofactor() {
      const { clearCofactor: T } = t;
      return a === Yr ? this : T ? T(L, this) : this.multiplyUnsafe(a);
    }
    isSmallOrder() {
      return a === Yr ? this.is0() : this.clearCofactor().is0();
    }
    toBytes(T = !0) {
      return ii(T, "isCompressed"), this.assertValidity(), h(L, this, T);
    }
    toHex(T = !0) {
      return G(this.toBytes(T));
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const B = i.BITS, N = new em(L, t.endo ? Math.ceil(B / 2) : B);
  return B >= 8 && L.BASE.precompute(8), Object.freeze(L.prototype), Object.freeze(L), L;
}
function om(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function am(e, t) {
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
function yS(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes === void 0 ? gf : t.randomBytes, i = Object.assign(am(e.Fp, n), {
    seed: Math.max(Yg(n.ORDER), 16)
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
    return p = p === void 0 ? r(i.seed) : p, Xg(ve(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, h = !0) {
    return e.BASE.multiply(n.fromBytes(p)).toBytes(h);
  }
  function d(p) {
    const { secretKey: h, publicKey: g, publicKeyUncompressed: w } = i, m = n._lengths;
    if (!wf(p))
      return;
    const v = ve(p, void 0, "key").length, x = v === g || v === w, b = v === h || !!m?.includes(v);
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
  }, f = Tf(s, c);
  return Object.freeze(u), Object.freeze(i), Object.freeze({ getPublicKey: c, getSharedSecret: l, keygen: f, Point: e, utils: u, lengths: i });
}
function wS(e, t, n = {}) {
  const r = t;
  vg(r), ea(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  }), n = Object.assign({}, n);
  const i = n.randomBytes === void 0 ? gf : n.randomBytes, o = n.hmac === void 0 ? (A, C) => vu(r, A, C) : n.hmac, { Fp: a, Fn: s } = e, { ORDER: c, BITS: d } = s, { keygen: l, getPublicKey: u, getSharedSecret: f, utils: p, lengths: h } = yS(e, n), g = {
    prehash: !0,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !0,
    format: "compact",
    extraEntropy: !1
  }, w = c * im + Yr < a.ORDER;
  function m(A) {
    const C = c >> Yr;
    return A > C;
  }
  function v(A, C) {
    if (!s.isValidNot0(C))
      throw new Error(`invalid signature ${A}: out of range 1..Point.Fn.ORDER`);
    return C;
  }
  function x() {
    if (w)
      throw new Error('"recovered" sig type is not supported for cofactor >2 curves');
  }
  function b(A, C) {
    ku(C);
    const R = h.signature, E = C === "compact" ? R : C === "recovered" ? R + 1 : void 0;
    return ve(A, E);
  }
  class k {
    r;
    s;
    recovery;
    constructor(C, R, E) {
      if (this.r = v("r", C), this.s = v("s", R), E != null) {
        if (x(), ![0, 1, 2, 3].includes(E))
          throw new Error("invalid recovery id");
        this.recovery = E;
      }
      Object.freeze(this);
    }
    static fromBytes(C, R = g.format) {
      b(C, R);
      let E;
      if (R === "der") {
        const { r: $, s: z } = cn.toSig(ve(C));
        return new k($, z);
      }
      R === "recovered" && (E = C[0], R = "compact", C = C.subarray(1));
      const S = h.signature / 2, P = C.subarray(0, S), O = C.subarray(S, S * 2);
      return new k(s.fromBytes(P), s.fromBytes(O), E);
    }
    static fromHex(C, R) {
      return this.fromBytes(We(C), R);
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
      const { r: R, s: E } = this, S = this.assertRecovery(), P = S === 2 || S === 3 ? R + c : R;
      if (!a.isValid(P))
        throw new Error("invalid recovery id: sig.r+curve.n != R.x");
      const O = a.toBytes(P), $ = e.fromBytes(Wt(om((S & 1) === 0), O)), z = s.inv(P), H = U(ve(C, void 0, "msgHash")), D = s.create(-H * z), W = s.create(E * z), Y = e.BASE.multiplyUnsafe(D).add($.multiplyUnsafe(W));
      if (Y.is0())
        throw new Error("invalid recovery: point at infinify");
      return Y.assertValidity(), Y;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return m(this.s);
    }
    toBytes(C = g.format) {
      if (ku(C), C === "der")
        return We(cn.hexFromSig(this));
      const { r: R, s: E } = this, S = s.toBytes(R), P = s.toBytes(E);
      return C === "recovered" ? (x(), Wt(Uint8Array.of(this.assertRecovery()), S, P)) : Wt(S, P);
    }
    toHex(C) {
      return G(this.toBytes(C));
    }
  }
  Object.freeze(k.prototype), Object.freeze(k);
  const K = n.bits2int === void 0 ? function(C) {
    if (C.length > 8192)
      throw new Error("input is too large");
    const R = vs(C), E = C.length * 8 - d;
    return E > 0 ? R >> BigInt(E) : R;
  } : n.bits2int, U = n.bits2int_modN === void 0 ? function(C) {
    return s.create(K(C));
  } : n.bits2int_modN, L = kf(d);
  function B(A) {
    return jc("num < 2^" + d, A, On, L), s.toBytes(A);
  }
  function N(A, C) {
    return ve(A, void 0, "message"), C ? ve(r(A), void 0, "prehashed message") : A;
  }
  function F(A, C, R) {
    const { lowS: E, prehash: S, extraEntropy: P } = Il(R, g);
    A = N(A, S);
    const O = U(A), $ = s.fromBytes(C);
    if (!s.isValidNot0($))
      throw new Error("invalid private key");
    const z = [B($), B(O)];
    if (P != null && P !== !1) {
      const Y = P === !0 ? i(h.secretKey) : P;
      z.push(ve(Y, void 0, "extraEntropy"));
    }
    const H = Wt(...z), D = O;
    function W(Y) {
      const V = K(Y);
      if (!s.isValidNot0(V))
        return;
      const X = s.inv(V), q = e.BASE.multiply(V).toAffine(), ce = s.create(q.x);
      if (ce === On)
        return;
      const de = s.create(X * s.create(D + ce * $));
      if (de === On)
        return;
      let Te = (q.x === ce ? 0 : 2) | Number(q.y & Yr), dt = de;
      return E && m(de) && (dt = s.neg(de), Te ^= 1), new k(ce, dt, w ? void 0 : Te);
    }
    return { seed: H, k2sig: W };
  }
  function T(A, C, R = {}) {
    const { seed: E, k2sig: S } = F(A, C, R);
    return zx(r.outputLen, s.BYTES, o)(E, S).toBytes(R.format);
  }
  function I(A, C, R, E = {}) {
    const { lowS: S, prehash: P, format: O } = Il(E, g);
    if (R = ve(R, void 0, "publicKey"), C = N(C, P), !wf(A)) {
      const $ = A instanceof k ? ", use sig.toBytes()" : "";
      throw new Error("verify expects Uint8Array signature" + $);
    }
    b(A, O);
    try {
      const $ = k.fromBytes(A, O), z = e.fromBytes(R);
      if (S && $.hasHighS())
        return !1;
      const { r: H, s: D } = $, W = U(C), Y = s.inv(D), V = s.create(W * Y), X = s.create(H * Y), q = e.BASE.multiplyUnsafe(V).add(z.multiplyUnsafe(X));
      return q.is0() ? !1 : s.create(q.x) === H;
    } catch {
      return !1;
    }
  }
  function _(A, C, R = {}) {
    const { prehash: E } = Il(R, g);
    return C = N(C, E), k.fromBytes(A, "recovered").recoverPublicKey(C).toBytes();
  }
  return Object.freeze({
    keygen: l,
    getPublicKey: u,
    getSharedSecret: f,
    utils: p,
    lengths: h,
    Point: e,
    sign: T,
    verify: I,
    recoverPublicKey: _,
    Signature: k,
    hash: r
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const jd = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, gS = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, mS = /* @__PURE__ */ BigInt(0), xu = /* @__PURE__ */ BigInt(2);
function bS(e) {
  const t = jd.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), a = BigInt(23), s = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = Ve(l, n, t) * l % t, f = Ve(u, n, t) * l % t, p = Ve(f, xu, t) * d % t, h = Ve(p, i, t) * p % t, g = Ve(h, o, t) * h % t, w = Ve(g, s, t) * g % t, m = Ve(w, c, t) * w % t, v = Ve(m, s, t) * g % t, x = Ve(v, n, t) * l % t, b = Ve(x, a, t) * h % t, k = Ve(b, r, t) * d % t, K = Ve(k, xu, t);
  if (!Zc.eql(Zc.sqr(K), e))
    throw new Error("Cannot find square root");
  return K;
}
const Zc = Fd(jd.p, { sqrt: bS }), Gi = /* @__PURE__ */ hS(jd, {
  Fp: Zc,
  endo: gS
}), Se = /* @__PURE__ */ wS(Gi, se), jh = {};
function Yc(e, ...t) {
  let n = jh[e];
  if (n === void 0) {
    const r = se(Ux(e));
    n = Wt(r, r), jh[e] = n;
  }
  return se(Wt(n, ...t));
}
const Vd = (e) => e.toBytes(!0).slice(1), Wd = (e) => e % xu === mS;
function sm(e) {
  const { Fn: t, BASE: n } = Gi, r = t.fromBytes(e), i = n.multiply(r);
  return { scalar: Wd(i.y) ? r : t.neg(r), bytes: Vd(i) };
}
function cm(e) {
  const t = Zc;
  if (!t.isValidNot0(e))
    throw new Error("invalid x: Fail if x ≥ p");
  const n = t.create(e * e), r = t.create(n * e + BigInt(7));
  let i = t.sqrt(r);
  Wd(i) || (i = t.neg(i));
  const o = Gi.fromAffine({ x: e, y: i });
  return o.assertValidity(), o;
}
const xo = vs;
function dm(...e) {
  return Gi.Fn.create(xo(Yc("BIP0340/challenge", ...e)));
}
function Vh(e) {
  return sm(e).bytes;
}
function vS(e, t, n = yf(32)) {
  const { Fn: r, BASE: i } = Gi, o = ve(e, void 0, "message"), { bytes: a, scalar: s } = sm(t), c = ve(n, 32, "auxRand"), d = r.toBytes(s ^ xo(Yc("BIP0340/aux", c))), l = Yc("BIP0340/nonce", d, a, o), u = r.create(xo(l));
  if (u === 0n)
    throw new Error("sign failed: k is zero");
  const f = i.multiply(u), p = Wd(f.y) ? u : r.neg(u), h = Vd(f), g = dm(h, a, o), w = new Uint8Array(64);
  if (w.set(h, 0), w.set(r.toBytes(r.create(p + g * s)), 32), !lm(w, o, a))
    throw new Error("sign: Invalid signature produced");
  return w;
}
function lm(e, t, n) {
  const { Fp: r, Fn: i, BASE: o } = Gi, a = ve(e, 64, "signature"), s = ve(t, void 0, "message"), c = ve(n, 32, "publicKey");
  try {
    const d = cm(xo(c)), l = xo(a.subarray(0, 32));
    if (!r.isValidNot0(l))
      return !1;
    const u = xo(a.subarray(32, 64));
    if (!i.isValidNot0(u))
      return !1;
    const f = dm(i.toBytes(l), Vd(d), s), p = o.multiplyUnsafe(u).add(d.multiplyUnsafe(i.neg(f))), { x: h, y: g } = p.toAffine();
    return !(p.is0() || !Wd(g) || h !== l);
  } catch {
    return !1;
  }
}
const Dr = /* @__PURE__ */ (() => {
  const n = (r) => (r = r === void 0 ? yf(48) : r, Xg(r, jd.n));
  return Object.freeze({
    keygen: Tf(n, Vh),
    getPublicKey: Vh,
    sign: vS,
    verify: lm,
    Point: Gi,
    utils: Object.freeze({
      randomSecretKey: n,
      taggedHash: Yc,
      lift_x: cm,
      pointToBytes: Vd
    }),
    lengths: Object.freeze({
      secretKey: 32,
      publicKey: 32,
      publicKeyHasPrefix: !1,
      signature: 64,
      seed: 48
    })
  });
})(), kS = /* @__PURE__ */ Uint8Array.from([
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
]), um = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), xS = um.map((e) => (9 * e + 5) % 16), fm = /* @__PURE__ */ (() => {
  const n = [[um], [xS]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => kS[o]));
  return n;
})(), pm = fm[0], hm = fm[1], ym = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), SS = /* @__PURE__ */ pm.map((e, t) => e.map((n) => ym[t][n])), _S = /* @__PURE__ */ hm.map((e, t) => e.map((n) => ym[t][n])), AS = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), ES = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function Wh(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const qs = /* @__PURE__ */ new Uint32Array(16);
class IS extends If {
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
      qs[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, a = o, s = this.h2 | 0, c = s, d = this.h3 | 0, l = d, u = this.h4 | 0, f = u;
    for (let p = 0; p < 5; p++) {
      const h = 4 - p, g = AS[p], w = ES[p], m = pm[p], v = hm[p], x = SS[p], b = _S[p];
      for (let k = 0; k < 16; k++) {
        const K = Us(r + Wh(p, o, s, d) + qs[m[k]] + g, x[k]) + u | 0;
        r = u, u = d, d = Us(s, 10) | 0, s = o, o = K;
      }
      for (let k = 0; k < 16; k++) {
        const K = Us(i + Wh(h, a, c, l) + qs[v[k]] + w, b[k]) + f | 0;
        i = f, f = l, l = Us(c, 10) | 0, c = a, a = K;
      }
    }
    this.set(this.h1 + s + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + a | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    jn(qs);
  }
  destroy() {
    this.destroyed = !0, jn(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const Cf = /* @__PURE__ */ Md(() => new IS()), PS = BigInt(0), pa = BigInt(1), TS = BigInt(2), CS = BigInt(7), OS = BigInt(256), RS = BigInt(113), wm = [], gm = [], mm = [];
for (let e = 0, t = pa, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], wm.push(2 * (5 * r + n)), gm.push((e + 1) * (e + 2) / 2 % 64);
  let i = PS;
  for (let o = 0; o < 7; o++)
    t = (t << pa ^ (t >> CS) * RS) % OS, t & TS && (i ^= pa << (pa << BigInt(o)) - pa);
  mm.push(i);
}
const bm = Lg(mm, !0), BS = bm[0], $S = bm[1], qh = (e, t, n) => n > 32 ? A2(e, t, n) : S2(e, t, n), Gh = (e, t, n) => n > 32 ? E2(e, t, n) : _2(e, t, n);
function KS(e, t = 24) {
  if (Dn(t, "rounds"), t < 1 || t > 24)
    throw new Error('"rounds" expected integer 1..24');
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let a = 0; a < 10; a++)
      n[a] = e[a] ^ e[a + 10] ^ e[a + 20] ^ e[a + 30] ^ e[a + 40];
    for (let a = 0; a < 10; a += 2) {
      const s = (a + 8) % 10, c = (a + 2) % 10, d = n[c], l = n[c + 1], u = qh(d, l, 1) ^ n[s], f = Gh(d, l, 1) ^ n[s + 1];
      for (let p = 0; p < 50; p += 10)
        e[a + p] ^= u, e[a + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let a = 0; a < 24; a++) {
      const s = gm[a], c = qh(i, o, s), d = Gh(i, o, s), l = wm[a];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let a = 0; a < 50; a += 10) {
      const s = e[a], c = e[a + 1], d = e[a + 2], l = e[a + 3];
      e[a] ^= ~e[a + 2] & e[a + 4], e[a + 1] ^= ~e[a + 3] & e[a + 5], e[a + 2] ^= ~e[a + 4] & e[a + 6], e[a + 3] ^= ~e[a + 5] & e[a + 7], e[a + 4] ^= ~e[a + 6] & e[a + 8], e[a + 5] ^= ~e[a + 7] & e[a + 9], e[a + 6] ^= ~e[a + 8] & s, e[a + 7] ^= ~e[a + 9] & c, e[a + 8] ^= ~s & d, e[a + 9] ^= ~c & l;
    }
    e[0] ^= BS[r], e[1] ^= $S[r];
  }
  jn(n);
}
let HS = class vm {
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
    if (this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.canXOF = i, this.rounds = o, Dn(r, "outputLen"), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = Ox(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    hh(this.state32), KS(this.state32, this.rounds), hh(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    Bo(this), Fn(t);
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
    Bo(this, !1), Fn(t), this.finish();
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
    return Dn(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (ff(t, this), this.finished)
      throw new Error("digest() was already called");
    this.writeInto(t.subarray(0, this.outputLen)), this.destroy();
  }
  digest() {
    const t = new Uint8Array(this.outputLen);
    return this.digestInto(t), t;
  }
  destroy() {
    this.destroyed = !0, jn(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: a } = this;
    return t ||= new vm(n, r, i, a, o), t.blockLen = n, t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = a, t.canXOF = this.canXOF, t.destroyed = this.destroyed, t;
  }
};
const US = (e, t, n, r = {}) => Md(() => new HS(t, e, n), r), Xc = /* @__PURE__ */ US(1, 136, 32), LS = 1024 * 1024, km = Object.getPrototypeOf(Uint8Array.prototype), zS = Object.getOwnPropertyDescriptor(km, Symbol.toStringTag).get, NS = Object.getOwnPropertyDescriptor(km, "byteLength").get, MS = Uint8Array.prototype.set;
function xm(e) {
  if (!Number.isSafeInteger(e) || e < 0) throw new Error("exact message byte length is invalid");
  if (e > LS) throw new Error("exact message exceeds the 1 MiB decoded limit");
}
function Sm(e) {
  const t = e.startsWith("0x") ? 2 : 0;
  xm(Math.ceil((e.length - t) / 2));
}
function Of(e) {
  if (typeof e == "string")
    return Sm(e), We(e.startsWith("0x") ? e.slice(2) : e);
  if (zS.call(e) !== "Uint8Array") throw new TypeError("exact message must be hex or Uint8Array");
  const t = NS.call(e);
  xm(t);
  const n = new Uint8Array(t);
  return MS.call(n, e), n;
}
const io = typeof globalThis == "object" && "crypto" in globalThis ? globalThis.crypto : void 0;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function qd(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Su(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function zt(e, ...t) {
  if (!qd(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function _m(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  Su(e.outputLen), Su(e.blockLen);
}
function Jc(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function DS(e, t) {
  zt(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function oi(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function So(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function En(e, t) {
  return e << 32 - t | e >>> t;
}
function Gs(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const Am = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", FS = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function Bi(e) {
  if (zt(e), Am)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += FS[e[n]];
  return t;
}
const er = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function Zh(e) {
  if (e >= er._0 && e <= er._9)
    return e - er._0;
  if (e >= er.A && e <= er.F)
    return e - (er.A - 10);
  if (e >= er.a && e <= er.f)
    return e - (er.a - 10);
}
function Wa(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (Am)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const a = Zh(e.charCodeAt(o)), s = Zh(e.charCodeAt(o + 1));
    if (a === void 0 || s === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = a * 16 + s;
  }
  return r;
}
function Em(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Rf(e) {
  return typeof e == "string" && (e = Em(e)), zt(e), e;
}
function Vt(...e) {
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
let Im = class {
};
function Bf(e) {
  const t = (r) => e().update(Rf(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
function Pm(e = 32) {
  if (io && typeof io.getRandomValues == "function")
    return io.getRandomValues(new Uint8Array(e));
  if (io && typeof io.randomBytes == "function")
    return Uint8Array.from(io.randomBytes(e));
  throw new Error("crypto.getRandomValues must be defined");
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const $f = /* @__PURE__ */ BigInt(0), _u = /* @__PURE__ */ BigInt(1);
function Qc(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}"`;
    throw new Error(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function _i(e, t, n = "") {
  const r = qd(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const a = n && `"${n}" `, s = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(a + "expected Uint8Array" + s + ", got " + c);
  }
  return e;
}
function Zs(e) {
  const t = e.toString(16);
  return t.length & 1 ? "0" + t : t;
}
function Tm(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  return e === "" ? $f : BigInt("0x" + e);
}
function Gd(e) {
  return Tm(Bi(e));
}
function Cm(e) {
  return zt(e), Tm(Bi(Uint8Array.from(e).reverse()));
}
function Kf(e, t) {
  return Wa(e.toString(16).padStart(t * 2, "0"));
}
function Om(e, t) {
  return Kf(e, t).reverse();
}
function Ot(e, t, n) {
  let r;
  if (typeof t == "string")
    try {
      r = Wa(t);
    } catch (i) {
      throw new Error(e + " must be hex string or Uint8Array, cause: " + i);
    }
  else if (qd(t))
    r = Uint8Array.from(t);
  else
    throw new Error(e + " must be hex string or Uint8Array");
  return r.length, r;
}
const Pl = (e) => typeof e == "bigint" && $f <= e;
function jS(e, t, n) {
  return Pl(e) && Pl(t) && Pl(n) && t <= e && e < n;
}
function VS(e, t, n, r) {
  if (!jS(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function Rm(e) {
  let t;
  for (t = 0; e > $f; e >>= _u, t += 1)
    ;
  return t;
}
const ks = (e) => (_u << BigInt(e)) - _u;
function WS(e, t, n) {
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
    return Vt(...h);
  };
  return (p, h) => {
    c(), l(p);
    let g;
    for (; !(g = h(u())); )
      l();
    return c(), g;
  };
}
function Hf(e, t, n = {}) {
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
function Yh(e) {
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
const $t = BigInt(0), Tt = BigInt(1), Ai = /* @__PURE__ */ BigInt(2), Bm = /* @__PURE__ */ BigInt(3), $m = /* @__PURE__ */ BigInt(4), Km = /* @__PURE__ */ BigInt(5), qS = /* @__PURE__ */ BigInt(7), Hm = /* @__PURE__ */ BigInt(8), GS = /* @__PURE__ */ BigInt(9), Um = /* @__PURE__ */ BigInt(16);
function jt(e, t) {
  const n = e % t;
  return n >= $t ? n : t + n;
}
function Mt(e, t, n) {
  let r = e;
  for (; t-- > $t; )
    r *= r, r %= n;
  return r;
}
function Xh(e, t) {
  if (e === $t)
    throw new Error("invert: expected non-zero number");
  if (t <= $t)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = jt(e, t), r = t, i = $t, o = Tt;
  for (; n !== $t; ) {
    const s = r / n, c = r % n, d = i - o * s;
    r = n, n = c, i = o, o = d;
  }
  if (r !== Tt)
    throw new Error("invert: does not exist");
  return jt(i, t);
}
function Uf(e, t, n) {
  if (!e.eql(e.sqr(t), n))
    throw new Error("Cannot find square root");
}
function Lm(e, t) {
  const n = (e.ORDER + Tt) / $m, r = e.pow(t, n);
  return Uf(e, r, t), r;
}
function ZS(e, t) {
  const n = (e.ORDER - Km) / Hm, r = e.mul(t, Ai), i = e.pow(r, n), o = e.mul(t, i), a = e.mul(e.mul(o, Ai), i), s = e.mul(o, e.sub(a, e.ONE));
  return Uf(e, s, t), s;
}
function YS(e) {
  const t = xs(e), n = zm(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), a = (e + qS) / Um;
  return (s, c) => {
    let d = s.pow(c, a), l = s.mul(d, r);
    const u = s.mul(d, i), f = s.mul(d, o), p = s.eql(s.sqr(l), c), h = s.eql(s.sqr(u), c);
    d = s.cmov(d, l, p), l = s.cmov(f, u, h);
    const g = s.eql(s.sqr(l), c), w = s.cmov(d, l, g);
    return Uf(s, w, c), w;
  };
}
function zm(e) {
  if (e < Bm)
    throw new Error("sqrt is not defined for small field");
  let t = e - Tt, n = 0;
  for (; t % Ai === $t; )
    t /= Ai, n++;
  let r = Ai;
  const i = xs(e);
  for (; Jh(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return Lm;
  let o = i.pow(r, t);
  const a = (t + Tt) / Ai;
  return function(c, d) {
    if (c.is0(d))
      return d;
    if (Jh(c, d) !== 1)
      throw new Error("Cannot find square root");
    let l = n, u = c.mul(c.ONE, o), f = c.pow(d, t), p = c.pow(d, a);
    for (; !c.eql(f, c.ONE); ) {
      if (c.is0(f))
        return c.ZERO;
      let h = 1, g = c.sqr(f);
      for (; !c.eql(g, c.ONE); )
        if (h++, g = c.sqr(g), h === l)
          throw new Error("Cannot find square root");
      const w = Tt << BigInt(l - h - 1), m = c.pow(u, w);
      l = h, u = c.sqr(m), f = c.mul(f, u), p = c.mul(p, m);
    }
    return p;
  };
}
function XS(e) {
  return e % $m === Bm ? Lm : e % Hm === Km ? ZS : e % Um === GS ? YS(e) : zm(e);
}
const JS = [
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
function QS(e) {
  const t = {
    ORDER: "bigint",
    MASK: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = JS.reduce((r, i) => (r[i] = "function", r), t);
  return Hf(e, n), e;
}
function e_(e, t, n) {
  if (n < $t)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === $t)
    return e.ONE;
  if (n === Tt)
    return t;
  let r = e.ONE, i = t;
  for (; n > $t; )
    n & Tt && (r = e.mul(r, i)), i = e.sqr(i), n >>= Tt;
  return r;
}
function Nm(e, t, n = !1) {
  const r = new Array(t.length).fill(n ? e.ZERO : void 0), i = t.reduce((a, s, c) => e.is0(s) ? a : (r[c] = a, e.mul(a, s)), e.ONE), o = e.inv(i);
  return t.reduceRight((a, s, c) => e.is0(s) ? a : (r[c] = e.mul(a, r[c]), e.mul(a, s)), o), r;
}
function Jh(e, t) {
  const n = (e.ORDER - Tt) / Ai, r = e.pow(t, n), i = e.eql(r, e.ONE), o = e.eql(r, e.ZERO), a = e.eql(r, e.neg(e.ONE));
  if (!i && !o && !a)
    throw new Error("invalid Legendre symbol result");
  return i ? 1 : o ? 0 : -1;
}
function Mm(e, t) {
  t !== void 0 && Su(t);
  const n = t !== void 0 ? t : e.toString(2).length, r = Math.ceil(n / 8);
  return { nBitLength: n, nByteLength: r };
}
function xs(e, t, n = !1, r = {}) {
  if (e <= $t)
    throw new Error("invalid field: expected ORDER > 0, got " + e);
  let i, o, a = !1, s;
  if (typeof t == "object" && t != null) {
    if (r.sqrt || n)
      throw new Error("cannot specify opts in two arguments");
    const f = t;
    f.BITS && (i = f.BITS), f.sqrt && (o = f.sqrt), typeof f.isLE == "boolean" && (n = f.isLE), typeof f.modFromBytes == "boolean" && (a = f.modFromBytes), s = f.allowedLengths;
  } else
    typeof t == "number" && (i = t), r.sqrt && (o = r.sqrt);
  const { nBitLength: c, nByteLength: d } = Mm(e, i);
  if (d > 2048)
    throw new Error("invalid field: expected ORDER of <= 2048 bytes");
  let l;
  const u = Object.freeze({
    ORDER: e,
    isLE: n,
    BITS: c,
    BYTES: d,
    MASK: ks(c),
    ZERO: $t,
    ONE: Tt,
    allowedLengths: s,
    create: (f) => jt(f, e),
    isValid: (f) => {
      if (typeof f != "bigint")
        throw new Error("invalid field element: expected bigint, got " + typeof f);
      return $t <= f && f < e;
    },
    is0: (f) => f === $t,
    // is valid and invertible
    isValidNot0: (f) => !u.is0(f) && u.isValid(f),
    isOdd: (f) => (f & Tt) === Tt,
    neg: (f) => jt(-f, e),
    eql: (f, p) => f === p,
    sqr: (f) => jt(f * f, e),
    add: (f, p) => jt(f + p, e),
    sub: (f, p) => jt(f - p, e),
    mul: (f, p) => jt(f * p, e),
    pow: (f, p) => e_(u, f, p),
    div: (f, p) => jt(f * Xh(p, e), e),
    // Same as above, but doesn't normalize
    sqrN: (f) => f * f,
    addN: (f, p) => f + p,
    subN: (f, p) => f - p,
    mulN: (f, p) => f * p,
    inv: (f) => Xh(f, e),
    sqrt: o || ((f) => (l || (l = XS(e)), l(u, f))),
    toBytes: (f) => n ? Om(f, d) : Kf(f, d),
    fromBytes: (f, p = !0) => {
      if (s) {
        if (!s.includes(f.length) || f.length > d)
          throw new Error("Field.fromBytes: expected " + s + " bytes, got " + f.length);
        const g = new Uint8Array(d);
        g.set(f, n ? 0 : g.length - f.length), f = g;
      }
      if (f.length !== d)
        throw new Error("Field.fromBytes: expected " + d + " bytes, got " + f.length);
      let h = n ? Cm(f) : Gd(f);
      if (a && (h = jt(h, e)), !p && !u.isValid(h))
        throw new Error("invalid field element: outside of range 0..ORDER");
      return h;
    },
    // TODO: we don't need it here, move out to separate fn
    invertBatch: (f) => Nm(u, f),
    // We can't move this out because Fp6, Fp12 implement it
    // and it's unclear what to return in there.
    cmov: (f, p, h) => h ? p : f
  });
  return Object.freeze(u);
}
function Dm(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  const t = e.toString(2).length;
  return Math.ceil(t / 8);
}
function Fm(e) {
  const t = Dm(e);
  return t + Math.ceil(t / 2);
}
function t_(e, t, n = !1) {
  const r = e.length, i = Dm(t), o = Fm(t);
  if (r < 16 || r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const a = n ? Cm(e) : Gd(e), s = jt(a, t - Tt) + Tt;
  return n ? Om(s, i) : Kf(s, i);
}
function n_(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), a = Number(n >> i & o), s = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, a, r), e.setUint32(t + d, s, r);
}
function r_(e, t, n) {
  return e & t ^ ~e & n;
}
function i_(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Lf = class extends Im {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = So(this.buffer);
  }
  update(t) {
    Jc(this), t = Rf(t), zt(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = So(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    Jc(this), DS(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, oi(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    n_(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const s = So(t), c = this.outputLen;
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
const Rr = /* @__PURE__ */ Uint32Array.from([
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
]), Ys = /* @__PURE__ */ BigInt(2 ** 32 - 1), Qh = /* @__PURE__ */ BigInt(32);
function o_(e, t = !1) {
  return t ? { h: Number(e & Ys), l: Number(e >> Qh & Ys) } : { h: Number(e >> Qh & Ys) | 0, l: Number(e & Ys) | 0 };
}
function a_(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: a, l: s } = o_(e[o], t);
    [r[o], i[o]] = [a, s];
  }
  return [r, i];
}
const ey = (e, t, n) => e >>> n, ty = (e, t, n) => e << 32 - n | t >>> n, oo = (e, t, n) => e >>> n | t << 32 - n, ao = (e, t, n) => e << 32 - n | t >>> n, Xs = (e, t, n) => e << 64 - n | t >>> n - 32, Js = (e, t, n) => e >>> n - 32 | t << 64 - n;
function tr(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const s_ = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), c_ = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, d_ = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), l_ = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, u_ = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), f_ = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, p_ = /* @__PURE__ */ Uint32Array.from([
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
let h_ = class extends Lf {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = Rr[0] | 0, this.B = Rr[1] | 0, this.C = Rr[2] | 0, this.D = Rr[3] | 0, this.E = Rr[4] | 0, this.F = Rr[5] | 0, this.G = Rr[6] | 0, this.H = Rr[7] | 0;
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
      const f = Br[u - 15], p = Br[u - 2], h = En(f, 7) ^ En(f, 18) ^ f >>> 3, g = En(p, 17) ^ En(p, 19) ^ p >>> 10;
      Br[u] = g + Br[u - 7] + h + Br[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = En(s, 6) ^ En(s, 11) ^ En(s, 25), p = l + f + r_(s, c, d) + p_[u] + Br[u] | 0, g = (En(r, 2) ^ En(r, 13) ^ En(r, 22)) + i_(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    oi(Br);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), oi(this.buffer);
  }
};
const jm = a_([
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
].map((e) => BigInt(e))), y_ = jm[0], w_ = jm[1], $r = /* @__PURE__ */ new Uint32Array(80), Kr = /* @__PURE__ */ new Uint32Array(80);
let g_ = class extends Lf {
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
      $r[x] = t.getUint32(n), Kr[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const b = $r[x - 15] | 0, k = Kr[x - 15] | 0, K = oo(b, k, 1) ^ oo(b, k, 8) ^ ey(b, k, 7), U = ao(b, k, 1) ^ ao(b, k, 8) ^ ty(b, k, 7), L = $r[x - 2] | 0, B = Kr[x - 2] | 0, N = oo(L, B, 19) ^ Xs(L, B, 61) ^ ey(L, B, 6), F = ao(L, B, 19) ^ Js(L, B, 61) ^ ty(L, B, 6), T = d_(U, F, Kr[x - 7], Kr[x - 16]), I = l_(T, K, N, $r[x - 7], $r[x - 16]);
      $r[x] = I | 0, Kr[x] = T | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: a, Ch: s, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: g, Gl: w, Hh: m, Hl: v } = this;
    for (let x = 0; x < 80; x++) {
      const b = oo(u, f, 14) ^ oo(u, f, 18) ^ Xs(u, f, 41), k = ao(u, f, 14) ^ ao(u, f, 18) ^ Js(u, f, 41), K = u & p ^ ~u & g, U = f & h ^ ~f & w, L = u_(v, k, U, w_[x], Kr[x]), B = f_(L, m, b, K, y_[x], $r[x]), N = L | 0, F = oo(r, i, 28) ^ Xs(r, i, 34) ^ Xs(r, i, 39), T = ao(r, i, 28) ^ Js(r, i, 34) ^ Js(r, i, 39), I = r & o ^ r & s ^ o & s, _ = i & a ^ i & c ^ a & c;
      m = g | 0, v = w | 0, g = p | 0, w = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = tr(d | 0, l | 0, B | 0, N | 0), d = s | 0, l = c | 0, s = o | 0, c = a | 0, o = r | 0, a = i | 0;
      const A = s_(N, T, _);
      r = c_(A, B, F, I), i = A | 0;
    }
    ({ h: r, l: i } = tr(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: a } = tr(this.Bh | 0, this.Bl | 0, o | 0, a | 0), { h: s, l: c } = tr(this.Ch | 0, this.Cl | 0, s | 0, c | 0), { h: d, l } = tr(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = tr(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = tr(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: g, l: w } = tr(this.Gh | 0, this.Gl | 0, g | 0, w | 0), { h: m, l: v } = tr(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, a, s, c, d, l, u, f, p, h, g, w, m, v);
  }
  roundClean() {
    oi($r, Kr);
  }
  destroy() {
    oi(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
};
const zf = /* @__PURE__ */ Bf(() => new h_()), ny = /* @__PURE__ */ Bf(() => new g_());
let Vm = class extends Im {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, _m(t);
    const r = Rf(n);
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
    this.oHash.update(o), oi(o);
  }
  update(t) {
    return Jc(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    Jc(this), zt(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const ed = (e, t, n) => new Vm(e, t).update(n).digest();
ed.create = (e, t) => new Vm(e, t);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Ho = BigInt(0), Ei = BigInt(1);
function td(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function Tl(e, t) {
  const n = Nm(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function Wm(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function Cl(e, t) {
  Wm(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = ks(e), a = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: a };
}
function ry(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: a } = n;
  let s = Number(e & i), c = e >> a;
  s > r && (s -= o, c += Ei);
  const d = t * r, l = d + Math.abs(s) - 1, u = s === 0, f = s < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
function m_(e, t) {
  if (!Array.isArray(e))
    throw new Error("array expected");
  e.forEach((n, r) => {
    if (!(n instanceof t))
      throw new Error("invalid point at index " + r);
  });
}
function b_(e, t) {
  if (!Array.isArray(e))
    throw new Error("array of scalars expected");
  e.forEach((n, r) => {
    if (!t.isValid(n))
      throw new Error("invalid scalar at index " + r);
  });
}
const Ol = /* @__PURE__ */ new WeakMap(), qm = /* @__PURE__ */ new WeakMap();
function Rl(e) {
  return qm.get(e) || 1;
}
function iy(e) {
  if (e !== Ho)
    throw new Error("invalid wNAF");
}
class v_ {
  // Parametrized with a given Point class (not individual point)
  constructor(t, n) {
    this.BASE = t.BASE, this.ZERO = t.ZERO, this.Fn = t.Fn, this.bits = n;
  }
  // non-const time multiplication ladder
  _unsafeLadder(t, n, r = this.ZERO) {
    let i = t;
    for (; n > Ho; )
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
   * @param point Point instance
   * @param W window size
   * @returns precomputed point tables flattened to a single array
   */
  precomputeWindow(t, n) {
    const { windows: r, windowSize: i } = Cl(n, this.bits), o = [];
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
    const a = Cl(t, this.bits);
    for (let s = 0; s < a.windows; s++) {
      const { nextN: c, offset: d, isZero: l, isNeg: u, isNegF: f, offsetF: p } = ry(r, s, a);
      r = c, l ? o = o.add(td(f, n[p])) : i = i.add(td(u, n[d]));
    }
    return iy(r), { p: i, f: o };
  }
  /**
   * Implements ec unsafe (non const-time) multiplication using precomputed tables and w-ary non-adjacent form.
   * @param acc accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = Cl(t, this.bits);
    for (let a = 0; a < o.windows && r !== Ho; a++) {
      const { nextN: s, offset: c, isZero: d, isNeg: l } = ry(r, a, o);
      if (r = s, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return iy(r), i;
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
    Wm(n, this.bits), qm.set(t, n), Ol.delete(t);
  }
  hasCache(t) {
    return Rl(t) !== 1;
  }
}
function k_(e, t, n, r) {
  let i = t, o = e.ZERO, a = e.ZERO;
  for (; n > Ho || r > Ho; )
    n & Ei && (o = o.add(i)), r & Ei && (a = a.add(i)), i = i.double(), n >>= Ei, r >>= Ei;
  return { p1: o, p2: a };
}
function x_(e, t, n, r) {
  m_(n, e), b_(r, t);
  const i = n.length, o = r.length;
  if (i !== o)
    throw new Error("arrays of points and scalars must have equal length");
  const a = e.ZERO, s = Rm(BigInt(i));
  let c = 1;
  s > 12 ? c = s - 3 : s > 4 ? c = s - 2 : s > 0 && (c = 2);
  const d = ks(c), l = new Array(Number(d) + 1).fill(a), u = Math.floor((t.BITS - 1) / c) * c;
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
function oy(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return QS(t), t;
  } else
    return xs(e, { isLE: n });
}
function S_(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > Ho))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = oy(t.p, n.Fp, r), o = oy(t.n, n.Fn, r), s = ["Gx", "Gy", "a", "b"];
  for (const c of s)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const ay = (e, t) => (e + (e >= 0 ? t : -t) / Gm) / t;
function __(e, t, n) {
  const [[r, i], [o, a]] = t, s = ay(a * e, n), c = ay(-i * e, n);
  let d = e - s * r - c * o, l = -s * i - c * a;
  const u = d < lr, f = l < lr;
  u && (d = -d), f && (l = -l);
  const p = ks(Math.ceil(Rm(n) / 2)) + _o;
  if (d < lr || d >= p || l < lr || l >= p)
    throw new Error("splitScalar (endomorphism): failed, k=" + e);
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function Au(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function Bl(e, t) {
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return Qc(n.lowS, "lowS"), Qc(n.prehash, "prehash"), n.format !== void 0 && Au(n.format), n;
}
class A_ extends Error {
  constructor(t = "") {
    super(t);
  }
}
const sr = {
  // asn.1 DER encoding utils
  Err: A_,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = sr;
      if (e < 0 || e > 256)
        throw new n("tlv.encode: wrong tag");
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = Zs(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? Zs(i.length / 2 | 128) : "";
      return Zs(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = sr;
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
      const { Err: t } = sr;
      if (e < lr)
        throw new t("integer: negative integers are not allowed");
      let n = Zs(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = sr;
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return Gd(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = sr, i = Ot("signature", e), { v: o, l: a } = r.decode(48, i);
    if (a.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: s, l: c } = r.decode(2, o), { v: d, l } = r.decode(2, c);
    if (l.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(s), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = sr, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
}, lr = BigInt(0), _o = BigInt(1), Gm = BigInt(2), Qs = BigInt(3), E_ = BigInt(4);
function wo(e, t) {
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
function I_(e, t = {}) {
  const n = S_("weierstrass", e, t), { Fp: r, Fn: i } = n;
  let o = n.CURVE;
  const { h: a, n: s } = o;
  Hf(t, {}, {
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
  const d = Ym(r, i);
  function l() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function u(T, I, _) {
    const { x: A, y: C } = I.toAffine(), R = r.toBytes(A);
    if (Qc(_, "isCompressed"), _) {
      l();
      const E = !r.isOdd(C);
      return Vt(Zm(E), R);
    } else
      return Vt(Uint8Array.of(4), R, r.toBytes(C));
  }
  function f(T) {
    _i(T, void 0, "Point");
    const { publicKey: I, publicKeyUncompressed: _ } = d, A = T.length, C = T[0], R = T.subarray(1);
    if (A === I && (C === 2 || C === 3)) {
      const E = r.fromBytes(R);
      if (!r.isValid(E))
        throw new Error("bad point: is not on curve, wrong x");
      const S = g(E);
      let P;
      try {
        P = r.sqrt(S);
      } catch (z) {
        const H = z instanceof Error ? ": " + z.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + H);
      }
      l();
      const O = r.isOdd(P);
      return (C & 1) === 1 !== O && (P = r.neg(P)), { x: E, y: P };
    } else if (A === _ && C === 4) {
      const E = r.BYTES, S = r.fromBytes(R.subarray(0, E)), P = r.fromBytes(R.subarray(E, E * 2));
      if (!w(S, P))
        throw new Error("bad point: is not on curve");
      return { x: S, y: P };
    } else
      throw new Error(`bad point: got length ${A}, expected compressed=${I} or uncompressed=${_}`);
  }
  const p = t.toBytes || u, h = t.fromBytes || f;
  function g(T) {
    const I = r.sqr(T), _ = r.mul(I, T);
    return r.add(r.add(_, r.mul(T, o.a)), o.b);
  }
  function w(T, I) {
    const _ = r.sqr(I), A = g(T);
    return r.eql(_, A);
  }
  if (!w(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const m = r.mul(r.pow(o.a, Qs), E_), v = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(m, v)))
    throw new Error("bad curve params: a or b");
  function x(T, I, _ = !1) {
    if (!r.isValid(I) || _ && r.is0(I))
      throw new Error(`bad point coordinate ${T}`);
    return I;
  }
  function b(T) {
    if (!(T instanceof B))
      throw new Error("ProjectivePoint expected");
  }
  function k(T) {
    if (!c || !c.basises)
      throw new Error("no endo");
    return __(T, c.basises, i.ORDER);
  }
  const K = Yh((T, I) => {
    const { X: _, Y: A, Z: C } = T;
    if (r.eql(C, r.ONE))
      return { x: _, y: A };
    const R = T.is0();
    I == null && (I = R ? r.ONE : r.inv(C));
    const E = r.mul(_, I), S = r.mul(A, I), P = r.mul(C, I);
    if (R)
      return { x: r.ZERO, y: r.ZERO };
    if (!r.eql(P, r.ONE))
      throw new Error("invZ was invalid");
    return { x: E, y: S };
  }), U = Yh((T) => {
    if (T.is0()) {
      if (t.allowInfinityPoint && !r.is0(T.Y))
        return;
      throw new Error("bad point: ZERO");
    }
    const { x: I, y: _ } = T.toAffine();
    if (!r.isValid(I) || !r.isValid(_))
      throw new Error("bad point: x or y not field elements");
    if (!w(I, _))
      throw new Error("bad point: equation left != right");
    if (!T.isTorsionFree())
      throw new Error("bad point: not in prime-order subgroup");
    return !0;
  });
  function L(T, I, _, A, C) {
    return _ = new B(r.mul(_.X, T), _.Y, _.Z), I = td(A, I), _ = td(C, _), I.add(_);
  }
  class B {
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    constructor(I, _, A) {
      this.X = x("x", I), this.Y = x("y", _, !0), this.Z = x("z", A), Object.freeze(this);
    }
    static CURVE() {
      return o;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(I) {
      const { x: _, y: A } = I || {};
      if (!I || !r.isValid(_) || !r.isValid(A))
        throw new Error("invalid affine point");
      if (I instanceof B)
        throw new Error("projective point not allowed");
      return r.is0(_) && r.is0(A) ? B.ZERO : new B(_, A, r.ONE);
    }
    static fromBytes(I) {
      const _ = B.fromAffine(h(_i(I, void 0, "point")));
      return _.assertValidity(), _;
    }
    static fromHex(I) {
      return B.fromBytes(Ot("pointHex", I));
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
    precompute(I = 8, _ = !0) {
      return F.createCache(this, I), _ || this.multiply(Qs), this;
    }
    // TODO: return `this`
    /** A point on curve is valid if it conforms to equation. */
    assertValidity() {
      U(this);
    }
    hasEvenY() {
      const { y: I } = this.toAffine();
      if (!r.isOdd)
        throw new Error("Field doesn't support isOdd");
      return !r.isOdd(I);
    }
    /** Compare one point to another. */
    equals(I) {
      b(I);
      const { X: _, Y: A, Z: C } = this, { X: R, Y: E, Z: S } = I, P = r.eql(r.mul(_, S), r.mul(R, C)), O = r.eql(r.mul(A, S), r.mul(E, C));
      return P && O;
    }
    /** Flips point to one corresponding to (x, -y) in Affine coordinates. */
    negate() {
      return new B(this.X, r.neg(this.Y), this.Z);
    }
    // Renes-Costello-Batina exception-free doubling formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 3
    // Cost: 8M + 3S + 3*a + 2*b3 + 15add.
    double() {
      const { a: I, b: _ } = o, A = r.mul(_, Qs), { X: C, Y: R, Z: E } = this;
      let S = r.ZERO, P = r.ZERO, O = r.ZERO, $ = r.mul(C, C), z = r.mul(R, R), H = r.mul(E, E), D = r.mul(C, R);
      return D = r.add(D, D), O = r.mul(C, E), O = r.add(O, O), S = r.mul(I, O), P = r.mul(A, H), P = r.add(S, P), S = r.sub(z, P), P = r.add(z, P), P = r.mul(S, P), S = r.mul(D, S), O = r.mul(A, O), H = r.mul(I, H), D = r.sub($, H), D = r.mul(I, D), D = r.add(D, O), O = r.add($, $), $ = r.add(O, $), $ = r.add($, H), $ = r.mul($, D), P = r.add(P, $), H = r.mul(R, E), H = r.add(H, H), $ = r.mul(H, D), S = r.sub(S, $), O = r.mul(H, z), O = r.add(O, O), O = r.add(O, O), new B(S, P, O);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(I) {
      b(I);
      const { X: _, Y: A, Z: C } = this, { X: R, Y: E, Z: S } = I;
      let P = r.ZERO, O = r.ZERO, $ = r.ZERO;
      const z = o.a, H = r.mul(o.b, Qs);
      let D = r.mul(_, R), W = r.mul(A, E), Y = r.mul(C, S), V = r.add(_, A), X = r.add(R, E);
      V = r.mul(V, X), X = r.add(D, W), V = r.sub(V, X), X = r.add(_, C);
      let q = r.add(R, S);
      return X = r.mul(X, q), q = r.add(D, Y), X = r.sub(X, q), q = r.add(A, C), P = r.add(E, S), q = r.mul(q, P), P = r.add(W, Y), q = r.sub(q, P), $ = r.mul(z, X), P = r.mul(H, Y), $ = r.add(P, $), P = r.sub(W, $), $ = r.add(W, $), O = r.mul(P, $), W = r.add(D, D), W = r.add(W, D), Y = r.mul(z, Y), X = r.mul(H, X), W = r.add(W, Y), Y = r.sub(D, Y), Y = r.mul(z, Y), X = r.add(X, Y), D = r.mul(W, X), O = r.add(O, D), D = r.mul(q, X), P = r.mul(V, P), P = r.sub(P, D), D = r.mul(V, W), $ = r.mul(q, $), $ = r.add($, D), new B(P, O, $);
    }
    subtract(I) {
      return this.add(I.negate());
    }
    is0() {
      return this.equals(B.ZERO);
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
      const { endo: _ } = t;
      if (!i.isValidNot0(I))
        throw new Error("invalid scalar: out of range");
      let A, C;
      const R = (E) => F.cached(this, E, (S) => Tl(B, S));
      if (_) {
        const { k1neg: E, k1: S, k2neg: P, k2: O } = k(I), { p: $, f: z } = R(S), { p: H, f: D } = R(O);
        C = z.add(D), A = L(_.beta, $, H, E, P);
      } else {
        const { p: E, f: S } = R(I);
        A = E, C = S;
      }
      return Tl(B, [A, C])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(I) {
      const { endo: _ } = t, A = this;
      if (!i.isValid(I))
        throw new Error("invalid scalar: out of range");
      if (I === lr || A.is0())
        return B.ZERO;
      if (I === _o)
        return A;
      if (F.hasCache(this))
        return this.multiply(I);
      if (_) {
        const { k1neg: C, k1: R, k2neg: E, k2: S } = k(I), { p1: P, p2: O } = k_(B, A, R, S);
        return L(_.beta, P, O, C, E);
      } else
        return F.unsafe(A, I);
    }
    multiplyAndAddUnsafe(I, _, A) {
      const C = this.multiplyUnsafe(_).add(I.multiplyUnsafe(A));
      return C.is0() ? void 0 : C;
    }
    /**
     * Converts Projective point to affine (x, y) coordinates.
     * @param invertedZ Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
     */
    toAffine(I) {
      return K(this, I);
    }
    /**
     * Checks whether Point is free of torsion elements (is in prime subgroup).
     * Always torsion-free for cofactor=1 curves.
     */
    isTorsionFree() {
      const { isTorsionFree: I } = t;
      return a === _o ? !0 : I ? I(B, this) : F.unsafe(this, s).is0();
    }
    clearCofactor() {
      const { clearCofactor: I } = t;
      return a === _o ? this : I ? I(B, this) : this.multiplyUnsafe(a);
    }
    isSmallOrder() {
      return this.multiplyUnsafe(a).is0();
    }
    toBytes(I = !0) {
      return Qc(I, "isCompressed"), this.assertValidity(), p(B, this, I);
    }
    toHex(I = !0) {
      return Bi(this.toBytes(I));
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
      return Tl(B, I);
    }
    static msm(I, _) {
      return x_(B, i, I, _);
    }
    static fromPrivateKey(I) {
      return B.BASE.multiply(wo(i, I));
    }
  }
  B.BASE = new B(o.Gx, o.Gy, r.ONE), B.ZERO = new B(r.ZERO, r.ONE, r.ZERO), B.Fp = r, B.Fn = i;
  const N = i.BITS, F = new v_(B, t.endo ? Math.ceil(N / 2) : N);
  return B.BASE.precompute(8), B;
}
function Zm(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function Ym(e, t) {
  return {
    secretKey: t.BYTES,
    publicKey: 1 + e.BYTES,
    publicKeyUncompressed: 1 + 2 * e.BYTES,
    publicKeyHasPrefix: !0,
    signature: 2 * t.BYTES
  };
}
function P_(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes || Pm, i = Object.assign(Ym(e.Fp, n), { seed: Fm(n.ORDER) });
  function o(p) {
    try {
      return !!wo(n, p);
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
    return t_(_i(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, h = !0) {
    return e.BASE.multiply(wo(n, p)).toBytes(h);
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
    const w = wo(n, p);
    return e.fromHex(h).multiply(w).toBytes(g);
  }
  return Object.freeze({ getPublicKey: c, getSharedSecret: u, keygen: d, Point: e, utils: {
    isValidSecretKey: o,
    isValidPublicKey: a,
    randomSecretKey: s,
    // TODO: remove
    isValidPrivateKey: o,
    randomPrivateKey: s,
    normPrivateKeyToScalar: (p) => wo(n, p),
    precompute(p = 8, h = e.BASE) {
      return h.precompute(p, !1);
    }
  }, lengths: i });
}
function T_(e, t, n = {}) {
  _m(t), Hf(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  });
  const r = n.randomBytes || Pm, i = n.hmac || ((_, ...A) => ed(t, _, Vt(...A))), { Fp: o, Fn: a } = e, { ORDER: s, BITS: c } = a, { keygen: d, getPublicKey: l, getSharedSecret: u, utils: f, lengths: p } = P_(e, n), h = {
    prehash: !1,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !1,
    format: void 0,
    //'compact' as ECDSASigFormat,
    extraEntropy: !1
  }, g = "compact";
  function w(_) {
    const A = s >> _o;
    return _ > A;
  }
  function m(_, A) {
    if (!a.isValidNot0(A))
      throw new Error(`invalid signature ${_}: out of range 1..Point.Fn.ORDER`);
    return A;
  }
  function v(_, A) {
    Au(A);
    const C = p.signature, R = A === "compact" ? C : A === "recovered" ? C + 1 : void 0;
    return _i(_, R, `${A} signature`);
  }
  class x {
    constructor(A, C, R) {
      this.r = m("r", A), this.s = m("s", C), R != null && (this.recovery = R), Object.freeze(this);
    }
    static fromBytes(A, C = g) {
      v(A, C);
      let R;
      if (C === "der") {
        const { r: O, s: $ } = sr.toSig(_i(A));
        return new x(O, $);
      }
      C === "recovered" && (R = A[0], C = "compact", A = A.subarray(1));
      const E = a.BYTES, S = A.subarray(0, E), P = A.subarray(E, E * 2);
      return new x(a.fromBytes(S), a.fromBytes(P), R);
    }
    static fromHex(A, C) {
      return this.fromBytes(Wa(A), C);
    }
    addRecoveryBit(A) {
      return new x(this.r, this.s, A);
    }
    recoverPublicKey(A) {
      const C = o.ORDER, { r: R, s: E, recovery: S } = this;
      if (S == null || ![0, 1, 2, 3].includes(S))
        throw new Error("recovery id invalid");
      if (s * Gm < C && S > 1)
        throw new Error("recovery id is ambiguous for h>1 curve");
      const O = S === 2 || S === 3 ? R + s : R;
      if (!o.isValid(O))
        throw new Error("recovery id 2 or 3 invalid");
      const $ = o.toBytes(O), z = e.fromBytes(Vt(Zm((S & 1) === 0), $)), H = a.inv(O), D = k(Ot("msgHash", A)), W = a.create(-D * H), Y = a.create(E * H), V = e.BASE.multiplyUnsafe(W).add(z.multiplyUnsafe(Y));
      if (V.is0())
        throw new Error("point at infinify");
      return V.assertValidity(), V;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return w(this.s);
    }
    toBytes(A = g) {
      if (Au(A), A === "der")
        return Wa(sr.hexFromSig(this));
      const C = a.toBytes(this.r), R = a.toBytes(this.s);
      if (A === "recovered") {
        if (this.recovery == null)
          throw new Error("recovery bit must be present");
        return Vt(Uint8Array.of(this.recovery), C, R);
      }
      return Vt(C, R);
    }
    toHex(A) {
      return Bi(this.toBytes(A));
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
      return Bi(this.toBytes("der"));
    }
    toCompactRawBytes() {
      return this.toBytes("compact");
    }
    toCompactHex() {
      return Bi(this.toBytes("compact"));
    }
  }
  const b = n.bits2int || function(A) {
    if (A.length > 8192)
      throw new Error("input is too large");
    const C = Gd(A), R = A.length * 8 - c;
    return R > 0 ? C >> BigInt(R) : C;
  }, k = n.bits2int_modN || function(A) {
    return a.create(b(A));
  }, K = ks(c);
  function U(_) {
    return VS("num < 2^" + c, _, lr, K), a.toBytes(_);
  }
  function L(_, A) {
    return _i(_, void 0, "message"), A ? _i(t(_), void 0, "prehashed message") : _;
  }
  function B(_, A, C) {
    if (["recovered", "canonical"].some((W) => W in C))
      throw new Error("sign() legacy options not supported");
    const { lowS: R, prehash: E, extraEntropy: S } = Bl(C, h);
    _ = L(_, E);
    const P = k(_), O = wo(a, A), $ = [U(O), U(P)];
    if (S != null && S !== !1) {
      const W = S === !0 ? r(p.secretKey) : S;
      $.push(Ot("extraEntropy", W));
    }
    const z = Vt(...$), H = P;
    function D(W) {
      const Y = b(W);
      if (!a.isValidNot0(Y))
        return;
      const V = a.inv(Y), X = e.BASE.multiply(Y).toAffine(), q = a.create(X.x);
      if (q === lr)
        return;
      const ce = a.create(V * a.create(H + q * O));
      if (ce === lr)
        return;
      let de = (X.x === q ? 0 : 2) | Number(X.y & _o), Te = ce;
      return R && w(ce) && (Te = a.neg(ce), de ^= 1), new x(q, Te, de);
    }
    return { seed: z, k2sig: D };
  }
  function N(_, A, C = {}) {
    _ = Ot("message", _);
    const { seed: R, k2sig: E } = B(_, A, C);
    return WS(t.outputLen, a.BYTES, i)(R, E);
  }
  function F(_) {
    let A;
    const C = typeof _ == "string" || qd(_), R = !C && _ !== null && typeof _ == "object" && typeof _.r == "bigint" && typeof _.s == "bigint";
    if (!C && !R)
      throw new Error("invalid signature, expected Uint8Array, hex string or Signature instance");
    if (R)
      A = new x(_.r, _.s);
    else if (C) {
      try {
        A = x.fromBytes(Ot("sig", _), "der");
      } catch (E) {
        if (!(E instanceof sr.Err))
          throw E;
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
  function T(_, A, C, R = {}) {
    const { lowS: E, prehash: S, format: P } = Bl(R, h);
    if (C = Ot("publicKey", C), A = L(Ot("message", A), S), "strict" in R)
      throw new Error("options.strict was renamed to lowS");
    const O = P === void 0 ? F(_) : x.fromBytes(Ot("sig", _), P);
    if (O === !1)
      return !1;
    try {
      const $ = e.fromBytes(C);
      if (E && O.hasHighS())
        return !1;
      const { r: z, s: H } = O, D = k(A), W = a.inv(H), Y = a.create(D * W), V = a.create(z * W), X = e.BASE.multiplyUnsafe(Y).add($.multiplyUnsafe(V));
      return X.is0() ? !1 : a.create(X.x) === z;
    } catch {
      return !1;
    }
  }
  function I(_, A, C = {}) {
    const { prehash: R } = Bl(C, h);
    return A = L(A, R), x.fromBytes(_, "recovered").recoverPublicKey(A).toBytes();
  }
  return Object.freeze({
    keygen: d,
    getPublicKey: l,
    getSharedSecret: u,
    utils: f,
    lengths: p,
    Point: e,
    sign: N,
    verify: T,
    recoverPublicKey: I,
    Signature: x,
    hash: t
  });
}
function C_(e) {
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
  const i = xs(t.n, {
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
function O_(e) {
  const { CURVE: t, curveOpts: n } = C_(e), r = {
    hmac: e.hmac,
    randomBytes: e.randomBytes,
    lowS: e.lowS,
    bits2int: e.bits2int,
    bits2int_modN: e.bits2int_modN
  };
  return { CURVE: t, curveOpts: n, hash: e.hash, ecdsaOpts: r };
}
function R_(e, t) {
  const n = t.Point;
  return Object.assign({}, t, {
    ProjectivePoint: n,
    CURVE: Object.assign({}, e, Mm(n.Fn.ORDER, n.Fn.BITS))
  });
}
function B_(e) {
  const { CURVE: t, curveOpts: n, hash: r, ecdsaOpts: i } = O_(e), o = I_(t, n), a = T_(o, r, i);
  return R_(e, a);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function $_(e, t) {
  const n = (r) => B_({ ...e, hash: r });
  return { ...n(t), create: n };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Nf = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, K_ = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, sy = /* @__PURE__ */ BigInt(2);
function H_(e) {
  const t = Nf.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), a = BigInt(23), s = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = Mt(l, n, t) * l % t, f = Mt(u, n, t) * l % t, p = Mt(f, sy, t) * d % t, h = Mt(p, i, t) * p % t, g = Mt(h, o, t) * h % t, w = Mt(g, s, t) * g % t, m = Mt(w, c, t) * w % t, v = Mt(m, s, t) * g % t, x = Mt(v, n, t) * l % t, b = Mt(x, a, t) * h % t, k = Mt(b, r, t) * d % t, K = Mt(k, sy, t);
  if (!Eu.eql(Eu.sqr(K), e))
    throw new Error("Cannot find square root");
  return K;
}
const Eu = xs(Nf.p, { sqrt: H_ }), ir = $_({ ...Nf, Fp: Eu, lowS: !0, endo: K_ }, zf), U_ = /* @__PURE__ */ Uint8Array.from([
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
]), Xm = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), L_ = Xm.map((e) => (9 * e + 5) % 16), Jm = /* @__PURE__ */ (() => {
  const n = [[Xm], [L_]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => U_[o]));
  return n;
})(), Qm = Jm[0], eb = Jm[1], tb = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), z_ = /* @__PURE__ */ Qm.map((e, t) => e.map((n) => tb[t][n])), N_ = /* @__PURE__ */ eb.map((e, t) => e.map((n) => tb[t][n])), M_ = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), D_ = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function cy(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const ec = /* @__PURE__ */ new Uint32Array(16);
class F_ extends Lf {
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
      ec[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, a = o, s = this.h2 | 0, c = s, d = this.h3 | 0, l = d, u = this.h4 | 0, f = u;
    for (let p = 0; p < 5; p++) {
      const h = 4 - p, g = M_[p], w = D_[p], m = Qm[p], v = eb[p], x = z_[p], b = N_[p];
      for (let k = 0; k < 16; k++) {
        const K = Gs(r + cy(p, o, s, d) + ec[m[k]] + g, x[k]) + u | 0;
        r = u, u = d, d = Gs(s, 10) | 0, s = o, o = K;
      }
      for (let k = 0; k < 16; k++) {
        const K = Gs(i + cy(h, a, c, l) + ec[v[k]] + w, b[k]) + f | 0;
        i = f, f = l, l = Gs(c, 10) | 0, c = a, a = K;
      }
    }
    this.set(this.h1 + s + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + a | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    oi(ec);
  }
  destroy() {
    this.destroyed = !0, oi(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const j_ = /* @__PURE__ */ Bf(() => new F_());
/*! scure-base - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function qa(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function nb(e, t) {
  return Array.isArray(t) ? t.length === 0 ? !0 : e ? t.every((n) => typeof n == "string") : t.every((n) => Number.isSafeInteger(n)) : !1;
}
function rb(e) {
  if (typeof e != "function")
    throw new Error("function expected");
  return !0;
}
function Uo(e, t) {
  if (typeof t != "string")
    throw new Error(`${e}: string expected`);
  return !0;
}
function ta(e) {
  if (!Number.isSafeInteger(e))
    throw new Error(`invalid integer: ${e}`);
}
function nd(e) {
  if (!Array.isArray(e))
    throw new Error("array expected");
}
function rd(e, t) {
  if (!nb(!0, t))
    throw new Error(`${e}: array of strings expected`);
}
function Mf(e, t) {
  if (!nb(!1, t))
    throw new Error(`${e}: array of numbers expected`);
}
// @__NO_SIDE_EFFECTS__
function Zd(...e) {
  const t = (o) => o, n = (o, a) => (s) => o(a(s)), r = e.map((o) => o.encode).reduceRight(n, t), i = e.map((o) => o.decode).reduce(n, t);
  return { encode: r, decode: i };
}
// @__NO_SIDE_EFFECTS__
function Df(e) {
  const t = typeof e == "string" ? e.split("") : e, n = t.length;
  rd("alphabet", t);
  const r = new Map(t.map((i, o) => [i, o]));
  return {
    encode: (i) => (nd(i), i.map((o) => {
      if (!Number.isSafeInteger(o) || o < 0 || o >= n)
        throw new Error(`alphabet.encode: digit index outside alphabet "${o}". Allowed: ${e}`);
      return t[o];
    })),
    decode: (i) => (nd(i), i.map((o) => {
      Uo("alphabet.decode", o);
      const a = r.get(o);
      if (a === void 0)
        throw new Error(`Unknown letter: "${o}". Allowed: ${e}`);
      return a;
    }))
  };
}
// @__NO_SIDE_EFFECTS__
function Ff(e = "") {
  return Uo("join", e), {
    encode: (t) => (rd("join.decode", t), t.join(e)),
    decode: (t) => (Uo("join.decode", t), t.split(e))
  };
}
// @__NO_SIDE_EFFECTS__
function V_(e, t = "=") {
  return ta(e), Uo("padding", t), {
    encode(n) {
      for (rd("padding.encode", n); n.length * e % 8; )
        n.push(t);
      return n;
    },
    decode(n) {
      rd("padding.decode", n);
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
function Iu(e, t, n) {
  if (t < 2)
    throw new Error(`convertRadix: invalid from=${t}, base cannot be less than 2`);
  if (n < 2)
    throw new Error(`convertRadix: invalid to=${n}, base cannot be less than 2`);
  if (nd(e), !e.length)
    return [];
  let r = 0;
  const i = [], o = Array.from(e, (s) => {
    if (ta(s), s < 0 || s >= t)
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
const ib = (e, t) => t === 0 ? e : ib(t, e % t), id = /* @__NO_SIDE_EFFECTS__ */ (e, t) => e + (t - ib(e, t)), Tc = /* @__PURE__ */ (() => {
  let e = [];
  for (let t = 0; t < 40; t++)
    e.push(2 ** t);
  return e;
})();
function od(e, t, n, r) {
  if (nd(e), t <= 0 || t > 32)
    throw new Error(`convertRadix2: wrong from=${t}`);
  if (n <= 0 || n > 32)
    throw new Error(`convertRadix2: wrong to=${n}`);
  if (/* @__PURE__ */ id(t, n) > 32)
    throw new Error(`convertRadix2: carry overflow from=${t} to=${n} carryBits=${/* @__PURE__ */ id(t, n)}`);
  let i = 0, o = 0;
  const a = Tc[t], s = Tc[n] - 1, c = [];
  for (const d of e) {
    if (ta(d), d >= a)
      throw new Error(`convertRadix2: invalid data word=${d} from=${t}`);
    if (i = i << t | d, o + t > 32)
      throw new Error(`convertRadix2: carry overflow pos=${o} from=${t}`);
    for (o += t; o >= n; o -= n)
      c.push((i >> o - n & s) >>> 0);
    const l = Tc[o];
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
function ob(e) {
  ta(e);
  const t = 2 ** 8;
  return {
    encode: (n) => {
      if (!qa(n))
        throw new Error("radix.encode input should be Uint8Array");
      return Iu(Array.from(n), t, e);
    },
    decode: (n) => (Mf("radix.decode", n), Uint8Array.from(Iu(n, e, t)))
  };
}
// @__NO_SIDE_EFFECTS__
function ab(e, t = !1) {
  if (ta(e), e <= 0 || e > 32)
    throw new Error("radix2: bits should be in (0..32]");
  if (/* @__PURE__ */ id(8, e) > 32 || /* @__PURE__ */ id(e, 8) > 32)
    throw new Error("radix2: carry overflow");
  return {
    encode: (n) => {
      if (!qa(n))
        throw new Error("radix2.encode input should be Uint8Array");
      return od(Array.from(n), 8, e, !t);
    },
    decode: (n) => (Mf("radix2.decode", n), Uint8Array.from(od(n, e, 8, t)))
  };
}
function dy(e) {
  return rb(e), function(...t) {
    try {
      return e.apply(null, t);
    } catch {
    }
  };
}
function sb(e, t) {
  return ta(e), rb(t), {
    encode(n) {
      if (!qa(n))
        throw new Error("checksum.encode: input should be Uint8Array");
      const r = t(n).slice(0, e), i = new Uint8Array(n.length + e);
      return i.set(n), i.set(r, n.length), i;
    },
    decode(n) {
      if (!qa(n))
        throw new Error("checksum.decode: input should be Uint8Array");
      const r = n.slice(0, -e), i = n.slice(-e), o = t(r).slice(0, e);
      for (let a = 0; a < e; a++)
        if (o[a] !== i[a])
          throw new Error("Invalid checksum");
      return r;
    }
  };
}
const tc = {
  alphabet: Df,
  chain: Zd,
  checksum: sb,
  convertRadix: Iu,
  convertRadix2: od,
  radix: ob,
  radix2: ab,
  join: Ff,
  padding: V_
}, W_ = /* @__NO_SIDE_EFFECTS__ */ (e) => /* @__PURE__ */ Zd(/* @__PURE__ */ ob(58), /* @__PURE__ */ Df(e), /* @__PURE__ */ Ff("")), cb = /* @__PURE__ */ W_("123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"), db = (e) => /* @__PURE__ */ Zd(sb(4, (t) => e(e(t))), cb), q_ = db, Pu = /* @__PURE__ */ Zd(/* @__PURE__ */ Df("qpzry9x8gf2tvdw0s3jn54khce6mua7l"), /* @__PURE__ */ Ff("")), ly = [996825010, 642813549, 513874426, 1027748829, 705979059];
function ha(e) {
  const t = e >> 25;
  let n = (e & 33554431) << 5;
  for (let r = 0; r < ly.length; r++)
    (t >> r & 1) === 1 && (n ^= ly[r]);
  return n;
}
function uy(e, t, n = 1) {
  const r = e.length;
  let i = 1;
  for (let o = 0; o < r; o++) {
    const a = e.charCodeAt(o);
    if (a < 33 || a > 126)
      throw new Error(`Invalid prefix (${e})`);
    i = ha(i) ^ a >> 5;
  }
  i = ha(i);
  for (let o = 0; o < r; o++)
    i = ha(i) ^ e.charCodeAt(o) & 31;
  for (let o of t)
    i = ha(i) ^ o;
  for (let o = 0; o < 6; o++)
    i = ha(i);
  return i ^= n, Pu.encode(od([i % Tc[30]], 30, 5, !1));
}
// @__NO_SIDE_EFFECTS__
function lb(e) {
  const t = e === "bech32" ? 1 : 734539939, n = /* @__PURE__ */ ab(5), r = n.decode, i = n.encode, o = dy(r);
  function a(u, f, p = 90) {
    Uo("bech32.encode prefix", u), qa(f) && (f = Array.from(f)), Mf("bech32.encode", f);
    const h = u.length;
    if (h === 0)
      throw new TypeError(`Invalid prefix length ${h}`);
    const g = h + 7 + f.length;
    if (p !== !1 && g > p)
      throw new TypeError(`Length ${g} exceeds limit ${p}`);
    const w = u.toLowerCase(), m = uy(w, f, t);
    return `${w}1${Pu.encode(f)}${m}`;
  }
  function s(u, f = 90) {
    Uo("bech32.decode input", u);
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
    const v = Pu.decode(m).slice(0, -6), x = uy(w, v, t);
    if (!m.endsWith(x))
      throw new Error(`Invalid checksum in ${u}: expected "${x}"`);
    return { prefix: w, words: v };
  }
  const c = dy(s);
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
const fy = /* @__PURE__ */ lb("bech32"), py = /* @__PURE__ */ lb("bech32m");
/*! scure-bip32 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const nc = ir.ProjectivePoint, $l = db(zf);
function hy(e) {
  zt(e);
  const t = e.length === 0 ? "0" : Bi(e);
  return BigInt("0x" + t);
}
function G_(e) {
  if (typeof e != "bigint")
    throw new Error("bigint expected");
  return Wa(e.toString(16).padStart(64, "0"));
}
const Z_ = Em("Bitcoin seed"), Kl = { private: 76066276, public: 76067358 }, Hl = 2147483648, Y_ = (e) => j_(zf(e)), X_ = (e) => So(e).getUint32(0, !1), rc = (e) => {
  if (!Number.isSafeInteger(e) || e < 0 || e > 2 ** 32 - 1)
    throw new Error("invalid number, should be from 0 to 2**32-1, got " + e);
  const t = new Uint8Array(4);
  return So(t).setUint32(0, e, !1), t;
};
class Wr {
  get fingerprint() {
    if (!this.pubHash)
      throw new Error("No publicKey set!");
    return X_(this.pubHash);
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
    return $l.encode(this.serialize(this.versions.private, Vt(new Uint8Array([0]), t)));
  }
  get publicExtendedKey() {
    if (!this.pubKey)
      throw new Error("No public key");
    return $l.encode(this.serialize(this.versions.public, this.pubKey));
  }
  static fromMasterSeed(t, n = Kl) {
    if (zt(t), 8 * t.length < 128 || 8 * t.length > 512)
      throw new Error("HDKey: seed length must be between 128 and 512 bits; 256 bits is advised, got " + t.length);
    const r = ed(ny, Z_, t);
    return new Wr({
      versions: n,
      chainCode: r.slice(32),
      privateKey: r.slice(0, 32)
    });
  }
  static fromExtendedKey(t, n = Kl) {
    const r = $l.decode(t), i = So(r), o = i.getUint32(0, !1), a = {
      versions: n,
      depth: r[4],
      parentFingerprint: i.getUint32(5, !1),
      index: i.getUint32(9, !1),
      chainCode: r.slice(13, 45)
    }, s = r.slice(45), c = s[0] === 0;
    if (o !== n[c ? "private" : "public"])
      throw new Error("Version mismatch");
    return c ? new Wr({ ...a, privateKey: s.slice(1) }) : new Wr({ ...a, publicKey: s });
  }
  static fromJSON(t) {
    return Wr.fromExtendedKey(t.xpriv);
  }
  constructor(t) {
    if (this.depth = 0, this.index = 0, this.chainCode = null, this.parentFingerprint = 0, !t || typeof t != "object")
      throw new Error("HDKey.constructor must not be called directly");
    if (this.versions = t.versions || Kl, this.depth = t.depth || 0, this.chainCode = t.chainCode || null, this.index = t.index || 0, this.parentFingerprint = t.parentFingerprint || 0, !this.depth && (this.parentFingerprint || this.index))
      throw new Error("HDKey: zero depth with non-zero index/parent fingerprint");
    if (t.publicKey && t.privateKey)
      throw new Error("HDKey: publicKey and privateKey at same time.");
    if (t.privateKey) {
      if (!ir.utils.isValidPrivateKey(t.privateKey))
        throw new Error("Invalid private key");
      this.privKey = typeof t.privateKey == "bigint" ? t.privateKey : hy(t.privateKey), this.privKeyBytes = G_(this.privKey), this.pubKey = ir.getPublicKey(t.privateKey, !0);
    } else if (t.publicKey)
      this.pubKey = nc.fromHex(t.publicKey).toRawBytes(!0);
    else
      throw new Error("HDKey: no public or private key provided");
    this.pubHash = Y_(this.pubKey);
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
      if (!Number.isSafeInteger(s) || s >= Hl)
        throw new Error("Invalid index");
      o[2] === "'" && (s += Hl), r = r.deriveChild(s);
    }
    return r;
  }
  deriveChild(t) {
    if (!this.pubKey || !this.chainCode)
      throw new Error("No publicKey or chainCode set");
    let n = rc(t);
    if (t >= Hl) {
      const s = this.privateKey;
      if (!s)
        throw new Error("Could not derive hardened child key");
      n = Vt(new Uint8Array([0]), s, n);
    } else
      n = Vt(this.pubKey, n);
    const r = ed(ny, this.chainCode, n), i = hy(r.slice(0, 32)), o = r.slice(32);
    if (!ir.utils.isValidPrivateKey(i))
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
        const s = jt(this.privKey + i, ir.CURVE.n);
        if (!ir.utils.isValidPrivateKey(s))
          throw new Error("The tweak was out of range or the resulted private key is invalid");
        a.privateKey = s;
      } else {
        const s = nc.fromHex(this.pubKey).add(nc.fromPrivateKey(i));
        if (s.equals(nc.ZERO))
          throw new Error("The tweak was equal to negative P, which made the result key invalid");
        a.publicKey = s.toRawBytes(!0);
      }
      return new Wr(a);
    } catch {
      return this.deriveChild(t + 1);
    }
  }
  sign(t) {
    if (!this.privateKey)
      throw new Error("No privateKey set!");
    return zt(t, 32), ir.sign(t, this.privKey).toCompactRawBytes();
  }
  verify(t, n) {
    if (zt(t, 32), zt(n, 64), !this.publicKey)
      throw new Error("No publicKey set!");
    let r;
    try {
      r = ir.Signature.fromCompact(n);
    } catch {
      return !1;
    }
    return ir.verify(r, t, this.publicKey);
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
    return zt(n, 33), Vt(rc(t), new Uint8Array([this.depth]), rc(this.parentFingerprint), rc(this.index), this.chainCode, n);
  }
}
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function J_(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Ra(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function na(e, ...t) {
  if (!J_(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function ub(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  Ra(e.outputLen), Ra(e.blockLen);
}
function ad(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function Q_(e, t) {
  na(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function Di(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Cc(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function In(e, t) {
  return e << 32 - t | e >>> t;
}
function fb(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function jf(e) {
  return typeof e == "string" && (e = fb(e)), na(e), e;
}
function yy(e) {
  return typeof e == "string" && (e = fb(e)), na(e), e;
}
function eA(e, t) {
  if (t !== void 0 && {}.toString.call(t) !== "[object Object]")
    throw new Error("options should be object or undefined");
  return Object.assign(e, t);
}
let pb = class {
};
function hb(e) {
  const t = (r) => e().update(jf(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
class yb extends pb {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, ub(t);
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
    this.oHash.update(o), Di(o);
  }
  update(t) {
    return ad(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    ad(this), na(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const wb = (e, t, n) => new yb(e, t).update(n).digest();
wb.create = (e, t) => new yb(e, t);
function tA(e, t, n, r) {
  ub(e);
  const i = eA({ dkLen: 32, asyncTick: 10 }, r), { c: o, dkLen: a, asyncTick: s } = i;
  if (Ra(o), Ra(a), Ra(s), o < 1)
    throw new Error("iterations (c) should be >= 1");
  const c = yy(t), d = yy(n), l = new Uint8Array(a), u = wb.create(e, c), f = u._cloneInto().update(d);
  return { c: o, dkLen: a, asyncTick: s, DK: l, PRF: u, PRFSalt: f };
}
function nA(e, t, n, r, i) {
  return e.destroy(), t.destroy(), r && r.destroy(), Di(i), n;
}
function rA(e, t, n, r) {
  const { c: i, dkLen: o, DK: a, PRF: s, PRFSalt: c } = tA(e, t, n, r);
  let d;
  const l = new Uint8Array(4), u = Cc(l), f = new Uint8Array(s.outputLen);
  for (let p = 1, h = 0; h < o; p++, h += s.outputLen) {
    const g = a.subarray(h, h + s.outputLen);
    u.setInt32(0, p, !1), (d = c._cloneInto(d)).update(l).digestInto(f), g.set(f.subarray(0, g.length));
    for (let w = 1; w < i; w++) {
      s._cloneInto(d).update(f).digestInto(f);
      for (let m = 0; m < g.length; m++)
        g[m] ^= f[m];
    }
  }
  return nA(s, c, a, d, f);
}
function iA(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), a = Number(n >> i & o), s = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, a, r), e.setUint32(t + d, s, r);
}
function oA(e, t, n) {
  return e & t ^ ~e & n;
}
function aA(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let gb = class extends pb {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Cc(this.buffer);
  }
  update(t) {
    ad(this), t = jf(t), na(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = Cc(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    ad(this), Q_(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, Di(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    iA(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const s = Cc(t), c = this.outputLen;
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
]), gt = /* @__PURE__ */ Uint32Array.from([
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
]), ic = /* @__PURE__ */ BigInt(2 ** 32 - 1), wy = /* @__PURE__ */ BigInt(32);
function sA(e, t = !1) {
  return t ? { h: Number(e & ic), l: Number(e >> wy & ic) } : { h: Number(e >> wy & ic) | 0, l: Number(e & ic) | 0 };
}
function cA(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: a, l: s } = sA(e[o], t);
    [r[o], i[o]] = [a, s];
  }
  return [r, i];
}
const gy = (e, t, n) => e >>> n, my = (e, t, n) => e << 32 - n | t >>> n, so = (e, t, n) => e >>> n | t << 32 - n, co = (e, t, n) => e << 32 - n | t >>> n, oc = (e, t, n) => e << 64 - n | t >>> n - 32, ac = (e, t, n) => e >>> n - 32 | t << 64 - n;
function nr(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const dA = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), lA = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, uA = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), fA = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, pA = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), hA = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, yA = /* @__PURE__ */ Uint32Array.from([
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
let wA = class extends gb {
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
      Ur[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Ur[u - 15], p = Ur[u - 2], h = In(f, 7) ^ In(f, 18) ^ f >>> 3, g = In(p, 17) ^ In(p, 19) ^ p >>> 10;
      Ur[u] = g + Ur[u - 7] + h + Ur[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = In(s, 6) ^ In(s, 11) ^ In(s, 25), p = l + f + oA(s, c, d) + yA[u] + Ur[u] | 0, g = (In(r, 2) ^ In(r, 13) ^ In(r, 22)) + aA(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    Di(Ur);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Di(this.buffer);
  }
};
const mb = cA([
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
].map((e) => BigInt(e))), gA = mb[0], mA = mb[1], Lr = /* @__PURE__ */ new Uint32Array(80), zr = /* @__PURE__ */ new Uint32Array(80);
class bA extends gb {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = gt[0] | 0, this.Al = gt[1] | 0, this.Bh = gt[2] | 0, this.Bl = gt[3] | 0, this.Ch = gt[4] | 0, this.Cl = gt[5] | 0, this.Dh = gt[6] | 0, this.Dl = gt[7] | 0, this.Eh = gt[8] | 0, this.El = gt[9] | 0, this.Fh = gt[10] | 0, this.Fl = gt[11] | 0, this.Gh = gt[12] | 0, this.Gl = gt[13] | 0, this.Hh = gt[14] | 0, this.Hl = gt[15] | 0;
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
      Lr[x] = t.getUint32(n), zr[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const b = Lr[x - 15] | 0, k = zr[x - 15] | 0, K = so(b, k, 1) ^ so(b, k, 8) ^ gy(b, k, 7), U = co(b, k, 1) ^ co(b, k, 8) ^ my(b, k, 7), L = Lr[x - 2] | 0, B = zr[x - 2] | 0, N = so(L, B, 19) ^ oc(L, B, 61) ^ gy(L, B, 6), F = co(L, B, 19) ^ ac(L, B, 61) ^ my(L, B, 6), T = uA(U, F, zr[x - 7], zr[x - 16]), I = fA(T, K, N, Lr[x - 7], Lr[x - 16]);
      Lr[x] = I | 0, zr[x] = T | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: a, Ch: s, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: g, Gl: w, Hh: m, Hl: v } = this;
    for (let x = 0; x < 80; x++) {
      const b = so(u, f, 14) ^ so(u, f, 18) ^ oc(u, f, 41), k = co(u, f, 14) ^ co(u, f, 18) ^ ac(u, f, 41), K = u & p ^ ~u & g, U = f & h ^ ~f & w, L = pA(v, k, U, mA[x], zr[x]), B = hA(L, m, b, K, gA[x], Lr[x]), N = L | 0, F = so(r, i, 28) ^ oc(r, i, 34) ^ oc(r, i, 39), T = co(r, i, 28) ^ ac(r, i, 34) ^ ac(r, i, 39), I = r & o ^ r & s ^ o & s, _ = i & a ^ i & c ^ a & c;
      m = g | 0, v = w | 0, g = p | 0, w = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = nr(d | 0, l | 0, B | 0, N | 0), d = s | 0, l = c | 0, s = o | 0, c = a | 0, o = r | 0, a = i | 0;
      const A = dA(N, T, _);
      r = lA(A, B, F, I), i = A | 0;
    }
    ({ h: r, l: i } = nr(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: a } = nr(this.Bh | 0, this.Bl | 0, o | 0, a | 0), { h: s, l: c } = nr(this.Ch | 0, this.Cl | 0, s | 0, c | 0), { h: d, l } = nr(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = nr(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = nr(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: g, l: w } = nr(this.Gh | 0, this.Gl | 0, g | 0, w | 0), { h: m, l: v } = nr(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, a, s, c, d, l, u, f, p, h, g, w, m, v);
  }
  roundClean() {
    Di(Lr, zr);
  }
  destroy() {
    Di(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
const vA = /* @__PURE__ */ hb(() => new wA()), kA = /* @__PURE__ */ hb(() => new bA());
/*! scure-bip39 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const xA = (e) => e[0] === "あいこくしん";
function bb(e) {
  if (typeof e != "string")
    throw new TypeError("invalid mnemonic type: " + typeof e);
  return e.normalize("NFKD");
}
function vb(e) {
  const t = bb(e), n = t.split(" ");
  if (![12, 15, 18, 21, 24].includes(n.length))
    throw new Error("Invalid mnemonic");
  return { nfkd: t, words: n };
}
function kb(e) {
  na(e, 16, 20, 24, 28, 32);
}
const SA = (e) => {
  const t = 8 - e.length / 4;
  return new Uint8Array([vA(e)[0] >> t << t]);
};
function xb(e) {
  if (!Array.isArray(e) || e.length !== 2048 || typeof e[0] != "string")
    throw new Error("Wordlist: expected array of 2048 strings");
  return e.forEach((t) => {
    if (typeof t != "string")
      throw new Error("wordlist: non-string element: " + t);
  }), tc.chain(tc.checksum(1, SA), tc.radix2(11, !0), tc.alphabet(e));
}
function Sb(e, t) {
  const { words: n } = vb(e), r = xb(t).decode(n);
  return kb(r), r;
}
function _A(e, t) {
  return kb(e), xb(t).encode(e).join(xA(t) ? "　" : " ");
}
function AA(e, t) {
  try {
    Sb(e, t);
  } catch {
    return !1;
  }
  return !0;
}
const EA = (e) => bb("mnemonic" + e);
function IA(e, t = "") {
  return rA(kA, vb(e).nfkd, EA(t), { c: 2048, dkLen: 64 });
}
const ra = `abandon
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
`), Lo = "bitcoin-address-types-v1", br = 20, _b = new TextEncoder().encode(`avibe:protected-hd-wallet:v1
`), Ii = new TextEncoder().encode(`avibe:protected-hd-seed-only:v1
`), Ab = [16, 20, 24, 28, 32], PA = ["account", "evm", "bitcoin", "bitcoin_p2pkh", "bitcoin_p2wpkh", "solana"];
function wn(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new Error("invalid protected HD object");
  return e;
}
function Un(e, t) {
  if (Object.keys(e).length !== t.length || t.some((n) => !Object.hasOwn(e, n))) throw new Error("invalid protected HD fields");
}
function Vf(e) {
  if (typeof e != "number" || !Number.isInteger(e) || e < 0 || e >= br) throw new Error("invalid protected HD account");
  return e;
}
function Eb(e) {
  const t = wn(e), n = Vf(t.account);
  if (t.chain === "bitcoin") {
    if (Un(t, ["chain", "account", "address_type"]), t.address_type !== "p2pkh" && t.address_type !== "p2wpkh" && t.address_type !== "p2tr") throw new Error("invalid protected HD Bitcoin address type");
    return { chain: "bitcoin", account: n, address_type: t.address_type };
  }
  if (Un(t, ["chain", "account"]), t.chain !== "evm" && t.chain !== "solana") throw new Error("invalid protected HD chain");
  return { chain: t.chain, account: n };
}
function Ga(e, t, n = "p2tr") {
  if (Vf(t), e === "evm") return `m/44'/60'/0'/0/${t}`;
  if (e === "bitcoin") {
    const r = n === "p2pkh" ? 44 : n === "p2wpkh" ? 84 : n === "p2tr" ? 86 : void 0;
    if (r === void 0) throw new Error("invalid protected HD Bitcoin address type");
    return `m/${r}'/0'/0'/0/${t}`;
  }
  if (e === "solana") return `m/44'/501'/${t}'/0'`;
  throw new Error("invalid protected HD chain");
}
function dr(e, t = !1) {
  if (typeof e != "string" || !(t ? /^[0-9a-f]{64}$/ : /^(02|03)[0-9a-f]{64}$/).test(e)) throw new Error("invalid protected HD public key");
  const n = We(e);
  if (t ? !Pt.utils.isValidPublicKey(n, !1) : !Se.utils.isValidPublicKey(n)) throw new Error("invalid protected HD public key");
  return e;
}
function Zi(e) {
  const t = wn(e);
  if (Un(t, ["kind", "profile", "accounts"]), t.kind !== "hd-seed" || t.profile !== Lo || !Array.isArray(t.accounts) || t.accounts.length !== br) throw new Error("invalid protected HD profile/table");
  return { kind: "hd-seed", profile: Lo, accounts: t.accounts.map((n, r) => {
    const i = wn(n);
    if (Un(i, PA), Vf(i.account) !== r) throw new Error("protected HD accounts must be ordered 0..19");
    return { account: r, evm: dr(i.evm), bitcoin: dr(i.bitcoin), solana: dr(i.solana, !0), bitcoin_p2pkh: dr(i.bitcoin_p2pkh), bitcoin_p2wpkh: dr(i.bitcoin_p2wpkh) };
  }) };
}
function TA(e) {
  if (!Ab.includes(e.entropy.length) || e.seed.length !== 64 || typeof e.passphraseRequired != "boolean") throw new Error("invalid protected HD payload");
  const t = new Uint8Array(95 + e.entropy.length);
  return t.set(_b), t[29] = e.entropy.length, t.set(e.entropy, 30), t.set(e.seed, 30 + e.entropy.length), t[t.length - 1] = Number(e.passphraseRequired), t;
}
function Ib(e) {
  const t = e[29];
  if (!Ab.includes(t) || e.length !== 95 + t || _b.some((n, r) => n !== e[r]) || ![0, 1].includes(e[e.length - 1])) throw new Error("invalid protected HD payload");
  return { entropy: e.slice(30, 30 + t), seed: e.slice(30 + t, 94 + t), passphraseRequired: e[e.length - 1] === 1 };
}
function CA(e) {
  if (e.length !== 64) throw new Error("invalid protected HD seed-only payload");
  const t = new Uint8Array(Ii.length + 64);
  return t.set(Ii), t.set(e, Ii.length), t;
}
function Pb(e) {
  if (e.length === Ii.length + 64 && Ii.every((n, r) => n === e[r]))
    return e.slice(Ii.length, Ii.length + 64);
  const t = Ib(e);
  return t.entropy.fill(0), t.seed;
}
function Tu(e) {
  e?.entropy.fill(0), e?.seed.fill(0);
}
function Tb(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean).join(" ");
}
function OA(e) {
  return _A(e, ra);
}
function Cb(e, t) {
  const n = Tb(e), r = Sb(n, ra);
  try {
    return { entropy: r, seed: IA(n, t), passphraseRequired: t.normalize("NFKD").length > 0 };
  } catch (i) {
    throw r.fill(0), i;
  }
}
function Ob(e, t) {
  let n = vu(mu, new TextEncoder().encode("ed25519 seed"), e);
  try {
    for (const r of [44, 501, t, 0]) {
      const i = new Uint8Array(37);
      i.set(n.subarray(0, 32), 1), new DataView(i.buffer).setUint32(33, 2147483648 + r, !1);
      let o;
      try {
        o = vu(mu, n.subarray(32), i);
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
function RA(e, t, n) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const r = Wr.fromMasterSeed(e);
  let i, o;
  try {
    if (i = r.derive(t), !i.privateKey) throw new Error("protected HD derivation failed");
    return o = new Uint8Array(i.privateKey), n(o);
  } finally {
    o?.fill(0), i?.wipePrivateData(), r.wipePrivateData();
  }
}
function by(e, t, n) {
  const r = Eb(t);
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  if (r.chain !== "solana") return RA(e, Ga(r.chain, r.account, r.chain === "bitcoin" ? r.address_type : void 0), n);
  const i = Ob(e, r.account);
  try {
    return n(i);
  } finally {
    i.fill(0);
  }
}
function Za(e) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const t = Wr.fromMasterSeed(e);
  try {
    return Array.from({ length: br }, (n, r) => {
      const i = (a) => {
        const s = t.derive(a);
        try {
          if (!s.publicKey) throw new Error("protected HD derivation failed");
          return G(s.publicKey);
        } finally {
          s.wipePrivateData();
        }
      }, o = Ob(e, r);
      try {
        return { account: r, evm: i(Ga("evm", r)), bitcoin: i(Ga("bitcoin", r)), solana: G(Pt.getPublicKey(o)), bitcoin_p2pkh: i(`m/44'/0'/0'/0/${r}`), bitcoin_p2wpkh: i(`m/84'/0'/0'/0/${r}`) };
      } finally {
        o.fill(0);
      }
    });
  } finally {
    t.wipePrivateData();
  }
}
function Yd(e) {
  const t = We(dr(e.evm)), n = G(Xc(Se.Point.fromBytes(t).toBytes(!1).slice(1)).slice(-20)), r = G(Xc(new TextEncoder().encode(n))), i = (d) => Cf(se(We(dr(d)))), o = We(dr(e.bitcoin)).slice(1), a = BigInt(`0x${G(Dr.utils.taggedHash("TapTweak", o))}`);
  if (a >= Se.Point.Fn.ORDER) throw new Error("invalid protected HD Taproot tweak");
  const s = Se.Point.fromBytes(new Uint8Array([2, ...o])), c = a === 0n ? s : s.add(Se.Point.BASE.multiply(a));
  if (c.equals(Se.Point.ZERO)) throw new Error("invalid protected HD Taproot output");
  return {
    eth: "0x" + [...n].map((d, l) => parseInt(r[l], 16) >= 8 ? d.toUpperCase() : d).join(""),
    btc_legacy: q_(se).encode(new Uint8Array([0, ...i(e.bitcoin_p2pkh)])),
    btc_segwit: fy.encode("bc", [0, ...fy.toWords(i(e.bitcoin_p2wpkh))]),
    btc_taproot: py.encode("bc", [1, ...py.toWords(c.toBytes(!0).slice(1))]),
    solana: cb.encode(We(dr(e.solana, !0)))
  };
}
function Wf(e) {
  const t = JSON.stringify([e.ciphertext, e.nonce, e.wrap_meta]).replace(/[\u007f-\uffff]/g, (n) => "\\u" + n.charCodeAt(0).toString(16).padStart(4, "0"));
  return G(se(new TextEncoder().encode(t)));
}
function sd(e) {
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
  return r(t, 1), wn(t);
}
function Pi(e, t) {
  if (typeof e != "string" || e.length > Math.ceil(Math.max(...t) / 3) * 4 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) throw new Error("invalid protected HD base64");
  const n = Uint8Array.from(atob(e), (r) => r.charCodeAt(0));
  if (!t.includes(n.length) || btoa(String.fromCharCode(...n)) !== e) throw new Error("invalid protected HD field length/encoding");
  return n;
}
function BA(e, t) {
  if (t.v !== 1 || t.scheme !== "machine-aesgcm-v1") throw new Error("invalid protected HD envelope version/scheme");
  Pi(e.nonce, [12]), Pi(e.ciphertext, [112, 127, 131, 135, 139, 143]), Pi(t.dek_nonce, [12]), Pi(t.wrapped_dek, [48]);
}
const vy = { '"': 34, "\\": 92, "/": 47, b: 8, f: 12, n: 10, r: 13, t: 9 };
function $A(e) {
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
          if (!Object.hasOwn(vy, u)) return !1;
          l = vy[u];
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
const zo = "hpke-x25519-hkdfsha256-aes256gcm-v1", Rb = "avault:blind-box:v1", KA = "avault:blind-box:aad:v1", Ya = "machine-aesgcm-v1", Xd = 1, HA = 2, UA = "avault:passkey-probe-salt:v1\0", LA = "avault:passkey-probe-fp:v1\0", Jd = "ecdsa-secp256k1-recoverable", Xa = "ed25519", cd = "ecdsa-secp256k1-der", qf = "schnorr-secp256k1-bip340", Ja = "schnorr-secp256k1-bip341-keypath", _e = 32, Ln = 12, Vn = 32, zA = "avault:protected-vmk:kek-passkey:v1", NA = "avibe:vault:root-unlock-proof-key:v1", MA = `avibe:vault:root-unlock-proof:v1
`, DA = /^[A-Za-z_][A-Za-z0-9_]*$/, FA = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/, jA = "avault:protected-root-meta:v1", VA = new TextEncoder(), WA = new TextDecoder();
function Gf(e) {
  switch (e) {
    case Xa:
    case Jd:
    case cd:
    case qf:
    case Ja:
      return e;
    default:
      throw new Error("unsupported signing scheme");
  }
}
function vr(e) {
  if (e === void 0 || e === "secp256k1") return "secp256k1";
  if (e === "ed25519") return e;
  throw new Error("unsupported signing curve");
}
function Zf(e) {
  if (Gf(e), e === Xa) throw new Error("Ed25519 requires exact-message signing, not a digest");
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
function it(e) {
  const t = ge(e), n = new ArrayBuffer(t.byteLength);
  return new Uint8Array(n).set(t), t.fill(0), n;
}
function Ne(e) {
  return VA.encode(e);
}
function Qa(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(Qa).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${Qa(t[n])}`).join(",")}}`;
}
function gn(e) {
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
function j(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = t.padEnd(Math.ceil(t.length / 4) * 4, "=");
  return Uint8Array.from(atob(n), (r) => r.charCodeAt(0));
}
function qt(e) {
  return We(e.startsWith("0x") ? e.slice(2) : e);
}
function ky(e) {
  return /^(0x)?[0-9a-fA-F]+$/.test(e) && (e.startsWith("0x"), e.length % 2 === 0) ? qt(e) : j(e);
}
function qA(e) {
  return G(ge(e));
}
function ia(e, t = "bytes") {
  return ge(e, t);
}
function we(e, t, n) {
  if (e.length !== t)
    throw new Error(`${n} must be ${t} bytes`);
}
function pn(e) {
  e && new Uint8Array(e).fill(0);
}
async function es(e, t, n, r) {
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
    pn(i), pn(o), pn(a), pn(s);
  }
}
async function Ss(e, t, n, r) {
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
    pn(i), pn(o), pn(a), pn(s);
  }
}
async function GA(e, t, n, r) {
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
    pn(i), pn(o), pn(a);
  }
}
async function Bb(e, t) {
  const n = ge(e, "passkey PRF output");
  try {
    const r = ge(t, "passkey PRF salt");
    try {
      if (n.length === 0)
        throw new Error("passkey PRF output is empty");
      return we(r, Vn, "passkey PRF salt"), await GA(n, r, Ne(zA), _e);
    } finally {
      r.fill(0);
    }
  } finally {
    n.fill(0);
  }
}
function ts() {
  return gn(_e);
}
function Cu() {
  return gn(Vn);
}
function Qd(e) {
  const t = ge(e, "passkey PRF salt");
  try {
    return we(t, Vn, "passkey PRF salt"), { prf: { eval: { first: it(t) } } };
  } finally {
    t.fill(0);
  }
}
function De(e) {
  const t = typeof e == "string" ? JSON.parse(e) : e;
  if (t?.v !== Xd || !Array.isArray(t.copies))
    throw new Error("invalid protected wrap_meta");
  return t;
}
async function Ba(e, t, n) {
  let r, i, o;
  try {
    r = ge(e, "VMK"), we(r, _e, "VMK");
    const a = (n?.forbiddenNonces ?? []).map((d) => ge(d, "forbidden nonce"));
    let s = gn(Ln);
    if (a.some((d) => te(d, s)) && (s = gn(Ln)), a.some((d) => te(d, s)))
      throw new Error("fresh passkey copy nonce collided with forbidden nonce");
    o = ge(t.prfSalt, "passkey PRF salt"), we(o, Vn, "passkey PRF salt"), i = await Bb(t.prfOutput, o);
    const c = await es(i, s, r);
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
async function Yf(e, t) {
  const n = ge(e, "VMK");
  try {
    if (we(n, _e, "VMK"), t.length === 0)
      throw new Error("at least one protected unlock factor is required");
    if (t.length > HA)
      throw new Error("too many protected unlock factors");
    if (t.length > 1) {
      const o = ge(t[0].prfSalt, "passkey PRF salt");
      we(o, Vn, "passkey PRF salt");
      const a = [];
      for (const s of t) {
        const c = ge(s.prfSalt, "passkey PRF salt");
        if (we(c, Vn, "passkey PRF salt"), !te(c, o))
          throw new Error("mismatched passkey PRF salt across copies");
        if (s.credentialId !== void 0) {
          const d = j(s.credentialId);
          if (d.length === 0) throw new Error("invalid passkey credential_id");
          if (a.some((l) => te(l, d)))
            throw new Error("duplicate passkey credential_id across copies");
          a.push(d);
        }
      }
    }
    const r = [], i = [];
    for (const o of t) {
      const a = await Ba(n, o, { forbiddenNonces: i });
      i.push(j(a.nonce)), r.push(a);
    }
    return JSON.stringify({ v: Xd, copies: r });
  } finally {
    n.fill(0);
  }
}
class $b extends Error {
  constructor() {
    super("passkey copy authentication failed"), this.name = "CopyDecryptAuthError";
  }
}
async function ZA(e, t) {
  const n = j(e.prf_salt);
  if (t.prfSalt && J(t.prfSalt) !== e.prf_salt)
    throw n.fill(0), new Error("passkey PRF salt does not match copy");
  const r = j(e.nonce), i = j(e.wrapped), o = await Bb(t.prfOutput, n);
  try {
    return await Ss(o, r, i);
  } catch (a) {
    throw typeof a == "object" && a !== null && a.name === "OperationError" ? new $b() : a;
  } finally {
    o.fill(0), n.fill(0);
  }
}
function el(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  if (t.kind !== "passkey" || typeof t.prf_salt != "string" || typeof t.nonce != "string" || typeof t.wrapped != "string")
    return !1;
  try {
    return !(j(t.prf_salt).length !== Vn || j(t.nonce).length !== Ln || j(t.wrapped).length !== _e + 16 || t.credential_id !== void 0 && t.credential_id !== null && t.credential_id !== "" && (typeof t.credential_id != "string" || j(t.credential_id).length === 0));
  } catch {
    return !1;
  }
}
function YA(e) {
  if (!el(e)) return !1;
  const t = e;
  return !(t.credential_id !== void 0 && (typeof t.credential_id != "string" || t.credential_id.length === 0));
}
function XA(e, t) {
  if (e.length <= 1) return !1;
  const n = e[t];
  if (!el(n)) return !0;
  const r = j(n.prf_salt), i = [j(n.nonce)], o = typeof n.credential_id == "string" && n.credential_id.length > 0, a = o ? [j(n.credential_id)] : [];
  for (let s = 0; s < e.length; s++) {
    if (s === t) continue;
    const c = e[s];
    if (!YA(c)) return !0;
    const d = j(c.prf_salt);
    if (!te(d, r)) return !0;
    const l = j(c.nonce);
    if (i.some((u) => te(u, l))) return !0;
    if (i.push(l), c.credential_id !== void 0) {
      const u = j(c.credential_id);
      if (a.some((f) => te(f, u))) return !0;
      a.push(u);
    } else
      return !0;
  }
  return !o;
}
function xy(e, t) {
  if (!(typeof e.credential_id != "string" || e.credential_id.length === 0 || !t.credentialId && t.credentialIdBytes === void 0))
    try {
      const n = j(e.credential_id), r = t.credentialIdBytes !== void 0 ? ge(t.credentialIdBytes, "credentialId") : j(t.credentialId);
      return n.length === 0 || r.length === 0 ? void 0 : te(r, n);
    } catch {
      return;
    }
}
async function Xf(e, t) {
  const n = De(e), r = [], i = [], o = [];
  for (const [d, l] of n.copies.entries())
    typeof l != "object" || l === null || l.kind !== "passkey" || (xy(l, t) === !0 ? r.push(d) : l.credential_id ? o.push(d) : i.push(d));
  let a = !1, s = null, c = !1;
  for (const d of [...r, ...i, ...o]) {
    const l = n.copies[d];
    try {
      const u = await ZA(l, t);
      try {
        return we(u, _e, "VMK"), {
          vmk: u,
          copyIndex: d,
          ...typeof l.credential_id == "string" && l.credential_id.length > 0 ? { credentialId: l.credential_id } : {},
          otherCopyCorrupt: XA(n.copies, d)
        };
      } catch (f) {
        throw u.fill(0), f;
      }
    } catch (u) {
      if (u instanceof $b && el(l)) {
        a = !0;
        const f = xy(l, t);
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
async function $n(e, t) {
  return (await Xf(e, t)).vmk;
}
function Kb(e, t) {
  const n = ge(e, "passkey probe salt");
  let r;
  try {
    we(n, Vn, "passkey probe salt");
    const i = Ne(UA), o = new Uint8Array(i.length + n.length);
    let a;
    try {
      o.set(i, 0), o.set(n, i.length), a = se(o);
    } finally {
      o.fill(0);
    }
    if (t !== void 0 && (r = ge(t, "VMK PRF salt"), we(r, Vn, "VMK PRF salt"), te(n, r) || te(a, r)))
      throw a.fill(0), new Error("passkey probe salt collides with VMK PRF salt");
    return a;
  } finally {
    n.fill(0), r?.fill(0);
  }
}
function JA(e, t, n) {
  const r = typeof e == "string" ? j(e) : ge(e, "credentialId"), i = ge(t, "evalProbe"), o = ge(n, "prfProbeOut"), a = Ne(LA);
  let s;
  try {
    if (r.length === 0 || r.length > 4294967295)
      throw new Error("credentialId must be non-empty");
    if (we(i, Vn, "evalProbe"), o.length === 0)
      throw new Error("prfProbeOut must be non-empty");
    s = new Uint8Array(a.length + 4 + r.length + i.length + o.length);
    let c = 0;
    return s.set(a, c), c += a.length, new DataView(s.buffer, s.byteOffset + c, 4).setUint32(0, r.length, !1), c += 4, s.set(r, c), c += r.length, s.set(i, c), c += i.length, s.set(o, c), G(se(s));
  } finally {
    s?.fill(0), o.fill(0), i.fill(0);
  }
}
function QA(e, t, n, r) {
  try {
    if (typeof e != "string" || !/^[0-9a-f]{64}$/.test(e))
      return !1;
    const i = JA(t, n, r);
    return te(We(i), We(e));
  } finally {
    r instanceof Uint8Array && r.fill(0);
  }
}
function Xr(e) {
  const t = [];
  for (const n of De(e).copies)
    el(n) && t.push({
      prfSalt: j(n.prf_salt),
      ...typeof n.credential_id == "string" && n.credential_id.length > 0 ? { credentialId: n.credential_id } : {}
    });
  return t;
}
function Hb(e) {
  const t = { ...De(e) };
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return G(se(Ne(Qa(t))));
}
async function Ub(e, t) {
  if (typeof t != "string" || !/^[0-9a-f]{64}$/.test(t))
    throw new Error("rootSha256 must be 64 lowercase hex characters");
  const n = ge(e, "VMK");
  try {
    we(n, _e, "VMK");
    const r = await crypto.subtle.importKey("raw", it(n), "HKDF", !1, ["deriveKey"]), i = await crypto.subtle.deriveKey(
      {
        name: "HKDF",
        hash: "SHA-256",
        salt: new Uint8Array(0),
        info: Ne(NA)
      },
      r,
      { name: "HMAC", hash: "SHA-256", length: 256 },
      !1,
      ["sign"]
    ), o = await crypto.subtle.sign("HMAC", i, it(Ne(MA + t)));
    return new Uint8Array(o);
  } finally {
    n.fill(0);
  }
}
async function eE(e, t) {
  const n = Hb(t);
  let r;
  try {
    return r = await Ub(e, n), { rootSha256: n, rootUnlockProof: G(r) };
  } finally {
    r?.fill(0);
  }
}
async function tE(e, t) {
  const n = Hb(t);
  let r;
  try {
    return r = await Ub(e, n), { rootSha256: n, rollbackClearCommitment: G(se(r)) };
  } finally {
    r?.fill(0);
  }
}
function ns(e, t) {
  const n = De(e);
  return JSON.stringify({
    ...n,
    rp_id: t.rpId,
    vault_user_handle: t.vaultUserHandle
  });
}
function Jf(e) {
  const t = De(e);
  return delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, JSON.stringify(t);
}
function Qf(e) {
  if (e.kind === "hd-seed") {
    if (e.publicKey !== void 0 || e.curve !== void 0 || !e.hd) throw new Error("invalid protected HD context");
    return Zi(e.hd);
  }
  if (e.hd !== void 0) throw new Error("protected HD table requires HD metadata");
  if (!e.kind) {
    if (e.curve !== void 0) throw new Error("protected record curve requires keypair metadata");
    return;
  }
  const t = vr(e.curve);
  if (e.kind === "static") {
    if (e.curve !== void 0) throw new Error("static protected records cannot carry a curve");
    return { kind: "static" };
  }
  if (e.kind === "keypair") {
    if (typeof e.publicKey != "string" || e.publicKey.length === 0)
      throw new Error("keypair protected record requires a public key");
    return t === "ed25519" && rp(e.publicKey), {
      kind: "keypair",
      public_key: e.publicKey.toLowerCase(),
      ...t === "ed25519" ? { curve: t } : {}
    };
  }
  throw new Error("unsupported protected record kind");
}
function nE(e) {
  if (e === void 0) return;
  if (typeof e != "object" || e === null)
    throw new Error("protected record metadata is invalid");
  const t = e;
  if (t.kind === "hd-seed") return Zi(t);
  if (t.curve !== void 0 && t.curve !== "ed25519")
    throw new Error("protected record metadata curve is invalid");
  if (t.kind === "static") {
    if (t.curve !== void 0) throw new Error("static protected records cannot carry a curve");
    return { kind: "static" };
  }
  if (t.kind === "keypair")
    return Qf({ kind: "keypair", publicKey: t.public_key, curve: t.curve });
  throw new Error("protected record metadata kind is invalid");
}
function xn(e, t) {
  return t?.kind === "hd-seed" ? { name: e, kind: "hd-seed", hd: Zi(t) } : {
    name: e,
    ...t ? { kind: t.kind } : {},
    ...t?.public_key ? { publicKey: t.public_key } : {},
    ...t?.curve ? { curve: t.curve } : {}
  };
}
function tl(e) {
  return Ne(
    Qa({
      domain: "avault:protected-record:aad:v2",
      name: e.kind === "keypair" || e.kind === "hd-seed" ? Jr(e.name) : gr(e.name),
      scheme: e.scheme ?? Ya,
      version: e.version ?? Xd,
      record: Qf(e) ?? null
    })
  );
}
async function $i(e, t, n) {
  const r = ge(t, "VMK"), i = gn(_e);
  let o;
  try {
    we(r, _e, "VMK"), o = ge(e, "value");
    const a = tl(n), s = gn(Ln), c = await es(i, s, o, a), d = gn(Ln), l = await es(r, d, i, a);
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
async function ep(e, t, n) {
  const r = ge(t, "VMK");
  try {
    we(r, _e, "VMK");
    const i = await Ss(
      r,
      j(e.dek_nonce),
      j(e.wrapped_dek),
      tl(n)
    );
    try {
      return we(i, _e, "DEK"), i;
    } catch (o) {
      throw i.fill(0), o;
    }
  } finally {
    r.fill(0);
  }
}
async function rE(e, t, n, r) {
  let i, o, a;
  try {
    i = ge(t, "old VMK"), o = ge(n, "new VMK"), we(i, _e, "old VMK"), we(o, _e, "new VMK");
    const s = j(e.dek_nonce);
    we(s, Ln, "DEK nonce");
    const c = j(e.wrapped_dek);
    we(c, _e + 16, "wrapped DEK");
    const d = tl(r);
    a = await Ss(i, s, c, d), we(a, _e, "DEK");
    let l = gn(Ln);
    if (te(l, s) && (l = gn(Ln)), te(l, s))
      throw new Error("fresh DEK nonce collided with previous nonce");
    const u = await es(o, l, a, d);
    return {
      dek_nonce: J(l),
      wrapped_dek: J(u)
    };
  } finally {
    a?.fill(0), i?.fill(0), o?.fill(0);
  }
}
async function Zt(e, t, n) {
  const r = await ep(e, t, n);
  try {
    return await Ss(
      r,
      j(e.nonce),
      j(e.ciphertext),
      tl(n)
    );
  } finally {
    r.fill(0);
  }
}
function Ki(e, t, n) {
  const r = De(t);
  if ("dek_nonce" in r || "wrapped_dek" in r)
    throw new Error("vmk wrap_meta must not already carry a wrapped DEK");
  if ("scheme" in r && r.scheme !== Ya)
    throw new Error("protected wrap_meta has unsupported scheme");
  const i = n ? Qf(n) : void 0;
  return {
    ciphertext: e.ciphertext,
    nonce: e.nonce,
    wrap_meta: JSON.stringify({
      ...r,
      scheme: Ya,
      ...i ? { record_meta: i } : {},
      dek_nonce: e.dek_nonce,
      wrapped_dek: e.wrapped_dek
    })
  };
}
function Ct(e) {
  const t = $A(e.wrap_meta), n = De(t ? sd(e.wrap_meta) : e.wrap_meta);
  if (n.record_meta?.kind === "hd-seed") {
    const c = t ? n : sd(e.wrap_meta);
    BA(e, c);
  }
  const { dek_nonce: r, wrapped_dek: i, record_meta: o, ...a } = n;
  if (typeof r != "string" || typeof i != "string")
    throw new Error("protected record wrap_meta is missing the wrapped DEK");
  const s = nE(o);
  return {
    sealed: { ciphertext: e.ciphertext, nonce: e.nonce, dek_nonce: r, wrapped_dek: i },
    vmkWrapMeta: JSON.stringify(a),
    ...s ? { recordMetadata: s } : {}
  };
}
function Lb(e) {
  const t = { ...De(e) };
  return delete t.root_meta, delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, delete t.scheme, Ne(Qa({ domain: jA, vault: t }));
}
async function No(e, t, n, r) {
  const i = (r?.forbiddenNonces ?? []).map((s) => ge(s, "forbidden root_meta nonce"));
  let o = gn(Ln);
  for (let s = 0; s < 8 && i.some((c) => te(c, o)); s++)
    o = gn(Ln);
  if (i.some((s) => te(s, o)))
    throw new Error("fresh root_meta nonce collided with forbidden nonce");
  const a = Ne(JSON.stringify(t));
  try {
    const s = await es(e, o, a, Lb(n));
    return { v: 1, nonce: J(o), ciphertext: J(s) };
  } finally {
    a.fill(0);
  }
}
async function Wn(e, t) {
  const n = De(e).root_meta;
  if (!n) return null;
  if (n.v !== 1 || typeof n.nonce != "string" || typeof n.ciphertext != "string")
    throw new Error("invalid protected root metadata");
  const r = await Ss(t, j(n.nonce), j(n.ciphertext), Lb(e));
  try {
    const i = JSON.parse(WA.decode(r));
    if (typeof i != "object" || i === null) throw new Error("invalid protected root metadata");
    return i;
  } finally {
    r.fill(0);
  }
}
function Mo(e, t) {
  const n = De(e);
  return JSON.stringify({ ...n, root_meta: t });
}
function zb() {
  return new d2({
    kem: new b2(),
    kdf: new l2(),
    aead: new V1()
  });
}
function tp(e) {
  return j(typeof e == "string" ? e : e.public_key);
}
async function Nb(e) {
  const t = await crypto.subtle.digest("SHA-256", it(e));
  return G(new Uint8Array(t));
}
async function iE(e) {
  return Nb(tp(e));
}
function oE(e) {
  if (!e.fingerprint)
    throw new Error("protected DEK release requires a pinned avault public key fingerprint");
  return e;
}
async function aE(e) {
  const t = oE(e), n = tp(t);
  if (we(n, _e, "avault public key"), await Nb(n) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  return t;
}
async function sE(e, t, n) {
  const r = zb(), i = tp(t);
  if (we(i, _e, "avault public key"), typeof t != "string" && t.fingerprint && await iE(t) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  const o = await r.kem.deserializePublicKey(i), a = typeof e == "string" ? Ne(e) : ge(e, "plaintext");
  try {
    const s = await r.seal(
      { recipientPublicKey: o, info: Ne(Rb) },
      a,
      Fb(n)
    );
    return {
      scheme: zo,
      enc: J(new Uint8Array(s.enc)),
      ct: J(new Uint8Array(s.ct))
    };
  } finally {
    a.fill(0);
  }
}
async function Mb() {
  const e = zb(), t = await e.kem.generateKeyPair();
  let n = t.privateKey;
  const r = new Uint8Array(await e.kem.serializePublicKey(t.publicKey));
  we(r, _e, "standard upgrade public key");
  const i = J(r), o = G(new Uint8Array(await crypto.subtle.digest("SHA-256", it(r)))), a = async (s, c) => {
    if (!n)
      throw new Error("standard upgrade keypair has been destroyed");
    if (s.scheme !== zo)
      throw new Error("unsupported blind-box scheme");
    const d = j(s.enc), l = j(s.ct), u = await e.open(
      {
        recipientKey: n,
        enc: it(d),
        info: Ne(Rb)
      },
      it(l),
      it(Fb(c))
    );
    return new Uint8Array(u);
  };
  return {
    publicKeyB64: i,
    publicKeySha256: o,
    async openRaw(s, c, d) {
      const l = await yE(c, d, r);
      return a(s, l);
    },
    async openKeypairRaw(s, c, d, l, u) {
      const f = await gE(
        c,
        d,
        l,
        u,
        r
      );
      return a(s, f);
    },
    async openHdSeedRaw(s, c, d, l) {
      const u = await bE(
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
function Jr(e) {
  if (typeof e != "string" || !DA.test(e))
    throw new Error("vault secret name must match ^[A-Za-z_][A-Za-z0-9_]*$");
  return e;
}
function gr(e) {
  if (typeof e != "string" || !FA.test(e))
    throw new Error("vault record name must match ^[A-Za-z_][A-Za-z0-9_]*(\\.[a-z][a-z0-9_]{0,63})?$");
  return e;
}
function dn(e, t) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error(`${t} is required`);
  return e;
}
function np(e) {
  const t = typeof e == "string" ? qt(e) : ge(e, "digest");
  return we(t, _e, "digest"), t;
}
function cE(e) {
  const t = typeof e == "string" ? qt(e) : ge(e, "private key");
  try {
    if (we(t, _e, "private key"), !Se.utils.isValidSecretKey(t))
      throw new Error("invalid secp256k1 private key");
    return t;
  } catch (n) {
    throw t.fill(0), n;
  }
}
function Qr(e, t) {
  return typeof e == "string" ? qt(e) : ge(e, t);
}
function qr(e) {
  const t = Qr(e, "operation hash");
  return we(t, _e, "operation hash"), t;
}
function dd(e, t) {
  if (typeof e == "number" && (!Number.isSafeInteger(e) || e < 0))
    throw new Error(`${t} out of bounds`);
  const n = typeof e == "bigint" ? e : BigInt(e);
  if (n < 0n || n > 0xffffffffffffffffn)
    throw new Error(`${t} out of bounds`);
  return n;
}
function Db(e, t) {
  const n = dd(e, t), r = new Uint8Array(8);
  return new DataView(r.buffer).setBigUint64(0, n, !1), r;
}
function dE(e) {
  return Db(e, "approval expiry");
}
function Sy(e) {
  const t = ge(e.nonce, "approval nonce");
  if (t.length < 16 || t.length > 128)
    throw new Error("approval nonce must be 16..128 bytes");
  return { approvalNonce: t, approvalExpiresAtUnix: dd(e.expiresAtUnix, "approval expiry") };
}
function Ft(e, t) {
  const n = ge(t);
  if (n.length > 4294967295)
    throw new Error("blind-box AAD field is too large");
  e.push(n.length >>> 24 & 255, n.length >>> 16 & 255, n.length >>> 8 & 255, n.length & 255), e.push(...n);
}
function lE(e) {
  switch (e.purpose) {
    case "seal":
      return uE(e.name);
    case "standard-reveal":
      return {
        purpose: "standard-reveal",
        name: gr(e.name),
        requestId: dn(e.requestId, "request id"),
        operationHash: qr(e.operationHash)
      };
    case "standard-upgrade-keypair":
      return {
        purpose: "standard-upgrade-keypair",
        name: Jr(e.name),
        requestId: dn(e.requestId, "request id"),
        curve: vr(e.curve),
        operationHash: qr(e.operationHash)
      };
    case "standard-upgrade-hd-seed":
      return {
        purpose: "standard-upgrade-hd-seed",
        name: Jr(e.name),
        requestId: dn(e.requestId, "request id"),
        operationHash: qr(e.operationHash)
      };
    case "agent-deliver": {
      const t = Sy({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-deliver",
        name: gr(e.name),
        grantId: dn(e.grantId, "grant id"),
        ttlSecs: dd(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: qr(e.operationHash)
      };
    }
    case "agent-sign": {
      Zf(e.signScheme);
      const t = Sy({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-sign",
        name: Jr(e.name),
        grantId: dn(e.grantId, "grant id"),
        signScheme: e.signScheme,
        digest: np(e.digest),
        ttlSecs: dd(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: qr(e.operationHash)
      };
    }
    default:
      throw new Error("unsupported blind-box context purpose");
  }
}
function uE(e) {
  return { purpose: "seal", name: gr(e) };
}
async function fE(e) {
  const t = qr(e.operationHash), n = await pE(e.name, e.ttlSecs);
  if (G(t) !== G(n))
    throw new Error("operation hash does not match release operation fields");
}
async function nl(e) {
  const t = [];
  for (const n of e)
    Ft(t, typeof n == "string" ? Ne(n) : ge(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new Uint8Array(t)));
}
async function pE(e, t) {
  return nl(["agent-deliver", gr(e), Db(t, "ttl seconds")]);
}
async function hE(e, t, n) {
  const r = typeof n == "string" ? j(n) : ge(n, "recipient public key");
  return we(r, _e, "recipient public key"), nl([
    "standard-reveal",
    dn(e, "request id"),
    gr(t),
    r
  ]);
}
async function yE(e, t, n) {
  const r = gr(t), i = dn(e, "request id");
  return {
    purpose: "standard-reveal",
    name: r,
    requestId: i,
    operationHash: await hE(
      i,
      r,
      n
    )
  };
}
async function wE(e, t, n, r, i) {
  const o = vr(n), a = Qr(r, "expected public key");
  we(a, o === "ed25519" ? 32 : 33, "expected public key");
  const s = typeof i == "string" ? j(i) : ge(i, "recipient public key");
  return we(s, _e, "recipient public key"), nl([
    "standard-upgrade-keypair",
    dn(e, "request id"),
    Jr(t),
    o,
    a,
    s
  ]);
}
async function gE(e, t, n, r, i) {
  const o = Jr(t), a = dn(e, "request id"), s = vr(n);
  return {
    purpose: "standard-upgrade-keypair",
    name: o,
    requestId: a,
    curve: s,
    operationHash: await wE(
      a,
      o,
      s,
      r,
      i
    )
  };
}
async function mE(e, t, n, r) {
  const i = Qr(n.evm, "expected account0 evm public key"), o = Qr(n.bitcoin, "expected account0 bitcoin public key"), a = Qr(n.solana, "expected account0 solana public key");
  we(i, 33, "expected account0 evm public key"), we(o, 33, "expected account0 bitcoin public key"), we(a, 32, "expected account0 solana public key");
  const s = typeof r == "string" ? j(r) : ge(r, "recipient public key");
  return we(s, _e, "recipient public key"), nl([
    "standard-upgrade-hd-seed",
    dn(e, "request id"),
    Jr(t),
    "hd-seed",
    i,
    o,
    a,
    s
  ]);
}
async function bE(e, t, n, r) {
  const i = Jr(t), o = dn(e, "request id");
  return {
    purpose: "standard-upgrade-hd-seed",
    name: i,
    requestId: o,
    operationHash: await mE(
      o,
      i,
      n,
      r
    )
  };
}
function Fb(e) {
  const t = lE(e), n = t.purpose === "agent-deliver" || t.purpose === "agent-sign" ? t : null, r = t.purpose === "standard-reveal" || t.purpose === "standard-upgrade-keypair" || t.purpose === "standard-upgrade-hd-seed" ? t : null, i = new Uint8Array(), o = [...Ne(KA)];
  return Ft(o, Ne(t.purpose)), Ft(o, Ne(t.name)), Ft(o, Ne(Ya)), Ft(o, new Uint8Array([Xd])), Ft(o, n ? Ne(n.grantId) : r ? Ne(r.requestId) : i), Ft(o, i), Ft(
    o,
    t.purpose === "agent-sign" ? Ne(t.signScheme) : t.purpose === "standard-upgrade-keypair" ? Ne(t.curve) : t.purpose === "standard-upgrade-hd-seed" ? Ne("hd-seed") : i
  ), Ft(o, t.purpose === "agent-sign" ? np(t.digest) : i), Ft(o, n ? ge(n.approvalNonce, "approval nonce") : i), Ft(o, n ? dE(n.approvalExpiresAtUnix) : i), Ft(
    o,
    n ? qr(n.operationHash) : r ? qr(r.operationHash) : i
  ), new Uint8Array(o);
}
async function vE(e, t, n, r, i) {
  if (r.kind !== void 0 && r.kind !== "static")
    throw new Error("protected DEK release requires a static protected record");
  if (gr(r.name) !== gr(i.name))
    throw new Error("protected DEK release context name does not match record name");
  await fE(i);
  const o = await aE(n), a = await ep(e, t, r);
  try {
    return await sE(a, o, i);
  } finally {
    a.fill(0);
  }
}
function kE(e = "secp256k1") {
  if (vr(e) === "ed25519") {
    const n = Pt.utils.randomSecretKey();
    try {
      return { privateKey: n, publicKey: G(Pt.getPublicKey(n)) };
    } catch (r) {
      throw n.fill(0), r;
    }
  }
  const t = Se.utils.randomSecretKey();
  return { privateKey: t, publicKey: G(Se.getPublicKey(t, !0)) };
}
function _y(e) {
  return qt(e.toString(16).padStart(_e * 2, "0"));
}
function rs(e, t, n, r = {}) {
  if (Zf(n), !r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((a) => a !== "schnorrAuxRand"))
    throw new Error("unsupported signing option; script trees are not supported");
  const i = cE(e);
  let o;
  try {
    const a = np(t);
    if (n === Jd) {
      const s = Se.sign(a, i, { prehash: !1, lowS: !0, format: "recovered" });
      return {
        scheme: n,
        signature: G(s.slice(1)),
        recovery_id: s[0] ?? null
      };
    }
    if (n === cd)
      return {
        scheme: n,
        signature: G(Se.sign(a, i, { prehash: !1, lowS: !0, format: "der" })),
        recovery_id: null
      };
    if (n === qf) {
      o = r.schnorrAuxRand !== void 0 ? Qr(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(_e)), we(o, _e, "schnorr aux randomness");
      const s = Dr.sign(a, i, o);
      if (!Dr.verify(s, a, Dr.getPublicKey(i))) throw new Error("signing self-verification failed");
      return { scheme: n, signature: G(s), recovery_id: null };
    }
    if (n === Ja) {
      const s = Se.getPublicKey(i, !0), c = ip(s.slice(1));
      let d = BigInt(`0x${G(i)}`);
      s[0] === 3 && (d = Sa - d);
      const l = BigInt(`0x${G(Dr.utils.taggedHash("TapTweak", s.slice(1)))}`);
      if (l >= Sa) throw new Error("invalid taproot tweak");
      let u = (d + l) % Sa;
      if (u === 0n) throw new Error("invalid taproot signing key");
      let f = _y(u);
      try {
        c.toBytes(!0)[0] === 3 && (u = Sa - u, f.fill(0), f = _y(u)), o = r.schnorrAuxRand !== void 0 ? Qr(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(_e)), we(o, _e, "schnorr aux randomness");
        const p = Dr.sign(a, f, o);
        if (!Dr.verify(p, a, c.toBytes(!0).slice(1))) throw new Error("Taproot signing self-verification failed");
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
async function xE(e, t, n, r, i, o = {}) {
  if (n.kind !== "keypair" || !n.publicKey)
    throw new Error("protected signing requires a keypair protected record");
  if (Zf(i), vr(n.curve) !== "secp256k1") throw new Error("digest signing requires a secp256k1 protected record");
  const a = await Zt(e, t, n);
  try {
    if (G(Se.getPublicKey(a, !0)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return rs(a, r, i, o);
  } finally {
    a.fill(0);
  }
}
function ld(e, t) {
  const n = Of(t), r = Qr(e, "Ed25519 seed");
  try {
    we(r, _e, "Ed25519 seed");
    const i = Pt.sign(n, r);
    if (!Pt.verify(i, n, Pt.getPublicKey(r), { zip215: !1 }))
      throw new Error("Ed25519 signing self-verification failed");
    return { scheme: Xa, signature: G(i), recovery_id: null };
  } finally {
    r.fill(0);
  }
}
function rp(e) {
  if (!/^[0-9a-fA-F]{64}$/.test(e)) throw new Error("expected a 32-byte Ed25519 public key");
  const t = qt(e);
  if (!Pt.utils.isValidPublicKey(t, !1)) throw new Error("invalid Ed25519 public key");
  return t;
}
async function SE(e, t, n, r) {
  if (n.kind !== "keypair" || n.curve !== "ed25519" || !n.publicKey)
    throw new Error("exact-message signing requires an Ed25519 keypair protected record");
  const i = Of(r);
  if (i.length === 0) throw new Error("protected Ed25519 message must not be empty");
  rp(n.publicKey);
  const o = await Zt(e, t, n);
  try {
    if (we(o, _e, "Ed25519 seed"), G(Pt.getPublicKey(o)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return ld(o, i);
  } finally {
    o.fill(0);
  }
}
function ud(e) {
  return qb(rp(e));
}
function jb(e) {
  const t = e.rootMetadata?.daemon?.verificationKeys?.find(
    (n) => n.alg === "ed25519" && n.keyId === e.keyId
  );
  if (!t)
    throw new Error("daemon verification key is not pinned");
  return Pt.verify(ky(e.signature), Ne(e.message), ky(t.publicKey));
}
function Vb(e) {
  const t = qt(e.trim());
  if (t.length === 33 && (t[0] === 2 || t[0] === 3) && Se.utils.isValidPublicKey(t))
    return t;
  if (t.length === 65 && t[0] === 4 && Se.utils.isValidPublicKey(t))
    return Se.Point.fromBytes(t).toBytes(!0);
  throw new Error("expected a valid secp256k1 public key");
}
const _E = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", AE = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", EE = 1, IE = 734539939, Sa = BigInt("0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141");
function PE(e) {
  return Cf(se(e));
}
function Wb(e) {
  const t = se(se(e)).slice(0, 4), n = new Uint8Array(e.length + t.length);
  return n.set(e), n.set(t, e.length), qb(n);
}
function qb(e) {
  let t = BigInt(`0x${G(e)}`), n = "";
  for (; t > 0n; ) {
    const i = Number(t % 58n);
    t /= 58n, n = _E[i] + n;
  }
  let r = 0;
  for (const i of e) {
    if (i !== 0) break;
    r += 1;
  }
  return "1".repeat(r) + n;
}
function TE(e) {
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
function CE(e) {
  return [...e].map((t) => t.charCodeAt(0) >>> 5).concat([0], [...e].map((t) => t.charCodeAt(0) & 31));
}
function OE(e, t, n) {
  const r = CE(e).concat(t), i = TE(r.concat([0, 0, 0, 0, 0, 0])) ^ n;
  return [0, 1, 2, 3, 4, 5].map((o) => i >>> 5 * (5 - o) & 31);
}
function RE(e, t, n) {
  let r = 0, i = 0;
  const o = [], a = (1 << n) - 1;
  for (const s of e)
    for (r = r << t | s, i += t; i >= n; )
      i -= n, o.push(r >>> i & a);
  return i && o.push(r << n - i & a), o;
}
function Ou(e, t, n) {
  const r = t === 0 ? EE : IE, i = [t].concat(RE(n, 8, 5));
  return `${e}1${i.concat(OE(e, i, r)).map((o) => AE[o]).join("")}`;
}
function Gb(e) {
  const t = e.toLowerCase(), n = G(Xc(Ne(t)));
  return [...t].map((r, i) => /[a-f]/.test(r) && Number.parseInt(n[i], 16) >= 8 ? r.toUpperCase() : r).join("");
}
function ip(e) {
  const t = BigInt(`0x${G(Dr.utils.taggedHash("TapTweak", e))}`);
  if (t >= Sa) throw new Error("invalid taproot tweak");
  const n = Se.Point.fromBytes(new Uint8Array([2, ...e])), r = t === 0n ? n : n.add(Se.Point.BASE.multiply(t));
  if (r.equals(Se.Point.ZERO)) throw new Error("invalid taproot output key");
  return r;
}
function Zb(e) {
  return ip(Vb(e).slice(1)).toBytes(!0).slice(1);
}
function ei(e) {
  const t = Vb(e), n = Se.Point.fromBytes(t), r = n.toBytes(!1).slice(1), i = Xc(r), o = PE(t), a = new Uint8Array(21);
  a[0] = 0, a.set(o, 1);
  const s = n.toBytes(!1).slice(1, 33), c = ip(s);
  return {
    eth: `0x${Gb(G(i.slice(-20)))}`,
    btc_legacy: Wb(a),
    btc_segwit: Ou("bc", 0, o),
    btc_taproot: Ou("bc", 1, c.toBytes(!1).slice(1, 33))
  };
}
const op = {
  windowSeconds: 600,
  strictApprovals: !1,
  parentValueSealAllowed: !0
};
let Ru = { ...op };
function BE(e) {
  return e === 300 || e === 600 || e === 1800 ? e : op.windowSeconds;
}
function $E(e, t) {
  if (e === 300 || e === 600 || e === 1800) return e;
  throw new y("invalid_payload", `${t}.windowSeconds must be 300, 600, or 1800`);
}
function ap(e, t = "policy") {
  if (typeof e != "object" || e === null) throw new y("invalid_payload", `${t} must be an object`);
  const n = e;
  if (typeof n.strictApprovals != "boolean") throw new y("invalid_payload", `${t}.strictApprovals must be a boolean`);
  if (typeof n.parentValueSealAllowed != "boolean")
    throw new y("invalid_payload", `${t}.parentValueSealAllowed must be a boolean`);
  return {
    windowSeconds: $E(n.windowSeconds, t),
    strictApprovals: n.strictApprovals,
    parentValueSealAllowed: n.parentValueSealAllowed
  };
}
function KE(e) {
  if (typeof e != "object" || e === null) return { ...op };
  const t = e;
  return {
    windowSeconds: BE(t.windowSeconds),
    strictApprovals: t.strictApprovals === !0,
    parentValueSealAllowed: t.parentValueSealAllowed !== !1
  };
}
function sp(e) {
  return Ru = KE(e), Ru;
}
function ht() {
  return { ...Ru };
}
const HE = "avibe-vault-lock:v1:", Z = {
  vmk: null,
  wrapMeta: null,
  freshSetup: !1,
  scopeId: null
};
let fr = null, Do = null, Hi = null, is = null, Bu = null, mr = 0;
const fd = /* @__PURE__ */ new Set(), $a = /* @__PURE__ */ new Set();
let go = 0, Yb = null;
const $u = /* @__PURE__ */ new Set();
function rl(e) {
  return $u.add(e), () => {
    $u.delete(e);
  };
}
function Xb(e) {
  for (const t of $u)
    try {
      t(e);
    } catch {
    }
}
function UE(e) {
  Yb = e;
}
function Ay() {
  return Z.vmk ? "unlocked" : Z.wrapMeta ? "locked" : "needs-setup";
}
function Jb(e) {
  Yb?.({
    state: Ay(),
    ...fr !== null && Ay() === "unlocked" ? { expiresAt: fr } : {},
    reason: e
  });
}
function cp() {
  Hi !== null && (clearTimeout(Hi), Hi = null);
}
function Fo() {
  is?.close(), is = null, Bu = null;
}
function LE(e) {
  const t = { scopeId: e };
  $a.add(t), il(e);
  let n = !1;
  return () => {
    n || (n = !0, $a.delete(t), !Z.vmk && Rt.size === 0 && $a.size === 0 && Fo());
  };
}
function Qb(e) {
  const t = new TextEncoder().encode(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return btoa(n).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function zE(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619) >>> 0;
  return t.toString(16).padStart(8, "0");
}
function dp(e) {
  const t = De(e);
  return typeof t.vault_user_handle == "string" && t.vault_user_handle.length > 0 ? Qb(t.vault_user_handle) : `wrap-${zE(e)}`;
}
function NE(e) {
  return Qb(e);
}
function il(e) {
  if (typeof window > "u" || typeof BroadcastChannel > "u" || !e) {
    Fo();
    return;
  }
  const t = `${HE}${e}`;
  Bu !== t && (Fo(), Bu = t, is = new BroadcastChannel(t), is.onmessage = (n) => {
    const r = n.data;
    r?.type === "lock" && r.scopeId === e && Ut({ broadcast: !1, reason: "manual-lock" });
  });
}
function ME() {
  Z.scopeId && (il(Z.scopeId), is?.postMessage({ type: "lock", scopeId: Z.scopeId }));
}
function Rn() {
  return new Error("vault-operation-aborted");
}
function e0(e = {}) {
  mr += 1;
  for (const t of fd)
    t.abort(Rn());
  fd.clear();
  for (const [t, n] of Rt)
    e.preserveAutoLockOperations && n.surviveAutoLock || (t.abort(Rn()), Rt.delete(t));
}
function Et(e) {
  const t = { ...De(e) };
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return t;
}
function Kn(e, t) {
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
function ai(e, t) {
  return Kn(Et(e), Et(t));
}
function Ao(e) {
  return os(), !Z.vmk || !Z.wrapMeta ? !1 : ai(Z.wrapMeta, e);
}
const Rt = /* @__PURE__ */ new Map();
function t0(e) {
  if (Rt.size === 0) return;
  const t = Et(e);
  for (const [n, r] of Rt)
    Kn(r.root, t) || n.abort(Rn());
}
function oa(e, t = {}) {
  os();
  const n = Et(e);
  if (Z.wrapMeta && !Kn(Et(Z.wrapMeta), n) || (en(e), !Z.wrapMeta || !Kn(Et(Z.wrapMeta), n))) throw Rn();
  for (const d of Rt.keys()) d.abort(Rn());
  Rt.clear();
  const r = ++go, i = mr, o = t.surviveAutoLock === !0, a = o ? Ey() : Ku(), s = Ey(), c = new AbortController();
  return Rt.set(c, { root: n, surviveAutoLock: o }), il(Z.scopeId), {
    freshSetup: a,
    signal: c.signal,
    assertCurrent: () => {
      if (os(), c.signal.aborted || r !== go || !o && i !== mr || !o && a !== Ku() || !Z.wrapMeta || !Kn(Et(Z.wrapMeta), n)) throw Rn();
    },
    lockIfCurrent: (d = {}) => c.signal.aborted || r !== go ? !1 : n0(i, n, d),
    release: (d = {}) => {
      const l = !d.completed && !c.signal.aborted && r === go && s && !Z.vmk && Z.freshSetup && Z.wrapMeta !== null && Kn(Et(Z.wrapMeta), n);
      Rt.delete(c), c.abort(Rn()), l && r0(), !Z.vmk && Rt.size === 0 && $a.size === 0 && Fo();
    }
  };
}
function n0(e, t, n = {}) {
  return e !== mr || !Z.vmk || !Z.wrapMeta || !Kn(Et(Z.wrapMeta), t) ? !1 : (Ut(n), !0);
}
function r0() {
  Z.wrapMeta = null, Z.freshSetup = !1, Z.scopeId = null;
}
function DE(e = {}) {
  Z.vmk?.fill(0), Z.vmk = null, fr = null, Do = null, cp(), !e.preserveLockChannel && $a.size === 0 && Fo(), Z.freshSetup && !e.preserveFreshSetupRoot && r0();
}
function FE() {
  return fr !== null && Date.now() >= fr;
}
function os() {
  return Z.vmk && FE() ? (Ut({ broadcast: !1, reason: "auto-lock" }), !1) : Z.vmk !== null;
}
function i0(e) {
  const t = setTimeout(() => {
    Hi !== t || Do !== e || e.epoch !== mr || !Z.vmk || (Hi = null, Ut({ broadcast: !1, reason: "auto-lock" }));
  }, Math.max(0, e.expiresAt - Date.now()));
  Hi = t;
}
function o0(e, t = ht()) {
  if (!Z.vmk)
    throw new Error("vault VMK is not loaded");
  const n = t.windowSeconds * 1e3;
  return fr = Date.now() + n, Do = { epoch: mr, expiresAt: fr, pendingCommits: 0 }, cp(), i0(Do), Jb(e), fr;
}
function jE() {
  const e = Do;
  if (!Z.vmk || !e) return () => {
  };
  e.pendingCommits += 1, cp();
  let t = !1;
  return () => {
    if (!t && (t = !0, e.pendingCommits -= 1, !(Do !== e || e.epoch !== mr || !Z.vmk || e.pendingCommits !== 0 || Hi !== null))) {
      if (e.expiresAt <= Date.now()) {
        Ut({ broadcast: !1, reason: "auto-lock" });
        return;
      }
      i0(e);
    }
  };
}
function VE(e) {
  if (e instanceof y && e.retryable) return !0;
  const t = e instanceof Error ? e.message : String(e);
  return t === "operation-cancelled" || t === "operation-superseded" || t === "passkey-cancelled" || t === "vault-operation-aborted";
}
function WE(e) {
  if (e.signal.aborted || e.epoch !== mr || !Z.vmk)
    throw Rn();
}
async function Yi(e, t = {}) {
  if (!os() || !Z.vmk || !Z.wrapMeta)
    throw new Error("vault-locked");
  const n = Z.wrapMeta, r = t.expectedWrapMeta === void 0 ? void 0 : Et(t.expectedWrapMeta);
  if (r !== void 0 && !Kn(Et(n), r)) throw Rn();
  const i = new Uint8Array(Z.vmk), o = mr, a = go, s = new AbortController();
  fd.add(s), r !== void 0 && Rt.set(s, { root: r, surviveAutoLock: !1 });
  const c = {
    epoch: o,
    signal: s.signal,
    assertCurrent: () => WE(c)
  };
  let d = null;
  try {
    c.assertCurrent();
    const l = await e(i, n, c);
    return c.assertCurrent(), t.renewOnSuccess !== !1 && o0("renew"), c.assertCurrent(), t.beforeSuccess && (d = jE(), await t.beforeSuccess(), c.assertCurrent(), d(), d = null), l;
  } catch (l) {
    throw VE(l) || (r !== void 0 ? !s.signal.aborted && a === go && n0(o, r, { broadcast: !0, reason: "manual-lock" }) : Ut({ broadcast: !0, reason: "manual-lock" })), l;
  } finally {
    d?.(), fd.delete(s), Rt.delete(s), i.fill(0);
  }
}
function Ku() {
  return Z.vmk !== null && Z.freshSetup;
}
function Ey() {
  return Z.freshSetup && Z.wrapMeta !== null;
}
function a0(e) {
  e0(), Xb({ kind: "commit", wrapMeta: e.wrapMeta }), Z.vmk?.fill(0), Z.vmk = e.vmk, Z.wrapMeta = e.wrapMeta, Z.freshSetup = e.freshSetup, Z.scopeId = e.scopeId, il(e.scopeId);
  const t = { state: "unlocked", expiresAt: o0("unlock", e.policy) };
  if (e.onCommitted) {
    const n = oa(e.wrapMeta);
    try {
      e.onCommitted(n);
    } catch (r) {
      throw n.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), n.release(), r;
    }
  }
  return t;
}
function s0(e, t) {
  e.broadcast && ME();
  const n = e.reason === "auto-lock", r = n && Z.freshSetup && [...Rt.values()].some((i) => i.surviveAutoLock);
  return e0({ preserveAutoLockOperations: n }), Xb(t), DE({
    preserveFreshSetupRoot: r,
    preserveLockChannel: n && Rt.size > 0
  }), Jb(e.reason ?? "manual-lock"), { state: "locked" };
}
function Ut(e = {}) {
  return s0(e, { kind: e.reason === "unload" ? "unload" : "lock" });
}
function en(e) {
  os();
  const t = e ? Jf(e) : void 0;
  if (t && t0(t), Z.vmk)
    return {
      state: "unlocked",
      expiresAt: fr ?? void 0,
      ...Z.freshSetup ? { freshSetup: !0 } : {}
    };
  if (t) {
    const n = Z.wrapMeta !== null && Kn(Et(Z.wrapMeta), Et(t));
    Z.freshSetup && !n && (Z.freshSetup = !1), Z.wrapMeta = t, Z.scopeId = dp(t);
  }
  return Z.wrapMeta ? { state: "locked" } : { state: "needs-setup" };
}
function lp(e) {
  const t = Jf(e), n = dp(t), r = Z.wrapMeta !== null && Kn(Et(Z.wrapMeta), Et(t));
  return t0(t), Z.freshSetup && !r && (Z.freshSetup = !1), Z.vmk && !r && s0({ broadcast: !1, reason: "manual-lock" }, { kind: "root-switch", wrapMeta: t }), Z.wrapMeta = t, Z.scopeId = n, { wrapMeta: t, scopeId: n };
}
function qE() {
  Ut({ broadcast: !1, reason: "unload" }), Fo();
}
const sc = "Avibe Vault", Iy = "avibe-vault";
function Fi(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function Yt(e) {
  const t = new ArrayBuffer(e.byteLength);
  return new Uint8Array(t).set(e), t;
}
function c0() {
  return Yt(crypto.getRandomValues(new Uint8Array(32)));
}
function d0(e) {
  try {
    return j(e);
  } catch {
    return null;
  }
}
function ol(e, t) {
  if (e instanceof ArrayBuffer || ArrayBuffer.isView(e))
    return Yt(ia(e));
  if (typeof e == "string") {
    const n = d0(e);
    return Yt(n ?? new TextEncoder().encode(e));
  }
  if (Array.isArray(e))
    return Yt(Uint8Array.from(e));
  throw new Error("webauthn bytes are missing");
}
function Ul(e) {
  if (typeof e != "object" || e === null || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null)
    throw new Error("invalid webauthn creation options object");
  return e;
}
function GE(e) {
  if (typeof e != "string" || e.length === 0 || e.length > 88 || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(e) || /[+/]/.test(e) && /[-_]/.test(e))
    throw new Error("invalid webauthn user.id encoding");
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = d0(t);
  if (!n || n.byteLength === 0 || n.byteLength > 64)
    throw new Error("webauthn user.id must be 1-64 bytes");
  const r = J(n);
  if (t !== r && t !== r.replace(/=+$/, ""))
    throw new Error("invalid webauthn user.id encoding");
  return Yt(n);
}
function ZE(e) {
  const t = ol(e);
  if (t.byteLength === 0 || t.byteLength > 64)
    throw new Error("vault user handle must be 1-64 bytes");
  return t;
}
function pd(e) {
  if (Array.isArray(e))
    return e.map((t) => {
      const n = Fi(t);
      if (!n || n.type !== "public-key")
        throw new Error("invalid WebAuthn credential descriptor");
      return {
        type: "public-key",
        id: ol(n.id),
        ...Array.isArray(n.transports) ? { transports: n.transports } : {}
      };
    });
}
function Py(e) {
  return !Array.isArray(e) || e.length === 0 ? [
    { type: "public-key", alg: -7 },
    { type: "public-key", alg: -257 }
  ] : e.map((t) => {
    const n = Fi(t);
    if (!n || n.type !== "public-key" || typeof n.alg != "number")
      throw new Error("invalid WebAuthn pubKeyCredParams");
    return { type: "public-key", alg: n.alg };
  });
}
function Ty(e) {
  return {
    ...Fi(e) ?? {},
    residentKey: "required",
    userVerification: "required"
  };
}
function Cy(e) {
  if (e === "none" || e === "indirect" || e === "direct" || e === "enterprise") return e;
}
function Oy(e, t) {
  const n = Fi(e) ?? {}, r = Fi(n.prf) ?? {};
  return {
    ...n,
    prf: t ? { ...r, eval: { first: Yt(t) } } : r
  };
}
function Ge() {
  return window.location.hostname;
}
function up(e) {
  const t = e.authzCreationOptions === void 0 ? void 0 : Ul(e.authzCreationOptions), n = t && Object.prototype.hasOwnProperty.call(t, "webauthn") ? Ul(t.webauthn) : t, r = typeof t?.challenge_id == "string" ? t.challenge_id : void 0, i = Fi(n?.rp), o = typeof i?.id == "string" ? i.id : void 0;
  if (o && o !== e.rpId)
    throw new Error("webauthn rp_id does not match sandbox host");
  if (!n)
    return {
      options: {
        rp: { name: sc, id: e.rpId },
        user: {
          id: ZE(e.vaultUserHandle),
          name: e.vaultUserHandle || Iy,
          displayName: e.displayName || sc
        },
        challenge: c0(),
        pubKeyCredParams: Py(void 0),
        authenticatorSelection: Ty(void 0),
        extensions: Oy(void 0, e.prfSalt)
      }
    };
  const a = Ul(n.user);
  return {
    options: {
      rp: {
        name: typeof i?.name == "string" ? i.name : sc,
        id: e.rpId
      },
      user: {
        id: GE(a.id),
        name: typeof a.name == "string" ? a.name : e.vaultUserHandle || Iy,
        displayName: typeof a.displayName == "string" ? a.displayName : e.displayName || sc
      },
      challenge: ol(n.challenge),
      pubKeyCredParams: Py(n.pubKeyCredParams),
      authenticatorSelection: Ty(n.authenticatorSelection),
      extensions: Oy(n.extensions, e.prfSalt),
      ...pd(n.excludeCredentials) ? { excludeCredentials: pd(n.excludeCredentials) } : {},
      ...typeof n.timeout == "number" ? { timeout: n.timeout } : {},
      ...Cy(n.attestation) ? { attestation: Cy(n.attestation) } : {}
    },
    ...r ? { challengeId: r } : {}
  };
}
function fp(e, t) {
  try {
    const n = j(e), r = j(t);
    return n.byteLength > 0 && te(n, r);
  } catch {
    return !1;
  }
}
function YE(e) {
  if (!e || !(e.prfSalt instanceof Uint8Array) || e.prfSalt.byteLength !== 32) return !1;
  if (e.credentialId !== void 0) {
    if (typeof e.credentialId != "string" || e.credentialId.length === 0) return !1;
    try {
      if (j(e.credentialId).byteLength === 0) return !1;
    } catch {
      return !1;
    }
  }
  return !0;
}
function l0(e, t) {
  const n = e.filter(YE);
  if (n.length === 0) throw new Error("passkey-not-configured");
  if (t !== void 0) {
    const a = n.find(
      (s) => s.credentialId !== void 0 && fp(s.credentialId, t)
    );
    if (!a)
      throw new Error("passkey-preferred-credential-not-found");
    return {
      prfSalt: a.prfSalt,
      allowCredentials: [
        {
          type: "public-key",
          id: Yt(j(a.credentialId))
        }
      ]
    };
  }
  const r = n[0].prfSalt, i = [], o = [];
  for (const a of n) {
    if (!te(a.prfSalt, r) || !a.credentialId) continue;
    const s = j(a.credentialId);
    i.some((c) => te(c, s)) || (i.push(s), o.push({
      type: "public-key",
      id: Yt(s)
    }));
  }
  return {
    prfSalt: r,
    ...o.length > 0 ? { allowCredentials: o } : {}
  };
}
function XE(e, t, n) {
  const r = {
    challenge: Yt(n),
    rpId: t,
    userVerification: "required"
  }, i = e.filter((o) => o.credentialId).map((o) => ({ type: "public-key", id: Yt(j(o.credentialId)) }));
  return i.length > 0 && (r.allowCredentials = i), r;
}
function JE(e, t = Ge()) {
  const n = Fi(e);
  if (!n) throw new Error("webauthn assertion options are missing");
  const r = typeof n.rpId == "string" ? n.rpId : typeof n.rp_id == "string" ? n.rp_id : void 0;
  if (r && r !== t)
    throw new Error("webauthn rpId does not match sandbox host");
  return {
    challenge: ol(n.challenge),
    rpId: t,
    userVerification: "required",
    ...pd(n.allowCredentials) ? { allowCredentials: pd(n.allowCredentials) } : {},
    ...typeof n.timeout == "number" ? { timeout: n.timeout } : {}
  };
}
function pp(e, t) {
  return {
    publicKey: e,
    ...t ? { signal: t } : {}
  };
}
function u0(e) {
  return {
    id: e.id,
    rawId: J(e.rawId),
    type: e.type
  };
}
function f0(e) {
  const t = e.response, n = typeof t.getTransports == "function" ? t.getTransports() : [];
  return {
    ...u0(e),
    response: {
      clientDataJSON: J(t.clientDataJSON),
      attestationObject: J(t.attestationObject),
      transports: n
    }
  };
}
function aa(e) {
  const t = e.response;
  return {
    ...u0(e),
    response: {
      clientDataJSON: J(t.clientDataJSON),
      authenticatorData: J(t.authenticatorData),
      signature: J(t.signature),
      userHandle: t.userHandle ? J(t.userHandle) : null
    }
  };
}
function p0(e) {
  const n = (typeof e?.getClientExtensionResults == "function" ? e.getClientExtensionResults() : void 0)?.prf?.results?.first;
  if (!n) return null;
  const r = ia(n, "passkey PRF output");
  return r.byteLength === 0 ? null : r;
}
function h0(e) {
  const t = p0(e);
  if (!t) throw new Error("passkey-prf-unavailable");
  return t;
}
const QE = /^[0-9a-f]{64}$/;
function Oc(e, t, n, r) {
  if (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e))
    throw new y("invalid_payload", `${r} must be canonical base64`);
  const i = j(e);
  if (i.byteLength < t || i.byteLength > n || J(i) !== e)
    throw new y("invalid_payload", `${r} length or padding is invalid`);
  return i;
}
function Hu(e, t) {
  if (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null)
    throw new y("invalid_payload", `${t} must be a plain object`);
  return e;
}
function hd(e, t) {
  const n = Hu(e, "prfProbe"), r = Object.keys(n), i = ["probeSalt", "expectedByCredential"], o = ["probeSalt", "expectedByCredential", "vmkPrfSalt"];
  if (i.some((f) => !Object.hasOwn(n, f)) || r.some((f) => !o.includes(f)))
    throw new y("invalid_payload", "prfProbe has missing or unexpected fields");
  const a = Oc(n.probeSalt, 32, 32, "prfProbe.probeSalt");
  let s;
  n.vmkPrfSalt !== void 0 && (s = Oc(n.vmkPrfSalt, 32, 32, "prfProbe.vmkPrfSalt"));
  let c;
  try {
    c = Kb(a, s);
  } catch {
    throw new y("invalid_payload", "prfProbe salt collides with VMK PRF salt");
  } finally {
    a.fill(0), s?.fill(0), c?.fill(0);
  }
  const d = Hu(n.expectedByCredential, "prfProbe.expectedByCredential"), l = Object.entries(d);
  if (l.length > 32)
    throw new y("invalid_payload", "prfProbe.expectedByCredential exceeds bound");
  const u = {};
  for (const [f, p] of l) {
    if (Oc(f, 1, 1023, "prfProbe credentialId"), !t.some((h) => fp(h, f)))
      throw new y("invalid_payload", "prfProbe credentialId is not in authorized factors");
    if (typeof p != "string" || !QE.test(p))
      throw new y("invalid_payload", "prfProbe fingerprint must be 64 lowercase hex characters");
    u[f] = p;
  }
  return {
    probeSalt: n.probeSalt,
    expectedByCredential: u,
    ...n.vmkPrfSalt !== void 0 ? { vmkPrfSalt: n.vmkPrfSalt } : {}
  };
}
function y0(e) {
  return Kb(
    j(e.probeSalt),
    e.vmkPrfSalt ? j(e.vmkPrfSalt) : void 0
  );
}
function w0(e, t, n, r) {
  const i = m0(e) ?? ji(t).authFlags;
  if (i?.uv === !1)
    throw new y("passkey_uv_missing", void 0, !1, {
      auth_flags: i,
      factor_match: "matched"
    });
  const o = Object.entries(n.expectedByCredential).find(
    ([c]) => fp(c, t.rawId)
  );
  if (!o)
    return { status: "skipped", credentialId: t.rawId };
  const a = p0(e);
  return a ? { status: QA(o[1], t.rawId, r, a) ? "matched" : "drifted", credentialId: t.rawId } : { status: "unavailable", credentialId: t.rawId };
}
function eI(e) {
  const t = Hu(e, "prfProbeResult");
  if (Object.keys(t).length !== 2 || !Object.hasOwn(t, "status") || !Object.hasOwn(t, "credentialId"))
    throw new y("authorization_result_invalid", "prfProbe result shape is invalid");
  const { status: n, credentialId: r } = t;
  if (n !== "matched" && n !== "drifted" && n !== "unavailable" && n !== "skipped")
    throw new y("authorization_result_invalid", "prfProbe status is invalid");
  return Oc(r, 1, 1023, "prfProbeResult.credentialId"), { status: n, credentialId: r };
}
function g0(e) {
  if (e.byteLength < 33) return;
  const t = e[32];
  return { up: (t & 1) !== 0, uv: (t & 4) !== 0, be: (t & 8) !== 0, bs: (t & 16) !== 0 };
}
function m0(e) {
  try {
    const t = e.response.authenticatorData;
    return !(t instanceof ArrayBuffer) && !ArrayBuffer.isView(t) ? void 0 : g0(ia(t));
  } catch {
    return;
  }
}
function ji(e) {
  const t = e.rawId;
  try {
    const n = e.response.authenticatorData, r = typeof n == "string" ? g0(j(n)) : void 0;
    return { credentialId: t, ...r ? { authFlags: r, uv: r.uv } : {} };
  } catch {
    return { credentialId: t };
  }
}
async function jo(e, t, n, r) {
  const i = l0(e, r), o = {
    challenge: c0(),
    rpId: t,
    userVerification: "required",
    extensions: Qd(i.prfSalt),
    ...i.allowCredentials ? { allowCredentials: i.allowCredentials } : {}
  }, a = await navigator.credentials.get(
    pp(o, n)
  );
  if (!a) throw new Error("passkey-cancelled");
  const s = h0(a);
  try {
    const c = J(a.rawId), d = m0(a);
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
async function yd(e, t, n, r, i, o) {
  const a = l0(e, o), s = {
    challenge: Yt(n),
    rpId: t,
    userVerification: "required",
    extensions: Qd(a.prfSalt),
    ...a.allowCredentials ? { allowCredentials: a.allowCredentials } : {}
  };
  i !== void 0 && (s.timeout = i);
  const c = await navigator.credentials.get(
    pp(s, r)
  );
  if (!c) throw new Error("passkey-cancelled");
  const d = aa(c);
  return {
    prfOutput: h0(c),
    prfSalt: a.prfSalt,
    ...ji(d),
    assertion: d
  };
}
async function tI(e, t, n, r) {
  const i = pp(XE(e, t, n), r);
  let o;
  try {
    o = await navigator.credentials.get(i);
  } catch (a) {
    throw new Error(wd(a) ? "passkey-cancelled" : "passkey-verification-failed");
  }
  if (!o) throw new Error("passkey-cancelled");
}
async function nI(e) {
  const t = await navigator.credentials.get({
    publicKey: JE(e)
  });
  if (!t) throw new Error("passkey-cancelled");
  return aa(t);
}
const rI = /ancestor|not the same as its|cross-?origin|different origin/i;
function hp(e) {
  return typeof e?.name == "string" ? e.name : "";
}
function iI(e) {
  return e instanceof Error || typeof e?.message == "string" ? e.message : typeof e == "string" ? e : "";
}
function b0(e) {
  const t = hp(e);
  return t === "SecurityError" || t === "NotSupportedError" || rI.test(iI(e));
}
function wd(e) {
  return hp(e) === "NotAllowedError" && !b0(e);
}
function v0(e) {
  return hp(e) === "InvalidStateError";
}
function yp(e) {
  const { options: t, challengeId: n } = up(e);
  return navigator.credentials.create({
    publicKey: t
  }).then((i) => {
    if (!i) throw new Error("passkey-cancelled");
    const o = J(i.rawId), a = f0(i), s = e.authzCreationOptions !== void 0;
    return {
      credentialId: o,
      ...s ? { authzRegistration: n ? { challenge_id: n, credential: a } : a } : {}
    };
  });
}
class Rc extends y {
  createdCredentialId;
  constructor(t) {
    super("passkey_prf_unavailable", "passkey-prf-unavailable"), this.name = "PasskeyPrfUnavailableError", t && (this.createdCredentialId = t);
  }
}
class k0 extends y {
  fromInvalidState = !0;
  constructor() {
    super("passkey_same_store_blocked", "a passkey for this vault already exists in this authenticator"), this.name = "PasskeyInvalidStateError";
  }
}
function oI(e) {
  if (typeof e != "object" || e === null) return;
  const t = e.createdCredentialId;
  return typeof t == "string" && t.length > 0 ? t : void 0;
}
function aI(e) {
  return e instanceof k0 || typeof e == "object" && e !== null && e.fromInvalidState === !0 || v0(e);
}
function sI(e, t) {
  if (!t || t.length === 0) return;
  const n = [...e.excludeCredentials ?? []], r = n.map((i) => ia(i.id, "excludeCredentials.id"));
  for (const i of t)
    !(i instanceof Uint8Array) || i.byteLength === 0 || r.some((o) => te(o, i)) || (r.push(new Uint8Array(i)), n.push({ type: "public-key", id: Yt(i) }));
  n.length > 0 && (e.excludeCredentials = n);
}
async function Ry(e) {
  const { options: t, challengeId: n } = up({
    rpId: e.rpId,
    vaultUserHandle: e.vaultUserHandle,
    displayName: e.displayName,
    authzCreationOptions: e.authzCreationOptions,
    prfSalt: e.prfSalt
  });
  sI(t, e.extraExcludeCredentialIds);
  let r;
  try {
    r = await navigator.credentials.create({
      publicKey: t,
      ...e.abortSignal ? { signal: e.abortSignal } : {}
    });
  } catch (d) {
    throw v0(d) ? new k0() : d;
  }
  if (!r) throw new Error("passkey-cancelled");
  const i = J(r.rawId);
  e.onCredentialCreated?.(i);
  const o = f0(r), a = n ? { challenge_id: n, credential: o } : o, s = typeof r.getClientExtensionResults == "function" ? r.getClientExtensionResults() : void 0, c = s?.prf?.results?.first;
  if (c) {
    const d = ia(c, "passkey PRF output");
    if (d.byteLength === 0) throw new Rc(i);
    return { credentialId: i, authzRegistration: a, prfOutput: d, prfSalt: e.prfSalt };
  }
  if (s?.prf?.enabled === !1)
    throw new Rc(i);
  try {
    const d = await jo([{ credentialId: i, prfSalt: e.prfSalt }], e.rpId, e.abortSignal);
    return { credentialId: i, authzRegistration: a, prfOutput: d.prfOutput, prfSalt: d.prfSalt };
  } catch (d) {
    throw d instanceof Error && d.message === "passkey-prf-unavailable" ? new Rc(i) : (d instanceof Error && (d.createdCredentialId = i), d);
  }
}
const Uu = {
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
let gd = "en";
function cI(e) {
  return e === "zh" ? "zh" : "en";
}
function dI(e) {
  const t = cI(e);
  return t === gd ? !1 : (gd = t, !0);
}
function _s() {
  return gd;
}
function lI(e) {
  return typeof e == "string" && Object.hasOwn(Uu.en, e);
}
function ee(e, t = {}) {
  const n = Uu[gd], r = Uu.en;
  return (n[e] ?? r[e] ?? e).replace(/\{\{(\w+)\}\}/g, (o, a) => String(t[a] ?? ""));
}
function uI(e) {
  return JSON.stringify(e ?? {});
}
function By(e) {
  if (!e) return {};
  try {
    const t = JSON.parse(e);
    return typeof t == "object" && t !== null ? t : {};
  } catch {
    return {};
  }
}
function ue(e, t, n) {
  e.dataset.i18nKey = t, e.dataset.i18nParams = uI(n), e.textContent = ee(t, n);
}
function Re(e, t) {
  delete e.dataset.i18nKey, delete e.dataset.i18nParams, e.textContent = t;
}
function fI(e = document) {
  e.querySelectorAll("[data-i18n-key]").forEach((t) => {
    const n = t.dataset.i18nKey;
    n && (t.textContent = ee(n, By(t.dataset.i18nParams)));
  }), e.querySelectorAll("[data-i18n-placeholder-key]").forEach((t) => {
    const n = t.dataset.i18nPlaceholderKey;
    n && (t.placeholder = ee(n, By(t.dataset.i18nPlaceholderParams)));
  });
}
function x0(e) {
  return {
    title: "policyDowngrade.title",
    subtitle: { text: e.target.name },
    confirmLabel: "policyDowngrade.confirm",
    policyDowngrade: e
  };
}
function Bn(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
function Dt(e, t, n = "mono") {
  const r = Bn("div", "review-field"), i = Bn("span", "review-label");
  ue(i, e);
  const o = Bn("div", "review-value"), a = Bn("span", n === "word" ? "review-word" : "review-mono");
  return typeof t == "string" ? Re(a, t) : ue(a, t.key, t.params), o.append(a), r.append(i, o), r;
}
function cc(e, t) {
  const n = Bn("p", t);
  return ue(n, e), n;
}
function pI(e, t) {
  Re(e, "");
  const { target: n } = t, r = Bn("div", "review policy-downgrade-review");
  r.append(n.protection === "standard" ? cc("policyDowngrade.standardWarning", "review-warning") : cc("policyDowngrade.protectedNotice", "review-info"));
  const i = Bn("div", "review-summary");
  i.append(
    Dt("policyDowngrade.setting", { key: "policyDowngrade.settingValue" }, "word"),
    Dt("policyDowngrade.key", n.name),
    Dt("policyDowngrade.tier", { key: n.protection === "standard" ? "policyDowngrade.standard" : "policyDowngrade.protected" }, "word")
  ), n.account !== null && i.append(
    Dt("policyDowngrade.account", n.accountName !== null ? { key: "policyDowngrade.accountNamed", params: { index: n.account, name: n.accountName } } : { key: "policyDowngrade.accountUnnamed", params: { index: n.account } }, "word"),
    Dt("policyDowngrade.appliesTo", { key: "policyDowngrade.appliesToValue" }, "word")
  ), r.append(i, cc("policyDowngrade.onlyPolicy", "confirmation-note"));
  const o = Bn("details", "review-details"), a = Bn("summary", "review-details-toggle");
  ue(a, "policyDowngrade.details");
  const s = Bn("div", "review-details-body"), c = [
    ["eth", "policyDowngrade.eth"],
    ["btc_legacy", "policyDowngrade.btcLegacy"],
    ["btc_segwit", "policyDowngrade.btcSegwit"],
    ["btc_taproot", "policyDowngrade.btcTaproot"],
    ["solana", "policyDowngrade.solana"]
  ];
  s.append(cc("policyDowngrade.serverFacts", "confirmation-note"));
  for (const [d, l] of c) {
    const u = n.addresses[d];
    u !== null ? s.append(Dt(l, u)) : n.signerKind === "hd-seed" && s.append(Dt(l, { key: "policyDowngrade.notUsed" }));
  }
  s.append(
    Dt("policyDowngrade.recordId", n.secretId),
    Dt("policyDowngrade.identity", n.identitySha256),
    Dt("policyDowngrade.revision", t.change.revision),
    Dt("policyDowngrade.expires", t.expiresAt),
    Dt("policyDowngrade.challengeId", t.challengeId)
  ), o.append(a, s), r.append(o), e.append(r);
}
const S0 = {
  sol: { symbol: "SOL", baseUnit: "lamports", decimals: 9 },
  eth: { symbol: "ETH", baseUnit: "wei", decimals: 18 },
  btc: { symbol: "BTC", baseUnit: "sats", decimals: 8 }
}, wp = /^(?:0|[1-9][0-9]*)$/;
function _0(e, t) {
  if (t === 0) return e;
  const n = e.padStart(t + 1, "0"), r = n.slice(-t).replace(/0+$/, "");
  return `${n.slice(0, -t)}${r ? `.${r}` : ""}`;
}
function $y(e, t, n) {
  const { symbol: r, baseUnit: i, decimals: o } = S0[t];
  if (!wp.test(e) || n === "base") return `${e} ${i}`;
  const a = `${_0(e, o)} ${r}`;
  return n === "symbol" ? a : `${a} (${e} ${i})`;
}
const hI = 253402300799n;
function yI(e) {
  if (!wp.test(e) || e.length > 12 || BigInt(e) > hI) return null;
  const t = new Date(Number(e) * 1e3).toISOString(), n = t.slice(17, 19);
  return `${t.slice(0, 10)} ${t.slice(11, 16)}${n === "00" ? "" : `:${n}`} UTC`;
}
const md = 8, bd = 6, Ky = 28;
function Hy(e, t) {
  if (!t || e.length <= md + bd + 2) {
    const r = be("span", "review-mono");
    return Re(r, e), r;
  }
  const n = be("button", "review-mono review-elided");
  return n.type = "button", n.setAttribute("aria-expanded", "false"), n.title = e, Re(n, `${e.slice(0, md)}…${e.slice(-bd)}`), n.addEventListener("click", () => {
    n.getAttribute("aria-expanded") !== "true" && (n.setAttribute("aria-expanded", "true"), Re(n, e));
  }), n;
}
function be(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
const wI = "http://www.w3.org/2000/svg";
function dc(e, t) {
  const n = document.createElementNS(wI, e);
  for (const [r, i] of Object.entries(t)) n.setAttribute(r, i);
  return n;
}
function Uy() {
  const e = dc("svg", {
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
    dc("path", { d: "M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" }),
    dc("path", { d: "M12 9v4.5" }),
    dc("path", { d: "M12 17h.01" })
  ), e;
}
function gI(e) {
  if (!e.notes?.length) return null;
  const t = be("span", "review-notes");
  for (const n of e.notes) {
    const r = be("span", "review-note");
    typeof n == "string" ? ue(r, n) : ue(r, n.key, { count: n.count }), t.append(r);
  }
  return t;
}
function Ll(e, t = "review-label") {
  const n = be(e.heading ? "p" : "span", t), r = {
    ...e.index === void 0 ? {} : { index: e.index },
    ...e.name === void 0 ? {} : { name: e.name }
  };
  return ue(n, e.label, Object.keys(r).length > 0 ? r : void 0), n;
}
function mI(e, t) {
  const n = be("button", "review-copy");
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
function lc(e, t = !1) {
  if (e.heading) return Ll(e, "review-subheading");
  const n = be("div", e.raw ? "review-field review-field-raw" : "review-field"), r = gI(e);
  if (e.raw) {
    const c = be("div", "review-raw-head"), d = be("pre", "review-raw");
    return Re(d, e.value), c.append(Ll(e)), r && c.append(r), c.append(mI(d, e.value)), n.append(c, d), n;
  }
  const i = be("div", "review-value"), o = e.decimals !== void 0 && wp.test(e.value) ? _0(e.value, e.decimals) : null, a = e.time ? yI(e.value) : null, s = t && e.shownAs ? 0 : e.native ? $y(e.value, e.native, e.unit).length : o !== null || e.time ? Ky + 1 : t && e.elide && e.value.length > md + bd + 2 ? md + bd + 1 : e.value.length;
  if (t && e.to === void 0 && s + (e.secondary?.length ?? 0) <= Ky && n.classList.add("review-field-inline"), t && e.shownAs) {
    const c = be("span", "review-word");
    ue(c, e.shownAs), i.append(c);
  } else if (e.native) {
    const c = be("span", "review-mono");
    Re(c, $y(e.value, e.native, e.unit)), i.append(c);
  } else if (o !== null) {
    const c = be("span", "review-mono");
    Re(c, o);
    const d = be("span", "review-exact");
    ue(d, "review.amount.baseUnitsDecimals", { value: e.value, count: e.decimals }), i.append(c, d);
  } else if (e.time) {
    const c = be("span", "review-mono");
    Re(c, a ?? e.value);
    const d = be("span", "review-exact");
    a === null ? ue(d, "review.time.noDate") : ue(d, "review.time.raw", { value: e.value }), i.append(c, d);
  } else
    i.append(Hy(e.value, t && e.elide === !0));
  if (e.secondary !== void 0) {
    const c = be("span", "review-mono review-secondary");
    Re(c, e.secondary), i.append(c);
  }
  if (e.to !== void 0) {
    const c = be("span", "review-arrow");
    Re(c, "→"), i.append(c, Hy(e.to, t));
  }
  return r && i.append(r), n.append(Ll(e), i), n;
}
function Ly(e, t, n) {
  const r = be("section", "review-group"), i = be("h2", "review-group-title");
  return ue(i, e, t === void 0 ? void 0 : { index: t }), r.append(i, ...n), r;
}
function bI(e, t, n = {}) {
  Re(e, "");
  const r = be("div", "review"), i = be("div", "review-heading"), o = be("p", "review-kind");
  if (ue(o, t.kind), i.append(o), n.session) {
    const l = be("p", "review-session"), u = be("span", "review-session-label");
    ue(u, "context.session");
    const f = be("span", "review-session-value");
    Re(f, n.session), l.append(u, f), i.append(l);
  }
  r.append(i);
  for (const l of t.warnings ?? []) {
    const u = be("p", "review-warning"), f = be("span", "review-warning-text");
    ue(f, l), u.append(Uy(), f), r.append(u);
  }
  if (t.undecoded) {
    const l = be("p", "review-notice"), u = be("span", "review-notice-text");
    ue(u, "sign.blindNotice"), l.append(Uy(), u), r.append(l);
  }
  const a = be("div", "review-summary");
  a.append(...t.summary.map((l) => lc(l, !0)), lc(t.signer, !0)), r.append(a);
  const s = be("details", "review-details"), c = be("summary", "review-details-toggle");
  ue(c, "review.details");
  const d = be("div", "review-details-body");
  t.details.forEach((l, u) => {
    const f = l.fields.map((p) => lc(p));
    d.append(Ly(l.title, l.index, u === 0 ? [lc(t.signer), ...f] : f));
  }), n.rows && d.append(Ly("review.group.request", void 0, [n.rows])), s.append(c, d), r.append(s), e.append(r);
}
function nt(e) {
  throw new Error(`signing review is malformed: ${e}`);
}
function vd(e, t, n) {
  (typeof e != "object" || e === null || Array.isArray(e)) && nt(`${n} must be an object`);
  const r = e;
  for (const i of Object.keys(r)) t.includes(i) || nt(`${n}.${i} is not a review field`);
  return r;
}
function Ti(e, t, n) {
  return (!lI(e) || !e.startsWith(`${t}.`)) && nt(`${n} must be a ${t} translation key`), e;
}
function Lu(e, t) {
  if (e !== void 0)
    return (typeof e != "number" || !Number.isSafeInteger(e) || e < 0) && nt(`${t} must be a non-negative integer`), e;
}
function _a(e, t) {
  return Array.isArray(e) || nt(`${t} must be a list`), e;
}
const vI = 4096, kI = /^[A-Za-z_][A-Za-z0-9_]{0,63} \([a-z][a-z0-9[\]]{0,31}\)$/;
function zl(e, t) {
  const n = vd(e, ["label", "index", "name", "value", "native", "unit", "decimals", "time", "to", "secondary", "elide", "shownAs", "notes", "raw", "heading"], t), r = Lu(n.index, `${t}.index`);
  n.name !== void 0 && (typeof n.name != "string" || (n.label === "review.field.typedField" ? n.name.length > vI : !kI.test(n.name))) && nt(`${t}.name is not a valid field name`), typeof n.value != "string" && nt(`${t}.value must be a string`), n.native !== void 0 && !Object.hasOwn(S0, n.native) && nt(`${t}.native is not a native currency`), n.unit !== void 0 && (n.native === void 0 || n.unit !== "symbol" && n.unit !== "base") && nt(`${t}.unit is not a unit of its currency`), n.decimals !== void 0 && (typeof n.decimals != "number" || !Number.isInteger(n.decimals) || n.decimals < 0 || n.decimals > 255 || n.native !== void 0) && nt(`${t}.decimals must be an encoded decimal count`), n.time !== void 0 && (n.time !== "unix-seconds" || n.native !== void 0 || n.decimals !== void 0) && nt(`${t}.time is not a time form`), n.to !== void 0 && typeof n.to != "string" && nt(`${t}.to must be a string`), n.secondary !== void 0 && typeof n.secondary != "string" && nt(`${t}.secondary must be a string`), n.elide !== void 0 && typeof n.elide != "boolean" && nt(`${t}.elide must be a boolean`);
  const i = n.shownAs === void 0 ? void 0 : Ti(n.shownAs, "review.value", `${t}.shownAs`);
  n.raw !== void 0 && typeof n.raw != "boolean" && nt(`${t}.raw must be a boolean`), n.heading !== void 0 && typeof n.heading != "boolean" && nt(`${t}.heading must be a boolean`), n.heading && (n.value !== "" || n.native !== void 0 || n.decimals !== void 0 || n.time !== void 0 || n.notes !== void 0 || n.raw !== void 0 || n.to !== void 0 || n.secondary !== void 0 || n.elide !== void 0 || i !== void 0) && nt(`${t} is a heading and cannot carry a value`);
  const o = n.notes === void 0 ? void 0 : _a(n.notes, `${t}.notes`).map((a, s) => {
    const c = `${t}.notes[${s}]`;
    if (typeof a == "string") return Ti(a, "review.note", c);
    const d = vd(a, ["key", "count"], c), l = Lu(d.count, `${c}.count`);
    return l === void 0 && nt(`${c}.count is required`), { key: Ti(d.key, "review.note", `${c}.key`), count: l };
  });
  return {
    label: Ti(n.label, "review.field", `${t}.label`),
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
function A0(e) {
  const t = vd(e, ["kind", "signer", "summary", "undecoded", "warnings", "details"], "review");
  typeof t.undecoded != "boolean" && nt("review.undecoded must be a boolean");
  const n = t.warnings === void 0 ? void 0 : _a(t.warnings, "review.warnings").map((r, i) => Ti(r, "review.warning", `review.warnings[${i}]`));
  return {
    kind: Ti(t.kind, "review.kind", "review.kind"),
    signer: zl(t.signer, "review.signer"),
    summary: _a(t.summary, "review.summary").map((r, i) => zl(r, `review.summary[${i}]`)),
    undecoded: t.undecoded,
    ...n === void 0 ? {} : { warnings: n },
    details: _a(t.details, "review.details").map((r, i) => {
      const o = `review.details[${i}]`, a = vd(r, ["title", "index", "fields"], o), s = Lu(a.index, `${o}.index`);
      return {
        title: Ti(a.title, "review.group", `${o}.title`),
        ...s === void 0 ? {} : { index: s },
        fields: _a(a.fields, `${o}.fields`).map((c, d) => zl(c, `${o}.fields[${d}]`))
      };
    })
  };
}
function E0(e, t = {}) {
  return {
    title: "standardReveal.title",
    subtitle: { text: "" },
    confirmLabel: "standardReveal.confirm",
    standardReveal: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function xI(e, t) {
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
function I0(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgrade: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function SI(e, t) {
  Re(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  r.className = "compact-secret-name", Re(r, t.target.name), n.append(r);
  const i = t.target.fields.length, o = document.createElement("div");
  o.className = "compact-fields";
  const a = document.createElement("span");
  a.className = "compact-field-chip", ue(a, i === 1 ? "standardUpgrade.fieldCountOne" : "standardUpgrade.fieldCountMany", { count: i }), o.append(a), n.append(o), e.append(n);
}
function nn(e) {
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
const _I = 512, P0 = "avibe-vault-signed-context-replay:v2", AI = "avibe-vault-signed-context-replay:v2", EI = "avibe-vault-signed-context-replay:v2", hn = /* @__PURE__ */ new Map();
let zy = !1, Aa = null;
function an(e) {
  return typeof e == "object" && e !== null;
}
function ar(e, t) {
  if (typeof e != "string" || e.length === 0) throw new y("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function ya(e, t) {
  if (e !== void 0) {
    if (typeof e != "string") throw new y("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function Nl(e, t) {
  if (e !== void 0) {
    if (!Array.isArray(e) || !e.every((n) => typeof n == "string"))
      throw new y("invalid_payload", `${t} must be a string array`);
    return e;
  }
}
function II(e, t) {
  if (e !== "static" && e !== "keypair") throw new y("invalid_payload", `${t} must be static or keypair`);
  return e;
}
function PI(e) {
  if (e !== "agent-deliver" && e !== "sign" && e !== "reveal")
    throw new y("invalid_payload", "context purpose is invalid");
  return e;
}
function zu(e, t) {
  if (typeof e != "number" || !Number.isSafeInteger(e) || e < 0)
    throw new y("invalid_payload", `${t} must be a non-negative integer`);
  return e;
}
function TI(e, t) {
  if (!Array.isArray(e) || e.length < 16 || e.length > 128 || !e.every((n) => Number.isInteger(n) && n >= 0 && n <= 255))
    throw new y("invalid_payload", `${t} must contain 16..128 byte integers`);
  return e;
}
function gp(e, t) {
  if (!an(e)) throw new y(t, "agent delivery context.release must be an object");
  return {
    name: ar(e.name, "context.release.name"),
    ttlSecs: zu(e.ttlSecs, "context.release.ttlSecs"),
    approvalNonce: TI(e.approvalNonce, "context.release.approvalNonce"),
    approvalExpiresAtUnix: zu(e.approvalExpiresAtUnix, "context.release.approvalExpiresAtUnix"),
    operationHash: ar(e.operationHash, "context.release.operationHash")
  };
}
function re(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(re).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${re(t[n])}`).join(",")}}`;
}
function mp(e) {
  const t = an(e) ? e : null;
  if (!t) throw new y("invalid_payload", "context must be an object");
  if (t.v !== 2) throw new y("invalid_payload", "context version must be 2");
  const n = PI(t.purpose);
  ar(t.requestId, "context.requestId"), t.grantId !== void 0 && ya(t.grantId, "context.grantId");
  const r = an(t.display) ? t.display : null;
  if (!r) throw new y("invalid_payload", "context.display must be an object");
  if (!Array.isArray(r.secrets) || r.secrets.length === 0)
    throw new y("invalid_payload", "context.display.secrets must be a non-empty array");
  r.secrets.forEach((c, d) => {
    if (!an(c)) throw new y("invalid_payload", `context.display.secrets[${d}] must be an object`);
    ar(c.name, `context.display.secrets[${d}].name`), II(c.kind, `context.display.secrets[${d}].kind`);
  }), r.sessionLabel !== void 0 && ya(r.sessionLabel, "context.display.sessionLabel"), r.command !== void 0 && ya(r.command, "context.display.command"), r.egress !== void 0 && ya(r.egress, "context.display.egress");
  const i = r.source;
  if (i !== void 0) {
    if (!an(i)) throw new y("invalid_payload", "context.display.source must be an object");
    i.env !== void 0 && Nl(i.env, "context.display.source.env"), i.tags !== void 0 && Nl(i.tags, "context.display.source.tags"), i.skills !== void 0 && Nl(i.skills, "context.display.source.skills");
  }
  r.grantTtlSeconds !== void 0 && zu(r.grantTtlSeconds, "context.display.grantTtlSeconds");
  const o = an(t.signature) ? t.signature : null;
  if (!o) throw new y("invalid_payload", "context.signature must be an object");
  if (o.alg !== "ed25519") throw new y("invalid_payload", "context signature alg must be ed25519");
  ar(o.keyId, "context.signature.keyId"), ar(o.value, "context.signature.value");
  const a = t.agent;
  if (a !== void 0) {
    if (!an(a)) throw new y("invalid_payload", "context.agent must be an object");
    const c = an(a.publicKey) ? a.publicKey : null;
    if (!c) throw new y("invalid_payload", "context.agent.publicKey must be an object");
    ar(c.public_key, "context.agent.publicKey.public_key"), c.fingerprint !== void 0 && ya(c.fingerprint, "context.agent.publicKey.fingerprint"), ar(a.fingerprint, "context.agent.fingerprint");
  }
  const s = t.release;
  if (n === "agent-deliver") {
    const c = gp(s, "invalid_payload");
    if (r.grantTtlSeconds === void 0)
      throw new y("invalid_payload", "agent delivery context must display its release TTL");
    if (r.grantTtlSeconds !== c.ttlSecs)
      throw new y("invalid_payload", "signed release TTL does not match display TTL");
  } else if (s !== void 0 && !an(s))
    throw new y("invalid_payload", "context.release must be an object");
  return ar(t.expiresAt, "context.expiresAt"), t;
}
function al(e) {
  const { signature: t, ...n } = e;
  return re(n);
}
function bp(e) {
  if (e.context.purpose !== e.expectedPurpose)
    throw new y("invalid_context", `${e.expectedPurpose} context has the wrong purpose`);
  if (!e.context.display.secrets.some(
    (n) => n.name === e.secret.name && n.kind === e.secret.kind
  )) {
    const n = e.secret.kind === "keypair" ? "key" : "secret";
    throw new y("invalid_context", `${e.expectedPurpose} context does not cover the requested ${n}`);
  }
}
function kd(e) {
  if (e.expectedPurpose && e.context.purpose !== e.expectedPurpose)
    throw new y("invalid_context", "signed context purpose does not match operation");
  const t = e.now ?? Date.now(), n = Date.parse(e.context.expiresAt);
  if (!Number.isFinite(n) || n <= t)
    throw new y("context_expired", "signed context is expired", !0);
  if (!jb({
    rootMetadata: e.rootMetadata,
    keyId: e.context.signature.keyId,
    signature: e.context.signature.value,
    message: al(e.context)
  })) throw new y("invalid_context_signature", "signed context signature is invalid");
  if (e.context.purpose === "agent-deliver" && gp(e.context.release, "invalid_context").approvalExpiresAtUnix * 1e3 <= t)
    throw new y("context_expired", "signed release approval is expired", !0);
}
function vp(e) {
  for (const [t, n] of hn)
    n <= e && hn.delete(t);
}
function CI() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function Vo() {
  return typeof window < "u";
}
function kp() {
  return new y("context_replay_state_unavailable", "signed context replay state is unavailable", !0);
}
function T0(e) {
  const t = CI();
  if (!t && e && Vo()) throw kp();
  return t;
}
function C0(e, t) {
  const n = /* @__PURE__ */ new Map();
  if (!an(e) || e.version !== 2 || !Array.isArray(e.entries)) return n;
  for (const r of e.entries) {
    if (!Array.isArray(r) || r.length !== 2) continue;
    const [i, o] = r;
    typeof i != "string" || i.length === 0 || typeof o != "number" || !Number.isFinite(o) || o > t && n.set(i, Math.max(n.get(i) ?? 0, o));
  }
  return n;
}
function xp(e = Date.now(), t = !1) {
  vp(e);
  const n = T0(t);
  if (n)
    try {
      n.setItem(P0, JSON.stringify({ version: 2, entries: [...hn] }));
    } catch {
      if (t && Vo()) throw kp();
    }
}
function O0(e, t = Date.now(), n = !0) {
  for (const [r, i] of e)
    i > t && hn.set(r, Math.max(hn.get(r) ?? 0, i));
  n && xp(t);
}
function Sp() {
  if (!(Aa || typeof BroadcastChannel > "u"))
    try {
      Aa = new BroadcastChannel(AI), Aa.addEventListener("message", (e) => {
        const t = an(e.data) ? e.data : null;
        !t || t.type !== "signed-context-consumed" || O0(C0({ version: 2, entries: t.entries }, Date.now()));
      });
    } catch {
      Aa = null;
    }
}
function OI(e = Date.now()) {
  zy || (Sp(), R0(e, Vo()), zy = !0);
}
function R0(e = Date.now(), t = !1) {
  Sp();
  const n = T0(t);
  if (n)
    try {
      O0(C0(JSON.parse(n.getItem(P0) ?? "null"), e), e, !1), vp(e);
    } catch {
      if (t && Vo()) throw kp();
      xp(e);
    }
}
function RI(e) {
  Sp();
  try {
    Aa?.postMessage({ type: "signed-context-consumed", entries: e });
  } catch {
  }
}
function BI() {
  const t = globalThis.navigator?.locks;
  return !t || typeof t != "object" || typeof t.request != "function" ? null : t;
}
async function $I(e) {
  const t = BI();
  if (t) return await t.request(EI, { mode: "exclusive" }, e);
  if (typeof window < "u")
    throw new y("context_replay_lock_unavailable", "signed context replay lock is unavailable", !0);
  return await e();
}
function B0(e, t) {
  OI(t);
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const i = Date.parse(r.expiresAt);
    if (!Number.isFinite(i) || i <= t)
      throw new y("context_expired", "signed context is expired", !0);
    n.set(r.requestId, Math.max(n.get(r.requestId) ?? 0, i));
  }
  vp(t);
  for (const r of n.keys())
    if (hn.has(r))
      throw new y("context_replayed", "signed context requestId was already used", !0);
  if (hn.size + n.size > _I)
    throw new y("context_replay_cache_full", "signed context replay cache is full", !0);
  return n;
}
function Wo(e, t = Date.now()) {
  B0(e, t);
}
async function as(e, t = Date.now()) {
  const n = [...e];
  await $I(() => {
    R0(t, Vo());
    const r = B0(n, t), i = /* @__PURE__ */ new Map();
    for (const o of r.keys()) i.set(o, hn.get(o));
    for (const [o, a] of r) hn.set(o, a);
    try {
      xp(t, Vo());
    } catch (o) {
      for (const [a, s] of i)
        s === void 0 ? hn.delete(a) : hn.set(a, s);
      throw o;
    }
    RI([...r]);
  });
}
async function KI(e, t) {
  if (e.purpose !== "agent-deliver") throw new y("invalid_context", "context is not an agent delivery");
  if (!e.grantId) throw new y("invalid_context", "agent delivery context is missing grantId");
  const n = gp(e.release, "invalid_context");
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
function HI(e) {
  if (!e.agent) throw new y("invalid_context", "agent delivery context is missing agent key");
  if (e.agent.publicKey.fingerprint && e.agent.publicKey.fingerprint !== e.agent.fingerprint)
    throw new y("invalid_context", "agent public key fingerprint mismatch");
  return { ...e.agent.publicKey, fingerprint: e.agent.fingerprint };
}
async function UI(e) {
  const t = e.map((n) => al(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(re(t))));
}
function Ny(e) {
  return re(e.display);
}
function _p(e, t) {
  try {
    const n = Eb(e.context.release?.derivation), r = t.accounts[n.account], i = n.chain === "bitcoin" ? n.address_type : void 0, o = i === "p2pkh" ? r.bitcoin_p2pkh : i === "p2wpkh" ? r.bitcoin_p2wpkh : r[n.chain], a = e.signingContext.kind, s = i === "p2tr" ? e.scheme === "schnorr-secp256k1-bip341-keypath" && a === "bitcoin-taproot-keypath-v1" : e.scheme === "ecdsa-secp256k1-der" && a === (i === "p2pkh" ? "bitcoin-p2pkh-v1" : "bitcoin-p2wpkh-v1");
    if (n.chain === "bitcoin" ? !s : n.chain === "solana" ? e.scheme !== "ed25519" || a !== "solana-transaction-v1" : e.scheme !== "ecdsa-secp256k1-recoverable" || a !== "evm-transaction" && a !== "eip-712-typed-data") throw new Error("protected HD chain/scheme/context mismatch");
    const c = e.context.release?.signingKey;
    if (!c || typeof c != "object" || Array.isArray(c)) throw new Error("missing protected HD signing key binding");
    const d = c;
    if (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || d.public_key !== o || e.context.release?.publicKey !== o || typeof d.envelope_sha256 != "string" || !/^[0-9a-f]{64}$/.test(d.envelope_sha256) || d.envelope_sha256 !== Wf(e.material.envelope)) throw new Error("protected HD signing identity mismatch");
    return {
      selection: n,
      publicKey: o,
      path: Ga(n.chain, n.account, i),
      ...i && i !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: r.bitcoin_p2pkh, p2wpkh: r.bitcoin_p2wpkh, p2tr: r.bitcoin } } : {}
    };
  } catch {
    throw new y("invalid_sign_binding", "protected HD signing requires the exact signed selection/key/envelope binding");
  }
}
async function sl(e, t) {
  if (e.context.kind !== "hd-seed") throw new Error("protected HD custody requires HD metadata");
  const n = await Zt(e.sealed, e.vmk, e.context);
  let r;
  try {
    return r = Pb(n), by(r, e.identity.selection, (i) => {
      const o = G(e.identity.selection.chain === "solana" ? Pt.getPublicKey(i) : Se.getPublicKey(i, !0));
      if (o !== e.identity.publicKey) throw new y("invalid_sign_binding", "protected HD seed does not match the selected authenticated public key");
      const a = e.identity.selection, s = e.identity.bitcoinReturnKeys;
      if (a.chain === "bitcoin" && a.address_type !== "p2tr") {
        if (!s || s[a.address_type] !== o) throw new y("invalid_sign_binding", "protected HD Bitcoin return identity is missing");
        for (const c of ["p2pkh", "p2wpkh", "p2tr"])
          c !== a.address_type && by(r, { chain: "bitcoin", account: a.account, address_type: c }, (d) => {
            if (G(Se.getPublicKey(d, !0)) !== s[c]) throw new y("invalid_sign_binding", "protected HD seed does not match an authenticated Bitcoin sibling point");
          });
      }
      return t(i);
    });
  } finally {
    n.fill(0), r?.fill(0);
  }
}
async function LI(e) {
  return sl(e, (t) => e.payload.kind === "message" ? ld(t, e.payload.messageHex) : rs(t, e.payload.digest, e.request.scheme));
}
const My = "vault-standard-upgrade-key", zI = `avibe:vault:standard-upgrade-key:v1
`, Dy = "vault-standard-upgrade-key-verify", NI = "avibe:vault-standard-upgrade:key-proof:v1\0", Ci = 131072, MI = 300 * 1e3, Nu = /^[A-Za-z0-9_-]{1,80}$/, ss = /^[0-9a-f]{64}$/, DI = /^(02|03)[0-9a-f]{64}$/, FI = /^[0-9a-f]{64}$/, jI = /[\u0000-\u001f\u007f]/, Ka = /^[A-Za-z_][A-Za-z0-9_]*$/, VI = /^hd:([0-9]|1[0-9]):(evm|btc:p2pkh|btc:p2wpkh|btc:p2tr|solana)$/;
let He = null;
const qo = /* @__PURE__ */ new Map();
let si = 0;
function hi(e) {
  if (!e.controller.signal.aborted) return;
  const t = e.controller.signal.reason;
  throw t instanceof y ? t : new y("authorization_cancelled", "upgrade key session cancelled", !0);
}
function Xt(e, t = "upgrade key session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new y("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    He === e && (He = null), qo.get(e.id) === e && qo.delete(e.id);
  }
}
function Ap(e = "upgrade key session cancelled") {
  for (const t of [...qo.values()])
    Xt(t, e);
}
rl((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    let n = !1;
    He && (He.unlockingWrapMeta === null || !ai(He.unlockingWrapMeta, e.wrapMeta)) && (n = !0, Xt(He, "vault root changed"));
    for (const r of [...qo.values()])
      (!r.authorized || !ai(r.authorized.wrapMeta, e.wrapMeta)) && (n = !0, Xt(r, "vault root changed"));
    n && (si += 1);
    return;
  }
  si += 1;
  const t = e.kind === "unload" ? "sandbox unloaded" : "vault locked";
  He && Xt(He, t), Ap(t);
});
function Q(e) {
  throw new y("standard_upgrade_context_invalid", e);
}
function pt(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Q(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Q(`${n} has missing or unknown fields`), r;
}
function Ha(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || jI.test(e)) && Q(`${t} must be a valid nonempty label`), e;
}
function ln(e, t) {
  return (typeof e != "string" || !Nu.test(e)) && Q(`${t} is not a valid ID`), e;
}
function un(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Q("noncanonical base64");
  const r = j(e);
  return (r.length < t || r.length > n || J(r) !== e) && Q("base64 length or padding is invalid"), r;
}
function Mu(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function Ua(e, t) {
  return (typeof e != "string" || !DI.test(e)) && Q(`${t} must be 66 lowercase hex compressed secp256k1`), Se.utils.isValidPublicKey(We(e)) || Q(`${t} is not a valid secp256k1 point`), e;
}
function xd(e, t) {
  return (typeof e != "string" || !FI.test(e)) && Q(`${t} must be 64 lowercase hex ed25519`), Pt.utils.isValidPublicKey(We(e), !1) || Q(`${t} is not a valid ed25519 point`), e;
}
function $0(e) {
  const t = Ha(e, "expiresAt", 32), n = Date.parse(t);
  return (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(t) || !Number.isFinite(n) || new Date(n).toISOString() !== t) && Q("upgrade expiry must be an exact UTC millisecond date"), t;
}
function cr(e, t) {
  const n = t.length;
  e.push(n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255);
  for (let r = 0; r < n; r += 1) e.push(t[r]);
}
function K0(e) {
  const t = new TextEncoder(), n = [];
  return cr(n, t.encode(e.ciphertext)), cr(n, t.encode(e.nonce)), cr(n, t.encode(e.wrap_meta)), G(se(new Uint8Array(n)));
}
function WI(e) {
  return e === "local:secp256k1:ecdsa" || e === "local:secp256k1:taproot" || e === "local:ed25519" || e === "hd:0:evm" || e === "hd:0:btc:p2pkh" || e === "hd:0:btc:p2wpkh" || e === "hd:0:btc:p2tr" || e === "hd:0:solana" ? !0 : !!/^hd:([1-9]|1[0-9]):(evm|btc:p2tr|solana)$/.exec(e);
}
function qI(e) {
  if (e.mode === "keypair-secp256k1") {
    const n = ei(Ua(e.expectedPublicKey, "context.expectedPublicKey"));
    return { eth: n.eth, btc_taproot: n.btc_taproot };
  }
  if (e.mode === "keypair-ed25519")
    return { solana: ud(xd(e.expectedPublicKey, "context.expectedPublicKey")) };
  (!e.expectedAccounts || e.expectedAccounts.length !== br) && Q("context.expectedAccounts must have 20 accounts");
  const t = Yd(e.expectedAccounts[0]);
  return { eth: t.eth, btc_taproot: t.btc_taproot, solana: t.solana };
}
function H0(e, t) {
  const n = Ct(e);
  if (j(e.nonce).length !== 12)
    throw new y("upgrade_self_verify_failed", "staged envelope nonce must be 12 bytes");
  const i = j(e.ciphertext);
  if (i.length < 16)
    throw new y("upgrade_self_verify_failed", "staged envelope ciphertext is too short");
  const o = xn(t.name, n.recordMetadata);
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
  const a = Zi(n.recordMetadata);
  for (let s = 0; s < br; s += 1) {
    const c = a.accounts[s], d = t.expectedAccounts[s];
    if (c.evm !== d.evm || c.bitcoin !== d.bitcoin || c.bitcoin_p2pkh !== d.bitcoin_p2pkh || c.bitcoin_p2wpkh !== d.bitcoin_p2wpkh || c.solana !== d.solana)
      throw new y("upgrade_self_verify_failed", `staged envelope HD metadata disagrees at account ${s}`);
  }
  return n;
}
function Ml(e) {
  Nu.test(e.verifyChallengeId) || Q("invalid verifyChallengeId for proof message"), Nu.test(e.secretId) || Q("invalid secretId for proof message"), Ka.test(e.name) || Q("invalid secret name for proof message"), ss.test(e.proofNonceHex) || Q("invalid proofNonce for proof message"), ss.test(e.actualEnvelopeSha256Hex) || Q("invalid envelope digest for proof message"), WI(e.slot) || Q("invalid slot for proof message");
  const t = new TextEncoder(), n = t.encode(NI), r = Array.from(n);
  return cr(r, t.encode(e.verifyChallengeId)), cr(r, t.encode(e.secretId)), cr(r, t.encode(e.name)), cr(r, We(e.proofNonceHex)), cr(r, We(e.actualEnvelopeSha256Hex)), cr(r, t.encode(e.slot)), new Uint8Array(r);
}
function GI(e, t) {
  if (e === "keypair-secp256k1") return ["local:secp256k1:ecdsa", "local:secp256k1:taproot"];
  if (e === "keypair-ed25519") return ["local:ed25519"];
  const n = t ?? 1;
  (!Number.isInteger(n) || n < 1 || n > br) && Q("enabledAccountCount must be an integer between 1 and 20");
  const r = ["hd:0:evm", "hd:0:btc:p2pkh", "hd:0:btc:p2wpkh", "hd:0:btc:p2tr", "hd:0:solana"];
  if (n > 1) {
    const i = n - 1;
    r.push(`hd:${i}:evm`, `hd:${i}:btc:p2tr`, `hd:${i}:solana`);
  }
  return r;
}
function ZI(e) {
  return zI + re(e);
}
function Ep(e) {
  return se(new TextEncoder().encode(ZI(e)));
}
function ct(e, t = Date.now(), n = 15e4) {
  const r = Date.parse(e) - t;
  if (Number.isFinite(r) || Q("invalid upgrade expiry"), r <= 0) throw new y("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (r > n) throw new y("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return r;
}
function U0(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > Ci) && Q("upgrade key context exceeds its size bound"), nn(e);
    const i = pt(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== My) && Q("unsupported upgrade key context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Q("upgrade origin or RP does not match this sandbox");
    const o = $0(i.expiresAt);
    un(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !ss.test(i.recipientPublicKeySha256)) && Q("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const a = i.target;
    (!a || typeof a != "object" || Array.isArray(a)) && Q("target must be an object");
    const s = a.mode;
    let c;
    if (s === "keypair-secp256k1") {
      const p = pt(a, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target"), h = ln(p.secretId, "target.secretId"), g = Ha(p.name, "target.name", 256);
      Ka.test(g) || Q("target.name must be a valid vault secret name");
      const w = Ua(p.expectedPublicKey, "target.expectedPublicKey"), m = ei(w);
      (!m.eth || !m.btc_legacy || !m.btc_segwit || !m.btc_taproot) && Q("derived secp256k1 addresses are incomplete");
      const v = pt(p.addresses, ["eth", "btc_legacy", "btc_segwit", "btc_taproot"], "target.addresses");
      (v.eth !== m.eth || v.btc_legacy !== m.btc_legacy || v.btc_segwit !== m.btc_segwit || v.btc_taproot !== m.btc_taproot) && Q("target.addresses disagree with derived secp256k1 addresses"), c = {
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
      const p = pt(a, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target"), h = ln(p.secretId, "target.secretId"), g = Ha(p.name, "target.name", 256);
      Ka.test(g) || Q("target.name must be a valid vault secret name");
      const w = xd(p.expectedPublicKey, "target.expectedPublicKey"), m = ud(w);
      pt(p.addresses, ["solana"], "target.addresses").solana !== m && Q("target.addresses.solana disagrees with derived ed25519 address"), c = { secretId: h, name: g, mode: s, expectedPublicKey: w, addresses: { solana: m } };
    } else if (s === "hd-seed") {
      const p = pt(
        a,
        ["secretId", "name", "mode", "enabledAccountCount", "expectedAccount0", "account0Addresses"],
        "target"
      ), h = ln(p.secretId, "target.secretId"), g = Ha(p.name, "target.name", 256);
      Ka.test(g) || Q("target.name must be a valid vault secret name"), (typeof p.enabledAccountCount != "number" || !Number.isInteger(p.enabledAccountCount) || p.enabledAccountCount < 1 || p.enabledAccountCount > br) && Q("target.enabledAccountCount must be an integer 1..20");
      const w = pt(p.expectedAccount0, ["evm", "bitcoin", "solana"], "target.expectedAccount0"), m = Ua(w.evm, "target.expectedAccount0.evm"), v = Ua(w.bitcoin, "target.expectedAccount0.bitcoin"), x = xd(w.solana, "target.expectedAccount0.solana"), b = ei(m).eth, k = ei(v).btc_taproot;
      (!b || !k) && Q("derived account-0 addresses are incomplete");
      const K = ud(x), U = pt(p.account0Addresses, ["eth", "btc_taproot", "solana"], "target.account0Addresses");
      (U.eth !== b || U.btc_taproot !== k || U.solana !== K) && Q("target.account0Addresses disagree with derived account-0 addresses"), c = {
        secretId: h,
        name: g,
        mode: s,
        enabledAccountCount: p.enabledAccountCount,
        expectedAccount0: { evm: m, bitcoin: v, solana: x },
        account0Addresses: { eth: b, btc_taproot: k, solana: K }
      };
    } else
      Q("unsupported upgrade key mode");
    (!Array.isArray(i.factors) || i.factors.length === 0) && Q("upgrade factors must be nonempty");
    const d = /* @__PURE__ */ new Set();
    let l = "";
    const u = i.factors.map((p) => {
      const h = pt(p, ["factorId", "credentialId"], "factor"), g = ln(h.factorId, "factorId");
      un(h.credentialId, 1, 1023);
      const w = h.credentialId;
      return (g <= l || d.has(w)) && Q("upgrade factors must have unique credentials and sorted unique IDs"), l = g, d.add(w), { factorId: g, credentialId: w };
    }), f = {
      v: 1,
      purpose: My,
      challengeId: ln(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: c,
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: u
    };
    return new TextEncoder().encode(re(f)).length > Ci && Q("upgrade key context exceeds its UTF-8 size bound"), ct(f.expiresAt, n), f;
  } catch (r) {
    if (r instanceof y) throw r;
    Q("upgrade key context is not canonical JSON");
  }
}
function YI(e, t, n = Date.now()) {
  const r = pt(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = ln(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new y("invalid_payload", "wrapMeta must be a non-empty string");
  const o = U0(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function XI(e) {
  const t = pt(e, ["upgradeSessionId", "requestId", "wrapMeta", "blindBox"], "payload"), n = ln(t.upgradeSessionId, "upgradeSessionId"), r = ln(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new y("invalid_payload", "wrapMeta must be a non-empty string");
  const i = pt(t.blindBox, ["scheme", "enc", "ct"], "blindBox");
  if (i.scheme !== zo)
    throw new y("invalid_payload", "blindBox has unsupported scheme");
  return un(i.enc, 32, 32), un(i.ct, 16, 1024), {
    upgradeSessionId: n,
    requestId: r,
    wrapMeta: t.wrapMeta,
    blindBox: { scheme: zo, enc: i.enc, ct: i.ct }
  };
}
function JI(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new y("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new y("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: ln(t.upgradeSessionId, "upgradeSessionId") };
}
function L0(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > Ci) && Q("verify payload exceeds size bound"), nn(e);
    const i = pt(e, ["context", "stagedEnvelope"], "payload"), o = pt(i.stagedEnvelope, ["ciphertext", "nonce", "wrap_meta"], "stagedEnvelope");
    (typeof o.ciphertext != "string" || o.ciphertext.length === 0 || typeof o.nonce != "string" || o.nonce.length === 0 || typeof o.wrap_meta != "string" || o.wrap_meta.length === 0) && Q("stagedEnvelope fields must be non-empty strings");
    const a = {
      ciphertext: o.ciphertext,
      nonce: o.nonce,
      wrap_meta: o.wrap_meta
    }, s = i.context;
    (!s || typeof s != "object" || Array.isArray(s)) && Q("context must be an object");
    const c = s.mode;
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
    ], l = c === "hd-seed" ? ["expectedAccounts", "enabledAccountCount"] : ["expectedPublicKey"], u = pt(s, [...d, ...l], "context");
    (u.v !== 1 || u.purpose !== Dy) && Q("unsupported verify context version or purpose"), (u.origin !== t.origin || u.rpId !== t.hostname) && Q("verify origin or RP does not match this sandbox");
    const f = ln(u.verifyChallengeId, "context.verifyChallengeId"), p = ln(u.secretId, "context.secretId"), h = Ha(u.name, "context.name", 256);
    Ka.test(h) || Q("context.name must be a valid vault secret name"), (typeof u.proofNonce != "string" || !ss.test(u.proofNonce)) && Q("context.proofNonce must be 64 lowercase hex characters"), (typeof u.stagedEnvelopeSha256 != "string" || !ss.test(u.stagedEnvelopeSha256)) && Q("context.stagedEnvelopeSha256 must be 64 lowercase hex characters");
    const g = $0(u.expiresAt);
    if (ct(g, n, 33e4), K0(a) !== u.stagedEnvelopeSha256)
      throw new y("upgrade_self_verify_failed", "staged envelope digest does not match context");
    let m, v, x;
    c === "keypair-secp256k1" ? m = Ua(u.expectedPublicKey, "context.expectedPublicKey") : c === "keypair-ed25519" ? m = xd(u.expectedPublicKey, "context.expectedPublicKey") : ((typeof u.enabledAccountCount != "number" || !Number.isInteger(u.enabledAccountCount) || u.enabledAccountCount < 1 || u.enabledAccountCount > br) && Q("context.enabledAccountCount must be an integer 1..20"), x = u.enabledAccountCount, v = Zi({ kind: "hd-seed", profile: Lo, accounts: u.expectedAccounts }).accounts);
    const b = GI(c, x), k = u.slots;
    (!Array.isArray(k) || k.length !== b.length || !b.every((U, L) => k[L] === U)) && Q("context.slots do not match the closed verification slot allowlist for this key");
    const K = {
      v: 1,
      purpose: Dy,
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
    return H0(a, K), {
      context: K,
      stagedEnvelope: a
    };
  } catch (r) {
    if (r instanceof y) throw r;
    Q("verify payload is not canonical JSON");
  }
}
function QI(e) {
  const t = ct(e.expiresAt), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new y("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  return {
    challenge: new Uint8Array(Ep(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(un(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function La(e, t) {
  try {
    const n = pt(e, ["id", "rawId", "type", "response"], "assertion"), r = un(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== Mu(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Q("assertion does not identify a frozen factor");
    const i = pt(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = un(i.clientDataJSON, 1, Ci), a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (a.type !== "webauthn.get" || a.challenge !== Mu(Ep(t)) || a.origin !== t.origin || a.crossOrigin !== void 0 && a.crossOrigin !== !1) && Q("assertion client data does not bind this upgrade key context");
    const s = un(i.authenticatorData, 37, Ci), c = se(new TextEncoder().encode(t.rpId));
    return ((s[32] & 5) !== 5 || !s.slice(0, 32).every((d, l) => d === c[l])) && Q("assertion RP or UP/UV flags are invalid"), un(i.signature, 1, Ci), i.userHandle !== null && un(i.userHandle, 0, Ci), ct(t.expiresAt), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof y && n.code !== "standard_upgrade_context_invalid" ? n : new y("authorization_result_invalid", "invalid standard upgrade key assertion");
  }
}
async function eP(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const c = await navigator.credentials.get({
      publicKey: QI(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!c) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: La(aa(c), e) };
  }
  const r = n.credentialIds ?? [n.credentialId];
  if (r.some((c) => !e.factors.some((d) => d.credentialId === c)))
    throw new y("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = ct(e.expiresAt), o = Math.min(12e4, Math.floor(i));
  if (o <= 0) throw new y("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const a = un(n.prfSalt, 16, 128), s = await yd(
    r.map((c) => ({ credentialId: c, prfSalt: a })),
    e.rpId,
    Ep(e),
    t,
    o
  );
  try {
    if (t.aborted) throw t.reason;
    return {
      kind: "standard-upgrade-unlock",
      assertion: La(s.assertion, e),
      prfOutput: J(s.prfOutput),
      prfSalt: J(s.prfSalt)
    };
  } finally {
    s.prfOutput.fill(0), a.fill(0);
  }
}
function tP() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upgk_${Mu(e)}`;
}
function As() {
  si += 1, He && Xt(He, "vault locked"), Ap("vault locked");
}
async function nP(e = Date.now()) {
  const t = ++si;
  He && Xt(He, "upgrade key session superseded");
  const n = await Mb();
  if (si !== t)
    throw n.destroy(), new y("upgrade_session_invalid", "sandbox upgrade key session was invalidated during initialization", !0);
  He && Xt(He, "upgrade key session superseded");
  const r = tP();
  return He = {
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
function Es(e, t = Date.now()) {
  if (!He || He.id !== e)
    throw new y("upgrade_session_invalid", "no active sandbox upgrade key session matches this id");
  if (t - He.createdAt > MI)
    throw si += 1, Xt(He, "upgrade key session expired"), new y("upgrade_session_expired", "sandbox upgrade key session expired", !0);
  return He;
}
function rP(e, t = Date.now()) {
  return Es(e, t).controller.signal;
}
async function iP(e, t, n, r = Date.now()) {
  const i = Es(e, r);
  i.unlockingWrapMeta = t;
  try {
    return await n();
  } finally {
    i.unlockingWrapMeta = null;
  }
}
function uc(e, t, n = Date.now()) {
  const r = Es(e, n);
  if (r.authorized !== null)
    throw new y("upgrade_session_used", "this sandbox upgrade key session was already authorized");
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new y(
      "upgrade_recipient_key_mismatch",
      "upgrade key context recipientPublicKeySha256 does not match this sandbox session key"
    );
}
function oP(e, t, n, r = Date.now()) {
  const i = Es(e, r);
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
async function aP(e) {
  const t = Es(e.upgradeSessionId, e.now);
  He = null, qo.set(t.id, t);
  try {
    hi(t);
    const n = t.authorized;
    if (!n)
      throw new y("upgrade_session_unauthorized", "sandbox upgrade key session has not been authorized");
    if (!ai(e.wrapMeta, n.wrapMeta))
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
        ), hi(t), i.length !== 32 || !Se.utils.isValidSecretKey(i))
          throw new y("upgrade_self_verify_failed", "reboxed secp256k1 key material is invalid");
        const l = G(Se.getPublicKey(i, !0));
        if (l !== r.expectedPublicKey)
          throw new y("upgrade_self_verify_failed", "reboxed secp256k1 public key mismatch");
        const u = { name: r.name, kind: "keypair", publicKey: l }, f = await $i(i, e.vmk, u);
        hi(t);
        const p = Ki(f, e.wrapMeta, u);
        return { name: r.name, mode: r.mode, envelope: p };
      }
      if (r.mode === "keypair-ed25519") {
        if (i = await t.keypair.openKeypairRaw(
          e.blindBox,
          e.requestId,
          r.name,
          "ed25519",
          r.expectedPublicKey
        ), hi(t), i.length !== 32)
          throw new y("upgrade_self_verify_failed", "reboxed ed25519 key material has invalid length");
        const l = G(Pt.getPublicKey(i));
        if (l !== r.expectedPublicKey)
          throw new y("upgrade_self_verify_failed", "reboxed ed25519 public key mismatch");
        const u = { name: r.name, kind: "keypair", publicKey: l, curve: "ed25519" }, f = await $i(i, e.vmk, u);
        hi(t);
        const p = Ki(f, e.wrapMeta, u);
        return { name: r.name, mode: r.mode, envelope: p };
      }
      if (i = await t.keypair.openHdSeedRaw(
        e.blindBox,
        e.requestId,
        r.name,
        r.expectedAccount0
      ), hi(t), i.length !== 64)
        throw new y("upgrade_self_verify_failed", "reboxed HD seed has invalid length");
      const a = Za(i);
      if (a[0].evm !== r.expectedAccount0.evm || a[0].bitcoin !== r.expectedAccount0.bitcoin || a[0].solana !== r.expectedAccount0.solana)
        throw new y("upgrade_self_verify_failed", "reboxed HD seed account-0 public keys mismatch");
      o = CA(i);
      const s = {
        name: r.name,
        kind: "hd-seed",
        hd: { kind: "hd-seed", profile: Lo, accounts: a }
      }, c = await $i(o, e.vmk, s);
      hi(t);
      const d = Ki(c, e.wrapMeta, s);
      return { name: r.name, mode: r.mode, envelope: d };
    } finally {
      i?.fill(0), o?.fill(0);
    }
  } finally {
    Xt(t, "upgrade key session completed");
  }
}
function z0(e) {
  if (e === void 0) {
    si += 1, He && Xt(He, "upgrade key session cancelled"), Ap("upgrade key session cancelled");
    return;
  }
  const t = He && He.id === e ? He : null, n = qo.get(e) ?? null;
  !t && !n || (si += 1, t && Xt(t, "upgrade key session cancelled"), n && n !== t && Xt(n, "upgrade key session cancelled"));
}
function sP(e) {
  const t = VI.exec(e);
  t || Q(`invalid HD verification slot: ${e}`);
  const n = Number(t[1]), r = t[2];
  return r === "evm" ? { derivation: { chain: "evm", account: n }, scheme: "ecdsa-secp256k1-recoverable" } : r === "solana" ? { derivation: { chain: "solana", account: n }, scheme: "ed25519" } : r === "btc:p2pkh" ? { derivation: { chain: "bitcoin", account: n, address_type: "p2pkh" }, scheme: "ecdsa-secp256k1-der" } : r === "btc:p2wpkh" ? { derivation: { chain: "bitcoin", account: n, address_type: "p2wpkh" }, scheme: "ecdsa-secp256k1-der" } : { derivation: { chain: "bitcoin", account: n, address_type: "p2tr" }, scheme: "schnorr-secp256k1-bip341-keypath" };
}
async function cP(e) {
  const { context: t, stagedEnvelope: n, vmk: r, activeWrapMeta: i } = e, o = K0(n);
  if (o !== t.stagedEnvelopeSha256)
    throw new y("upgrade_self_verify_failed", "staged envelope digest mismatch");
  const a = H0(n, t);
  if (!ai(a.vmkWrapMeta, i))
    throw new y("upgrade_root_mismatch", "staged envelope root disagrees with freshly unlocked Passkey root");
  const s = xn(t.name, a.recordMetadata);
  if (t.mode === "keypair-secp256k1") {
    const p = await Zt(a.sealed, r, s);
    try {
      if (p.length !== 32 || !Se.utils.isValidSecretKey(p))
        throw new y("upgrade_self_verify_failed", "reopened secp256k1 scalar is invalid");
      if (G(Se.getPublicKey(p, !0)) !== t.expectedPublicKey)
        throw new y("upgrade_self_verify_failed", "reopened secp256k1 public key disagrees with stored key");
      const g = {};
      for (const w of t.slots) {
        w !== "local:secp256k1:ecdsa" && w !== "local:secp256k1:taproot" && Q(`unsupported secp256k1 verification slot ${w}`);
        const m = Ml({
          verifyChallengeId: t.verifyChallengeId,
          secretId: t.secretId,
          name: t.name,
          proofNonceHex: t.proofNonce,
          actualEnvelopeSha256Hex: o,
          slot: w
        }), v = G(se(m)), x = w === "local:secp256k1:ecdsa" ? "ecdsa-secp256k1-recoverable" : "schnorr-secp256k1-bip341-keypath";
        g[w] = rs(p, v, x);
      }
      return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: g };
    } finally {
      p.fill(0);
    }
  }
  if (t.mode === "keypair-ed25519") {
    const p = await Zt(a.sealed, r, s);
    try {
      if (p.length !== 32)
        throw new y("upgrade_self_verify_failed", "reopened ed25519 seed has invalid length");
      if (G(Pt.getPublicKey(p)) !== t.expectedPublicKey)
        throw new y("upgrade_self_verify_failed", "reopened ed25519 public key disagrees with stored key");
      const g = {};
      for (const w of t.slots) {
        w !== "local:ed25519" && Q(`unsupported ed25519 verification slot ${w}`);
        const m = Ml({
          verifyChallengeId: t.verifyChallengeId,
          secretId: t.secretId,
          name: t.name,
          proofNonceHex: t.proofNonce,
          actualEnvelopeSha256Hex: o,
          slot: w
        });
        g[w] = ld(p, G(m));
      }
      return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: g };
    } finally {
      p.fill(0);
    }
  }
  const c = t.expectedAccounts;
  if (!c)
    throw new y("upgrade_self_verify_failed", "staged envelope metadata is not an HD wallet");
  const d = Zi(a.recordMetadata), l = await Zt(a.sealed, r, s);
  let u;
  try {
    u = Pb(l);
    const p = Za(u);
    for (let h = 0; h < br; h += 1) {
      const g = p[h], w = d.accounts[h], m = c[h];
      if (g.evm !== w.evm || g.bitcoin !== w.bitcoin || g.bitcoin_p2pkh !== w.bitcoin_p2pkh || g.bitcoin_p2wpkh !== w.bitcoin_p2wpkh || g.solana !== w.solana || g.evm !== m.evm || g.bitcoin !== m.bitcoin || g.bitcoin_p2pkh !== m.bitcoin_p2pkh || g.bitcoin_p2wpkh !== m.bitcoin_p2wpkh || g.solana !== m.solana)
        throw new y("upgrade_self_verify_failed", `reopened HD seed disagrees at account ${h}`);
    }
  } finally {
    l.fill(0), u?.fill(0);
  }
  Wf(n);
  const f = {};
  for (const p of t.slots) {
    const { derivation: h, scheme: g } = sP(p), w = d.accounts[h.account], m = h.chain === "bitcoin" ? h.address_type : void 0, v = m === "p2pkh" ? w.bitcoin_p2pkh : m === "p2wpkh" ? w.bitcoin_p2wpkh : w[h.chain], x = {
      selection: h,
      publicKey: v,
      path: Ga(h.chain, h.account, m),
      ...m && m !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: w.bitcoin_p2pkh, p2wpkh: w.bitcoin_p2wpkh, p2tr: w.bitcoin } } : {}
    }, b = Ml({
      verifyChallengeId: t.verifyChallengeId,
      secretId: t.secretId,
      name: t.name,
      proofNonceHex: t.proofNonce,
      actualEnvelopeSha256Hex: o,
      slot: p
    });
    f[p] = await sl(
      { sealed: a.sealed, vmk: r, context: s, identity: x },
      (k) => g === "ed25519" ? ld(k, G(b)) : rs(k, G(se(b)), g)
    );
  }
  return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: f };
}
function dP(e) {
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
function lP(e) {
  return {
    name: e.name,
    mode: e.mode,
    ...e.enabledAccountCount !== void 0 ? { enabledAccountCount: e.enabledAccountCount } : {},
    addresses: qI(e)
  };
}
function N0(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgradeKey: dP(e),
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function M0(e, t = {}) {
  return {
    title: "standardUpgradeKey.verifyTitle",
    subtitle: "standardUpgradeKey.verifySubtitle",
    confirmLabel: "standardUpgradeKey.verifyConfirm",
    standardUpgradeKey: lP(e),
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function Dl(e, t, n) {
  const r = document.createElement("div");
  r.className = "compact-address-row";
  const i = document.createElement("span");
  i.className = "compact-address-label", Re(i, t);
  const o = document.createElement("span");
  o.className = "compact-address-value", Re(o, n), r.append(i, o), e.append(r);
}
function uP(e, t) {
  Re(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  r.className = "compact-secret-name", Re(r, t.name), n.append(r);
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
  a.className = "compact-address-list", t.addresses.eth && Dl(a, "ETH", t.addresses.eth), t.addresses.btc_taproot && Dl(a, "BTC", t.addresses.btc_taproot), t.addresses.solana && Dl(a, "SOL", t.addresses.solana), n.append(a), e.append(n);
}
const cs = "苹果「密码」", ds = "Apple Passwords";
function ci(e, t) {
  if (e !== void 0) {
    if (e === null || e === "unknown") return null;
    switch (e) {
      case "apple_passwords":
        return t === "zh" ? cs : ds;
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
function Go(e) {
  return typeof e != "string" || e.length === 0 ? !1 : Number.isFinite(Date.parse(e));
}
function fP(e, t) {
  return !Go(e) || !Go(t) ? !1 : new Date(e).toDateString() === new Date(t).toDateString();
}
function Du(e, t, n = Date.now()) {
  const r = new Date(e), i = n - r.getTime() > 365 * 864e5, o = t === "zh" ? "zh-CN" : "en-US", a = new Intl.DateTimeFormat(o, {
    month: "long",
    day: "numeric",
    ...i ? { year: "numeric" } : {}
  }).format(r);
  return t === "zh" ? a.replace(/\d+/g, " $& ").trim() : a;
}
function Sd(e, t) {
  const n = t === "zh" ? "zh-CN" : "en-US";
  return new Intl.DateTimeFormat(n, { hour: "numeric", minute: "2-digit" }).format(new Date(e));
}
function _d(e, t, n) {
  if (!t) return !1;
  const r = ci(e.providerId, n), i = ci(t.providerId, n);
  return r || i || !Go(e.createdAt) || !Go(t.createdAt) ? !1 : fP(e.createdAt, t.createdAt);
}
const pP = /^(?=[A-Za-z0-9])/, hP = /(?<=[A-Za-z0-9])$/;
function ls(e) {
  return e.replace(pP, " ").replace(hP, " ");
}
function Ad(e, t) {
  if (!e || e.providerId === void 0)
    return t === "zh" ? cs : ds;
  const n = ci(e.providerId, t);
  return n ? t === "zh" ? ls(n) : n : null;
}
function Bc(e) {
  return !e || e.providerId === void 0 || e.providerId === "apple_passwords";
}
function yP(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "现有通行密钥" : "your existing passkey";
  const i = ci(e.providerId, t);
  if (i) return i;
  if (!Go(e.createdAt))
    return t === "zh" ? "现有通行密钥" : "your existing passkey";
  const o = Du(e.createdAt, t, r);
  return t === "zh" ? `${_d(e, n, t) ? `${o} ${Sd(e.createdAt, t)} ` : o}建的通行密钥` : _d(e, n, t) ? `passkey created ${o} at ${Sd(e.createdAt, t)}` : `passkey created ${o}`;
}
function D0(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "另一把通行密钥" : "the other passkey";
  const i = ci(e.providerId, t);
  if (i) return t === "zh" ? ls(i) : i;
  const o = yP(e, t, n, r);
  return t === "zh" ? `「${o}」` : `the ${o}`;
}
function Fy(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "旧通行密钥" : "the old passkey";
  const i = ci(e.providerId, t);
  return i ? t === "zh" ? `存在${ls(i)}里的那把` : `the passkey in ${i}` : D0(e, t, n, r);
}
function F0(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "另一把" : "the other passkey";
  const i = ci(e.providerId, t);
  return i ? t === "zh" ? ls(i) : i : Go(e.createdAt) ? t === "zh" ? _d(e, n, t) ? ` ${Sd(e.createdAt, t)} 那把` : ls(`${Du(e.createdAt, t, r)}那把`) : _d(e, n, t) ? `the ${Sd(e.createdAt, t)} passkey` : `the ${Du(e.createdAt, t, r)} passkey` : t === "zh" ? "另一把" : "the other passkey";
}
function Zo(e, t) {
  return Be(`${ee("passkeyTwoKeys.step", { step: e })} · ${t}`);
}
function j0(e, t = {}) {
  if (e.mode === "add") {
    const n = t.uiContext?.firstKey ?? (t.existingProviderId !== void 0 ? { providerId: t.existingProviderId === null ? void 0 : t.existingProviderId } : void 0);
    return {
      title: "passkeyTwoKeys.addTitle",
      subtitle: Zo(1, e.vaultHost),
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
    const n = _s(), r = t.twoKey ?? !!t.uiContext?.otherKey, i = t.uiContext?.targetKey, o = r ? t.uiContext?.otherKey ?? (t.existingProviderId !== void 0 ? { providerId: t.existingProviderId === null ? void 0 : t.existingProviderId } : void 0) : null, a = r ? Ye("passkeyTwoKeys.replaceStep1ConfirmTwo", {
      otherShort: F0(o ?? void 0, n, i)
    }) : "passkeyTwoKeys.replaceStep1ConfirmOne";
    return {
      title: "passkeyTwoKeys.replaceTitle",
      subtitle: Zo(1, e.vaultHost),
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
function Fu(e, t = {}) {
  if (t.mode === "add") {
    const n = t.uiContext?.firstKey ?? (t.existingProviderId !== void 0 ? { providerId: t.existingProviderId === null ? void 0 : t.existingProviderId } : void 0), r = t.refusal === "legacy-apple-unconfirmed" && t.confirmAttemptId !== void 0;
    return {
      title: "passkeyTwoKeys.addStep2Title",
      subtitle: Zo(2, e),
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
      subtitle: Zo(2, e),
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
function wP(e, t = {}) {
  return {
    title: "passkeyTwoKeys.revokeTitle",
    subtitle: Be(e),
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
function V0(e, t = {}) {
  return e.mode === "add" ? {
    title: "passkeyTwoKeys.addStep3Title",
    subtitle: Zo(3, e.vaultHost),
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
    subtitle: Zo(3, e.vaultHost),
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
function jy(e) {
  return {
    title: e.outcome === "unknown" ? "passkeyTwoKeys.expiredUnknownTitle" : "passkeyTwoKeys.expiredTitle",
    subtitle: Be(e.vaultHost),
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
function gP() {
  return {
    title: "passkeyRotate.tap2Title",
    subtitle: "passkeyRotate.tap2Step",
    status: "passkeyRotate.tap2Waiting"
  };
}
function fc(e, t, n) {
  const r = document.createElement("div");
  r.className = "compact-fact-row";
  const i = document.createElement("dt");
  i.className = "compact-fact-label", ue(i, t);
  const o = document.createElement("dd");
  o.className = "raw" in n && n.mono ? "compact-fact-value compact-fact-mono" : "compact-fact-value", "raw" in n ? Re(o, n.raw) : ue(o, n.key, n.params), r.append(i, o), e.append(r);
}
function Ke(e, t) {
  const n = document.createElement("p");
  return t && (n.className = t), "raw" in e ? Re(n, e.raw) : ue(n, e.key, e.params), n;
}
function Vy(e, t) {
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
function Wy(e, t, n) {
  const r = _s(), i = Ad(t, r);
  if (Bc(t)) {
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
function qy(e, t, n) {
  const r = _s(), i = Ad(n.stays, r), o = document.createElement("p");
  if (o.className = "pk-two-alert", o.setAttribute("role", "alert"), t === "held") {
    ue(o, "passkeyTwoKeys.refusedHeld"), e.append(o);
    return;
  }
  if (t === "unsupported") {
    ue(o, "passkeyTwoKeys.refusedUnsupported"), e.append(o), e.append(Ke({ key: "passkeyTwoKeys.refusedUnsupportedAside" }, "pk-two-aside"));
    return;
  }
  if (t === "legacy-apple-unconfirmed") {
    const s = r === "zh" ? cs : ds;
    ue(
      o,
      n.mode === "add" ? "passkeyTwoKeys.legacyAppleErrorAdd" : "passkeyTwoKeys.legacyAppleErrorReplace"
    ), e.append(o), e.append(Ke({ key: "passkeyTwoKeys.refusedLeftBehind", params: { place: s } }, "pk-two-aside"));
    return;
  }
  const a = i ?? (r === "zh" ? cs : ds);
  ue(
    o,
    n.mode === "add" ? "passkeyTwoKeys.refusedSamePlaceAdd" : "passkeyTwoKeys.refusedSamePlaceReplace",
    { taken: a }
  ), e.append(o), e.append(
    Ke({ key: "passkeyTwoKeys.refusedLeftBehind", params: { place: a.trimStart() } }, "pk-two-aside")
  );
}
function Gy(e, t) {
  const n = document.createElement("div");
  n.className = "pk-two-busy", n.setAttribute("role", "status");
  const r = document.createElement("span");
  r.className = "pk-two-spinner", r.setAttribute("aria-hidden", "true");
  const i = document.createElement("span");
  ue(i, t), n.append(r, i), e.append(n);
}
function yo(e, t) {
  if (Re(e, ""), t.stage === "authorize" || t.stage === "create" || t.stage === "verify") {
    const i = document.createElement("dl");
    i.className = "compact-facts", fc(i, "passkeyRotate.vault", { raw: t.vaultHost, mono: !0 }), t.stage === "authorize" ? fc(i, "passkeyRotate.tap1ProtectedItems", {
      key: t.protectedCount === 1 ? "passkeyRotate.tap1ProtectedCountOne" : "passkeyRotate.tap1ProtectedCountMany",
      params: { count: t.protectedCount }
    }) : t.stage === "create" ? fc(i, "passkeyRotate.tap2OldPasskey", {
      key: "passkeyRotate.tap2OldPasskeyValue"
    }) : fc(i, "passkeyRotate.tap3AfterVerify", {
      key: "passkeyRotate.tap3AfterVerifyValue"
    }), e.append(i);
    return;
  }
  const n = document.createElement("div");
  n.className = "pk-two-body";
  const r = _s();
  if (t.stage === "two-keys-add-step1") {
    n.append(Ke({ key: "passkeyTwoKeys.addStep1Body" }));
    const i = Ad(t.firstKey, r), o = Bc(t.firstKey);
    if (i) {
      const a = o ? r === "zh" ? " 1Password " : "1Password" : r === "zh" ? cs : ds;
      n.append(Ke({ key: "passkeyTwoKeys.addStep1Separate", params: { suggested: a, taken: i } }));
    } else
      n.append(Ke({ key: "passkeyTwoKeys.addStep1SeparateUnknown" }));
    o && Vy(n, t.placesOpen), e.append(n);
    return;
  }
  if (t.stage === "two-keys-add-step2") {
    Wy(n, t.firstKey, t.phone), Bc(t.firstKey) && Vy(n, t.placesOpen), t.refusal && qy(n, t.refusal, { mode: "add", stays: t.firstKey }), e.append(n);
    return;
  }
  if (t.stage === "two-keys-add-step3") {
    const i = ci(t.newProviderId, r);
    if (n.append(
      Ke(i ? { key: "passkeyTwoKeys.addStep3BodyPlace", params: { place: i } } : { key: "passkeyTwoKeys.addStep3Body" })
    ), t.failed) {
      const o = document.createElement("p");
      o.className = "pk-two-alert", o.setAttribute("role", "alert"), ue(o, "passkeyTwoKeys.addStep3Failed"), n.append(o);
    }
    e.append(n);
    return;
  }
  if (t.stage === "two-keys-replace-step1") {
    const i = Fy(t.targetKey, r, t.otherKey);
    if (n.append(Ke({ key: "passkeyTwoKeys.replaceStep1Lead", params: { oldKey: i } }, "pk-two-lead")), t.twoKey) {
      const o = F0(t.otherKey ?? void 0, r, t.targetKey).trim();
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
      const i = Ad(t.otherKey ?? void 0, r);
      i && !Bc(t.otherKey ?? void 0) ? n.append(Ke({ key: "passkeyTwoKeys.replaceStep2OtherWhere", params: { taken: i } })) : Wy(n, t.otherKey ?? void 0, t.phone);
    }
    t.refusal && qy(n, t.refusal, { mode: "replace", stays: t.otherKey ?? void 0 }), e.append(n);
    return;
  }
  if (t.stage === "two-keys-revoke") {
    const i = Fy(t.targetKey, r, t.otherKey), o = D0(t.otherKey, r, t.targetKey);
    n.append(Ke({ key: "passkeyTwoKeys.revokeLead", params: { oldKey: i } }, "pk-two-lead")), n.append(Ke({ key: "passkeyTwoKeys.revokeBody", params: { otherKey: o } })), e.append(n);
    return;
  }
  if (t.stage === "two-keys-replace-step3") {
    if (n.append(Ke({ key: "passkeyTwoKeys.replaceStep3Body" })), t.failed) {
      const i = document.createElement("p");
      i.className = "pk-two-alert", i.setAttribute("role", "alert"), ue(i, "passkeyTwoKeys.addStep3Failed"), n.append(i);
    }
    e.append(n);
    return;
  }
  if (t.stage === "two-keys-preparing") {
    Gy(n, "passkeyTwoKeys.preparingBusy"), e.append(n);
    return;
  }
  if (t.stage === "two-keys-reencrypting") {
    Gy(n, "passkeyTwoKeys.reencryptingBusy"), e.append(n);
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
let Ip = null, Pp = 0;
function mP(e) {
  Ip = e;
}
function bt() {
  return Date.now() < Pp;
}
function bP() {
  Pp = Date.now() + 150, Ip?.("ui.show");
}
function vP() {
  Pp = 0, Ip?.("ui.hide");
}
function kP() {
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
function W0(e) {
  e.querySelectorAll(".dynamic").forEach((t) => t.remove());
}
function Be(e) {
  return { text: e };
}
function Ye(e, t) {
  return { key: e, params: t };
}
function ne(e, t) {
  if (typeof t == "string") {
    ue(e, t);
    return;
  }
  if ("text" in t) {
    Re(e, t.text);
    return;
  }
  ue(e, t.key, t.params);
}
function sn(e, t, n) {
  const r = kP();
  return document.body.classList.add("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm"), bP(), r.card.classList.remove("confirm-card"), r.card.classList.remove("compact-card"), ne(r.title, e), ne(r.subtitle, t), n ? ne(r.body, n) : Re(r.body, ""), W0(r.card), r;
}
function cl() {
  document.body.classList.remove("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm");
  const e = document.getElementById("page")?.querySelector(".card");
  e && (e.classList.remove("confirm-card"), e.classList.remove("compact-card"), W0(e)), vP();
}
function pe(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic"), (e.querySelector(".card-scroll") ?? e).append(t);
}
function Zy(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic");
  const n = e.querySelector(".card-footer");
  if (!n) throw new Error("sandbox confirmation footer is unavailable");
  n.append(t);
}
function xP(e) {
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
function q0(e) {
  const t = document.createElement("div");
  t.className = "confirmation-details";
  for (const n of e.rows) {
    const r = document.createElement("div");
    r.className = "detail-row";
    const i = document.createElement("span");
    i.className = "detail-label", ne(i, n.label), r.append(i, xP(n)), t.append(r);
  }
  return t;
}
function SP(e, t, n) {
  if (Re(e, ""), e.append(q0(t)), n) {
    const r = document.createElement("p");
    r.className = "confirmation-note", ne(r, n), e.append(r);
  }
}
function kt(e) {
  const t = document.createElement("button");
  return t.type = "button", t.className = "action dynamic", ne(t, e), t;
}
function Ed(e = Be("")) {
  const t = document.createElement("p");
  return t.className = "setup-status dynamic", ne(t, e), t;
}
let pc = null;
const ju = /* @__PURE__ */ new Set();
function _P(e) {
  return ju.add(e), () => ju.delete(e);
}
function G0() {
  return new Error("operation-superseded");
}
function AP(e) {
  const t = e.reason;
  return t instanceof Error ? t : G0();
}
function St(e, t = {}) {
  for (const r of ju) r(t);
  pc?.abort(G0());
  const n = new AbortController();
  return pc = n, Promise.resolve().then(() => e(n.signal)).finally(() => {
    pc === n && (pc = null);
  });
}
function Xe(e, t, n, r) {
  const i = sn(e.title, e.subtitle, e.review ? void 0 : e.body);
  document.body.classList.add("confirming"), i.card.classList.add("confirm-card"), e.compact && (document.body.classList.add("compact-confirm"), i.card.classList.add("compact-card")), e.standardReveal ? xI(i.body, e.standardReveal) : e.standardUpgrade ? SI(i.body, e.standardUpgrade) : e.standardUpgradeKey ? uP(i.body, e.standardUpgradeKey) : e.passkeyRotate ? yo(i.body, e.passkeyRotate) : e.policyDowngrade ? pI(i.body, e.policyDowngrade) : e.review ? bI(i.body, e.review, {
    session: e.reviewSession,
    rows: e.details && q0(e.details)
  }) : e.details && SP(i.body, e.details, e.body);
  const o = kt(e.confirmLabel), a = e.hideCancel ? null : kt("common.cancel");
  return a && (a.classList.add("secondary"), Zy(i.card, a)), Zy(i.card, o), o.disabled = !0, new Promise((s, c) => {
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
      h(() => c(AP(t)));
    }, p = (g) => {
      g.key === "Escape" && h(() => c(new Error("operation-cancelled")));
    }, h = (g) => {
      d || (d = !0, clearTimeout(u), l?.dispose(), t.removeEventListener("abort", f), e.hideCancel && typeof window < "u" && typeof window.removeEventListener == "function" && window.removeEventListener("keydown", p), cl(), g());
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
function Id(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function EP(e) {
  return new Promise((t, n) => {
    const r = () => n(Id(e));
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function Fl(e) {
  if (e?.aborted) throw Id(e);
}
async function Z0(e) {
  const t = lp(e.wrapMeta), n = Xr(t.wrapMeta);
  let r;
  try {
    const i = await Promise.race([
      jo(n, e.currentRpId, e.abortSignal, e.preferredCredentialId).then(
        (o) => {
          if (e.abortSignal?.aborted)
            throw o.prfOutput.fill(0), Id(e.abortSignal);
          return o;
        },
        (o) => {
          throw e.abortSignal?.aborted ? Id(e.abortSignal) : o;
        }
      ),
      ...e.abortSignal ? [EP(e.abortSignal)] : []
    ]);
    return r = i.prfOutput, await Is({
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
async function Is(e) {
  const t = lp(e.wrapMeta);
  let n;
  try {
    Fl(e.abortSignal);
    const r = await Xf(t.wrapMeta, {
      kind: "passkey",
      prfOutput: e.assertion.prfOutput,
      prfSalt: e.assertion.prfSalt,
      ...e.assertion.credentialId ? { credentialId: e.assertion.credentialId } : {},
      ...e.assertion.uv !== void 0 ? { uv: e.assertion.uv } : {},
      ...e.assertion.authFlags ? { authFlags: e.assertion.authFlags } : {}
    });
    n = r.vmk, Fl(e.abortSignal);
    const { rootSha256: i, rootUnlockProof: o } = await eE(n, t.wrapMeta);
    Fl(e.abortSignal);
    const a = a0({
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
function IP(e) {
  if (typeof e != "object" || e === null)
    throw new y("invalid_payload", "request payload must be an object");
  return e;
}
function PP(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new y("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function Yy(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new y("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function TP(e) {
  const t = IP(e), n = t.kind === "keypair" ? "keypair" : t.kind === "static" ? "static" : null;
  if (!n) throw new y("invalid_payload", "kind must be static or keypair");
  const r = Yy(t.name, "name");
  if (t.rootMetadata !== void 0) throw new y("invalid_payload", "seal cannot set vault root metadata");
  const i = PP(t.wrapMeta, "wrapMeta");
  if (n === "static") {
    if (t.curve !== void 0) throw new y("invalid_payload", "static seal cannot carry a curve");
    if (t.inputMode !== "parent-value")
      throw new y("invalid_payload", "static seal inputMode must be parent-value");
    return {
      name: r,
      kind: "static",
      inputMode: "parent-value",
      value: Yy(t.value, "value"),
      wrapMeta: i
    };
  }
  if (t.inputMode !== void 0)
    throw new y("invalid_payload", "keypair seal is generate-only and does not accept inputMode");
  if (t.value !== void 0)
    throw new y("invalid_payload", "keypair seal cannot accept parent-provided private key material");
  let o;
  try {
    o = vr(t.curve);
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
const CP = "1.2.3";
let rn = class Vu extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof Vu ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof Vu && n.cause.docsPath || n.docsPath, o = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...i ? [`Docs: https://abitype.dev${i}`] : [],
      ...r ? [`Details: ${r}`] : [],
      `Version: abitype@${CP}`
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
function kr(e, t) {
  return e.exec(t)?.groups;
}
const Y0 = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, X0 = /^u?int(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/, J0 = /^\(.+?\).*?$/, Xy = /^tuple(?<array>(\[(\d*)\])*)$/;
function Wu(e) {
  let t = e.type;
  if (Xy.test(e.type) && "components" in e) {
    t = "(";
    const n = e.components.length;
    for (let i = 0; i < n; i++) {
      const o = e.components[i];
      t += Wu(o), i < n - 1 && (t += ", ");
    }
    const r = kr(Xy, e.type);
    return t += `)${r?.array || ""}`, Wu({
      ...e,
      type: t
    });
  }
  return "indexed" in e && e.indexed && (t = `${t} indexed`), e.name ? `${t} ${e.name}` : t;
}
function wa(e) {
  let t = "";
  const n = e.length;
  for (let r = 0; r < n; r++) {
    const i = e[r];
    t += Wu(i), r !== n - 1 && (t += ", ");
  }
  return t;
}
function OP(e) {
  return e.type === "function" ? `function ${e.name}(${wa(e.inputs)})${e.stateMutability && e.stateMutability !== "nonpayable" ? ` ${e.stateMutability}` : ""}${e.outputs?.length ? ` returns (${wa(e.outputs)})` : ""}` : e.type === "event" ? `event ${e.name}(${wa(e.inputs)})` : e.type === "error" ? `error ${e.name}(${wa(e.inputs)})` : e.type === "constructor" ? `constructor(${wa(e.inputs)})${e.stateMutability === "payable" ? " payable" : ""}` : e.type === "fallback" ? `fallback() external${e.stateMutability === "payable" ? " payable" : ""}` : "receive() external payable";
}
const Q0 = /^error (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function RP(e) {
  return Q0.test(e);
}
function BP(e) {
  return kr(Q0, e);
}
const ev = /^event (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function $P(e) {
  return ev.test(e);
}
function KP(e) {
  return kr(ev, e);
}
const tv = /^function (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)(?: (?<scope>external|public{1}))?(?: (?<stateMutability>pure|view|nonpayable|payable{1}))?(?: returns\s?\((?<returns>.*?)\))?$/;
function HP(e) {
  return tv.test(e);
}
function UP(e) {
  return kr(tv, e);
}
const nv = /^struct (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*) \{(?<properties>.*?)\}$/;
function rv(e) {
  return nv.test(e);
}
function LP(e) {
  return kr(nv, e);
}
const iv = /^constructor\((?<parameters>.*?)\)(?:\s(?<stateMutability>payable{1}))?$/;
function zP(e) {
  return iv.test(e);
}
function NP(e) {
  return kr(iv, e);
}
const ov = /^fallback\(\) external(?:\s(?<stateMutability>payable{1}))?$/;
function MP(e) {
  return ov.test(e);
}
function DP(e) {
  return kr(ov, e);
}
const FP = /^receive\(\) external payable$/;
function jP(e) {
  return FP.test(e);
}
const VP = /* @__PURE__ */ new Set(["indexed"]), qu = /* @__PURE__ */ new Set([
  "calldata",
  "memory",
  "storage"
]);
class WP extends rn {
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
class qP extends rn {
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
class GP extends rn {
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
class ZP extends rn {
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
class YP extends rn {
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
class XP extends rn {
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
class JP extends rn {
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
class sa extends rn {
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
class QP extends rn {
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
class eT extends rn {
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
class tT extends rn {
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
class nT extends rn {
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
function rT(e, t, n) {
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
const jl = /* @__PURE__ */ new Map([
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
function iT(e, t = {}) {
  if (HP(e))
    return oT(e, t);
  if ($P(e))
    return aT(e, t);
  if (RP(e))
    return sT(e, t);
  if (zP(e))
    return cT(e, t);
  if (MP(e))
    return dT(e);
  if (jP(e))
    return {
      type: "receive",
      stateMutability: "payable"
    };
  throw new QP({ signature: e });
}
function oT(e, t = {}) {
  const n = UP(e);
  if (!n)
    throw new sa({ signature: e, type: "function" });
  const r = fn(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(Vi(r[s], {
      modifiers: qu,
      structs: t,
      type: "function"
    }));
  const a = [];
  if (n.returns) {
    const s = fn(n.returns), c = s.length;
    for (let d = 0; d < c; d++)
      a.push(Vi(s[d], {
        modifiers: qu,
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
function aT(e, t = {}) {
  const n = KP(e);
  if (!n)
    throw new sa({ signature: e, type: "event" });
  const r = fn(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(Vi(r[a], {
      modifiers: VP,
      structs: t,
      type: "event"
    }));
  return { name: n.name, type: "event", inputs: i };
}
function sT(e, t = {}) {
  const n = BP(e);
  if (!n)
    throw new sa({ signature: e, type: "error" });
  const r = fn(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(Vi(r[a], { structs: t, type: "error" }));
  return { name: n.name, type: "error", inputs: i };
}
function cT(e, t = {}) {
  const n = NP(e);
  if (!n)
    throw new sa({ signature: e, type: "constructor" });
  const r = fn(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(Vi(r[a], { structs: t, type: "constructor" }));
  return {
    type: "constructor",
    stateMutability: n.stateMutability ?? "nonpayable",
    inputs: i
  };
}
function dT(e) {
  const t = DP(e);
  if (!t)
    throw new sa({ signature: e, type: "fallback" });
  return {
    type: "fallback",
    stateMutability: t.stateMutability ?? "nonpayable"
  };
}
const lT = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*(?:\spayable)?)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, uT = /^\((?<type>.+?)\)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, fT = /^u?int$/;
function Vi(e, t) {
  const n = rT(e, t?.type, t?.structs);
  if (jl.has(n))
    return jl.get(n);
  const r = J0.test(e), i = kr(r ? uT : lT, e);
  if (!i)
    throw new GP({ param: e });
  if (i.name && hT(i.name))
    throw new ZP({ param: e, name: i.name });
  const o = i.name ? { name: i.name } : {}, a = i.modifier === "indexed" ? { indexed: !0 } : {}, s = t?.structs ?? {};
  let c, d = {};
  if (r) {
    c = "tuple";
    const u = fn(i.type), f = [], p = u.length;
    for (let h = 0; h < p; h++)
      f.push(Vi(u[h], { structs: s }));
    d = { components: f };
  } else if (i.type in s)
    c = "tuple", d = { components: s[i.type] };
  else if (fT.test(i.type))
    c = `${i.type}256`;
  else if (i.type === "address payable")
    c = "address";
  else if (c = i.type, t?.type !== "struct" && !av(c))
    throw new qP({ type: c });
  if (i.modifier) {
    if (!t?.modifiers?.has?.(i.modifier))
      throw new YP({
        param: e,
        type: t?.type,
        modifier: i.modifier
      });
    if (qu.has(i.modifier) && !yT(c, !!i.array))
      throw new XP({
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
  return jl.set(n, l), l;
}
function fn(e, t = [], n = "", r = 0) {
  const i = e.trim().length;
  for (let o = 0; o < i; o++) {
    const a = e[o], s = e.slice(o + 1);
    switch (a) {
      case ",":
        return r === 0 ? fn(s, [...t, n.trim()]) : fn(s, t, `${n}${a}`, r);
      case "(":
        return fn(s, t, `${n}${a}`, r + 1);
      case ")":
        return fn(s, t, `${n}${a}`, r - 1);
      default:
        return fn(s, t, `${n}${a}`, r);
    }
  }
  if (n === "")
    return t;
  if (r !== 0)
    throw new nT({ current: n, depth: r });
  return t.push(n.trim()), t;
}
function av(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || Y0.test(e) || X0.test(e);
}
const pT = /^(?:after|alias|anonymous|apply|auto|byte|calldata|case|catch|constant|copyof|default|defined|error|event|external|false|final|function|immutable|implements|in|indexed|inline|internal|let|mapping|match|memory|mutable|null|of|override|partial|private|promise|public|pure|reference|relocatable|return|returns|sizeof|static|storage|struct|super|supports|switch|this|true|try|typedef|typeof|var|view|virtual)$/;
function hT(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || e === "tuple" || Y0.test(e) || X0.test(e) || pT.test(e);
}
function yT(e, t) {
  return t || e === "bytes" || e === "string" || e === "tuple";
}
function wT(e) {
  const t = {}, n = e.length;
  for (let a = 0; a < n; a++) {
    const s = e[a];
    if (!rv(s))
      continue;
    const c = LP(s);
    if (!c)
      throw new sa({ signature: s, type: "struct" });
    const d = c.properties.split(";"), l = [], u = d.length;
    for (let f = 0; f < u; f++) {
      const h = d[f].trim();
      if (!h)
        continue;
      const g = Vi(h, {
        type: "struct"
      });
      l.push(g);
    }
    if (!l.length)
      throw new eT({ signature: s });
    t[c.name] = l;
  }
  const r = {}, i = Object.entries(t), o = i.length;
  for (let a = 0; a < o; a++) {
    const [s, c] = i[a];
    r[s] = sv(c, t);
  }
  return r;
}
const gT = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*)(?<array>(?:\[\d*?\])+?)?$/;
function sv(e = [], t = {}, n = /* @__PURE__ */ new Set()) {
  const r = [], i = e.length;
  for (let o = 0; o < i; o++) {
    const a = e[o];
    if (J0.test(a.type))
      r.push(a);
    else {
      const c = kr(gT, a.type);
      if (!c?.type)
        throw new JP({ abiParameter: a });
      const { array: d, type: l } = c;
      if (l in t) {
        if (n.has(l))
          throw new tT({ type: l });
        r.push({
          ...a,
          type: `tuple${d ?? ""}`,
          components: sv(t[l], t, /* @__PURE__ */ new Set([...n, l]))
        });
      } else if (av(l))
        r.push(a);
      else
        throw new WP({ type: l });
    }
  }
  return r;
}
function mT(e) {
  const t = wT(e), n = [], r = e.length;
  for (let i = 0; i < r; i++) {
    const o = e[i];
    rv(o) || n.push(iT(o, t));
  }
  return n;
}
function cv(e, { includeName: t = !1 } = {}) {
  return e ? e.map((n) => bT(n, { includeName: t })).join(t ? ", " : ",") : "";
}
function bT(e, { includeName: t }) {
  return e.type.startsWith("tuple") ? `(${cv(e.components, { includeName: t })})${e.type.slice(5)}` : e.type + (t && e.name ? ` ${e.name}` : "");
}
function Ps(e, { strict: t = !0 } = {}) {
  return !e || typeof e != "string" ? !1 : t ? /^0x[0-9a-fA-F]*$/.test(e) : e.startsWith("0x");
}
function et(e) {
  return Ps(e, { strict: !1 }) ? Math.ceil((e.length - 2) / 2) : e.length;
}
const dv = "2.54.6";
let Vl = {
  getDocsUrl: ({ docsBaseUrl: e, docsPath: t = "", docsSlug: n }) => t ? `${e ?? "https://viem.sh"}${t}${n ? `#${n}` : ""}` : void 0,
  version: `viem@${dv}`
};
class fe extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof fe ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof fe && n.cause.docsPath || n.docsPath, o = Vl.getDocsUrl?.({ ...n, docsPath: i }), a = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...o ? [`Docs: ${o}`] : [],
      ...r ? [`Details: ${r}`] : [],
      ...Vl.version ? [`Version: ${Vl.version}`] : []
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
    }), this.details = r, this.docsPath = i, this.metaMessages = n.metaMessages, this.name = n.name ?? this.name, this.shortMessage = t, this.version = dv;
  }
  walk(t) {
    return lv(this, t);
  }
}
function lv(e, t) {
  return t?.(e) ? e : e && typeof e == "object" && "cause" in e && e.cause !== void 0 ? lv(e.cause, t) : t ? null : e;
}
class vT extends fe {
  constructor({ data: t, params: n, size: r }) {
    super([`Data size of ${r} bytes is too small for given parameters.`].join(`
`), {
      metaMessages: [
        `Params: (${cv(n, { includeName: !0 })})`,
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
class kT extends fe {
  constructor({ cause: t } = {}) {
    super('Cannot decode zero data ("0x") with ABI parameters.', {
      name: "AbiDecodingZeroDataError",
      cause: t
    });
  }
}
class xT extends fe {
  constructor({ expectedLength: t, givenLength: n, type: r }) {
    super([
      `ABI encoding array length mismatch for type ${r}.`,
      `Expected length: ${t}`,
      `Given length: ${n}`
    ].join(`
`), { name: "AbiEncodingArrayLengthMismatchError" });
  }
}
class ST extends fe {
  constructor({ expectedSize: t, value: n }) {
    super(`Size of bytes "${n}" (bytes${et(n)}) does not match expected size (bytes${t}).`, { name: "AbiEncodingBytesSizeMismatchError" });
  }
}
class _T extends fe {
  constructor({ expectedLength: t, givenLength: n }) {
    super([
      "ABI encoding params/values length mismatch.",
      `Expected length (params): ${t}`,
      `Given length (values): ${n}`
    ].join(`
`), { name: "AbiEncodingLengthMismatchError" });
  }
}
class AT extends fe {
  constructor({ expectedSize: t, givenSize: n }) {
    super(`Expected bytes${t}, got bytes${n}.`, {
      name: "BytesSizeMismatchError"
    });
  }
}
class ET extends fe {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid encoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiEncodingType" });
  }
}
class IT extends fe {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid decoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiDecodingType" });
  }
}
class PT extends fe {
  constructor(t) {
    super([`Value "${t}" is not a valid array.`].join(`
`), {
      name: "InvalidArrayError"
    });
  }
}
class uv extends fe {
  constructor({ offset: t, position: n, size: r }) {
    super(`Slice ${n === "start" ? "starting" : "ending"} at offset "${t}" is out-of-bounds (size: ${r}).`, { name: "SliceOffsetOutOfBoundsError" });
  }
}
class fv extends fe {
  constructor({ size: t, targetSize: n, type: r }) {
    super(`${r.charAt(0).toUpperCase()}${r.slice(1).toLowerCase()} size (${t}) exceeds padding size (${n}).`, { name: "SizeExceedsPaddingSizeError" });
  }
}
function ca(e, { dir: t, size: n = 32 } = {}) {
  return typeof e == "string" ? ti(e, { dir: t, size: n }) : TT(e, { dir: t, size: n });
}
function ti(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  const r = e.replace("0x", "");
  if (r.length > n * 2)
    throw new fv({
      size: Math.ceil(r.length / 2),
      targetSize: n,
      type: "hex"
    });
  return `0x${r[t === "right" ? "padEnd" : "padStart"](n * 2, "0")}`;
}
function TT(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  if (e.length > n)
    throw new fv({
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
class Tp extends fe {
  constructor({ max: t, min: n, signed: r, size: i, value: o }) {
    super(`Number "${o}" is not in safe ${i ? `${i * 8}-bit ${r ? "signed" : "unsigned"} ` : ""}integer range ${t ? `(${n} to ${t})` : `(above ${n})`}`, { name: "IntegerOutOfRangeError" });
  }
}
class CT extends fe {
  constructor(t) {
    super(`Bytes value "${t}" is not a valid boolean. The bytes array must contain a single byte of either a 0 or 1 value.`, {
      name: "InvalidBytesBooleanError"
    });
  }
}
class OT extends fe {
  constructor({ givenSize: t, maxSize: n }) {
    super(`Size cannot exceed ${n} bytes. Given size: ${t} bytes.`, { name: "SizeOverflowError" });
  }
}
function us(e, { dir: t = "left" } = {}) {
  let n = typeof e == "string" ? e.replace("0x", "") : e, r = 0;
  for (let i = 0; i < n.length - 1 && n[t === "left" ? i : n.length - i - 1].toString() === "0"; i++)
    r++;
  return n = t === "left" ? n.slice(r) : n.slice(0, n.length - r), typeof e == "string" ? (n.length === 1 && t === "right" && (n = `${n}0`), `0x${n.length % 2 === 1 ? `0${n}` : n}`) : n;
}
function Yn(e, { size: t }) {
  if (et(e) > t)
    throw new OT({
      givenSize: et(e),
      maxSize: t
    });
}
function pv(e, t = {}) {
  const { signed: n } = t;
  t.size && Yn(e, { size: t.size });
  const r = BigInt(e);
  if (!n)
    return r;
  const i = (e.length - 2) / 2, o = (1n << BigInt(i) * 8n - 1n) - 1n;
  return r <= o ? r : r - BigInt(`0x${"f".padStart(i * 2, "f")}`) - 1n;
}
function Cp(e, t = {}) {
  const n = pv(e, t), r = Number(n);
  if (!Number.isSafeInteger(r))
    throw new Tp({
      max: `${Number.MAX_SAFE_INTEGER}`,
      min: `${Number.MIN_SAFE_INTEGER}`,
      signed: t.signed,
      size: t.size,
      value: `${n}n`
    });
  return r;
}
const RT = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function fs(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? le(e, t) : typeof e == "string" ? yv(e, t) : typeof e == "boolean" ? hv(e, t) : Ht(e, t);
}
function hv(e, t = {}) {
  const n = `0x${Number(e)}`;
  return typeof t.size == "number" ? (Yn(n, { size: t.size }), ca(n, { size: t.size })) : n;
}
function Ht(e, t = {}) {
  let n = "";
  for (let i = 0; i < e.length; i++)
    n += RT[e[i]];
  const r = `0x${n}`;
  return typeof t.size == "number" ? (Yn(r, { size: t.size }), ca(r, { dir: "right", size: t.size })) : r;
}
function le(e, t = {}) {
  const { signed: n, size: r } = t, i = BigInt(e);
  let o;
  r ? n ? o = (1n << BigInt(r) * 8n - 1n) - 1n : o = 2n ** (BigInt(r) * 8n) - 1n : typeof e == "number" && (o = BigInt(Number.MAX_SAFE_INTEGER));
  const a = typeof o == "bigint" && n ? -o - 1n : 0;
  if (o && i > o || i < a) {
    const c = typeof e == "bigint" ? "n" : "";
    throw new Tp({
      max: o ? `${o}${c}` : void 0,
      min: `${a}${c}`,
      signed: n,
      size: r,
      value: `${e}${c}`
    });
  }
  const s = `0x${(n && i < 0 ? (1n << BigInt(r * 8)) + BigInt(i) : i).toString(16)}`;
  return r ? ca(s, { size: r }) : s;
}
const BT = /* @__PURE__ */ new TextEncoder();
function yv(e, t = {}) {
  const n = BT.encode(e);
  return Ht(n, t);
}
const $T = /* @__PURE__ */ new TextEncoder();
function Op(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? HT(e, t) : typeof e == "boolean" ? KT(e, t) : Ps(e) ? di(e, t) : wv(e, t);
}
function KT(e, t = {}) {
  const n = new Uint8Array(1);
  return n[0] = Number(e), typeof t.size == "number" ? (Yn(n, { size: t.size }), ca(n, { size: t.size })) : n;
}
const rr = {
  zero: 48,
  nine: 57,
  A: 65,
  F: 70,
  a: 97,
  f: 102
};
function Jy(e) {
  if (e >= rr.zero && e <= rr.nine)
    return e - rr.zero;
  if (e >= rr.A && e <= rr.F)
    return e - (rr.A - 10);
  if (e >= rr.a && e <= rr.f)
    return e - (rr.a - 10);
}
function di(e, t = {}) {
  let n = e;
  t.size && (Yn(n, { size: t.size }), n = ca(n, { dir: "right", size: t.size }));
  let r = n.slice(2);
  r.length % 2 && (r = `0${r}`);
  const i = r.length / 2, o = new Uint8Array(i);
  for (let a = 0, s = 0; a < i; a++) {
    const c = Jy(r.charCodeAt(s++)), d = Jy(r.charCodeAt(s++));
    if (c === void 0 || d === void 0)
      throw new fe(`Invalid byte sequence ("${r[s - 2]}${r[s - 1]}" in "${r}").`);
    o[a] = c * 16 + d;
  }
  return o;
}
function HT(e, t) {
  const n = le(e, t);
  return di(n);
}
function wv(e, t = {}) {
  const n = $T.encode(e);
  return typeof t.size == "number" ? (Yn(n, { size: t.size }), ca(n, { dir: "right", size: t.size })) : n;
}
const hc = /* @__PURE__ */ BigInt(2 ** 32 - 1), Qy = /* @__PURE__ */ BigInt(32);
function UT(e, t = !1) {
  return t ? { h: Number(e & hc), l: Number(e >> Qy & hc) } : { h: Number(e >> Qy & hc) | 0, l: Number(e & hc) | 0 };
}
function LT(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: a, l: s } = UT(e[o], t);
    [r[o], i[o]] = [a, s];
  }
  return [r, i];
}
const zT = (e, t, n) => e << n | t >>> 32 - n, NT = (e, t, n) => t << n | e >>> 32 - n, MT = (e, t, n) => t << n - 32 | e >>> 64 - n, DT = (e, t, n) => e << n - 32 | t >>> 64 - n;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function FT(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function ew(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function ps(e, ...t) {
  if (!FT(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Pd(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function gv(e, t) {
  ps(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function jT(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function hs(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Wl(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Pn(e, t) {
  return e << 32 - t | e >>> t;
}
const VT = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function WT(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function qT(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = WT(e[t]);
  return e;
}
const tw = VT ? (e) => e : qT;
function GT(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Rp(e) {
  return typeof e == "string" && (e = GT(e)), ps(e), e;
}
class mv {
}
function bv(e) {
  const t = (r) => e().update(Rp(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
const ZT = BigInt(0), ga = BigInt(1), YT = BigInt(2), XT = BigInt(7), JT = BigInt(256), QT = BigInt(113), vv = [], kv = [], xv = [];
for (let e = 0, t = ga, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], vv.push(2 * (5 * r + n)), kv.push((e + 1) * (e + 2) / 2 % 64);
  let i = ZT;
  for (let o = 0; o < 7; o++)
    t = (t << ga ^ (t >> XT) * QT) % JT, t & YT && (i ^= ga << (ga << /* @__PURE__ */ BigInt(o)) - ga);
  xv.push(i);
}
const Sv = LT(xv, !0), e5 = Sv[0], t5 = Sv[1], nw = (e, t, n) => n > 32 ? MT(e, t, n) : zT(e, t, n), rw = (e, t, n) => n > 32 ? DT(e, t, n) : NT(e, t, n);
function n5(e, t = 24) {
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let a = 0; a < 10; a++)
      n[a] = e[a] ^ e[a + 10] ^ e[a + 20] ^ e[a + 30] ^ e[a + 40];
    for (let a = 0; a < 10; a += 2) {
      const s = (a + 8) % 10, c = (a + 2) % 10, d = n[c], l = n[c + 1], u = nw(d, l, 1) ^ n[s], f = rw(d, l, 1) ^ n[s + 1];
      for (let p = 0; p < 50; p += 10)
        e[a + p] ^= u, e[a + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let a = 0; a < 24; a++) {
      const s = kv[a], c = nw(i, o, s), d = rw(i, o, s), l = vv[a];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let a = 0; a < 50; a += 10) {
      for (let s = 0; s < 10; s++)
        n[s] = e[a + s];
      for (let s = 0; s < 10; s++)
        e[a + s] ^= ~n[(s + 2) % 10] & n[(s + 4) % 10];
    }
    e[0] ^= e5[r], e[1] ^= t5[r];
  }
  hs(n);
}
class Bp extends mv {
  // NOTE: we accept arguments in bytes instead of bits here.
  constructor(t, n, r, i = !1, o = 24) {
    if (super(), this.pos = 0, this.posOut = 0, this.finished = !1, this.destroyed = !1, this.enableXOF = !1, this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.rounds = o, ew(r), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = jT(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    tw(this.state32), n5(this.state32, this.rounds), tw(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    Pd(this), t = Rp(t), ps(t);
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
    Pd(this, !1), ps(t), this.finish();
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
    return ew(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (gv(t, this), this.finished)
      throw new Error("digest() was already called");
    return this.writeInto(t), this.destroy(), t;
  }
  digest() {
    return this.digestInto(new Uint8Array(this.outputLen));
  }
  destroy() {
    this.destroyed = !0, hs(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: a } = this;
    return t || (t = new Bp(n, r, i, a, o)), t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = a, t.destroyed = this.destroyed, t;
  }
}
const r5 = (e, t, n) => bv(() => new Bp(t, e, n)), i5 = r5(1, 136, 256 / 8);
function Hn(e, t) {
  const n = t || "hex", r = i5(Ps(e, { strict: !1 }) ? Op(e) : e);
  return n === "bytes" ? r : fs(r);
}
const o5 = (e) => Hn(Op(e));
function a5(e) {
  return o5(e);
}
function s5(e) {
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
const c5 = (e) => {
  const t = typeof e == "string" ? e : OP(e);
  return s5(t);
};
function d5(e) {
  return a5(c5(e));
}
class Xi extends fe {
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
class _v extends Map {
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
const ql = /* @__PURE__ */ new _v(8192);
function Av(e, t) {
  if (ql.has(`${e}.${t}`))
    return ql.get(`${e}.${t}`);
  const n = e.substring(2).toLowerCase(), r = Hn(wv(n), "bytes"), i = n.split("");
  for (let a = 0; a < 40; a += 2)
    r[a >> 1] >> 4 >= 8 && i[a] && (i[a] = i[a].toUpperCase()), (r[a >> 1] & 15) >= 8 && i[a + 1] && (i[a + 1] = i[a + 1].toUpperCase());
  const o = `0x${i.join("")}`;
  return ql.set(`${e}.${t}`, o), o;
}
const l5 = /^0x[a-fA-F0-9]{40}$/, Gl = /* @__PURE__ */ new _v(8192);
function Ji(e, t) {
  const { strict: n = !0 } = t ?? {}, r = `${e}.${n}`;
  if (Gl.has(r))
    return Gl.get(r);
  const i = l5.test(e) ? e.toLowerCase() === e ? !0 : n ? Av(e) === e : !0 : !1;
  return Gl.set(r, i), i;
}
function u5(e) {
  return typeof e[0] == "string" ? vn(e) : f5(e);
}
function f5(e) {
  let t = 0;
  for (const i of e)
    t += i.length;
  const n = new Uint8Array(t);
  let r = 0;
  for (const i of e)
    n.set(i, r), r += i.length;
  return n;
}
function vn(e) {
  return `0x${e.reduce((t, n) => t + n.replace("0x", ""), "")}`;
}
function $p(e, t, n, { strict: r } = {}) {
  return Ps(e, { strict: !1 }) ? Tv(e, t, n, {
    strict: r
  }) : Pv(e, t, n, {
    strict: r
  });
}
function Ev(e, t) {
  if (typeof t == "number" && t > 0 && t > et(e) - 1)
    throw new uv({
      offset: t,
      position: "start",
      size: et(e)
    });
}
function Iv(e, t, n) {
  if (typeof t == "number" && typeof n == "number" && et(e) !== n - t)
    throw new uv({
      offset: n,
      position: "end",
      size: et(e)
    });
}
function Pv(e, t, n, { strict: r } = {}) {
  Ev(e, t);
  const i = e.slice(t, n);
  return r && Iv(i, t, n), i;
}
function Tv(e, t, n, { strict: r } = {}) {
  Ev(e, t);
  const i = `0x${e.replace("0x", "").slice((t ?? 0) * 2, (n ?? e.length) * 2)}`;
  return r && Iv(i, t, n), i;
}
const p5 = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, Cv = /^(u?int)(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/;
function Kp(e, t) {
  if (e.length !== t.length)
    throw new _T({
      expectedLength: e.length,
      givenLength: t.length
    });
  const n = h5({
    params: e,
    values: t
  });
  return Up(n);
}
function h5({ params: e, values: t }) {
  const n = [];
  for (let r = 0; r < e.length; r++)
    n.push(Hp({ param: e[r], value: t[r] }));
  return n;
}
function Hp({ param: e, value: t }) {
  const n = dl(e.type);
  if (n) {
    const [r, i] = n;
    return w5(t, { length: r, param: { ...e, type: i } });
  }
  if (e.type === "tuple")
    return k5(t, {
      param: e
    });
  if (e.type === "address")
    return y5(t);
  if (e.type === "bool")
    return m5(t);
  if (e.type.startsWith("uint") || e.type.startsWith("int")) {
    const r = e.type.startsWith("int"), [, , i = "256"] = Cv.exec(e.type) ?? [];
    return b5(t, {
      signed: r,
      size: Number(i)
    });
  }
  if (e.type.startsWith("bytes"))
    return g5(t, { param: e });
  if (e.type === "string")
    return v5(t);
  throw new ET(e.type, {
    docsPath: "/docs/contract/encodeAbiParameters"
  });
}
function Up(e) {
  let t = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: a, encoded: s } = e[o];
    a ? t += 32 : t += et(s);
  }
  const n = [], r = [];
  let i = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: a, encoded: s } = e[o];
    a ? (n.push(le(t + i, { size: 32 })), r.push(s), i += et(s)) : n.push(s);
  }
  return vn([...n, ...r]);
}
function y5(e) {
  if (!Ji(e))
    throw new Xi({ address: e });
  return { dynamic: !1, encoded: ti(e.toLowerCase()) };
}
function w5(e, { length: t, param: n }) {
  const r = t === null;
  if (!Array.isArray(e))
    throw new PT(e);
  if (!r && e.length !== t)
    throw new xT({
      expectedLength: t,
      givenLength: e.length,
      type: `${n.type}[${t}]`
    });
  let i = e.length === 0 && Gu(n);
  const o = [];
  for (let a = 0; a < e.length; a++) {
    const s = Hp({ param: n, value: e[a] });
    s.dynamic && (i = !0), o.push(s);
  }
  if (r || i) {
    const a = Up(o);
    if (r) {
      const s = le(o.length, { size: 32 });
      return {
        dynamic: !0,
        encoded: vn([s, a])
      };
    }
    if (i)
      return { dynamic: !0, encoded: a };
  }
  return {
    dynamic: !1,
    encoded: vn(o.map(({ encoded: a }) => a))
  };
}
function g5(e, { param: t }) {
  const [, n] = t.type.split("bytes"), r = et(e);
  if (!n) {
    let i = e;
    return r % 32 !== 0 && (i = ti(i, {
      dir: "right",
      size: Math.ceil((e.length - 2) / 2 / 32) * 32
    })), {
      dynamic: !0,
      encoded: vn([
        ti(le(r, { size: 32 })),
        i
      ])
    };
  }
  if (r !== Number.parseInt(n, 10))
    throw new ST({
      expectedSize: Number.parseInt(n, 10),
      value: e
    });
  return { dynamic: !1, encoded: ti(e, { dir: "right" }) };
}
function m5(e) {
  if (typeof e != "boolean")
    throw new fe(`Invalid boolean value: "${e}" (type: ${typeof e}). Expected: \`true\` or \`false\`.`);
  return { dynamic: !1, encoded: ti(hv(e)) };
}
function b5(e, { signed: t, size: n = 256 }) {
  if (typeof n == "number") {
    const r = 2n ** (BigInt(n) - (t ? 1n : 0n)) - 1n, i = t ? -r - 1n : 0n;
    if (e > r || e < i)
      throw new Tp({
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
function v5(e) {
  const t = yv(e), n = Math.ceil(et(t) / 32), r = [];
  for (let i = 0; i < n; i++)
    r.push(ti($p(t, i * 32, (i + 1) * 32), {
      dir: "right"
    }));
  return {
    dynamic: !0,
    encoded: vn([
      ti(le(et(t), { size: 32 })),
      ...r
    ])
  };
}
function k5(e, { param: t }) {
  let n = !1;
  const r = [];
  for (let i = 0; i < t.components.length; i++) {
    const o = t.components[i], a = Array.isArray(e) ? i : o.name, s = Hp({
      param: o,
      value: e[a]
    });
    r.push(s), s.dynamic && (n = !0);
  }
  return {
    dynamic: n,
    encoded: n ? Up(r) : vn(r.map(({ encoded: i }) => i))
  };
}
function dl(e) {
  const t = e.match(/^(.*)\[(\d+)?\]$/);
  return t ? (
    // Return `null` if the array is dynamic.
    [t[2] ? Number(t[2]) : null, t[1]]
  ) : void 0;
}
function Gu(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components.some(Gu);
  const n = dl(t);
  return n ? Gu({ ...e, type: n[1] }) : !1;
}
const x5 = (e) => $p(d5(e), 0, 4);
class iw extends fe {
  constructor({ offset: t }) {
    super(`Offset \`${t}\` cannot be negative.`, {
      name: "NegativeOffsetError"
    });
  }
}
class S5 extends fe {
  constructor({ length: t, position: n }) {
    super(`Position \`${n}\` is out of bounds (\`0 < position < ${t}\`).`, { name: "PositionOutOfBoundsError" });
  }
}
class _5 extends fe {
  constructor({ count: t, limit: n }) {
    super(`Recursive read limit of \`${n}\` exceeded (recursive read count: \`${t}\`).`, { name: "RecursiveReadLimitExceededError" });
  }
}
const A5 = {
  bytes: new Uint8Array(),
  dataView: new DataView(new ArrayBuffer(0)),
  position: 0,
  positionReadCount: /* @__PURE__ */ new Map(),
  recursiveReadCount: 0,
  recursiveReadLimit: Number.POSITIVE_INFINITY,
  assertReadLimit() {
    if (this.recursiveReadCount >= this.recursiveReadLimit)
      throw new _5({
        count: this.recursiveReadCount + 1,
        limit: this.recursiveReadLimit
      });
  },
  assertPosition(e) {
    if (e < 0 || e > this.bytes.length - 1)
      throw new S5({
        length: this.bytes.length,
        position: e
      });
  },
  decrementPosition(e) {
    if (e < 0)
      throw new iw({ offset: e });
    const t = this.position - e;
    this.assertPosition(t), this.position = t;
  },
  getReadCount(e) {
    return this.positionReadCount.get(e || this.position) || 0;
  },
  incrementPosition(e) {
    if (e < 0)
      throw new iw({ offset: e });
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
function Lp(e, { recursiveReadLimit: t = 8192 } = {}) {
  const n = Object.create(A5);
  return n.bytes = e, n.dataView = new DataView(e.buffer ?? e, e.byteOffset, e.byteLength), n.positionReadCount = /* @__PURE__ */ new Map(), n.recursiveReadLimit = t, n;
}
function E5(e, t = {}) {
  typeof t.size < "u" && Yn(e, { size: t.size });
  const n = Ht(e, t);
  return pv(n, t);
}
function I5(e, t = {}) {
  let n = e;
  if (typeof t.size < "u" && (Yn(n, { size: t.size }), n = us(n)), n.length > 1 || n[0] > 1)
    throw new CT(n);
  return !!n[0];
}
function pr(e, t = {}) {
  typeof t.size < "u" && Yn(e, { size: t.size });
  const n = Ht(e, t);
  return Cp(n, t);
}
function P5(e, t = {}) {
  let n = e;
  return typeof t.size < "u" && (Yn(n, { size: t.size }), n = us(n, { dir: "right" })), new TextDecoder().decode(n);
}
function T5(e, t) {
  const n = typeof t == "string" ? di(t) : t, r = Lp(n);
  if (et(n) === 0 && e.length > 0)
    throw new kT();
  if (et(t) && et(t) < 32)
    throw new vT({
      data: typeof t == "string" ? t : Ht(t),
      params: e,
      size: et(t)
    });
  let i = 0;
  const o = [];
  for (let a = 0; a < e.length; ++a) {
    const s = e[a];
    i < n.length && r.setPosition(i);
    const [c, d] = Eo(r, s, {
      staticPosition: 0
    });
    i += d, o.push(c);
  }
  return o;
}
function Eo(e, t, { staticPosition: n }) {
  const r = dl(t.type);
  if (r) {
    const [i, o] = r;
    return O5(e, { ...t, type: o }, { length: i, staticPosition: n });
  }
  if (t.type === "tuple")
    return K5(e, t, { staticPosition: n });
  if (t.type === "address")
    return C5(e);
  if (t.type === "bool")
    return R5(e);
  if (t.type.startsWith("bytes"))
    return B5(e, t, { staticPosition: n });
  if (t.type.startsWith("uint") || t.type.startsWith("int"))
    return $5(e, t);
  if (t.type === "string")
    return H5(e, { staticPosition: n });
  throw new IT(t.type, {
    docsPath: "/docs/contract/decodeAbiParameters"
  });
}
const ow = 32, Zu = 32;
function C5(e) {
  const t = e.readBytes(32);
  return [Av(Ht(Pv(t, -20))), 32];
}
function O5(e, t, { length: n, staticPosition: r }) {
  if (n === null) {
    const a = pr(e.readBytes(Zu)), s = r + a, c = s + ow;
    e.setPosition(s);
    const d = pr(e.readBytes(ow)), l = ys(t);
    let u = 0;
    const f = [];
    for (let p = 0; p < d; ++p) {
      e.setPosition(c + (l ? p * 32 : u));
      const [h, g] = Eo(e, t, {
        staticPosition: c
      });
      u += g, f.push(h), g === 0 && (e.assertReadLimit(), e._touch());
    }
    return e.setPosition(r + 32), [f, 32];
  }
  if (ys(t)) {
    const a = pr(e.readBytes(Zu)), s = r + a, c = [];
    for (let d = 0; d < n; ++d) {
      e.setPosition(s + d * 32);
      const [l] = Eo(e, t, {
        staticPosition: s
      });
      c.push(l);
    }
    return e.setPosition(r + 32), [c, 32];
  }
  let i = 0;
  const o = [];
  for (let a = 0; a < n; ++a) {
    const [s, c] = Eo(e, t, {
      staticPosition: r + i
    });
    i += c, o.push(s), c === 0 && (e.assertReadLimit(), e._touch());
  }
  return [o, i];
}
function R5(e) {
  return [I5(e.readBytes(32), { size: 32 }), 32];
}
function B5(e, t, { staticPosition: n }) {
  const [r, i] = t.type.split("bytes");
  if (!i) {
    const a = pr(e.readBytes(32));
    e.setPosition(n + a);
    const s = pr(e.readBytes(32));
    if (s === 0)
      return e.setPosition(n + 32), ["0x", 32];
    const c = e.readBytes(s);
    return e.setPosition(n + 32), [Ht(c), 32];
  }
  return [Ht(e.readBytes(Number.parseInt(i, 10), 32)), 32];
}
function $5(e, t) {
  const n = t.type.startsWith("int"), r = Number.parseInt(t.type.split("int")[1] || "256", 10), i = e.readBytes(32);
  return [
    r > 48 ? E5(i, { signed: n }) : pr(i, { signed: n }),
    32
  ];
}
function K5(e, t, { staticPosition: n }) {
  const r = t.components.length === 0 || t.components.some(({ name: a }) => !a), i = r ? [] : {};
  let o = 0;
  if (ys(t)) {
    const a = pr(e.readBytes(Zu)), s = n + a;
    for (let c = 0; c < t.components.length; ++c) {
      const d = t.components[c];
      e.setPosition(s + o);
      const [l, u] = Eo(e, d, {
        staticPosition: s
      });
      o += u, i[r ? c : d?.name] = l;
    }
    return e.setPosition(n + 32), [i, 32];
  }
  for (let a = 0; a < t.components.length; ++a) {
    const s = t.components[a], [c, d] = Eo(e, s, {
      staticPosition: n
    });
    i[r ? a : s?.name] = c, o += d;
  }
  return [i, o];
}
function H5(e, { staticPosition: t }) {
  const n = pr(e.readBytes(32)), r = t + n;
  e.setPosition(r);
  const i = pr(e.readBytes(32));
  if (i === 0)
    return e.setPosition(t + 32), ["", 32];
  const o = e.readBytes(i, 32), a = P5(us(o));
  return e.setPosition(t + 32), [a, 32];
}
function ys(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components?.some(ys);
  const n = dl(e.type);
  return !!(n && ys({ ...e, type: n[1] }));
}
const U5 = (e, t, n) => JSON.stringify(e, (r, i) => typeof i == "bigint" ? i.toString() : i, n), L5 = {
  ether: -9,
  wei: 9
};
function z5(e, t) {
  let n = e.toString();
  const r = n.startsWith("-");
  r && (n = n.slice(1)), n = n.padStart(t, "0");
  let [i, o] = [
    n.slice(0, n.length - t),
    n.slice(n.length - t)
  ];
  return o = o.replace(/(0+)$/, ""), `${r ? "-" : ""}${i || "0"}${o ? `.${o}` : ""}`;
}
function Yu(e, t = "wei") {
  return z5(e, L5[t]);
}
function N5(e) {
  const t = Object.entries(e).map(([r, i]) => i === void 0 || i === !1 ? null : [r, i]).filter(Boolean), n = t.reduce((r, [i]) => Math.max(r, i.length), 0);
  return t.map(([r, i]) => `  ${`${r}:`.padEnd(n + 1)}  ${i}`).join(`
`);
}
class M5 extends fe {
  constructor({ transaction: t }) {
    super("Cannot infer a transaction type from provided transaction.", {
      metaMessages: [
        "Provided Transaction:",
        "{",
        N5(t),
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
class D5 extends fe {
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
class F5 extends fe {
  constructor({ storageKey: t }) {
    super(`Size for storage key "${t}" is invalid. Expected 32 bytes. Got ${Math.floor((t.length - 2) / 2)} bytes.`, { name: "InvalidStorageKeySizeError" });
  }
}
function Yo(e, t = "hex") {
  const n = Ov(e), r = Lp(new Uint8Array(n.length));
  return n.encode(r), t === "hex" ? Ht(r.bytes) : r.bytes;
}
function Ov(e) {
  return Array.isArray(e) ? j5(e.map((t) => Ov(t))) : V5(e);
}
function j5(e) {
  const t = e.reduce((i, o) => i + o.length, 0), n = Rv(t);
  return {
    length: t <= 55 ? 1 + t : 1 + n + t,
    encode(i) {
      t <= 55 ? i.pushByte(192 + t) : (i.pushByte(247 + n), n === 1 ? i.pushUint8(t) : n === 2 ? i.pushUint16(t) : n === 3 ? i.pushUint24(t) : i.pushUint32(t));
      for (const { encode: o } of e)
        o(i);
    }
  };
}
function V5(e) {
  const t = typeof e == "string" ? di(e) : e, n = Rv(t.length);
  return {
    length: t.length === 1 && t[0] < 128 ? 1 : t.length <= 55 ? 1 + t.length : 1 + n + t.length,
    encode(i) {
      t.length === 1 && t[0] < 128 ? i.pushBytes(t) : t.length <= 55 ? (i.pushByte(128 + t.length), i.pushBytes(t)) : (i.pushByte(183 + n), n === 1 ? i.pushUint8(t.length) : n === 2 ? i.pushUint16(t.length) : n === 3 ? i.pushUint24(t.length) : i.pushUint32(t.length), i.pushBytes(t));
    }
  };
}
function Rv(e) {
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
class ll extends fe {
  constructor({ cause: t, maxFeePerGas: n } = {}) {
    super(`The fee cap (\`maxFeePerGas\`${n ? ` = ${Yu(n)} gwei` : ""}) cannot be higher than the maximum allowed value (2^256-1).`, {
      cause: t,
      name: "FeeCapTooHighError"
    });
  }
}
Object.defineProperty(ll, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max fee per gas higher than 2\^256-1|fee cap higher than 2\^256-1/
});
class Bv extends fe {
  constructor({ cause: t, maxPriorityFeePerGas: n, maxFeePerGas: r } = {}) {
    super([
      `The provided tip (\`maxPriorityFeePerGas\`${n ? ` = ${Yu(n)} gwei` : ""}) cannot be higher than the fee cap (\`maxFeePerGas\`${r ? ` = ${Yu(r)} gwei` : ""}).`
    ].join(`
`), {
      cause: t,
      name: "TipAboveFeeCapError"
    });
  }
}
Object.defineProperty(Bv, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max priority fee per gas higher than max fee per gas|tip higher than fee cap/
});
const zp = 2n ** 256n - 1n;
function $v(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((o) => di(o)) : e.blobs, i = [];
  for (const o of r)
    i.push(Uint8Array.from(t.blobToKzgCommitment(o)));
  return n === "bytes" ? i : i.map((o) => Ht(o));
}
function Kv(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((a) => di(a)) : e.blobs, i = typeof e.commitments[0] == "string" ? e.commitments.map((a) => di(a)) : e.commitments, o = [];
  for (let a = 0; a < r.length; a++) {
    const s = r[a], c = i[a];
    o.push(Uint8Array.from(t.computeBlobKzgProof(s, c)));
  }
  return n === "bytes" ? o : o.map((a) => Ht(a));
}
function W5(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), a = Number(n >> i & o), s = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, a, r), e.setUint32(t + d, s, r);
}
function q5(e, t, n) {
  return e & t ^ ~e & n;
}
function G5(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
class Z5 extends mv {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Wl(this.buffer);
  }
  update(t) {
    Pd(this), t = Rp(t), ps(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let a = 0; a < o; ) {
      const s = Math.min(i - this.pos, o - a);
      if (s === i) {
        const c = Wl(t);
        for (; i <= o - a; a += i)
          this.process(c, a);
        continue;
      }
      r.set(t.subarray(a, a + s), this.pos), this.pos += s, a += s, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    Pd(this), gv(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: a } = this;
    n[a++] = 128, hs(this.buffer.subarray(a)), this.padOffset > i - a && (this.process(r, 0), a = 0);
    for (let u = a; u < i; u++)
      n[u] = 0;
    W5(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const s = Wl(t), c = this.outputLen;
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
const Nr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), Y5 = /* @__PURE__ */ Uint32Array.from([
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
class X5 extends Z5 {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = Nr[0] | 0, this.B = Nr[1] | 0, this.C = Nr[2] | 0, this.D = Nr[3] | 0, this.E = Nr[4] | 0, this.F = Nr[5] | 0, this.G = Nr[6] | 0, this.H = Nr[7] | 0;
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
      const f = Mr[u - 15], p = Mr[u - 2], h = Pn(f, 7) ^ Pn(f, 18) ^ f >>> 3, g = Pn(p, 17) ^ Pn(p, 19) ^ p >>> 10;
      Mr[u] = g + Mr[u - 7] + h + Mr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: a, E: s, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Pn(s, 6) ^ Pn(s, 11) ^ Pn(s, 25), p = l + f + q5(s, c, d) + Y5[u] + Mr[u] | 0, g = (Pn(r, 2) ^ Pn(r, 13) ^ Pn(r, 22)) + G5(r, i, o) | 0;
      l = d, d = c, c = s, s = a + p | 0, a = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, a = a + this.D | 0, s = s + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, a, s, c, d, l);
  }
  roundClean() {
    hs(Mr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), hs(this.buffer);
  }
}
const J5 = /* @__PURE__ */ bv(() => new X5()), Q5 = J5;
function eC(e, t) {
  return Q5(Ps(e, { strict: !1 }) ? Op(e) : e);
}
function tC(e) {
  const { commitment: t, version: n = 1 } = e, r = e.to ?? (typeof t == "string" ? "hex" : "bytes"), i = eC(t);
  return i.set([n], 0), r === "bytes" ? i : Ht(i);
}
function nC(e) {
  const { commitments: t, version: n } = e, r = e.to ?? (typeof t[0] == "string" ? "hex" : "bytes"), i = [];
  for (const o of t)
    i.push(tC({
      commitment: o,
      to: r,
      version: n
    }));
  return i;
}
const aw = 6, Hv = 32, Np = 4096, Uv = Hv * Np, sw = Uv * aw - // terminator byte (0x80).
1 - // zero byte (0x00) appended to each field element.
1 * Np * aw, Lv = 1;
class rC extends fe {
  constructor({ maxSize: t, size: n }) {
    super("Blob size is too large.", {
      metaMessages: [`Max: ${t} bytes`, `Given: ${n} bytes`],
      name: "BlobSizeTooLargeError"
    });
  }
}
class zv extends fe {
  constructor() {
    super("Blob data must not be empty.", { name: "EmptyBlobError" });
  }
}
class iC extends fe {
  constructor({ hash: t, size: n }) {
    super(`Versioned hash "${t}" size is invalid.`, {
      metaMessages: ["Expected: 32", `Received: ${n}`],
      name: "InvalidVersionedHashSizeError"
    });
  }
}
class oC extends fe {
  constructor({ hash: t, version: n }) {
    super(`Versioned hash "${t}" version is invalid.`, {
      metaMessages: [
        `Expected: ${Lv}`,
        `Received: ${n}`
      ],
      name: "InvalidVersionedHashVersionError"
    });
  }
}
function aC(e) {
  const t = e.to ?? (typeof e.data == "string" ? "hex" : "bytes"), n = typeof e.data == "string" ? di(e.data) : e.data, r = et(n);
  if (!r)
    throw new zv();
  if (r > sw)
    throw new rC({
      maxSize: sw,
      size: r
    });
  const i = [];
  let o = !0, a = 0;
  for (; o; ) {
    const s = Lp(new Uint8Array(Uv));
    let c = 0;
    for (; c < Np; ) {
      const d = n.slice(a, a + (Hv - 1));
      if (s.pushByte(0), s.pushBytes(d), d.length < 31) {
        s.pushByte(128), o = !1;
        break;
      }
      c++, a += 31;
    }
    i.push(s);
  }
  return t === "bytes" ? i.map((s) => s.bytes) : i.map((s) => Ht(s.bytes));
}
function sC(e) {
  const { data: t, kzg: n, to: r } = e, i = e.blobs ?? aC({ data: t, to: r }), o = e.commitments ?? $v({ blobs: i, kzg: n, to: r }), a = e.proofs ?? Kv({ blobs: i, commitments: o, kzg: n, to: r }), s = [];
  for (let c = 0; c < i.length; c++)
    s.push({
      blob: i[c],
      commitment: o[c],
      proof: a[c]
    });
  return s;
}
function cC(e) {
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
  throw new M5({ transaction: e });
}
class ul extends fe {
  constructor({ chainId: t }) {
    super(typeof t == "number" ? `Chain ID "${t}" is invalid.` : "Chain ID is invalid.", { name: "InvalidChainIdError" });
  }
}
function dC(e) {
  const { authorizationList: t } = e;
  if (t)
    for (const n of t) {
      const { chainId: r } = n, i = n.address;
      if (!Ji(i))
        throw new Xi({ address: i });
      if (r < 0)
        throw new ul({ chainId: r });
    }
  Mp(e);
}
function lC(e) {
  const { blobVersionedHashes: t } = e;
  if (t) {
    if (t.length === 0)
      throw new zv();
    for (const n of t) {
      const r = et(n), i = Cp($p(n, 0, 1));
      if (r !== 32)
        throw new iC({ hash: n, size: r });
      if (i !== Lv)
        throw new oC({
          hash: n,
          version: i
        });
    }
  }
  Mp(e);
}
function Mp(e) {
  const { chainId: t, maxPriorityFeePerGas: n, maxFeePerGas: r, to: i } = e;
  if (t <= 0)
    throw new ul({ chainId: t });
  if (i && !Ji(i))
    throw new Xi({ address: i });
  if (r && r > zp)
    throw new ll({ maxFeePerGas: r });
  if (n && r && n > r)
    throw new Bv({ maxFeePerGas: r, maxPriorityFeePerGas: n });
}
function uC(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (t <= 0)
    throw new ul({ chainId: t });
  if (o && !Ji(o))
    throw new Xi({ address: o });
  if (n || i)
    throw new fe("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid EIP-2930 Transaction attribute.");
  if (r && r > zp)
    throw new ll({ maxFeePerGas: r });
}
function fC(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (o && !Ji(o))
    throw new Xi({ address: o });
  if (typeof t < "u" && t <= 0)
    throw new ul({ chainId: t });
  if (n || i)
    throw new fe("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid Legacy Transaction attribute.");
  if (r && r > zp)
    throw new ll({ maxFeePerGas: r });
}
function fl(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const { address: r, storageKeys: i } = e[n];
    for (let o = 0; o < i.length; o++)
      if (i[o].length - 2 !== 64)
        throw new F5({ storageKey: i[o] });
    if (!Ji(r, { strict: !1 }))
      throw new Xi({ address: r });
    t.push([r, i]);
  }
  return t;
}
function pC(e, t) {
  const n = cC(e);
  return n === "eip1559" ? wC(e, t) : n === "eip2930" ? gC(e, t) : n === "eip4844" ? yC(e, t) : n === "eip7702" ? hC(e, t) : mC(e);
}
function hC(e, t) {
  const { authorizationList: n, chainId: r, gas: i, nonce: o, to: a, value: s, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  dC(e);
  const f = fl(l), p = bC(n);
  return vn([
    "0x04",
    Yo([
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
      ...Ts(e, t)
    ])
  ]);
}
function yC(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: a, maxFeePerBlobGas: s, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  lC(e);
  let f = e.blobVersionedHashes, p = e.sidecars;
  if (e.blobs && (typeof f > "u" || typeof p > "u")) {
    const x = typeof e.blobs[0] == "string" ? e.blobs : e.blobs.map((K) => Ht(K)), b = e.kzg, k = $v({
      blobs: x,
      kzg: b
    });
    if (typeof f > "u" && (f = nC({
      commitments: k
    })), typeof p > "u") {
      const K = Kv({ blobs: x, commitments: k, kzg: b });
      p = sC({ blobs: x, commitments: k, proofs: K });
    }
  }
  const h = fl(l), g = [
    le(n),
    i ? le(i) : "0x",
    d ? le(d) : "0x",
    c ? le(c) : "0x",
    r ? le(r) : "0x",
    o ?? "0x",
    a ? le(a) : "0x",
    u ?? "0x",
    h,
    s ? le(s) : "0x",
    f ?? [],
    ...Ts(e, t)
  ], w = [], m = [], v = [];
  if (p)
    for (let x = 0; x < p.length; x++) {
      const { blob: b, commitment: k, proof: K } = p[x];
      w.push(b), m.push(k), v.push(K);
    }
  return vn([
    "0x03",
    // If sidecars are enabled, envelope turns into a "wrapper":
    Yo(p ? [g, w, m, v] : g)
  ]);
}
function wC(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: a, maxFeePerGas: s, maxPriorityFeePerGas: c, accessList: d, data: l } = e;
  Mp(e);
  const u = fl(d), f = [
    le(n),
    i ? le(i) : "0x",
    c ? le(c) : "0x",
    s ? le(s) : "0x",
    r ? le(r) : "0x",
    o ?? "0x",
    a ? le(a) : "0x",
    l ?? "0x",
    u,
    ...Ts(e, t)
  ];
  return vn([
    "0x02",
    Yo(f)
  ]);
}
function gC(e, t) {
  const { chainId: n, gas: r, data: i, nonce: o, to: a, value: s, accessList: c, gasPrice: d } = e;
  uC(e);
  const l = fl(c), u = [
    le(n),
    o ? le(o) : "0x",
    d ? le(d) : "0x",
    r ? le(r) : "0x",
    a ?? "0x",
    s ? le(s) : "0x",
    i ?? "0x",
    l,
    ...Ts(e, t)
  ];
  return vn([
    "0x01",
    Yo(u)
  ]);
}
function mC(e, t) {
  const { chainId: n = 0, gas: r, data: i, nonce: o, to: a, value: s, gasPrice: c } = e;
  fC(e);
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
  ]), Yo(d);
}
function Ts(e, t) {
  const n = t ?? e, { v: r, yParity: i } = n;
  if (typeof n.r > "u")
    return [];
  if (typeof n.s > "u")
    return [];
  if (typeof r > "u" && typeof i > "u")
    return [];
  const o = us(n.r), a = us(n.s);
  return [typeof i == "number" ? i ? le(1) : "0x" : r === 0n ? "0x" : r === 1n ? le(1) : r === 27n ? "0x" : le(1), o === "0x00" ? "0x" : o, a === "0x00" ? "0x" : a];
}
function bC(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (const n of e) {
    const { chainId: r, nonce: i, ...o } = n, a = n.address;
    t.push([
      r ? fs(r) : "0x",
      a,
      i ? fs(i) : "0x",
      ...Ts({}, o)
    ]);
  }
  return t;
}
class vC extends fe {
  constructor({ domain: t }) {
    super(`Invalid domain "${U5(t)}".`, {
      metaMessages: ["Must be a valid EIP-712 domain."]
    });
  }
}
class kC extends fe {
  constructor({ primaryType: t, types: n }) {
    super(`Invalid primary type \`${t}\` must be one of \`${JSON.stringify(Object.keys(n))}\`.`, {
      docsPath: "/api/glossary/Errors#typeddatainvalidprimarytypeerror",
      metaMessages: ["Check that the primary type is a key in `types`."]
    });
  }
}
class xC extends fe {
  constructor({ type: t }) {
    super(`Struct type "${t}" is invalid.`, {
      metaMessages: ["Struct type must not be a Solidity type."],
      name: "InvalidStructTypeError"
    });
  }
}
function SC(e) {
  const { domain: t, message: n, primaryType: r, types: i } = e, o = (a, s) => {
    for (const c of a) {
      const { name: d, type: l } = c, u = s[d], f = l.match(Cv);
      if (f && (typeof u == "number" || typeof u == "bigint")) {
        const [g, w, m] = f;
        le(u, {
          signed: w === "int",
          size: Number.parseInt(m, 10) / 8
        });
      }
      if (l === "address" && typeof u == "string" && !Ji(u))
        throw new Xi({ address: u });
      const p = l.match(p5);
      if (p) {
        const [g, w] = p;
        if (w && et(u) !== Number.parseInt(w, 10))
          throw new AT({
            expectedSize: Number.parseInt(w, 10),
            givenSize: et(u)
          });
      }
      const h = i[l];
      h && (_C(l), o(h, u));
    }
  };
  if (i.EIP712Domain && t) {
    if (typeof t != "object")
      throw new vC({ domain: t });
    o(i.EIP712Domain, t);
  }
  if (r !== "EIP712Domain")
    if (i[r])
      o(i[r], n);
    else
      throw new kC({ primaryType: r, types: i });
}
function Nv({ domain: e }) {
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
function _C(e) {
  if (e === "address" || e === "bool" || e === "string" || e.startsWith("bytes") || e.startsWith("uint") || e.startsWith("int"))
    throw new xC({ type: e });
}
function AC(e) {
  const { domain: t = {}, message: n, primaryType: r } = e, i = {
    EIP712Domain: Nv({ domain: t }),
    ...e.types
  };
  SC({
    domain: t,
    message: n,
    primaryType: r,
    types: i
  });
  const o = ["0x1901"];
  return t && o.push(EC({
    domain: t,
    types: i
  })), r !== "EIP712Domain" && o.push(Mv({
    data: n,
    primaryType: r,
    types: i
  })), Hn(u5(o));
}
function EC({ domain: e, types: t }) {
  return Mv({
    data: e,
    primaryType: "EIP712Domain",
    types: t
  });
}
function Mv({ data: e, primaryType: t, types: n }) {
  const r = Dv({
    data: e,
    primaryType: t,
    types: n
  });
  return Hn(r);
}
function Dv({ data: e, primaryType: t, types: n }) {
  const r = [{ type: "bytes32" }], i = [IC({ primaryType: t, types: n })];
  for (const o of n[t]) {
    const [a, s] = jv({
      types: n,
      name: o.name,
      type: o.type,
      value: e[o.name]
    });
    r.push(a), i.push(s);
  }
  return Kp(r, i);
}
function IC({ primaryType: e, types: t }) {
  const n = fs(PC({ primaryType: e, types: t }));
  return Hn(n);
}
function PC({ primaryType: e, types: t }) {
  let n = "";
  const r = Fv({ primaryType: e, types: t });
  r.delete(e);
  const i = [e, ...Array.from(r).sort()];
  for (const o of i)
    n += `${o}(${t[o].map(({ name: a, type: s }) => `${s} ${a}`).join(",")})`;
  return n;
}
function Fv({ primaryType: e, types: t }, n = /* @__PURE__ */ new Set()) {
  const i = e.match(/^\w*/u)?.[0];
  if (n.has(i) || t[i] === void 0)
    return n;
  n.add(i);
  for (const o of t[i])
    Fv({ primaryType: o.type, types: t }, n);
  return n;
}
function jv({ types: e, name: t, type: n, value: r }) {
  if (e[n] !== void 0)
    return [
      { type: "bytes32" },
      Hn(Dv({ data: r, primaryType: n, types: e }))
    ];
  if (n === "bytes")
    return [{ type: "bytes32" }, Hn(r)];
  if (n === "string")
    return [{ type: "bytes32" }, Hn(fs(r))];
  if (n.lastIndexOf("]") === n.length - 1) {
    const i = n.slice(0, n.lastIndexOf("[")), o = r.map((a) => jv({
      name: t,
      type: i,
      types: e,
      value: a
    }));
    return [
      { type: "bytes32" },
      Hn(Kp(o.map(([a]) => a), o.map(([, a]) => a)))
    ];
  }
  return [{ type: n }, r];
}
function TC(e) {
  const t = Tv(e, 0, 1);
  if (t === "0x04")
    return "eip7702";
  if (t === "0x03")
    return "eip4844";
  if (t === "0x02")
    return "eip1559";
  if (t === "0x01")
    return "eip2930";
  if (t !== "0x" && Cp(t) >= 192)
    return "legacy";
  throw new D5({ serializedType: t });
}
const cw = "bitcoin-taproot-keypath-v1", dw = "bip341-sighash-default-keypath", Vv = ["bitcoin", "testnet", "signet", "regtest"], Xo = 21000000n * 100000000n, Wv = 137, qv = /^[0-9a-f]+$/, CC = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", OC = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", RC = 734539939, BC = 1;
function me(e) {
  throw new y("invalid_payload", e);
}
function lw(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && me(`${t} must be an object`), e;
}
function uw(e, t, n) {
  const r = Object.keys(e).filter((o) => !t.includes(o));
  r.length > 0 && me(`${n} carries unsupported fields: ${r.sort().join(", ")}`);
  const i = t.filter((o) => !(o in e));
  i.length > 0 && me(`${n} is missing required fields: ${i.join(", ")}`);
}
function $c(e, t, n) {
  return (typeof e != "string" || n !== void 0 && e.length !== n || e.length === 0 || !qv.test(e)) && me(`${t} must be lowercase hexadecimal${n === void 0 ? "" : ` of length ${n}`}`), e;
}
function $C(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < n || e > r) && me(`${t} must be an integer in ${n}..${r}`), e;
}
function ze(...e) {
  const t = new Uint8Array(e.reduce((r, i) => r + i.length, 0));
  let n = 0;
  for (const r of e)
    t.set(r, n), n += r.length;
  return t;
}
function lo(e, t, n, r) {
  return t + n > e.length && me(`transaction is truncated while reading ${r}`), [e.slice(t, t + n), t + n];
}
function yc(e, t, n) {
  t >= e.length && me(`transaction is truncated before ${n}`);
  const r = e[t];
  return r >= 253 && me(`${n} must use a single-byte CompactSize`), [r, t + 1];
}
function Zl(e) {
  return ((e[0] ?? 0) | (e[1] ?? 0) << 8 | (e[2] ?? 0) << 16 | (e[3] ?? 0) << 24) >>> 0;
}
function KC(e) {
  let t = 0n;
  for (let n = 0; n < 8; n += 1) t |= BigInt(e[n] ?? 0) << BigInt(n * 8);
  return t;
}
function _t(e) {
  return new Uint8Array([e & 255, e >>> 8 & 255, e >>> 16 & 255, e >>> 24 & 255]);
}
function Td(e) {
  const t = new Uint8Array(8);
  let n = e;
  for (let r = 0; r < 8; r += 1)
    t[r] = Number(n & 0xffn), n >>= 8n;
  return t;
}
function Gv(e) {
  if (e.length === 25 && e[0] === 118 && e[1] === 169 && e[2] === 20 && e[23] === 136 && e[24] === 172) return "p2pkh";
  if (e.length === 23 && e[0] === 169 && e[1] === 20 && e[22] === 135) return "p2sh";
  if (e.length === 22 && e[0] === 0 && e[1] === 20) return "p2wpkh";
  if (e.length === 34 && e[0] === 0 && e[1] === 32) return "p2wsh";
  if (e.length === 34 && e[0] === 81 && e[1] === 32) return "p2tr";
  me("transaction output uses an unsupported script template");
}
function Zv(e) {
  (e.length === 0 || e.length % 2 || e.length > Wv * 2 || !qv.test(e)) && me("unsignedTransaction must be lowercase hex, without 0x or whitespace, and at most 137 bytes");
  const t = Uint8Array.from(e.match(/../g), (U) => Number.parseInt(U, 16));
  (t.length < 4 || t[0] !== 2 || t[1] !== 0 || t[2] !== 0 || t[3] !== 0) && me("transaction version must be exactly 2");
  let n = 4;
  const [r, i] = yc(t, n, "input count");
  n = i, r !== 1 && me("transaction must contain exactly one input");
  const [o, a] = lo(t, n, 32, "outpoint hash");
  n = a, o.every((U) => U === 0) && me("outpoint hash must not be null");
  const [s, c] = lo(t, n, 4, "outpoint index");
  n = c;
  const d = Zl(s), [l, u] = yc(t, n, "scriptSig length");
  n = u, l !== 0 && me("scriptSig must be empty");
  const [f, p] = lo(t, n, 4, "sequence");
  n = p;
  const h = Zl(f);
  h !== 4294967293 && h !== 4294967294 && h !== 4294967295 && me("sequence must be 0xfffffffd, 0xfffffffe, or 0xffffffff");
  const [g, w] = yc(t, n, "output count");
  n = w, g !== 1 && g !== 2 && me("transaction must contain one or two outputs");
  const m = [], v = { p2pkh: 546n, p2sh: 540n, p2wpkh: 294n, p2wsh: 330n, p2tr: 330n };
  for (let U = 0; U < g; U += 1) {
    const [L, B] = lo(t, n, 8, `output ${U} amount`);
    n = B;
    const N = KC(L);
    (N < 1n || N > Xo) && me(`output ${U} amount is outside the Bitcoin money range`);
    const [F, T] = yc(t, n, `output ${U} script length`);
    n = T;
    const [I, _] = lo(t, n, F, `output ${U} script`);
    n = _;
    const A = Gv(I);
    F !== { p2pkh: 25, p2sh: 23, p2wpkh: 22, p2wsh: 34, p2tr: 34 }[A] && me(`output ${U} script length is not canonical for ${A}`), N < v[A] && me(`output ${U} is below the V1 ${A} dust floor`), m.push({ amountSats: N, scriptPubKey: I, kind: A });
  }
  const [x, b] = lo(t, n, 4, "locktime");
  n = b;
  const k = Zl(x);
  k !== 0 && me("locktime must be exactly zero"), n !== t.length && me("transaction has trailing bytes");
  const K = m.reduce((U, L) => U + L.amountSats, 0n);
  return (K < 1n || K > Xo) && me("output total is outside the Bitcoin money range"), { raw: t, prevoutHashLe: o, prevoutIndex: d, sequence: h, outputs: m, locktime: k };
}
function HC(e, t) {
  const n = se(new TextEncoder().encode(e));
  return se(ze(n, n, t));
}
function UC(e, t, n) {
  const r = ze(e.prevoutHashLe, _t(e.prevoutIndex)), i = ze(new Uint8Array([n.length]), n), o = e.outputs.map((s) => ze(Td(s.amountSats), new Uint8Array([s.scriptPubKey.length]), s.scriptPubKey)), a = ze(
    new Uint8Array([0, 0]),
    _t(2),
    _t(e.locktime),
    se(r),
    se(Td(t)),
    se(i),
    se(_t(e.sequence)),
    se(ze(...o)),
    new Uint8Array([0]),
    _t(0)
  );
  return HC("TapSighash", a);
}
function LC(e) {
  return BigInt(`0x${G(e)}`);
}
function Xu(e) {
  return Cf(se(e));
}
function fw(e, t) {
  const n = ze(new Uint8Array([e]), t), r = se(se(n)).slice(0, 4), i = ze(n, r);
  let o = LC(i), a = "";
  for (; o > 0n; ) {
    const s = Number(o % 58n);
    a = CC[s] + a, o /= 58n;
  }
  for (const s of i) {
    if (s !== 0) break;
    a = `1${a}`;
  }
  return a;
}
function zC(e, t, n) {
  let r = 0, i = 0;
  const o = [], a = (1 << n) - 1;
  for (const s of e)
    for (r = r << t | s, i += t; i >= n; )
      i -= n, o.push(r >> i & a);
  return i > 0 && o.push(r << n - i & a), o;
}
function NC(e) {
  const t = [996825010, 642813549, 513874426, 1027748829, 705979059];
  let n = 1;
  for (const r of e) {
    const i = n >>> 25;
    n = (n & 33554431) << 5 ^ r;
    for (let o = 0; o < 5; o += 1) i >>> o & 1 && (n ^= t[o]);
  }
  return n >>> 0;
}
function Yl(e, t, n) {
  const r = e === "bitcoin" ? "bc" : e === "regtest" ? "bcrt" : "tb", i = [t, ...zC(n, 8, 5)], o = [...r].map((d) => d.charCodeAt(0) >> 5).concat([0], [...r].map((d) => d.charCodeAt(0) & 31)), a = t === 0 ? BC : RC, s = NC(o.concat(i, [0, 0, 0, 0, 0, 0])) ^ a, c = Array.from({ length: 6 }, (d, l) => s >>> 5 * (5 - l) & 31);
  return `${r}1${i.concat(c).map((d) => OC[d]).join("")}`;
}
function ws(e, t) {
  const n = Gv(t), r = e === "bitcoin";
  return n === "p2pkh" ? fw(r ? 0 : 111, t.slice(3, 23)) : n === "p2sh" ? fw(r ? 5 : 196, t.slice(2, 22)) : n === "p2wpkh" || n === "p2wsh" ? Yl(e, 0, t.slice(2)) : Yl(e, 1, t.slice(2));
}
function MC(e) {
  const t = Xu(e), n = ze(new Uint8Array([0, 20]), t);
  return [
    ze(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    n,
    ze(new Uint8Array([169, 20]), Xu(n), new Uint8Array([135]))
  ];
}
function Io(e, t) {
  return e.length === t.length && e.every((n, r) => n === t[r]);
}
function wc(e) {
  const t = e / 100000000n, n = e % 100000000n;
  return n === 0n ? `${t}.00000000` : `${t}.${n.toString().padStart(8, "0")}`;
}
function Yv(e, t) {
  const n = e / BigInt(t), r = e % BigInt(t);
  if (r === 0n) return `${n.toString()} sat/vB`;
  const i = (r * 10000n / BigInt(t)).toString().padStart(4, "0").replace(/0+$/, "");
  return `${n.toString()}.${i} sat/vB`;
}
function Xv(e) {
  return G(se(se(e.raw)).slice().reverse());
}
function DC(e, t) {
  const n = t.transaction, r = ee("bitcoin.network", { network: e.network }), i = [
    ee("bitcoin.title"),
    ...t.highFeeWarning ? [ee("bitcoin.highFeeWarning"), ""] : [],
    r,
    ee("bitcoin.networkWarning"),
    ee("bitcoin.input", { txid: G(n.prevoutHashLe.slice().reverse()), vout: n.prevoutIndex }),
    ee("bitcoin.inputAmount", { sats: e.prevout.amountSats, btc: wc(BigInt(e.prevout.amountSats)) }),
    ee("bitcoin.outputs")
  ];
  return n.outputs.forEach((o, a) => {
    const s = t.sameKeyOutputIndexes.includes(a);
    i.push(ee("bitcoin.output", {
      index: a + 1,
      address: ws(e.network, o.scriptPubKey),
      sats: o.amountSats.toString(),
      btc: wc(o.amountSats),
      role: ee(s ? "bitcoin.sameKeyReturn" : "bitcoin.recipient")
    }));
  }), i.push(
    ee("bitcoin.fee", { sats: t.feeSats.toString(), btc: wc(t.feeSats), rate: Yv(t.feeSats, t.signedVsize) }),
    ee("bitcoin.vsize", { vsize: t.signedVsize }),
    ee(n.sequence === 4294967293 ? "bitcoin.rbfSignals" : "bitcoin.rbfDoesNotSignal"),
    ee("bitcoin.netLeaving", { sats: t.netLeavingSats.toString(), btc: wc(t.netLeavingSats) }),
    ee("bitcoin.unsignedTxid", { txid: Xv(n) }),
    ee("bitcoin.outputKey", { key: G(t.outputKeyXOnly) })
  ), i.join(`
`);
}
function FC(e, t) {
  const n = lw(e, "signingContext");
  uw(n, ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"], "bitcoin signingContext"), n.kind !== cw && me("unsupported Bitcoin signing_context kind"), (typeof n.network != "string" || !Vv.includes(n.network)) && me("bitcoin signing_context network is invalid");
  const r = $c(n.unsignedTransaction, "unsignedTransaction");
  r.length > Wv * 2 && me("unsignedTransaction exceeds the 137-byte V1 limit");
  const i = lw(n.prevout, "signingContext.prevout");
  uw(i, ["amountSats", "scriptPubKey"], "signingContext.prevout");
  const o = $C(i.amountSats, "prevout.amountSats", 1, Number(Xo)), a = $c(i.scriptPubKey, "prevout.scriptPubKey", 68);
  a.startsWith("5120") || me("prevout.scriptPubKey must be a lowercase P2TR output key script"), n.digestAlgorithm !== dw && me("unsupported Bitcoin digest algorithm");
  const s = $c(n.digest, "signingContext.digest", 64);
  return s !== t && me("Bitcoin signing_context digest must match the sign request digest exactly"), {
    kind: cw,
    network: n.network,
    unsignedTransaction: r,
    prevout: { amountSats: o, scriptPubKey: a },
    digestAlgorithm: dw,
    digest: s
  };
}
function Jv(e, t, n) {
  const r = FC(e, t), i = Zv(r.unsignedTransaction), o = Uint8Array.from(r.prevout.scriptPubKey.match(/../g), (m) => Number.parseInt(m, 16)), a = o.slice(2);
  let s;
  if (n !== void 0) {
    const m = $c(n, "signing public key", 66);
    s = Uint8Array.from(m.match(/../g), (x) => Number.parseInt(x, 16)), s[0] !== 2 && s[0] !== 3 && me("signing public key must be compressed secp256k1");
    const v = Zb(m);
    Io(a, v) || me("prevout.scriptPubKey does not bind to the signing key's BIP86 output key");
  }
  if (s)
    for (const m of i.outputs)
      MC(s).some((v) => Io(v, m.scriptPubKey)) && me("transaction sends to a same-key legacy or SegWit-v0 address this workflow cannot spend");
  const c = i.outputs.flatMap((m, v) => Io(m.scriptPubKey, o) ? [v] : []);
  c.length > 1 && me("transaction may contain at most one same-key P2TR return output");
  const d = i.outputs.reduce((m, v) => m + v.amountSats, 0n), l = BigInt(r.prevout.amountSats) - d;
  l <= 0n && me("transaction fee must be positive");
  const u = i.raw.length * 4 + 68, f = Math.ceil(u / 4);
  l > 10000n * BigInt(f) && me("transaction fee rate exceeds the 10,000 sat/vB V1 safety ceiling");
  const p = G(UC(i, BigInt(r.prevout.amountSats), o));
  p !== r.digest && me("Bitcoin signing_context digest does not match the independently computed BIP341 digest");
  const h = c.reduce((m, v) => m + i.outputs[v].amountSats, 0n), g = l > 100n * BigInt(f) || l * 100n > BigInt(r.prevout.amountSats) * 2n, w = BigInt(r.prevout.amountSats) - h;
  return {
    digest: p,
    display: DC(r, {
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
      spendingAddress: ws(r.network, o),
      inputTxid: G(i.prevoutHashLe.slice().reverse()),
      inputVout: i.prevoutIndex,
      inputAmountSats: BigInt(r.prevout.amountSats),
      outputs: i.outputs.map((m, v) => ({
        address: ws(r.network, m.scriptPubKey),
        amountSats: m.amountSats,
        sameKey: c.includes(v)
      })),
      feeSats: l,
      feeRate: Yv(l, f),
      signedVsize: f,
      netLeavingSats: w,
      highFeeWarning: g,
      sequence: i.sequence,
      signalsRbf: i.sequence === 4294967293,
      locktime: i.locktime,
      unsignedTxid: Xv(i),
      ...n !== void 0 ? { internalKeyXOnly: n.slice(2).toLowerCase() } : {},
      outputKeyXOnly: G(a),
      unsignedTransaction: r.unsignedTransaction,
      prevoutScriptPubKey: r.prevout.scriptPubKey
    },
    transaction: i,
    outputKeyXOnly: a
  };
}
const pw = `avault-agent-operation:v1
`;
function uo(e) {
  if (typeof e != "object" || e === null || Array.isArray(e)) throw new Error("signing context is malformed");
  return e;
}
function hw(e) {
  return e.startsWith("0x") ? e.toLowerCase() : `0x${e.toLowerCase()}`;
}
function Xl(e, t) {
  const n = hw(e), r = hw(t);
  if (n !== r)
    throw new Error("signing digest does not match verified context");
  return r.slice(2);
}
function Kc(e) {
  return typeof e == "bigint" ? e.toString() : typeof e == "string" || typeof e == "number" || typeof e == "boolean" ? String(e) : e == null ? "" : Po(e);
}
function Po(e) {
  if (typeof e == "bigint") return JSON.stringify(e.toString());
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(Po).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${Po(t[n])}`).join(",")}}`;
}
const jC = mT([
  "function approve(address spender,uint256 amount)",
  // A common extension, not an EIP-20 method: the amount is added to the current allowance.
  "function increaseAllowance(address spender,uint256 addedValue)",
  "function transfer(address to,uint256 amount)",
  "function transferFrom(address from,address to,uint256 amount)",
  "function permit(address owner,address spender,uint256 value,uint256 deadline,uint8 v,bytes32 r,bytes32 s)",
  "function setApprovalForAll(address operator,bool approved)",
  "function safeTransferFrom(address from,address to,uint256 tokenId)",
  "function safeTransferFrom(address from,address to,uint256 tokenId,bytes data)"
]), VC = {
  approve: "ERC-20/ERC-721 approve",
  increaseAllowance: "ERC-20 increaseAllowance (extension)",
  transfer: "ERC-20 transfer",
  transferFrom: "ERC-20/ERC-721 transferFrom",
  permit: "ERC-20 permit",
  setApprovalForAll: "ERC-721 setApprovalForAll",
  safeTransferFrom: "ERC-721 safeTransferFrom",
  safeTransferFromWithData: "ERC-721 safeTransferFrom"
}, WC = new Map(
  jC.map((e) => {
    const t = e.name === "safeTransferFrom" && e.inputs.length === 4 ? "safeTransferFromWithData" : e.name;
    return [x5(e), { call: t, item: e }];
  })
);
function qC(e) {
  return `${e.name}(${e.inputs.map((t) => t.type).join(",")})`;
}
function GC(e) {
  if (e == null || e === "" || e === "0x") return "0x";
  if (typeof e != "string" || !/^0x[0-9a-fA-F]*$/.test(e) || e.length % 2 !== 0)
    throw new Error("EVM transaction calldata is malformed");
  return e.toLowerCase();
}
const ZC = /* @__PURE__ */ new Set([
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
]), YC = /* @__PURE__ */ new Set(["domain", "types", "primaryType", "message"]);
function Jl(e, t, n) {
  const r = Object.keys(e).filter((i) => !t.has(i));
  if (r.length > 0)
    throw new Error(`${n} carries unsupported field: ${r.sort().join(", ")}`);
}
function Qv(e) {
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
function XC(e, t) {
  if (t.chainId === void 0 || t.chainId === null || t.chainId === "")
    throw new Error("EVM transaction chain id is required");
  if (String(t.chainId) !== String(e.chainId))
    throw new Error("EVM transaction chain id mismatch");
}
function JC(e) {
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
function QC(e) {
  if (e.length < 10) return null;
  const t = WC.get(e.slice(0, 10));
  if (!t) return null;
  let n;
  try {
    if (n = T5(t.item.inputs, `0x${e.slice(10)}`), Kp(t.item.inputs, n).toLowerCase() !== `0x${e.slice(10)}`) return null;
  } catch {
    return null;
  }
  return {
    call: t.call,
    signature: qC(t.item),
    arguments: t.item.inputs.map((r, i) => ({
      name: r.name ?? `arg${i}`,
      type: r.type,
      value: Kc(n[i])
    }))
  };
}
function e6(e, t, n) {
  const r = Qv(e), i = GC(e.data), o = (c) => (t[c] === void 0 ? 0n : t[c]).toString(), a = e.to === void 0 || e.to === null || e.to === "" ? null : String(e.to), s = a === null ? null : QC(i);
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
function t6(e) {
  const t = [ee("evm.title", { chainId: e.chainId })];
  if (e.blindSigning && t.push(ee("sign.blindNotice")), t.push(
    ee("evm.type", { type: e.type }),
    e.to === null ? ee("evm.contractCreation") : ee("evm.to", { to: e.to }),
    ee("evm.value", { value: e.value }),
    ee("evm.nonce", { value: e.nonce }),
    ee("evm.gas", { value: e.gas })
  ), e.gasPrice !== void 0 && t.push(ee("evm.gasPrice", { value: e.gasPrice })), e.maxFeePerGas !== void 0 && t.push(ee("evm.maxFeePerGas", { value: e.maxFeePerGas })), e.maxPriorityFeePerGas !== void 0 && t.push(ee("evm.maxPriorityFeePerGas", { value: e.maxPriorityFeePerGas })), e.decoded) {
    t.push(ee("evm.call", { call: `${VC[e.decoded.call]} ${e.decoded.signature}` }));
    for (const n of e.decoded.arguments) t.push(`  ${n.name} (${n.type}): ${n.value}`);
  }
  return t.push(
    e.selector === null ? ee("evm.selectorNone") : ee("evm.selector", { selector: e.selector }),
    e.calldata === "0x" ? ee("evm.calldataNone") : ee("evm.calldata", { bytes: e.calldataBytes, calldata: e.calldata })
  ), t.join(`
`);
}
function n6(e) {
  nn(e);
  const t = uo(e), n = {
    "evm-transaction": ["kind", "chainId", "unsignedTransaction", "digestAlgorithm", "digest"],
    "eip-712-typed-data": ["kind", "typedData", "digestAlgorithm", "digest"],
    "avault-agent-operation": ["kind", "canonicalPreimage", "digestAlgorithm", "digest"],
    "bitcoin-taproot-keypath-v1": ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"]
  }, r = Object.hasOwn(n, e.kind) ? n[e.kind] : void 0;
  if (!r) throw new Error("unsupported signing context");
  if (Jl(t, new Set(r), "signing context"), typeof e.digest != "string" || !/^(?:0x)?[0-9a-fA-F]{64}$/.test(e.digest))
    throw new Error("signing context digest must be 32 bytes");
  switch (e.kind) {
    case "evm-transaction": {
      if (e.digestAlgorithm !== "keccak256") throw new Error("unsupported EVM digest algorithm");
      const i = uo(e.unsignedTransaction);
      Jl(i, ZC, "EVM transaction"), XC(e, i), Qv(i);
      const o = JC(i), a = pC(o), s = Xl(e.digest, Hn(a)), c = e6(i, o, a);
      if (TC(a) !== c.type) throw new Error("EVM transaction type does not match its serialization");
      return {
        digest: s,
        challenge: qt(s),
        display: t6(c),
        evm: c
      };
    }
    case "eip-712-typed-data": {
      if (e.digestAlgorithm !== "eip712") throw new Error("unsupported EIP-712 digest algorithm");
      const i = uo(e.typedData);
      Jl(i, YC, "EIP-712 typed data");
      const o = uo(i.domain);
      if (o.chainId === void 0 || o.verifyingContract === void 0)
        throw new Error("EIP-712 domain must include chainId and verifyingContract");
      const a = Xl(e.digest, AC(i));
      return {
        digest: a,
        challenge: qt(a),
        display: [
          "EIP-712 typed data",
          `domain.chainId: ${Kc(o.chainId)}`,
          `domain.verifyingContract: ${Kc(o.verifyingContract)}`,
          `domain: ${Po(o)}`,
          `types: ${Po(uo(i.types))}`,
          `primaryType: ${Kc(i.primaryType)}`,
          `message: ${Po(uo(i.message))}`
        ].join(`
`),
        typedData: i
      };
    }
    case "avault-agent-operation": {
      if (e.digestAlgorithm !== "avault-operation-hash-v1") throw new Error("unsupported avault digest algorithm");
      if (typeof e.canonicalPreimage != "string" || !e.canonicalPreimage.startsWith(pw) || e.canonicalPreimage.slice(pw.length).trim().length === 0)
        throw new Error("canonical preimage must start with avault-agent-operation:v1\\n followed by operation text; recreate the request");
      const i = Xl(e.digest, qA(se(new TextEncoder().encode(e.canonicalPreimage))));
      return {
        digest: i,
        challenge: qt(i),
        display: ["Avault agent operation", e.canonicalPreimage].join(`
`)
      };
    }
    case "bitcoin-taproot-keypath-v1": {
      const i = Jv(e, e.digest);
      return {
        digest: i.digest,
        challenge: qt(i.digest),
        display: i.display
      };
    }
    default:
      throw new Error("unsupported signing context");
  }
}
function Hc(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const t = e.messageHex;
  if (typeof t == "string")
    try {
      Sm(t);
    } catch {
      throw new y("invalid_payload", "signing messageHex exceeds the 1 MiB decoded limit");
    }
}
function pl(e) {
  if (Hc(e), nn(e), !e || typeof e != "object" || Array.isArray(e)) throw new y("invalid_payload", "Solana signing context must be an object");
  const t = e;
  if (t.kind !== "solana-transaction-v1" || Object.keys(t).some((n) => n !== "kind" && n !== "messageHex") || typeof t.messageHex != "string" || t.messageHex.length === 0 || t.messageHex.length % 2 !== 0 || !/^[0-9a-f]+$/.test(t.messageHex))
    throw new y("invalid_payload", "Solana context requires only kind and nonempty lowercase even messageHex; no digest alias");
  return { kind: "solana-transaction-v1", messageHex: t.messageHex };
}
function r6(e, t, n) {
  if (n.kind !== "keypair" || !n.publicKey) throw new Error("protected signing requires a keypair protected record");
  const r = vr(n.curve);
  if (e === Xa || t.kind === "solana-transaction-v1" || r === "ed25519") {
    if (e !== Xa || t.kind !== "solana-transaction-v1" || r !== "ed25519")
      throw new y("invalid_payload", "Ed25519 signing requires an Ed25519 record, ed25519 scheme and Solana context together");
    pl(t);
  }
}
const Cs = 1048576, i6 = ["bitcoin-p2pkh-v1", "bitcoin-p2wpkh-v1"];
function It(e, t, n, r) {
  if (typeof e != "string" || e.length === 0 || e.length > t * 2 || e.length % 2 || r !== void 0 && e.length !== r * 2) throw new y("invalid_payload", `${n} has an invalid hexadecimal size`);
  for (let i = 0; i < e.length; i++) {
    const o = e.charCodeAt(i);
    if (!(o >= 48 && o <= 57) && !(o >= 97 && o <= 102)) throw new y("invalid_payload", `${n} must be lowercase hexadecimal`);
  }
  return e;
}
const yw = 524288, o6 = 4718592, a6 = 2162688;
function qe(e) {
  throw new y("invalid_payload", `Bitcoin resource limit: ${e}`);
}
function Pe(e, t) {
  if (!(!e || typeof e != "object"))
    return Object.getOwnPropertyDescriptor(e, t)?.value;
}
function Cd(e, t) {
  return !!e && typeof e == "object" && Object.hasOwn(e, t);
}
function s6(e) {
  return i6.includes(Pe(e, "kind")) || Cd(Pe(e, "prevout"), "parentTransaction");
}
function ek(e, t) {
  if (!e || typeof e != "object") return;
  const n = Pe(e, "prevout");
  Cd(n, "parentTransaction") && (It(Pe(n, "parentTransaction"), Cs, "parentTransaction"), t.set(n, "parentTransaction"));
  const r = Pe(e, "unsignedTransaction");
  r !== void 0 && It(r, 137, "unsignedTransaction");
  const i = Pe(e, "digest");
  i !== void 0 && It(i, 32, "digest", 32);
  const o = Pe(n, "txid");
  o !== void 0 && It(o, 32, "parent txid", 32);
  const a = Pe(n, "scriptPubKey");
  a !== void 0 && It(a, 25, "prevout script");
}
function Dp(e, t, n, r = 2) {
  let i = 0, o = 0, a = 0, s = 0, c = 0;
  const d = /* @__PURE__ */ new Set();
  function l(p, h = !1) {
    i += p, h || (o += p), (i > n || o > yw) && qe("canonical byte budget exceeded");
  }
  function u(p, h = !1) {
    p.length > (h ? Cs * 2 : yw) && qe("string size exceeded"), l(2);
    for (let g = 0; g < p.length; g++) {
      const w = p.charCodeAt(g);
      let m;
      if (w === 34 || w === 92 || w === 8 || w === 9 || w === 10 || w === 12 || w === 13) m = 2;
      else if (w < 32) m = 6;
      else if (w < 128) m = 1;
      else if (w < 2048) m = 2;
      else if (w >= 55296 && w <= 56319) {
        const v = p.charCodeAt(++g);
        v >= 56320 && v <= 57343 || qe("unpaired Unicode surrogate"), m = 4;
      } else
        w >= 56320 && w <= 57343 && qe("unpaired Unicode surrogate"), m = 3;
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
    (++a > 4096 || p.depth > 16) && qe("node/depth budget exceeded");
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
      Number.isSafeInteger(h) || qe("numbers must be safe integers"), l(String(h).length);
      continue;
    }
    if (typeof h == "string") {
      p.proof && (++s > r || (c += h.length) > 4194304) && qe("proof-copy budget exceeded"), u(h, p.proof);
      continue;
    }
    (!h || typeof h != "object") && qe("only JSON values are permitted"), d.has(h) && qe("cyclic structure");
    const g = Array.isArray(h);
    !g && Object.getPrototypeOf(h) !== Object.prototype && Object.getPrototypeOf(h) !== null && qe("only plain JSON objects are permitted"), g && h.length > 2048 && qe("array size/shape exceeded"), d.add(h), f.push({ exit: h });
    const w = Reflect.ownKeys(h);
    if (g) {
      w.length !== h.length + 1 && qe("array size/shape exceeded"), l(2 + Math.max(0, h.length - 1));
      for (let m = h.length - 1; m >= 0; m--) {
        const v = Object.getOwnPropertyDescriptor(h, String(m));
        (!v || !("value" in v) || !v.enumerable) && qe("array accessors/holes are not JSON"), f.push({ value: v.value, depth: p.depth + 1 });
      }
    } else {
      w.length > 128 && qe("object field budget exceeded");
      const m = [];
      for (const v of w) {
        typeof v != "string" && qe("symbol fields are not JSON");
        const x = Object.getOwnPropertyDescriptor(h, v);
        (!("value" in x) || !x.enumerable) && qe("accessor/nonenumerable fields are not JSON"), m.push([v, x.value]);
      }
      l(2 + Math.max(0, m.length - 1));
      for (const [v, x] of m) {
        u(v), l(1), v === "parentTransaction" && t.get(h) !== v && qe("additional embedded proof copy");
        const b = t.get(h) === v;
        b && typeof x != "string" && qe("proof must be a string"), f.push({ value: x, depth: p.depth + 1, proof: b });
      }
    }
  }
}
function tk(e) {
  const t = /* @__PURE__ */ new Map();
  ek(e, t), Dp(e, t, Pe(e, "kind") === "bitcoin-p2wpkh-v1" ? 4096 : a6);
}
function c6(e) {
  const t = Pe(Pe(e, "context"), "release"), n = Pe(e, "delivery"), r = Pe(Pe(n, "operation_context"), "release"), i = [Pe(e, "signingContext"), Pe(e, "signing_context"), Pe(t, "signingContext"), Pe(n, "signing_context"), Pe(r, "signingContext")];
  if (!i.some(s6)) return;
  Cd(e, "signingContext") && Cd(e, "signing_context") && qe("multiple direct context aliases");
  const o = /* @__PURE__ */ new Map();
  for (const s of i) ek(s, o);
  const a = Pe(Pe(e, "material"), "envelope");
  if (a && typeof a == "object") {
    const s = Reflect.ownKeys(a);
    s.length > 128 && qe("material envelope field budget exceeded");
    for (const c of s) {
      const d = Object.getOwnPropertyDescriptor(a, c)?.value;
      typeof d == "string" && d.length > 262144 && qe("material envelope string exceeded");
    }
  }
  Dp(e, o, o6);
  for (const s of i) s !== void 0 && tk(s);
}
const d6 = ["review.kind.bitcoinLegacyTransfer", "review.kind.bitcoinNativeTransfer"], l6 = 2621440;
function nk(e) {
  const t = Pe(e, "review");
  if (!d6.includes(Pe(t, "kind"))) return;
  const n = Pe(t, "details"), r = /* @__PURE__ */ new Map();
  if (Array.isArray(n) && n.length <= 16)
    for (let i = 0; i < n.length; i++) {
      const o = Pe(Pe(n, String(i)), "fields");
      if (!(!Array.isArray(o) || o.length > 512))
        for (let a = 0; a < o.length; a++) {
          const s = Pe(o, String(a));
          Pe(s, "label") === "review.field.parentTransaction" && (It(Pe(s, "value"), Cs, "parentTransaction"), r.set(s, "value"));
        }
    }
  Dp(e, r, l6, 1);
}
function li(e) {
  if (!e || typeof e != "object") return !1;
  const t = e.kind;
  return t === "bitcoin-p2pkh-v1" || t === "bitcoin-p2wpkh-v1";
}
function Ie(e) {
  throw new y("invalid_payload", e);
}
function ww(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && Ie(`${t} must be an object`), e;
}
function gw(e, t, n) {
  (Object.keys(e).length !== t.length || t.some((r) => !Object.hasOwn(e, r))) && Ie(`${n} has unsupported or missing fields`);
}
function mw(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < t || e > n) && Ie(`${r} is outside its integer range`), e;
}
function mo(e) {
  return se(se(e));
}
function Ju(e) {
  return G(mo(e).reverse());
}
function Fp(e) {
  It(e, 33, "selected public key", 33), /^(02|03)/.test(e) || Ie("selected public key must be compressed secp256k1");
  const t = We(e);
  try {
    Se.Point.fromBytes(t).assertValidity();
  } catch {
    Ie("selected public key is not a secp256k1 point");
  }
  return t;
}
function gc(e) {
  const t = Xu(Fp(e));
  return {
    p2pkh: ze(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    p2wpkh: ze(new Uint8Array([0, 20]), t),
    p2tr: ze(new Uint8Array([81, 32]), Zb(e))
  };
}
function u6(e) {
  const t = It(e, Cs, "parentTransaction"), n = We(t);
  let r = 0;
  function i(f) {
    (!Number.isSafeInteger(f) || f < 0 || f > n.length - r) && Ie("funding transaction is truncated");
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
    return (h === 253 && g < 253n || h === 254 && g < 65536n || h === 255 && g < 4294967296n) && Ie(`funding ${p} has a nonminimal CompactSize`), (g > BigInt(Number.MAX_SAFE_INTEGER) || g > BigInt(f)) && Ie(`funding ${p} exceeds its bound`), Number(g);
  }
  i(4);
  const s = a(128, "input count");
  s === 0 && Ie("funding transaction must have 1..128 inputs, without witness serialization");
  for (let f = 0; f < s; f++)
    i(36), i(a(1e4, "input script length")), i(4);
  const c = a(128, "output count");
  c === 0 && Ie("funding transaction must have 1..128 outputs");
  const d = [];
  let l = 0n;
  for (let f = 0; f < c; f++) {
    const p = o(8);
    l += p, (p > Xo || l > Xo) && Ie("funding output amount/total exceeds the Bitcoin money range");
    const h = i(a(1e4, "output script length"));
    d.push({ amountSats: p, scriptPubKey: h });
  }
  i(4), r !== n.length && Ie("funding transaction has trailing bytes or witnesses");
  const u = mo(n);
  return { raw: n, outputs: d, hash: u, txid: G(u.slice().reverse()) };
}
function f6(e, t) {
  tk(e);
  const n = ww(e, "Bitcoin signingContext"), r = ww(n.prevout, "Bitcoin prevout");
  Object.hasOwn(r, "parentTransaction") && It(r.parentTransaction, Cs, "parentTransaction"), gw(n, ["kind", "addressType", "network", "unsignedTransaction", "prevout", "sighashType", "digestAlgorithm", "digest"], "Bitcoin signingContext");
  const i = n.kind === "bitcoin-p2pkh-v1";
  return (!i && n.kind !== "bitcoin-p2wpkh-v1" || n.addressType !== (i ? "p2pkh" : "p2wpkh") || n.digestAlgorithm !== (i ? "bitcoin-legacy-sighash-all" : "bitcoin-bip143-sighash-all") || n.sighashType !== 1) && Ie("Bitcoin context kind/type/algorithm/SIGHASH_ALL mismatch"), Vv.includes(n.network) || Ie("Bitcoin network is invalid"), It(n.unsignedTransaction, 137, "unsignedTransaction"), It(n.digest, 32, "digest", 32), n.digest !== t && Ie("Bitcoin context digest differs from request digest"), gw(r, i ? ["parentTransaction", "txid", "vout", "amountSats", "scriptPubKey"] : ["amountSats", "scriptPubKey"], "Bitcoin prevout"), mw(r.amountSats, 1, Number(Xo), "prevout amount"), It(r.scriptPubKey, i ? 25 : 22, "prevout script", i ? 25 : 22), i && (It(r.txid, 32, "parent txid", 32), mw(r.vout, 0, 4294967295, "prevout vout")), n;
}
function p6(e) {
  return ze(...e.outputs.map((t) => ze(Td(t.amountSats), new Uint8Array([t.scriptPubKey.length]), t.scriptPubKey)));
}
function h6(e, t, n, r) {
  t !== "p2pkh" && t !== "p2wpkh" && Ie("unsupported ECDSA Bitcoin type");
  const i = ze(e.prevoutHashLe, _t(e.prevoutIndex)), o = ze(new Uint8Array([r.length]), r), a = p6(e), s = t === "p2pkh" ? ze(_t(2), new Uint8Array([1]), i, o, _t(e.sequence), new Uint8Array([e.outputs.length]), a, _t(e.locktime), _t(1)) : ze(_t(2), mo(i), mo(_t(e.sequence)), i, o, Td(n), _t(e.sequence), mo(a), _t(e.locktime), _t(1));
  return G(mo(s));
}
function y6(e, t) {
  return e === "p2pkh" ? { min: t + 44, max: t + 107 } : { min: Math.ceil((4 * t + 47) / 4), max: Math.ceil((4 * t + 110) / 4) };
}
function rk(e, t, n) {
  const r = 100n * e / BigInt(n), i = (100n * e + BigInt(t) - 1n) / BigInt(t), o = (a) => `${a / 100n}.${(a % 100n).toString().padStart(2, "0")}`;
  return { lo100: r, hi100: i, lower: o(r), upper: o(i) };
}
function ik(e, t, n) {
  return e <= 0n && Ie("transaction fee must be positive"), e > 10000n * BigInt(n) && Ie("transaction fee exceeds the conservative 10,000 sat/vB ceiling"), e > 100n * BigInt(n) || 100n * e > 2n * t;
}
function ok(e, t, n, r) {
  const i = f6(e, t), o = Zv(i.unsignedTransaction), a = gc(n), s = a[i.addressType];
  let c;
  if (i.kind === "bitcoin-p2pkh-v1") {
    const v = i.prevout;
    c = u6(v.parentTransaction), (!Io(o.prevoutHashLe, c.hash) || v.txid !== c.txid || v.vout !== o.prevoutIndex || v.vout >= c.outputs.length) && Ie("Legacy parent txid/outpoint/vout mismatch");
    const x = c.outputs[v.vout];
    (x.amountSats <= 0n || x.amountSats !== BigInt(v.amountSats) || G(x.scriptPubKey) !== v.scriptPubKey) && Ie("Legacy selected parent amount/script mismatch");
  }
  i.prevout.scriptPubKey !== G(s) && Ie("prevout script does not match the selected key/type");
  const d = h6(o, i.addressType, BigInt(i.prevout.amountSats), a.p2pkh);
  d !== i.digest && Ie("Bitcoin digest differs from independently computed SIGHASH_ALL");
  const l = r ?? { p2pkh: n, p2wpkh: n, p2tr: n };
  l[i.addressType] !== n && Ie("selected BTC purpose point differs from selected key");
  const u = r ? [gc(l.p2pkh).p2pkh, gc(l.p2wpkh).p2wpkh, gc(l.p2tr).p2tr] : Object.values(a), f = o.outputs.flatMap((v, x) => u.some((b) => Io(b, v.scriptPubKey)) ? [x] : []);
  f.length > 1 && Ie("transaction must not have more than one same-key/account return OUTPUT");
  const p = BigInt(i.prevout.amountSats), h = p - o.outputs.reduce((v, x) => v + x.amountSats, 0n), g = y6(i.addressType, o.raw.length), w = ik(h, p, g.min), m = f.length ? o.outputs[f[0]].amountSats : 0n;
  return {
    context: i,
    transaction: o,
    digest: d,
    publicKey: n,
    facts: {
      network: i.network,
      addressType: i.addressType,
      spendingAddress: ws(i.network, s),
      inputTxid: G(o.prevoutHashLe.slice().reverse()),
      inputVout: o.prevoutIndex,
      inputAmountSats: p,
      prevoutScriptPubKey: i.prevout.scriptPubKey,
      scriptCode: G(a.p2pkh),
      serializedScriptCode: `19${G(a.p2pkh)}`,
      outputs: o.outputs.map((v, x) => ({ index: x, address: ws(i.network, v.scriptPubKey), kind: v.kind, amountSats: v.amountSats, scriptPubKey: G(v.scriptPubKey), returned: f.includes(x) })),
      feeSats: h,
      vsize: g,
      rate: rk(h, g.min, g.max),
      highFeeWarning: w,
      returnedSats: m,
      netLeavingSats: p - m,
      sequence: o.sequence,
      signalsRbf: o.sequence === 4294967293,
      locktime: o.locktime,
      unsignedTransaction: i.unsignedTransaction,
      unsignedTemplateHash: Ju(o.raw),
      ...c ? { parent: { transaction: i.kind === "bitcoin-p2pkh-v1" ? i.prevout.parentTransaction : "", txid: c.txid, byteLength: c.raw.length } } : {}
    }
  };
}
function w6(e, t, n) {
  const r = It(e, 71, "DER signature");
  r.length < 16 && Ie("DER signature must be 8..71 bytes"), It(t, 32, "digest", 32);
  const i = Fp(n), o = We(r);
  try {
    const a = Se.Signature.fromBytes(o, "der");
    (a.r <= 0n || a.s <= 0n || a.hasHighS() || !Io(a.toBytes("der"), o) || !Se.verify(o, We(t), i, { prehash: !1, lowS: !0, format: "der" })) && Ie("invalid strict low-S DER signature for selected point/digest");
  } catch {
    Ie("invalid strict low-S DER signature for selected point/digest");
  }
  return o;
}
function g6(e, t, n, r, i) {
  const o = ok(e, t, n, i), a = w6(r, o.digest, n), s = o.transaction, c = Fp(n), d = ze(a, new Uint8Array([1]));
  let l, u;
  if (o.context.addressType === "p2pkh") {
    const h = ze(new Uint8Array([d.length]), d, new Uint8Array([33]), c);
    l = ze(s.raw.subarray(0, 41), new Uint8Array([h.length]), h, s.raw.subarray(42)), u = 4 * l.length, l.length !== s.raw.length + a.length + 36 && Ie("Legacy signed size closure failed");
  } else {
    const h = ze(new Uint8Array([2, d.length]), d, new Uint8Array([33]), c);
    l = ze(s.raw.subarray(0, 4), new Uint8Array([0, 1]), s.raw.subarray(4, s.raw.length - 4), h, s.raw.subarray(s.raw.length - 4)), u = 3 * s.raw.length + l.length, u !== 4 * s.raw.length + a.length + 39 && Ie("Native signed weight closure failed");
  }
  const f = Math.ceil(u / 4);
  (f < o.facts.vsize.min || f > o.facts.vsize.max) && Ie("signed vsize is outside its conservative range");
  const p = ik(o.facts.feeSats, o.facts.inputAmountSats, f);
  return {
    signature: G(a),
    signedTransaction: G(l),
    weight: u,
    vsize: f,
    txid: Ju(o.context.addressType === "p2wpkh" ? s.raw : l),
    wtxid: Ju(l),
    feeSats: o.facts.feeSats,
    rate: rk(o.facts.feeSats, f, f),
    highFeeWarning: p || o.facts.highFeeWarning
  };
}
const Uc = Object.freeze({
  // The source now includes authenticated fresh-UV/key proof and one-sign local
  // closure for BOTH new kinds. Release/pin registry enablement remains separate.
  ordinaryInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  hdInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  ecdsaReturnTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"])
});
function m6(e = Uc) {
  return ["p2pkh", "p2wpkh", "p2tr"].every((t) => e.ordinaryInputTypes.includes(t));
}
const ak = "11111111111111111111111111111111", sk = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", b6 = "SysvarRecentB1ockHashes11111111111111111111", v6 = 2, k6 = 4, x6 = 3, S6 = 12;
function hr(e) {
  return { decoded: null, undecodedReason: e };
}
function ck(e, t) {
  let n = 0n;
  for (let r = 7; r >= 0; r -= 1) n = n << 8n | BigInt(e[t + r]);
  return n.toString();
}
function jp(e) {
  const t = [];
  for (const n of e) {
    if (n.source !== "static") return null;
    t.push(n.address);
  }
  return t;
}
function _6(e, t) {
  const n = t.length >= 4 ? (t[0] | t[1] << 8 | t[2] << 16 | t[3] << 24) >>> 0 : -1;
  return n === v6 && t.length === 12 ? A6(e, t) : n === k6 && t.length === 4 ? E6(e) : hr("unsupported_instruction");
}
function A6(e, t) {
  if (e.length !== 2) return hr("unsupported_instruction");
  const n = jp(e);
  if (!n) return hr("unresolved_account");
  const [r, i] = n;
  return { decoded: { kind: "system-transfer", source: r, destination: i, lamports: ck(t, 4) }, undecodedReason: null };
}
function E6(e) {
  if (e.length !== 3) return hr("unsupported_instruction");
  const t = jp(e);
  if (!t) return hr("unresolved_account");
  const [n, r, i] = t;
  return r !== b6 ? hr("unsupported_instruction") : { decoded: { kind: "system-advance-nonce", nonceAccount: n, recentBlockhashesSysvar: r, nonceAuthority: i }, undecodedReason: null };
}
function I6(e, t) {
  const n = t.length === 9 && t[0] === x6 && e.length === 3, r = t.length === 10 && t[0] === S6 && e.length === 4;
  if (!n && !r) return hr("unsupported_instruction");
  const i = jp(e);
  if (!i) return hr("unresolved_account");
  const o = ck(t, 1);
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
function P6(e, t, n) {
  return e === ak ? _6(t, n) : e === sk ? I6(t, n) : hr("unsupported_program");
}
const T6 = 32, Ql = 512, ma = 256, bw = 8, dk = 3, lk = /* @__PURE__ */ new Map([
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
]), uk = /* @__PURE__ */ new Set(["1", "10", "8453", "42161", "11155111", "11155420", "84532", "421614"]);
function fk(e) {
  return lk.has(e) ? [] : ["review.note.unknownChain"];
}
function pk(e) {
  const t = lk.get(e);
  return t === void 0 ? e : `${e} · ${t}`;
}
function Od(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function hk(e) {
  if (typeof e == "bigint") return e;
  if (typeof e != "string" && typeof e != "number" && typeof e != "boolean" && !Array.isArray(e)) return null;
  try {
    return BigInt(e);
  } catch {
    return null;
  }
}
function ni(e, t) {
  if (/^u?int\d*$/.test(e)) {
    const n = hk(t);
    return n === null ? JSON.stringify(t) ?? String(t) : n.toString();
  }
  return typeof t == "string" ? t : JSON.stringify(t) ?? String(t);
}
class vw extends Error {
}
function Rd(e, t, n, r, i, o) {
  if (i > T6) {
    o.omitted += 1;
    return;
  }
  const a = e[t];
  if (a !== void 0) {
    if (!Object.hasOwn(e, t) || !Array.isArray(a) || n === null || n === void 0) throw new vw(r);
    const s = Object(n), c = new Set(a.map((d) => d.name));
    for (const d of a) Rd(e, d.type, s[d.name], r ? `${r}.${d.name}` : d.name, i + 1, o);
    if (typeof n == "object")
      for (const d of Object.keys(n)) c.has(d) || o.uncovered.push(r ? `${r}.${d}` : d);
    return;
  }
  if (t !== "bytes" && t !== "string" && t.endsWith("]")) {
    if (!Array.isArray(n)) throw new vw(r);
    const s = t.slice(0, t.lastIndexOf("["));
    n.length === 0 && o.covered.push({ path: r, type: t, value: "[]" }), n.forEach((c, d) => Rd(e, s, c, `${r}[${d}]`, i + 1, o));
    return;
  }
  o.covered.push({ path: r, type: t, value: ni(t, n) });
}
function C6(e, t) {
  const n = /* @__PURE__ */ new Set(), r = (i) => {
    const o = /^\w*/.exec(i)[0];
    if (!(n.has(o) || !e[o])) {
      n.add(o);
      for (const a of e[o]) r(a.type);
    }
  };
  return r(t), n;
}
const yk = [["token", "address"], ["amount", "uint160"], ["expiration", "uint48"], ["nonce", "uint48"]], wk = [["token", "address"], ["amount", "uint256"]], O6 = { primaryType: "Permit", types: { Permit: [["owner", "address"], ["spender", "address"], ["value", "uint256"], ["nonce", "uint256"], ["deadline", "uint256"]] } }, R6 = { primaryType: "PermitSingle", types: { PermitSingle: [["details", "PermitDetails"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: yk } }, B6 = { primaryType: "PermitBatch", types: { PermitBatch: [["details", "PermitDetails[]"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: yk } }, $6 = {
  primaryType: "PermitTransferFrom",
  types: { PermitTransferFrom: [["permitted", "TokenPermissions"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: wk }
}, K6 = {
  primaryType: "PermitBatchTransferFrom",
  types: { PermitBatchTransferFrom: [["permitted", "TokenPermissions[]"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: wk }
};
function ba(e, t, n) {
  if (t !== n.primaryType) return !1;
  const r = C6(e, t), i = Object.keys(n.types);
  return r.size !== i.length || !i.every((o) => r.has(o)) ? !1 : i.every((o) => {
    const a = e[o], s = n.types[o];
    return Array.isArray(a) && a.length === s.length && a.every((c, d) => c.name === s[d][0] && c.type === s[d][1]);
  });
}
const kw = (1n << 256n) - 1n, H6 = (1n << 160n) - 1n;
function eu(e, t, n, r, i) {
  const o = hk(t), a = o === n;
  return {
    field: {
      label: e,
      ...i === void 0 ? {} : { index: i },
      value: o === null ? ni("string", t) : o.toString(),
      ...a ? { shownAs: r, notes: ["review.note.exactInDetails"] } : { notes: ["review.note.rawTokenUnits"] }
    },
    isMax: a
  };
}
function gi(e) {
  return typeof e == "string" ? e : ni("string", e);
}
function tu(e, t, n) {
  return { label: e, value: ni("uint256", t), time: "unix-seconds", notes: [n] };
}
function xw(e) {
  const t = e.filter((o) => o.isMax), n = e.filter((o) => !o.isMax), r = n.slice(0, Math.max(0, dk - t.length)), i = n.length - r.length;
  return {
    rows: [
      ...[...t, ...r].flatMap((o) => o.rows()),
      ...i > 0 ? [{ label: "review.field.moreTokens", value: "", notes: [{ key: "review.note.moreEntriesInDetails", count: i }] }] : []
    ],
    maxima: t.length
  };
}
function Sw(e, t, n, r) {
  return t.maxima <= dk ? [e, ...t.rows, r] : [
    e,
    { label: "review.field.maxEntries", value: String(t.maxima), notes: [{ key: "review.note.ofEntries", count: n }] },
    r,
    ...t.rows
  ];
}
function U6(e, t, n) {
  const r = ["review.warning.tokenAuthorization"];
  if (ba(e, t, O6)) {
    const a = eu("review.field.permitAmount", n.value, kw, "review.value.unlimited");
    return {
      kind: "review.kind.erc2612Permit",
      warnings: a.isMax ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: [
        { label: "review.field.spender", value: gi(n.spender), elide: !0 },
        a.field,
        tu("review.field.permitDeadline", n.deadline, "review.note.permitDeadline")
      ],
      identity: [
        { label: "review.field.permitOwner", value: gi(n.owner), elide: !0 },
        { label: "review.field.permitNonce", value: ni("uint256", n.nonce) }
      ]
    };
  }
  const i = ba(e, t, R6);
  if (i || ba(e, t, B6)) {
    const a = i ? [n.details] : Array.isArray(n.details) ? n.details : [], s = xw(a.map((c, d) => {
      const l = Od(c) ? c : {}, u = eu("review.field.permitTokenAmount", l.amount, H6, "review.value.unlimited", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [
          u.field,
          { label: "review.field.permitToken", index: d + 1, value: gi(l.token), elide: !0 },
          { label: "review.field.permitExpiration", index: d + 1, value: ni("uint48", l.expiration), notes: ["review.note.permit2Expiration"] }
        ]
      };
    }));
    return {
      kind: "review.kind.permit2Allowance",
      warnings: s.maxima > 0 ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: Sw(
        { label: "review.field.spender", value: gi(n.spender), elide: !0 },
        s,
        a.length,
        tu("review.field.signatureDeadline", n.sigDeadline, "review.note.signatureDeadline")
      ),
      identity: []
    };
  }
  const o = ba(e, t, $6);
  if (o || ba(e, t, K6)) {
    const a = o ? [n.permitted] : Array.isArray(n.permitted) ? n.permitted : [], s = xw(a.map((c, d) => {
      const l = Od(c) ? c : {}, u = eu("review.field.permitTokenAmount", l.amount, kw, "review.value.maximumOneTime", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [u.field, { label: "review.field.permitToken", index: d + 1, value: gi(l.token), elide: !0 }]
      };
    }));
    return {
      kind: "review.kind.permit2Transfer",
      warnings: s.maxima > 0 ? ["review.warning.oneTimeTransfer", "review.warning.maximumOneTimeTransfer"] : ["review.warning.oneTimeTransfer"],
      summary: Sw(
        // The Permit2 contract signs msg.sender as the spender; this is the value in the message.
        { label: "review.field.spender", value: gi(n.spender), elide: !0 },
        s,
        a.length,
        tu("review.field.permitDeadline", n.deadline, "review.note.signatureDeadline")
      ),
      identity: [{ label: "review.field.permitNonce", value: ni("uint256", n.nonce) }]
    };
  }
  return null;
}
function gk(e) {
  return e.length <= Ql ? { name: e } : { name: `${e.slice(0, Ql / 2)} … ${e.slice(-Ql / 4)}`, notes: ["review.note.pathShortened"] };
}
function nu(e) {
  const { name: t, notes: n } = gk(`${e.path} (${e.type})`);
  return { label: "review.field.typedField", name: t, value: e.value, ...n ? { notes: n } : {} };
}
function L6(e, t) {
  const n = e, r = Od(n.domain) ? n.domain : {}, i = n.types, o = {
    EIP712Domain: Nv({ domain: r }),
    ...i
  }, a = ei(t.publicKey).eth;
  if (!a) throw new Error("EIP-712 review requires a secp256k1 signing key");
  const s = { covered: [], uncovered: [], omitted: 0 };
  Rd(o, "EIP712Domain", r, "domain", 0, s);
  const c = s.covered, d = s.uncovered, l = new Set(o.EIP712Domain.map((U) => U.name)), u = (U, L) => {
    if (!Object.hasOwn(r, U)) return [];
    const B = l.has(U), N = o.EIP712Domain.find((T) => T.name === U), F = B && N ? ni(N.type, r[U]) : gi(r[U]);
    return [{
      label: L,
      value: U === "chainId" ? pk(F) : F,
      notes: [...U === "chainId" ? fk(F) : [], ...B ? [] : ["review.note.notInTypedHash"]]
    }];
  }, f = n.primaryType !== "EIP712Domain", p = Od(n.message) ? n.message : {}, h = { covered: [], uncovered: d, omitted: 0 };
  f ? Rd(o, n.primaryType, n.message, "", 0, h) : n.message !== void 0 && d.push("message");
  const g = h.covered, w = s.omitted + h.omitted;
  let m = null;
  try {
    m = f ? U6(o, n.primaryType, p) : null;
  } catch {
    m = null;
  }
  const v = g.slice(0, bw).map((U) => U.type === "address" ? { ...nu(U), elide: !0 } : nu(U)), x = Math.max(0, g.length - bw) + w;
  x > 0 && v.push({ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInstructionsInDetails", count: x }] });
  const b = (U, L = 0) => {
    const B = Math.max(0, U.length - ma) + L;
    return [
      ...U.slice(0, ma).map(nu),
      ...B > 0 ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: B }] }] : []
    ];
  }, k = JSON.stringify(n, null, 2), K = [
    { title: "review.group.typedDomain", fields: b(c, s.omitted) },
    ...f ? [{ title: "review.group.typedMessage", fields: b(g, h.omitted) }] : [],
    ...d.length > 0 ? [{
      title: "review.group.notInTypedHash",
      fields: [
        ...d.slice(0, ma).map((U) => {
          const L = gk(U);
          return { label: "review.field.typedField", name: L.name, value: "", notes: ["review.note.notInTypedHash", ...L.notes ?? []] };
        }),
        ...d.length > ma ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: d.length - ma }] }] : []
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
    details: K
  };
}
const _w = 3, Aw = 3, z6 = 3;
function mk(e) {
  return e === ak ? ["review.note.systemProgram"] : e === sk ? ["review.note.tokenProgram"] : [];
}
function Os(e) {
  return e.length / 2;
}
function bk(e) {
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
function N6(e) {
  return e.kind === "spl-transfer-checked" ? "TransferChecked" : "Transfer";
}
function Ew(e) {
  return {
    label: "review.field.undecodedInstruction",
    value: e.programId,
    notes: [{ key: "review.note.dataBytes", count: Os(e.dataHex) }, "review.note.notDecoded"]
  };
}
function M6(e, t) {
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
function Iw(e) {
  return e === 0 ? [] : [{ label: "review.field.durableNonce", value: "", ...e > 1 ? { notes: [{ key: "review.note.nonceAdvances", count: e }] } : {} }];
}
function D6(e) {
  const t = bk(e).map((r) => r.label === "review.field.amount" ? r : { ...r, elide: !0 }), n = ["review.field.amount", "review.field.to", "review.field.toTokenAccount", "review.field.mint", "review.field.from", "review.field.fromTokenAccount"];
  return [...t].sort((r, i) => n.indexOf(r.label) - n.indexOf(i.label));
}
const Bd = (e) => e.kind !== "system-advance-nonce";
function F6(e) {
  if (e.instructions.length === 1) {
    const [a] = e.instructions;
    return a.decoded ? Bd(a.decoded) ? D6(a.decoded) : Iw(1) : [{ ...Ew(a), elide: !0 }];
  }
  let t = 0, n = 0, r = 0;
  const i = e.instructions.flatMap((a) => {
    const s = a.decoded;
    return s && Bd(s) ? (t += 1, t <= _w ? M6(s, t) : []) : s ? (n += 1, []) : (r += 1, r <= Aw ? [{ ...Ew(a), elide: !0 }] : []);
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
    ...o("review.field.moreTransfers", "review.note.moreInDetails", t, _w),
    ...o("review.field.moreUndecoded", "review.note.moreInstructionsInDetails", r, Aw),
    ...Iw(n)
  ];
}
function j6(e) {
  return Bd(e) ? [
    { label: "review.field.instruction", value: N6(e) },
    ...bk(e),
    ...e.kind === "system-transfer" ? [] : [{ label: "review.field.authority", value: e.authority }]
  ] : [
    { label: "review.field.instruction", value: "AdvanceNonceAccount" },
    { label: "review.field.nonceAccount", value: e.nonceAccount },
    { label: "review.field.recentBlockhashesSysvar", value: e.recentBlockhashesSysvar },
    { label: "review.field.nonceAuthority", value: e.nonceAuthority }
  ];
}
function V6(e) {
  return e.map((t) => t.index).join(", ");
}
function W6(e) {
  const t = e.decoded, n = {
    label: "review.field.data",
    value: e.dataHex,
    notes: [{ key: "review.note.bytes", count: Os(e.dataHex) }, ...t ? [] : ["review.note.notDecoded"]]
  };
  return {
    title: "review.group.instruction",
    index: e.index + 1,
    fields: [
      { label: "review.field.program", value: e.programId, notes: mk(e.programId) },
      ...t ? j6(t) : [],
      { label: "review.field.accountIndexes", value: V6(e.accounts) },
      n
    ]
  };
}
function q6(e) {
  const t = e.instructions.length === 1 ? e.instructions[0].decoded : null;
  return {
    kind: !t || !Bd(t) ? "review.kind.solanaTransaction" : t.kind === "system-transfer" ? "review.kind.solanaSystemTransfer" : "review.kind.solanaTokenTransfer",
    signer: { label: "review.field.signingKey", value: e.expectedSigner.address, elide: !0 },
    summary: F6(e),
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
            ...mk(n.address)
          ]
        }))
      },
      ...e.instructions.map(W6),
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
function Qu(e) {
  return uk.has(e.chainId) ? { label: "review.field.value", value: e.value, native: "eth" } : { label: "review.field.value", value: e.value, notes: ["review.note.wei"] };
}
function vk(e) {
  return e.to === null ? { label: "review.field.contract", value: "", notes: ["review.note.contractCreation"] } : { label: "review.field.contract", value: e.to };
}
function kk(e) {
  return (e.decoded?.arguments ?? []).map((t, n) => ({
    label: "review.field.argument",
    index: n + 1,
    name: `${t.name} (${t.type})`,
    value: t.value
  }));
}
function G6(e) {
  if (e.decoded) {
    const n = { label: "review.field.call", value: e.decoded.signature }, r = kk(e).map((i) => i.name?.endsWith(" (address)") ? { ...i, elide: !0 } : i);
    return r.length <= z6 ? [n, ...r] : [{ ...n, notes: [{ key: "review.note.argumentsInDetails", count: r.length }] }];
  }
  if (e.calldata === "0x") return [];
  const t = [{ key: "review.note.dataBytes", count: e.calldataBytes }, "review.note.notDecoded"];
  return e.to === null || e.selector === null ? [{ label: "review.field.initCode", value: "", notes: t }] : [{ label: "review.field.selector", value: e.selector, notes: t }];
}
const Pw = ((1n << 256n) - 1n).toString();
function Z6(e) {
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
    const i = r.value === Pw;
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
    const i = r.value === Pw;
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
function Y6(e) {
  const t = { label: "review.field.chainId", value: pk(e.chainId), notes: fk(e.chainId) };
  if (e.to !== null && e.calldata === "0x")
    return { kind: "review.kind.evmTransaction", summary: [uk.has(e.chainId) ? { label: "review.field.nativeTransfer", value: e.value, native: "eth", unit: "symbol", to: e.to } : { label: "review.field.nativeTransfer", value: e.value, notes: ["review.note.wei"], to: e.to }, t] };
  const n = Z6(e);
  return n ? {
    kind: n.kind,
    ...n.warnings ? { warnings: n.warnings } : {},
    // The native value the transaction carries, as encoded, never assumed to be zero.
    summary: [...n.lead, { label: "review.field.tokenContract", value: e.to, elide: !0 }, Qu(e), t]
  } : { kind: "review.kind.evmTransaction", summary: [{ ...vk(e), elide: !0 }, Qu(e), ...G6(e), t] };
}
function X6(e, t) {
  const n = ei(t.publicKey).eth;
  if (!n) throw new Error("EVM review requires a secp256k1 signing key");
  const r = (s, c) => c === void 0 ? [] : [{ label: s, value: c, notes: ["review.note.wei"] }], { kind: i, summary: o, warnings: a } = Y6(e);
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
          vk(e),
          Qu(e),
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
          ...kk(e)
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
            notes: [{ key: "review.note.bytes", count: Os(e.unsignedTransactionHex) - 1 }],
            raw: !0
          },
          { label: "review.field.digest", value: `0x${t.digest}` }
        ]
      }
    ]
  };
}
function xk(e, t) {
  return [...e.filter((n) => !t(n)), ...e.filter(t)];
}
function J6(e, t) {
  const n = (a) => a.toString(), r = { label: "review.field.network", value: e.network, notes: ["review.note.requesterNetwork"] }, i = xk(e.outputs, (a) => a.sameKey).map((a) => a.sameKey ? { label: "review.field.returnToKey", value: n(a.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(a.amountSats), native: "btc", unit: "symbol", to: a.address }), o = e.outputs.filter((a) => !a.sameKey).map((a) => ({ label: "review.field.recipientAddress", value: a.address }));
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
            notes: [{ key: "review.note.bytes", count: Os(e.unsignedTransaction) }],
            raw: !0
          },
          { label: "review.field.prevoutScript", value: e.prevoutScriptPubKey }
        ]
      }
    ]
  };
}
const Tw = {
  p2pkh: "review.note.scriptP2pkh",
  p2sh: "review.note.scriptP2sh",
  p2wpkh: "review.note.scriptP2wpkh",
  p2wsh: "review.note.scriptP2wsh",
  p2tr: "review.note.scriptP2tr"
};
function Q6(e, t) {
  const n = (f) => f.toString(), r = t.boundary.kind === "account", i = e.addressType === "p2pkh", o = `${e.rate.lower} – ${e.rate.upper} sat/vB`, a = r ? "review.field.returnToAccount" : "review.field.returnToKey", s = r ? "review.field.netLeavingAccount" : "review.field.netLeaving", c = r ? "review.note.sameAccountReturn" : "review.note.sameKeyReturn", d = xk(e.outputs, (f) => f.returned).map((f) => f.returned ? { label: a, value: n(f.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(f.amountSats), native: "btc", unit: "symbol", to: f.address }), l = e.outputs.filter((f) => !f.returned).map((f) => ({ label: "review.field.recipientAddress", value: f.address })), u = i ? ["review.note.legacyAmountFromParent", "review.note.legacyNoAmountField"] : ["review.note.nativeAmountSupplied", "review.note.nativeFormOnly"];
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
          { label: "review.field.addressType", value: e.addressType, notes: [Tw[e.addressType]] },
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
              notes: [Tw[f.kind], f.returned ? c : "review.note.recipient"]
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
            notes: [{ key: "review.note.bytes", count: Os(e.unsignedTransaction) }],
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
const e3 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function Ea(e) {
  let t = 0;
  for (; t < e.length && e[t] === 0; ) t += 1;
  let n = 0n;
  for (const i of e) n = n << 8n | BigInt(i);
  let r = "";
  for (; n > 0n; )
    r = e3[Number(n % 58n)] + r, n /= 58n;
  return "1".repeat(t) + r;
}
class Sk extends Error {
  code;
  constructor(t, n) {
    super(n), this.name = "SolanaMessageError", this.code = t;
  }
}
const mc = 1232, Cw = 64, va = 32, t3 = 32, Ow = 128, Rw = 256;
function rt(e, t) {
  throw new Sk(e, t);
}
function Bw(e) {
  let t = "";
  for (const n of e) t += n.toString(16).padStart(2, "0");
  return t;
}
function n3(e) {
  return e < 128 ? 1 : e < 16384 ? 2 : 3;
}
function r3(e, t, n = "compact-u16") {
  let r = 0;
  for (let i = 0; ; i += 1) {
    t + i >= e.length && rt("truncated", `message ends inside ${n}`);
    const o = e[t + i];
    o === 0 && i !== 0 && rt("invalid_compact_u16", `${n} is not minimally encoded`);
    const a = (o & 128) === 0;
    if (i === 2 && !a && rt("invalid_compact_u16", `${n} is longer than three bytes`), r |= (o & 127) << 7 * i, r > 65535 && rt("invalid_compact_u16", `${n} exceeds 65535`), a) return { value: r, length: i + 1 };
  }
}
class i3 {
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
    const { value: n, length: r } = r3(this.bytes, this.offset, t);
    return this.offset += r, n;
  }
}
function _k(e) {
  if (typeof e == "object" && e !== null) {
    for (const t of Object.values(e)) _k(t);
    Object.freeze(e);
  }
  return e;
}
function o3(e, t) {
  e instanceof Uint8Array || rt("invalid_input", "message must be a byte array"), (!(t instanceof Uint8Array) || t.length !== va) && rt("invalid_input", "expected public key must be 32 bytes"), e.length > mc - 1 - Cw && rt("packet_too_large", `message of ${e.length} bytes cannot fit a ${mc}-byte transaction`);
  const n = new Uint8Array(e), r = Ea(new Uint8Array(t)), i = new i3(n), o = i.u8("message prefix");
  let a = "legacy", s = o;
  if ((o & Ow) !== 0) {
    const B = o & ~Ow;
    B !== 0 && rt("unsupported_version", `Solana message version ${B} is not supported`), a = "v0", s = i.u8("required signature count");
  }
  const c = i.u8("read-only signed account count"), d = i.u8("read-only unsigned account count"), l = i.compactU16("account key count"), u = i.take(l * va, "account keys"), f = Array.from({ length: l }, (B, N) => Ea(u.subarray(N * va, (N + 1) * va))), p = Ea(i.take(t3, "recent blockhash")), h = [];
  for (let B = i.compactU16("instruction count"); B > 0; B -= 1) {
    const N = i.u8("instruction program id index"), F = i.take(i.compactU16("instruction account count"), "instruction account indexes"), T = i.take(i.compactU16("instruction data length"), "instruction data");
    h.push({ programIdIndex: N, accountIndexes: F, data: T });
  }
  const g = [];
  if (a === "v0")
    for (let B = i.compactU16("address table lookup count"); B > 0; B -= 1) {
      const N = i.take(va, "address table key"), F = i.take(i.compactU16("writable lookup index count"), "writable lookup indexes"), T = i.take(i.compactU16("read-only lookup index count"), "read-only lookup indexes");
      g.push({ accountKey: N, writableIndexes: F, readonlyIndexes: T });
    }
  i.remaining !== 0 && rt("trailing_bytes", `${i.remaining} bytes follow the message`), s + d > l && rt("invalid_header", "header counts more signed and read-only unsigned accounts than the message carries"), c >= s && rt("invalid_header", "header leaves no writable signer to pay the fee");
  let w = 0, m = 0;
  for (const B of g)
    B.writableIndexes.length + B.readonlyIndexes.length === 0 && rt("invalid_address_table_lookup", "an address table lookup loads no account"), w += B.writableIndexes.length, m += B.readonlyIndexes.length;
  const v = l + w + m;
  v > Rw && rt("invalid_address_table_lookup", `message addresses ${v} accounts; the limit is ${Rw}`);
  for (const B of h) {
    (B.programIdIndex === 0 || B.programIdIndex >= l) && rt("invalid_program_id_index", `instruction program id index ${B.programIdIndex} is not a static non-payer key`);
    for (const N of B.accountIndexes)
      N >= v && rt("invalid_account_index", `instruction account index ${N} is outside the message's ${v} accounts`);
  }
  const x = n3(s) + s * Cw + n.length;
  x > mc && rt("packet_too_large", `signed transaction would be ${x} bytes; the limit is ${mc}`);
  const b = f.indexOf(r);
  (b === -1 || b >= s) && rt("signer_not_required", "the expected key is not a required signer of this message");
  const k = f.map((B, N) => ({
    index: N,
    address: B,
    signer: N < s,
    writable: N < s ? N < s - c : N < l - d
  })), K = g.map((B) => ({
    accountKey: Ea(B.accountKey),
    writableIndexes: Array.from(B.writableIndexes),
    readonlyIndexes: Array.from(B.readonlyIndexes)
  })), U = (B) => {
    if (B < l) return { source: "static", ...k[B] };
    const N = B - l < w;
    let F = B - l - (N ? 0 : w);
    for (const [T, I] of K.entries()) {
      const _ = N ? I.writableIndexes : I.readonlyIndexes;
      if (F < _.length)
        return { source: "lookup", index: B, lookupIndex: T, accountKey: I.accountKey, tableIndex: _[F], writable: N };
      F -= _.length;
    }
    throw new Error("account index was validated against the lookup tables");
  }, L = h.map((B, N) => {
    const F = f[B.programIdIndex], T = Array.from(B.accountIndexes, U);
    return {
      index: N,
      programIdIndex: B.programIdIndex,
      programId: F,
      accounts: T,
      dataHex: Bw(B.data),
      ...P6(F, T, B.data)
    };
  });
  return _k({
    version: a,
    messageHex: Bw(n),
    messageLength: n.length,
    transactionLength: x,
    header: { numRequiredSignatures: s, numReadonlySignedAccounts: c, numReadonlyUnsignedAccounts: d },
    feePayer: f[0],
    expectedSigner: { index: b, address: r, isFeePayer: b === 0 },
    staticAccountKeys: k,
    recentBlockhash: p,
    instructions: L,
    addressTableLookups: K,
    hasUndecodedContent: K.length > 0 || L.some((B) => B.decoded === null)
  });
}
function Fr(e, t) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new y("invalid_payload", `${t} must be an object`);
  return e;
}
function bc(e, t) {
  if (typeof e != "string" || e.length === 0) throw new y("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function Oi(e, t, n) {
  if (Object.keys(e).some((r) => !t.includes(r)))
    throw new y("invalid_payload", `${n} carries unsupported fields; script trees are not supported`);
}
function Vp(e) {
  if (e && typeof e == "object") {
    for (const t of Object.values(e)) Vp(t);
    Object.freeze(e);
  }
  return e;
}
function Wp(e, t) {
  if (Hc(e), t && typeof t == "object") {
    const n = t.release;
    Hc(n), n && typeof n == "object" && Hc(n.signingContext);
  }
}
function Ak(e) {
  const t = Fr(e, "sign request");
  c6(t), Wp(t.signingContext, t.context), nn(t);
  const n = Fr(structuredClone(t), "sign request");
  Oi(n, ["material", "scheme", "signingContext", "context"], "sign request");
  const r = Fr(n.material, "material");
  Oi(r, ["name", "envelope"], "material");
  const i = Fr(r.envelope, "envelope");
  Oi(i, ["ciphertext", "nonce", "wrap_meta"], "envelope");
  const o = mp(n.context);
  Oi(Fr(o, "context"), ["v", "purpose", "requestId", "grantId", "display", "release", "agent", "expiresAt", "signature"], "sign context");
  let a;
  try {
    a = Gf(n.scheme);
  } catch {
    throw new y("invalid_payload", "unsupported signing scheme");
  }
  const s = Fr(n.signingContext, "signingContext");
  return s.kind === "solana-transaction-v1" && pl(s), Vp({
    material: {
      name: bc(r.name, "material.name"),
      envelope: {
        ciphertext: bc(i.ciphertext, "envelope.ciphertext"),
        nonce: bc(i.nonce, "envelope.nonce"),
        wrap_meta: bc(i.wrap_meta, "envelope.wrap_meta")
      }
    },
    scheme: a,
    signingContext: s,
    context: o
  });
}
function mt() {
  throw new y("invalid_sign_binding", "signing approval is missing or does not match its signed binding; update Avibe and recreate the request");
}
function ef(e, t, n) {
  Wp(e.signingContext, e.context), bp({ context: e.context, expectedPurpose: "sign", secret: { name: e.material.name, kind: "keypair" } });
  const r = e.context.release;
  (!r || Array.isArray(r)) && mt();
  const i = t.kind === "message";
  !i && (t.kind !== "digest" || !/^[0-9a-f]{64}$/.test(t.digest)) && mt();
  const o = Ct(e.material.envelope).recordMetadata, a = o?.kind === "hd-seed" ? _p(e, o) : void 0;
  a && a.publicKey !== n && mt();
  const s = li(e.signingContext);
  if (Oi(r, ["name", "scheme", i ? "messageHex" : "digest", "publicKey", "signingContext", ...a || s ? ["signingKey"] : [], ...a ? ["derivation"] : [], ...s ? ["sandboxCohort"] : []], "sign context.release"), s && li(e.signingContext)) {
    const c = a ? Uc.hdInputTypes : Uc.ordinaryInputTypes;
    ["p2pkh", "p2wpkh", "p2tr"].every((f) => c.includes(f) && Uc.ecdsaReturnTypes.includes(f)) || mt();
    const d = Fr(r.signingKey, "sign context.release.signingKey");
    Oi(d, ["secret_id", "public_key", "envelope_sha256"], "sign context.release.signingKey");
    const l = Fr(r.sandboxCohort, "sign context.release.sandboxCohort");
    Oi(l, ["buildHash", "manifestHash"], "sign context.release.sandboxCohort"), (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || !/^(02|03)[0-9a-f]{64}$/.test(n) || d.public_key !== n || r.publicKey !== n || d.envelope_sha256 !== Wf(e.material.envelope) || Object.keys(l).length !== 2 || l.buildHash !== ye.buildHash || typeof l.manifestHash != "string" || !/^sha256-[A-Za-z0-9+/]{43}=$/.test(l.manifestHash)) && mt();
    const u = l.manifestHash.slice(7);
    J(j(u)) !== u && mt(), a && (a.selection.chain !== "bitcoin" || a.selection.address_type !== e.signingContext.addressType) && mt();
  }
  if (i) {
    const c = pl(e.signingContext);
    (t.messageHex !== c.messageHex || r.messageHex !== t.messageHex || e.scheme !== "ed25519" || !/^[0-9a-f]{64}$/.test(n) || r.publicKey !== n) && mt();
  } else (e.scheme === "ed25519" || e.signingContext.kind === "solana-transaction-v1" || r.digest !== t.digest) && mt();
  (r.name !== e.material.name || r.scheme !== e.scheme || typeof r.publicKey != "string" || r.publicKey.toLowerCase() !== n.toLowerCase() || !r.signingContext || re(r.signingContext) !== re(e.signingContext)) && mt();
}
function a3(e) {
  return Wp(e.signingContext, e.context), se(new TextEncoder().encode(al(e.context)));
}
function $w(e, t) {
  if (Gf(e), e === "ed25519") throw new Error("Ed25519 exact-message signing is reviewed structurally and has no prose description");
  if (!/^(02|03)[0-9a-fA-F]{64}$/.test(t)) throw new Error("signing public key must be compressed secp256k1");
  return e === qf ? `BIP340 raw Schnorr (untweaked internal key)
internal key: ${t.slice(2).toLowerCase()}` : e === Ja ? ee("bitcoin.signingIdentity", { key: t.slice(2).toLowerCase() }) : `${e === Jd ? "ECDSA secp256k1 recoverable" : "ECDSA secp256k1 DER"}
public key: ${t.toLowerCase()}`;
}
function s3(e, t) {
  const n = pl(e.signingContext);
  ef(e, { kind: "message", messageHex: n.messageHex }, t);
  let r;
  try {
    r = o3(Of(n.messageHex), qt(t));
  } catch (i) {
    throw i instanceof Sk ? new y("invalid_payload", `Solana message cannot be signed (${i.code}): ${i.message}`) : i;
  }
  return r.messageHex !== n.messageHex && mt(), { payload: { kind: "message", messageHex: r.messageHex }, review: q6(r) };
}
function c3(e, t, n) {
  const r = e.signingContext;
  if (r.kind === "solana-transaction-v1" && mt(), li(r)) {
    if (e.scheme !== cd) throw new y("invalid_payload", "Legacy/Native Bitcoin contexts require the DER ECDSA scheme");
    const a = ok(r, r.digest, t, n?.bitcoinReturnKeys);
    return ef(e, { kind: "digest", digest: a.digest }, t), {
      payload: { kind: "digest", digest: a.digest },
      display: $w(e.scheme, t),
      review: Q6(a.facts, {
        scheme: e.scheme,
        digest: a.digest,
        publicKey: t,
        boundary: n ? { kind: "account", index: n.selection.account, path: n.path } : { kind: "key" }
      })
    };
  }
  let i = n6(r);
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    if (e.scheme !== Ja)
      throw new y("invalid_payload", "Bitcoin Taproot contexts require the BIP341 key-path signing scheme");
  } else {
    if (e.scheme === Ja)
      throw new y("invalid_payload", "the BIP341 key-path signing scheme requires a Bitcoin Taproot context");
    if (r.kind !== "avault-agent-operation" && e.scheme !== Jd && e.scheme !== cd)
      throw new y("invalid_payload", "EVM signing contexts require an ECDSA scheme");
  }
  let o;
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    const a = Jv(r, i.digest, t);
    i = { digest: a.digest, challenge: i.challenge, display: a.display }, o = a.facts;
  }
  return ef(e, { kind: "digest", digest: i.digest }, t), {
    payload: { kind: "digest", digest: i.digest },
    display: `${$w(e.scheme, t)}
scheme: ${e.scheme}
${i.display}`,
    ...i.evm ? { review: X6(i.evm, { publicKey: t, scheme: e.scheme, digest: i.digest }) } : {},
    ...o ? { review: J6(o, { scheme: e.scheme, digest: i.digest }) } : {},
    ...d3(i.typedData, { publicKey: t, scheme: e.scheme, digest: i.digest })
  };
}
function d3(e, t) {
  if (e === void 0) return {};
  try {
    const n = L6(e, t);
    return A0(JSON.parse(JSON.stringify(n))), { review: n };
  } catch {
    return {};
  }
}
function Ek(e) {
  const t = Ct(e.material.envelope), n = xn(e.material.name, t.recordMetadata), r = t.recordMetadata?.kind === "hd-seed" ? _p(e, t.recordMetadata) : void 0, i = r ? {
    name: e.material.name,
    kind: "keypair",
    publicKey: r.publicKey,
    ...r.selection.chain === "solana" ? { curve: "ed25519" } : {}
  } : n;
  r6(e.scheme, e.signingContext, i);
  const o = i.publicKey, a = e.signingContext.kind === "solana-transaction-v1" ? s3(e, o) : c3(e, o, r);
  if (r && !li(e.signingContext)) {
    const s = `#${r.selection.account} · ${r.path}${r.selection.chain === "bitcoin" ? " · Taproot" : ""}`;
    if (a.review) {
      const c = [{ label: "review.field.walletAccount", value: s }];
      a.review = { ...a.review, summary: [...a.review.summary, ...c], details: [{ title: "review.group.hdAccount", fields: c }, ...a.review.details] };
    } else if (typeof a.display == "string") {
      const c = ei(r.publicKey).eth;
      (!c || r.selection.chain !== "evm") && mt(), a.display = `${ee("review.field.walletAccount")}: ${s}
${ee("review.field.signingAddress")}: ${c}

${a.display}`;
    }
  }
  return { unpacked: t, recordContext: n, content: a, ...r ? { hd: r } : {} };
}
function l3(e) {
  const t = Ak(e), { unpacked: n, recordContext: r, content: i } = Ek(t), o = a3(t);
  return Vp({ request: t, verified: i, unpacked: n, recordContext: r, challenge: [...o], ...n.recordMetadata?.kind === "hd-seed" ? { hd: _p(t, n.recordMetadata) } : {} });
}
async function Ik(e, t, n, r = !0) {
  const i = Ak(e.request), o = Ek(i);
  (!e.verified || re(e.verified.payload) !== re(o.content.payload)) && mt();
  const a = await Wn(n, t);
  return kd({ context: i.context, rootMetadata: a, expectedPurpose: "sign" }), Wo([i.context]), r && (o.hd ? await sl({ sealed: o.unpacked.sealed, vmk: t, context: o.recordContext, identity: o.hd }, () => {
  }) : li(i.signingContext) && await Pk(o, t, () => {
  })), { request: i, ...o };
}
async function Kw(e, t, n) {
  return (await Ik(e, t, n)).content;
}
async function Pk(e, t, n) {
  const { recordContext: r } = e;
  (r.kind !== "keypair" || !r.publicKey || r.curve === "ed25519") && mt();
  const i = await Zt(e.unpacked.sealed, t, r);
  try {
    return G(Se.getPublicKey(i, !0)) !== r.publicKey && mt(), n(i);
  } finally {
    i.fill(0);
  }
}
async function Hw(e, t, n, r) {
  const i = await Ik(e, t, n, !li(e.request.signingContext)), { request: o, content: a, unpacked: s, recordContext: c, hd: d } = i;
  if (li(o.signingContext)) {
    if (!r || a.payload.kind !== "digest") throw new y("invalid_sign_binding", "new Bitcoin signing requires the current scoped authorization lease");
    const l = d?.publicKey ?? c.publicKey, u = a.payload.digest, f = (p) => {
      r(), Wo([o.context]);
      const h = rs(p, u, o.scheme);
      return g6(o.signingContext, u, l, h.signature, d?.bitcoinReturnKeys), r(), h;
    };
    return d ? sl({ sealed: s.sealed, vmk: t, context: c, identity: d }, f) : Pk(i, t, f);
  }
  return d ? LI({ request: o, sealed: s.sealed, vmk: t, context: c, identity: d, payload: a.payload }) : a.payload.kind === "message" ? SE(s.sealed, t, c, a.payload.messageHex) : xE(s.sealed, t, c, a.payload.digest, o.scheme);
}
function Tk(e, t = e.label) {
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
function u3(e) {
  const { challenge: t, ...n } = e;
  return {
    ...n,
    ...t ? { challenge: J(t) } : {}
  };
}
function tf(e, t) {
  if (typeof e != "object" || e === null) throw new y("invalid_payload", `${t} must be an object`);
  return e;
}
function Ri(e, t) {
  if (typeof e == "string" && e.length > 0) return e;
  if (typeof e != "object" || e === null) throw new y("invalid_payload", `${t} must be a text spec`);
  const n = e;
  if (typeof n.text == "string") return Be(n.text);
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
function f3(e) {
  const t = tf(e, "details");
  if (!Array.isArray(t.rows)) throw new y("invalid_payload", "details must contain rows");
  const n = [];
  for (const [r, i] of t.rows.entries()) {
    const o = tf(i, `details.rows[${r}]`), a = o.variant;
    if (a !== void 0 && a !== "text" && a !== "command" && a !== "mono" && a !== "chips")
      throw new y("invalid_payload", `details.rows[${r}].variant is invalid`);
    const s = Ri(o.label, `details.rows[${r}].label`);
    if (a === "chips") {
      if (!Array.isArray(o.values)) throw new y("invalid_payload", `details.rows[${r}].values must be an array`);
      const c = o.tone;
      if (c !== void 0 && c !== "default" && c !== "warning")
        throw new y("invalid_payload", `details.rows[${r}].tone is invalid`);
      const d = c === "default" || c === "warning" ? c : void 0;
      n.push({
        label: s,
        values: o.values.map((l, u) => Ri(l, `details.rows[${r}].values[${u}]`)),
        variant: "chips",
        ...d !== void 0 ? { tone: d } : {}
      });
      continue;
    }
    n.push({
      label: s,
      value: Ri(o.value, `details.rows[${r}].value`),
      ...a !== void 0 ? { variant: a } : {}
    });
  }
  return { rows: n };
}
function p3(e) {
  try {
    return A0(e);
  } catch (t) {
    throw new y("invalid_payload", t instanceof Error ? t.message : "signing review is malformed");
  }
}
function h3(e) {
  const t = tf(e, "authorization prompt");
  if (t.challenge !== void 0 && (typeof t.challenge != "string" || t.challenge.length === 0))
    throw new y("invalid_payload", "prompt.challenge must be a non-empty string");
  if (t.reviewSession !== void 0 && typeof t.reviewSession != "string")
    throw new y("invalid_payload", "prompt.reviewSession must be a string");
  const n = t.challenge === void 0 ? void 0 : j(t.challenge);
  return {
    title: Ri(t.title, "prompt.title"),
    subtitle: Ri(t.subtitle, "prompt.subtitle"),
    ...t.body !== void 0 ? { body: Ri(t.body, "prompt.body") } : {},
    ...t.details !== void 0 ? { details: f3(t.details) } : {},
    ...t.review !== void 0 ? { review: p3(t.review) } : {},
    ...t.reviewSession !== void 0 ? { reviewSession: t.reviewSession } : {},
    ...n ? { challenge: n } : {},
    label: Ri(t.label, "prompt.label")
  };
}
const Uw = 320, Lw = 220, y3 = 6e4, w3 = 1e3;
function g3(e, t = {}) {
  if (e.uiShowPending) return { ok: !1, code: "sandbox_not_visible", detail: "ui show is still pending" };
  if (!e.documentVisible) return { ok: !1, code: "sandbox_not_visible", detail: "document is not visible" };
  if ((t.requireFocus ?? !0) && !e.documentFocused)
    return { ok: !1, code: "sandbox_not_visible", detail: "document is not focused" };
  if (e.frameWidth < Uw || e.frameHeight < Lw)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is too small" };
  if (!e.visibleByIntersectionObserver || e.intersectionRatio < 0.99)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is not fully visible" };
  const n = [];
  if (e.embedded) {
    const r = e.parent;
    r ? (r.ageMs > y3 && n.push("parent frame visibility is stale"), (r.frameWidth < Uw || r.frameHeight < Lw) && n.push("parent frame is too small"), (!r.visibleByIntersectionObserver || r.intersectionRatio < 0.99) && n.push("parent frame is not fully visible"), (r.opacity < 0.99 || !r.pointerEvents) && n.push("parent frame is visually occluded")) : n.push("parent frame visibility is not attested");
  }
  return n.length > 0 ? { ok: !0, warnings: n } : { ok: !0 };
}
function zw(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function mi(e) {
  if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
  if (typeof e != "string" || e.trim() === "") return;
  const t = Number(e);
  return Number.isFinite(t) ? t : void 0;
}
function fo(e) {
  const t = mi(e);
  if (t !== void 0) return t;
  if (typeof e != "string" || e.trim() === "") return;
  const n = Date.parse(e);
  return Number.isFinite(n) ? n : void 0;
}
function ru(e) {
  return typeof e == "boolean" ? e : void 0;
}
function m3(e) {
  if (typeof e == "boolean") return e;
  if (typeof e == "string")
    return e.toLowerCase() !== "none";
}
function b3(e) {
  if (!e) return;
  const t = zw(e.value);
  if (!t) return;
  const n = zw(t.frame) ?? t, r = mi(n.frameWidth) ?? mi(n.width), i = mi(n.frameHeight) ?? mi(n.height), o = mi(n.intersectionRatio), a = ru(n.visibleByIntersectionObserver) ?? ru(n.isVisible) ?? ru(n.visible), s = mi(n.opacity), c = m3(n.pointerEvents), d = fo(t.sampledAt) ?? fo(t.measuredAt) ?? fo(t.timestamp) ?? fo(n.sampledAt) ?? fo(n.measuredAt) ?? fo(n.timestamp);
  if (r === void 0 || i === void 0 || o === void 0 || a === void 0 || s === void 0 || c === void 0 || d === void 0)
    return;
  const l = Date.now();
  if (!(d > l + w3))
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
function vt(e) {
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
    parent: b3(e.parentSurface?.())
  }), c = (h) => {
    const g = s(), w = g3(g, { requireFocus: h });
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
function Ck(e) {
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
async function v3(e) {
  let t = new TextEncoder().encode(e.value);
  try {
    const n = { name: e.name, kind: "static" }, r = await $i(t, e.vmk, n);
    return { envelope: Ki(r, e.wrapMeta, n) };
  } finally {
    t?.fill(0), t = void 0;
  }
}
async function k3(e) {
  const t = vr(e.curve), n = kE(t);
  let r = n.privateKey;
  try {
    const i = {
      name: e.name,
      kind: "keypair",
      publicKey: n.publicKey,
      ...t === "ed25519" ? { curve: t } : {}
    }, o = await $i(r, e.vmk, i);
    return {
      envelope: Ki(o, e.wrapMeta, i),
      publicKey: n.publicKey,
      addresses: t === "ed25519" ? { solana: ud(n.publicKey) } : ei(n.publicKey)
    };
  } finally {
    r?.fill(0), r = void 0;
  }
}
function qp(e) {
  return (e?.kind ?? "static") === "static";
}
function x3(e, t) {
  if (typeof e != "object" || e === null) throw new y("invalid_payload", "approveRelease item must be an object");
  const n = e;
  return {
    material: t(n.material),
    context: mp(n.context)
  };
}
function Ok(e) {
  const t = e[0]?.context.display;
  if (!t) throw new y("invalid_payload", "approveRelease requires at least one item");
  if (e[0].context.purpose !== "agent-deliver") throw new y("invalid_context", "approveRelease only accepts agent-deliver contexts");
  const n = Ny(e[0].context), r = Nw(e[0].context);
  for (const a of e) {
    if (a.context.purpose !== "agent-deliver") throw new y("invalid_context", "approveRelease only accepts agent-deliver contexts");
    if (Ny(a.context) !== n)
      throw new y("invalid_context", "approveRelease batch contexts must share one signed display block");
    if (Nw(a.context) !== r)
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
function Nw(e) {
  if (!e.grantId) throw new y("invalid_context", "agent delivery context is missing grantId");
  if (!e.agent) throw new y("invalid_context", "agent delivery context is missing agent key");
  return re({ agent: e.agent, grantId: e.grantId });
}
async function S3(e) {
  if (e.items.length === 0) throw new y("invalid_payload", "approveRelease requires at least one item");
  const t = Ok(e.items), n = await Wn(e.wrapMeta, e.vmk), r = e.items.map((s) => s.context);
  for (const s of e.items)
    kd({
      context: s.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: e.now
    });
  Wo(r, e.now);
  const i = await UI(r);
  await e.confirm({
    ...t,
    challenge: i
  });
  const o = e.now ?? Date.now();
  for (const s of e.items)
    kd({
      context: s.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: o
    });
  e.onApprovalAccepted?.(o), Wo(r, o);
  const a = [];
  for (const s of e.items) {
    const { sealed: c, recordMetadata: d } = Ct(s.material.envelope);
    if (!qp(d)) throw new y("invalid_payload", "approveRelease requires static protected records");
    a.push(
      await vE(
        c,
        e.vmk,
        HI(s.context),
        xn(s.material.name, d),
        await KI(s.context, s.material.name)
      )
    );
  }
  return e.consumeReplayIds !== !1 && await as(r, o), { blindBoxes: a };
}
const Mw = "vault-signing-policy-downgrade", _3 = `avibe:vault:signing-policy-downgrade:v1
`, bo = 65536, A3 = /^[A-Za-z0-9_-]{1,80}$/, Dw = ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"];
function he(e) {
  throw new y("policy_context_invalid", e);
}
function bi(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && he(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && he(`${n} has missing or unknown fields`), r;
}
function nf(e, t) {
  return (typeof e != "string" || e.length === 0) && he(`${t} must be a nonempty string`), e;
}
function iu(e, t) {
  return (typeof e != "string" || !A3.test(e)) && he(`${t} is not a valid ID`), e;
}
function Gr(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && he("noncanonical policy base64");
  const r = j(e);
  return (r.length < t || r.length > n || J(r) !== e) && he("policy base64 length or padding is invalid"), r;
}
const E3 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function I3(e) {
  let t = 0n;
  for (const i of e) {
    const o = E3.indexOf(i);
    o < 0 && he("invalid Base58 address"), t = t * 58n + BigInt(o);
  }
  const n = [];
  for (; t > 0n; )
    n.push(Number(t & 255n)), t >>= 8n;
  const r = /^1*/.exec(e)[0].length;
  return Uint8Array.from([...new Array(r).fill(0), ...n.reverse()]);
}
const Fw = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
function jw(e, t, n) {
  (!e.startsWith(`bc1${Fw[t]}`) || e.length !== (n === 20 ? 42 : 62)) && he("invalid mainnet witness address");
  const r = [...e.slice(4, -6)].map((c) => {
    const d = Fw.indexOf(c);
    return d < 0 && he("invalid Bech32 address character"), d;
  });
  let i = 0, o = 0;
  const a = [];
  for (const c of r)
    i = (i << 5 | c) & 65535, o += 5, o >= 8 && (o -= 8, a.push(i >>> o & 255));
  (o >= 5 || (i & (1 << o) - 1) !== 0 || a.length !== n) && he("noncanonical witness address padding");
  const s = Uint8Array.from(a);
  return Ou("bc", t, s) !== e && he("invalid witness address checksum"), s;
}
function P3(e, t) {
  if (e === null) return null;
  const n = nf(e, `addresses.${t}`);
  if (n.length > 128 && he("policy address is too long"), t === "eth")
    (!/^0x[0-9a-fA-F]{40}$/.test(n) || `0x${Gb(n.slice(2))}` !== n) && he("noncanonical EIP-55 address");
  else if (t === "btc_segwit") jw(n, 0, 20);
  else if (t === "btc_taproot") jw(n, 1, 32);
  else {
    const r = I3(n);
    t === "solana" ? (r.length !== 32 || Ea(r) !== n) && he("noncanonical Solana address") : (r.length !== 25 || r[0] !== 0 || Wb(r.slice(0, 21)) !== n) && he("invalid mainnet P2PKH address");
  }
  return n;
}
function T3(e) {
  return _3 + re(e);
}
function Rk(e) {
  return se(new TextEncoder().encode(T3(e)));
}
function ri(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || he("invalid policy expiry"), n <= 0) throw new y("policy_context_expired", "policy context has expired", !0);
  if (n > 15e4) throw new y("policy_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function Bk(e, t, n = Date.now(), r) {
  try {
    const i = JSON.stringify(e);
    (i === void 0 || i.length > bo) && he("policy context exceeds its size bound"), nn(e);
    const o = bi(e, ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "change", "factors"], "context");
    (o.v !== 1 || o.purpose !== Mw) && he("unsupported policy context version or purpose"), (o.origin !== t.origin || o.rpId !== t.hostname) && he("policy origin or RP does not match this sandbox");
    const a = nf(o.expiresAt, "expiresAt"), s = Date.parse(a);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(a) || !Number.isFinite(s) || new Date(s).toISOString() !== a) && he("policy expiry must be an exact UTC millisecond date"), Gr(o.nonce, 32, 32);
    const c = bi(o.target, ["secretId", "name", "protection", "signerKind", "account", "accountName", "addresses", "identitySha256"], "target");
    c.protection !== "standard" && c.protection !== "protected" && he("invalid protection tier"), c.signerKind !== "local" && c.signerKind !== "hd-seed" && he("unsupported signer kind"), (typeof c.identitySha256 != "string" || !/^[0-9a-f]{64}$/.test(c.identitySha256)) && he("invalid identity digest");
    const d = bi(c.addresses, Dw, "addresses"), l = Object.fromEntries(Dw.map((w) => [w, P3(d[w], w)]));
    if (c.signerKind === "hd-seed")
      (c.protection !== "standard" || typeof c.account != "number" || !Number.isSafeInteger(c.account) || c.account < 0 || c.account > 19) && he("invalid shared HD account"), c.accountName !== null && (typeof c.accountName != "string" || [...c.accountName].length < 1 || [...c.accountName].length > 80) && he("invalid HD account name"), (l.eth === null || l.btc_taproot === null || l.solana === null || l.btc_legacy !== null || l.btc_segwit !== null) && he("invalid shared HD address set");
    else {
      (c.account !== null || c.accountName !== null) && he("ordinary keys cannot carry an HD account");
      const w = l.eth !== null && l.btc_legacy !== null && l.btc_segwit !== null && l.btc_taproot !== null && l.solana === null, m = l.solana !== null && l.eth === null && l.btc_legacy === null && l.btc_segwit === null && l.btc_taproot === null;
      !w && !m && he("invalid ordinary key address set"), w && c.protection === "protected" && !m6(r) && he("this sandbox build does not support every protected Bitcoin address type");
    }
    const u = bi(o.change, ["field", "from", "to", "revision"], "change");
    (u.field !== "always_ask" || u.from !== !0 || u.to !== !1 || typeof u.revision != "string" || !/^(?:legacy|[0-9a-f]{32})$/.test(u.revision)) && he("only true-to-false always_ask changes are supported"), (!Array.isArray(o.factors) || o.factors.length === 0) && he("policy factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = o.factors.map((w) => {
      const m = bi(w, ["factorId", "credentialId"], "factor"), v = iu(m.factorId, "factorId");
      Gr(m.credentialId, 1, 1023);
      const x = m.credentialId;
      return (v <= p || f.has(x)) && he("policy factors must have unique credentials and sorted unique IDs"), p = v, f.add(x), { factorId: v, credentialId: x };
    }), g = {
      v: 1,
      purpose: Mw,
      challengeId: iu(o.challengeId, "challengeId"),
      nonce: o.nonce,
      expiresAt: a,
      rpId: o.rpId,
      origin: o.origin,
      target: {
        secretId: iu(c.secretId, "secretId"),
        name: nf(c.name, "name"),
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
    return new TextEncoder().encode(re(g)).length > bo && he("policy context exceeds its UTF-8 size bound"), ri(g, n), g;
  } catch (i) {
    if (i instanceof y) throw i;
    he("policy context is not canonical JSON");
  }
}
function C3(e, t) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && he("payload must be an object");
  const n = e, r = Object.keys(n), i = Object.hasOwn(n, "prfProbe"), o = i ? ["context", "prfProbe"] : ["context"];
  (r.length !== o.length || !o.every((c) => Object.hasOwn(n, c))) && he("payload has missing or unknown fields");
  const a = Bk(n.context, t);
  if (!i) return { context: a };
  const s = hd(
    n.prfProbe,
    a.factors.map((c) => c.credentialId)
  );
  return { context: a, prfProbe: s };
}
function O3(e, t) {
  const n = ri(e), r = Math.min(12e4, Math.floor(n));
  if (r <= 0) throw new y("policy_context_expired", "policy context has expired", !0);
  return {
    challenge: new Uint8Array(Rk(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: r,
    allowCredentials: e.factors.map((o) => ({ type: "public-key", id: new Uint8Array(Gr(o.credentialId, 1, 1023)).buffer }))
  };
}
function Vw(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function rf(e, t) {
  try {
    const n = bi(e, ["id", "rawId", "type", "response"], "assertion"), r = Gr(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== Vw(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && he("assertion does not identify a frozen factor");
    const i = bi(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Gr(i.clientDataJSON, 1, bo), a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (a.type !== "webauthn.get" || a.challenge !== Vw(Rk(t)) || a.origin !== t.origin || a.crossOrigin !== void 0 && a.crossOrigin !== !1) && he("assertion client data does not bind this policy context");
    const s = Gr(i.authenticatorData, 37, bo), c = se(new TextEncoder().encode(t.rpId));
    return ((s[32] & 5) !== 5 || !s.slice(0, 32).every((d, l) => d === c[l])) && he("assertion RP or UP/UV flags are invalid"), Gr(i.signature, 1, bo), i.userHandle !== null && Gr(i.userHandle, 0, bo), ri(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof y && n.code !== "policy_context_invalid" ? n : new y("authorization_result_invalid", "invalid policy assertion");
  }
}
async function R3(e, t, n) {
  if (t.aborted) throw t.reason;
  const r = n ? y0(n) : void 0;
  try {
    const i = O3(e);
    r && (i.extensions = Qd(r));
    const o = await navigator.credentials.get({ publicKey: i, signal: t });
    if (t.aborted) throw t.reason;
    if (!o) throw new Error("passkey-cancelled");
    const a = aa(o);
    let s;
    return n && r && (s = w0(o, a, n, r)), { assertion: rf(a, e), ...s ? { prfProbe: s } : {} };
  } finally {
    r?.fill(0);
  }
}
const Ww = "vault-standard-reveal", B3 = `avibe:vault:standard-reveal:v1
`, vo = 65536, $3 = 128, K3 = /^[A-Za-z0-9_-]{1,80}$/, H3 = /^[0-9a-f]{64}$/, U3 = /[\u0000-\u001f\u007f]/;
function Fe(e) {
  throw new y("standard_reveal_context_invalid", e);
}
function za(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Fe(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Fe(`${n} has missing or unknown fields`), r;
}
function ou(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || U3.test(e)) && Fe(`${t} must be a valid nonempty label`), e;
}
function au(e, t) {
  return (typeof e != "string" || !K3.test(e)) && Fe(`${t} is not a valid ID`), e;
}
function Zr(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Fe("noncanonical base64");
  const r = j(e);
  return (r.length < t || r.length > n || J(r) !== e) && Fe("base64 length or padding is invalid"), r;
}
function L3(e) {
  return B3 + re(e);
}
function $k(e) {
  return se(new TextEncoder().encode(L3(e)));
}
function zn(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || Fe("invalid reveal expiry"), n <= 0) throw new y("standard_reveal_context_expired", "reveal authorization has expired", !0);
  if (n > 15e4) throw new y("standard_reveal_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function Kk(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > vo) && Fe("reveal context exceeds its size bound"), nn(e);
    const i = za(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== Ww) && Fe("unsupported reveal context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Fe("reveal origin or RP does not match this sandbox");
    const o = ou(i.expiresAt, "expiresAt", 32), a = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(a) || new Date(a).toISOString() !== o) && Fe("reveal expiry must be an exact UTC millisecond date"), Zr(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !H3.test(i.recipientPublicKeySha256)) && Fe("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const s = za(i.target, ["secretId", "name", "fields"], "target"), c = au(s.secretId, "target.secretId"), d = ou(s.name, "target.name", 256);
    (!Array.isArray(s.fields) || s.fields.length === 0 || s.fields.length > $3) && Fe("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = s.fields.map((w, m) => {
      const v = ou(w, `target.fields[${m}]`, 128);
      return v <= l && Fe("target.fields must be strictly sorted and unique"), l = v, v;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && Fe("reveal factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = i.factors.map((w) => {
      const m = za(w, ["factorId", "credentialId"], "factor"), v = au(m.factorId, "factorId");
      Zr(m.credentialId, 1, 1023);
      const x = m.credentialId;
      return (v <= p || f.has(x)) && Fe("reveal factors must have unique credentials and sorted unique IDs"), p = v, f.add(x), { factorId: v, credentialId: x };
    }), g = {
      v: 1,
      purpose: Ww,
      challengeId: au(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: h
    };
    return new TextEncoder().encode(re(g)).length > vo && Fe("reveal context exceeds its UTF-8 size bound"), zn(g, n), g;
  } catch (r) {
    if (r instanceof y) throw r;
    Fe("reveal context is not canonical JSON");
  }
}
function z3(e, t) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Fe("payload must be an object");
  const n = e, r = Object.keys(n), i = Object.hasOwn(n, "prfProbe"), o = i ? ["context", "prfProbe"] : ["context"];
  (r.length !== o.length || !o.every((c) => Object.hasOwn(n, c))) && Fe("payload has missing or unknown fields");
  const a = Kk(n.context, t);
  if (!i) return { context: a };
  const s = hd(
    n.prfProbe,
    a.factors.map((c) => c.credentialId)
  );
  return { context: a, prfProbe: s };
}
function N3(e, t) {
  const n = zn(e), r = Math.min(12e4, Math.floor(n));
  if (r <= 0) throw new y("standard_reveal_context_expired", "reveal authorization has expired", !0);
  return {
    challenge: new Uint8Array($k(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: r,
    allowCredentials: e.factors.map((o) => ({
      type: "public-key",
      id: new Uint8Array(Zr(o.credentialId, 1, 1023)).buffer
    }))
  };
}
function qw(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function of(e, t) {
  try {
    const n = za(e, ["id", "rawId", "type", "response"], "assertion"), r = Zr(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== qw(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Fe("assertion does not identify a frozen factor");
    const i = za(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Zr(i.clientDataJSON, 1, vo), a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (a.type !== "webauthn.get" || a.challenge !== qw($k(t)) || a.origin !== t.origin || a.crossOrigin !== void 0 && a.crossOrigin !== !1) && Fe("assertion client data does not bind this reveal context");
    const s = Zr(i.authenticatorData, 37, vo), c = se(new TextEncoder().encode(t.rpId));
    return ((s[32] & 5) !== 5 || !s.slice(0, 32).every((d, l) => d === c[l])) && Fe("assertion RP or UP/UV flags are invalid"), Zr(i.signature, 1, vo), i.userHandle !== null && Zr(i.userHandle, 0, vo), zn(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof y && n.code !== "standard_reveal_context_invalid" ? n : new y("authorization_result_invalid", "invalid standard reveal assertion");
  }
}
async function M3(e, t, n) {
  if (t.aborted) throw t.reason;
  const r = n ? y0(n) : void 0;
  try {
    const i = N3(e);
    r && (i.extensions = Qd(r));
    const o = await navigator.credentials.get({ publicKey: i, signal: t });
    if (t.aborted) throw t.reason;
    if (!o) throw new Error("passkey-cancelled");
    const a = aa(o);
    let s;
    return n && r && (s = w0(o, a, n, r)), { assertion: of(a, e), ...s ? { prfProbe: s } : {} };
  } finally {
    r?.fill(0);
  }
}
const Gw = "vault-standard-upgrade", D3 = `avibe:vault:standard-upgrade:v1
`, ko = 65536, Hk = 128, F3 = 300 * 1e3, j3 = /^[A-Za-z0-9_-]{1,80}$/, V3 = /^[0-9a-f]{64}$/, W3 = /[\u0000-\u001f\u007f]/, q3 = /^[A-Za-z_][A-Za-z0-9_]*$/, Uk = /^[a-z][a-z0-9_]{0,63}$/;
let Qe = null;
const Jo = /* @__PURE__ */ new Map();
let ui = 0;
function po(e) {
  if (!e.controller.signal.aborted) return;
  const t = e.controller.signal.reason;
  throw t instanceof y ? t : new y("authorization_cancelled", "upgrade session cancelled", !0);
}
function yr(e, t = "upgrade session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new y("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    Qe === e && (Qe = null), Jo.get(e.id) === e && Jo.delete(e.id);
  }
}
function Gp(e = "upgrade session cancelled") {
  for (const t of [...Jo.values()])
    yr(t, e);
}
rl((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    let n = !1;
    Qe && (Qe.unlockingWrapMeta === null || !ai(Qe.unlockingWrapMeta, e.wrapMeta)) && (n = !0, yr(Qe, "vault root changed"));
    for (const r of [...Jo.values()])
      (!r.authorized || !ai(r.authorized.wrapMeta, e.wrapMeta)) && (n = !0, yr(r, "vault root changed"));
    n && (ui += 1);
    return;
  }
  ui += 1;
  const t = e.kind === "unload" ? "sandbox unloaded" : "vault locked";
  Qe && yr(Qe, t), Gp(t);
});
function Ce(e) {
  throw new y("standard_upgrade_context_invalid", e);
}
function Nn(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Ce(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Ce(`${n} has missing or unknown fields`), r;
}
function Na(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || W3.test(e)) && Ce(`${t} must be a valid nonempty label`), e;
}
function Ui(e, t) {
  return (typeof e != "string" || !j3.test(e)) && Ce(`${t} is not a valid ID`), e;
}
function Bt(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Ce("noncanonical base64");
  const r = j(e);
  return (r.length < t || r.length > n || J(r) !== e) && Ce("base64 length or padding is invalid"), r;
}
function G3(e) {
  return D3 + re(e);
}
function Zp(e) {
  return se(new TextEncoder().encode(G3(e)));
}
function mn(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || Ce("invalid upgrade expiry"), n <= 0) throw new y("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (n > 15e4) throw new y("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function Lk(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > ko) && Ce("upgrade context exceeds its size bound"), nn(e);
    const i = Nn(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== Gw) && Ce("unsupported upgrade context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Ce("upgrade origin or RP does not match this sandbox");
    const o = Na(i.expiresAt, "expiresAt", 32), a = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(a) || new Date(a).toISOString() !== o) && Ce("upgrade expiry must be an exact UTC millisecond date"), Bt(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !V3.test(i.recipientPublicKeySha256)) && Ce("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const s = Nn(i.target, ["secretId", "name", "fields"], "target"), c = Ui(s.secretId, "target.secretId"), d = Na(s.name, "target.name", 256);
    q3.test(d) || Ce("target.name must be a valid vault secret name"), (!Array.isArray(s.fields) || s.fields.length === 0 || s.fields.length > Hk) && Ce("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = s.fields.map((w, m) => {
      const v = Na(w, `target.fields[${m}]`, 64);
      return Uk.test(v) || Ce(`target.fields[${m}] is not a valid field name`), v <= l && Ce("target.fields must be strictly sorted and unique"), l = v, v;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && Ce("upgrade factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = i.factors.map((w) => {
      const m = Nn(w, ["factorId", "credentialId"], "factor"), v = Ui(m.factorId, "factorId");
      Bt(m.credentialId, 1, 1023);
      const x = m.credentialId;
      return (v <= p || f.has(x)) && Ce("upgrade factors must have unique credentials and sorted unique IDs"), p = v, f.add(x), { factorId: v, credentialId: x };
    }), g = {
      v: 1,
      purpose: Gw,
      challengeId: Ui(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: h
    };
    return new TextEncoder().encode(re(g)).length > ko && Ce("upgrade context exceeds its UTF-8 size bound"), mn(g, n), g;
  } catch (r) {
    if (r instanceof y) throw r;
    Ce("upgrade context is not canonical JSON");
  }
}
function Z3(e, t, n = Date.now()) {
  const r = Nn(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = Ui(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new y("invalid_payload", "wrapMeta must be a non-empty string");
  const o = Lk(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function Y3(e) {
  const t = Nn(e, ["upgradeSessionId", "requestId", "wrapMeta", "items"], "payload"), n = Ui(t.upgradeSessionId, "upgradeSessionId"), r = Ui(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new y("invalid_payload", "wrapMeta must be a non-empty string");
  if (!Array.isArray(t.items) || t.items.length === 0 || t.items.length > Hk)
    throw new y("invalid_payload", "items must contain 1 to 128 blind-box entries");
  const i = t.items.map((o, a) => {
    const s = Nn(o, ["field", "name", "blindBox"], `items[${a}]`), c = Na(s.field, `items[${a}].field`, 64);
    Uk.test(c) || Ce(`items[${a}].field is invalid`);
    const d = Na(s.name, `items[${a}].name`, 320), l = Nn(s.blindBox, ["scheme", "enc", "ct"], `items[${a}].blindBox`);
    if (l.scheme !== zo)
      throw new y("invalid_payload", `items[${a}].blindBox has unsupported scheme`);
    return Bt(l.enc, 32, 32), Bt(l.ct, 16, 1024 * 1024), {
      field: c,
      name: d,
      blindBox: {
        scheme: zo,
        enc: l.enc,
        ct: l.ct
      }
    };
  });
  return { upgradeSessionId: n, requestId: r, wrapMeta: t.wrapMeta, items: i };
}
function X3(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new y("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new y("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: Ui(t.upgradeSessionId, "upgradeSessionId") };
}
function Zw(e) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Ce("prfUnlock must be an object");
  const t = e, n = Object.hasOwn(t, "credentialIds"), r = Nn(e, n ? ["credentialId", "credentialIds", "prfSalt"] : ["credentialId", "prfSalt"], "prfUnlock");
  Bt(r.credentialId, 1, 1023), Bt(r.prfSalt, 16, 128);
  let i;
  if (n) {
    (!Array.isArray(r.credentialIds) || r.credentialIds.length === 0 || r.credentialIds.length > 2) && Ce("prfUnlock.credentialIds must contain 1 or 2 credentials");
    const o = /* @__PURE__ */ new Set();
    i = r.credentialIds.map((a) => {
      Bt(a, 1, 1023);
      const s = a;
      return o.has(s) && Ce("duplicate credentialId in prfUnlock.credentialIds"), o.add(s), s;
    }), o.has(r.credentialId) || Ce("prfUnlock.credentialId must appear in credentialIds");
  }
  return {
    credentialId: r.credentialId,
    ...i ? { credentialIds: i } : {},
    prfSalt: r.prfSalt
  };
}
function af(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function J3(e) {
  const t = mn(e), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new y("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  return {
    challenge: new Uint8Array(Zp(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(Bt(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function Ma(e, t) {
  try {
    const n = Nn(e, ["id", "rawId", "type", "response"], "assertion"), r = Bt(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== af(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Ce("assertion does not identify a frozen factor");
    const i = Nn(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Bt(i.clientDataJSON, 1, ko), a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (a.type !== "webauthn.get" || a.challenge !== af(Zp(t)) || a.origin !== t.origin || a.crossOrigin !== void 0 && a.crossOrigin !== !1) && Ce("assertion client data does not bind this upgrade context");
    const s = Bt(i.authenticatorData, 37, ko), c = se(new TextEncoder().encode(t.rpId));
    return ((s[32] & 5) !== 5 || !s.slice(0, 32).every((d, l) => d === c[l])) && Ce("assertion RP or UP/UV flags are invalid"), Bt(i.signature, 1, ko), i.userHandle !== null && Bt(i.userHandle, 0, ko), mn(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof y && n.code !== "standard_upgrade_context_invalid" ? n : new y("authorization_result_invalid", "invalid standard upgrade assertion");
  }
}
async function Q3(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const c = await navigator.credentials.get({
      publicKey: J3(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!c) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: Ma(aa(c), e) };
  }
  const r = n.credentialIds ?? [n.credentialId];
  if (r.some((c) => !e.factors.some((d) => d.credentialId === c)))
    throw new y("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = mn(e), o = Math.min(12e4, Math.floor(i));
  if (o <= 0) throw new y("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const a = Bt(n.prfSalt, 16, 128), s = await yd(
    r.map((c) => ({ credentialId: c, prfSalt: a })),
    e.rpId,
    Zp(e),
    t,
    o
  );
  try {
    if (t.aborted) throw t.reason;
    return {
      kind: "standard-upgrade-unlock",
      assertion: Ma(s.assertion, e),
      prfOutput: J(s.prfOutput),
      prfSalt: J(s.prfSalt)
    };
  } finally {
    s.prfOutput.fill(0), a.fill(0);
  }
}
function eO(e, t) {
  if (e.length !== t.length) return !1;
  let n = 0;
  for (let r = 0; r < e.length; r += 1) n |= e[r] ^ t[r];
  return n === 0;
}
async function tO(e) {
  const t = { name: e.name, kind: "static" }, n = await $i(e.plaintext, e.vmk, t), r = Ki(n, e.wrapMeta, t), i = e.transformEnvelopeForTest ? e.transformEnvelopeForTest(r) : r;
  let o;
  try {
    const a = Ct(i);
    if (o = await Zt(
      a.sealed,
      e.vmk,
      xn(e.name, a.recordMetadata)
    ), !eO(o, e.plaintext))
      throw new y("upgrade_self_verify_failed", "sealed envelope failed byte-for-byte self-verification");
    return i;
  } catch (a) {
    throw a instanceof y && a.code === "upgrade_self_verify_failed" ? a : new y("upgrade_self_verify_failed", "sealed envelope could not be reopened for self-verification");
  } finally {
    o?.fill(0);
  }
}
function nO() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upg_${af(e)}`;
}
function $d(e = "upgrade session cancelled") {
  Qe && yr(Qe, e);
}
function Rs() {
  ui += 1, $d("vault locked"), Gp("vault locked");
}
async function rO(e = Date.now()) {
  const t = ++ui;
  $d("upgrade session superseded");
  const n = await Mb();
  if (ui !== t)
    throw n.destroy(), new y("upgrade_session_invalid", "sandbox upgrade session was invalidated during initialization", !0);
  $d("upgrade session superseded");
  const r = nO();
  return Qe = {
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
  if (!Qe || Qe.id !== e)
    throw new y("upgrade_session_invalid", "no active sandbox upgrade session matches this id");
  if (t - Qe.createdAt > F3)
    throw ui += 1, yr(Qe, "upgrade session expired"), new y("upgrade_session_expired", "sandbox upgrade session expired", !0);
  return Qe;
}
function iO(e, t = Date.now()) {
  return Bs(e, t).controller.signal;
}
async function oO(e, t, n, r = Date.now()) {
  const i = Bs(e, r);
  i.unlockingWrapMeta = t;
  try {
    return await n();
  } finally {
    i.unlockingWrapMeta = null;
  }
}
function vc(e, t, n = Date.now()) {
  const r = Bs(e, n);
  if (r.authorized !== null)
    throw new y("upgrade_session_used", "this sandbox upgrade session was already authorized");
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new y(
      "upgrade_recipient_key_mismatch",
      "upgrade context recipientPublicKeySha256 does not match this sandbox session key"
    );
}
function aO(e, t, n, r = Date.now()) {
  const i = Bs(e, r);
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
async function sO(e) {
  const t = Bs(e.upgradeSessionId, e.now);
  Qe = null, Jo.set(t.id, t);
  try {
    po(t);
    const n = t.authorized;
    if (!n)
      throw new y("upgrade_session_unauthorized", "sandbox upgrade session has not been authorized");
    if (!ai(e.wrapMeta, n.wrapMeta))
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
      po(t);
      let d;
      try {
        try {
          d = await t.keypair.openRaw(c.blindBox, e.requestId, c.name);
        } catch (u) {
          throw po(t), u;
        }
        po(t);
        const l = await tO({
          name: c.name,
          plaintext: d,
          vmk: e.vmk,
          wrapMeta: e.wrapMeta,
          ...e.transformEnvelopeForTest ? { transformEnvelopeForTest: (u) => e.transformEnvelopeForTest(u, c) } : {}
        });
        po(t), s.push({ field: c.field, name: c.name, envelope: l });
      } finally {
        d?.fill(0);
      }
    }
    return po(t), { envelopes: s };
  } finally {
    yr(t, "upgrade session completed");
  }
}
function zk(e) {
  if (e === void 0) {
    ui += 1, $d("upgrade session cancelled"), Gp("upgrade session cancelled");
    return;
  }
  const t = Qe && Qe.id === e ? Qe : null, n = Jo.get(e) ?? null;
  !t && !n || (ui += 1, t && yr(t, "upgrade session cancelled"), n && n !== t && yr(n, "upgrade session cancelled"));
}
const cO = /* @__PURE__ */ new Set([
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
function dO(e) {
  return typeof e == "string" && cO.has(e);
}
const lO = {
  "fbfc3007-154e-4ecc-8c0b-6e020557d7bd": { providerId: "apple_passwords", synced: !0 },
  "dd4ec289-e01d-41c9-bb89-70fa845d4bf2": { providerId: "apple_passwords", synced: !0 },
  "bada5566-a7aa-401f-bd96-45619a55120d": { providerId: "1password", synced: !0 },
  "d548826e-79b4-db40-a3d8-11116f7e8349": { providerId: "bitwarden", synced: !0 },
  "531126d6-e717-415c-9320-3d9aa6981239": { providerId: "dashlane", synced: !0 },
  "50726f74-6f6e-5061-7373-50726f746f6e": { providerId: "proton_pass", synced: !0 },
  "fdb141b2-5d84-443e-8a35-4698c205a502": { providerId: "keepassxc", synced: !1 },
  "ea9b8d66-4d01-1d21-3ce4-b6b48cb575d4": { providerId: "google_password_manager", synced: !0 },
  "adce0002-35bc-c60a-648b-0b25f1f05503": { providerId: "chrome_mac", synced: !1 }
}, uO = /* @__PURE__ */ new Set([
  "apple_passwords",
  "1password",
  "bitwarden",
  "dashlane",
  "proton_pass",
  "google_password_manager"
]), fO = /* @__PURE__ */ new Set(["usb", "nfc", "ble"]), pO = 16, hO = 128 * 1024, yO = new TextDecoder("utf-8", { fatal: !0 });
function Lc(e, t) {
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
function Ia(e, t, n) {
  if (n > pO) throw new Error("CBOR nesting exceeds bound");
  const { major: r, arg: i, next: o } = Lc(e, t);
  if (r === 0 || r === 1 || r === 7)
    return o;
  if (r === 2 || r === 3) {
    if (o + i > e.length) throw new Error("truncated CBOR string");
    return o + i;
  }
  if (r === 4) {
    let a = o;
    for (let s = 0; s < i; s++) a = Ia(e, a, n + 1);
    return a;
  }
  if (r === 5) {
    let a = o;
    for (let s = 0; s < i; s++)
      a = Ia(e, a, n + 1), a = Ia(e, a, n + 1);
    return a;
  }
  if (r === 6)
    return Ia(e, o, n + 1);
  throw new Error("invalid CBOR major type");
}
function wO(e) {
  const t = typeof e == "string" ? j(e) : ia(e, "attestationObject");
  if (t.byteLength === 0 || t.byteLength > hO)
    throw new Error("attestationObject length out of bounds");
  const n = Lc(t, 0);
  if (n.major !== 5) throw new Error("attestationObject must be a definite-length CBOR map");
  let r = n.next, i;
  const o = /* @__PURE__ */ new Set();
  for (let a = 0; a < n.arg; a++) {
    const s = Lc(t, r);
    if (s.major !== 3)
      throw new Error("attestationObject map key must be a UTF-8 text string");
    if (s.next + s.arg > t.length) throw new Error("truncated CBOR map key");
    const c = yO.decode(t.subarray(s.next, s.next + s.arg));
    if (o.has(c)) throw new Error(`duplicate key in attestationObject: ${c}`);
    if (o.add(c), r = s.next + s.arg, c === "authData") {
      const d = Lc(t, r);
      if (d.major !== 2 || d.next + d.arg > t.length)
        throw new Error("attestationObject authData must be a definite byte string");
      i = t.slice(d.next, d.next + d.arg), r = d.next + d.arg;
    } else
      r = Ia(t, r, 1);
  }
  if (r !== t.length) throw new Error("trailing bytes in attestationObject");
  if (!i) throw new Error("attestationObject missing authData");
  return i;
}
function gO(e) {
  if (e.byteLength !== 16) throw new Error("AAGUID must be 16 bytes");
  const t = Array.from(e, (n) => n.toString(16).padStart(2, "0")).join("");
  return `${t.slice(0, 8)}-${t.slice(8, 12)}-${t.slice(12, 16)}-${t.slice(16, 20)}-${t.slice(20, 32)}`;
}
function mO(e) {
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
  return { aaguid: gO(e.subarray(37, 53)), authFlags: n };
}
function bO(e) {
  const t = wO(e);
  return mO(t);
}
function vO(e) {
  const t = e.aaguid.toLowerCase(), n = lO[t];
  if (n)
    return {
      aaguid: t,
      providerId: n.providerId,
      independence: "verified",
      synced: n.synced
    };
  const r = (e.transports ?? []).map((a) => String(a).toLowerCase()), i = r.some((a) => fO.has(a)), o = r.includes("internal");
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
function kO(e) {
  const t = e.response, n = t?.attestationObject;
  if (typeof n != "string" || n.length === 0)
    throw new y("authorization_result_invalid", "registration attestationObject is missing");
  const r = Array.isArray(t.transports) ? t.transports.filter((a) => typeof a == "string") : [];
  let i;
  try {
    i = bO(n);
  } catch {
    throw new y("authorization_result_invalid", "registration attestationObject is malformed");
  }
  return {
    ...vO({
      aaguid: i.aaguid,
      be: i.authFlags.be,
      transports: r
    }),
    authFlags: i.authFlags
  };
}
function xO(e) {
  const t = "credential" in e && e.credential ? e.credential : e;
  return kO(t);
}
function SO(e, t, n) {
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
  if (e && uO.has(e) && e === t.providerId)
    throw new y(
      "passkey_same_store",
      "second passkey cannot be stored in the same synced password manager"
    );
  return t;
}
const Kd = "vault-passkey-rotate-authorize", _O = `avibe:vault:passkey-rotate:v1
`, Nk = "vault-passkey-rotate-verify", AO = `avibe:vault:passkey-rotate-verify:v1
`, EO = `avibe:vault:passkey-rotate-context:v1
`, IO = "avibe:vault:passkey-rotate-proof:v1", PO = "avibe:vault:passkey-rotate-proof:v2", TO = "avibe:vault:passkey-rotate-proof-key:v1", Mk = 300 * 1e3, sf = 30 * 1e3, wr = 5, Dk = "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945", CO = /* @__PURE__ */ new Set([
  "passkey_same_store_blocked",
  "passkey_same_store_apple",
  "passkey_same_store",
  "passkey_prf_unavailable",
  "passkey_legacy_apple_unconfirmed",
  "passkey_cancelled"
]);
function To(e) {
  return CO.has(e);
}
class Co extends y {
  constructor() {
    super("rotation_session_invalid", "passkey creation is already in progress", !0), this.name = "PasskeyRotateConcurrentCreateError";
  }
}
class Fk extends y {
  attemptId;
  constructor(t) {
    super(
      "passkey_legacy_apple_unconfirmed",
      "legacy passkey storage location is unknown; owner confirmation required before saving in Apple Passwords"
    ), this.name = "PasskeyRotateLegacyAppleUnconfirmedError", this.attemptId = t;
  }
}
const qn = new TextEncoder(), Kt = 65536, OO = 4096, jk = 4 * 1024 * 1024, zc = /^[0-9a-f]{64}$/, Li = /^[A-Za-z0-9_-]{16,128}$/, Yw = /^[A-Za-z0-9_-]{1,128}$/, RO = /^[A-Za-z_][A-Za-z0-9_]*$/, gs = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/, Vk = /^[a-z][a-z0-9_]{0,63}$/, cf = /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/;
function M(e) {
  throw new y("invalid_payload", e);
}
function xr(e) {
  try {
    return e();
  } catch (t) {
    if (t instanceof y) throw t;
    M("invalid passkey rotation payload");
  }
}
function ae(e, t, n) {
  return (typeof e != "string" || !e.length || e.length > t || cf.test(e) || n && !n.test(e)) && M("invalid passkey rotation field"), e;
}
function zi(e) {
  return (!e || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && M("expected a plain object"), e;
}
function tt(e, t, n = []) {
  const r = zi(e);
  return (t.some((i) => !Object.hasOwn(r, i)) || Object.keys(r).some((i) => !t.includes(i) && !n.includes(i))) && M("missing or unexpected rotation fields"), r;
}
function fi(e, t = Kt) {
  let n = t;
  function r(o, a) {
    if ((a > 16 || --n < 0) && M("rotation JSON exceeds bounds"), typeof o == "string")
      n -= o.length, (n < 0 || cf.test(o)) && M("invalid rotation string");
    else if (o && typeof o == "object") {
      Array.isArray(o) ? (o.length > n || Object.keys(o).length !== o.length) && M("invalid rotation array") : zi(o);
      for (const [s, c] of Object.entries(o))
        n -= s.length, (cf.test(s) || ["__proto__", "prototype", "constructor"].includes(s)) && M("unsafe rotation field"), r(c, a + 1);
    }
  }
  r(e, 0), nn(e);
  const i = JSON.stringify(e);
  return qn.encode(i).length > t && M("rotation JSON exceeds byte limit"), JSON.parse(i);
}
function Mn(e) {
  (e.length > Kt || qn.encode(e).length > Kt) && M("rotation JSON exceeds byte limit");
  const t = zi(fi(JSON.parse(e))), n = (r) => r.replace(/"(?:[^"\\]|\\.)*"/g, "").split(":").length;
  return n(e) !== n(JSON.stringify(t)) && M("duplicate rotation field"), t;
}
function Me(e, t, n = t) {
  const r = ae(e, Math.ceil(n / 3) * 4), i = j(r);
  return (i.length < t || i.length > n || J(i) !== r) && M("invalid base64 field"), i;
}
function Xw(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function Wi(e, t) {
  try {
    const n = j(e), r = j(t);
    return n.length > 0 && te(n, r);
  } catch {
    return !1;
  }
}
function Yp(e) {
  const t = ae(e, 88, /^[a-zA-Z0-9+/_-]+={0,2}$/);
  /[+/]/.test(t) && /[-_]/.test(t) && M("mixed user handle alphabets");
  const n = j(t), r = t.replace(/-/g, "+").replace(/_/g, "/"), i = J(n);
  return (!n.length || n.length > 64 || r !== i && r !== i.replace(/=+$/, "")) && M("invalid user handle"), n;
}
function hl(e) {
  return e == null || dO(e) || M("invalid existingProviderId"), e;
}
function su(e) {
  if (e == null) return e;
  const t = tt(e, [], ["providerId", "createdAt"]), n = hl(t.providerId), r = t.createdAt !== void 0 ? ae(t.createdAt, 64) : void 0;
  return r !== void 0 && !Number.isFinite(Date.parse(r)) && M("invalid uiContext createdAt"), {
    ...n !== void 0 ? { providerId: n } : {},
    ...r !== void 0 ? { createdAt: r } : {}
  };
}
function Xp(e) {
  if (e === void 0) return;
  const t = tt(e, [], ["firstKey", "targetKey", "otherKey", "newProviderId"]), n = t.firstKey !== void 0 ? su(t.firstKey) : void 0;
  n === null && M("uiContext.firstKey cannot be null");
  const r = t.targetKey !== void 0 ? su(t.targetKey) : void 0;
  r === null && M("uiContext.targetKey cannot be null");
  const i = su(t.otherKey), o = hl(t.newProviderId);
  return {
    ...n !== void 0 ? { firstKey: n } : {},
    ...r !== void 0 ? { targetKey: r } : {},
    ...i !== void 0 ? { otherKey: i } : {},
    ...o !== void 0 ? { newProviderId: o } : {}
  };
}
function BO(e) {
  if (e !== void 0) {
    if (e === "add" || e === "replace") return e;
    M("invalid rotation mode");
  }
}
function $O(e) {
  const t = tt(fi(e), ["daemon"]), { verificationKeys: n } = tt(t.daemon, ["verificationKeys"]);
  (!Array.isArray(n) || !n.length || n.length > 32) && M("invalid daemon keys");
  const r = /* @__PURE__ */ new Set();
  for (const i of n) {
    const o = tt(i, ["alg", "keyId", "publicKey"]), a = ae(o.keyId, 256);
    (o.alg !== "ed25519" || r.has(a)) && M("invalid daemon key"), r.add(a);
    const s = ae(o.publicKey, 66), c = /^(?:0x)?[a-fA-F0-9]{64}$/.test(s) ? We(s.replace(/^0x/, "")) : Me(s, 32), d = Pt.Point.fromBytes(c);
    (d.isSmallOrder() || !d.isTorsionFree()) && M("invalid daemon key point");
  }
  return t;
}
function Jp(e) {
  const t = tt(e, ["kind", "kdf", "credential_id", "nonce", "wrapped", "prf_salt"]);
  (t.kind !== "passkey" || t.kdf !== "webauthn-prf-hkdf-sha256") && M("unexpected VMK copy");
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
function Qp(e) {
  try {
    return Jp(e).copy;
  } catch {
    return null;
  }
}
function Wk(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const t = e.credential_id;
  if (!(typeof t != "string" || !t.length))
    try {
      return Me(t, 1, 1023), t;
    } catch {
      return;
    }
}
function eh(e, t, n) {
  if (tt(e, ["v", "copies"], ["rp_id", "vault_user_handle", "root_meta", ...t ? [] : ["scheme"]]), e.scheme !== void 0 && e.scheme !== Ya && M("unexpected wrap scheme"), (e.copies.length < n.minCopies || e.copies.length > n.maxCopies) && M(
    `rotation requires ${n.minCopies === n.maxCopies ? n.minCopies : `${n.minCopies}-${n.maxCopies}`} VMK copies`
  ), e.rp_id !== void 0 && ae(e.rp_id, 253), e.vault_user_handle !== void 0 && (n.requireEncodedHandle ?? t ? Yp(e.vault_user_handle) : ae(e.vault_user_handle, 256)), e.root_meta !== void 0) {
    const r = tt(e.root_meta, ["v", "nonce", "ciphertext"]);
    r.v !== 1 && M("invalid root metadata box"), Me(r.nonce, 12), Me(r.ciphertext, 16, Kt);
  }
}
function Da(e, t, n = {}) {
  const r = De(Mn(e)), i = n.minCopies ?? 1, o = n.maxCopies ?? 1;
  eh(r, t, {
    minCopies: i,
    maxCopies: o,
    ...n.requireEncodedHandle !== void 0 ? { requireEncodedHandle: n.requireEncodedHandle } : {}
  });
  let a;
  const s = [], c = [];
  for (const d of r.copies) {
    const { credBytes: l, nonceBytes: u, saltBytes: f } = Jp(d);
    a ? te(f, a) || M("mismatched passkey PRF salt across copies") : a = f, s.some((p) => te(p, l)) && M("duplicate credential_id in rotation root"), c.some((p) => te(p, u)) && M("duplicate nonce in rotation root"), s.push(l), c.push(u);
  }
  return r;
}
function qk(e, t) {
  const n = De(Mn(e));
  eh(n, !1, { minCopies: 2, maxCopies: 2 });
  let r = -1, i = null;
  for (let c = 0; c < n.copies.length; c++) {
    const d = Qp(n.copies[c]);
    if (d && d.credential_id === t) {
      r = c, i = d;
      break;
    }
  }
  (r < 0 || !i) && M("authorizing factor does not match a valid copy in 2-key root");
  const o = n.copies[1 - r], a = Wk(o), s = a && !Wi(a, t) ? a : void 0;
  return {
    meta: n,
    authorizingCopyIndex: r,
    authorizingCopy: i,
    ...s ? { discardedTargetCredentialId: s } : {}
  };
}
function Hd(e, t) {
  if (t === null)
    return ae(e, 321, gs);
  if (ae(t, 64, Vk), e.includes(".")) {
    const r = ae(e, 321, gs);
    return r.endsWith(`.${t}`) || M("record field does not match dotted record name"), r;
  }
  return `${ae(e, 256, RO)}.${t}`;
}
function yl(e) {
  (!Array.isArray(e) || e.length > OO) && M("rotation records must be a bounded array");
  const t = /* @__PURE__ */ new Set(), n = [];
  for (const r of e) {
    const i = tt(r, ["record_key", "name", "field", "dek_nonce", "wrapped_dek"], ["record_meta"]), o = ae(i.record_key, 256);
    t.has(o) && M("duplicate record_key in rotation records"), t.add(o);
    const a = i.field === null ? null : ae(i.field, 64, Vk), s = ae(i.name, 321, gs), c = Hd(s, a);
    Me(i.dek_nonce, 12), Me(i.wrapped_dek, 48);
    let d;
    if (i.record_meta === void 0 || i.record_meta === null)
      d = i.record_meta;
    else {
      const l = fi(i.record_meta, Kt);
      xn(c, l), d = l;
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
function Gk(e) {
  return [...e].map((t) => ({
    record_key: t.record_key,
    name: t.name,
    field: t.field,
    dek_nonce: t.dek_nonce,
    wrapped_dek: t.wrapped_dek
  })).sort((t, n) => t.record_key < n.record_key ? -1 : t.record_key > n.record_key ? 1 : 0);
}
function KO(e) {
  const t = Gk(e);
  return G(se(qn.encode(re(t))));
}
function yn(e) {
  return xr(() => {
    const t = De(Mn(e));
    for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
    return G(se(qn.encode(re(t))));
  });
}
function th(e) {
  const { daemonSignature: t, ...n } = e;
  return re(n);
}
function Zk(e) {
  return se(qn.encode(_O + th(e)));
}
function Yk(e) {
  return se(qn.encode(AO + th(e)));
}
async function Ud(e, {
  rotationId: t,
  serverNonce: n,
  newWrapMeta: r,
  mode: i,
  rewrappedDigest: o
}) {
  e.length !== 32 && M("invalid VMK length");
  const a = xr(() => {
    Mn(r);
    const l = Jf(r), u = De(l), f = i === void 0 ? 1 : 2, p = i === "add" ? 2 : 1, h = i === void 0 || i === "replace" && u.copies.length === 1;
    return Da(l, !0, { minCopies: p, maxCopies: f, requireEncodedHandle: h });
  });
  let s;
  i === "replace" ? (ae(o, 64, zc), s = re({
    domain: PO,
    mode: i,
    rotationId: t,
    serverNonce: n,
    newWrapMeta: a,
    rewrappedDigest: o
  })) : (o !== void 0 && M("rewrappedDigest is only valid for replace mode"), s = re({
    domain: IO,
    rotationId: t,
    serverNonce: n,
    newWrapMeta: a
  }));
  const c = await crypto.subtle.importKey("raw", e, "HKDF", !1, ["deriveKey"]), d = await crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(0), info: qn.encode(TO) },
    c,
    { name: "HMAC", hash: "SHA-256", length: 256 },
    !1,
    ["sign"]
  );
  return G(new Uint8Array(await crypto.subtle.sign("HMAC", d, qn.encode(s))));
}
function nh(e, t = Date.now()) {
  if (!Number.isFinite(t) || !Number.isFinite(e) || e <= t)
    throw new y("context_expired", "passkey rotation expired", !0);
}
function Gt(e, t = Date.now(), n = Mk) {
  const r = Date.parse(e);
  return nh(r, t), Math.min(n, r - t);
}
function Xk(e, t, n, r) {
  const i = tt(fi(e), [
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
    ...n === Kd ? ["factors"] : ["serverNonce", "newRootSha256", "factor"]
  ], [
    "daemonSignature",
    "mode",
    ...n === Nk ? ["rewrappedDigest"] : []
  ]), o = BO(i.mode);
  (i.v !== 1 || i.purpose !== n || ae(i.rpId, 253) !== t.hostname || ae(i.origin, 512) !== t.origin) && M("rotation purpose, version, origin or RP mismatch"), ae(i.vaultHost, 256), ae(i.rotationId, 128, Li), ae(i.challengeId, 128, Yw), Li.test(ae(i.nonce, 128)) || Me(i.nonce, 32);
  const a = Date.parse(ae(i.expiresAt, 32));
  (!Number.isFinite(a) || new Date(a).toISOString() !== i.expiresAt) && M("invalid rotation expiry"), nh(a, r);
  const s = o === void 0 ? 1 : 0;
  if ((typeof i.protectedCount != "number" || !Number.isSafeInteger(i.protectedCount) || i.protectedCount < s) && M("invalid rotation protectedCount"), ae(i.oldRootSha256, 64, zc), i.daemonSignature !== void 0) {
    const d = tt(i.daemonSignature, ["alg", "keyId", "value"]);
    d.alg !== "ed25519" && M("invalid daemon signature algorithm"), ae(d.keyId, 256), ae(d.value, 130);
  }
  function c(d) {
    const l = tt(d, ["factorId", "credentialId"]);
    return ae(l.factorId, 128, Yw), Me(l.credentialId, 1, 1023), l.credentialId;
  }
  return n === Kd ? ((!Array.isArray(i.factors) || !i.factors.length || i.factors.length > 32) && M("invalid factor set"), (new Set(i.factors.map(c)).size !== i.factors.length || new Set(i.factors.map((d) => d.factorId)).size !== i.factors.length) && M("duplicate rotation factor")) : (c(i.factor), ae(i.serverNonce, 128, Li), ae(i.newRootSha256, 64, zc) === i.oldRootSha256 && M("rotation requires a different root"), o === "replace" ? (ae(i.rewrappedDigest, 64, zc), i.protectedCount === 0 && i.rewrappedDigest !== Dk && M("empty replace rotation must carry empty rewrappedDigest")) : i.rewrappedDigest !== void 0 && M("rewrappedDigest is only valid in replace mode")), i;
}
function HO(e) {
  const t = tt(e, ["name", "ciphertext", "nonce", "wrap_meta"]), n = {
    name: ae(t.name, 321, gs),
    ciphertext: ae(t.ciphertext, 15e5),
    nonce: ae(t.nonce, 16),
    wrap_meta: ae(t.wrap_meta, Kt)
  };
  return Me(n.nonce, 12), Me(n.ciphertext, 16, 1024 * 1024 + 16), n;
}
function UO(e) {
  const t = tt(e, ["name", "ciphertext", "nonce", "wrap_meta"], ["record_key"]), n = {
    name: ae(t.name, 321, gs),
    ciphertext: ae(t.ciphertext, 15e5),
    nonce: ae(t.nonce, 16),
    wrap_meta: ae(t.wrap_meta, Kt),
    ...t.record_key !== void 0 ? { record_key: ae(t.record_key, 256) } : {}
  };
  return Me(n.nonce, 12), Me(n.ciphertext, 16, 1024 * 1024 + 16), n;
}
function rh(e, t, n = Date.now()) {
  return xr(() => {
    const r = tt(e, ["context", "wrapMeta"], ["existingProviderId", "uiContext"]), i = Xk(r.context, t, Kd, n);
    i.mode === void 0 && (Object.hasOwn(r, "existingProviderId") || Object.hasOwn(r, "uiContext")) && M("existingProviderId and uiContext are not valid on legacy rotation");
    const o = hl(r.existingProviderId), a = Xp(r.uiContext), s = ae(r.wrapMeta, Kt), c = De(Mn(s));
    let d;
    if (i.mode === "replace" && c.copies.length === 2) {
      i.factors.length !== 1 && M("2-key replace requires exactly one authorizing surviving factor");
      const l = i.factors[0].credentialId;
      d = qk(s, l).meta;
    } else {
      const l = i.mode === "replace" ? 2 : 1;
      d = Da(s, !1, { minCopies: 1, maxCopies: l }), i.factors.some((u) => u.credentialId === d.copies[0].credential_id) || M("old rotation root mismatch");
    }
    return (d.rp_id !== void 0 && d.rp_id !== t.hostname || yn(s) !== i.oldRootSha256) && M("old rotation root mismatch"), {
      context: i,
      wrapMeta: s,
      ...o !== void 0 ? { existingProviderId: o } : {},
      ...a !== void 0 ? { uiContext: a } : {}
    };
  });
}
function Jk(e) {
  return xr(() => {
    const t = tt(
      e,
      ["rotationId", "serverNonce", "vaultUserHandle", "authzRegistrationOptions"],
      ["records", "existingProviderId", "uiContext"]
    ), n = ae(t.rotationId, 128, Li), r = ae(t.serverNonce, 128, Li), i = ae(t.vaultUserHandle, 88);
    Yp(i);
    const o = zi(fi(t.authzRegistrationOptions, Kt)), a = hl(t.existingProviderId), s = Xp(t.uiContext), c = t.records !== void 0 ? yl(fi(t.records, jk)) : void 0;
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
function ih(e, t, n = Date.now()) {
  return xr(() => {
    const r = tt(e, ["context", "stagedNewWrapMeta", "sampleRecord"], ["uiContext"]), i = Xk(r.context, t, Nk, n);
    i.mode === void 0 && Object.hasOwn(r, "uiContext") && M("uiContext is not valid on legacy rotation");
    const o = Xp(r.uiContext), a = i.mode, s = ae(r.stagedNewWrapMeta, Kt), c = a === "add" ? 2 : 1, d = a === void 0 ? 1 : 2, l = De(Mn(s)), u = a === void 0 || a === "replace" && l.copies.length === 1, f = Da(s, !0, { minCopies: c, maxCopies: d, requireEncodedHandle: u });
    if ((f.rp_id !== t.hostname || yn(s) !== i.newRootSha256) && M("staged rotation root mismatch"), a === "add" ? f.copies[1].credential_id !== i.factor.credentialId && M("staged add root second copy does not match verification factor") : a === "replace" ? f.copies.some((m) => m.credential_id === i.factor.credentialId) || M("staged replace root does not contain verification factor") : f.copies[0].credential_id !== i.factor.credentialId && M("staged rotation root mismatch"), i.protectedCount === 0)
      return r.sampleRecord !== null && M("sampleRecord must be null when protectedCount is 0"), { context: i, stagedNewWrapMeta: s, sampleRecord: null, ...o !== void 0 ? { uiContext: o } : {} };
    r.sampleRecord === null && M("sampleRecord is required when protectedCount > 0");
    const p = HO(r.sampleRecord), h = Mn(p.wrap_meta), g = Ct(p);
    Me(g.sealed.dek_nonce, 12), Me(g.sealed.wrapped_dek, 48);
    const w = yn(g.vmkWrapMeta);
    if (a === "replace") {
      let m;
      w === i.newRootSha256 ? m = Da(g.vmkWrapMeta, !1, {
        minCopies: 1,
        maxCopies: 2,
        requireEncodedHandle: f.copies.length === 1
      }) : w === i.oldRootSha256 ? (m = De(Mn(g.vmkWrapMeta)), eh(m, !1, { minCopies: 1, maxCopies: 2 }), m.copies.some((v) => {
        const x = Qp(v);
        return x !== null && x.credential_id === i.factor.credentialId;
      }) && M("invalid replace rotation sample or root transition")) : M("invalid replace rotation sample or root transition"), (m.rp_id && m.rp_id !== t.hostname || m.root_meta && !f.root_meta || re(h.record_meta) !== re(g.recordMetadata)) && M("invalid replace rotation sample or root transition");
    } else {
      const m = Da(g.vmkWrapMeta, !1, { minCopies: 1, maxCopies: a === void 0 ? 1 : 2 });
      a === "add" ? (w !== i.oldRootSha256 || m.copies.length !== 1 || m.rp_id && m.rp_id !== t.hostname || m.root_meta && !f.root_meta || m.copies[0].credential_id !== f.copies[0].credential_id || m.copies[0].credential_id === i.factor.credentialId || re(h.record_meta) !== re(g.recordMetadata)) && M("invalid add rotation sample or root transition") : (w !== i.oldRootSha256 || m.rp_id && m.rp_id !== t.hostname || m.root_meta && !f.root_meta || m.copies[0].credential_id === i.factor.credentialId || re(h.record_meta) !== re(g.recordMetadata)) && M("invalid rotation sample or root transition");
    }
    return { context: i, stagedNewWrapMeta: s, sampleRecord: p, ...o !== void 0 ? { uiContext: o } : {} };
  });
}
function Qk(e) {
  return xr(() => {
    const t = tt(e, ["rotationId", "records"], ["sampleRecord", "vaultUserHandle"]), n = ae(t.rotationId, 128, Li), r = yl(fi(t.records, jk)), i = t.sampleRecord === void 0 || t.sampleRecord === null ? t.sampleRecord : UO(t.sampleRecord), o = t.vaultUserHandle !== void 0 ? ae(t.vaultUserHandle, 256) : void 0;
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
    const r = fi(e, Kt * 4);
    tt(r, ["type", "id", "rawId", "response"]);
    const i = tt(r.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"]), o = Mn(new TextDecoder("utf-8", { fatal: !0 }).decode(Me(i.clientDataJSON, 1, Kt))), a = t.purpose === Kd ? Zk(t) : Yk(t), s = Me(i.authenticatorData, 37, Kt);
    return (r.type !== "public-key" || r.rawId !== n || r.id !== Xw(Me(n, 1, 1023)) || o.type !== "webauthn.get" || o.origin !== t.origin || o.challenge !== Xw(a) || (s[32] & 5) !== 5 || !te(s.subarray(0, 32), se(qn.encode(t.rpId)))) && M("rotation assertion binding mismatch"), Me(i.signature, 1, Kt), i.userHandle !== null && Me(i.userHandle, 1, 64), r;
  } catch {
    throw new y("authorization_result_invalid", "invalid passkey rotation assertion");
  }
}
async function nx(e, t, n) {
  const r = e.daemonSignature;
  try {
    const i = await Wn(t, n);
    if (!i && !r) return null;
    if (i && r && jb({
      rootMetadata: $O(i),
      keyId: r.keyId,
      signature: r.value,
      message: EO + th(e)
    })) return i;
  } catch {
  }
  throw new y("context_signature_invalid", "rotation daemon signature is invalid");
}
let ke = null, Qo = 0;
function LO() {
  return Qo;
}
function $s(e) {
  const t = e.pendingCandidate;
  t && (e.pendingCandidate = null, t.prfOutput.fill(0), t.prfSalt.fill(0));
}
function Fa(e, t) {
  e.madePasskey = !0;
  try {
    const n = j(t);
    if (n.length === 0 || e.rejectedCredentialIds.some((r) => te(r, n))) return;
    e.rejectedCredentialIds.push(n);
  } catch {
  }
}
function Jt(e, t, n = "authorization_cancelled") {
  const r = e.madePasskey || e.rejectedCredentialIds.length > 0 || e.pendingCandidate !== null;
  ke === e && (ke = null), clearTimeout(e.timer), e.activeCreateAttemptId = null, $s(e), e.oldVmk?.fill(0), e.oldVmk = null, e.authorizingPrfOutput?.fill(0), e.authorizingPrfOutput = null, e.oldPrfSalt?.fill(0), e.oldPrfSalt = null;
  for (const i of e.rejectedCredentialIds) i.fill(0);
  e.rejectedCredentialIds = [], e.controller.abort(
    n === "passkey_rotate_expired" ? new y("passkey_rotate_expired", t, !0, void 0, { madePasskey: r }) : new y(n, t, !0)
  );
}
function oh(e = "passkey rotation cancelled") {
  ++Qo, ke && Jt(ke, e);
}
rl(() => oh("vault lifecycle reset"));
function Oo() {
  return ke !== null;
}
function st(e, t = Date.now()) {
  if (ke !== e || e.controller.signal.aborted)
    throw new y("authorization_cancelled", "passkey rotation cancelled", !0);
  if (!Number.isFinite(t) || t >= e.expiresAtMs)
    throw Jt(e, "passkey rotation expired"), new y("context_expired", "passkey rotation expired", !0);
}
function ah(e, t, n = Date.now()) {
  if (st(e, n), e.phase !== "creating" || e.activeCreateAttemptId !== t)
    throw new y("authorization_cancelled", "passkey creation attempt was superseded", !0);
}
function Qi(e, t) {
  const n = ke;
  if (!n || n.rotationId !== e || n.phase !== "authorized")
    throw new y("rotation_session_invalid", "no matching authorized rotation", !0);
  return st(n, t), n;
}
function sh(e) {
  return Qi(e).controller.signal;
}
function cu(e, t = Date.now()) {
  const n = Qi(e, t), r = (n.mode === "add" || n.mode === "replace" && n.oldCopyCount === 2) && n.oldPrfSalt ? J(n.oldPrfSalt) : void 0;
  return {
    ...n.mode !== void 0 ? { mode: n.mode } : {},
    oldCopyCount: n.oldCopyCount,
    existingProviderId: n.existingProviderId,
    vaultHost: n.vaultHost,
    expiresAtMs: n.expiresAtMs,
    ...r !== void 0 ? { prfSalt: r } : {},
    retriesRemaining: Math.max(0, wr - n.createAttemptCount),
    rejectedCredentialIds: n.rejectedCredentialIds.map((i) => new Uint8Array(i))
  };
}
function kc(e) {
  return !ke || ke.rotationId !== e ? !1 : ke.madePasskey || ke.rejectedCredentialIds.length > 0 || ke.pendingCandidate !== null;
}
function zO(e) {
  !ke || ke.rotationId !== e || (ke.madePasskey = !0);
}
function Ni(e, t) {
  const n = xr(() => Yp(t)), r = e.oldVaultUserHandle;
  let i;
  if (r)
    try {
      i = j(r);
    } catch {
    }
  if (r && (r === t || te(qn.encode(r), n)) || i && te(i, n) || e.oldUserId && te(j(e.oldUserId), n))
    throw new y("rotation_user_handle_reused", "replacement requires a distinct user handle");
}
function NO(e) {
  const t = ae(e, 1368, /^[A-Za-z0-9+/_-]+={0,2}$/);
  /[+/]/.test(t) && /[-_]/.test(t) && M("mixed excludeCredentials id alphabets");
  const n = j(t), r = t.replace(/-/g, "+").replace(/_/g, "/"), i = J(n);
  return (!n.length || n.length > 1023 || r !== i && r !== i.replace(/=+$/, "")) && M("invalid excludeCredentials id encoding"), n;
}
function Nc(e, t) {
  const n = Qi(e.rotationId, t);
  n.mode === void 0 && (e.records !== void 0 || e.existingProviderId !== void 0) && M("legacy rotation does not accept records or existingProviderId"), n.mode !== "replace" && e.records !== void 0 && M("records are only accepted in replace mode"), n.existingProviderId !== null && e.existingProviderId !== void 0 && e.existingProviderId !== n.existingProviderId && M("existingProviderId mismatch between authorize and create"), (n.mode === "add" || n.mode === "replace" && n.oldCopyCount === 2) && n.oldVaultUserHandle || Ni(n, e.vaultUserHandle);
  const i = e.authzRegistrationOptions, o = Object.hasOwn(i, "webauthn") ? zi(i.webauthn) : i;
  if (Ni(n, ae(zi(o.user).id, 88)), n.mode === "add" || n.mode === "replace" && n.oldCopyCount === 2) {
    const a = o.excludeCredentials;
    (!Array.isArray(a) || a.length !== 1) && M("excludeCredentials must contain strictly the single surviving/existing credential");
    const s = zi(a[0]);
    s.type !== "public-key" && M("excludeCredentials entry must have type public-key");
    const c = xr(() => NO(s.id)), d = j(n.oldCredentialId);
    te(c, d) || M("excludeCredentials id must match the surviving/existing credential");
  } else if (n.mode === "replace" && n.oldCopyCount === 1) {
    const a = o.excludeCredentials;
    a !== void 0 && (!Array.isArray(a) || a.length !== 0) && M("1-key replace must not exclude existing credentials");
  }
}
function Jw(e, t = Date.now()) {
  if (ke && ke.rotationId === e.rotationId && ke.phase === "creating")
    throw new Co();
  const n = Qi(e.rotationId, t);
  if (n.pendingCandidate && (Fa(n, n.pendingCandidate.credentialId), $s(n)), Nc(e, t), n.createAttemptCount >= wr)
    throw Jt(n, "passkey rotation max retries reached", "passkey_rotate_expired"), new y("passkey_rotate_retries_exhausted", "maximum passkey creation attempts reached");
  return n.phase = "creating", n.createAttemptCount += 1, n.lastAttemptId += 1, n.activeCreateAttemptId = n.lastAttemptId, {
    attemptId: n.lastAttemptId,
    retriesRemaining: wr - n.createAttemptCount,
    rejectedCredentialIds: n.rejectedCredentialIds.map((r) => new Uint8Array(r))
  };
}
function MO(e) {
  const t = e.now ?? Date.now(), n = ke;
  if (!n || n.rotationId !== e.rotationId || n.phase !== "creating" || n.activeCreateAttemptId !== e.attemptId)
    throw new y("rotation_session_invalid", "no matching in-progress rotation create attempt", !0);
  st(n, t), e.code !== "passkey_same_store_blocked" && e.rejectedCredentialId && Fa(n, e.rejectedCredentialId);
  const r = n.madePasskey || n.rejectedCredentialIds.length > 0 || n.pendingCandidate !== null, i = Math.max(0, wr - n.createAttemptCount);
  return To(e.code) && i > 0 ? (n.phase = "authorized", n.activeCreateAttemptId = null, {
    keptAlive: !0,
    attemptId: e.attemptId,
    retriesRemaining: i,
    rejectedCredentialIds: n.rejectedCredentialIds.map((o) => new Uint8Array(o)),
    restartRequired: !1,
    madePasskey: r
  }) : (Jt(
    n,
    To(e.code) ? "passkey creation retry limit reached" : "passkey rotation create failed",
    To(e.code) ? "passkey_rotate_expired" : "authorization_cancelled"
  ), {
    keptAlive: !1,
    attemptId: e.attemptId,
    retriesRemaining: 0,
    rejectedCredentialIds: [],
    restartRequired: !1,
    madePasskey: r
  });
}
function rx(e, t = Date.now()) {
  const n = ke;
  !n || n.rotationId !== e || ($s(n), n.lastAttemptId += 1, n.activeCreateAttemptId = null, n.phase === "creating" && (st(n, t), n.phase = "authorized"));
}
async function DO(e) {
  if (e.expectedGeneration !== void 0 && e.expectedGeneration !== Qo)
    throw new y("authorization_cancelled", "passkey rotation cancelled", !0);
  const t = e.now ?? Date.now(), { context: n, wrapMeta: r, existingProviderId: i } = rh(
    {
      context: e.context,
      wrapMeta: e.wrapMeta,
      ...e.existingProviderId !== void 0 ? { existingProviderId: e.existingProviderId } : {}
    },
    ex(e.context),
    t
  ), o = De(Mn(r)), a = o.copies.length;
  let s, c = 0, d, l;
  if (n.mode === "replace" && a === 2) {
    const m = n.factors[0].credentialId, v = qk(r, m);
    s = v.meta, c = v.authorizingCopyIndex, d = v.authorizingCopy, l = v.discardedTargetCredentialId;
  } else
    s = o, d = Jp(s.copies[0]).copy;
  const u = d.credential_id, f = tx(e.assertion, n, u), p = n.mode === "add" || n.mode === "replace" && a === 2, h = {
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
    oldPrfSalt: p ? j(d.prf_salt) : null,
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
    expiresAtMs: Math.min(t + Mk, Date.parse(n.expiresAt))
  }, g = new Uint8Array(e.prfOutput), w = ke;
  ++Qo, ke = h, w && Jt(w, "rotation superseded");
  try {
    st(h, e.now), h.timer = setTimeout(
      () => Jt(h, "passkey rotation expired", "passkey_rotate_expired"),
      h.expiresAtMs - (e.now ?? Date.now())
    );
    let m;
    if (a === 2) {
      const v = await Xf(r, {
        kind: "passkey",
        prfOutput: g,
        prfSalt: e.prfSalt,
        ...ji(f)
      }), x = Qp(o.copies[v.copyIndex]);
      if ((!x || x.credential_id !== u) && (v.vmk.fill(0), M("authenticated passkey copy does not match authorizing factor")), h.authorizingCopyIndex = v.copyIndex, h.authorizingCopy = { ...x }, h.authorizingCopyNonce = x.nonce, p && (h.oldPrfSalt?.fill(0), h.oldPrfSalt = j(x.prf_salt)), n.mode === "replace") {
        const b = Wk(o.copies[1 - v.copyIndex]);
        h.discardedTargetCredentialId = b && !Wi(b, u) ? b : void 0;
      }
      m = v.vmk;
    } else
      m = await $n(r, {
        kind: "passkey",
        prfOutput: g,
        prfSalt: e.prfSalt,
        ...ji(f)
      });
    return h.oldVmk = m, st(h, e.now), h.existingRootMeta = await nx(n, r, m), st(h, e.now), h.phase = "authorized", { rotationId: n.rotationId, challengeId: n.challengeId, assertion: f };
  } catch (m) {
    throw Jt(h, "rotation authorization failed"), m;
  } finally {
    g.fill(0);
  }
}
async function ix(e, t, n, r, i, o) {
  if (r.protectedCount === 0)
    return e.length !== 0 && M("records must be empty when protectedCount is 0"), { rewrappedRecords: [], rewrappedDigest: Dk };
  e.length < r.protectedCount && M("rotation records count is smaller than protectedCount");
  const a = [];
  for (const d of e) {
    const l = Hd(d.name, d.field), u = xn(l, d.record_meta ?? void 0), f = await rE(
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
  const s = Gk(a), c = KO(s);
  return { rewrappedRecords: s, rewrappedDigest: c };
}
function FO(e, t) {
  const n = "credential" in e && e.credential ? e.credential : e;
  if (typeof n.rawId != "string" || !Wi(n.rawId, t))
    throw new y("authorization_result_invalid", "registration rawId does not match created credentialId");
  return xO(e);
}
async function ox(e) {
  const { session: t, attemptId: n, rotationId: r, serverNonce: i, vaultUserHandle: o, rpId: a, credentialId: s, prfOutput: c, prfSalt: d, provider: l, now: u } = e, f = () => ah(t, n, u), p = t.oldVmk;
  let h, g, w;
  try {
    if (t.mode === "add") {
      if (e.records !== void 0 && M("add mode does not accept records"), (!t.oldPrfSalt || !t.authorizingPrfOutput || t.oldCopyCount !== 1) && M("add session state is incomplete"), (d.length !== 32 || !te(d, t.oldPrfSalt)) && M("add passkey must use the existing shared prf_salt"), te(c, t.authorizingPrfOutput))
        throw new y("passkey_same_store", "second passkey returned identical PRF output");
      const B = { ...t.authorizingCopy }, N = j(B.nonce), F = await Ba(
        p,
        { kind: "passkey", prfOutput: c, prfSalt: t.oldPrfSalt, credentialId: s },
        { forbiddenNonces: [N] }
      );
      f();
      const T = JSON.stringify({ v: 1, copies: [B, F] }), I = t.oldVaultUserHandle ?? o;
      t.oldVaultUserHandle || Ni(t, I);
      let _ = ns(T, { rpId: a, vaultUserHandle: I });
      if (t.existingRootMeta) {
        const C = await No(p, t.existingRootMeta, _, {
          forbiddenNonces: t.oldRootMetaNonce ? [j(t.oldRootMetaNonce)] : void 0
        });
        f(), _ = Mo(_, C);
        const R = await Wn(_, p);
        f(), re(R) !== re(t.existingRootMeta) && M("add metadata did not authenticate");
      }
      h = await $n(_, {
        kind: "passkey",
        prfOutput: t.authorizingPrfOutput,
        prfSalt: t.oldPrfSalt,
        credentialId: B.credential_id
      }), f(), te(h, p) || M("existing copy VMK self-test failed"), h.fill(0), h = void 0, g = await $n(_, {
        kind: "passkey",
        prfOutput: c,
        prfSalt: t.oldPrfSalt,
        credentialId: s
      }), f(), te(g, p) || M("new copy VMK self-test failed"), g.fill(0), g = void 0, yn(_) === yn(t.oldWrapMeta) && M("add rotation did not produce a new root");
      const A = await Ud(p, { rotationId: r, serverNonce: i, newWrapMeta: _, mode: "add" });
      return f(), {
        rotationId: r,
        newWrapMeta: _,
        tag1: A,
        provider: l
      };
    }
    const m = e.records !== void 0 ? yl(e.records) : [];
    w = ts(), te(w, p) && (w.fill(0), w = ts()), te(w, p) && M("fresh VMK collided with old VMK");
    const v = t.oldCopyCount === 2;
    let x, b;
    if (v) {
      if ((!t.oldPrfSalt || !t.authorizingPrfOutput) && M("2-key replace session state is incomplete"), (d.length !== 32 || !te(d, t.oldPrfSalt)) && M("2-key replace must keep the existing shared prf_salt"), te(c, t.authorizingPrfOutput))
        throw new y("passkey_same_store", "replacement passkey returned identical PRF output to surviving passkey");
      const B = j(t.authorizingCopyNonce), N = await Ba(
        w,
        {
          kind: "passkey",
          prfOutput: t.authorizingPrfOutput,
          prfSalt: t.oldPrfSalt,
          credentialId: t.oldCredentialId
        },
        { forbiddenNonces: [B] }
      );
      f();
      const F = j(N.nonce);
      te(F, B) && M("surviving copy nonce did not change during VMK renewal");
      const T = await Ba(
        w,
        { kind: "passkey", prfOutput: c, prfSalt: t.oldPrfSalt, credentialId: s },
        { forbiddenNonces: [B, F] }
      );
      f(), x = JSON.stringify({ v: 1, copies: [N, T] }), b = t.oldVaultUserHandle ?? o, t.oldVaultUserHandle || Ni(t, b);
    } else {
      Ni(t, o);
      const B = j(t.authorizingCopy.prf_salt);
      (d.length !== 32 || te(d, B)) && M("1-key replace requires a fresh 32-byte prf_salt"), x = await Yf(w, [{ kind: "passkey", prfOutput: c, prfSalt: d, credentialId: s }]), f(), b = o;
    }
    let k = ns(x, { rpId: a, vaultUserHandle: b });
    if (t.existingRootMeta) {
      const B = await No(w, t.existingRootMeta, k, {
        forbiddenNonces: t.oldRootMetaNonce ? [j(t.oldRootMetaNonce)] : void 0
      });
      f(), k = Mo(k, B);
      const N = await Wn(k, w);
      f(), re(N) !== re(t.existingRootMeta) && M("replacement metadata did not authenticate");
    }
    v && (h = await $n(k, {
      kind: "passkey",
      prfOutput: t.authorizingPrfOutput,
      prfSalt: t.oldPrfSalt,
      credentialId: t.oldCredentialId
    }), f(), te(h, w) || M("surviving copy VMK_new self-test failed"), h.fill(0), h = void 0), g = await $n(k, {
      kind: "passkey",
      prfOutput: c,
      prfSalt: v ? t.oldPrfSalt : d,
      credentialId: s
    }), f(), te(g, w) || M("new copy VMK_new self-test failed"), g.fill(0), g = void 0, yn(k) === yn(t.oldWrapMeta) && M("replace rotation did not produce a new root");
    const { rewrappedRecords: K, rewrappedDigest: U } = await ix(
      m,
      p,
      w,
      t,
      u,
      f
    ), L = await Ud(w, {
      rotationId: r,
      serverNonce: i,
      newWrapMeta: k,
      mode: "replace",
      rewrappedDigest: U
    });
    return f(), {
      rotationId: r,
      newWrapMeta: k,
      rewrappedRecords: K,
      rewrappedDigest: U,
      tag1: L,
      provider: l
    };
  } finally {
    w?.fill(0), h?.fill(0), g?.fill(0);
  }
}
async function Qw(e) {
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
        throw new Co();
      const k = Qi(t, s);
      if (k.pendingCandidate && (Fa(k, k.pendingCandidate.credentialId), $s(k)), k.createAttemptCount >= wr)
        throw Jt(k, "passkey rotation max retries reached"), new y("passkey_rotate_retries_exhausted", "maximum passkey creation attempts reached");
      k.phase = "creating", k.createAttemptCount += 1, k.lastAttemptId += 1, k.activeCreateAttemptId = k.lastAttemptId, d = k, l = k.lastAttemptId;
    }
    const h = () => ah(d, l, s), g = d.oldVmk;
    ae(n, 128, Li);
    const w = e.createdCredential.credentialId;
    xr(() => Me(w, 1, 1023)), i !== d.rpId && M("replacement RP mismatch"), (Wi(d.oldCredentialId, w) || d.discardedTargetCredentialId !== void 0 && Wi(d.discardedTargetCredentialId, w)) && M("replacement credential matches an existing credential"), d.existingProviderId !== null && e.existingProviderId !== void 0 && e.existingProviderId !== d.existingProviderId && M("existingProviderId mismatch between authorize and create");
    const m = e.existingProviderId ?? d.existingProviderId;
    if (d.mode === void 0) {
      (e.records !== void 0 || e.existingProviderId !== void 0) && M("legacy rotation does not accept records or existingProviderId"), Ni(d, r);
      const k = d.existingRootMeta, K = { kind: "passkey", prfOutput: o, prfSalt: a, credentialId: w }, U = await Yf(g, [K]);
      h();
      let L = ns(U, { rpId: i, vaultUserHandle: r });
      if (k) {
        const N = await No(g, k, L, {
          forbiddenNonces: d.oldRootMetaNonce ? [j(d.oldRootMetaNonce)] : void 0
        });
        h(), L = Mo(L, N);
        const F = await Wn(L, g);
        h(), re(F) !== re(k) && M("replacement metadata did not authenticate");
      }
      p = await $n(L, K), h(), te(p, g) || M("replacement VMK did not authenticate"), p.fill(0), p = void 0;
      const B = await Ud(g, { rotationId: t, serverNonce: n, newWrapMeta: L });
      return h(), { rotationId: t, newWrapMeta: L, tag1: B };
    }
    if (!e.createdRegistration)
      throw new y("authorization_result_invalid", "createdRegistration is required for explicit passkey rotation");
    const v = d.mode === "add" || d.mode === "replace" && d.oldCopyCount === 2;
    d.mode === "add" ? (e.records !== void 0 && M("add mode does not accept records"), (!d.oldPrfSalt || !d.authorizingPrfOutput || d.oldCopyCount !== 1) && M("add session state is incomplete"), (a.length !== 32 || !te(a, d.oldPrfSalt)) && M("add passkey must use the existing shared prf_salt")) : v && ((!d.oldPrfSalt || !d.authorizingPrfOutput) && M("2-key replace session state is incomplete"), (a.length !== 32 || !te(a, d.oldPrfSalt)) && M("2-key replace must keep the existing shared prf_salt"));
    const x = FO(e.createdRegistration, w);
    let b = x;
    if (v) {
      if (te(o, d.authorizingPrfOutput))
        throw Fa(d, w), d.createAttemptCount < wr && (d.phase = "authorized", d.activeCreateAttemptId = null, u = !0), new y("passkey_same_store", "second passkey returned identical PRF output");
      try {
        b = SO(m, x, {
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
          ...e.records !== void 0 ? { records: yl(e.records) } : {},
          provider: x
        }, d.phase = "authorized", d.activeCreateAttemptId = null, u = !0, f = !0, new Fk(l)) : (k instanceof y && (k.code === "passkey_same_store_apple" || k.code === "passkey_same_store") && (Fa(d, w), d.createAttemptCount < wr && (d.phase = "authorized", d.activeCreateAttemptId = null, u = !0)), k);
      }
    }
    return await ox({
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
    d !== null && d.activeCreateAttemptId === l && !u ? Jt(d, "rotation creation finished") : d === null && c && !u && Jt(c, "rotation creation finished"), p?.fill(0), f || o.fill(0);
  }
}
async function jO(e) {
  const t = e.now ?? Date.now();
  if (ke && ke.rotationId === e.rotationId && ke.phase === "creating")
    throw new Co();
  const n = Qi(e.rotationId, t), r = n.pendingCandidate;
  if (!r || r.attemptId !== e.attemptId)
    return null;
  n.pendingCandidate = null, n.phase = "creating", n.lastAttemptId += 1;
  const i = n.lastAttemptId;
  n.activeCreateAttemptId = i;
  try {
    return ah(n, i, t), (Wi(n.oldCredentialId, r.credentialId) || n.discardedTargetCredentialId !== void 0 && Wi(n.discardedTargetCredentialId, r.credentialId)) && M("replacement credential matches an existing credential"), {
      ...await ox({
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
    r.prfOutput.fill(0), r.prfSalt.fill(0), n.activeCreateAttemptId === i && Jt(n, "legacy apple confirmation finished");
  }
}
async function VO(e) {
  const t = ke?.phase === "authorized" ? ke : null;
  let n, r, i;
  try {
    const o = Qk({
      rotationId: e.rotationId,
      records: e.records,
      ...e.sampleRecord !== void 0 ? { sampleRecord: e.sampleRecord } : {},
      ...e.vaultUserHandle !== void 0 ? { vaultUserHandle: e.vaultUserHandle } : {}
    }), a = Qi(o.rotationId, e.now);
    if ($s(a), a.mode !== "replace" || a.oldCopyCount !== 2 || !a.authorizingPrfOutput || !a.oldPrfSalt)
      throw new y("rotation_session_invalid", "revoke requires an authorized 2-key replace session");
    a.phase = "revoking";
    const s = a.oldVmk;
    a.protectedCount === 0 ? o.sampleRecord !== void 0 && o.sampleRecord !== null && M("sampleRecord must be null when protectedCount is 0") : o.sampleRecord || M("sampleRecord is required for revoke self-test when protectedCount > 0"), n = ts(), te(n, s) && (n.fill(0), n = ts()), te(n, s) && M("fresh VMK collided with old VMK");
    const c = j(a.authorizingCopyNonce), d = await Ba(
      n,
      {
        kind: "passkey",
        prfOutput: a.authorizingPrfOutput,
        prfSalt: a.oldPrfSalt,
        credentialId: a.oldCredentialId
      },
      { forbiddenNonces: [c] }
    );
    st(a, e.now), te(j(d.nonce), c) && M("surviving copy nonce did not change during revoke VMK renewal");
    const l = JSON.stringify({ v: 1, copies: [d] }), u = a.oldVaultUserHandle ?? o.vaultUserHandle;
    let f = u ? ns(l, { rpId: a.rpId, vaultUserHandle: u }) : JSON.stringify({ ...De(l), rp_id: a.rpId });
    const p = a.oldRootMetaNonce ? j(a.oldRootMetaNonce) : void 0;
    let h, g;
    if (a.existingRootMeta) {
      h = await No(n, a.existingRootMeta, f, {
        forbiddenNonces: p ? [p] : void 0
      }), st(a, e.now), f = Mo(f, h);
      const x = await Wn(f, n);
      st(a, e.now), re(x) !== re(a.existingRootMeta) && M("revoke metadata did not authenticate");
      const b = {
        v: 1,
        copies: [{ ...a.authorizingCopy }],
        ...a.oldRpId !== void 0 ? { rp_id: a.oldRpId } : {},
        ...a.oldVaultUserHandle !== void 0 ? { vault_user_handle: a.oldVaultUserHandle } : {}
      }, k = [
        ...p ? [p] : [],
        j(h.nonce),
        ...o.records.map((L) => j(L.dek_nonce))
      ];
      g = await No(s, a.existingRootMeta, b, {
        forbiddenNonces: k
      }), st(a, e.now);
      const K = Mo(JSON.stringify(b), g);
      r = await $n(K, {
        kind: "passkey",
        prfOutput: a.authorizingPrfOutput,
        prfSalt: a.oldPrfSalt,
        credentialId: a.oldCredentialId
      }), st(a, e.now), te(r, s) || M("revoke rollback survivor copy did not unwrap old VMK");
      const U = await Wn(K, r);
      r.fill(0), r = void 0, st(a, e.now), re(U) !== re(a.existingRootMeta) && M("revoke rollback metadata did not authenticate");
    }
    r = await $n(f, {
      kind: "passkey",
      prfOutput: a.authorizingPrfOutput,
      prfSalt: a.oldPrfSalt,
      credentialId: a.oldCredentialId
    }), st(a, e.now), te(r, n) || M("surviving copy revoke VMK_new self-test failed"), r.fill(0), r = void 0, yn(f) === yn(a.oldWrapMeta) && M("revoke did not produce a new root");
    const { rewrappedRecords: w, rewrappedDigest: m } = await ix(
      o.records,
      s,
      n,
      a,
      e.now
    );
    if (a.protectedCount > 0 && o.sampleRecord) {
      const x = o.sampleRecord, b = Ct(x);
      yn(b.vmkWrapMeta) !== yn(a.oldWrapMeta) && M("revoke sampleRecord does not match old root");
      let k;
      x.record_key !== void 0 ? k = o.records.find((L) => L.record_key === x.record_key) : k = o.records.find(
        (L) => Hd(L.name, L.field) === x.name && L.dek_nonce === b.sealed.dek_nonce && L.wrapped_dek === b.sealed.wrapped_dek
      ), k || M("revoke sampleRecord does not match any rewrapped record"), (k.dek_nonce !== b.sealed.dek_nonce || k.wrapped_dek !== b.sealed.wrapped_dek || Hd(k.name, k.field) !== x.name) && M("revoke sampleRecord metadata mismatch");
      const K = w.find((L) => L.record_key === k.record_key);
      K || M("revoke rewrapped record missing for sampleRecord");
      const U = xn(x.name, b.recordMetadata);
      i = await Zt(
        {
          ciphertext: x.ciphertext,
          nonce: x.nonce,
          dek_nonce: K.dek_nonce,
          wrapped_dek: K.wrapped_dek
        },
        n,
        U
      ), st(a, e.now), i.fill(0), i = void 0;
    }
    const { rollbackClearCommitment: v } = await tE(n, f);
    return st(a, e.now), {
      rotation_id: a.rotationId,
      new_wrap_meta: f,
      rewrapped_records: w,
      rewrapped_digest: m,
      rollback_clear_commitment: v,
      ...g ? { rollback_root_meta: g } : {}
    };
  } finally {
    t && Jt(t, "rotation revoke finished"), i?.fill(0), r?.fill(0), n?.fill(0);
  }
}
async function WO(e) {
  if (Oo())
    throw new y("rotation_fresh_sandbox_required", "verify in a fresh sandbox");
  const t = Qo, { context: n, stagedNewWrapMeta: r, sampleRecord: i } = ih({
    context: e.context,
    stagedNewWrapMeta: e.stagedNewWrapMeta,
    sampleRecord: e.sampleRecord
  }, ex(e.context), e.now), o = tx(e.assertion, n, n.factor.credentialId), a = () => {
    if (t !== Qo) throw new y("authorization_cancelled", "rotation verification cancelled", !0);
    nh(Date.parse(n.expiresAt), e.now);
  }, s = new Uint8Array(e.prfOutput);
  let c, d;
  try {
    if (c = await $n(r, { kind: "passkey", prfOutput: s, prfSalt: e.prfSalt, ...ji(o) }), a(), await nx(n, r, c), a(), i !== null) {
      const w = Ct(i), m = xn(i.name, w.recordMetadata);
      if (n.mode === "replace") {
        d = await Zt(w.sealed, c, m);
        try {
          a();
        } finally {
          d.fill(0), d = void 0;
        }
      } else {
        const v = await ep(w.sealed, c, m);
        try {
          a();
        } finally {
          v.fill(0);
        }
      }
    }
    const { rotationId: l, challengeId: u, serverNonce: f, mode: p, rewrappedDigest: h } = n, g = await Ud(c, {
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
function Mc(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new y("invalid_payload", "reveal material must be an object");
  return e;
}
function xc(e) {
  if (typeof e != "string" || e.length === 0) throw new y("invalid_payload", "reveal material requires nonempty strings");
  return e;
}
function Ld(e) {
  return e && typeof e == "object" && (Object.values(e).forEach(Ld), Object.freeze(e)), e;
}
function qO(e) {
  const t = { ciphertext: e.ciphertext, nonce: e.nonce, wrap_meta: e.wrap_meta };
  return nn(t), G(se(new TextEncoder().encode(re(t))));
}
function ax(e) {
  bp({ context: e.context, expectedPurpose: "reveal", secret: { name: e.material.name, kind: "static" } });
  const t = e.context.release, n = t?.envelopeHash;
  if (!t || t.name !== e.material.name || !n || typeof n != "object" || Array.isArray(n))
    throw new y("invalid_reveal_binding", "reveal approval does not bind this envelope");
  const r = n;
  if (Object.keys(r).length !== 2 || r.alg !== "sha256" || typeof r.digest != "string" || !/^[0-9a-f]{64}$/.test(r.digest) || r.digest !== qO(e.material.envelope))
    throw new y("invalid_reveal_binding", "reveal approval does not bind this envelope");
}
const GO = /* @__PURE__ */ new Set(["material", "context", "fieldType"]), ZO = /* @__PURE__ */ new Set(["name", "envelope", "kind"]), YO = /* @__PURE__ */ new Set(["ciphertext", "nonce", "wrap_meta"]);
function du(e, t, n) {
  for (const r of Object.keys(e))
    if (!t.has(r)) throw new y("invalid_payload", `${n} has unknown fields`);
}
function XO(e) {
  nn(e);
  const t = Mc(structuredClone(e));
  du(t, GO, "reveal request");
  const n = Mc(t.material);
  if (du(n, ZO, "reveal material"), n.kind !== void 0 && n.kind !== null && n.kind !== "static")
    throw new y("invalid_payload", "reveal material kind must be static");
  const r = Mc(n.envelope);
  du(r, YO, "reveal envelope");
  let i;
  if (t.fieldType !== void 0) {
    if (t.fieldType !== "secret" && t.fieldType !== "totp")
      throw new y("invalid_payload", "reveal fieldType must be secret or totp");
    i = t.fieldType;
  }
  const o = Ld({
    material: { name: xc(n.name), envelope: {
      ciphertext: xc(r.ciphertext),
      nonce: xc(r.nonce),
      wrap_meta: xc(r.wrap_meta)
    } },
    context: mp(t.context),
    ...i !== void 0 ? { fieldType: i } : {}
  });
  return ax(o), o;
}
const df = 128, JO = /^[A-Za-z_][A-Za-z0-9_]*$/, sx = /^[a-z][a-z0-9_]{0,63}$/;
function QO(e) {
  const t = e.indexOf("."), n = t < 0 ? e : e.slice(0, t), r = t < 0 ? null : e.slice(t + 1);
  if (!JO.test(n) || r !== null && !sx.test(r))
    throw new y("invalid_payload", "reveal record name is invalid");
  return { secret: n, field: r };
}
function eR(e) {
  nn(e);
  const t = Mc(e), n = !Object.hasOwn(t, "items");
  if (!n) {
    for (const c of Object.keys(t))
      if (c !== "items" && c !== "defaultFieldLabel") throw new y("invalid_payload", "reveal request has unknown fields");
  }
  const r = n ? [t] : t.items;
  if (!Array.isArray(r) || r.length < 1 || r.length > df)
    throw new y("invalid_payload", `reveal items must hold 1 to ${df} fields`);
  const i = n ? void 0 : t.defaultFieldLabel;
  if (i !== void 0 && (typeof i != "string" || !sx.test(i)))
    throw new y("invalid_payload", "reveal defaultFieldLabel is invalid");
  const o = /* @__PURE__ */ new Set();
  let a;
  const s = r.map((c) => {
    const d = XO(c), l = QO(d.material.name);
    if (a !== void 0 && l.secret !== a) throw new y("invalid_payload", "reveal items must belong to one secret");
    if (o.has(d.material.name)) throw new y("invalid_payload", "reveal items must be distinct fields");
    return a = l.secret, o.add(d.material.name), Ld({ ...d, field: l.field });
  });
  return Ld({ secret: a, items: s, ...i !== void 0 ? { defaultFieldLabel: i } : {} });
}
const eg = 30, tg = 6, ng = 300, tR = 512, nR = 4096;
function rR(e) {
  const t = e.trim().toUpperCase();
  if (t === "SHA1" || t === "SHA-1") return "SHA-1";
  if (t === "SHA256" || t === "SHA-256") return "SHA-256";
  if (t === "SHA512" || t === "SHA-512") return "SHA-512";
  throw new Error("unsupported TOTP algorithm");
}
function iR(e) {
  return e >= 65 && e <= 90 ? e - 65 : e >= 97 && e <= 122 ? e - 97 : e >= 50 && e <= 55 ? e - 50 + 26 : -1;
}
function rg(e) {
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
      const u = iR(l);
      if (u < 0) throw new Error("invalid Base32 character in TOTP secret");
      t.push(u);
    }
    if (t.length === 0) throw new Error("TOTP Base32 secret is empty");
    const r = t.length % 8;
    if (r === 1 || r === 3 || r === 6) throw new Error("invalid Base32 length");
    const i = Math.floor(t.length * 5 / 8);
    if (i === 0) throw new Error("TOTP Base32 secret decoded to zero bytes");
    if (i > tR) throw new Error("TOTP secret exceeds maximum length");
    const o = new Uint8Array(i);
    let a = 0, s = 0, c = 0;
    for (let d = 0; d < t.length; d += 1)
      s = s << 5 | t[d], c += 5, c >= 8 && (c -= 8, o[a++] = s >>> c & 255);
    return o.subarray(0, a);
  } finally {
    t.fill(0);
  }
}
function oR(e) {
  if (e.length > nR) throw new Error("TOTP seed input exceeds maximum length");
  const t = e.trim();
  if (!t) throw new Error("TOTP seed input is empty");
  if (t.slice(0, 10).toLowerCase() === "otpauth://") {
    const n = t.slice(10), r = n.indexOf("?");
    if (r < 0) throw new Error("otpauth URI is missing query parameters");
    if (n.slice(0, r).split("/")[0]?.toLowerCase() !== "totp") throw new Error("only otpauth://totp URIs are supported");
    const o = n.indexOf("#", r + 1), a = o >= 0 ? n.slice(r + 1, o) : n.slice(r + 1), s = new URLSearchParams(a), c = s.get("secret");
    if (!c) throw new Error("otpauth URI is missing secret parameter");
    const d = s.get("algorithm"), l = d && d.trim() ? rR(d) : "SHA-1", u = s.get("digits");
    let f = tg;
    if (u !== null && u.trim() !== "") {
      const g = Number(u.trim());
      if (g !== 6 && g !== 8) throw new Error("TOTP digits must be 6 or 8");
      f = g;
    }
    const p = s.get("period");
    let h = eg;
    if (p !== null && p.trim() !== "") {
      const g = Number(p.trim());
      if (!Number.isInteger(g) || g < 1 || g > ng)
        throw new Error(`TOTP period must be between 1 and ${ng} seconds`);
      h = g;
    }
    return {
      secret: rg(c),
      algorithm: l,
      digits: f,
      period: h
    };
  }
  return {
    secret: rg(t),
    algorithm: "SHA-1",
    digits: tg,
    period: eg
  };
}
function aR(e) {
  e?.secret.fill(0);
}
function sR(e) {
  const t = Math.floor(e.length / 2);
  return t > 0 ? `${e.slice(0, t)} ${e.slice(t)}` : e;
}
async function lu(e, t) {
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
const cR = "••••••••";
function Sc(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function dR(e) {
  return St(async (t) => {
    const n = [], r = [], i = [];
    try {
      if (t.aborted) throw Sc(t);
      if (e.abortSignal?.aborted) throw Sc(e.abortSignal);
      const o = e.rows.length === 1, a = e.rows.length > 0 && e.rows.every((v) => v.fieldType === "totp"), s = sn(
        a ? "plaintext.totpTitle" : "plaintext.title",
        Be(e.name),
        a ? "plaintext.totpBody" : "plaintext.body"
      ), c = document.createElement("div");
      c.className = "secret-rows";
      const d = Ed();
      d.classList.add("secret-status"), d.setAttribute("role", "status");
      const l = (v) => {
        if (v === null) {
          d.textContent = "";
          return;
        }
        ne(d, v);
      }, u = e.clipboard ?? ((v) => navigator.clipboard.writeText(v)), f = [];
      let p = !1, h = !1;
      const g = /* @__PURE__ */ new Set(), w = (v) => new TextDecoder().decode(v.value);
      for (const v of e.rows) {
        const x = document.createElement("div");
        x.className = "secret-row";
        const b = v.label ?? ee("plaintext.valueLabel"), k = document.createElement("span");
        k.className = "secret-row-label", k.textContent = b;
        const K = document.createElement("div");
        if (K.className = "secret-row-actions", v.fieldType === "totp") {
          const T = document.createElement("div");
          T.className = "secret-row-totp";
          let I = null;
          try {
            I = oR(w(v)), n.push(I);
          } catch {
            I = null;
          } finally {
            v.value.fill(0);
          }
          const _ = kt("plaintext.copy");
          if (_.classList.add("secondary", "secret-row-button"), _.setAttribute("aria-label", ee("plaintext.copyRow", { label: b })), I) {
            const A = I, C = document.createElement("span");
            C.className = "secret-row-totp-code";
            const R = document.createElement("span");
            R.className = "secret-row-totp-timer", T.append(C, R);
            let E = null, S = null, P = null, O = null, $ = "", z = -1;
            i.push(() => {
              E = null, S = null, P = null, O = null;
            });
            const H = (V) => {
              const X = Math.floor(V / A.period);
              return E && E.counter === X && V < E.expiresAtUnix ? E : S && S.counter === X && V < S.expiresAtUnix ? (E = S, S = null, E) : null;
            }, D = (V, X) => {
              if (p) return;
              V.code !== $ && ($ = V.code, C.textContent = sR(V.code));
              const q = Math.max(1, V.expiresAtUnix - X);
              q !== z && (z = q, R.textContent = ee("plaintext.totpCountdown", { seconds: q }), q <= 5 ? R.classList.add("secret-row-totp-timer-urgent") : R.classList.remove("secret-row-totp-timer-urgent"));
              const ce = V.counter + 1;
              !S && O !== ce && (O = ce, lu(A, V.expiresAtUnix).then(
                (de) => {
                  p || (S = { counter: ce, code: de.code, expiresAtUnix: de.expiresAtUnix });
                },
                () => {
                  O === ce && (O = null);
                }
              ));
            }, W = () => {
              if (p) return;
              const V = Math.floor(Date.now() / 1e3), X = H(V);
              if (X) {
                D(X, V);
                return;
              }
              const q = Math.floor(V / A.period);
              P !== q && (P = q, lu(A, V).then((ce) => {
                p || (E = { counter: q, code: ce.code, expiresAtUnix: ce.expiresAtUnix }, S = null, O = null, D(E, Math.floor(Date.now() / 1e3)));
              }, () => {
                p || (P === q && (P = null), C.textContent = "", R.textContent = ee("plaintext.totpInvalid"));
              }));
            };
            W(), r.push(setInterval(W, 500));
            let Y = !v.prepareCopy;
            f.push({ node: _, reset: () => {
              ne(_, "plaintext.copy"), _.setAttribute("aria-label", ee("plaintext.copyRow", { label: b }));
            } }), _.addEventListener("click", () => {
              if (p || h) return;
              h = !0, _.disabled = !0;
              const V = new AbortController();
              g.add(V);
              const X = () => {
                if (!(V.signal.aborted || p)) {
                  v.prepareCopy && (Y = !1);
                  for (const ce of f) ce.reset();
                  ne(_, "plaintext.copied"), _.setAttribute("aria-label", ee("plaintext.copiedRow", { label: b })), l(null);
                }
              };
              let q;
              if (v.prepareCopy && !Y)
                q = v.prepareCopy(V.signal).then(() => {
                  V.signal.aborted || p || (Y = !0, l(o ? "plaintext.copyReady" : Ye("plaintext.copyReadyRow", { label: b })));
                });
              else {
                const ce = H(Math.floor(Date.now() / 1e3));
                ce ? q = u(ce.code).then(X) : q = lu(A, Math.floor(Date.now() / 1e3)).then((de) => {
                  if (!(V.signal.aborted || p))
                    return u(de.code);
                }).then(X);
              }
              q.then(
                () => {
                },
                () => {
                  !V.signal.aborted && !p && l("plaintext.copyFailed");
                }
              ).finally(() => {
                g.delete(V), h = !1, p || (_.disabled = !1);
              });
            });
          } else {
            const A = document.createElement("span");
            A.className = "secret-row-totp-invalid", A.textContent = ee("plaintext.totpInvalid"), T.append(A), _.disabled = !0;
          }
          K.append(_), x.append(k, T, K), c.append(x);
          continue;
        }
        const U = document.createElement("pre");
        U.className = "secret-row-value plaintext";
        let L = o;
        const B = () => {
          if (U.textContent = "", L) {
            U.textContent = w(v), U.classList.remove("secret-row-hidden");
            return;
          }
          const T = document.createElement("span");
          T.setAttribute("aria-hidden", "true"), T.textContent = cR;
          const I = document.createElement("span");
          I.className = "secret-row-spoken", I.textContent = ee("plaintext.hiddenValue"), U.append(T, I), U.classList.add("secret-row-hidden");
        };
        if (B(), !o) {
          const T = kt("plaintext.show");
          T.classList.add("secondary", "secret-row-button"), T.setAttribute("aria-label", ee("plaintext.showRow", { label: b })), T.addEventListener("click", () => {
            p || (L = !L, B(), ne(T, L ? "plaintext.hide" : "plaintext.show"), T.setAttribute("aria-label", ee(L ? "plaintext.hideRow" : "plaintext.showRow", { label: b })));
          }), K.append(T);
        }
        const N = kt("plaintext.copy");
        N.classList.add("secondary", "secret-row-button"), N.setAttribute("aria-label", ee("plaintext.copyRow", { label: b }));
        let F = !v.prepareCopy;
        f.push({ node: N, reset: () => {
          ne(N, "plaintext.copy"), N.setAttribute("aria-label", ee("plaintext.copyRow", { label: b }));
        } }), N.addEventListener("click", () => {
          if (p || h) return;
          h = !0, N.disabled = !0;
          const T = new AbortController();
          g.add(T), (v.prepareCopy && !F ? v.prepareCopy(T.signal).then(() => {
            T.signal.aborted || p || (F = !0, l(o ? "plaintext.copyReady" : Ye("plaintext.copyReadyRow", { label: b })));
          }) : u(w(v)).then(() => {
            if (!(T.signal.aborted || p)) {
              v.prepareCopy && (F = !1);
              for (const _ of f) _.reset();
              ne(N, "plaintext.copied"), N.setAttribute("aria-label", ee("plaintext.copiedRow", { label: b })), l(null);
            }
          })).then(
            () => {
            },
            () => {
              !T.signal.aborted && !p && l("plaintext.copyFailed");
            }
          ).finally(() => {
            g.delete(T), h = !1, p || (N.disabled = !1);
          });
        }), K.append(N), x.append(k, U, K), c.append(x);
      }
      const m = kt("common.done");
      pe(s.card, c), pe(s.card, d), pe(s.card, m), await new Promise((v, x) => {
        const b = (U) => {
          if (!p) {
            p = !0;
            for (const L of g) L.abort(new Error("operation-superseded"));
            t.removeEventListener("abort", k), e.abortSignal?.removeEventListener("abort", K), U();
          }
        }, k = () => b(() => x(Sc(t))), K = () => b(() => x(Sc(e.abortSignal)));
        t.addEventListener("abort", k, { once: !0 }), e.abortSignal?.addEventListener("abort", K, { once: !0 }), m.addEventListener("click", () => b(v), { once: !0 });
      });
    } finally {
      for (const o of r) clearInterval(o);
      for (const o of i) o();
      for (const o of n) aR(o);
      for (const o of e.rows) o.value.fill(0);
      cl();
    }
  });
}
function cx(e) {
  const t = sd(e);
  if (t.v !== 1 || !Array.isArray(t.copies) || t.copies.length === 0 || ["record_meta", "dek_nonce", "wrapped_dek"].some((n) => Object.hasOwn(t, n)) || t.scheme !== void 0 && t.scheme !== "machine-aesgcm-v1") throw new Error("protected HD requires an existing base/root wrap");
  for (const n of t.copies) {
    const r = wn(n);
    if (r.kind !== "passkey" || r.kdf !== "webauthn-prf-hkdf-sha256" || r.credential_id !== void 0 && (typeof r.credential_id != "string" || r.credential_id.length === 0)) throw new Error("invalid protected HD passkey copy");
    Pi(r.prf_salt, [32]), Pi(r.nonce, [12]), Pi(r.wrapped, [48]);
  }
  return e;
}
function ig(e) {
  const t = sd(e);
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return re(t);
}
function dx(e, t, n) {
  const r = wn(e);
  Un(r, ["envelope", "accounts", "expectedAccount0"]);
  const i = wn(r.envelope);
  if (Un(i, ["ciphertext", "nonce", "wrap_meta"]), typeof i.ciphertext != "string" || typeof i.nonce != "string" || typeof i.wrap_meta != "string") throw new Error("invalid protected HD envelope");
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(t)) throw new Error("invalid protected HD name");
  const o = i, a = Ct(o);
  if (a.recordMetadata?.kind !== "hd-seed" || ig(o.wrap_meta) !== ig(n)) throw new Error("protected HD result root mismatch");
  const s = Zi({ kind: "hd-seed", profile: Lo, accounts: r.accounts });
  if (re(s) !== re(a.recordMetadata)) throw new Error("protected HD result table mismatch");
  const c = wn(r.expectedAccount0);
  Un(c, ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"]);
  const d = Yd(s.accounts[0]);
  if (re(c) !== re(d)) throw new Error("protected HD result account0 mismatch");
  return { envelope: { ...o }, accounts: s.accounts, expectedAccount0: d };
}
async function lR(e) {
  e.assertCurrent(), cx(e.wrapMeta);
  const t = Cb(e.words, e.passphrase);
  let n, r, i;
  try {
    const o = Za(t.seed);
    e.assertCurrent();
    const a = { kind: "hd-seed", profile: Lo, accounts: o }, s = xn(e.name, a);
    n = TA(t);
    const c = await $i(n, e.vmk, s);
    e.assertCurrent();
    const l = { envelope: Ki(c, e.wrapMeta, s), accounts: o, expectedAccount0: Yd(o[0]) };
    r = await Zt(c, e.vmk, s), e.assertCurrent(), i = Ib(r);
    const u = (p, h) => p.length === h.length && p.every((g, w) => g === h[w]);
    if (!u(i.entropy, t.entropy) || !u(i.seed, t.seed) || i.passphraseRequired !== t.passphraseRequired || re(Za(i.seed)) !== re(o)) throw new Error("protected HD creation reopen mismatch");
    const f = dx(l, e.name, e.wrapMeta);
    return e.assertCurrent(), f;
  } finally {
    n?.fill(0), r?.fill(0), Tu(i), Tu(t);
  }
}
const lx = 21e5;
function ux(e) {
  try {
    const t = wn(e);
    if (Un(t, ["name", "mode", "wrapMeta"]), typeof t.name != "string" || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(t.name) || t.mode !== "create" && t.mode !== "import") throw new Error("invalid protected HD name/mode");
    return { name: t.name, mode: t.mode, wrapMeta: cx(t.wrapMeta) };
  } catch {
    throw new y("invalid_payload", "sealHdWallet requires only name, create/import mode and an existing base root");
  }
}
function qi(e) {
  const t = e.deadlineAt - Date.now();
  if (!Number.isSafeInteger(e.deadlineAt) || t <= 0 || t > lx) throw new y("authorization_window_timeout", "protected HD window expired", !0);
  return t;
}
function uR(e) {
  const t = wn(e);
  if (Un(t, ["kind", "name", "mode", "wrapMeta", "deadlineAt"]), t.kind !== "protected-hd-wallet" || typeof t.deadlineAt != "number") throw new y("invalid_payload", "invalid protected HD window request");
  const r = { ...ux({ name: t.name, mode: t.mode, wrapMeta: t.wrapMeta }), kind: "protected-hd-wallet", deadlineAt: t.deadlineAt };
  return qi(r), Object.freeze(r);
}
function zd(e, t) {
  try {
    const n = wn(e);
    if (Un(n, ["kind", "envelope", "accounts", "expectedAccount0"]), n.kind !== "sealed-hd-wallet") throw new Error("invalid result kind");
    return qi(t), { kind: "sealed-hd-wallet", ...dx({ envelope: n.envelope, accounts: n.accounts, expectedAccount0: n.expectedAccount0 }, t.name, t.wrapMeta) };
  } catch (n) {
    throw n instanceof y ? n : new y("authorization_result_invalid", "protected HD result is invalid");
  }
}
async function fR(e, t, n) {
  const r = new AbortController(), i = () => t.reason instanceof Error ? t.reason : new y("authorization_cancelled", "protected HD operation cancelled", !0), o = () => r.abort(i());
  t.addEventListener("abort", o, { once: !0 }), t.aborted && o();
  const a = () => {
    if (r.signal.aborted) throw r.signal.reason;
    qi(e);
  };
  let s, c;
  const d = (l) => c ? Promise.reject(new y("authorization_result_invalid", "protected HD wallet is already being sealed")) : (c = (async () => {
    let u, f, p, h = [];
    try {
      a(), h = Xr(e.wrapMeta);
      const g = await jo(h, Ge(), r.signal);
      u = g.prfOutput, f = g.prfSalt, a(), p = await $n(e.wrapMeta, {
        kind: "passkey",
        prfOutput: u,
        prfSalt: f,
        ...g.credentialId ? { credentialId: g.credentialId } : {},
        ...g.uv !== void 0 ? { uv: g.uv } : {},
        ...g.authFlags ? { authFlags: g.authFlags } : {}
      }), a();
      const w = await lR({ name: e.name, words: l.words, passphrase: l.passphrase, vmk: p, wrapMeta: e.wrapMeta, assertCurrent: a });
      if (a(), re(w.accounts) !== re(l.reviewedAccounts)) throw new y("authorization_result_invalid", "protected HD reviewed account table changed");
      s = zd({ kind: "sealed-hd-wallet", ...w }, e);
    } finally {
      u?.fill(0), f?.fill(0), p?.fill(0), h.forEach((g) => g.prfSalt.fill(0)), l.words = "", l.passphrase = "", l.reviewedAccounts = [];
    }
  })(), c);
  try {
    if (a(), await n(e, r.signal, d), c && await c, a(), !s) throw new y("authorization_result_invalid", "protected HD wallet was not sealed");
    return zd(s, e);
  } catch (l) {
    throw r.abort(l), c && await c.catch(() => {
    }), l;
  } finally {
    t.removeEventListener("abort", o);
  }
}
const pR = [12, 15, 18, 21, 24];
function lf(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean);
}
const hR = new Set(ra);
function yR(e, t = 3) {
  for (let n = Math.min(4, e.length); n >= 1; n -= 1) {
    const r = e.slice(0, n), i = ra.filter((o) => o.startsWith(r));
    if (i.length > 0) return i.slice(0, t);
  }
  return [];
}
function og(e) {
  const t = lf(e);
  if (t.length === 0) return { ok: !1, reason: "empty" };
  const n = t.findIndex((r) => !hR.has(r));
  return n >= 0 ? { ok: !1, reason: "unknown-word", position: n + 1, word: t[n], suggestions: yR(t[n]) } : pR.includes(t.length) ? AA(t.join(" "), ra) ? { ok: !0, words: t } : { ok: !1, reason: "checksum" } : { ok: !1, reason: "count", count: t.length };
}
function wR(e, t = Math.random) {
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
    for (; l.length < 2; ) l.push(a(s) ?? a(ra));
    const u = [d, ...l];
    for (let f = u.length - 1; f > 0; f -= 1) {
      const p = Math.floor(t() * (f + 1));
      [u[f], u[p]] = [u[p], u[f]];
    }
    return { position: c, options: u, answer: d };
  });
}
const ag = (e, t) => e.every((n) => t[n.position] === n.answer);
async function gR(e, t) {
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
function mR() {
  const e = new Uint32Array(1);
  return crypto.getRandomValues(e), e[0] / 2 ** 32;
}
function bR(e, t = mR) {
  return wR(e, t);
}
function ie(e, t, n) {
  const r = document.createElement(e);
  return r.className = `${t} dynamic`, n !== void 0 && ne(r, n), r;
}
function fx(e) {
  const t = document.createElement(e);
  return t.className = e === "textarea" ? "field textarea" : "field", t.setAttribute("autocomplete", "off"), t.setAttribute("autocapitalize", "off"), t.setAttribute("autocorrect", "off"), t.setAttribute("spellcheck", "false"), t instanceof HTMLInputElement && (t.type = "password"), t;
}
const Nd = "http://www.w3.org/2000/svg", vR = ["M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0", "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0"], kR = [
  "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
  "M14.084 14.158a3 3 0 0 1-4.242-4.242",
  "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
  "m2 2 20 20"
];
function xR(e) {
  const t = document.createElementNS(Nd, "svg"), n = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true"
  };
  for (const [r, i] of Object.entries(n)) t.setAttribute(r, i);
  for (const r of e ? kR : vR) {
    const i = document.createElementNS(Nd, "path");
    i.setAttribute("d", r), t.append(i);
  }
  return t;
}
function SR(e) {
  const t = document.createElementNS(Nd, "svg");
  for (const [r, i] of Object.entries({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })) t.setAttribute(r, i);
  const n = document.createElementNS(Nd, "path");
  return n.setAttribute("d", e ? "m6 9 6 6 6-6" : "m9 18 6-6-6-6"), t.append(n), t;
}
let _R = 0;
function uu(e) {
  const t = ie("div", "hd-field"), n = `hd-passphrase-${++_R}`, r = ie("label", "hd-field-label", e);
  r.htmlFor = n;
  const i = ie("div", "hd-secret-row"), o = fx("input");
  o.id = n;
  const a = document.createElement("button");
  a.type = "button", a.className = "hd-reveal", a.setAttribute("aria-controls", n);
  const s = ie("span", "hd-reveal-label"), c = (d) => {
    o.type = d ? "text" : "password", a.setAttribute("aria-pressed", String(d)), ne(s, d ? "hd.hideValue" : "hd.showValue"), a.textContent = "", a.append(xR(d), s);
  };
  return a.addEventListener("click", () => c(o.type === "password")), c(!1), i.append(o, a), t.append(r, i), { wrap: t, input: o, toggle: a, hide: () => c(!1) };
}
function AR(e, t, n) {
  return t === "" || !n && t.length < e.length ? "hint" : e === t ? "match" : "mismatch";
}
function ho(e, ...t) {
  const n = ie("div", `hd-notice hd-notice-${e}`);
  return n.setAttribute("role", e === "error" ? "alert" : "note"), t.forEach((r, i) => n.append(ie("span", i === 0 && t.length > 1 ? "hd-notice-lead" : "hd-notice-text", r))), n;
}
function fu(e) {
  const t = ie("ol", "hd-stepper");
  return px(t, "hd.stepsLabel"), ["hd.stepSetup", "hd.stepBackup", "hd.stepCheck"].forEach((n, r) => {
    const i = r + 1, o = document.createElement("li");
    o.className = i < e ? "done" : i === e ? "current" : "", i === e && o.setAttribute("aria-current", "step");
    const a = document.createElement("span");
    a.className = "hd-step-dot", a.textContent = i < e ? "✓" : String(i);
    const s = document.createElement("span");
    s.className = "hd-step-name", ne(s, n), o.append(a, s), t.append(o);
  }), t;
}
function px(e, t) {
  const n = document.createElement("span");
  ne(n, t), e.setAttribute("aria-label", n.textContent ?? "");
}
function sg(e, t, n) {
  const r = ie("div", "hd-fold"), i = document.createElement("button");
  i.type = "button", i.className = "hd-fold-header";
  const o = ie("span", "hd-fold-chevron");
  o.setAttribute("aria-hidden", "true");
  const a = ie("span", "hd-fold-title", e), s = ie("span", "hd-fold-hint");
  i.append(o, a, s);
  const c = ie("div", "hd-fold-body"), d = () => {
    i.setAttribute("aria-expanded", String(n)), o.textContent = "", o.append(SR(n)), c.hidden = !n, s.hidden = n, ne(s, n ? Be("") : t());
  };
  return i.addEventListener("click", () => {
    n = !n, d();
  }), d(), r.append(i, c), { wrap: r, body: c, refresh: d };
}
function cg(e, t = {}) {
  const n = ie("ol", "hd-words");
  return px(n, "hd.stepBackup"), t.hidden && (n.classList.add("hd-words-hidden"), n.setAttribute("aria-hidden", "true")), e.forEach((r, i) => {
    const o = document.createElement("li");
    t.bad === i && (o.className = "bad");
    const a = document.createElement("span");
    a.className = "hd-word-index", a.textContent = String(i + 1);
    const s = document.createElement("span");
    t.hidden ? ne(s, "hd.hiddenWord") : s.textContent = r, o.append(a, s), n.append(o);
  }), n;
}
function ER(e) {
  const t = Yd(e), n = ie("div", "hd-addresses"), r = [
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
function dg(e, t) {
  const n = Cb(e, t);
  try {
    return Za(n.seed);
  } finally {
    Tu(n);
  }
}
const IR = 250, PR = (e, t, n) => new Promise((r, i) => {
  const o = [];
  let a = [], s = "", c = "", d = "", l = [], u = {}, f = [], p = !1, h = !1, g = 0;
  const w = () => {
    for (const E of o.splice(0)) E();
  }, m = (E, S) => (w(), g += 1, sn(E, S)), v = (E) => {
    if (!p) {
      p = !0, t.removeEventListener("abort", x), w(), a = [], s = "", c = "", d = "";
      for (const S of l)
        S.answer = "", S.options.fill("");
      l = [], u = {}, f = [], cl(), E();
    }
  }, x = () => v(() => i(t.reason instanceof Error ? t.reason : new Error("operation-cancelled")));
  if (t.aborted) {
    x();
    return;
  }
  t.addEventListener("abort", x, { once: !0 });
  const b = "hd.title", k = Be(e.name), K = (E, S, P = !1, O = !1) => {
    const $ = g;
    E.addEventListener("click", () => {
      if (!(p || $ !== g || h && !O))
        try {
          S();
        } catch (z) {
          v(() => i(z));
        }
    }, { once: P });
  }, U = (E, S, P = "input") => {
    const O = g;
    E.addEventListener(P, ($) => {
      if (!(p || O !== g || h))
        try {
          S($);
        } catch (z) {
          v(() => i(z));
        }
    });
  }, L = (E) => {
    const S = kt(E);
    return S.classList.add("secondary"), S;
  }, B = () => {
    const E = L("common.cancel");
    return K(E, () => v(() => i(new Error("operation-cancelled"))), !0, !0), E;
  }, N = (E) => {
    o.push(() => {
      E.value = "";
    });
  }, F = (E) => {
    o.push(() => {
      E.textContent = "";
    });
  }, T = (E, S, P, O) => {
    if (h) return;
    h = !0;
    for (const z of ["input", "textarea", "button"])
      E.querySelectorAll(z).forEach((H) => {
        H !== S && (H.disabled = !0);
      });
    ne(P, "hd.working"), n(O).then(() => v(r), (z) => v(() => i(z)));
  }, I = () => {
    const E = () => !!(s || c);
    let S = !1;
    const P = () => AR(s, c, S), O = () => {
      const V = P();
      return V === "mismatch" ? "hd.passphraseMismatch" : V === "match" ? "hd.passphraseMatch" : s !== c ? "hd.passphraseConfirmPending" : "hd.passphraseHint";
    }, $ = sg("hd.passphraseTitle", () => s !== c ? O() : E() ? "hd.passphraseSet" : "hd.passphraseFolded", E()), z = uu("hd.passphraseLabel"), H = uu("hd.passphraseAgain");
    z.input.value = s, H.input.value = c;
    for (const V of [z, H])
      N(V.input), o.push(V.hide);
    const D = ie("p", "hd-hint"), W = () => {
      c === "" && (S = !1);
      const V = P() === "mismatch";
      D.className = `hd-hint dynamic${V ? " hd-error" : P() === "match" ? " hd-ok" : ""}`, D.setAttribute("role", V ? "alert" : "status"), H.input.setAttribute("aria-invalid", String(V)), ne(D, O());
    }, Y = () => {
      S = !0, W();
    };
    return U(H.input, Y, "blur"), U(H.input, (V) => {
      V.key === "Enter" && Y();
    }, "keydown"), K(H.toggle, Y), U(H.input, () => {
      S = !1, W();
    }, "focus"), $.body.append(ie("p", "hd-hint", "hd.passphraseBody"), z.wrap, H.wrap, D), { wrap: $.wrap, fields: [z, H], refresh: W };
  }, _ = () => {
    const E = m(b, k);
    pe(E.card, fu(1)), pe(E.card, ie("p", "hd-hint", "hd.generateHint"));
    const S = I(), P = kt("hd.generateCta"), O = () => {
      s = S.fields[0].input.value, c = S.fields[1].input.value, S.refresh(), P.disabled = s !== c;
    };
    S.fields.forEach(($) => U($.input, O)), S.refresh(), P.disabled = s !== c, K(P, () => {
      if (s === c) {
        if (a.length === 0) {
          const $ = new Uint8Array(16);
          try {
            crypto.getRandomValues($), a = OA($).split(" ");
          } finally {
            $.fill(0);
          }
        }
        l.length === 0 && (l = bR(a)), A();
      }
    }), pe(E.card, S.wrap), pe(E.card, P), pe(E.card, B());
  }, A = () => {
    const E = m(b, k);
    pe(E.card, fu(2)), pe(E.card, ie("p", "hd-step-title", Ye("hd.backupTitle", { count: a.length }))), pe(E.card, ie("p", "hd-hint", "hd.backupBody"));
    const S = ie("div", "hd-backup");
    F(S);
    let P = !1;
    const O = (H) => {
      S.textContent = "";
      const D = ie("div", "hd-words-frame");
      if (D.append(cg(a, { hidden: H })), H) {
        const q = ie("div", "hd-reveal-overlay"), ce = L(Ye("hd.backupShow", { count: a.length }));
        ce.classList.add("hd-inline"), K(ce, () => O(!1)), q.append(ce, ie("span", "hd-reveal-note", "hd.backupScreen")), D.append(q), S.append(D);
        return;
      }
      const W = ie("div", "hd-word-tools"), Y = L(P ? "hd.backupCopied" : "hd.backupCopy");
      Y.classList.add("hd-inline");
      const V = g;
      K(Y, () => {
        gR(a.join(" "), () => !p && V === g).then((q) => {
          !q || p || V !== g || (P = !0, ne(Y, "hd.backupCopied"));
        }, () => {
        });
      });
      const X = L("hd.backupHide");
      X.classList.add("hd-inline"), K(X, () => O(!0)), W.append(Y, X, ie("span", "hd-hint", "hd.backupClipboard")), S.append(D, W);
    };
    O(!0), pe(E.card, S), s && pe(E.card, ho("warning", "hd.passphraseBackupReminder")), pe(E.card, ho("note", "hd.backupAgentNote"));
    const $ = L("hd.back");
    K($, () => {
      u = {}, _();
    }, !0);
    const z = kt("hd.backupDone");
    K(z, () => C(), !0), pe(E.card, z), pe(E.card, $), pe(E.card, B());
  }, C = () => {
    const E = m(b, k);
    f = dg(a.join(" "), s), pe(E.card, fu(3)), pe(E.card, ie("p", "hd-step-title", "hd.checkTitle")), pe(E.card, ie("p", "hd-hint", "hd.checkBody"));
    const S = ie("div", "hd-problem"), P = kt("hd.createCta");
    P.classList.add("hd-gated");
    const O = () => {
      const D = l.find((W) => u[W.position] && u[W.position] !== W.answer);
      S.textContent = "", D && S.append(ho("error", Ye("hd.checkWrong", { position: D.position }), Ye("hd.checkWrongHint", { position: D.position }))), P.disabled = h || !ag(l, u);
    };
    for (const D of l) {
      const W = ie("div", "hd-quiz");
      W.setAttribute("role", "radiogroup");
      const Y = ie("span", "hd-field-label", Ye("hd.checkWord", { position: D.position }));
      Y.id = `hd-quiz-${D.position}`, W.setAttribute("aria-labelledby", Y.id), W.append(Y);
      const V = D.options.map((X) => {
        const q = document.createElement("button");
        return q.type = "button", q.className = "hd-option", q.setAttribute("role", "radio"), q.setAttribute("aria-checked", "false"), q.textContent = X, K(q, () => {
          u = { ...u, [D.position]: X }, V.forEach((ce) => {
            const de = ce === q;
            ce.setAttribute("aria-checked", String(de)), ce.classList.remove("selected", "wrong"), de && ce.classList.add(X === D.answer ? "selected" : "wrong");
          }), O();
        }), q;
      });
      W.append(...V), F(W), pe(E.card, W);
    }
    O();
    const $ = Ed(), z = L("hd.checkAgain"), H = B();
    K(z, () => {
      u = {}, f = [], A();
    }, !0), K(P, () => {
      P.disabled || !ag(l, u) || T(E.card, H, $, { words: a.join(" "), passphrase: s, reviewedAccounts: f });
    }), pe(E.card, S), pe(E.card, ie("p", "hd-hint", "hd.passkeyNote")), pe(E.card, $), pe(E.card, P), pe(E.card, z), pe(E.card, H);
  }, R = () => {
    const E = m(b, k);
    pe(E.card, ie("p", "hd-hint", "hd.importHint"));
    const S = ie("label", "hd-field"), P = ie("span", "hd-field-label", "hd.importLabel"), O = fx("textarea");
    O.rows = 3;
    const $ = document.createElement("span");
    ne($, "hd.importPlaceholder"), O.placeholder = $.textContent ?? "", O.value = d, N(O), S.append(P, O);
    const z = ie("div", "hd-import-words"), H = ie("div", "hd-import-verdict"), D = ie("div", "hd-import-passphrase"), W = ie("div", "hd-preview");
    for (const oe of [z, H, W]) F(oe);
    const Y = sg("hd.importPassphrase", () => "hd.importPassphraseFolded", !!s), V = uu("hd.passphraseLabel");
    V.input.value = s, N(V.input), o.push(V.hide), Y.body.append(V.wrap, ie("p", "hd-hint", "hd.importPassphraseHint")), D.append(Y.wrap);
    const X = Ed(), q = kt("hd.importCta"), ce = B();
    q.classList.add("hd-gated");
    let de = og(d), Te = null, dt, lt = 0;
    o.push(() => {
      dt !== void 0 && clearTimeout(dt), dt = void 0, lt += 1, Te = null;
    });
    const Nt = () => de.ok ? { words: Tb(de.words.join(" ")), passphrase: s } : null, Ks = () => {
      H.textContent = "";
      const oe = lf(d);
      if (z.textContent = "", oe.length > 0 ? z.append(cg(oe, { bad: !de.ok && de.reason === "unknown-word" ? de.position - 1 : void 0 })) : z.append(ie("p", "hd-hint", "hd.importLocal")), de.ok)
        H.append(ie("p", "hd-hint hd-ok", Ye("hd.importOk", { count: de.words.length })));
      else if (de.reason === "unknown-word") {
        const $e = ho(
          "error",
          Ye("hd.importUnknown", { position: de.position, word: de.word }),
          ...de.suggestions[0] ? [Ye("hd.importDidYouMean", { word: de.suggestions[0] })] : []
        );
        if (de.suggestions.length > 0) {
          const ot = ie("div", "hd-suggestions"), Sn = de.position;
          for (const je of de.suggestions) {
            const ut = L(Ye("hd.importUse", { word: je }));
            ut.classList.add("hd-inline"), K(ut, () => {
              d = lf(d).map((Sr, vl) => vl === Sn - 1 ? je : Sr).join(" "), O.value = d, Ae();
            }), ot.append(ut);
          }
          $e.append(ot);
        }
        H.append($e);
      } else de.reason === "checksum" ? H.append(ho("error", Ye("hd.importChecksum", { count: oe.length }), "hd.importChecksumHint")) : de.reason === "count" && H.append(ho("error", Ye("hd.importCount", { count: de.count })));
      D.hidden = !de.ok;
    }, la = () => {
      W.textContent = "";
      const oe = Nt();
      if (q.disabled = h || !Te || !oe || Te.words !== oe.words || Te.passphrase !== oe.passphrase, !Te || q.disabled) return;
      const $e = ie("div", "hd-preview-box"), ot = ie("p", "hd-preview-title");
      ot.append(ie("span", "hd-account-index", Ye("hd.accountIndex", { account: 0 })), ie("span", "", "hd.importPreviewTitle")), $e.append(ot, ER(Te.accounts[0]), ie("p", "hd-hint", "hd.btcTaprootInfo"), ie("p", "hd-hint", "hd.importPreviewHint")), W.append($e);
    }, ua = () => {
      dt !== void 0 && clearTimeout(dt), dt = void 0, Te = null, lt += 1, la();
      const oe = Nt();
      if (!oe) return;
      const $e = lt, ot = g;
      dt = setTimeout(() => {
        if (dt = void 0, !(p || ot !== g || $e !== lt))
          try {
            const Sn = dg(oe.words, oe.passphrase);
            if (p || ot !== g || $e !== lt) return;
            Te = { ...oe, accounts: Sn }, la();
          } catch (Sn) {
            v(() => i(Sn));
          }
      }, IR);
    }, Ae = () => {
      de = og(d), Ks(), ua();
    };
    U(O, () => {
      d = O.value, Ae();
    }), U(V.input, () => {
      s = V.input.value, ua();
    }), K(q, () => {
      const oe = Nt();
      q.disabled || !oe || !Te || Te.words !== oe.words || Te.passphrase !== oe.passphrase || T(E.card, ce, X, { words: oe.words, passphrase: oe.passphrase, reviewedAccounts: Te.accounts });
    }), Ae(), pe(E.card, S), pe(E.card, z), pe(E.card, H), pe(E.card, D), pe(E.card, W), pe(E.card, ie("p", "hd-hint", "hd.passkeyNote")), pe(E.card, X), pe(E.card, q), pe(E.card, ce);
  };
  try {
    e.mode === "create" ? _() : R();
  } catch (E) {
    v(() => i(E));
  }
}), hx = `avibe-vault-setup:v1:${ye.buildHash}:`, TR = `avibe-vault-setup-result:${ye.buildHash}:`, CR = `avibe-vault-setup-error:${ye.buildHash}:`, OR = 300 * 1e3, or = 300 * 1e3, lg = 30 * 1e3, RR = 8 * 1e3, BR = 5 * 1e3, $R = 1500, xe = new Fx();
let ug = !1;
function KR(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return (t.locale === "en" || t.locale === "zh") && (t.theme === "light" || t.theme === "dark");
}
function yx(e) {
  if (!KR(e))
    throw new y("invalid_payload", "appearance must include locale and theme");
  return e;
}
function HR(e) {
  return e == null ? null : yx(e);
}
function wl(e) {
  const t = dI(e.locale);
  document.documentElement.setAttribute("data-theme", e.theme), t && fI();
}
function wx() {
  const e = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  return { locale: _s(), theme: e };
}
function Gn(e) {
  if (typeof e != "object" || e === null)
    throw new y("invalid_payload", "request payload must be an object");
  return e;
}
function gx(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new y("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function Ee(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new y("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function ch(e, t) {
  if (typeof e != "object" || e === null) throw new y("invalid_payload", `${t} must be an object`);
  return e;
}
function UR(e) {
  const t = ch(e, "envelope");
  return {
    ciphertext: Ee(t.ciphertext, "envelope.ciphertext"),
    nonce: Ee(t.nonce, "envelope.nonce"),
    wrap_meta: Ee(t.wrap_meta, "envelope.wrap_meta")
  };
}
function LR(e) {
  const t = ch(e, "material");
  return { name: Ee(t.name, "material.name"), envelope: UR(t.envelope) };
}
function zR(e) {
  const t = e == null ? {} : Gn(e);
  return { wrapMeta: gx(t.wrapMeta, "wrapMeta") };
}
function mx(e) {
  const t = Gn(e), n = !!t.existingProtectedVault;
  if (n && t.rootMetadata !== void 0)
    throw new y("invalid_payload", "vault root metadata cannot be replaced during setup");
  const r = t.registrationSurface;
  if (r !== void 0 && r !== "top-level")
    throw new y("invalid_payload", "invalid setup registration surface");
  return {
    vaultUserHandle: Ee(t.vaultUserHandle, "vaultUserHandle"),
    displayName: Ee(t.displayName, "displayName"),
    existingProtectedVault: n,
    ...r === "top-level" ? { registrationSurface: r } : {},
    authzCreationOptions: t.authzCreationOptions,
    ...t.rootMetadata !== void 0 ? { rootMetadata: t.rootMetadata } : {},
    ...t.policy !== void 0 ? { policy: ap(t.policy) } : {}
  };
}
function NR(e) {
  const t = Gn(e);
  return {
    wrapMeta: Ee(t.wrapMeta, "wrapMeta"),
    ...t.policy !== void 0 ? { policy: ap(t.policy) } : {},
    ...t.preferredCredentialId !== void 0 ? { preferredCredentialId: Ee(t.preferredCredentialId, "preferredCredentialId") } : {}
  };
}
function MR(e) {
  const t = Gn(e);
  if (!Array.isArray(t.items) || t.items.length === 0)
    throw new y("invalid_payload", "approveRelease requires a non-empty items array");
  return { items: t.items.map((n) => x3(n, LR)) };
}
function DR(e) {
  const t = Gn(e);
  if (t.operation !== "delete_secret") throw new y("invalid_payload", "deleteAuthzAssertion only supports delete_secret");
  return {
    challengeId: Ee(t.challengeId, "challengeId"),
    operation: "delete_secret",
    secretName: Ee(t.secretName, "secretName"),
    webauthn: t.webauthn
  };
}
function bx() {
  if (typeof crypto.randomUUID == "function") return crypto.randomUUID();
  const e = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(e, (t) => t.toString(16).padStart(2, "0")).join("");
}
async function fg(e) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(e)));
}
function FR(e) {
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
function jR(e) {
  for (const t of e)
    if (t.aborted) return Le(t);
  return new Error("operation-superseded");
}
function Zn(e) {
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
async function pg(e) {
  const t = Zn(e.abortSignals);
  try {
    await Promise.race([
      tI(Xr(e.wrapMeta), Ge(), e.challenge, t.signal).catch((n) => {
        throw t.signal.aborted ? jR(e.abortSignals) : n;
      }),
      ...e.abortSignals.map((n) => FR(n))
    ]);
  } finally {
    t.cleanup();
  }
}
async function gl(e) {
  await St(async (t) => {
    const n = async (o, a) => {
      const s = Zn([t, ...e.abortSignal ? [e.abortSignal] : []]);
      try {
        const c = await tn(
          {
            prompt: hg(e),
            wrapMeta: e.wrapMeta,
            passkey: e.passkey
          },
          s.signal,
          o,
          { onKeepOpen: e.keepOpen, knownTarget: a }
        );
        if (e.passkey === "unlock") {
          if (c.kind !== "unlock") throw new Error("authorization unlock result is missing");
          await Is({
            wrapMeta: e.wrapMeta,
            currentRpId: Ge(),
            assertion: {
              prfOutput: j(c.prfOutput),
              prfSalt: j(c.prfSalt),
              ...c.credentialId ? { credentialId: c.credentialId } : {},
              ...c.uv !== void 0 ? { uv: c.uv } : {},
              ...c.authFlags ? { authFlags: c.authFlags } : {}
            },
            abortSignal: s.signal,
            ...e.policy ? { policy: e.policy } : {},
            ...e.onUnlocked ? { onCommitted: e.onUnlocked } : {}
          });
        } else if (c.kind !== "confirmed")
          throw new Error("authorization result is invalid");
      } finally {
        s.cleanup();
      }
    }, r = e.keptWindow;
    if (r?.isOpen())
      try {
        await n(r.id, r.target);
        return;
      } catch (o) {
        if (!dh(o)) throw o;
      }
    const i = e.authorizationWindow?.();
    if (i) {
      await n(i);
      return;
    }
    await Xe(Tk(hg(e), "common.continue"), t, void 0, n);
  });
}
function hg(e) {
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
function VR(e) {
  if ("kind" in e && e.kind === "protected-display")
    return {
      ...e,
      rows: e.rows.map(({ copyChallenge: n, ...r }) => ({ ...r, ...n ? { copyChallenge: J(n) } : {} }))
    };
  if ("kind" in e) return e;
  const t = u3(e.prompt);
  return nk(t), { ...e, prompt: t };
}
function WR(e) {
  const t = Gn(e);
  if (!t) throw new y("invalid_payload", "authorization request must be an object");
  if (t.kind === "protected-hd-wallet") return uR(t);
  if (t.kind === "protected-display") {
    for (const r of Object.keys(t))
      if (!["kind", "name", "rows", "wrapMeta", "notAfter"].includes(r)) throw new y("invalid_payload", "display request has unknown fields");
    if (!Array.isArray(t.rows) || t.rows.length < 1 || t.rows.length > df)
      throw new y("invalid_payload", "display rows are invalid");
    if (t.notAfter !== void 0 && (typeof t.notAfter != "number" || !Number.isFinite(t.notAfter)))
      throw new y("invalid_payload", "display notAfter is invalid");
    return {
      kind: "protected-display",
      name: Ee(t.name, "name"),
      wrapMeta: Ee(t.wrapMeta, "wrapMeta"),
      ...t.notAfter !== void 0 ? { notAfter: t.notAfter } : {},
      rows: t.rows.map((r) => {
        const i = ch(r, "row");
        for (const o of Object.keys(i))
          if (!["label", "value", "fieldType", "copyChallenge"].includes(o)) throw new y("invalid_payload", "display row has unknown fields");
        if (typeof i.value != "string") throw new y("invalid_payload", "display value must be a string");
        if (i.fieldType !== void 0 && i.fieldType !== "secret" && i.fieldType !== "totp")
          throw new y("invalid_payload", "display fieldType must be secret or totp");
        return {
          ...i.label !== void 0 ? { label: Ee(i.label, "row.label") } : {},
          value: i.value,
          ...i.fieldType !== void 0 ? { fieldType: i.fieldType } : {},
          ...i.copyChallenge !== void 0 ? { copyChallenge: j(Ee(i.copyChallenge, "row.copyChallenge")) } : {}
        };
      })
    };
  }
  if (t.kind === "signing-policy-downgrade") {
    const r = Object.hasOwn(t, "prfProbe") ? ["kind", "context", "prfProbe"] : ["kind", "context"];
    if (Object.keys(t).length !== r.length || !r.every((o) => Object.hasOwn(t, o)))
      throw new y("invalid_payload", "policy authorization request has unknown fields");
    const i = Bk(t.context, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    return {
      kind: "signing-policy-downgrade",
      context: i,
      ...Object.hasOwn(t, "prfProbe") ? { prfProbe: hd(t.prfProbe, i.factors.map((o) => o.credentialId)) } : {}
    };
  }
  if (t.kind === "standard-reveal") {
    const r = Object.hasOwn(t, "prfProbe") ? ["kind", "context", "prfProbe"] : ["kind", "context"];
    if (Object.keys(t).length !== r.length || !r.every((o) => Object.hasOwn(t, o)))
      throw new y("invalid_payload", "standard reveal authorization request has unknown fields");
    const i = Kk(t.context, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    return {
      kind: "standard-reveal",
      context: i,
      ...Object.hasOwn(t, "prfProbe") ? { prfProbe: hd(t.prfProbe, i.factors.map((o) => o.credentialId)) } : {}
    };
  }
  if (t.kind === "standard-upgrade") {
    const r = Object.hasOwn(t, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"];
    if (Object.keys(t).length !== r.length || !r.every((i) => Object.hasOwn(t, i)))
      throw new y("invalid_payload", "standard upgrade authorization request has unknown fields");
    return {
      kind: "standard-upgrade",
      context: Lk(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: Zw(t.prfUnlock) } : {}
    };
  }
  if (t.kind === "standard-upgrade-key") {
    const r = Object.hasOwn(t, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"];
    if (Object.keys(t).length !== r.length || !r.every((i) => Object.hasOwn(t, i)))
      throw new y("invalid_payload", "standard upgrade key authorization request has unknown fields");
    return {
      kind: "standard-upgrade-key",
      context: U0(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: Zw(t.prfUnlock) } : {}
    };
  }
  if (t.kind === "standard-upgrade-key-verify") {
    if (Object.keys(t).length !== 3 || !Object.hasOwn(t, "context") || !Object.hasOwn(t, "stagedEnvelope"))
      throw new y("invalid_payload", "standard upgrade key verify request has unknown fields");
    const r = L0(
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
    const r = ["keepOpen", "existingProviderId", "uiContext", "twoKey"], i = ["kind", "context", "wrapMeta"];
    if (!i.every((a) => Object.hasOwn(t, a)) || Object.keys(t).some((a) => !i.includes(a) && !r.includes(a)))
      throw new y("invalid_payload", "passkey rotate authorize request has unknown fields");
    if (t.keepOpen !== void 0 && t.keepOpen !== !0)
      throw new y("invalid_payload", "passkey rotate keepOpen is invalid");
    if (t.twoKey !== void 0 && t.twoKey !== !0)
      throw new y("invalid_payload", "passkey rotate twoKey is invalid");
    const o = rh(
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
      context: o.context,
      wrapMeta: o.wrapMeta,
      ...o.existingProviderId !== void 0 ? { existingProviderId: o.existingProviderId } : {},
      ...o.uiContext ? { uiContext: o.uiContext } : {},
      ...t.twoKey === !0 ? { twoKey: !0 } : {},
      ...t.keepOpen === !0 ? { keepOpen: !0 } : {}
    };
  }
  if (t.kind === "passkey-rotate-create") {
    const r = ["kind", "rotationId", "vaultHost", "vaultUserHandle", "authzRegistrationOptions", "expiresAtMs"], i = ["prfSalt", "mode", "twoKey", "existingProviderId", "uiContext", "rejectedCredentialIds", "retriesRemaining", "interactiveStep2"];
    if (!r.every((l) => Object.hasOwn(t, l)) || Object.keys(t).some((l) => !r.includes(l) && !i.includes(l)))
      throw new y("invalid_payload", "passkey rotate create request has unknown fields");
    const o = Ee(t.vaultHost, "vaultHost");
    if (o.length > 256 || /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/.test(o))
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
    let a;
    if (Object.hasOwn(t, "retriesRemaining")) {
      if (typeof t.retriesRemaining != "number" || !Number.isInteger(t.retriesRemaining) || t.retriesRemaining < 0 || t.retriesRemaining > wr)
        throw new y("invalid_payload", "retriesRemaining is invalid");
      a = t.retriesRemaining;
    }
    let s;
    if (Object.hasOwn(t, "prfSalt")) {
      s = Ee(t.prfSalt, "prfSalt");
      let l;
      try {
        l = j(s);
      } catch {
        throw new y("invalid_payload", "prfSalt is invalid");
      }
      if (l.byteLength !== 32 || J(l) !== s)
        throw new y("invalid_payload", "prfSalt must be 32 canonical base64 bytes");
    }
    let c;
    if (Object.hasOwn(t, "rejectedCredentialIds")) {
      if (!Array.isArray(t.rejectedCredentialIds) || t.rejectedCredentialIds.length > 10)
        throw new y("invalid_payload", "rejectedCredentialIds is invalid");
      c = t.rejectedCredentialIds.map((l) => {
        const u = Ee(l, "rejectedCredentialId"), f = j(u);
        if (f.byteLength === 0 || f.byteLength > 1023 || J(f) !== u)
          throw new y("invalid_payload", "rejectedCredentialId is invalid");
        return u;
      });
    }
    const d = Jk({
      rotationId: t.rotationId,
      serverNonce: "0".repeat(32),
      vaultUserHandle: t.vaultUserHandle,
      authzRegistrationOptions: t.authzRegistrationOptions,
      ...Object.hasOwn(t, "existingProviderId") ? { existingProviderId: t.existingProviderId } : {},
      ...Object.hasOwn(t, "uiContext") ? { uiContext: t.uiContext } : {}
    });
    try {
      up({
        rpId: Ge(),
        vaultUserHandle: d.vaultUserHandle,
        displayName: "Avibe Vault",
        authzCreationOptions: d.authzRegistrationOptions
      });
    } catch {
      throw new y("invalid_payload", "passkey rotation registration options are invalid");
    }
    return {
      kind: "passkey-rotate-create",
      rotationId: d.rotationId,
      ...t.mode !== void 0 ? { mode: t.mode } : {},
      ...t.twoKey === !0 ? { twoKey: !0 } : {},
      ...d.existingProviderId !== void 0 ? { existingProviderId: d.existingProviderId } : {},
      ...d.uiContext ? { uiContext: d.uiContext } : {},
      vaultHost: o,
      vaultUserHandle: d.vaultUserHandle,
      authzRegistrationOptions: d.authzRegistrationOptions,
      expiresAtMs: t.expiresAtMs,
      ...s !== void 0 ? { prfSalt: s } : {},
      ...c !== void 0 ? { rejectedCredentialIds: c } : {},
      ...a !== void 0 ? { retriesRemaining: a } : {},
      ...t.interactiveStep2 === !0 ? { interactiveStep2: !0 } : {}
    };
  }
  if (t.kind === "passkey-rotate-verify") {
    const r = ["kind", "context", "stagedNewWrapMeta", "sampleRecord"], i = ["uiContext"];
    if (!r.every((a) => Object.hasOwn(t, a)) || Object.keys(t).some((a) => !r.includes(a) && !i.includes(a)))
      throw new y("invalid_payload", "passkey rotate verify request has unknown fields");
    const o = ih(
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
      context: o.context,
      stagedNewWrapMeta: o.stagedNewWrapMeta,
      sampleRecord: o.sampleRecord,
      ...o.uiContext ? { uiContext: o.uiContext } : {}
    };
  }
  if (t.kind !== void 0) throw new y("invalid_payload", "authorization request kind is invalid");
  const n = t.passkey;
  if (n !== "none" && n !== "unlock" && n !== "uv")
    throw new y("invalid_payload", "authorization passkey requirement is invalid");
  if (t.keepOpen !== void 0 && t.keepOpen !== !0) throw new y("invalid_payload", "authorization keepOpen is invalid");
  return nk(t.prompt), {
    prompt: h3(t.prompt),
    wrapMeta: Ee(t.wrapMeta, "wrapMeta"),
    passkey: n,
    ...t.keepOpen === !0 ? { keepOpen: !0 } : {}
  };
}
function qR(e) {
  return Ig("authorize", e, wx());
}
function yg(e) {
  if (e.kind !== "unlock" || !Object.hasOwn(e, "prfOutput") || !Object.hasOwn(e, "prfSalt") || Object.keys(e).some((n) => !["kind", "prfOutput", "prfSalt", "credentialId", "uv", "authFlags"].includes(n)))
    throw new y("authorization_result_invalid", "authorization result kind is invalid");
  if (e.uv !== void 0 && typeof e.uv != "boolean")
    throw new y("authorization_result_invalid", "authorization result uv is invalid");
  const t = Eg(e.authFlags);
  return {
    kind: "unlock",
    prfOutput: Ee(e.prfOutput, "result.prfOutput"),
    prfSalt: Ee(e.prfSalt, "result.prfSalt"),
    ...e.credentialId !== void 0 ? { credentialId: Ee(e.credentialId, "result.credentialId") } : {},
    ...e.uv !== void 0 ? { uv: e.uv } : {},
    ...t ? { authFlags: t } : {}
  };
}
function GR(e, t) {
  const n = Gn(e);
  if (!n) throw new y("authorization_result_invalid", "authorization result is invalid");
  if ("kind" in t) {
    if (t.kind === "protected-hd-wallet") return zd(n, t);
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
          prfProbe: eI(n.prfProbe)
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
          prfOutput: Ee(n.prfOutput, "result.prfOutput"),
          prfSalt: Ee(n.prfSalt, "result.prfSalt")
        };
      }
      if (n.kind !== "assertion" || !Object.hasOwn(n, "assertion") || Object.keys(n).length !== 2)
        throw new y("authorization_result_invalid", "authorization result kind is invalid");
      return { kind: "assertion", assertion: n.assertion };
    }
    if (t.kind === "standard-upgrade-key-verify") return yg(n);
    if (t.kind === "passkey-rotate-authorize" || t.kind === "passkey-rotate-verify") {
      if (n.kind !== "passkey-rotate-unlock" || !Object.hasOwn(n, "assertion") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 4)
        throw new y("authorization_result_invalid", "authorization result kind is invalid");
      return {
        kind: "passkey-rotate-unlock",
        assertion: n.assertion,
        prfOutput: Ee(n.prfOutput, "result.prfOutput"),
        prfSalt: Ee(n.prfSalt, "result.prfSalt")
      };
    }
    if (t.kind === "passkey-rotate-create") {
      if (n.kind !== "passkey-rotate-created" || !Object.hasOwn(n, "credentialId") || !Object.hasOwn(n, "registration") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 5 || typeof n.registration != "object" || n.registration === null)
        throw new y("authorization_result_invalid", "authorization result kind is invalid");
      const r = n.prfOutput instanceof Uint8Array ? n.prfOutput : Ee(n.prfOutput, "result.prfOutput"), i = n.prfSalt instanceof Uint8Array ? n.prfSalt : Ee(n.prfSalt, "result.prfSalt");
      return {
        kind: "passkey-rotate-created",
        credentialId: Ee(n.credentialId, "result.credentialId"),
        registration: n.registration,
        prfOutput: r,
        prfSalt: i
      };
    }
    throw new y("authorization_result_invalid", "authorization request kind is invalid");
  }
  return n.kind === "confirmed" ? { kind: "confirmed" } : yg(n);
}
function tn(e, t, n, r = {}) {
  const { onKeepOpen: i, onExpiredWindow: o, knownTarget: a, onPosted: s, onStep2Message: c } = r;
  Pa(t);
  const d = !!i && (!("kind" in e) || e.kind === "passkey-rotate-authorize"), l = "kind" in e && e.kind === "protected-hd-wallet" ? e : void 0, u = "kind" in e && e.kind === "standard-reveal" ? e : void 0, f = "kind" in e && e.kind === "standard-upgrade" ? e : void 0, p = "kind" in e && e.kind === "standard-upgrade-key" ? e : void 0, h = "kind" in e && e.kind === "standard-upgrade-key-verify" ? e : void 0, g = "kind" in e && e.kind === "passkey-rotate-authorize" ? e : void 0, w = "kind" in e && e.kind === "passkey-rotate-create" ? e : void 0, m = "kind" in e && e.kind === "passkey-rotate-verify" ? e : void 0;
  if (l && qi(l), u && zn(u.context), f && mn(f.context), p && ct(p.context.expiresAt), h && ct(h.context.expiresAt, Date.now(), 33e4), g && Gt(g.context.expiresAt), w && (!Number.isFinite(w.expiresAtMs) || w.expiresAtMs <= Date.now()))
    throw new y("context_expired", "passkey rotation expired", !0);
  m && Gt(m.context.expiresAt);
  const v = n ?? bx(), x = `avibe-vault-authorization-${v}`;
  return new Promise((b, k) => {
    let K = null, U = !1, L = null, B = null, N = null, F = null;
    const T = (S) => {
      if (!(w && w.interactiveStep2 && K && !K.closed)) return !1;
      const P = w.mode ?? "replace";
      try {
        K.postMessage(
          {
            type: "passkey-rotate-step2-expired",
            build: ye,
            id: v,
            outcome: "unknown",
            flow: P
          },
          window.location.origin
        );
      } catch {
      }
      const O = K, $ = {
        id: v,
        target: O,
        isOpen: () => !O.closed,
        dismiss: () => {
          try {
            O.closed || O.postMessage(
              { type: "authorization-dismiss", build: ye, id: v },
              window.location.origin
            );
          } catch {
          }
        }
      };
      return E(() => {
        o?.($), k(
          new y(
            "passkey_rotate_expired",
            "passkey rotation expired",
            !0,
            void 0,
            typeof S == "boolean" ? { madePasskey: S } : void 0
          )
        );
      }, !0), !0;
    }, I = () => {
      const S = Le(t);
      S instanceof y && (S.code === "passkey_rotate_expired" || S.code === "context_expired") && T(S.madePasskey) || E(() => k(S));
    }, _ = () => E(() => k(new y("authorization_cancelled", "requesting sandbox was unloaded", !0))), A = () => new y("authorization_window_closed", "authorization window was closed", !0), C = (S) => {
      K = S, B = setInterval(() => {
        !S.closed || N || (N = setTimeout(() => E(() => k(A())), 2500));
      }, 500);
    }, R = (S) => {
      if (S.origin !== window.location.origin) return;
      const P = S.data;
      if (!(!P || P.id !== v || !vi(P.build)) && (!K && n && P.type === "authorization-ready" && S.source && (F && clearTimeout(F), F = null, C(S.source)), S.source === K)) {
        if (P.type === "authorization-ready") {
          F && clearTimeout(F), F = null;
          try {
            const O = d && (!("kind" in e) || e.kind === "passkey-rotate-authorize") ? { ...e, keepOpen: !0 } : e;
            K?.postMessage(
              {
                type: "authorization-request",
                build: ye,
                id: v,
                request: VR(O)
              },
              window.location.origin
            ), s?.();
          } catch (O) {
            E(() => k(O));
          }
        } else if (P.type === "authorization-approved")
          try {
            const O = GR(P.result, e);
            if (d && i) {
              const $ = K, z = {
                id: v,
                target: $,
                isOpen: () => !$.closed,
                dismiss: () => {
                  try {
                    $.closed || $.postMessage({ type: "authorization-dismiss", build: ye, id: v }, window.location.origin);
                  } catch {
                  }
                }
              };
              E(() => {
                i(z), b(O);
              }, !0);
            } else E(() => b(O));
          } catch (O) {
            E(() => k(O));
          }
        else if (P.type === "authorization-error")
          E(() => k(new y(P.code, P.message, !!P.retryable, P.diagnostics)));
        else if (c && (P.type === "passkey-rotate-step2-created-notice" || P.type === "passkey-rotate-step2-attempt" || P.type === "passkey-rotate-step2-error" || P.type === "passkey-rotate-step2-confirm-legacy-apple" || P.type === "passkey-rotate-step2-revoke")) {
          const O = () => {
            if (!K) return;
            const $ = K;
            return {
              id: v,
              target: $,
              isOpen: () => !$.closed,
              dismiss: () => {
                try {
                  $.closed || $.postMessage(
                    { type: "authorization-dismiss", build: ye, id: v },
                    window.location.origin
                  );
                } catch {
                }
              }
            };
          };
          c(P, {
            post: ($) => {
              try {
                K && !K.closed && K.postMessage({ ...$, build: ye }, window.location.origin);
              } catch {
              }
            },
            resolve: ($, z = !1) => {
              const H = z ? O() : void 0;
              E(() => {
                H && i && i(H), b($);
              }, z);
            },
            reject: ($, z = !1) => {
              const H = z ? O() : void 0;
              E(() => {
                H && o && o(H), k($);
              }, z);
            },
            getHandle: O
          });
        }
      }
    }, E = (S, P = !1) => {
      if (!U) {
        U = !0, L && clearTimeout(L), B && clearInterval(B), N && clearTimeout(N), F && clearTimeout(F), window.removeEventListener("message", R), window.removeEventListener("pagehide", _), t?.removeEventListener("abort", I);
        try {
          !P && K && !K.closed && K.close();
        } catch {
        }
        S();
      }
    };
    if (window.addEventListener("message", R), window.addEventListener("pagehide", _, { once: !0 }), n && a) {
      if (a.closed) {
        E(() => k(A()));
        return;
      }
      C(a), F = setTimeout(() => E(() => k(A())), lg);
    } else if (n)
      F = setTimeout(() => E(() => k(A())), lg);
    else {
      const S = window.open(qR(v), x, "popup,width=520,height=760");
      if (!S) {
        E(() => k(new y("authorization_popup_blocked", "authorization window was blocked", !0)));
        return;
      }
      S.focus(), C(S);
    }
    if (L = setTimeout(
      () => {
        T() || E(() => k(new y("authorization_window_timeout", "authorization window timed out", !0)));
      },
      l ? qi(l) : u ? Math.min(or, zn(u.context)) : f ? Math.min(or, mn(f.context)) : p ? Math.min(or, ct(p.context.expiresAt)) : h ? Math.min(or, ct(h.context.expiresAt, Date.now(), 33e4)) : g ? Math.min(or, Gt(g.context.expiresAt)) : w ? Math.min(or, Math.max(1, w.expiresAtMs - Date.now())) : m ? Math.min(or, Gt(m.context.expiresAt)) : or
    ), t) {
      if (t.aborted) {
        I();
        return;
      }
      t.addEventListener("abort", I, { once: !0 });
    }
  });
}
function ZR(e) {
  return e === 0 ? "context.oneTime" : e % 60 === 0 ? Ye("context.minutes", { count: e / 60 }) : Ye("context.seconds", { count: e });
}
function ms(e, t, n = "access") {
  const r = [];
  e.sessionLabel && r.push({ label: "context.session", value: Be(e.sessionLabel) }), e.command && r.push({ label: "context.command", value: Be(e.command), variant: "command" }), e.egress && r.push({ label: n === "sign" ? "context.signReturns" : "context.egress", value: Be(e.egress) });
  const i = [
    ...e.source?.env?.map((o) => Be(`${ee(n === "sign" ? "context.sourceRequestedName" : "context.sourceEnv")}: ${o}`)) ?? [],
    ...e.source?.tags?.map((o) => Be(`${ee("context.sourceTag")}: ${o}`)) ?? [],
    ...e.source?.skills?.map((o) => Be(`${ee("context.sourceSkill")}: ${o}`)) ?? []
  ];
  return i.length > 0 && r.push({ label: "context.source", values: i, variant: "chips" }), t?.agentFingerprint && r.push({ label: "context.agent", value: Be(t.agentFingerprint), variant: "mono" }), t?.grantId && r.push({ label: "context.grant", value: Be(t.grantId), variant: "mono" }), e.grantTtlSeconds !== void 0 && r.push({ label: "context.agentAccess", value: ZR(e.grantTtlSeconds) }), r.push({
    label: "context.secrets",
    values: e.secrets.map(
      (o) => Be(`${o.name} · ${ee(o.kind === "static" ? "context.kindStatic" : "context.kindKeypair")}`)
    ),
    variant: "chips",
    tone: "warning"
  }), { rows: r };
}
function dh(e) {
  return e instanceof y && e.code === "authorization_window_closed";
}
async function YR(e, t, n, r) {
  let i = !1;
  const o = () => {
    i = !0, r();
  }, a = (s) => i && (s instanceof y && (s.code === "authorization_window_closed" || s.code === "authorization_window_timeout") || s instanceof Error && s.message === "operation-superseded");
  if (!(t?.isOpen() && await St(async (c) => {
    const d = Zn([c, n]);
    try {
      return await tn(e, d.signal, t.id, { knownTarget: t.target, onPosted: o }), !0;
    } catch (l) {
      if (a(l)) return !0;
      if (i || !dh(l)) throw l;
      return !1;
    } finally {
      d.cleanup();
    }
  })))
    try {
      await St(async (s) => {
        const c = Zn([s, n]);
        try {
          await Xe(
            { title: "reveal.openWindowTitle", subtitle: Be(e.name), body: e.rows.length === 1 ? "reveal.openWindowBodyOne" : "reveal.openWindowBody", confirmLabel: "reveal.openWindow" },
            c.signal,
            void 0,
            async () => {
              try {
                await tn(e, c.signal, void 0, { onPosted: o });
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
function XR(e) {
  return e instanceof Error && e.message === "vault-locked";
}
function JR(e) {
  return e instanceof Error && e.message === "vault-operation-aborted";
}
function vx(e, t) {
  return XR(e) ? !0 : JR(e) && en(t).state === "locked";
}
async function QR(e, t = ht(), n) {
  await Z0({ wrapMeta: e, currentRpId: Ge(), policy: t, abortSignal: n });
}
async function e8(e, t = ht()) {
  await St((n) => QR(e, t, n));
}
async function lh(e) {
  let t;
  try {
    await gl({
      ...e,
      passkey: "unlock",
      ...e.abortSignal ? { onUnlocked: (n) => {
        t = n, e.onUnlocked?.(n);
      } } : {}
    });
  } catch (n) {
    throw e.abortSignal ? (t?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), t?.release()) : en(e.wrapMeta).state === "unlocked" && Ut({ broadcast: !0, reason: "manual-lock" }), n;
  } finally {
    e.onUnlocked || t?.release();
  }
}
async function t8(e, t) {
  if (en(e).state !== "unlocked") {
    if (!e) throw new Error("vault-locked");
    await e8(e);
  }
  return await Yi(t, { renewOnSuccess: !0, ...e ? { expectedWrapMeta: e } : {} });
}
async function kx(e) {
  const t = en(e.bindRoot ? void 0 : e.wrapMeta).state, n = ht(), r = Ck({ tier: e.tier, vaultState: t, policy: n });
  let i = !1, o;
  const a = async () => {
    const c = e.bindRoot ? oa(e.wrapMeta) : void 0;
    try {
      await lh({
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
  }, s = async (c, d = !1) => {
    let l = !1;
    try {
      o?.assertCurrent();
      const u = await Yi(
        async (f, p, h) => {
          const g = await e.buildPrompt(f, p, h);
          return r.confirm && !d && (await gl({
            ...g,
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
      throw !e.bindRoot && i && !l && en().state === "unlocked" && Ut({ broadcast: !0, reason: "manual-lock" }), u;
    }
  };
  try {
    return r.passkey === "unlock" ? (await a(), await s("none", !0)) : await s(r.passkey === "uv" ? "uv" : "none");
  } catch (c) {
    if (!e.bindRoot && r.passkey !== "unlock" && vx(c, e.wrapMeta))
      return await a(), await s("none", !0);
    throw e.bindRoot && o?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), c;
  } finally {
    o?.release();
  }
}
function Ue(e, t) {
  if (e instanceof y) return e;
  if (wd(e)) return new y("passkey_cancelled", "passkey-cancelled", !0);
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
function n8(e) {
  return J(new TextEncoder().encode(JSON.stringify(e))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function r8(e) {
  return mx(JSON.parse(new TextDecoder().decode(j(e))));
}
function i8(e, t) {
  return Ig("setup", e, wx(), { req: n8(t) });
}
function pu(e) {
  const t = Gn(e);
  return {
    credentialId: Ee(t.credentialId, "credentialId"),
    ...t.authzRegistration !== void 0 ? { authzRegistration: t.authzRegistration } : {}
  };
}
function ml(e) {
  return `${TR}${e}`;
}
function bl(e) {
  return `${CR}${e}`;
}
function wg(e) {
  try {
    localStorage.removeItem(ml(e)), localStorage.removeItem(bl(e));
  } catch {
  }
}
function o8(e, t) {
  try {
    localStorage.setItem(ml(e), JSON.stringify({ build: ye, result: t })), localStorage.removeItem(bl(e));
  } catch {
  }
}
function a8(e, t) {
  try {
    localStorage.setItem(
      bl(e),
      JSON.stringify({ build: ye, code: t.code, message: t.message, retryable: t.retryable })
    ), localStorage.removeItem(ml(e));
  } catch {
  }
}
function xx(e) {
  if (window.self === window.top)
    return yp({
      rpId: Ge(),
      vaultUserHandle: e.vaultUserHandle,
      displayName: e.displayName,
      authzCreationOptions: e.authzCreationOptions
    });
  const t = bx(), n = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${hx}${t}`);
  let r = null;
  return wg(t), new Promise((i, o) => {
    let a = !1, s = null, c = null, d = null;
    const l = () => u(() => o(new y("setup_window_closed", "requesting sandbox was unloaded", !0))), u = (g) => {
      if (!a) {
        a = !0, s && clearTimeout(s), c && clearInterval(c), d && clearTimeout(d), window.removeEventListener("visibilitychange", p), window.removeEventListener("focus", p), window.removeEventListener("storage", p), window.removeEventListener("message", h), window.removeEventListener("pagehide", l), n?.close(), wg(t);
        try {
          r?.close();
        } catch {
        }
        g();
      }
    }, f = () => {
      let g = null, w = null;
      try {
        g = localStorage.getItem(ml(t)), w = localStorage.getItem(bl(t));
      } catch {
        return !1;
      }
      if (g) {
        try {
          const m = Gn(JSON.parse(g));
          if (!vi(m.build)) throw new y("sandbox_build_mismatch");
          const v = pu(m.result);
          u(() => i(v));
        } catch (m) {
          const v = m instanceof Error ? m.message : "stored setup result is invalid";
          u(() => o(new y("setup_storage_invalid", v)));
        }
        return !0;
      }
      if (w) {
        try {
          const m = Gn(JSON.parse(w));
          if (!vi(m.build)) throw new y("sandbox_build_mismatch");
          u(
            () => o(new y(Ee(m.code, "code"), gx(m.message, "message"), !!m.retryable))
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
      !w || w.id !== t || !vi(w.build) || (w.type === "setup-created" ? u(() => i(pu(w.result))) : w.type === "setup-error" && u(() => o(new y(w.code, w.message, !!w.retryable))));
    };
    if (s = setTimeout(() => {
      f() || u(() => o(new y("setup_window_timeout", "setup window timed out", !0)));
    }, OR), c = setInterval(() => {
      !r?.closed || d || f() || (d = setTimeout(() => {
        f() || u(() => o(new y("setup_window_closed", "setup window was closed", !0)));
      }, 2500));
    }, 500), n && (n.onmessage = (g) => {
      const w = g.data;
      !w || w.id !== t || !vi(w.build) || (w.type === "setup-created" ? u(() => i(pu(w.result))) : w.type === "setup-error" && u(() => o(new y(w.code, w.message, !!w.retryable))));
    }), window.addEventListener("visibilitychange", p), window.addEventListener("focus", p), window.addEventListener("storage", p), window.addEventListener("message", h), window.addEventListener("pagehide", l, { once: !0 }), r = window.open(i8(t, e), "avibe-vault-setup", "popup,width=440,height=620"), !r) {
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
function Pa(e) {
  if (e?.aborted) throw Le(e);
}
function uh() {
  const e = window.navigator ?? globalThis.navigator;
  return e ? /iP(?:hone|ad|od)/.test(e.userAgent) || e.platform === "MacIntel" && e.maxTouchPoints > 1 : !1;
}
function gg(e) {
  return uh() && b0(e);
}
async function Sx(e, t, n, r, i = ht()) {
  const o = Cu();
  let a, s;
  try {
    Pa(r), a = (await jo([{ credentialId: n.credentialId, prfSalt: o }], t, r)).prfOutput, Pa(r), s = ts();
    const d = await Yf(s, [{ kind: "passkey", prfOutput: a, prfSalt: o, credentialId: n.credentialId }]);
    Pa(r);
    let l = ns(d, {
      rpId: t,
      vaultUserHandle: e.vaultUserHandle
    });
    e.rootMetadata && (l = Mo(l, await No(s, e.rootMetadata, l)), Pa(r));
    const u = a0({
      vmk: s,
      wrapMeta: l,
      freshSetup: !e.existingProtectedVault,
      scopeId: NE(e.vaultUserHandle),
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
function s8(e, t, n) {
  return St((r) => {
    const i = sn(
      "setup.title",
      "setup.subtitle",
      "setup.iframeBody"
    ), o = kt("setup.createPasskey"), a = Ed("setup.ready");
    return pe(i.card, o), pe(i.card, a), new Promise((s, c) => {
      let d = !1, l = "create", u = null, f = e.registrationSurface === "top-level";
      const p = (k) => {
        d || (d = !0, r.removeEventListener("abort", w), cl(), k());
      }, h = (k) => {
        p(() => c(k));
      }, g = (k) => {
        d || (l = "create", u = null, ne(o, "setup.createPasskey"), o.disabled = !1, ne(a, k));
      }, w = () => {
        h(Le(r));
      }, m = (k) => {
        if (k instanceof y && k.code === "setup_popup_blocked") {
          g("setup.popupBlocked");
          return;
        }
        h(k);
      }, v = () => {
        f = !0, o.disabled = !0, ne(a, "setup.popupPrompt");
        let k;
        try {
          k = xx(e);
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
        o.disabled = !0, ne(a, "setup.passkeyPrompt"), Sx(e, t, k, r, n).then(
          (K) => p(() => s(K)),
          (K) => h(K)
        );
      }, b = () => {
        o.disabled = !0, ne(a, "setup.passkeyPrompt");
        let k;
        try {
          k = yp({
            rpId: t,
            vaultUserHandle: e.vaultUserHandle,
            displayName: e.displayName,
            authzCreationOptions: e.authzCreationOptions
          });
        } catch (K) {
          if (gg(K)) {
            v();
            return;
          }
          h(K);
          return;
        }
        k.then(
          (K) => x(K),
          (K) => {
            if (gg(K)) {
              v();
              return;
            }
            h(K);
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
async function c8(e) {
  const t = mx(e);
  try {
    const n = Ge(), r = t.policy ?? ht(), i = window.self !== window.top ? await s8(t, n, r) : await Sx(t, n, await xx(t), void 0, r), o = t.policy ? sp(r) : ht();
    return { ...i, policy: o };
  } catch (n) {
    throw Ue(n, "setup_failed");
  }
}
async function d8(e) {
  const t = NR(e);
  try {
    const n = Ge(), r = t.policy ?? ht(), i = await St(async (a) => {
      let s;
      if (await Xe(
        {
          title: "unlock.sessionTitle",
          subtitle: Ye("unlock.sessionSubtitle", {
            minutes: r.windowSeconds / 60
          }),
          body: "unlock.sessionBody",
          confirmLabel: "common.continue"
        },
        a,
        void 0,
        async () => {
          s = await Z0({
            wrapMeta: t.wrapMeta,
            currentRpId: n,
            abortSignal: a,
            policy: r,
            ...t.preferredCredentialId ? { preferredCredentialId: t.preferredCredentialId } : {}
          });
        }
      ), !s) throw new Error("vault unlock did not complete");
      return s;
    }), o = t.policy ? sp(r) : ht();
    return { ...i, policy: o };
  } catch (n) {
    throw Ue(n, "unlock_failed");
  }
}
async function l8(e) {
  const t = TP(e);
  t.wrapMeta && lp(t.wrapMeta);
  try {
    if (t.kind === "static" && !ht().parentValueSealAllowed)
      throw new y("parent_value_seal_disabled", "parent-value sealing is disabled by policy");
    return await t8(t.wrapMeta, async (n, r) => ({ ...t.kind === "static" ? await v3({ name: t.name, value: t.value, vmk: n, wrapMeta: r }) : await k3({ name: t.name, curve: t.curve, vmk: n, wrapMeta: r }), establishingVmk: Ku() }));
  } catch (n) {
    throw Ue(n, "seal_failed");
  }
}
async function u8(e, t) {
  try {
    const n = ux(e), r = t.takeAuthorizationWindow();
    if (!r) throw new y("invalid_payload", "sealHdWallet requires a parent-opened authorization window");
    const i = oa(n.wrapMeta, { surviveAutoLock: !0 });
    let o = !1;
    const a = { ...n, kind: "protected-hd-wallet", deadlineAt: Date.now() + lx };
    try {
      const s = await St(async (c) => {
        const d = Zn([c, i.signal]);
        try {
          i.assertCurrent();
          const l = await tn(a, d.signal, r);
          i.assertCurrent();
          const u = zd(l, a);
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
async function f8(e, t) {
  const n = eR(e);
  let r, i = !1;
  try {
    const o = n.items.map((u) => {
      const f = Ct(u.material.envelope);
      if (!qp(f.recordMetadata)) throw new Error("only static protected records can be revealed as plaintext");
      return bp({ context: u.context, expectedPurpose: "reveal", secret: { name: u.material.name, kind: "static" } }), { item: u, ...f };
    }), a = o[0].vmkWrapMeta;
    if (o.some((u) => u.vmkWrapMeta !== a)) throw new y("invalid_payload", "reveal items must share one VMK context");
    const s = n.items.map((u) => u.context), c = (u) => {
      const { secrets: f, ...p } = u.display;
      return re(p);
    };
    if (s.some((u) => c(u) !== c(s[0])))
      throw new y("invalid_payload", "reveal items must share one request display");
    const d = { ...s[0].display, secrets: s.flatMap((u) => u.display.secrets) }, l = (u) => {
      for (const f of n.items)
        kd({ context: f.context, rootMetadata: u, expectedPurpose: "reveal" }), ax(f);
    };
    return await kx({
      tier: "R2",
      wrapMeta: a,
      bindRoot: !0,
      parentSurface: t.latestSurface,
      authorizationWindow: t.takeAuthorizationWindow,
      keepOpen: (u) => {
        r?.dismiss(), r = u;
      },
      lockedPrompt: {
        title: n.items.length > 1 ? "reveal.showSecretTitle" : "reveal.showConfirmTitle",
        subtitle: Be(n.secret),
        body: n.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: ms(d),
        label: "common.continue"
      },
      buildPrompt: async (u, f) => (l(await Wn(f, u)), Wo(s), {
        title: n.items.length > 1 ? "reveal.showSecretTitle" : "reveal.showConfirmTitle",
        subtitle: Be(n.secret),
        body: n.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: ms(d),
        challenge: await fg(s.map((p) => al(p)).join(`
`)),
        label: "common.continue"
      }),
      operation: async (u, f, p) => {
        const h = await Wn(f, u);
        p.assertCurrent(), l(h), Wo(s);
        const g = [];
        try {
          for (const b of o)
            g.push(await Zt(b.sealed, u, xn(b.item.material.name, b.recordMetadata))), p.assertCurrent();
          l(h), await as(s), p.assertCurrent(), l(h);
          const w = r;
          r = void 0;
          const m = ht().strictApprovals, v = [];
          for (const [b, k] of o.entries()) {
            const K = k.item.field ?? n.defaultFieldLabel;
            v.push({
              ...K !== void 0 ? { label: K } : {},
              value: new TextDecoder().decode(g[b]),
              ...k.item.fieldType !== void 0 ? { fieldType: k.item.fieldType } : {},
              ...m ? { copyChallenge: await fg(`reveal-copy:${k.item.context.requestId}:${k.item.material.name}`) } : {}
            });
          }
          const x = en().expiresAt;
          await YR({ kind: "protected-display", name: n.secret, rows: v, wrapMeta: f, ...x !== void 0 ? { notAfter: x } : {} }, w, p.signal, () => {
            i = !0;
          });
        } finally {
          for (const w of g) w.fill(0);
        }
        return { completed: !0 };
      }
    });
  } catch (o) {
    if (i && o instanceof Error && ["vault-operation-aborted", "operation-superseded"].includes(o.message)) return { completed: !0 };
    throw Ue(o, "reveal_failed");
  } finally {
    r?.dismiss();
  }
}
async function p8(e, t) {
  try {
    const n = l3(e), { request: r, unpacked: { vmkWrapMeta: i } } = n, o = (a) => {
      const s = r.context.display.sessionLabel;
      if (!a.review && a.display === void 0) throw new y("invalid_payload", "signing request has no reviewable content");
      return {
        title: "sign.title",
        subtitle: Be(r.material.name),
        ...a.review ? { review: a.review, ...s ? { reviewSession: s } : {} } : { body: Be(a.display ?? "") },
        details: ms(r.context.display, void 0, "sign"),
        label: "sign.confirm"
      };
    };
    if (n.hd || li(r.signingContext)) {
      const a = !ht().strictApprovals;
      let s, c;
      try {
        if (en().state !== "unlocked") {
          const d = oa(i);
          try {
            await lh({
              title: n.hd ? "hd.unlockTitle" : "unlock.sessionTitle",
              subtitle: Be(r.material.name),
              body: a ? n.hd ? "hd.unlockBody" : "sign.unlockBody" : n.hd ? "hd.unlockBodyStrict" : "unlock.sessionBody",
              label: "common.continue",
              wrapMeta: i,
              policy: ht(),
              abortSignal: d.signal,
              onUnlocked: (l) => {
                s = l;
              },
              ...a ? { keepOpen: (l) => {
                c = l;
              } } : {},
              parentSurface: t.latestSurface,
              authorizationWindow: t.takeAuthorizationWindow
            });
          } finally {
            d.release();
          }
        }
        return s?.assertCurrent(), await Yi(async (d, l, u) => {
          const f = await Kw(n, d, l);
          u.assertCurrent();
          const p = a && s !== void 0 && c !== void 0, h = c;
          return c = void 0, await gl({
            ...o(f),
            wrapMeta: l,
            ...p && h ? { passkey: "none", keptWindow: h } : { passkey: "uv", challenge: new Uint8Array(n.challenge), authorizationWindow: t.takeAuthorizationWindow },
            abortSignal: u.signal,
            parentSurface: t.latestSurface
          }), p && s.assertCurrent(), u.assertCurrent(), Hw(n, d, l, u.assertCurrent);
        }, { renewOnSuccess: !1, expectedWrapMeta: i, beforeSuccess: () => as([r.context]) });
      } catch (d) {
        throw s?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), d;
      } finally {
        c?.dismiss(), s?.release();
      }
    }
    return await kx({
      tier: "R3",
      wrapMeta: i,
      parentSurface: t.latestSurface,
      authorizationWindow: t.takeAuthorizationWindow,
      lockedPrompt: o(n.verified),
      // Shown only after the daemon signature, expiry and replay state are
      // verified with the vault key, from content re-derived at that moment.
      buildPrompt: async (a, s) => ({
        ...o(await Kw(n, a, s)),
        challenge: new Uint8Array(n.challenge)
      }),
      operation: (a, s) => Hw(n, a, s),
      beforeSuccess: () => as([r.context])
    });
  } catch (n) {
    throw Ue(n, "sign_failed");
  }
}
async function h8(e, t) {
  const n = MR(e);
  try {
    const i = Ct(n.items[0].material.envelope).vmkWrapMeta;
    for (const f of n.items) {
      const p = Ct(f.material.envelope);
      if (p.vmkWrapMeta !== i) throw new y("invalid_payload", "approveRelease items must share one VMK context");
      if (!qp(p.recordMetadata)) throw new y("invalid_payload", "approveRelease only supports static protected records");
    }
    const o = Ok(n.items), a = en(i).state, s = ht(), c = Ck({ tier: "R2", vaultState: a, policy: s });
    let d = !1;
    const l = async () => {
      await lh({
        title: "release.title",
        subtitle: Ye("release.subtitle", { count: n.items.length }),
        details: ms(o.display, o.recipient),
        label: "release.confirm",
        wrapMeta: i,
        policy: s,
        parentSurface: t.latestSurface,
        authorizationWindow: t.takeAuthorizationWindow
      }), d = !0;
    }, u = async (f, p = !1) => {
      let h = !1, g;
      try {
        const w = await Yi(
          async (m, v, x) => {
            const b = await S3({
              items: n.items,
              vmk: m,
              wrapMeta: v,
              consumeReplayIds: !1,
              onApprovalAccepted: (k) => {
                g = k;
              },
              confirm: (k) => !c.confirm || p ? Promise.resolve() : gl({
                title: "release.title",
                subtitle: Ye("release.subtitle", { count: n.items.length }),
                details: ms(k.display, k.recipient),
                challenge: k.challenge,
                label: "release.confirm",
                wrapMeta: v,
                passkey: f,
                abortSignal: x.signal,
                parentSurface: t.latestSurface,
                authorizationWindow: t.takeAuthorizationWindow
              })
            });
            return x.assertCurrent(), b;
          },
          {
            renewOnSuccess: c.renewOnSuccess,
            beforeSuccess: () => as(n.items.map((m) => m.context), g)
          }
        );
        return h = !0, w;
      } catch (w) {
        throw d && !h && en().state === "unlocked" && Ut({ broadcast: !0, reason: "manual-lock" }), w;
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
    throw Ue(r, "approve_release_failed");
  }
}
async function y8(e, t, n) {
  let r, i;
  if (await St(async (o) => {
    ri(e);
    const a = {
      kind: "signing-policy-downgrade",
      context: e,
      ...n ? { prfProbe: n } : {}
    }, s = async (l) => {
      ri(e);
      const u = await tn(a, o, l);
      if (u.kind !== "assertion") throw new y("authorization_result_invalid", "policy assertion is missing");
      if (r = rf(u.assertion, e), n) {
        if (!u.prfProbe) throw new y("authorization_result_invalid", "policy prfProbe result is missing");
        i = u.prfProbe;
      }
    }, c = t.takeAuthorizationWindow();
    if (c) {
      await s(c);
      return;
    }
    ri(e);
    const d = x0(e);
    await Xe(
      d,
      o,
      (l) => vt({
        uiShowPending: bt,
        parentSurface: () => t.latestSurface(),
        visibilityTarget: l,
        requireParentSurface: !0
      }),
      () => s()
    );
  }), !r) throw new y("authorization_result_invalid", "policy assertion is missing");
  return { assertion: rf(r, e), ...i ? { prfProbe: i } : {} };
}
async function w8(e, t) {
  try {
    const { context: n, prfProbe: r } = C3(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), { assertion: i, prfProbe: o } = await y8(n, t, r);
    return { challengeId: n.challengeId, assertion: i, ...o ? { prfProbe: o } : {} };
  } catch (n) {
    throw Ue(n, "policy_authorization_failed");
  }
}
async function g8(e, t, n) {
  let r, i;
  if (await St(async (o) => {
    zn(e);
    const a = {
      kind: "standard-reveal",
      context: e,
      ...n ? { prfProbe: n } : {}
    }, s = async (l) => {
      zn(e);
      const u = await tn(a, o, l);
      if (u.kind !== "assertion") throw new y("authorization_result_invalid", "standard reveal assertion is missing");
      if (r = of(u.assertion, e), n) {
        if (!u.prfProbe) throw new y("authorization_result_invalid", "standard reveal prfProbe result is missing");
        i = u.prfProbe;
      }
    }, c = t.takeAuthorizationWindow();
    if (c) {
      await s(c);
      return;
    }
    zn(e);
    const d = E0(e);
    await Xe(
      d,
      o,
      (l) => vt({
        uiShowPending: bt,
        parentSurface: () => t.latestSurface(),
        visibilityTarget: l,
        requireParentSurface: !0
      }),
      () => s()
    );
  }), !r) throw new y("authorization_result_invalid", "standard reveal assertion is missing");
  return { assertion: of(r, e), ...i ? { prfProbe: i } : {} };
}
async function m8(e, t) {
  try {
    const { context: n, prfProbe: r } = z3(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), { assertion: i, prfProbe: o } = await g8(n, t, r);
    return { challengeId: n.challengeId, assertion: i, ...o ? { prfProbe: o } : {} };
  } catch (n) {
    throw Ue(n, "standard_reveal_authorization_failed");
  }
}
async function b8() {
  try {
    return await rO();
  } catch (e) {
    throw Ue(e, "standard_upgrade_begin_failed");
  }
}
function _x(e, t) {
  const n = Xr(e);
  if (n.length === 0) throw new Error("passkey-not-configured");
  const r = n.filter(
    (c) => typeof c.credentialId == "string" && t.some((d) => d.credentialId === c.credentialId)
  );
  if (r.length === 0)
    throw new y("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = r[0].prfSalt, o = r.filter((c) => te(c.prfSalt, i)), a = [], s = [];
  for (const c of o) {
    const d = j(c.credentialId);
    if (!a.some((l) => te(l, d)) && (a.push(d), s.push(c.credentialId), s.length === 2))
      break;
  }
  return {
    credentialId: s[0],
    ...s.length > 1 ? { credentialIds: s } : {},
    prfSalt: J(i)
  };
}
async function v8(e, t, n, r) {
  vc(e, t);
  const i = iO(e), o = Ao(n);
  let a;
  o || (a = _x(n, t.factors));
  let s;
  const c = a ? void 0 : oa(n);
  let d;
  try {
    if (await St(async (u) => {
      const f = Zn([u, i, ...c ? [c.signal] : []]);
      try {
        mn(t), vc(e, t), c?.assertCurrent();
        const p = {
          kind: "standard-upgrade",
          context: t,
          ...a ? { prfUnlock: a } : {}
        }, h = async (m) => {
          mn(t), vc(e, t), c?.assertCurrent();
          const v = await tn(p, f.signal, m);
          if (f.signal.aborted) throw Le(f.signal);
          if (vc(e, t), c?.assertCurrent(), a) {
            if (v.kind !== "standard-upgrade-unlock")
              throw new y("authorization_result_invalid", "standard upgrade unlock assertion is missing");
            const x = Ma(v.assertion, t);
            if (await oO(e, n, async () => {
              await Is({
                wrapMeta: n,
                currentRpId: Ge(),
                assertion: {
                  prfOutput: j(v.prfOutput),
                  prfSalt: j(v.prfSalt),
                  ...ji(x)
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
          if (!Ao(n)) throw new Error("vault-locked");
          s = Ma(v.assertion, t);
        }, g = r.takeAuthorizationWindow();
        if (g) {
          await h(g);
          return;
        }
        mn(t);
        const w = I0(t);
        await Xe(
          w,
          f.signal,
          (m) => vt({
            uiShowPending: bt,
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
    const l = Ma(s, t);
    if (a)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !Ao(n)) throw new Error("vault-locked");
    return aO(e, t, n), l;
  } catch (l) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    d?.release(), c?.release();
  }
}
async function k8(e, t) {
  try {
    const n = Z3(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await v8(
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
async function x8(e) {
  const t = Y3(e);
  try {
    return await Yi(
      async (n, r) => sO({
        upgradeSessionId: t.upgradeSessionId,
        requestId: t.requestId,
        items: t.items,
        vmk: n,
        wrapMeta: r
      }),
      { expectedWrapMeta: t.wrapMeta, renewOnSuccess: !0 }
    );
  } catch (n) {
    throw zk(t.upgradeSessionId), Ue(n, "standard_upgrade_complete_failed");
  }
}
function S8(e) {
  const t = X3(e);
  return zk(t.upgradeSessionId), { cancelled: !0 };
}
async function _8() {
  try {
    return await nP();
  } catch (e) {
    throw Ue(e, "standard_upgrade_begin_failed");
  }
}
async function A8(e, t, n, r) {
  uc(e, t);
  const i = rP(e), o = Ao(n);
  let a;
  o || (a = _x(n, t.factors));
  let s;
  const c = a ? void 0 : oa(n);
  let d;
  try {
    if (await St(async (u) => {
      const f = Zn([u, i, ...c ? [c.signal] : []]);
      try {
        ct(t.expiresAt), uc(e, t), c?.assertCurrent();
        const p = {
          kind: "standard-upgrade-key",
          context: t,
          ...a ? { prfUnlock: a } : {}
        }, h = async (m) => {
          ct(t.expiresAt), uc(e, t), c?.assertCurrent();
          const v = await tn(p, f.signal, m);
          if (f.signal.aborted) throw Le(f.signal);
          if (uc(e, t), c?.assertCurrent(), a) {
            if (v.kind !== "standard-upgrade-unlock")
              throw new y("authorization_result_invalid", "standard upgrade key unlock assertion is missing");
            const x = La(v.assertion, t);
            if (await iP(e, n, async () => {
              await Is({
                wrapMeta: n,
                currentRpId: Ge(),
                assertion: {
                  prfOutput: j(v.prfOutput),
                  prfSalt: j(v.prfSalt),
                  ...ji(x)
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
          if (!Ao(n)) throw new Error("vault-locked");
          s = La(v.assertion, t);
        }, g = r.takeAuthorizationWindow();
        if (g) {
          await h(g);
          return;
        }
        ct(t.expiresAt);
        const w = N0(t);
        await Xe(
          w,
          f.signal,
          (m) => vt({
            uiShowPending: bt,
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
    const l = La(s, t);
    if (a)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !Ao(n)) throw new Error("vault-locked");
    return oP(e, t, n), l;
  } catch (l) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    d?.release(), c?.release();
  }
}
async function E8(e, t) {
  try {
    const n = YI(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await A8(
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
async function I8(e) {
  const t = XI(e);
  try {
    return await Yi(
      async (n, r) => aP({
        upgradeSessionId: t.upgradeSessionId,
        requestId: t.requestId,
        blindBox: t.blindBox,
        vmk: n,
        wrapMeta: r
      }),
      { expectedWrapMeta: t.wrapMeta, renewOnSuccess: !0 }
    );
  } catch (n) {
    throw z0(t.upgradeSessionId), Ue(n, "standard_upgrade_complete_failed");
  }
}
function P8(e) {
  const t = JI(e);
  return z0(t.upgradeSessionId), { cancelled: !0 };
}
async function T8(e, t) {
  let n;
  try {
    const { context: r, stagedEnvelope: i } = L0(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), a = Ct(i).vmkWrapMeta;
    return Rs(), As(), Ut({ broadcast: !1, reason: "manual-lock" }), await St(async (s) => {
      ct(r.expiresAt, Date.now(), 33e4);
      const c = {
        kind: "standard-upgrade-key-verify",
        context: r,
        stagedEnvelope: i
      }, d = async (f) => {
        ct(r.expiresAt, Date.now(), 33e4);
        const p = await tn(c, s, f);
        if (s.aborted) throw Le(s);
        if (p.kind !== "unlock")
          throw new y("authorization_result_invalid", "standard upgrade key verification unlock is missing");
        await Is({
          wrapMeta: a,
          currentRpId: Ge(),
          assertion: {
            prfOutput: j(p.prfOutput),
            prfSalt: j(p.prfSalt),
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
      const u = M0(r);
      await Xe(
        u,
        s,
        (f) => vt({
          uiShowPending: bt,
          parentSurface: () => t.latestSurface(),
          visibilityTarget: f,
          requireParentSurface: !0
        }),
        () => d()
      );
    }), n?.assertCurrent(), await Yi(
      async (s, c) => cP({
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
let bs = null, Ro = null, bn = null, uf = null;
function C8(e = !1) {
  const t = Ro;
  if (Ro = null, !(!t || !e)) {
    t.handle.dismiss();
    try {
      t.handle.target.closed || t.handle.target.close();
    } catch {
    }
  }
}
function da() {
  const e = uf;
  uf = null, e?.();
}
function O8(e) {
  da(), uf = LE(e);
}
function fh() {
  bn && bn.abort(new y("authorization_cancelled", "passkey rotation superseded", !0));
  const e = new AbortController();
  return bn = e, e;
}
function ph(e) {
  bn === e && (bn = null);
}
function R8(e) {
  const t = bn;
  bn = null, t?.abort(new y("authorization_cancelled", e, !0));
}
function Mi(e = !0) {
  const t = bs;
  if (bs = null, !!t && (clearTimeout(t.timer), t.cleanup(), e)) {
    t.handle.dismiss();
    try {
      t.handle.target.closed || t.handle.target.close();
    } catch {
    }
  }
}
const Ax = "passkey-rotate-switched-to-revoke";
function B8(e) {
  return e instanceof Error && e.message === Ax;
}
function $8() {
  const e = bn;
  bn = null, e?.abort(new Error(Ax));
}
function Qt(e = "passkey rotation cancelled") {
  R8(e), Mi(!0), da(), oh(e);
}
function Ex(e, t) {
  if (Mi(!0), !t.isOpen()) return;
  const n = sh(e), r = () => Mi(!0);
  n.addEventListener("abort", r, { once: !0 });
  const i = setTimeout(() => {
    Mi(!0), da(), oh("passkey rotation handoff timed out");
  }, sf);
  bs = {
    rotationId: e,
    handle: t,
    timer: i,
    cleanup: () => n.removeEventListener("abort", r)
  };
}
function K8(e) {
  const t = bs;
  if (t) {
    if (t.rotationId !== e) {
      Mi(!0);
      return;
    }
    return bs = null, clearTimeout(t.timer), t.cleanup(), t.handle;
  }
}
function Ix(e) {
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
async function H8(e, t) {
  let n, r;
  try {
    const i = rh(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    De(i.wrapMeta).root_meta === void 0 && Ix(i.context.vaultHost), Qt("passkey rotation superseded"), Rs(), As(), Ut({ broadcast: !0, reason: "manual-lock" });
    const o = LO();
    r = fh(), O8(dp(i.wrapMeta));
    const a = !uh();
    let s;
    if (await St(
      async (f) => {
        const p = Zn([f, r.signal]);
        try {
          Gt(i.context.expiresAt);
          const h = De(i.wrapMeta).copies, g = i.context.mode === "replace" && h.length === 2, w = {
            kind: "passkey-rotate-authorize",
            context: i.context,
            wrapMeta: i.wrapMeta,
            ...i.existingProviderId !== void 0 ? { existingProviderId: i.existingProviderId } : {},
            ...i.uiContext ? { uiContext: i.uiContext } : {},
            ...g ? { twoKey: !0 } : {}
          }, m = async (b) => {
            Gt(i.context.expiresAt);
            const k = await tn(
              w,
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
              throw new y("authorization_result_invalid", "passkey rotation unlock result is missing");
            s = k;
          }, v = t.takeAuthorizationWindow();
          if (v) {
            await m(v);
            return;
          }
          const x = j0(i.context, {
            ...i.existingProviderId !== void 0 ? { existingProviderId: i.existingProviderId } : {},
            ...i.uiContext ? { uiContext: i.uiContext } : {},
            ...g ? { twoKey: !0 } : {}
          });
          await Xe(
            x,
            p.signal,
            (b) => vt({
              uiShowPending: bt,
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
    const c = j(s.prfOutput), d = j(s.prfSalt);
    let l;
    try {
      if (r.signal.aborted) throw Le(r.signal);
      l = await DO({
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
    if (sh(i.context.rotationId).addEventListener("abort", () => da(), { once: !0 }), n) {
      const f = n;
      n = void 0, Ex(i.context.rotationId, f);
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
    throw r && bn === r && Qt("passkey rotation authorize failed"), Ue(i, "passkey_rotate_authorize_failed");
  } finally {
    r && ph(r);
  }
}
function mg(e, t, n) {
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
async function U8(e, t) {
  let n, r, i, o, a, s, c = !1, d = !1, l = !1, u = !1, f = !1;
  C8(!1);
  try {
    n = Jk(e), Nc(n), r = cu(n.rotationId), f = kc(n.rotationId), i = sh(n.rotationId), o = K8(n.rotationId);
  } catch (U) {
    throw U instanceof Co || Qt("passkey rotation create validation failed"), Ue(U, "passkey_rotate_create_failed");
  }
  const p = r.vaultHost, h = r.expiresAtMs, g = r.prfSalt, w = n.existingProviderId ?? r.existingProviderId, m = r.mode === "replace" && r.oldCopyCount === 2, v = r.mode !== void 0, x = fh();
  let b, k = 0, K = !1;
  try {
    if (await St(
      async (N) => {
        const F = new AbortController(), T = () => {
          K || F.abort(Le(i));
        };
        i.aborted ? T() : i.addEventListener("abort", T, { once: !0 });
        const I = Zn([N, F.signal, x.signal]);
        try {
          Nc(n);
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
            ...r.rejectedCredentialIds.length > 0 ? { rejectedCredentialIds: r.rejectedCredentialIds.map((S) => J(S)) } : {},
            ...v ? { retriesRemaining: r.retriesRemaining, interactiveStep2: !0 } : {}
          }, A = (S, P) => {
            if (!I.signal.aborted) {
              if (S.type === "passkey-rotate-step2-created-notice") {
                f = !0, zO(n.rotationId);
                return;
              }
              if (S.type === "passkey-rotate-step2-revoke") {
                if (!m) return;
                try {
                  rx(n.rotationId);
                } catch (O) {
                  P.reject(O);
                  return;
                }
                d = !0, P.resolve({ kind: "passkey-rotate-revoke-chosen" }, !0);
                return;
              }
              if (S.type === "passkey-rotate-step2-confirm-legacy-apple") {
                (async () => {
                  K = !0;
                  try {
                    const O = await jO({
                      rotationId: n.rotationId,
                      attemptId: S.attemptId,
                      confirmedInTopLevelWindow: !0
                    });
                    if (!O) {
                      K = !1;
                      return;
                    }
                    P.post({ type: "passkey-rotate-step2-done", id: S.id }), P.resolve(
                      {
                        kind: "passkey-rotate-step2-completed",
                        result: O
                      },
                      !0
                    );
                  } catch (O) {
                    if (K = !1, O instanceof Co) return;
                    P.reject(O);
                  }
                })();
                return;
              }
              if (S.type === "passkey-rotate-step2-error") {
                if (typeof S.attemptId != "number" || S.attemptId <= k) return;
                k = S.attemptId;
                try {
                  const O = Jw(n), $ = MO({
                    rotationId: n.rotationId,
                    attemptId: O.attemptId,
                    code: S.code,
                    ...S.createdCredentialId ? { rejectedCredentialId: S.createdCredentialId } : {},
                    ...S.fromInvalidState ? { fromInvalidState: !0 } : {}
                  });
                  if (f = f || $.madePasskey || !!S.createdCredentialId, $.keptAlive) {
                    const z = S.code === "passkey_prf_unavailable" ? "unsupported" : S.code === "passkey_same_store_blocked" ? "held" : S.code === "passkey_same_store" || S.code === "passkey_same_store_apple" ? "same-place" : null;
                    P.post({
                      type: "passkey-rotate-step2-feedback",
                      id: S.id,
                      nextAttemptId: O.attemptId + 1,
                      refusal: z,
                      retriesRemaining: $.retriesRemaining,
                      rejectedCredentialIds: $.rejectedCredentialIds.map((H) => J(H))
                    });
                  } else
                    P.post({
                      type: "passkey-rotate-step2-expired",
                      id: S.id,
                      outcome: "unknown",
                      flow: r.mode ?? "replace"
                    }), P.reject(
                      new y("passkey_rotate_expired", "passkey creation retry limit reached", !0, void 0, {
                        madePasskey: f
                      }),
                      !0
                    );
                } catch (O) {
                  if (O instanceof y && O.code === "passkey_rotate_retries_exhausted") {
                    f = f || kc(n.rotationId) || !!S.createdCredentialId, P.post({
                      type: "passkey-rotate-step2-expired",
                      id: S.id,
                      outcome: "unknown",
                      flow: r.mode ?? "replace"
                    }), P.reject(
                      new y("passkey_rotate_expired", "passkey creation retry limit reached", !0, void 0, {
                        madePasskey: f
                      }),
                      !0
                    );
                    return;
                  }
                  P.reject(O);
                }
                return;
              }
              if (S.type === "passkey-rotate-step2-attempt") {
                if (typeof S.attemptId != "number" || S.attemptId <= k) return;
                k = S.attemptId;
                const O = S.prfOutput instanceof Uint8Array ? S.prfOutput : j(S.prfOutput), $ = S.prfSalt instanceof Uint8Array ? S.prfSalt : j(S.prfSalt);
                let z;
                try {
                  z = Jw(n);
                } catch (H) {
                  if (O.fill(0), $.fill(0), H instanceof y && H.code === "passkey_rotate_retries_exhausted") {
                    f = !0, P.post({
                      type: "passkey-rotate-step2-expired",
                      id: S.id,
                      outcome: "unknown",
                      flow: r.mode ?? "replace"
                    }), P.reject(
                      new y("passkey_rotate_expired", "passkey creation retry limit reached", !0, void 0, {
                        madePasskey: !0
                      }),
                      !0
                    );
                    return;
                  }
                  H instanceof Co || P.reject(H);
                  return;
                }
                (async () => {
                  K = !0;
                  try {
                    const H = await Qw({
                      rotationId: n.rotationId,
                      serverNonce: n.serverNonce,
                      vaultUserHandle: n.vaultUserHandle,
                      rpId: Ge(),
                      createdCredential: { credentialId: S.credentialId },
                      createdRegistration: S.registration,
                      ...n.records !== void 0 ? { records: n.records } : {},
                      ...n.existingProviderId !== void 0 ? { existingProviderId: n.existingProviderId } : {},
                      prfOutput: O,
                      prfSalt: $,
                      claimedAttemptId: z.attemptId
                    });
                    P.post({ type: "passkey-rotate-step2-done", id: S.id }), P.resolve(
                      {
                        kind: "passkey-rotate-step2-completed",
                        result: { ...H, registration: S.registration }
                      },
                      !0
                    );
                  } catch (H) {
                    if (K = !1, H instanceof Fk && Oo()) {
                      f = !0;
                      const D = cu(n.rotationId);
                      P.post({
                        type: "passkey-rotate-step2-feedback",
                        id: S.id,
                        nextAttemptId: H.attemptId + 1,
                        refusal: "legacy-apple-unconfirmed",
                        confirmAttemptId: H.attemptId,
                        retriesRemaining: D.retriesRemaining,
                        rejectedCredentialIds: D.rejectedCredentialIds.map((W) => J(W))
                      });
                      return;
                    }
                    if (H instanceof y && To(H.code) && Oo()) {
                      f = !0;
                      const D = cu(n.rotationId);
                      P.post({
                        type: "passkey-rotate-step2-feedback",
                        id: S.id,
                        nextAttemptId: z.attemptId + 1,
                        refusal: H.code === "passkey_prf_unavailable" ? "unsupported" : "same-place",
                        retriesRemaining: D.retriesRemaining,
                        rejectedCredentialIds: D.rejectedCredentialIds.map((W) => J(W))
                      });
                      return;
                    }
                    if (H instanceof y && To(H.code)) {
                      f = !0, P.post({
                        type: "passkey-rotate-step2-expired",
                        id: S.id,
                        outcome: "unknown",
                        flow: r.mode ?? "replace"
                      }), P.reject(
                        new y("passkey_rotate_expired", "passkey creation retry limit reached", !0, void 0, {
                          madePasskey: !0
                        }),
                        !0
                      );
                      return;
                    }
                    P.reject(H);
                  } finally {
                    $.fill(0);
                  }
                })();
              }
            }
          }, C = async (S, P) => {
            Nc(n);
            let O = !1;
            try {
              const $ = await tn(_, I.signal, S, {
                knownTarget: P,
                onPosted: () => {
                  O = !0;
                },
                onKeepOpen: (z) => {
                  a = z;
                },
                onExpiredWindow: (z) => {
                  f = f || kc(n.rotationId), s = z;
                },
                ...v ? { onStep2Message: A } : {}
              });
              if ($.kind === "passkey-rotate-step2-completed") {
                if (N.aborted) throw Le(N);
                if (x.signal.aborted) throw Le(x.signal);
                b = $;
                return;
              }
              if (I.signal.aborted) throw Le(I.signal);
              if ($.kind !== "passkey-rotate-created" && $.kind !== "passkey-rotate-revoke-chosen")
                throw new y("authorization_result_invalid", "passkey rotation creation result is missing");
              b = $;
            } catch ($) {
              throw P && !O && dh($) ? new Error("waiting-window-gone") : $;
            }
          };
          if (o?.isOpen())
            try {
              await C(o.id, o.target);
              return;
            } catch (S) {
              if (!(S instanceof Error && S.message === "waiting-window-gone")) throw S;
            }
          const R = t.takeAuthorizationWindow();
          if (R) {
            await C(R);
            return;
          }
          const E = Fu(p, {
            ...r.mode !== void 0 ? { mode: r.mode } : {},
            ...m ? { twoKey: !0 } : {},
            existingProviderId: w,
            ...n.uiContext ? { uiContext: n.uiContext } : {}
          });
          await Xe(
            E,
            I.signal,
            (S) => vt({
              uiShowPending: bt,
              parentSurface: () => t.latestSurface(),
              visibilityTarget: S,
              requireParentSurface: !0
            }),
            () => C()
          );
        } finally {
          i.removeEventListener("abort", T), I.cleanup();
        }
      },
      { preservePasskeyRotateCustody: !0 }
    ), x.signal.aborted) throw Le(x.signal);
    if (!b)
      throw new y("authorization_result_invalid", "passkey rotation creation result is missing");
    if (b.kind === "passkey-rotate-revoke-chosen") {
      if (d = !0, a) {
        const N = a;
        a = void 0, Ex(n.rotationId, N);
      }
      return { action: "revoke", rotationId: n.rotationId };
    }
    if (b.kind === "passkey-rotate-step2-completed")
      return c = !0, l = !0, mg(
        b.result,
        b.result.registration,
        b.result.confirmLegacyNotApple
      );
    if (b.kind !== "passkey-rotate-created")
      throw new y("authorization_result_invalid", "passkey rotation creation result is missing");
    const U = b, L = U.prfOutput instanceof Uint8Array ? U.prfOutput : j(U.prfOutput), B = U.prfSalt instanceof Uint8Array ? U.prfSalt : j(U.prfSalt);
    try {
      if (x.signal.aborted) throw Le(x.signal);
      const N = await Qw({
        rotationId: n.rotationId,
        serverNonce: n.serverNonce,
        vaultUserHandle: n.vaultUserHandle,
        rpId: Ge(),
        createdCredential: { credentialId: U.credentialId },
        createdRegistration: U.registration,
        ...n.records !== void 0 ? { records: n.records } : {},
        ...n.existingProviderId !== void 0 ? { existingProviderId: n.existingProviderId } : {},
        prfOutput: L,
        prfSalt: B
      });
      return c = !0, mg(N, U.registration);
    } finally {
      B.fill(0);
    }
  } catch (U) {
    const L = U instanceof y && To(U.code) && Oo();
    if (U instanceof y && U.code === "passkey_rotate_expired") {
      const B = !!(U.madePasskey || f || kc(n.rotationId));
      throw Qt("passkey rotation expired"), s?.isOpen() && (u = !0, Ro = {
        handle: s,
        flow: r.mode ?? "replace"
      }, s = void 0), new y("passkey_rotate_expired", U.message, !0, void 0, { madePasskey: B });
    }
    throw B8(U) || L ? d = !0 : !c && bn === x && Qt("passkey rotation create failed"), Ue(U, "passkey_rotate_create_failed");
  } finally {
    if (ph(x), o && !d && !u && !l) {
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
    c && (da(), Mi(!l));
  }
}
async function L8(e, t) {
  let n;
  try {
    if (Oo())
      throw new y("rotation_fresh_sandbox_required", "verify in a fresh sandbox");
    const r = ih(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    De(r.stagedNewWrapMeta).root_meta === void 0 && Ix(r.context.vaultHost), Rs(), As(), Ut({ broadcast: !0, reason: "manual-lock" }), n = fh();
    let i;
    if (await St(
      async (s) => {
        const c = Zn([s, n.signal]);
        try {
          Gt(r.context.expiresAt);
          const d = {
            kind: "passkey-rotate-verify",
            context: r.context,
            stagedNewWrapMeta: r.stagedNewWrapMeta,
            sampleRecord: r.sampleRecord,
            ...r.uiContext ? { uiContext: r.uiContext } : {}
          }, l = async (p) => {
            Gt(r.context.expiresAt);
            const h = await tn(d, c.signal, p);
            if (c.signal.aborted) throw Le(c.signal);
            if (h.kind !== "passkey-rotate-unlock")
              throw new y("authorization_result_invalid", "passkey rotation verification result is missing");
            i = h;
          }, u = t.takeAuthorizationWindow();
          if (u) {
            await l(u);
            return;
          }
          const f = V0(r.context, {
            ...r.uiContext?.newProviderId !== void 0 ? { newProviderId: r.uiContext.newProviderId } : {}
          });
          await Xe(
            f,
            c.signal,
            (p) => vt({
              uiShowPending: bt,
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
    const o = j(i.prfOutput), a = j(i.prfSalt);
    try {
      if (n.signal.aborted) throw Le(n.signal);
      return await WO({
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
    n && ph(n);
  }
}
async function z8(e) {
  let t = !1;
  try {
    const n = Qk(e);
    $8(), rx(n.rotationId);
    const r = await VO(n);
    return t = !0, r;
  } catch (n) {
    throw Qt("passkey rotation revoke failed"), Ue(n, "passkey_rotate_revoke_failed");
  } finally {
    t && (da(), Mi(!0));
  }
}
function N8() {
  return Qt("passkey rotation cancelled"), { ok: !0 };
}
async function M8(e) {
  if (Oo())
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
  const o = Ro;
  if (!o || !o.handle.isOpen())
    return Ro = null, { ok: !0, delivered: !1 };
  try {
    return o.handle.target.postMessage(
      {
        type: "passkey-rotate-step2-expired",
        build: ye,
        id: o.handle.id,
        outcome: r,
        flow: i
      },
      window.location.origin
    ), { ok: !0, delivered: !0 };
  } catch {
    return Ro = null, { ok: !0, delivered: !1 };
  }
}
async function D8(e) {
  const t = DR(e);
  try {
    const n = await nI(t.webauthn);
    return { challengeId: t.challengeId, assertion: n };
  } catch (n) {
    throw Ue(n, "delete_authz_failed");
  }
}
function F8() {
  const e = xf();
  if (e.get("mode") !== "setup") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && wl({ locale: t, theme: n });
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
    f = r8(u);
  } catch {
    d.disabled = !0, ne(l, "setup.requestInvalid");
    return;
  }
  const p = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${hx}${r}`), h = (g) => {
    const w = Ue(g, "setup_create_failed"), m = {
      type: "setup-error",
      build: ye,
      id: r,
      code: w.code,
      message: w.message,
      retryable: w.retryable
    };
    a8(r, w), p?.postMessage(m);
    try {
      window.opener?.postMessage(m, window.location.origin);
    } catch {
    }
    d.disabled = !1, ne(l, Be(w.message));
  };
  d.addEventListener("click", () => {
    d.disabled = !0, ne(l, "setup.passkeyPrompt");
    let g;
    try {
      g = yp({
        rpId: Ge(),
        vaultUserHandle: f.vaultUserHandle,
        displayName: f.displayName,
        authzCreationOptions: f.authzCreationOptions
      });
    } catch (w) {
      h(w);
      return;
    }
    g.then((w) => {
      const m = { type: "setup-created", build: ye, id: r, result: w };
      o8(r, w), p?.postMessage(m);
      try {
        window.opener?.postMessage(m, window.location.origin);
      } catch {
      }
      ne(l, "setup.created"), setTimeout(() => window.close(), 250);
    }).catch(h);
  });
}
function j8() {
  const e = xf();
  if (e.get("mode") !== "authorize") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && wl({ locale: t, theme: n });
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
  let l = !1, u = !1, f = "none", p = null, h = null, g = null;
  const w = setTimeout(() => ne(a, "authorize.waitingLong"), RR), m = () => {
    if (!l)
      for (const b of u ? c ? [c] : [] : s())
        try {
          b.postMessage({ type: "authorization-ready", build: ye, id: r }, window.location.origin);
        } catch {
        }
  }, v = (b) => {
    if (l) return;
    l = !0, g && clearInterval(g), h && clearTimeout(h), clearTimeout(w), a.classList.remove("waiting"), document.body.classList.add("setup-mode");
    const k = new AbortController(), K = u;
    if (!(!K || (f === "passkey-rotate" ? "kind" in b && b.kind === "passkey-rotate-create" && b.rotationId === p : "kind" in b ? b.kind === "protected-display" : b.passkey === "none" && !b.keepOpen))) {
      d({ type: "authorization-error", build: ye, id: r, code: "authorization_request_invalid", message: "authorization follow-up is not allowed", retryable: !1 }), setTimeout(() => window.close(), 250);
      return;
    }
    const L = !K && ("kind" in b && b.kind === "passkey-rotate-authorize" && b.keepOpen === !0 || !("kind" in b) && b.keepOpen === !0);
    L || window.removeEventListener("message", x);
    const B = (_) => {
      window.removeEventListener("message", x);
      const A = Ue(_, _ instanceof Error && _.message === "operation-cancelled" ? "authorization_cancelled" : "authorization_failed");
      d({
        type: "authorization-error",
        build: ye,
        id: r,
        ...A.toPayload()
      }), setTimeout(() => window.close(), 250);
    }, N = (_, A) => {
      _.then(
        () => {
          try {
            d({ type: "authorization-approved", build: ye, id: r, result: A() }), L ? F() : setTimeout(() => window.close(), 250);
          } catch (C) {
            B(C);
          }
        },
        B
      );
    }, F = () => {
      const _ = "kind" in b && b.kind === "passkey-rotate-authorize";
      if (u = !0, f = _ ? "passkey-rotate" : "legacy", p = _ ? b.context.rotationId : null, l = !1, _) {
        const A = gP(), C = sn(A.title, A.subtitle);
        C.body.classList.add("waiting"), ne(C.body, A.status), h = setTimeout(() => {
          l = !0, g && clearInterval(g), window.removeEventListener("message", x), C.body.classList.remove("waiting"), window.close();
        }, sf);
      } else {
        const A = sn("authorize.continuingTitle", "kind" in b ? Be("") : b.prompt.subtitle);
        A.body.classList.add("waiting"), ne(A.body, "authorize.continuing"), h = setTimeout(() => {
          l = !0, g && clearInterval(g), window.removeEventListener("message", x), A.body.classList.remove("waiting"), ne(A.body, "authorize.continueInAvibe"), setTimeout(() => window.close(), $R);
        }, BR);
      }
      m(), g = setInterval(m, 500);
    };
    if ("kind" in b && b.kind === "protected-display") {
      const _ = Math.min(Date.now() + or, b.notAfter ?? Number.POSITIVE_INFINITY);
      if (_ <= Date.now()) {
        B(new y("authorization_window_timeout", "the unlocked session already ended", !0));
        return;
      }
      const A = () => k.abort(new y("authorization_window_timeout", "secure window display expired", !0)), C = () => {
        Date.now() >= _ && A();
      }, R = () => k.abort(new y("authorization_window_closed", "secure window was closed", !0)), E = setTimeout(A, Math.max(0, _ - Date.now()));
      window.addEventListener("pagehide", R, { once: !0 });
      for (const P of ["pageshow", "focus", "visibilitychange"]) window.addEventListener(P, C);
      const S = dR({
        name: b.name,
        abortSignal: k.signal,
        rows: b.rows.map((P) => {
          const O = P.copyChallenge;
          return {
            label: P.label,
            value: new TextEncoder().encode(P.value),
            ...P.fieldType !== void 0 ? { fieldType: P.fieldType } : {},
            ...O ? {
              prepareCopy: async ($) => {
                await pg({ wrapMeta: b.wrapMeta, challenge: O, abortSignals: [$, k.signal] });
              }
            } : {}
          };
        })
      }).finally(() => {
        clearTimeout(E), window.removeEventListener("pagehide", R);
        for (const P of ["pageshow", "focus", "visibilitychange"]) window.removeEventListener(P, C);
      });
      N(S, () => ({ kind: "displayed" }));
      return;
    }
    if ("kind" in b) {
      if (b.kind === "protected-hd-wallet") {
        let R;
        const E = () => k.abort(new y("authorization_cancelled", "protected HD window closed", !0)), S = setTimeout(() => k.abort(new y("authorization_window_timeout", "protected HD window expired", !0)), qi(b));
        window.addEventListener("pagehide", E, { once: !0 });
        const P = fR(b, k.signal, PR).then((O) => {
          R = O;
        }).catch((O) => {
          throw wd(O) || O instanceof Error && ["operation-cancelled", "passkey-cancelled"].includes(O.message) ? new y("authorization_cancelled", "protected HD operation cancelled", !0) : O;
        }).finally(() => {
          clearTimeout(S), window.removeEventListener("pagehide", E);
        });
        N(P, () => {
          if (k.signal.aborted) throw Le(k.signal);
          if (qi(b), !R) throw new y("authorization_result_invalid", "protected HD result is missing");
          return R;
        });
        return;
      }
      if (b.kind === "standard-reveal") {
        let R;
        try {
          R = zn(b.context);
        } catch (z) {
          B(z);
          return;
        }
        let E, S;
        const P = E0(b.context, { hideCancel: window.self === window.top }), O = () => k.abort(new y("authorization_window_closed", "authorization window closed", !0)), $ = setTimeout(
          () => k.abort(new y("standard_reveal_context_expired", "reveal authorization has expired", !0)),
          R
        );
        window.addEventListener("pagehide", O, { once: !0 }), N(
          Xe(
            P,
            k.signal,
            (z) => vt({
              uiShowPending: bt,
              visibilityTarget: z,
              requireParentSurface: !0
            }),
            async () => {
              zn(b.context);
              const z = await M3(b.context, k.signal, b.prfProbe);
              E = z.assertion, S = z.prfProbe;
            }
          ).finally(() => {
            clearTimeout($), window.removeEventListener("pagehide", O);
          }),
          () => {
            if (!E) throw new y("authorization_result_invalid", "standard reveal assertion is missing");
            return { kind: "assertion", assertion: E, ...S ? { prfProbe: S } : {} };
          }
        );
        return;
      }
      if (b.kind === "standard-upgrade") {
        let R;
        try {
          R = mn(b.context);
        } catch ($) {
          B($);
          return;
        }
        let E;
        const S = I0(b.context, { hideCancel: window.self === window.top }), P = () => k.abort(new y("authorization_window_closed", "authorization window closed", !0)), O = setTimeout(
          () => k.abort(new y("standard_upgrade_context_expired", "upgrade authorization has expired", !0)),
          R
        );
        window.addEventListener("pagehide", P, { once: !0 }), N(
          Xe(
            S,
            k.signal,
            ($) => vt({
              uiShowPending: bt,
              visibilityTarget: $,
              requireParentSurface: !0
            }),
            async () => {
              mn(b.context), E = await Q3(b.context, k.signal, b.prfUnlock);
            }
          ).finally(() => {
            clearTimeout(O), window.removeEventListener("pagehide", P);
          }),
          () => {
            if (!E) throw new y("authorization_result_invalid", "standard upgrade assertion is missing");
            return E;
          }
        );
        return;
      }
      if (b.kind === "standard-upgrade-key") {
        let R;
        try {
          R = ct(b.context.expiresAt);
        } catch ($) {
          B($);
          return;
        }
        let E;
        const S = N0(b.context, { hideCancel: window.self === window.top }), P = () => k.abort(new y("authorization_window_closed", "authorization window closed", !0)), O = setTimeout(
          () => k.abort(new y("standard_upgrade_context_expired", "upgrade authorization has expired", !0)),
          R
        );
        window.addEventListener("pagehide", P, { once: !0 }), N(
          Xe(
            S,
            k.signal,
            ($) => vt({
              uiShowPending: bt,
              visibilityTarget: $,
              requireParentSurface: !0
            }),
            async () => {
              ct(b.context.expiresAt), E = await eP(b.context, k.signal, b.prfUnlock);
            }
          ).finally(() => {
            clearTimeout(O), window.removeEventListener("pagehide", P);
          }),
          () => {
            if (!E) throw new y("authorization_result_invalid", "standard upgrade key assertion is missing");
            return E;
          }
        );
        return;
      }
      if (b.kind === "standard-upgrade-key-verify") {
        let R, E;
        try {
          R = ct(b.context.expiresAt, Date.now(), 33e4), E = Ct(b.stagedEnvelope).vmkWrapMeta;
        } catch (z) {
          B(z);
          return;
        }
        let S;
        const P = M0(b.context, { hideCancel: window.self === window.top }), O = () => k.abort(new y("authorization_window_closed", "authorization window closed", !0)), $ = setTimeout(
          () => k.abort(new y("standard_upgrade_context_expired", "upgrade verification has expired", !0)),
          R
        );
        window.addEventListener("pagehide", O, { once: !0 }), N(
          Xe(
            P,
            k.signal,
            (z) => vt({
              uiShowPending: bt,
              visibilityTarget: z,
              requireParentSurface: !0
            }),
            async () => {
              ct(b.context.expiresAt, Date.now(), 33e4);
              const z = Xr(E), H = await jo(z, Ge(), k.signal);
              try {
                S = {
                  kind: "unlock",
                  prfOutput: J(H.prfOutput),
                  prfSalt: J(H.prfSalt),
                  ...H.credentialId ? { credentialId: H.credentialId } : {},
                  ...H.uv !== void 0 ? { uv: H.uv } : {},
                  ...H.authFlags ? { authFlags: H.authFlags } : {}
                };
              } finally {
                H.prfOutput.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout($), window.removeEventListener("pagehide", O);
          }),
          () => {
            if (!S) throw new y("authorization_result_invalid", "standard upgrade key verification unlock is missing");
            return S;
          }
        );
        return;
      }
      if (b.kind === "passkey-rotate-authorize") {
        let R;
        try {
          R = Gt(b.context.expiresAt);
        } catch ($) {
          B($);
          return;
        }
        let E;
        const S = j0(b.context, {
          hideCancel: window.self === window.top,
          ...b.existingProviderId !== void 0 ? { existingProviderId: b.existingProviderId } : {},
          ...b.uiContext ? { uiContext: b.uiContext } : {},
          ...b.twoKey ? { twoKey: !0 } : {}
        }), P = () => k.abort(new y("authorization_window_closed", "authorization window closed", !0)), O = setTimeout(
          () => k.abort(new y("context_expired", "passkey rotation expired", !0)),
          R
        );
        window.addEventListener("pagehide", P, { once: !0 }), N(
          Xe(
            S,
            k.signal,
            ($) => vt({
              uiShowPending: bt,
              visibilityTarget: $,
              requireParentSurface: !0
            }),
            async () => {
              const $ = Gt(b.context.expiresAt), z = Xr(b.wrapMeta), H = Zk(b.context), D = b.context.factors.length === 1 ? b.context.factors[0].credentialId : void 0, W = await yd(
                z,
                Ge(),
                H,
                k.signal,
                $,
                D
              );
              try {
                E = {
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
            clearTimeout(O), window.removeEventListener("pagehide", P);
          }),
          () => {
            if (!E) throw new y("authorization_result_invalid", "passkey rotation unlock result is missing");
            return E;
          }
        );
        return;
      }
      if (b.kind === "passkey-rotate-create") {
        const R = b.expiresAtMs - Date.now();
        if (!Number.isFinite(R) || R <= 0) {
          if (b.interactiveStep2 && window.self === window.top) {
            const $ = b.mode ?? "replace", z = jy({ vaultHost: b.vaultHost, outcome: "unknown", flow: $ }), H = sn(z.title, z.subtitle);
            document.body.classList.add("confirming", "compact-confirm"), H.card.classList.add("confirm-card", "compact-card"), yo(H.body, z.passkeyRotate);
            const D = kt("passkeyTwoKeys.close");
            D.addEventListener("click", () => window.close()), H.footer.append(D), d({
              type: "authorization-error",
              build: ye,
              id: r,
              code: "passkey_rotate_expired",
              message: "passkey rotation expired",
              retryable: !0
            });
            return;
          }
          B(new y("context_expired", "passkey rotation expired", !0));
          return;
        }
        if (b.interactiveStep2 && window.self === window.top) {
          let $ = !1, z = !1, H = !1, D = "step2", W = 1, Y = b.retriesRemaining ?? wr, V, X, q = (b.rejectedCredentialIds ?? []).map((Ae) => j(Ae)), ce = null;
          const de = (Ae, oe) => {
            if (c) {
              try {
                if (oe && oe.length > 0) {
                  c.postMessage(Ae, window.location.origin, oe);
                  return;
                }
              } catch {
              }
              try {
                c.postMessage(Ae, window.location.origin);
              } catch {
              }
            }
          }, Te = () => {
            clearTimeout(ua), window.removeEventListener("message", Ks), window.removeEventListener("pagehide", la), ce?.abort(new y("authorization_cancelled", "step 2 cancelled", !0)), ce = null;
            for (const Ae of q) Ae.fill(0);
            q = [];
          }, dt = (Ae = "unknown", oe = b.mode ?? "replace") => {
            if (H) return;
            $ = !0, z = !1, clearTimeout(ua), ce?.abort(new y("passkey_rotate_expired", "passkey rotation expired", !0)), ce = null;
            for (const je of q) je.fill(0);
            q = [];
            const $e = jy({ vaultHost: b.vaultHost, outcome: Ae, flow: oe }), ot = sn($e.title, $e.subtitle);
            document.body.classList.add("confirming", "compact-confirm"), ot.card.classList.add("confirm-card", "compact-card"), yo(ot.body, $e.passkeyRotate);
            const Sn = kt("passkeyTwoKeys.close");
            Sn.addEventListener("click", () => {
              H = !0, Te(), window.close();
            }), ot.footer.append(Sn);
          }, lt = () => {
            $ || H || dt("unknown", b.mode ?? "replace");
          }, Nt = () => {
            if ($ || H) return;
            if (Date.now() >= b.expiresAtMs) {
              lt();
              return;
            }
            if (D === "reencrypting") {
              const je = sn("passkeyTwoKeys.replaceTitle", Be(b.vaultHost));
              document.body.classList.add("confirming", "compact-confirm"), je.card.classList.add("confirm-card", "compact-card"), yo(je.body, { stage: "two-keys-reencrypting", vaultHost: b.vaultHost });
              return;
            }
            const Ae = D === "revoke" ? wP(b.vaultHost, {
              ...b.uiContext?.targetKey ? { targetKey: b.uiContext.targetKey } : {},
              ...b.uiContext?.otherKey ? { otherKey: b.uiContext.otherKey } : {}
            }) : Fu(b.vaultHost, {
              ...b.mode !== void 0 ? { mode: b.mode } : {},
              ...b.twoKey ? { twoKey: !0 } : {},
              phone: uh(),
              ...b.existingProviderId !== void 0 ? { existingProviderId: b.existingProviderId } : {},
              ...b.uiContext ? { uiContext: b.uiContext } : {},
              ...V ? { refusal: V } : {},
              ...X !== void 0 ? { confirmAttemptId: X } : {}
            }), oe = sn(Ae.title, Ae.subtitle);
            document.body.classList.add("confirming", "compact-confirm"), oe.card.classList.add("confirm-card", "compact-card"), yo(oe.body, Ae.passkeyRotate);
            const $e = kt(Ae.cancelLabel ?? "common.cancel");
            $e.classList.add("secondary"), $e.disabled = z, $e.addEventListener("click", () => {
              if (!($ || H || z)) {
                if (Date.now() >= b.expiresAtMs) {
                  lt();
                  return;
                }
                if (D === "revoke") {
                  D = "step2", Nt();
                  return;
                }
                H = !0, Te(), B(new y("authorization_cancelled", "passkey creation cancelled", !0));
              }
            });
            const ot = kt(Ae.confirmLabel), Sn = D === "step2" && Y <= 0;
            if (ot.disabled = z || Sn, ot.addEventListener("click", () => {
              if ($ || H || z || D === "step2" && Y <= 0) return;
              if (Date.now() >= b.expiresAtMs) {
                lt();
                return;
              }
              if (D === "revoke") {
                z = !0, D = "reencrypting", Nt(), d({
                  type: "passkey-rotate-step2-revoke",
                  build: ye,
                  id: r,
                  attemptId: W
                });
                return;
              }
              const je = W;
              z = !0, ot.disabled = !0, $e.disabled = !0;
              const ut = new AbortController();
              ce = ut;
              const Sr = b.prfSalt ? j(b.prfSalt) : Cu(), vl = q.map((ft) => new Uint8Array(ft));
              (async () => {
                try {
                  const ft = await Ry({
                    rpId: Ge(),
                    vaultUserHandle: b.vaultUserHandle,
                    displayName: "Avibe Vault",
                    authzCreationOptions: b.authzRegistrationOptions,
                    prfSalt: Sr,
                    abortSignal: ut.signal,
                    extraExcludeCredentialIds: vl,
                    onCredentialCreated: (Cx) => {
                      d({
                        type: "passkey-rotate-step2-created-notice",
                        build: ye,
                        id: r,
                        attemptId: je,
                        credentialId: Cx
                      });
                    }
                  });
                  if ($ || H || ut.signal.aborted || Date.now() >= b.expiresAtMs) {
                    ft.prfOutput.fill(0), Date.now() >= b.expiresAtMs && lt();
                    return;
                  }
                  const pi = ft.prfOutput, Hs = new Uint8Array(ft.prfSalt);
                  try {
                    de(
                      {
                        type: "passkey-rotate-step2-attempt",
                        build: ye,
                        id: r,
                        attemptId: je,
                        credentialId: ft.credentialId,
                        registration: ft.authzRegistration,
                        prfOutput: pi,
                        prfSalt: Hs
                      },
                      [pi.buffer, Hs.buffer]
                    );
                  } finally {
                    pi.byteLength > 0 && pi.fill(0), Hs.byteLength > 0 && Hs.fill(0);
                  }
                } catch (ft) {
                  if ($ || H || ut.signal.aborted) return;
                  if (Date.now() >= b.expiresAtMs) {
                    lt();
                    return;
                  }
                  if (ft instanceof Rc) {
                    d({
                      type: "passkey-rotate-step2-error",
                      build: ye,
                      id: r,
                      attemptId: je,
                      code: "passkey_prf_unavailable",
                      ...ft.createdCredentialId ? { createdCredentialId: ft.createdCredentialId } : {}
                    });
                    return;
                  }
                  if (aI(ft)) {
                    d({
                      type: "passkey-rotate-step2-error",
                      build: ye,
                      id: r,
                      attemptId: je,
                      code: "passkey_same_store_blocked",
                      fromInvalidState: !0
                    });
                    return;
                  }
                  if (wd(ft) || ft instanceof Error && ft.message === "passkey-cancelled") {
                    const pi = oI(ft);
                    d({
                      type: "passkey-rotate-step2-error",
                      build: ye,
                      id: r,
                      attemptId: je,
                      code: "passkey_cancelled",
                      ...pi ? { createdCredentialId: pi } : {}
                    });
                    return;
                  }
                  H = !0, Te(), B(ft);
                } finally {
                  ce === ut && (ce = null), Sr.fill(0);
                }
              })();
            }), oe.footer.append($e, ot), Ae.quietConfirmLabel && Ae.quietConfirmAttemptId !== void 0) {
              if (Ae.quietConfirmHint) {
                const Sr = document.createElement("p");
                Sr.className = "pk-two-aside dynamic", ne(Sr, Ae.quietConfirmHint), oe.footer.append(Sr);
              }
              const je = Ae.quietConfirmAttemptId, ut = document.createElement("button");
              ut.type = "button", ut.className = "pk-two-quiet-btn dynamic", ut.disabled = z, ne(ut, Ae.quietConfirmLabel), ut.addEventListener("click", () => {
                if (!($ || H || z)) {
                  if (Date.now() >= b.expiresAtMs) {
                    lt();
                    return;
                  }
                  z = !0, ut.disabled = !0, ot.disabled = !0, $e.disabled = !0, d({
                    type: "passkey-rotate-step2-confirm-legacy-apple",
                    build: ye,
                    id: r,
                    attemptId: je
                  });
                }
              }), oe.footer.append(ut);
            }
            if (Ae.secondaryLinkLabel && D === "step2") {
              const je = document.createElement("button");
              je.type = "button", je.className = "pk-two-link dynamic", je.disabled = z, ne(je, Ae.secondaryLinkLabel), je.addEventListener("click", () => {
                if (!($ || H || z)) {
                  if (Date.now() >= b.expiresAtMs) {
                    lt();
                    return;
                  }
                  D = "revoke", Nt();
                }
              }), oe.footer.append(je);
            }
          }, Ks = (Ae) => {
            if (Ae.origin !== window.location.origin || c && Ae.source !== c) return;
            const oe = Ae.data;
            if (!(!oe || oe.id !== r || !vi(oe.build)))
              if (oe.type === "passkey-rotate-step2-feedback") {
                if ($ || H) return;
                z = !1, W = Math.max(W + 1, oe.nextAttemptId), Y = oe.retriesRemaining, V = oe.refusal ?? void 0, X = oe.confirmAttemptId;
                for (const $e of q) $e.fill(0);
                q = oe.rejectedCredentialIds.map(($e) => j($e)), Nt();
              } else if (oe.type === "passkey-rotate-step2-done") {
                H = !0, Te();
                const $e = sn("passkeyTwoKeys.preparingTitle", Be(b.vaultHost));
                document.body.classList.add("confirming", "compact-confirm"), $e.card.classList.add("confirm-card", "compact-card"), yo($e.body, { stage: "two-keys-preparing", vaultHost: b.vaultHost }), setTimeout(() => window.close(), sf);
              } else oe.type === "passkey-rotate-step2-expired" ? dt(oe.outcome, oe.flow) : oe.type === "authorization-dismiss" && (H = !0, Te(), window.close());
          }, la = () => {
            H || (H = !0, Te(), $ || d({
              type: "authorization-error",
              build: ye,
              id: r,
              code: "authorization_window_closed",
              message: "authorization window closed",
              retryable: !0
            }));
          }, ua = setTimeout(lt, R);
          window.addEventListener("message", Ks), window.addEventListener("pagehide", la, { once: !0 }), Nt();
          return;
        }
        let E;
        const S = Fu(b.vaultHost, {
          hideCancel: window.self === window.top,
          ...b.mode !== void 0 ? { mode: b.mode } : {},
          ...b.twoKey ? { twoKey: !0 } : {},
          ...b.existingProviderId !== void 0 ? { existingProviderId: b.existingProviderId } : {},
          ...b.uiContext ? { uiContext: b.uiContext } : {}
        }), P = () => k.abort(new y("authorization_window_closed", "authorization window closed", !0)), O = setTimeout(
          () => k.abort(new y("context_expired", "passkey rotation expired", !0)),
          R
        );
        window.addEventListener("pagehide", P, { once: !0 }), N(
          Xe(
            S,
            k.signal,
            ($) => vt({
              uiShowPending: bt,
              visibilityTarget: $,
              requireParentSurface: !0
            }),
            async () => {
              if (Date.now() >= b.expiresAtMs)
                throw new y("context_expired", "passkey rotation expired", !0);
              const $ = b.prfSalt ? j(b.prfSalt) : Cu(), z = (b.rejectedCredentialIds ?? []).map((H) => j(H));
              try {
                const H = await Ry({
                  rpId: Ge(),
                  vaultUserHandle: b.vaultUserHandle,
                  displayName: "Avibe Vault",
                  authzCreationOptions: b.authzRegistrationOptions,
                  prfSalt: $,
                  abortSignal: k.signal,
                  extraExcludeCredentialIds: z
                });
                try {
                  E = {
                    kind: "passkey-rotate-created",
                    credentialId: H.credentialId,
                    registration: H.authzRegistration,
                    prfOutput: J(H.prfOutput),
                    prfSalt: J(H.prfSalt)
                  };
                } finally {
                  H.prfOutput.fill(0);
                }
              } finally {
                $.fill(0);
                for (const H of z) H.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(O), window.removeEventListener("pagehide", P);
          }),
          () => {
            if (!E) throw new y("authorization_result_invalid", "passkey rotation creation result is missing");
            return E;
          }
        );
        return;
      }
      if (b.kind === "passkey-rotate-verify") {
        let R;
        try {
          R = Gt(b.context.expiresAt);
        } catch ($) {
          B($);
          return;
        }
        let E;
        const S = V0(b.context, {
          hideCancel: window.self === window.top,
          ...b.uiContext?.newProviderId !== void 0 ? { newProviderId: b.uiContext.newProviderId } : {}
        }), P = () => k.abort(new y("authorization_window_closed", "authorization window closed", !0)), O = setTimeout(
          () => k.abort(new y("context_expired", "passkey rotation expired", !0)),
          R
        );
        window.addEventListener("pagehide", P, { once: !0 }), N(
          Xe(
            S,
            k.signal,
            ($) => vt({
              uiShowPending: bt,
              visibilityTarget: $,
              requireParentSurface: !0
            }),
            async () => {
              const $ = Gt(b.context.expiresAt), z = Xr(b.stagedNewWrapMeta), H = Yk(b.context), D = await yd(
                z,
                Ge(),
                H,
                k.signal,
                $,
                b.context.factor.credentialId
              );
              try {
                E = {
                  kind: "passkey-rotate-unlock",
                  assertion: D.assertion,
                  prfOutput: J(D.prfOutput),
                  prfSalt: J(D.prfSalt)
                };
              } finally {
                D.prfOutput.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(O), window.removeEventListener("pagehide", P);
          }),
          () => {
            if (!E) throw new y("authorization_result_invalid", "passkey rotation verification result is missing");
            return E;
          }
        );
        return;
      }
      if (b.kind !== "signing-policy-downgrade") {
        B(new y("authorization_request_invalid", "authorization request kind is invalid"));
        return;
      }
      try {
        ri(b.context);
      } catch (R) {
        B(R);
        return;
      }
      let _, A;
      const C = x0(b.context);
      N(
        Xe(
          C,
          k.signal,
          (R) => vt({
            uiShowPending: bt,
            visibilityTarget: R,
            requireParentSurface: !0
          }),
          async () => {
            ri(b.context);
            const R = await R3(b.context, k.signal, b.prfProbe);
            _ = R.assertion, A = R.prfProbe;
          }
        ),
        () => {
          if (!_) throw new y("authorization_result_invalid", "policy assertion is missing");
          return { kind: "assertion", assertion: _, ...A ? { prfProbe: A } : {} };
        }
      );
      return;
    }
    let T = { kind: "confirmed" };
    const I = async () => {
      if (b.passkey === "none") return;
      if (b.passkey === "uv") {
        if (!b.prompt.challenge) throw new y("invalid_payload", "authorization challenge is missing");
        await pg({
          wrapMeta: b.wrapMeta,
          challenge: b.prompt.challenge,
          abortSignals: [k.signal]
        });
        return;
      }
      const _ = await jo(Xr(b.wrapMeta), Ge(), k.signal);
      T = {
        kind: "unlock",
        prfOutput: J(_.prfOutput),
        prfSalt: J(_.prfSalt),
        ..._.credentialId ? { credentialId: _.credentialId } : {},
        ..._.uv !== void 0 ? { uv: _.uv } : {},
        ..._.authFlags ? { authFlags: _.authFlags } : {}
      }, _.prfOutput.fill(0);
    };
    N(Xe(Tk(b.prompt), k.signal, void 0, I), () => T);
  }, x = (b) => {
    if (b.origin !== window.location.origin) return;
    const k = b.data;
    if (!k || k.id !== r || !vi(k.build)) return;
    if (k.type === "authorization-dismiss") {
      u && !l && b.source === c && (l = !0, g && clearInterval(g), h && clearTimeout(h), window.removeEventListener("message", x), window.close());
      return;
    }
    if (k.type !== "authorization-request" || l) return;
    const K = u ? b.source === c ? c : void 0 : s().find((U) => U === b.source);
    if (K) {
      c = K;
      try {
        v(WR(k.request));
      } catch (U) {
        const L = Ue(U, "authorization_request_invalid");
        d({
          type: "authorization-error",
          build: ye,
          id: r,
          ...L.toPayload()
        });
      }
    }
  };
  window.addEventListener("message", x), m(), g = setInterval(m, 500);
}
function V8() {
  if (window.self !== window.top || xf().has("mode")) return;
  const e = document.querySelector("#page .body");
  e && ne(e, "sandbox.intro");
}
xe.register("handshake", (e) => {
  const t = e ?? {}, n = typeof t.expectedBuildHash == "string" ? t.expectedBuildHash : null;
  if (typeof t.parentOrigin != "string" || typeof t.nonce != "string" || t.nonce.length < 16)
    throw new y("invalid_handshake", "handshake must include parentOrigin and nonce");
  if (n !== null && n !== ye.buildHash)
    throw new y("build_hash_mismatch", "sandbox build hash does not match parent expectation");
  const r = HR(t.appearance);
  r && wl(r);
  const i = ug ? ht() : sp(t.policy === void 0 ? void 0 : ap(t.policy));
  return ug = !0, {
    accepted: !0,
    channel: jr,
    version: Vr,
    sandboxOrigin: window.location.origin,
    build: ye,
    policy: i
  };
});
xe.register("set-appearance", (e) => (wl(yx(e)), { accepted: !0 }));
xe.register("status", (e) => {
  const t = zR(e);
  try {
    t.wrapMeta && en(t.wrapMeta);
    const n = en(), r = ht();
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
xe.register("setup", c8);
xe.register("unlock", d8);
xe.register("lock", () => (Rs(), As(), Qt("vault locked"), { ...Ut({ broadcast: !0, reason: "manual-lock" }), policy: ht() }));
xe.register("seal", l8);
xe.register("sealHdWallet", u8);
xe.register("reveal", f8);
xe.register("sign", p8);
xe.register("approveRelease", h8);
xe.register("deleteAuthzAssertion", D8);
xe.register("authorizeSigningPolicyDowngrade", w8);
xe.register("authorizeStandardReveal", m8);
xe.register("beginStandardUpgrade", b8);
xe.register("authorizeStandardUpgrade", k8);
xe.register("completeStandardUpgrade", x8);
xe.register("cancelStandardUpgrade", S8);
xe.register("beginStandardUpgradeKey", _8);
xe.register("authorizeStandardUpgradeKey", E8);
xe.register("completeStandardUpgradeKey", I8);
xe.register("cancelStandardUpgradeKey", P8);
xe.register("verifyStandardUpgradeKey", T8);
xe.register("authorizePasskeyRotate", H8);
xe.register("createReplacementPasskey", U8);
xe.register("verifyReplacementPasskey", L8);
xe.register("revokePasskeyRotate", z8);
xe.register("cancelPasskeyRotate", N8);
xe.register("resolvePasskeyRotateExpired", M8);
rl(() => Qt("vault lifecycle reset"));
_P((e) => {
  e.preservePasskeyRotateCustody || Qt("superseded by another vault operation");
});
UE((e) => xe.emit("vault.state", e));
mP((e) => xe.emit(e));
await jx();
xe.start();
window.addEventListener("pagehide", () => {
  Rs(), As(), Qt("sandbox unloaded"), qE();
});
window.addEventListener("beforeunload", () => {
  Qt("passkey rotation interrupted by unload");
});
F8();
j8();
V8();
window.self !== window.top && document.body.classList.add("embedded");
const Px = globalThis.crypto, W8 = { webcrypto: Px }, Tx = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: W8,
  webcrypto: Px
}, Symbol.toStringTag, { value: "Module" }));
export {
  WR as decodeAuthorizationRequest,
  VR as serializeAuthorizationRequest
};
